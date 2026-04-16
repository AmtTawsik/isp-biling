import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { initSSLCommerzPayment } from "@/lib/sslcommerz";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { advanceMonths = 1 } = await req.json();

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { package: true }
    });

    if (!user || !user.package) {
      return NextResponse.json({ error: "User or package not found" }, { status: 400 });
    }

    // Generate Transaction ID
    const tran_id = `ADV_${Date.now()}_${user.id.slice(-6)}`;

    // Calculate total
    const totalAmount = user.package.price * advanceMonths;

    // SSLCommerz Payload
    const data = {
      total_amount: totalAmount,
      currency: "BDT",
      tran_id: tran_id,
      success_url: `${process.env.AUTH_URL}/api/payments/ipn`,
      fail_url: `${process.env.AUTH_URL}/api/payments/ipn`,
      cancel_url: `${process.env.AUTH_URL}/dashboard`,
      ipn_url: `${process.env.AUTH_URL}/api/payments/ipn`,
      shipping_method: "No",
      product_name: `ISP Advance - ${advanceMonths} Months`,
      product_category: "Telecom",
      product_profile: "non-physical-goods",
      cus_name: user.name,
      cus_email: user.email,
      cus_add1: "Dhaka",
      cus_city: "Dhaka",
      cus_country: "Bangladesh",
      cus_phone: user.phone || "01700000000",
      value_a: "ADVANCE",     // Special flag for IPN
      value_b: user.id,
      value_c: advanceMonths.toString()
    };

    // Create preliminary Payment log (billId is null)
    await prisma.payment.create({
      data: {
        userId: user.id,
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
