import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const ticket = await prisma.ticket.findUnique({
      where: { id },
      include: {
        messages: {
          orderBy: { createdAt: "asc" }
        }
      }
    });

    if (!ticket) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });

    // Security: Only the creator, Admin, or Technician can view the ticket
    if (ticket.userId !== session.user.id && 
        session.user.role !== "ADMIN" && 
        session.user.role !== "TECHNICIAN"
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(ticket);

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { content } = await req.json();
    if (!content) return NextResponse.json({ error: "Content required" }, { status: 400 });

@ -41,7 +41,7 @@
   try {
     const { content } = await req.json();
     if (!content) return NextResponse.json({ error: "Content required" }, { status: 400 });
 
     const ticket = await prisma.ticket.findUnique({
-      where: { id: params.id }
+      where: { id }
     });

    if (!ticket) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });

    // Security check
    if (ticket.userId !== session.user.id && session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const newMessage = await prisma.ticketMessage.create({
      data: {
        ticketId: id,
        senderId: session.user.id,
        content,
        isAdmin: session.user.role === "ADMIN" || session.user.role === "TECHNICIAN",
      }
    });

    // Optionally update ticket status to OPEN if user replies
    if (session.user.role === "CUSTOMER") {
        await prisma.ticket.update({
            where: { id },
            data: { status: "OPEN" }
        });
    }

    return NextResponse.json(newMessage);

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
