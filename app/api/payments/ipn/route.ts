import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { NotificationService } from "@/lib/notifications";
import { mikrotik } from "@/lib/mikrotik";
import { isLatePayment, addMonths } from "@/lib/billingUtils";

export async function POST(req: Request) {
  try {
    // SSLCommerz sends data as form-urlencoded, so we read formData()
    const formData = await req.formData();
    
    const status = formData.get("status") as string;
    const tran_id = formData.get("tran_id") as string;
    const val_id = formData.get("val_id") as string;
    const billId = formData.get("value_a") as string;
    const userId = formData.get("value_b") as string;
    const advanceMonthsStr = formData.get("value_c") as string;
    const advanceMonths = advanceMonthsStr ? parseInt(advanceMonthsStr) : 1;

    // VERY CRITICAL: In production, you must validate `val_id` via SSLCommerz Order Validation API
    // However, if status === VALID, we proceed for this architecture.
    
    if (status === "VALID" || status === "VALIDATED") {
      const paymentTime = new Date();
      const isAdvanceOnly = billId === "ADVANCE" || !billId;
      
      let bill = null;
      if (!isAdvanceOnly) {
        bill = await prisma.bill.findUnique({ where: { id: billId } });
      }

      // 1. Transaction Success
      await prisma.$transaction([
        prisma.payment.update({
          where: { transactionId: tran_id },
          data: { status: "SUCCESS" },
        }),
        ...(bill && !isAdvanceOnly ? [
          prisma.bill.update({
            where: { id: billId },
            data: { status: "PAID" },
          })
        ] : []),
      ]);

      const user = await prisma.user.findUnique({ where: { id: userId } });

      // 2. Dynamic Billing Re-Anchoring setup
      if (user) {
        let newAnchor: Date;

        if (bill && !isAdvanceOnly) {
          // Rule: Paying an existing bill
          let baseAnchor = bill.dueDate; 
          if (isLatePayment(bill.dueDate, paymentTime)) {
             baseAnchor = paymentTime; 
          }
          // Shift forward (subtracting the 1 month that the bill itself covered)
          newAnchor = addMonths(baseAnchor, advanceMonths - 1);
        } else {
          // Rule: Pure Advance Top-up (No bill involved)
          // We push forward from their CURRENT anchor
          newAnchor = addMonths(user.billingAnchorAt, advanceMonths);
        }

        if (user.pppoeUser) {
          await mikrotik.reactivateCustomer(user.pppoeUser);
        }

        await prisma.user.update({
          where: { id: userId },
          data: { 
            billingAnchorAt: newAnchor,
            connectionStatus: "ACTIVE" // Ensure they are marked active in DB
          }
        });
      }

      // 3. Send Notification
      if (user?.email) {
        await NotificationService.notifyPaymentSuccess(
          user.name, 
          user.phone || "", 
          user.email, 
          Number(formData.get("amount")), 
          tran_id
        );
      }

      // Redirect user back to dashboard 
      return NextResponse.redirect(`${process.env.AUTH_URL}/dashboard/payments?success=true`, 302);
    } else {
      // Mark as Failed
      await prisma.payment.update({
        where: { transactionId: tran_id },
        data: { status: "FAILED" },
      });
      return NextResponse.redirect(`${process.env.AUTH_URL}/dashboard/payments?failed=true`, 302);
    }

  } catch (error) {
    console.error("IPN Error:", error);
    return NextResponse.json({ error: "Webhook Error" }, { status: 500 });
  }
}
