import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const payments = await prisma.payment.findMany({
      include: { user: true },
      orderBy: { createdAt: "desc" },
    });

    // CSV Header
    let csv = "Date,Customer Name,Transaction ID,Amount,Method,Status\n";

    // Build CSV Rows
    payments.forEach((p) => {
      const date = new Date(p.createdAt).toLocaleDateString();
      const name = p.user.name.replace(/,/g, ""); // Remove commas to prevent CSV breakage
      const amount = p.amount;
      const method = p.method;
      const trxId = p.transactionId;
      const status = p.status;

      csv += `${date},${name},${trxId},${amount},${method},${status}\n`;
    });

    // Return as downloadable file
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": 'attachment; filename="ISP_Payments_Export.csv"',
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
