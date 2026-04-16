import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

import { logAction } from "@/lib/audit";

export async function GET() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const packages = await prisma.package.findMany({
    orderBy: { price: "asc" },
  });
  return NextResponse.json(packages);
}

export async function POST(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { name, speed, price } = await req.json();
    const pkg = await prisma.package.create({
      data: {
        name,
        speed,
        price: Number(price),
      },
    });

    await logAction(session.user.id, "CREATE_PACKAGE", "Package", pkg.id, { name, price });

    return NextResponse.json(pkg, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id, name, speed, price } = await req.json();
    const pkg = await prisma.package.update({
      where: { id },
      data: {
        name,
        speed,
        price: Number(price),
      },
    });

    await logAction(session.user.id, "UPDATE_PACKAGE", "Package", pkg.id, { name, price });

    return NextResponse.json(pkg);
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

    const pkg = await prisma.package.delete({ where: { id } });

    await logAction(session.user.id, "DELETE_PACKAGE", "Package", id, { name: pkg.name });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
