"use server";

import { revalidatePath } from "next/cache";
import { currentUser } from "@/lib/session";
import { createEnquiry, enquiryInput } from "@/lib/enquiries";

export async function submitEnquiry(_previous: { message: string; ok: boolean }, form: FormData) {
  const input = enquiryInput(form.get("carId"), form.get("message"), form.get("contactPhone"));
  if (!input) return { message: "Enter a message of 10 to 2,000 characters and check your phone number.", ok: false };
  try {
    const user = await currentUser();
    if (!user) return { message: "Sign in to submit an enquiry.", ok: false };
    if (!(await createEnquiry(user.id, input))) return { message: "This car is no longer listed.", ok: false };
    revalidatePath("/dashboard");
    revalidatePath("/admin");
    return { message: "Your enquiry was sent.", ok: true };
  } catch {
    return { message: "Unable to send the enquiry. Please try again.", ok: false };
  }
}
