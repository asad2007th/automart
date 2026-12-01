"use client";

import { useActionState } from "react";
import Link from "next/link";
import { login, register } from "@/app/account-actions";

export default function AccountForm({ mode, callbackUrl }: { mode: "login" | "register"; callbackUrl: string }) {
  const registering = mode === "register";
  const [error, action, pending] = useActionState(registering ? register : login, "");
  const otherPage = registering ? "/login" : "/register";
  return (
    <form action={action} className="card mt-6 grid gap-4 p-6">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      {registering && <label className="label">Name<input name="name" autoComplete="name" className="field mt-2" required maxLength={80} /></label>}
      <label className="label">Email<input name="email" type="email" autoComplete="email" className="field mt-2" required maxLength={254} /></label>
      <label className="label">Password<input name="password" type="password" autoComplete={registering ? "new-password" : "current-password"} className="field mt-2" required /></label>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button className="primary-button" disabled={pending}>{pending ? "Please wait…" : registering ? "Create account" : "Sign in"}</button>
      <Link className="font-semibold text-red-700" href={`${otherPage}?callbackUrl=${encodeURIComponent(callbackUrl)}`}>
        {registering ? "Already registered? Sign in" : "Create an account"}
      </Link>
    </form>
  );
}
