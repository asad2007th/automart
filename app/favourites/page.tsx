
import type { Metadata } from "next";
import SectionTitle from "@/components/SectionTitle";
import FavoritesList from "@/components/FavoritesList";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { toCarCard } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "My Favourites",
  description: "View your saved favourite cars on AutoMart.",
};

export default async function FavouritesPage() {
  const user = await requireUser("/favourites");
  const saved = await prisma.favorite.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { car: true },
  });
  return (
    <div className="container-page py-12">
      <SectionTitle
        eyebrow="YOUR SAVED CARS"
        title="My favourites"
        description="All the cars you have saved in one place."
      />

      <FavoritesList cars={saved.map(({ car }) => toCarCard(car))} />
    </div>
  );
}
