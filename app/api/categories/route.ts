import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true, description: true },
    });
    return Response.json({ success: true, data: categories });
  } catch {
    return Response.json({ error: "Unable to load categories." }, { status: 500 });
  }
}
