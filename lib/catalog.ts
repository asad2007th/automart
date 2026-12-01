import type { Car as DatabaseCar } from "@prisma/client";
import type { Car } from "@/data/cars";
import { cache } from "react";
import { prisma } from "@/lib/prisma";

export const isObjectId = (value: string) => /^[a-f0-9]{24}$/i.test(value);

// Illustrative stock photos for the seeded catalogue, including older records.
const samplePhotos = new Map([
  ["Toyota Corolla Grande", "1621007947382-bb3c3994e3fb"],
  ["Honda Civic Oriel", "1552519507-da3b142c6e3d"],
  ["Suzuki Alto VXL", "1502877338535-766e1452684a"],
  ["Kia Sportage AWD", "1519641471654-76ce0107ad1b"],
  ["Hyundai Tucson", "1511919884226-fd3cad34687c"],
  ["Toyota Yaris ATIV", "1549317661-bd32c8ce0db2"],
  ["Honda City Aspire", "1492144534655-ae79c964c9d7"],
  ["Suzuki Swift GLX", "1504215680853-026ed2a45def"],
  ["Toyota Fortuner", "1544829099-b9a0c07fad1a"],
  ["MG HS", "1606664515524-ed2f786a0bd6"],
  ["Toyota Prius", "1551830820-330a71b99659"],
  ["Honda Vezel", "1544636331-e26879cd4d9b"],
  ["Suzuki Wagon R", "1533106418989-88406c7cc8ca"],
  ["Kia Picanto", "1489824904134-891ab64532f1"],
  ["Hyundai Elantra", "1541899481282-d53bffe3c35d"],
  ["Audi e-tron", "1605559424843-9e4c228bf1c2"],
  ["BMW iX", "1555215695-3004980ad54e"],
  ["Toyota Aqua", "1525609004556-c46c7d6cf023"],
  ["Honda BR-V", "1533473359331-0135ef1b58bf"],
  ["Nissan Leaf", "1542362567-b07e54358753"],
]);

export function toCarCard(car: DatabaseCar): Car {
  const listingPhoto = car.imageUrl?.trim();
  const samplePhoto = samplePhotos.get(`${car.make} ${car.model}`);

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
    image: listingPhoto || (samplePhoto ? `https://images.unsplash.com/photo-${samplePhoto}?w=900&q=80` : null),
    illustrativeImage: !listingPhoto && !!samplePhoto,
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
