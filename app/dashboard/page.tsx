import { logout } from "@/app/account-actions";
import { requireUser } from "@/lib/session";

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");

  return (
    <section className="container-page grid gap-5 py-12">
      <h1 className="text-3xl font-black">Welcome, {user.name}</h1>
      <p>{user.email}</p>
      <form action={logout}><button className="secondary-button">Sign out</button></form>
    </section>
  );
}
