import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { mikrotik } from "@/lib/mikrotik";
import { NotificationService } from "@/lib/notifications";

export async function GET(req: Request) {
  // Security check for CRON_SECRET
  const authHeader = req.headers.get("Authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const gracePeriodDays = 3;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - gracePeriodDays);

    // 1. Find customers with UNPAID bills past the grace period
    const overdueBills = await prisma.bill.findMany({
      where: {
        status: "UNPAID",
        dueDate: {
          lt: cutoffDate,
        },
        user: {
          connectionStatus: "ACTIVE", // Only target those currenty active
        }
      },
      include: {
        user: true,
      },
    });

    if (overdueBills.length === 0) {
      return NextResponse.json({ message: "No overdue customers found for suspension." });
    }

    const suspensionResults = await Promise.all(
      overdueBills.map(async (bill) => {
        const user = bill.user;
        
        // 2. MikroTik Suspension
        let mikrotikSuccess = false;
        if (user.pppoeUser) {
          mikrotikSuccess = await mikrotik.suspendCustomer(user.pppoeUser);
        }

        // 3. Database Update
        await prisma.user.update({
          where: { id: user.id },
          data: { connectionStatus: "SUSPENDED" },
        });

        // 4. Notification
        await NotificationService.notifySuspension(
          user.name,
          user.phone || "",
          user.email
        );

        return {
          customer: user.name,
          mikrotik: mikrotikSuccess ? "SUCCESS" : "FAILED/SKIPPED",
        };
      })
    );

    return NextResponse.json({
      success: true,
      suspendedCount: suspensionResults.length,
      details: suspensionResults,
    });

  } catch (error: any) {
    console.error("Suspension Cron Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
