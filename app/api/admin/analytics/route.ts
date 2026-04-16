import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    // 1. Get Revenue for last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const payments = await prisma.payment.findMany({
      where: {
        status: "SUCCESS",
        createdAt: { gte: sixMonthsAgo }
      },
      select: { amount: true, createdAt: true }
    });

    const monthlyRevenue: Record<string, number> = {};
    payments.forEach(p => {
      const month = p.createdAt.toLocaleString('default', { month: 'short' });
      monthlyRevenue[month] = (monthlyRevenue[month] || 0) + p.amount;
    });

    const revenueTrend = Object.entries(monthlyRevenue).map(([month, amount]) => ({
      month,
      revenue: amount
    }));

    // 2. Package Popularity (Distribution)
    const packageStats = await prisma.package.findMany({
      include: {
        _count: { select: { users: true } }
      }
    });

    const packageDistribution = packageStats.map(pkg => ({
      name: pkg.name,
      value: pkg._count.users
    }));

    // 3. User Growth (New signups per month)
    const users = await prisma.user.findMany({
      where: { role: "CUSTOMER", createdAt: { gte: sixMonthsAgo } },
      select: { createdAt: true }
    });

    const growthStats: Record<string, number> = {};
    users.forEach(u => {
      const month = u.createdAt.toLocaleString('default', { month: 'short' });
      growthStats[month] = (growthStats[month] || 0) + 1;
    });

    const userGrowth = Object.entries(growthStats).map(([month, count]) => ({
      month,
      newUsers: count
    }));

    // 4. Ticket Status
    const tickets = await prisma.ticket.groupBy({
      by: ['status'],
      _count: true
    });

    const ticketSummary = tickets.map(t => ({
      status: t.status,
      count: t._count
    }));

    return NextResponse.json({
      revenueTrend,
      packageDistribution,
      userGrowth,
      ticketSummary
    });

  } catch (error: any) {
    console.error("Analytics API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
