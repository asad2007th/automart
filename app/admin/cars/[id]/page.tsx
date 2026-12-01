import Link from "next/link";
import { notFound } from "next/navigation";
import { CarForm, DeleteCarForm } from "@/components/AdminForms";
import { findCar } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function AdminCarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireUser(`/admin/cars/${encodeURIComponent(id)}`, true);
  const creating = id === "new";
  const car = creating ? undefined : await findCar(id);
  if (car === null) notFound();
  const categories = await prisma.category.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } });

  return (
    <section className="container-page max-w-3xl py-12">
      <Link href="/admin" className="font-semibold text-red-700">Back to admin</Link>
      <h1 className="mt-4 text-3xl font-black">{creating ? "Add car" : "Edit car"}</h1>
      <CarForm car={car} categories={categories} />
      {car && <DeleteCarForm id={car.id} />}
    </section>
  );
}
