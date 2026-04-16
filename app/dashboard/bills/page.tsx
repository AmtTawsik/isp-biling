import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import CustomerBillsClient from "./CustomerBillsClient";

export default async function CustomerBills() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const bills = await prisma.bill.findMany({
    where: { userId: session.user.id },
    orderBy: { dueDate: "desc" },
  });

  return <CustomerBillsClient bills={bills} />;
}
