import { withUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export function GET() {
  return withUser(async (user) => {
    const data = await prisma.favorite.findMany({ where: { userId: user.id }, select: { carId: true } });
    return Response.json({ success: true, data });
  });
}
