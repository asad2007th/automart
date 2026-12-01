
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { toCarCard } from "@/lib/catalog";
import { connection } from "next/server";
import CarBrowser from "@/components/CarBrowser";
import SectionTitle from "@/components/SectionTitle";

export const metadata: Metadata = {
  title: "Browse Cars",
  description: "Search and filter used cars on AutoMart.",
};

export default async function CarsPage() {
  await connection();
  const [cars, categories] = await Promise.all([
    prisma.car.findMany({ orderBy: [{ createdAt: "desc" }, { id: "desc" }] }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  return (
    <section className="container-page py-12">
      <SectionTitle
        eyebrow="OUR MARKETPLACE"
        title="Explore used cars"
        description="Search, filter and compare cars to find the right option."
      />

      <CarBrowser cars={cars.map((car) => ({ ...toCarCard(car), categoryId: car.categoryId }))} categories={categories} />
    </section>
  );
}
