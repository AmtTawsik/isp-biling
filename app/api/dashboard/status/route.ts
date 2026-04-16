import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mikrotik } from "@/lib/mikrotik";
import { addMonths } from "@/lib/billingUtils";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id }
    });

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // 1. Fetch MikroTik Live Status
    let routerStats = null;
    if (user.pppoeUser) {
      routerStats = await mikrotik.getActiveSession(user.pppoeUser);
    }

    // 2. Calculate Expiry Date
    // We assume 1 month validity from the billing anchor.
    // If they have UNPAID bills, the expiry logic might differ depending on business rules.
    // Here we show the next projected billing anchor date.
    const renewalDate = addMonths(user.billingAnchorAt, 1);
    const now = new Date();
    const diffTime = renewalDate.getTime() - now.getTime();
    const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return NextResponse.json({
      online: routerStats?.isOnline || false,
      uptime: routerStats?.uptime || "-",
      traffic: routerStats ? {
        up: Math.round(routerStats.bytesIn / (1024 * 1024) * 100) / 100, // MB
        down: Math.round(routerStats.bytesOut / (1024 * 1024) * 100) / 100, // MB
      } : { up: 0, down: 0 },
      renewalDate: renewalDate.toISOString(),
      daysRemaining: daysRemaining > 0 ? daysRemaining : 0,
      pppoeUsername: user.pppoeUser || null,
      connectionStatus: user.connectionStatus // ACTIVE / SUSPENDED
    });

  } catch (error: any) {
    console.error("Dashboard Status API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
