"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/session";

type Feedback = { message: string; ok: boolean };

export async function sendContact(_previous: Feedback, form: FormData): Promise<Feedback> {
  const raw = form.get("message");
  const message = typeof raw === "string" ? raw.trim() : "";
  if (message.length < 10 || message.length > 2000) {
    return { message: "Enter a message of 10 to 2,000 characters.", ok: false };
  }
  try {
    const user = await currentUser();
    if (!user) return { message: "Sign in to send a message.", ok: false };
    await prisma.contactMessage.create({ data: { userId: user.id, message } });
    revalidatePath("/admin");
    return { message: "Your message was sent.", ok: true };
  } catch {
    return { message: "Unable to send your message.", ok: false };
  }
}

export async function submitSellerRequest(_previous: Feedback, form: FormData): Promise<Feedback> {
  const rawTitle = form.get("title");
  const rawPhone = form.get("phone");
  const title = typeof rawTitle === "string" ? rawTitle.trim() : "";
  const phone = typeof rawPhone === "string" ? rawPhone.replace(/[\s-]/g, "") : "";
  const price = Number(form.get("price"));
  const year = Number(form.get("year"));

  if (title.length < 3 || title.length > 120) return { message: "Enter a valid car name.", ok: false };
  if (!Number.isInteger(price) || price < 1 || price > 2147483647) return { message: "Enter a valid price.", ok: false };
  if (!Number.isInteger(year) || year < 1980 || year > new Date().getFullYear()) return { message: "Enter a valid manufacturing year.", ok: false };
  if (!/^\+?\d{10,15}$/.test(phone)) return { message: "Enter a valid phone number.", ok: false };

  try {
    const user = await currentUser();
    if (!user) return { message: "Sign in to submit a listing request.", ok: false };
    await prisma.sellerRequest.create({ data: { userId: user.id, title, price, year, phone } });
    revalidatePath("/admin");
    return { message: "Your listing request was sent for review.", ok: true };
  } catch {
    return { message: "Unable to submit your listing request.", ok: false };
  }
}
