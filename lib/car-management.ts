import { CarStatus, FuelType, Transmission, Prisma } from "@prisma/client";
import { isObjectId } from "@/lib/catalog";

export function carInput(body: unknown): Prisma.CarUncheckedCreateInput | null {
  if (!body || typeof body !== "object") return null;
  const data = body as Record<string, unknown>;
  const text = (key: string, length: number) => typeof data[key] === "string" && data[key].trim().length <= length ? data[key].trim() : null;
  const title = text("title", 120);
  const make = text("make", 60);
  const model = text("model", 60);
  const description = text("description", 4000);
  const location = text("location", 120);
  const categoryId = text("categoryId", 24);
  const imageUrl = text("imageUrl", 1000);
  const { year, price, mileage, transmission, fuelType, status, isFeatured } = data;

  if (!title || !make || !model || !description) return null;
  if ((data.categoryId && (!categoryId || !isObjectId(categoryId))) || (data.imageUrl && (!imageUrl || !/^https:\/\/images\.unsplash\.com\//.test(imageUrl)))) return null;
  if (typeof year !== "number" || !Number.isInteger(year) || year < 1886 || year > new Date().getFullYear() + 1) return null;
  if (typeof price !== "number" || !Number.isInteger(price) || price < 1 || price > 2147483647) return null;
  if (typeof mileage !== "number" || !Number.isInteger(mileage) || mileage < 0 || mileage > 2147483647) return null;
  if (!Object.values(Transmission).includes(transmission as Transmission) || !Object.values(FuelType).includes(fuelType as FuelType)) return null;
  if (status !== undefined && !Object.values(CarStatus).includes(status as CarStatus)) return null;
  if (isFeatured !== undefined && typeof isFeatured !== "boolean") return null;
  return {
    title, make, model, description, location: location || null, categoryId: categoryId?.toLowerCase() || null,
    imageUrl: imageUrl || null, year, price, mileage, transmission: transmission as Transmission, fuelType: fuelType as FuelType,
    status: (status as CarStatus | undefined) ?? "AVAILABLE", isFeatured: isFeatured ?? false,
  };
}

export function carError(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") return { status: 404, error: "Car not found." };
    if (error.code === "P2014" || error.code === "P2003") return { status: 409, error: "This car has related records and cannot be deleted." };
  }
  return { status: 500, error: "Unable to save the car." };
}
