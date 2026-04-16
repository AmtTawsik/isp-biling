import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { notifications } from "@/lib/notifications";
import { logAction } from "@/lib/audit";
import { isLatePayment, addMonths } from "@/lib/billingUtils";

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let where = {};
  if (session.user.role === "CUSTOMER") {
    where = { userId: session.user.id };
  }

  const payments = await prisma.payment.findMany({
    where,
    include: { user: true, bill: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(payments);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session || session.user.role !== "CUSTOMER") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { billId, advanceMonths = 1, method } = await req.json();

    // Verify bill belongs to user and is unpaid
    const bill = await prisma.bill.findUnique({ where: { id: billId } });
    if (!bill || bill.userId !== session.user.id || bill.status === "PAID") {
      return NextResponse.json({ error: "Invalid bill" }, { status: 400 });
    }

    // Mock payment processing (simulate delay)
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Create payment using transaction to ensure consistency
    const transactionId = "TXN_" + Math.random().toString(36).substring(2, 10).toUpperCase();

    const [payment, updatedBill] = await prisma.$transaction([
      prisma.payment.create({
        data: {
          userId: session.user.id,
          billId,
          amount: bill.amount * advanceMonths,
          monthsPaid: advanceMonths,
          method: method || "MOCK",
          transactionId,
          status: "SUCCESS",
        },
      }),
      prisma.bill.update({
        where: { id: billId },
        data: { status: "PAID" },
      }),
    ]);

    const paymentTime = new Date();
    
    // Calculate new Anchor baseline
    let baseAnchor = bill.dueDate; // On-time baseline
    if (isLatePayment(bill.dueDate, paymentTime)) {
      baseAnchor = paymentTime;    // Late baseline
    }

    // Shift Anchor by advance multiple - 1 (since 1 month is consumed by the bill itself)
    const newAnchor = addMonths(baseAnchor, advanceMonths - 1);

    await prisma.user.update({
      where: { id: session.user.id },
      data: { billingAnchorAt: newAnchor }
    });

    // 3. Audit Log
    await logAction(session.user.id, "PAY_BILL", "Bill", billId, { amount: bill.amount * advanceMonths, trxId: transactionId });

    // Send mock notification
    if (session.user.email) {
      await notifications.notifyPaymentSuccess(
        session.user.name || "Customer",
        "01700000000",
        session.user.email,
        bill.amount * advanceMonths,
        transactionId
      );
    }

    return NextResponse.json(payment, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
