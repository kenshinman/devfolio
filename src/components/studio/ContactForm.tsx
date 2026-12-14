"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";

export function ContactForm({ accessKey }: { accessKey: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const body = new FormData(form);
    body.set("access_key", accessKey);
    setStatus("sending");
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body,
        signal: AbortSignal.timeout(12000),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error("Message submission failed");
      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <details className="contact-form">
      <summary>Send a message</summary>
      <form onSubmit={submit}>
        <div className="contact-fields">
          <label>Name<input name="name" required autoComplete="name" maxLength={100} /></label>
          <label>Email<input name="email" type="email" required autoComplete="email" maxLength={254} /></label>
        </div>
        <label>Message<textarea name="message" required rows={4} maxLength={3500} /></label>
        <div className="contact-fields">
          <button type="submit" className="portfolio-button primary" disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : "Send message"} <Send size={15} aria-hidden="true" />
          </button>
          <p role="status">
            {status === "success" && "Message sent."}
            {status === "error" && "Your message couldn’t be sent. Please retry or use the email link above."}
          </p>
        </div>
      </form>
    </details>
  );
}
