import "dotenv/config";
import {
  PrismaClient,
  Role,
  Transmission,
  FuelType,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting AutoMart database seeding...");

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL is required to seed the database.");
  const local = /^mongodb:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?(?:[/?]|$)/i.test(databaseUrl);
  const adminSecret = process.env.SEED_ADMIN_PASSWORD ?? (local ? "Admin@12345" : "");
  const userSecret = process.env.SEED_USER_PASSWORD ?? (local ? "User@12345" : "");
  if (!local && (
    [adminSecret, userSecret].some((secret) => secret.length < 16 || Buffer.byteLength(secret) > 72) ||
    adminSecret === userSecret
  )) {
    throw new Error("Hosted seeding requires distinct SEED_ADMIN_PASSWORD and SEED_USER_PASSWORD values of at least 16 characters and at most 72 bytes.");
  }
  const adminPassword = await bcrypt.hash(adminSecret, 12);
  const userPassword = await bcrypt.hash(userSecret, 12);

  await prisma.user.upsert({
    where: { email: "admin@automart.com" },
    update: {},
    create: {
      name: "AutoMart Admin",
      email: "admin@automart.com",
      passwordHash: adminPassword,
      role: Role.ADMIN,
    },
  });

  console.log("Admin account created or already exists.");

  await prisma.user.upsert({
    where: { email: "user@automart.com" },
    update: {},
    create: {
      name: "Demo User",
      email: "user@automart.com",
      passwordHash: userPassword,
      role: Role.USER,
    },
  });

  console.log("Normal user created or already exists.");

  const categories = [
    { name: "SUV", slug: "suv", description: "Sport Utility Vehicles" },
    { name: "Sedan", slug: "sedan", description: "Comfortable sedan cars" },
    { name: "Hatchback", slug: "hatchback", description: "Compact hatchback cars" },
    { name: "Electric", slug: "electric", description: "Electric vehicles" },
  ];

  const categoryIds: Record<string, string> = {};

  for (const category of categories) {
    const saved = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        description: category.description,
      },
      create: category,
    });

    categoryIds[category.slug] = saved.id;
  }

  console.log("Four categories created or already exist.");

  const cars = [
    ["Toyota Corolla Grande 2022", "Toyota", "Corolla Grande", 2022, 6500000, 35000, "AUTOMATIC", "PETROL", "sedan", "Islamabad"],
    ["Honda Civic Oriel 2021", "Honda", "Civic Oriel", 2021, 7200000, 42000, "AUTOMATIC", "PETROL", "sedan", "Rawalpindi"],
    ["Suzuki Alto VXL 2023", "Suzuki", "Alto VXL", 2023, 2700000, 18000, "AUTOMATIC", "PETROL", "hatchback", "Islamabad"],
    ["Kia Sportage AWD 2022", "Kia", "Sportage AWD", 2022, 7800000, 30000, "AUTOMATIC", "PETROL", "suv", "Lahore"],
    ["Hyundai Tucson 2023", "Hyundai", "Tucson", 2023, 8500000, 22000, "AUTOMATIC", "PETROL", "suv", "Islamabad"],
    ["Toyota Yaris ATIV 2022", "Toyota", "Yaris ATIV", 2022, 4600000, 28000, "AUTOMATIC", "PETROL", "sedan", "Karachi"],
    ["Honda City Aspire 2023", "Honda", "City Aspire", 2023, 5100000, 15000, "AUTOMATIC", "PETROL", "sedan", "Islamabad"],
    ["Suzuki Swift GLX 2022", "Suzuki", "Swift GLX", 2022, 3900000, 25000, "AUTOMATIC", "PETROL", "hatchback", "Lahore"],
    ["Toyota Fortuner 2021", "Toyota", "Fortuner", 2021, 14500000, 50000, "AUTOMATIC", "DIESEL", "suv", "Islamabad"],
    ["MG HS 2022", "MG", "HS", 2022, 8500000, 32000, "AUTOMATIC", "PETROL", "suv", "Karachi"],
    ["Toyota Prius 2020", "Toyota", "Prius", 2020, 6500000, 60000, "CVT", "HYBRID", "sedan", "Islamabad"],
    ["Honda Vezel 2021", "Honda", "Vezel", 2021, 7200000, 40000, "AUTOMATIC", "HYBRID", "suv", "Lahore"],
    ["Suzuki Wagon R 2021", "Suzuki", "Wagon R", 2021, 2300000, 45000, "MANUAL", "PETROL", "hatchback", "Rawalpindi"],
    ["Kia Picanto 2022", "Kia", "Picanto", 2022, 2900000, 26000, "AUTOMATIC", "PETROL", "hatchback", "Islamabad"],
    ["Hyundai Elantra 2022", "Hyundai", "Elantra", 2022, 6200000, 31000, "AUTOMATIC", "PETROL", "sedan", "Karachi"],
    ["Audi e-tron 2022", "Audi", "e-tron", 2022, 18000000, 20000, "AUTOMATIC", "ELECTRIC", "electric", "Islamabad"],
    ["BMW iX 2023", "BMW", "iX", 2023, 25000000, 12000, "AUTOMATIC", "ELECTRIC", "electric", "Lahore"],
    ["Toyota Aqua 2021", "Toyota", "Aqua", 2021, 4300000, 35000, "CVT", "HYBRID", "hatchback", "Islamabad"],
    ["Honda BR-V 2022", "Honda", "BR-V", 2022, 5600000, 27000, "AUTOMATIC", "PETROL", "suv", "Rawalpindi"],
    ["Nissan Leaf 2021", "Nissan", "Leaf", 2021, 5500000, 30000, "AUTOMATIC", "ELECTRIC", "electric", "Islamabad"],
  ];

  let inserted = 0;
  for (const car of cars) {
    const [
      title, make, model, year, price, mileage,
      transmission, fuelType, category, location,
    ] = car;
    const existing = await prisma.car.findFirst({
      where: { title: String(title), make: String(make), model: String(model), year: Number(year) },
      select: { id: true },
    });
    if (existing) continue;

    await prisma.car.create({
      data: {
        title: String(title),
        make: String(make),
        model: String(model),
        year: Number(year),
        price: Number(price),
        mileage: Number(mileage),
        transmission: Transmission[transmission as keyof typeof Transmission],
        fuelType: FuelType[fuelType as keyof typeof FuelType],
        description: `${String(title)} - well-maintained vehicle.`,
        location: String(location),
        categoryId: categoryIds[String(category)],
        isFeatured: Number(year) >= 2022,
      },
    });
    inserted++;
  }
  console.log(`${inserted} sample cars inserted.`);
  console.log("AutoMart database seeding completed!");
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
