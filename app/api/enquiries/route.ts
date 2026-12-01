import { apiError, withUser } from "@/lib/api";
import { createEnquiry, enquiryInput } from "@/lib/enquiries";
import { prisma } from "@/lib/prisma";

export function GET() {
  return withUser(async (user) => {
    const data = await prisma.enquiry.findMany({
      where: user.role === "ADMIN" ? {} : { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: { car: { select: { title: true } } },
    });
    return Response.json({ success: true, data });
  });
}

export function POST(request: Request) {
  return withUser(async (user) => {
    const body = await request.json().catch(() => null);
    const input = enquiryInput(body?.carId, body?.message, body?.contactPhone);
    if (!input) return apiError("Invalid enquiry details.", 400);
    const data = await createEnquiry(user.id, input);
    return data ? Response.json({ success: true, data }, { status: 201 }) : apiError("Car not found.", 404);
  });
}
