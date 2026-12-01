import Link from "next/link";
import { logout } from "@/app/account-actions";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const enquiries = await prisma.enquiry.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { car: { select: { id: true, title: true } } },
  });
  return (
    <section className="container-page grid gap-5 py-12">
      <h1 className="text-3xl font-black">Welcome, {user.name}</h1>
      <p>{user.email}</p>
      <Link href="/favourites" className="font-semibold text-red-700">Saved cars</Link>
      {user.role === "ADMIN" && <Link href="/admin" className="font-semibold text-red-700">Admin dashboard</Link>}
      <section className="card grid gap-3 p-6">
        <h2 className="text-xl font-bold">My enquiries</h2>
        {enquiries.length === 0 && <p>No enquiries yet.</p>}
        {enquiries.map((enquiry) => (
          <article key={enquiry.id} className="border-t pt-3">
            <Link className="font-semibold text-red-700" href={`/cars/${enquiry.car.id}`}>{enquiry.car.title}</Link>
            <p>{enquiry.status}</p>
            <p className="whitespace-pre-wrap break-words">{enquiry.message}</p>
          </article>
        ))}
      </section>
      <form action={logout}><button className="secondary-button">Sign out</button></form>
    </section>
  );
}
