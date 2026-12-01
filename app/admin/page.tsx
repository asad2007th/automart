import Link from "next/link";
import { EnquiryStatusForm } from "@/components/AdminForms";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function AdminPage() {
  await requireUser("/admin", true);
  const [cars, enquiries, contactMessages, sellerRequests] = await Promise.all([
    prisma.car.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, title: true, status: true } }),
    prisma.enquiry.findMany({
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true, email: true } }, car: { select: { title: true } } },
    }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, include: { user: { select: { name: true, email: true } } } }),
    prisma.sellerRequest.findMany({ orderBy: { createdAt: "desc" }, include: { user: { select: { name: true, email: true } } } }),
    prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.sellerRequest.findMany({
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);

  return (
    <section className="container-page grid gap-7 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-black">Admin dashboard</h1>
        <Link href="/admin/cars/new" className="primary-button">Add car</Link>
      </div>
      <section className="card grid gap-3 p-6">
        <h2 className="text-xl font-bold">Car listings</h2>
        {cars.length === 0 && <p>No cars listed.</p>}
        {cars.map((car) => (
          <div key={car.id} className="flex flex-wrap justify-between gap-2 border-t pt-3">
            <p>{car.title} · {car.status}</p>
            <Link href={`/admin/cars/${car.id}`} className="font-semibold text-red-700">Edit car</Link>
          </div>
        ))}
      </section>
      <section className="card grid gap-3 p-6">
        <h2 className="text-xl font-bold">Enquiries</h2>
        {enquiries.length === 0 && <p>No enquiries yet.</p>}
        {enquiries.map((enquiry) => (
          <article key={enquiry.id} className="border-t pt-3">
            <h3 className="font-bold">{enquiry.car.title}</h3>
            <p>{enquiry.user.name} · {enquiry.user.email}{enquiry.contactPhone && ` · ${enquiry.contactPhone}`}</p>
            <p className="whitespace-pre-wrap break-words">{enquiry.message}</p>
            <EnquiryStatusForm id={enquiry.id} status={enquiry.status} />
          </article>
        ))}
      </section>
      <section className="card grid gap-3 p-6">
        <h2 className="text-xl font-bold">Contact messages</h2>
        {contactMessages.length === 0 && <p>No contact messages yet.</p>}
        {contactMessages.map((item) => (
          <article key={item.id} className="border-t pt-3">
            <h3 className="font-bold">{item.user.name} · {item.user.email}</h3>
            <p className="whitespace-pre-wrap break-words">{item.message}</p>
          </article>
        ))}
      </section>
      <section className="card grid gap-3 p-6">
        <h2 className="text-xl font-bold">Seller requests</h2>
        {sellerRequests.length === 0 && <p>No seller requests yet.</p>}
        {sellerRequests.map((item) => (
          <article key={item.id} className="border-t pt-3">
            <h3 className="font-bold">{item.title} · {item.year} · PKR {item.price.toLocaleString("en-PK")}</h3>
            <p>{item.user.name} · {item.user.email} · {item.phone}</p>
          </article>
        ))}
      </section>
    </section>
  );
}
