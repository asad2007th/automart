import { EnquiryStatus } from "@prisma/client";
import { isObjectId } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";

export function enquiryInput(carId: unknown, message: unknown, contactPhone: unknown) {
  if (typeof carId !== "string" || !isObjectId(carId)) return null;
  if (typeof message !== "string" || message.trim().length < 10 || message.trim().length > 2000) return null;
  if (contactPhone != null && (typeof contactPhone !== "string" || (contactPhone.trim() && !/^[+\d ()-]{7,25}$/.test(contactPhone.trim())))) return null;
  return { carId: carId.toLowerCase(), message: message.trim(), contactPhone: contactPhone?.trim() || null };
}

export async function createEnquiry(userId: string, input: NonNullable<ReturnType<typeof enquiryInput>>) {
  if (!(await prisma.car.findUnique({ where: { id: input.carId }, select: { id: true } }))) return null;
  return prisma.enquiry.create({ data: { ...input, userId } });
}

export function enquiryStatus(value: unknown): EnquiryStatus | null {
  return Object.values(EnquiryStatus).find((status) => status === value) ?? null;
}
