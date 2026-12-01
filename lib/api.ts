import { currentUser } from "@/lib/session";

export function apiError(error: string, status: number) {
  return Response.json({ error }, { status });
}

export async function withUser(
  operation: (user: NonNullable<Awaited<ReturnType<typeof currentUser>>>) => Promise<Response>,
  admin = false,
) {
  try {
    const user = await currentUser();
    if (!user) return apiError("Sign in to continue.", 401);
    if (admin && user.role !== "ADMIN") return apiError("Administrator access is required.", 403);
    return await operation(user);
  } catch {
    return apiError("Unable to complete the request.", 500);
  }
}
