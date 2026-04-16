import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const bills = await prisma.bill.findMany({
      include: { user: true },
      orderBy: { dueDate: "desc" },
    });

    let csv = "Due Date,Customer Name,Amount,Status,Created At\n";

    bills.forEach((b) => {
      const dueDate = new Date(b.dueDate).toLocaleDateString();
      const name = b.user.name.replace(/,/g, "");
      const amount = b.amount;
      const status = b.status;
      const createdAt = new Date(b.createdAt).toLocaleDateString();

      csv += `${dueDate},${name},${amount},${status},${createdAt}\n`;
    });

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": 'attachment; filename="ISP_Bills_Export.csv"',
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
