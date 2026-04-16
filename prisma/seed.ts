import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // 1. Create Packages
  const pkg1 = await prisma.package.create({
    data: {
      name: "Basic",
      speed: "10 Mbps",
      price: 500,
    },
  });

  const pkg2 = await prisma.package.create({
    data: {
      name: "Standard",
      speed: "25 Mbps",
      price: 1000,
    },
  });

  const pkg3 = await prisma.package.create({
    data: {
      name: "Premium",
      speed: "50 Mbps",
      price: 1800,
    },
  });

  console.log("Packages created");

  // 2. Create Admin
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@isp.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@isp.com",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  console.log("Admin created");

  // 3. Create Customers
  const customerPassword = await bcrypt.hash("customer123", 10);
  const user1 = await prisma.user.upsert({
    where: { email: "customer1@isp.com" },
    update: {},
    create: {
      name: "John Doe",
      email: "customer1@isp.com",
      phone: "01700000001",
      password: customerPassword,
      role: "CUSTOMER",
      packageId: pkg1.id,
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: "customer2@isp.com" },
    update: {},
    create: {
      name: "Jane Smith",
      email: "customer2@isp.com",
      phone: "01700000002",
      password: customerPassword,
      role: "CUSTOMER",
      packageId: pkg2.id,
    },
  });

  console.log("Customers created");

  // 4. Create Bills for customer1
  await prisma.bill.create({
    data: {
      userId: user1.id,
      amount: pkg1.price,
      dueDate: new Date(new Date().setDate(new Date().getDate() + 7)), // Due in 7 days
      status: "UNPAID",
    },
  });

  // Create partially paid / history for customer2
  const bill2 = await prisma.bill.create({
    data: {
      userId: user2.id,
      amount: pkg2.price,
      dueDate: new Date(new Date().setDate(new Date().getDate() - 15)), // Due 15 days ago
      status: "PAID",
    },
  });

  await prisma.payment.create({
    data: {
      userId: user2.id,
      billId: bill2.id,
      amount: bill2.amount,
      method: "MOCK",
      transactionId: "TXN_" + Math.random().toString(36).substring(2, 9).toUpperCase(),
      status: "SUCCESS"
    }
  });

  console.log("Bills and Payments created");
  console.log("Seeding finished.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
