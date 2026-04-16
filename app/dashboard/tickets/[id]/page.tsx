"use client";

import { useEffect, useState, useRef, use } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Send, User, Shield, Loader2 } from "lucide-react";
import Link from "next/link";

export default function TicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [ticket, setTicket] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const fetchTicket = async () => {
    try {
      const res = await fetch(`/api/tickets/${id}`);
      const data = await res.json();
      setTicket(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTicket();
  }, [id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [ticket?.messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || sending) return;

    setSending(true);
    try {
      const res = await fetch(`/api/tickets/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: message }),
      });

      if (res.ok) {
        setMessage("");
        await fetchTicket();
      }
    } catch (err) {
      alert("Failed to send message");
    } finally {
      setSending(false);
    }
  };

  if (loading) return <div className="flex h-[60vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  if (!ticket) return <div className="p-8 text-center text-slate-500">Ticket not found</div>;

  return (
    <div className="mx-auto max-w-4xl flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/tickets" className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-600 shadow-sm border border-slate-100 hover:bg-slate-50 transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
              {ticket.subject}
            </h1>
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
              ID: {ticket.id.slice(-8).toUpperCase()} • Status: 
              <span className={`ml-1 ${ticket.status === 'OPEN' ? 'text-red-500' : 'text-green-500'}`}>
                {ticket.status}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 flex flex-col">
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth"
        >
          {/* Initial Message */}
          <div className="flex gap-4">
             <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                <User className="h-5 w-5" />
             </div>
             <div className="max-w-[80%] rounded-2xl rounded-tl-none bg-slate-50 p-4 dark:bg-slate-800/50">
                <p className="text-sm text-slate-800 dark:text-slate-200">{ticket.message}</p>
                <p className="mt-2 text-[10px] text-slate-400 font-medium">Original Issue • {new Date(ticket.createdAt).toLocaleString()}</p>
             </div>
          </div>

          {/* Messages */}
          {ticket.messages?.map((msg: any) => (
            <div key={msg.id} className={`flex gap-4 ${msg.isAdmin ? "flex-row-reverse" : ""}`}>
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                msg.isAdmin ? "bg-primary text-white" : "bg-slate-100 text-slate-600"
              }`}>
                {msg.isAdmin ? <Shield className="h-5 w-5" /> : <User className="h-5 w-5" />}
              </div>
              <div className={`max-w-[80%] rounded-2xl p-4 ${
                msg.isAdmin 
                  ? "rounded-tr-none bg-primary text-white" 
                  : "rounded-tl-none bg-slate-50 dark:bg-slate-800/50 text-slate-800 dark:text-slate-200"
              }`}>
                <p className="text-sm">{msg.content}</p>
                <p className={`mt-2 text-[10px] font-medium ${msg.isAdmin ? "text-white/60" : "text-slate-400"}`}>
                  {msg.isAdmin ? "Support Agent" : "You"} • {new Date(msg.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Input Area */}
        {ticket.status !== "RESOLVED" ? (
          <form onSubmit={handleSend} className="border-t border-slate-100 p-4 dark:border-slate-800 flex gap-4">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your reply here..."
              className="flex-1 rounded-xl bg-slate-50 px-4 py-3 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-primary/20 dark:bg-slate-800 dark:text-white transition-all"
            />
            <button
              type="submit"
              disabled={sending || !message.trim()}
              className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-primary/20 hover:bg-primary-hover disabled:opacity-50 transition-all"
            >
              <Send className="h-5 w-5" />
            </button>
          </form>
        ) : (
          <div className="bg-slate-50 p-4 text-center text-sm text-slate-500 font-medium border-t border-slate-100 dark:bg-slate-800/20 dark:border-slate-800">
            This ticket has been resolved and closed.
          </div>
        )}
      </div>
    </div>
  );
}
