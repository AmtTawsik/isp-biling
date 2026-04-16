import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { logAction } from "@/lib/audit";

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");

  let where = {};
  if (session.user.role === "CUSTOMER") {
    where = { userId: session.user.id };
  } else if (userId) {
    where = { userId };
  }

  const bills = await prisma.bill.findMany({
    where,
    include: { user: true },
    orderBy: { dueDate: "desc" },
  });
  return NextResponse.json(bills);
}

export async function POST(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { userId, amount, dueDate } = await req.json();
    const bill = await prisma.bill.create({
      data: {
        userId,
        amount: Number(amount),
        dueDate: new Date(dueDate),
        status: "UNPAID",
      },
    });

    await logAction(session.user.id, "GENERATE_BILL", "Bill", bill.id, { amount, userId });

    return NextResponse.json(bill, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
