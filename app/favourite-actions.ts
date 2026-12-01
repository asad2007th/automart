"use server";

import { revalidatePath } from "next/cache";
import { currentUser } from "@/lib/session";
import { saveFavourite } from "@/lib/favourites";

export async function changeFavourite(id: string, saved: boolean) {
  if (typeof id !== "string" || typeof saved !== "boolean") return { error: "Invalid favourite." };
  try {
    const user = await currentUser();
    if (!user) return { signIn: true };
    const error = await saveFavourite(user.id, id, saved);
    if (error) return { error: error.error };
    revalidatePath("/favourites");
    return { saved };
  } catch {
    return { error: "Unable to update your favourites." };
  }
}
