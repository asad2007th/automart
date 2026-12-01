import type { Car as DatabaseCar } from "@prisma/client";
import type { Car } from "@/data/cars";
import { cache } from "react";
import { prisma } from "@/lib/prisma";

export const isObjectId = (value: string) => /^[a-f0-9]{24}$/i.test(value);

export function toCarCard(car: DatabaseCar): Car {
  return {
    id: car.id,
    make: car.make,
    model: car.model,
    year: car.year,
    price: car.price,
    mileage: car.mileage,
    transmission: car.transmission === "CVT" ? "CVT" : label(car.transmission),
    fuel: car.fuelType === "CNG" ? "CNG" : label(car.fuelType),
    location: car.location ?? "Location unavailable",
    color: "Unavailable",
    image: car.imageUrl ?? "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=900&q=80",
    description: car.description,
  };
}

function label(value: string) {
  return value[0] + value.slice(1).toLowerCase();
}

export const findCar = cache(async (id: string) => {
  if (!isObjectId(id)) return null;
  return prisma.car.findUnique({ where: { id: id.toLowerCase() }, include: { category: true } });
});
