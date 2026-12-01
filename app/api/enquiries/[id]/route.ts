import { Prisma } from "@prisma/client";
import { apiError, withUser } from "@/lib/api";
import { isObjectId } from "@/lib/catalog";
import { enquiryStatus } from "@/lib/enquiries";
import { prisma } from "@/lib/prisma";

type Context = { params: Promise<{ id: string }> };

export function GET(_request: Request, { params }: Context) {
  return withUser(async (user) => {
    const { id } = await params;
    if (!isObjectId(id)) return apiError("Invalid enquiry ID.", 400);
    const data = await prisma.enquiry.findFirst({
      where: { id: id.toLowerCase(), ...(user.role === "ADMIN" ? {} : { userId: user.id }) },
    });
    return data ? Response.json({ success: true, data }) : apiError("Enquiry not found.", 404);
  });
}

export function PATCH(request: Request, { params }: Context) {
  return withUser(async () => {
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const status = enquiryStatus(body?.status);
    if (!isObjectId(id) || !status) return apiError("Invalid enquiry ID or status.", 400);
    try {
      const data = await prisma.enquiry.update({ where: { id: id.toLowerCase() }, data: { status } });
      return Response.json({ success: true, data });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return apiError("Enquiry not found.", 404);
      throw error;
    }
  }, true);
}
