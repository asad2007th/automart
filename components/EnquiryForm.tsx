"use client";

import { useActionState } from "react";
import { submitEnquiry } from "@/app/enquiry-actions";

export default function EnquiryForm({ carId, initialMessage }: { carId: string; initialMessage: string }) {
  const [state, action, pending] = useActionState(submitEnquiry, { message: "", ok: false });
  return (
    <form action={action} className="card grid gap-4 p-6">
      <input type="hidden" name="carId" value={carId} />
      <label className="label">Message<textarea name="message" className="field mt-2" rows={5} defaultValue={initialMessage} required minLength={10} maxLength={2000} /></label>
      <label className="label">Phone (optional)<input name="contactPhone" className="field mt-2" type="tel" maxLength={25} /></label>
      {state.message && <p role={state.ok ? "status" : "alert"}>{state.message}</p>}
      <button className="primary-button" disabled={pending}>{pending ? "Sending…" : "Send enquiry"}</button>
    </form>
  );
}
