import { apiError, withUser } from "@/lib/api";
import { carError, carInput } from "@/lib/car-management";
import { prisma } from "@/lib/prisma";
import { findCar, isObjectId } from "@/lib/catalog";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isObjectId(id)) return Response.json({ error: "Invalid car ID." }, { status: 400 });

  try {
    const car = await findCar(id);
    if (!car) return Response.json({ error: "Car not found." }, { status: 404 });
    return Response.json({ success: true, data: car });
  } catch {
    return Response.json({ error: "Unable to load the car." }, { status: 500 });
  }
}

type Context = { params: Promise<{ id: string }> };

export function PATCH(request: Request, { params }: Context) {
  return withUser(async () => {
    const { id } = await params;
    if (!isObjectId(id)) return apiError("Invalid car ID.", 400);
    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body) || !Object.keys(body).length) return apiError("Invalid car details.", 400);
    const car = await findCar(id);
    if (!car) return apiError("Car not found.", 404);
    const input = carInput({ ...car, ...body });
    if (!input) return apiError("Invalid car details.", 400);
    if (input.categoryId && !(await prisma.category.findUnique({ where: { id: input.categoryId } }))) return apiError("Category not found.", 400);

    try {
      const data = Object.fromEntries(Object.entries(input).filter(([key]) => Object.hasOwn(body, key)));
      if (!Object.keys(data).length) return apiError("No supported fields supplied.", 400);
      const updated = await prisma.car.update({ where: { id: car.id }, data });
      return Response.json({ success: true, data: updated });
    } catch (error) {
      const result = carError(error);
      return apiError(result.error, result.status);
    }
  }, true);
}

export function DELETE(_request: Request, { params }: Context) {
  return withUser(async () => {
    const { id } = await params;
    if (!isObjectId(id)) return apiError("Invalid car ID.", 400);
    try {
      await prisma.car.delete({ where: { id: id.toLowerCase() } });
      return Response.json({ success: true });
    } catch (error) {
      const result = carError(error);
      return apiError(result.error, result.status);
    }
  }, true);
}
