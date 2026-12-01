"use client";

import { useActionState } from "react";
import { submitSellerRequest } from "@/app/submission-actions";

export default function SellCarForm() {
  const [feedback, action, pending] = useActionState(submitSellerRequest, { message: "", ok: false });

  return (
    <form action={action} className="card space-y-5 p-6">
      <label className="label">Car name and model
        <input name="title" className="field" placeholder="e.g. Toyota Corolla Altis" required minLength={3} maxLength={120} />
      </label>
      <label className="label">Price (PKR)
        <input name="price" className="field" type="number" min={1} max={2147483647} required />
      </label>
      <label className="label">Manufacturing year
        <input name="year" className="field" type="number" min={1980} placeholder="e.g. 2022" required />
      </label>
      <label className="label">Phone number
        <input name="phone" className="field" type="tel" placeholder="03XXXXXXXXX" maxLength={25} required />
      </label>
      {feedback.message && <p role={feedback.ok ? "status" : "alert"}>{feedback.message}</p>}
      <button className="primary-button w-full" disabled={pending}>{pending ? "Sending…" : "Request a listing"}</button>
    </form>
  );
}
