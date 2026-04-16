import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import jsPDF from "jspdf";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const resolvedParams = await params;

  const bill = await prisma.bill.findUnique({
    where: { id: resolvedParams.id },
    include: { user: true, payments: true },
  });

  if (!bill) return NextResponse.json({ error: "Bill not found" }, { status: 404 });

  // Security: Only Admin or the Customer who owns the bill can download it
  if (session.user.role !== "ADMIN" && bill.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Generate PDF
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(22);
  doc.setTextColor(16, 185, 129); // Primary color
  doc.text("ISP BILLING INVOICE", 105, 20, { align: "center" });

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Invoice ID: ${bill.id.slice(-8).toUpperCase()}`, 105, 30, { align: "center" });
  doc.text(`Date Generated: ${new Date().toLocaleDateString()}`, 105, 35, { align: "center" });

  // Line
  doc.setLineWidth(0.5);
  doc.line(20, 45, 190, 45);

  // Customer Details
  doc.setFontSize(12);
  doc.setTextColor(20, 20, 20);
  doc.text("Billed To:", 20, 55);
  
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text(bill.user.name, 20, 62);
  doc.text(bill.user.email, 20, 68);
  if (bill.user.phone) doc.text(bill.user.phone, 20, 74);

  // Bill Details Box
  doc.setFillColor(248, 250, 252);
  doc.rect(20, 90, 170, 50, "F");

  doc.setFontSize(12);
  doc.setTextColor(20, 20, 20);
  doc.text("Description", 25, 100);
  doc.text("Due Date", 100, 100);
  doc.text("Amount", 160, 100);

  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text("Monthly Internet Subscription", 25, 115);
  doc.text(new Date(bill.dueDate).toLocaleDateString(), 100, 115);
  
  doc.setFontSize(12);
  doc.setTextColor(220, 38, 38); // Red
  doc.text(`Tk. ${bill.amount.toFixed(2)}`, 160, 115);

  // Status Stamp
  doc.setFontSize(20);
  if (bill.status === "PAID") {
    doc.setTextColor(16, 185, 129); // Green
    doc.text("PAID IN FULL", 105, 160, { align: "center" });
    const payment = bill.payments[0];
    if (payment) {
      doc.setFontSize(10);
      doc.text(`TX ID: ${payment.transactionId}`, 105, 170, { align: "center" });
    }
  } else {
    doc.setTextColor(239, 68, 68); // Red
    doc.text("UNPAID", 105, 160, { align: "center" });
  }

  // Footer
  doc.setFontSize(9);
  doc.setTextColor(150, 150, 150);
  doc.text("Thank you for choosing our ISP services. For support, please open a ticket in your dashboard.", 105, 270, { align: "center" });

  // Convert to Buffer and return
  const pdfBuffer = doc.output("arraybuffer");
  
  return new NextResponse(pdfBuffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="invoice-${bill.id.slice(-6)}.pdf"`,
    },
  });
}
