import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mikrotik } from "@/lib/mikrotik";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id }
    });

    if (!user || !user.pppoeUser) {
      return NextResponse.json({ error: "No PPPoE account linked" }, { status: 404 });
    }

    // Usually we don't store plain PPPoE pass in DB, but for this simpler architecture
    // we use a logic where we can show it if needed, or just allow reset.
    // For now, let's allow them to see the username. 
    // If we want them to see the password, we'd need it in the User model.
    return NextResponse.json({ pppoeUser: user.pppoeUser });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { newPassword } = await req.json();
    if (!newPassword || newPassword.length < 4) {
      return NextResponse.json({ error: "Password too short" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id }
    });

    if (!user || !user.pppoeUser) {
      return NextResponse.json({ error: "No PPPoE account linked" }, { status: 404 });
    }

    // 1. Update on MikroTik
    const success = await mikrotik.updateSecret(user.pppoeUser, { password: newPassword });
    if (!success) {
      return NextResponse.json({ error: "Router connection failed" }, { status: 503 });
    }

    // 2. KICK the session to force reconnection with new password
    await mikrotik.kickSession(user.pppoeUser);

    return NextResponse.json({ success: true, message: "Router password updated and session reset" });

  } catch (error: any) {
    console.error("PPPoE Reset Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
