"use client";

import { useActionState } from "react";
import { sendContact } from "@/app/submission-actions";

export default function ContactForm() {
  const [feedback, action, pending] = useActionState(sendContact, { message: "", ok: false });
  return (
    <form action={action} className="card space-y-5 p-6">
      <label className="label">Message
        <textarea name="message" className="field min-h-32" placeholder="Write your message…" required minLength={10} maxLength={2000} />
      </label>
      {feedback.message && <p role={feedback.ok ? "status" : "alert"}>{feedback.message}</p>}
      <button className="primary-button w-full" disabled={pending}>{pending ? "Sending…" : "Send message"}</button>
    </form>
  );
}
