import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { auth } from "@/lib/auth";
import { logAction } from "@/lib/audit";
import { mikrotik } from "@/lib/mikrotik";

export async function GET() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "TECHNICIAN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const customers = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    include: { package: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(customers);
}

export async function POST(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "TECHNICIAN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { name, email, phone, packageId, password, pppoeUser, role } = await req.json();
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Security: Only ADMIN can create other Staff
    const targetRole = (role === "TECHNICIAN" || role === "ADMIN") && session.user.role !== "ADMIN" 
      ? "CUSTOMER" 
      : (role || "CUSTOMER");
    
    // 1. Database Creation
    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: hashedPassword,
        packageId: packageId || null,
        pppoeUser: pppoeUser || null,
        role: targetRole as any,
      },
      include: { package: true }
    });

    // 2. Hardware Provisioning (MikroTik)
    if (user.pppoeUser && user.package) {
      await mikrotik.createSecret(
        user.pppoeUser, 
        password, // Using plain password for the PPPoE secret
        user.package.name
      );
    }

    // 3. Audit Log
    await logAction(session.user.id, "CREATE_CUSTOMER", "User", user.id, { name: user.name, pppoe: user.pppoeUser });

    return NextResponse.json(user, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "TECHNICIAN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id, name, email, phone, packageId, password, pppoeUser, role } = await req.json();
    
    const existing = await prisma.user.findUnique({
       where: { id },
       include: { package: true }
    });
    if (!existing) throw new Error("Customer not found");

    const updateData: any = { name, email, phone, packageId, pppoeUser };
    
    // Security: Only ADMIN can change roles
    if (role && session.user.role === "ADMIN") {
      updateData.role = role;
    }
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
      include: { package: true }
    });

    // Sync to MikroTik if package or password changed
    if (updated.pppoeUser) {
      const profileChanged = existing.packageId !== updated.packageId;
      const passChanged = !!password;

      if (profileChanged || passChanged) {
        await mikrotik.updateSecret(updated.pppoeUser, {
           ...(passChanged && { password }),
           ...(profileChanged && updated.package && { profile: updated.package.name })
        });

        // Kick session to apply new profile/password
        if (profileChanged) {
          await mikrotik.kickSession(updated.pppoeUser);
        }
      }
    }

    // 3. Audit Log
    await logAction(session.user.id, "UPDATE_CUSTOMER", "User", updated.id, updateData);

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) throw new Error("Missing ID");

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new Error("User not found");

    // 1. Remove from Hardware
    if (user.pppoeUser) {
      await mikrotik.deleteSecret(user.pppoeUser);
    }

    // 2. Remove from Database
    await prisma.user.delete({ where: { id } });

    // 3. Audit Log
    await logAction(session.user.id, "DELETE_CUSTOMER", "User", id, { name: user.name });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
