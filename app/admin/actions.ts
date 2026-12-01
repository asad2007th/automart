"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { carError, carInput } from "@/lib/car-management";
import { isObjectId } from "@/lib/catalog";
import { enquiryStatus } from "@/lib/enquiries";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/session";

export async function saveCar(id: string | null, _previous: string, form: FormData) {
  if (id !== null && (typeof id !== "string" || !isObjectId(id))) return "Invalid car ID.";
  const input = carInput({
    ...Object.fromEntries(form),
    year: Number(form.get("year")),
    price: Number(form.get("price")),
    mileage: form.get("mileage") === "" ? NaN : Number(form.get("mileage")),
    isFeatured: form.get("isFeatured") === "on",
  });
  if (!input) return "Check the car details and enter valid numbers and options.";

  try {
    if ((await currentUser())?.role !== "ADMIN") return "Administrator access is required.";
    if (input.categoryId && !(await prisma.category.findUnique({ where: { id: input.categoryId } }))) return "Category not found.";
    if (id) await prisma.car.update({ where: { id }, data: input });
    else await prisma.car.create({ data: input });
  } catch (error) {
    return carError(error).error;
  }
  revalidatePath("/");
  revalidatePath("/cars");
  revalidatePath("/admin");
  redirect("/admin");
}

export async function deleteCar(id: string, _previous: string, _form: FormData) {
  void _form;
  if (typeof id !== "string" || !isObjectId(id)) return "Invalid car ID.";
  try {
    if ((await currentUser())?.role !== "ADMIN") return "Administrator access is required.";
    await prisma.car.delete({ where: { id } });
  } catch (error) {
    return carError(error).error;
  }
  revalidatePath("/");
  revalidatePath("/cars");
  revalidatePath("/admin");
  redirect("/admin");
}

export async function updateEnquiry(id: string, _previous: string, form: FormData) {
  const status = enquiryStatus(form.get("status"));
  if (!status || typeof id !== "string" || !isObjectId(id)) return "Invalid enquiry or status.";
  try {
    if ((await currentUser())?.role !== "ADMIN") return "Administrator access is required.";
    await prisma.enquiry.update({ where: { id }, data: { status } });
    revalidatePath("/admin");
    revalidatePath("/dashboard");
    return "Status saved.";
  } catch {
    return "Unable to save the enquiry status.";
  }
}
