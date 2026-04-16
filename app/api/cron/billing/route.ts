import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { addOneMonth } from "@/lib/billingUtils";

export async function GET(req: Request) {
  // Security: Check for CRON_SECRET header
  const authHeader = req.headers.get("Authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const customers = await prisma.user.findMany({
      where: { 
        role: "CUSTOMER",
        connectionStatus: "ACTIVE",
        packageId: { not: null }
      },
      include: { 
        package: true,
        bills: { where: { status: "UNPAID" } } // Pull unpaid bills to check duplicates
      }
    });

    const billsToCreate = customers
      .filter(c => c.bills.length === 0) // Prevent generating if they already have an UNPAID bill (or it's the same cycle)
      .map(c => ({
        userId: c.id,
        amount: c.package!.price,
        dueDate: addOneMonth(c.billingAnchorAt), 
        status: "UNPAID" as const
    }));

    if (billsToCreate.length === 0) {
      return NextResponse.json({ message: "No active customers with packages found." });
    }

    const createdBills = await prisma.bill.createMany({
      data: billsToCreate,
    });

    // To auto-suspend we can check if they have bills UNPAID past 30 days, but that's another cron!
    
    return NextResponse.json({ 
      success: true, 
      billsGenerated: createdBills.count 
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
