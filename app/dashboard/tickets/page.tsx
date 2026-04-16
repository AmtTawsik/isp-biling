import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { TicketClient } from "./TicketClient";

export default async function CustomerTickets() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const tickets = await prisma.ticket.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <TicketClient>
      <div className="overflow-hidden rounded-2xl glass-card">
        <table className="w-full text-left text-sm text-slate-600 dark:text-slate-400">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase text-slate-700 dark:text-slate-300">
            <tr>
              <th className="px-6 py-4">Ticket ID</th>
              <th className="px-6 py-4">Subject</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket.id} className="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="px-6 py-4 font-mono text-xs">{ticket.id.slice(-6).toUpperCase()}</td>
                <td className="px-6 py-4 font-medium">
                  <Link href={`/dashboard/tickets/${ticket.id}`} className="text-slate-800 dark:text-white hover:text-primary transition-colors">
                    {ticket.subject}
                  </Link>
                </td>
                <td className="px-6 py-4">{new Date(ticket.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    ticket.status === "OPEN" ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" :
                    ticket.status === "IN_PROGRESS" ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" :
                    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                  }`}>
                    {ticket.status.replace("_", " ")}
                  </span>
                </td>
              </tr>
            ))}
            {tickets.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                  No support tickets found. Everything working great!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </TicketClient>
  );
}
