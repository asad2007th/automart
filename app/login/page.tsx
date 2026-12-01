import AccountForm from "@/components/AccountForm";
import { callbackPath } from "@/lib/accounts";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string; registered?: string }> }) {
  const params = await searchParams;
  return (
    <section className="container-page max-w-xl py-12">
      <h1 className="text-3xl font-black">Sign in</h1>
      {params.registered === "1" && <p className="mt-4">Account created. Sign in to continue.</p>}
      <AccountForm mode="login" callbackUrl={callbackPath(params.callbackUrl)} />
    </section>
  );
}
