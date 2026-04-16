import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { mikrotik } from "@/lib/mikrotik";

export async function PATCH(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "TECHNICIAN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { userId, status } = await req.json(); // status = ACTIVE | SUSPENDED

    const user = await prisma.user.findUnique({ where: { id: userId }});
    if (!user) throw new Error("User not found");

    // 1. Hardware Integration Hook
    if (user.pppoeUser) {
      if (status === "SUSPENDED") {
        await mikrotik.suspendCustomer(user.pppoeUser);
      } else {
        await mikrotik.reactivateCustomer(user.pppoeUser);
      }
    }

    // 2. Local DB Sync
    const updated = await prisma.user.update({
      where: { id: userId },
      data: { connectionStatus: status },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
