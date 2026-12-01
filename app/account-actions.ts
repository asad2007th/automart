"use server";

import { AuthError } from "next-auth";
import { Prisma } from "@prisma/client";
import { hash } from "bcryptjs";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import { callbackPath, credentials } from "@/lib/accounts";
import { prisma } from "@/lib/prisma";

export async function login(_previous: string, form: FormData) {
  const input = credentials(form.get("email"), form.get("password"));
  if (!input) return "Enter a valid email and password.";
  try {
    await signIn("credentials", { ...input, redirectTo: callbackPath(form.get("callbackUrl")) });
  } catch (error) {
    if (error instanceof AuthError) {
      return error.type === "CredentialsSignin" ? "Incorrect email or password." : "Unable to sign in right now.";
    }
    throw error;
  }
  return "";
}

export async function register(_previous: string, form: FormData) {
  const name = form.get("name");
  const input = credentials(form.get("email"), form.get("password"));
  if (typeof name !== "string" || !name.trim() || name.trim().length > 80) return "Enter a name of 1 to 80 characters.";
  if (!input || input.password.length < 8) return "Enter a valid email and a password of at least 8 characters (maximum 72 bytes).";

  try {
    await prisma.user.create({
      data: { name: name.trim(), email: input.email, passwordHash: await hash(input.password, 12), role: "USER" },
      select: { id: true },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return "An account already uses this email.";
    }
    return "Unable to create an account right now.";
  }

  const target = callbackPath(form.get("callbackUrl"));
  redirect(`/login?registered=1&callbackUrl=${encodeURIComponent(target)}`);
}

export async function logout() {
  await signOut({ redirectTo: "/" });
}
