import { apiError, withUser } from "@/lib/api";
import { carInput } from "@/lib/car-management";
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const validTransmissions = ["AUTOMATIC", "MANUAL", "CVT"] as const;
const validFuelTypes = ["PETROL", "DIESEL", "HYBRID", "ELECTRIC", "CNG"] as const;
const validStatuses = ["AVAILABLE", "RESERVED", "SOLD"] as const;

function getNumber(value: string | null): number | undefined {
  if (value === null || value.trim() === "") return undefined;

  const number = Number(value);
  return Number.isInteger(number) && number >= 0 && number <= 2147483647 ? number : undefined;
}

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;

    const search = params.get("q")?.trim();
    const make = params.get("make")?.trim();
    const model = params.get("model")?.trim();

    const minPrice = getNumber(params.get("minPrice"));
    const maxPrice = getNumber(params.get("maxPrice"));
    const minYear = getNumber(params.get("minYear"));
    const maxYear = getNumber(params.get("maxYear"));

    const transmission = params.get("transmission");
    const fuelType = params.get("fuelType");
    const status = params.get("status");
    const categoryId = params.get("categoryId");

    const page = Math.max(1, getNumber(params.get("page")) ?? 1);
    const limit = Math.min(
      50,
      Math.max(1, getNumber(params.get("limit")) ?? 10)
    );

    if (
      (params.has("page") && !getNumber(params.get("page"))) ||
      (params.has("limit") && !getNumber(params.get("limit"))) ||
      (page - 1) * limit > 2147483647 ||
      [search, make, model].some((value) => value && value.length > 120)
    ) {
      return apiError("Invalid search or pagination.", 400);
    }

    // Validate numeric filters.
    if (
      (params.has("minPrice") && minPrice === undefined) ||
      (params.has("maxPrice") && maxPrice === undefined) ||
      (params.has("minYear") && minYear === undefined) ||
      (params.has("maxYear") && maxYear === undefined)
    ) {
      return NextResponse.json(
        { error: "Invalid numeric filter." },
        { status: 400 }
      );
    }

    if (
      (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) ||
      (minYear !== undefined && maxYear !== undefined && minYear > maxYear)
    ) {
      return NextResponse.json(
        { error: "Minimum value cannot exceed maximum value." },
        { status: 400 }
      );
    }

    if (
      transmission &&
      !validTransmissions.includes(transmission as typeof validTransmissions[number])
    ) {
      return NextResponse.json(
        { error: "Invalid transmission type." },
        { status: 400 }
      );
    }

    if (
      fuelType &&
      !validFuelTypes.includes(fuelType as typeof validFuelTypes[number])
    ) {
      return NextResponse.json(
        { error: "Invalid fuel type." },
        { status: 400 }
      );
    }

    if (
      status &&
      !validStatuses.includes(status as typeof validStatuses[number])
    ) {
      return NextResponse.json(
        { error: "Invalid car status." },
        { status: 400 }
      );
    }

    if (categoryId && !/^[a-fA-F0-9]{24}$/.test(categoryId)) {
      return NextResponse.json(
        { error: "Invalid category ID." },
        { status: 400 }
      );
    }

    // Build database filters.
    const where: Prisma.CarWhereInput = {
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" } },
              { make: { contains: search, mode: "insensitive" } },
              { model: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(make
        ? { make: { contains: make, mode: "insensitive" } }
        : {}),
      ...(model
        ? { model: { contains: model, mode: "insensitive" } }
        : {}),
      ...(minPrice !== undefined || maxPrice !== undefined
        ? {
            price: {
              ...(minPrice !== undefined ? { gte: minPrice } : {}),
              ...(maxPrice !== undefined ? { lte: maxPrice } : {}),
            },
          }
        : {}),
      ...(minYear !== undefined || maxYear !== undefined
        ? {
            year: {
              ...(minYear !== undefined ? { gte: minYear } : {}),
              ...(maxYear !== undefined ? { lte: maxYear } : {}),
            },
          }
        : {}),
      ...(transmission ? { transmission: transmission as typeof validTransmissions[number] } : {}),
      ...(fuelType ? { fuelType: fuelType as typeof validFuelTypes[number] } : {}),
      ...(status ? { status: status as typeof validStatuses[number] } : {}),
      ...(categoryId ? { categoryId } : {}),
    };

    // Sorting is restricted to approved fields.
    const sortByParam = params.get("sortBy") ?? "createdAt";
    const sortOrderParam = params.get("sortOrder") ?? "desc";

    const allowedSortFields = [
      "createdAt",
      "price",
      "year",
      "mileage",
      "title",
    ] as const;

    if (
      !allowedSortFields.includes(
        sortByParam as typeof allowedSortFields[number]
      ) ||
      !["asc", "desc"].includes(sortOrderParam)
    ) {
      return NextResponse.json(
        { error: "Invalid sorting option." },
        { status: 400 }
      );
    }

    const sortBy = sortByParam as typeof allowedSortFields[number];
    const sortOrder = sortOrderParam as "asc" | "desc";

    const skip = (page - 1) * limit;

    // Fetch cars and total count together.
    const [cars, totalCars] = await Promise.all([
      prisma.car.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ [sortBy]: sortOrder }, { id: "asc" }],
        include: {
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      }),
      prisma.car.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: cars,
      pagination: {
        page,
        limit,
        totalCars,
        totalPages: Math.ceil(totalCars / limit),
        hasNextPage: page * limit < totalCars,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.error("GET /api/cars error:", error);

    return NextResponse.json(
      { error: "Unable to fetch cars." },
      { status: 500 }
    );
  }
}

export function POST(request: Request) {
  return withUser(async () => {
    const input = carInput(await request.json().catch(() => null));
    if (!input) return apiError("Invalid car details.", 400);
    if (input.categoryId && !(await prisma.category.findUnique({ where: { id: input.categoryId } }))) {
      return apiError("Category not found.", 400);
    }
    const car = await prisma.car.create({ data: input });
    return Response.json({ success: true, data: car }, { status: 201 });
  }, true);
}
