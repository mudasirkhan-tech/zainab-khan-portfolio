"use client";

import { useRef, useState, type FormEvent } from "react";
import { AtSign, Loader2, MessageSquare, Send, Tag, TriangleAlert, User } from "lucide-react";
import { Magnetic } from "@/components/ui/magnetic";
import { contactFieldsSchema, toFieldErrors, type FieldErrors } from "@/lib/validation/contact";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "ok" } | { kind: "error"; message: string };

export function ContactForm() {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const shown = useRef(0);
  const attempt = useRef<string | null>(null);
  const busy = useRef(false);

  const onFocus = () => {
    if (!shown.current) shown.current = Date.now();
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current) return; // a second click while sending does nothing
    const form = e.currentTarget;
    const data = new FormData(form);
    const values = { name: String(data.get("name") ?? ""), email: String(data.get("email") ?? ""), subject: String(data.get("subject") ?? ""), message: String(data.get("message") ?? "") };
    const parsed = contactFieldsSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error));
      return;
    }
    setErrors({});
    busy.current = true;
    attempt.current ??= typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : null;
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...parsed.data, submissionId: attempt.current ?? undefined, website: String(data.get("website") ?? ""), elapsedMs: shown.current ? Date.now() - shown.current : 0 }),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fieldErrors?: FieldErrors };
      if (res.ok && body.ok) {
        form.reset();
        shown.current = 0;
        attempt.current = null; // the next message is a new attempt
        setState({ kind: "ok" });
        return;
      }
      if (body.fieldErrors) setErrors(body.fieldErrors);
      setState({ kind: "error", message: body.error ?? "Your message could not be sent. Please try again." });
    } catch {
      setState({ kind: "error", message: "Network problem. Please check your connection and try again." });
    } finally {
      busy.current = false;
    }
  }

  const err = "text-xs font-normal text-[#9B3A32]";
  return (
    <form onSubmit={onSubmit} onFocus={onFocus} noValidate className="glass glass-edge relative grid gap-3 p-5 sm:p-6">
      {/* honeypot: people never see this field */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <label className="relative grid gap-1">
        <span className="sr-only">Your name</span>
        <User className="field-ic" aria-hidden />
        <input name="name" autoComplete="name" className="field" placeholder="Your Name" aria-invalid={!!errors.name} />
        {errors.name && <span className={err}>{errors.name}</span>}
      </label>
      <label className="relative grid gap-1">
        <span className="sr-only">Email</span>
        <AtSign className="field-ic" aria-hidden />
        <input name="email" type="email" autoComplete="email" className="field" placeholder="Your Email" aria-invalid={!!errors.email} />
        {errors.email && <span className={err}>{errors.email}</span>}
      </label>
      <label className="relative grid gap-1">
        <span className="sr-only">Subject</span>
        <Tag className="field-ic" aria-hidden />
        <input name="subject" className="field" placeholder="Subject" aria-invalid={!!errors.subject} />
        {errors.subject && <span className={err}>{errors.subject}</span>}
      </label>
      <label className="relative grid gap-1">
        <span className="sr-only">Message</span>
        <MessageSquare className="field-ic" aria-hidden />
        <textarea name="message" rows={4} className="field resize-y" placeholder="Your Message" aria-invalid={!!errors.message} />
        {errors.message && <span className={err}>{errors.message}</span>}
      </label>
      <Magnetic>
        <button type="submit" disabled={state.kind === "sending"} aria-busy={state.kind === "sending"} className="btn-dark w-full disabled:opacity-70">
          {state.kind === "sending" ? <Loader2 className="size-4 animate-spin" /> : <Send className="plane size-4" />}
          {state.kind === "sending" ? "Sending Message..." : "Send Message"}
        </button>
      </Magnetic>
      {state.kind === "ok" && <Send aria-hidden className="fly-plane" />}
      <div aria-live="polite" className="min-h-6 text-sm">
        {state.kind === "ok" && (
          <p className="flex items-start gap-3 text-[#3F6B45]">
            <svg viewBox="0 0 24 24" className="mt-0.5 size-6 flex-none" aria-hidden>
              <circle className="ok-ring" cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.8" pathLength={1} />
              <path className="ok-tick" d="M7 12.5l3.2 3.2L17 8.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
            </svg>
            Thank you for reaching out! Your message has been sent successfully. I&apos;ll get back to you soon.
          </p>
        )}
        {state.kind === "error" && (
          <p className="flex items-center gap-2 text-[#9B3A32]"><TriangleAlert className="size-4" /> {state.message}</p>
        )}
      </div>
    </form>
  );
}
