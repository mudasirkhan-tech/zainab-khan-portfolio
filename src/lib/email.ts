import "server-only";

/** Everything the contact route needs from the email provider (Resend, over plain HTTPS: no extra package). */
export interface EmailConfig {
  apiKey: string;
  /** Zainab's own address, where visitor messages arrive. */
  to: string;
  /** A sender on a domain verified in Resend, e.g. "Zainab Khan <contact@your-domain.com>". */
  from: string;
  /** Send the visitor an automatic confirmation (needs a verified domain, otherwise Resend only delivers to the account owner). */
  confirm: boolean;
}

export type EmailResult = { ok: true; id: string } | { ok: false; code: "not_configured" | "rejected" | "network" | "timeout" };

/** Reads the configuration. Returns null (and the route reports "not configured") when something is missing. Never throws. */
export function getEmailConfig(env: NodeJS.ProcessEnv = process.env): EmailConfig | null {
  const apiKey = env.RESEND_API_KEY?.trim();
  const to = env.CONTACT_TO_EMAIL?.trim();
  const from = env.CONTACT_FROM_EMAIL?.trim();
  if (!apiKey || !to || !from) return null;
  return { apiKey, to, from, confirm: env.CONTACT_SEND_CONFIRMATION?.trim().toLowerCase() === "true" };
}

/** Names of the missing variables, for the server log only (never shown to visitors). */
export function missingEmailVars(env: NodeJS.ProcessEnv = process.env): string[] {
  return ["RESEND_API_KEY", "CONTACT_TO_EMAIL", "CONTACT_FROM_EMAIL"].filter((k) => !env[k]?.trim());
}

export function escapeHtml(v: string): string {
  return v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** Header values must be a single line. */
export function oneLine(v: string, max = 150): string {
  return v.replace(/[\r\n\t]+/g, " ").trim().slice(0, max);
}

export interface ContactMail {
  name: string;
  email: string;
  subject: string;
  message: string;
  receivedAt: Date;
}

const when = (d: Date) => `${d.toLocaleString("en-GB", { timeZone: "Asia/Karachi", dateStyle: "full", timeStyle: "medium" })} (Pakistan time) / ${d.toISOString()}`;

export function buildNotification(m: ContactMail) {
  const subject = oneLine(m.subject) || "(no subject)";
  const text = [`New message from your portfolio`, ``, `Name: ${oneLine(m.name, 100)}`, `Email: ${m.email}`, `Subject: ${subject}`, `Received: ${when(m.receivedAt)}`, ``, m.message].join("\n");
  const row = (k: string, v: string) => `<tr><td style="padding:6px 14px 6px 0;color:#695C52;vertical-align:top">${k}</td><td style="padding:6px 0;color:#211C18">${v}</td></tr>`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#F3EAE2;padding:24px;border-radius:14px">
<h2 style="margin:0 0 14px;color:#49382D">New portfolio message</h2>
<table style="border-collapse:collapse;font-size:15px">${row("Name", escapeHtml(oneLine(m.name, 100)))}${row("Email", `<a href="mailto:${escapeHtml(m.email)}">${escapeHtml(m.email)}</a>`)}${row("Subject", escapeHtml(subject))}${row("Received", escapeHtml(when(m.receivedAt)))}</table>
<div style="margin-top:16px;padding:16px;background:#FFF9F3;border:1px solid #DCCDC1;border-radius:10px;white-space:pre-wrap;color:#211C18;font-size:15px;line-height:1.55">${escapeHtml(m.message)}</div>
<p style="margin-top:14px;font-size:12px;color:#695C52">Press Reply to answer ${escapeHtml(oneLine(m.name, 100))} directly.</p></div>`;
  return { subject: `Portfolio message: ${subject}`, text, html };
}

export function buildConfirmation(name: string) {
  const n = oneLine(name, 100);
  const text = `Hello ${n},\n\nThank you for reaching out. I have received your message and will get back to you as soon as possible.\n\nBest regards,\nZainab Khan\nAI Engineer`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#211C18;font-size:15px;line-height:1.6"><p>Hello ${escapeHtml(n)},</p><p>Thank you for reaching out. I have received your message and will get back to you as soon as possible.</p><p>Best regards,<br>Zainab Khan<br>AI Engineer</p></div>`;
  return { subject: "Thank you for contacting Zainab Khan", text, html };
}

/** Sends one email through Resend. Resolves with ok only when Resend accepted it (HTTP 2xx and an id). */
export async function sendEmail(
  cfg: EmailConfig,
  mail: { to: string; subject: string; html: string; text: string; replyTo?: string; idempotencyKey?: string },
  fetchImpl: typeof fetch = fetch,
): Promise<EmailResult> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 10_000);
  try {
    const res = await fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      signal: ctl.signal,
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        "Content-Type": "application/json",
        ...(mail.idempotencyKey ? { "Idempotency-Key": mail.idempotencyKey } : {}),
      },
      body: JSON.stringify({ from: cfg.from, to: [mail.to], subject: mail.subject, html: mail.html, text: mail.text, ...(mail.replyTo ? { reply_to: mail.replyTo } : {}) }),
    });
    const body = (await res.json().catch(() => ({}))) as { id?: string };
    if (res.ok && body.id) return { ok: true, id: body.id };
    return { ok: false, code: "rejected" };
  } catch (e) {
    return { ok: false, code: e instanceof Error && e.name === "AbortError" ? "timeout" : "network" };
  } finally {
    clearTimeout(timer);
  }
}
