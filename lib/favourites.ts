import { Prisma } from "@prisma/client";
import { isObjectId } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";

export async function saveFavourite(userId: string, id: string, saved: boolean) {
  if (!isObjectId(id)) return { status: 400, error: "Invalid car ID." };
  const carId = id.toLowerCase();
  if (!saved) {
    await prisma.favorite.deleteMany({ where: { userId, carId } });
    return null;
  }
  if (!(await prisma.car.findUnique({ where: { id: carId }, select: { id: true } }))) {
    return { status: 404, error: "Car not found." };
  }
  try {
    await prisma.favorite.upsert({
      where: { userId_carId: { userId, carId } },
      create: { userId, carId },
      update: {},
    });
  } catch (error) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) throw error;
  }
  return null;
}
