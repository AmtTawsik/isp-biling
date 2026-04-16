import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { initSSLCommerzPayment } from "@/lib/sslcommerz";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { billId, advanceMonths = 1 } = await req.json();

    const bill = await prisma.bill.findUnique({
      where: { id: billId },
      include: { user: true }
    });

    if (!bill || bill.status === "PAID") {
      return NextResponse.json({ error: "Invalid bill" }, { status: 400 });
    }

    // Generate strict Transaction ID
    const tran_id = `TXN_${Date.now()}_${bill.id}`;

    // Calculate total
    const totalAmount = bill.amount * advanceMonths;

    // SSLCommerz Required Payload
    const data = {
      total_amount: totalAmount,
      currency: "BDT",
      tran_id: tran_id, // use unique tran_id for each api call
      success_url: `${process.env.AUTH_URL}/api/payments/ipn`,
      fail_url: `${process.env.AUTH_URL}/api/payments/ipn`,
      cancel_url: `${process.env.AUTH_URL}/dashboard`,
      ipn_url: `${process.env.AUTH_URL}/api/payments/ipn`,
      shipping_method: "No",
      product_name: "ISP Internet Bill",
      product_category: "Telecom",
      product_profile: "non-physical-goods",
      cus_name: bill.user.name,
      cus_email: bill.user.email,
      cus_add1: "Dhaka",
      cus_add2: "Dhaka",
      cus_city: "Dhaka",
      cus_state: "Dhaka",
      cus_postcode: "1000",
      cus_country: "Bangladesh",
      cus_phone: bill.user.phone || "01700000000",
      cus_fax: "01700000000",
      ship_name: bill.user.name,
      ship_add1: "Dhaka",
      ship_add2: "Dhaka",
      ship_city: "Dhaka",
      ship_state: "Dhaka",
      ship_postcode: 1000,
      ship_country: "Bangladesh",
      value_a: bill.id,     // Pass the DB Bill ID
      value_b: session.user.id, // Pass the DB User ID
      value_c: advanceMonths.toString() // Pass the advance multiple
    };

    // Create preliminary Payment log
    await prisma.payment.create({
      data: {
        userId: session.user.id,
        billId: bill.id,
        amount: totalAmount,
        monthsPaid: advanceMonths,
        method: "SSLCOMMERZ",
        transactionId: tran_id,
        status: "PENDING"
      }
    });

    const apiResponse = await initSSLCommerzPayment(data);
    if (apiResponse?.GatewayPageURL) {
      return NextResponse.json({ url: apiResponse.GatewayPageURL });
    } else {
      throw new Error(apiResponse?.failedreason || "SSLCommerz initialization failed");
    }

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
