import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🚀 Starting database backfill...");

  // 1. Backfill Users
  const allUsers = await prisma.user.findMany();
  let userCount = 0;
  for (const user of allUsers) {
    if (user.billingAnchorAt === null || user.billingAnchorAt === undefined) {
      await prisma.user.update({
        where: { id: user.id },
        data: { billingAnchorAt: user.createdAt || new Date() },
      });
      userCount++;
    }
  }
  console.log(`👤 Updated ${userCount} users.`);

  // 2. Backfill Payments
  const allPayments = await prisma.payment.findMany();
  let paymentCount = 0;
  for (const payment of allPayments) {
    if (payment.monthsPaid === null || payment.monthsPaid === undefined) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { monthsPaid: 1 },
      });
      paymentCount++;
    }
  }
  console.log(`💳 Updated ${paymentCount} payments.`);

  console.log("✅ Backfill completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Backfill failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
