import AccountForm from "@/components/AccountForm";
import { callbackPath } from "@/lib/accounts";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const params = await searchParams;
  return (
    <section className="container-page max-w-xl py-12">
      <h1 className="text-3xl font-black">Create an account</h1>
      <AccountForm mode="register" callbackUrl={callbackPath(params.callbackUrl)} />
    </section>
  );
}
