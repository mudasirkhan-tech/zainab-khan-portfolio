import { createHash, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { FieldValue, type DocumentReference } from "firebase-admin/firestore";
import { contactRequestSchema, toFieldErrors } from "@/lib/validation/contact";
import { FirebaseConfigError, getDb } from "@/lib/firebase-admin";
import { memoryLimit, sharedLimit } from "@/lib/rate-limit";
import { buildConfirmation, buildNotification, getEmailConfig, missingEmailVars, sendEmail } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Next.js route files may only export route handlers and route config, so the tunable values stay private.
/** Firestore collection that stores contact messages. */
const COLLECTION = process.env.FIRESTORE_CONTACT_COLLECTION || "contact_messages";

const MAX_BODY_BYTES = 16 * 1024;
/** Real people need more than 2 seconds to read and fill the form. Faster than that is a bot. */
const MIN_FILL_MS = 2000;
/** Accepted-submission limit per visitor (in memory): 5 requests per 10 minutes. */
const MEMORY_MAX_REQUESTS = 5;
const MEMORY_WINDOW_MS = 10 * 60 * 1000;
/** Generous guard against floods of garbage requests. Real visitors never reach it. */
const FLOOD_MAX_REQUESTS = 30;

const DELIVERY_FAILED = "Your message could not be delivered right now. Please try again in a moment, or message me on WhatsApp or LinkedIn.";
const TOO_MANY = "Too many messages. Please wait a few minutes and try again.";

function json(body: Record<string, unknown>, status: number, headers?: Record<string, string>) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

/** True when a bot filled the hidden "website" field. Checked before anything else about the body. */
function honeypotFilled(payload: unknown): boolean {
  if (typeof payload !== "object" || payload === null) return false;
  const value = (payload as Record<string, unknown>).website;
  return typeof value === "string" && value.trim() !== "";
}

export async function POST(request: Request) {
  // 1. Same-origin check: ignore posts coming from other websites.
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      const allowedHosts = [request.headers.get("host"), request.headers.get("x-forwarded-host")];
      if (!allowedHosts.includes(originHost)) {
        return json({ ok: false, error: "Request not allowed." }, 403);
      }
    } catch {
      return json({ ok: false, error: "Request not allowed." }, 403);
    }
  }

  // 2. Content type and size limits.
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return json({ ok: false, error: "Unsupported request format." }, 415);
  }
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return json({ ok: false, error: "Message is too large." }, 413);
  }

  // 3. Flood guard (in memory, per visitor). Only stops absurd request volumes.
  const ip = clientIp(request);
  const flood = memoryLimit(`flood:${ip}`, FLOOD_MAX_REQUESTS, MEMORY_WINDOW_MS);
  if (!flood.ok) {
    return json({ ok: false, error: TOO_MANY }, 429, { "Retry-After": String(flood.retryAfterSeconds) });
  }

  // 4. Read and parse the body.
  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return json({ ok: false, error: "Could not read the request." }, 400);
  }
  if (raw.length > MAX_BODY_BYTES) {
    return json({ ok: false, error: "Message is too large." }, 413);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: "Invalid request." }, 400);
  }

  // 5. Honeypot: bots that fill the hidden field get a quiet, fake "ok". Nothing is stored.
  if (honeypotFilled(payload)) {
    return json({ ok: true }, 200);
  }

  // 6. Server-side validation (the browser check is only a convenience).
  const parsed = contactRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return json(
      { ok: false, error: "Please fix the highlighted fields.", fieldErrors: toFieldErrors(parsed.error) },
      422,
    );
  }
  const { name, email, subject, message, elapsedMs } = parsed.data;
  const submissionId = parsed.data.submissionId ?? randomUUID();

  // 7. Minimum submission time. A missing timestamp counts as too fast: the real form always sends one.
  if (typeof elapsedMs !== "number" || elapsedMs < MIN_FILL_MS) {
    return json({ ok: false, error: "That was very fast. Please wait a moment and try again." }, 400);
  }

  // 8. In-memory rate limit: at most 5 accepted submissions per visitor per 10 minutes.
  const limit = memoryLimit(`contact:${ip}`, MEMORY_MAX_REQUESTS, MEMORY_WINDOW_MS);
  if (!limit.ok) {
    return json({ ok: false, error: TOO_MANY }, 429, { "Retry-After": String(limit.retryAfterSeconds) });
  }

  // 9. Email configuration. Without it nothing can be delivered, so say so honestly instead of pretending.
  const cfg = getEmailConfig();
  if (!cfg) {
    console.error(`[contact] Email is not configured. Missing: ${missingEmailVars().join(", ")}`);
    return json({ ok: false, error: DELIVERY_FAILED }, 503);
  }

  const ipHash = createHash("sha256").update(`${ip}${process.env.IP_HASH_SALT ?? ""}`).digest("hex").slice(0, 32);
  const userAgent = (request.headers.get("user-agent") ?? "").slice(0, 300);
  const receivedAt = new Date();

  // 10. Save to Firestore first. The document id is the submission id, so retrying the same attempt
  //     updates the same document: no duplicate messages and no second email once one was sent.
  let db: ReturnType<typeof getDb> | null = null;
  let ref: DocumentReference | null = null;
  try {
    db = getDb();
    const shared = await sharedLimit(db, ipHash);
    if (!shared.ok) {
      return json({ ok: false, error: TOO_MANY }, 429, { "Retry-After": String(shared.retryAfterSeconds) });
    }
    ref = db.collection(COLLECTION).doc(submissionId);
    const already = await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref!);
      if (snap.exists) return snap.get("emailStatus") === "sent";
      tx.create(ref!, {
        name, email, subject, message, ipHash, userAgent,
        status: "new",
        emailStatus: "pending",
        emailAttempts: 0,
        confirmationStatus: "none",
        createdAt: FieldValue.serverTimestamp(),
      });
      return false;
    });
    if (already) return json({ ok: true, id: submissionId }, 200);
  } catch (error) {
    // The email can still go out when only the database is unavailable. Log it so the owner can fix it.
    ref = null;
    if (error instanceof FirebaseConfigError) console.error(`[contact] ${error.message}`);
    else console.error("[contact] Firestore save failed:", error instanceof Error ? error.name : "unknown error");
  }

  // 11. Deliver the email to Zainab. Success is reported only when the provider accepted it.
  const note = buildNotification({ name, email, subject, message, receivedAt });
  const sent = await sendEmail(cfg, { to: cfg.to, subject: note.subject, html: note.html, text: note.text, replyTo: email, idempotencyKey: `contact-${submissionId}` });

  if (!sent.ok) {
    console.error(`[contact] Email delivery failed: ${sent.code}`);
    await ref?.update({ emailStatus: "failed", emailError: sent.code, emailAttempts: FieldValue.increment(1), lastAttemptAt: FieldValue.serverTimestamp() }).catch(() => undefined);
    return json({ ok: false, error: DELIVERY_FAILED, retryable: true, id: submissionId }, 502);
  }
  await ref?.update({ emailStatus: "sent", emailProviderId: sent.id, emailAttempts: FieldValue.increment(1), sentAt: FieldValue.serverTimestamp() }).catch(() => undefined);

  // 12. Optional confirmation to the visitor. Best effort: its failure never turns a delivered message into an error.
  if (cfg.confirm) {
    const c = buildConfirmation(name);
    const conf = await sendEmail(cfg, { to: email, subject: c.subject, html: c.html, text: c.text, replyTo: cfg.to, idempotencyKey: `confirm-${submissionId}` });
    if (!conf.ok) console.error(`[contact] Confirmation email failed: ${conf.code}`);
    await ref?.update({ confirmationStatus: conf.ok ? "sent" : "failed" }).catch(() => undefined);
  }

  return json({ ok: true, id: submissionId }, 201);
}

// Messages are private. No public read endpoint exists.
export function GET() {
  return json({ ok: false, error: "Method not allowed." }, 405, { Allow: "POST" });
}
