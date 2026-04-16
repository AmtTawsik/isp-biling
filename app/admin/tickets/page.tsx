import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { AdminTicketClient } from "./AdminTicketClient";

export default async function AdminTickets() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return null;

  const tickets = await prisma.ticket.findMany({
    include: { user: true },
    orderBy: { createdAt: "desc" },
  });

  return <AdminTicketClient tickets={tickets} />;
}
