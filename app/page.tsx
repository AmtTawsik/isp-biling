import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { 
  Zap, 
  Shield, 
  Clock, 
  Wifi, 
  CheckCircle2, 
  ArrowRight, 
  Headphones,
  Signal
} from "lucide-react";

export default async function LandingPage() {
  const session = await auth();
  const packages = await prisma.package.findMany({
    orderBy: { price: 'asc' }
  });

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 scroll-smooth">
      {/* Navigation */}
      <nav className="fixed top-0 z-50 w-full border-b border-slate-100 bg-white/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-primary/20">
              <Wifi className="h-6 w-6" />
            </div>
            <span className="text-xl font-black tracking-tight text-slate-900">
              U-CONNECT
            </span>
          </div>
          
          <div className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm font-semibold text-slate-600 hover:text-primary transition-colors">Features</a>
            <a href="#packages" className="text-sm font-semibold text-slate-600 hover:text-primary transition-colors">Pricing</a>
            <a href="#contact" className="text-sm font-semibold text-slate-600 hover:text-primary transition-colors">Contact</a>
          </div>

          <div className="flex items-center gap-4">
            {session ? (
              <Link
                href={session.user.role === "ADMIN" ? "/admin" : "/dashboard"}
                className="rounded-full bg-slate-900 px-6 py-2.5 text-sm font-bold text-white shadow-xl transition-all hover:bg-slate-800"
              >
                Go to Dashboard
              </Link>
            ) : (
              <Link
                href="/login"
                className="rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary-hover hover:scale-105 active:scale-95"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-32 pb-20 lg:pt-48 lg:pb-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold uppercase tracking-widest text-primary">
                <Signal className="h-3 w-3" /> Now coverage in your area
              </div>
              <h1 className="mt-6 text-5xl font-black leading-[1.1] text-slate-900 lg:text-7xl">
                Ultra-Fast <span className="text-primary italic">Broadband</span> for your Home & Business.
              </h1>
              <p className="mt-8 text-lg leading-relaxed text-slate-600">
                Experience seamless connectivity with our premium fiber-optic network. 
                No buffering, no downtime—just pure, high-speed internet.
              </p>
              <div className="mt-10 flex flex-wrap gap-4">
                <a href="#packages" className="rounded-full bg-primary px-8 py-4 text-lg font-black text-white shadow-2xl shadow-primary/30 transition-all hover:bg-primary-hover hover:translate-y-[-2px]">
                  View Packages
                </a>
                <a href="#contact" className="rounded-full bg-slate-50 px-8 py-4 text-lg font-black text-slate-900 transition-all hover:bg-slate-100">
                  Contact Sales
                </a>
              </div>
            </div>
            <div className="relative">
               <div className="aspect-square rounded-[3rem] bg-gradient-to-tr from-primary to-indigo-400 rotate-6 p-4 shadow-2xl">
                  <div className="h-full w-full rounded-[2.5rem] bg-slate-900 flex items-center justify-center -rotate-6">
                     <div className="text-center">
                        <Zap className="h-24 w-24 text-primary animate-pulse mx-auto" />
                        <p className="mt-4 text-white font-mono text-xl tracking-widest">GIGA-SPEED READY</p>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="bg-slate-50 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <h2 className="text-3xl font-black text-slate-900 lg:text-5xl">Why Choose Us?</h2>
            <p className="mt-4 text-slate-600">We don't just provide internet; we build connections.</p>
          </div>
          
          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Zap, title: "Blazing Speed", desc: "Symmetrical upload and download speeds for everything you do." },
              { icon: Shield, title: "Secure Network", desc: "Advanced protection against DDoS and local security threats." },
              { icon: Clock, title: "99.9% Uptime", desc: "Reliable connection that stays up when you need it most." },
              { icon: Headphones, title: "24/7 Support", desc: "Our dedicated local support team is always just a call away." },
              { icon: Wifi, title: "Free Router", desc: "Get a high-performance gigabit router with every new connection." },
              { icon: CheckCircle2, title: "No Hidden Costs", desc: "Transparent pricing with no installation fees or rental traps." }
            ].map((feature, i) => (
              <div key={i} className="rounded-3xl bg-white p-8 shadow-sm transition-all hover:shadow-xl hover:-translate-y-1">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-primary">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-6 text-xl font-bold text-slate-900">{feature.title}</h3>
                <p className="mt-3 text-slate-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing/Packages */}
      <section id="packages" className="py-24">
        <div className="mx-auto max-w-7xl px-6">
           <div className="text-center">
            <h2 className="text-3xl font-black text-slate-900 lg:text-5xl">Select Your Plan</h2>
            <p className="mt-4 text-slate-600">Flexible packages designed for every lifestyle.</p>
          </div>

          <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <div key={pkg.id} className="relative flex flex-col rounded-3xl border border-slate-100 bg-white p-8 shadow-sm transition-all hover:scale-105 hover:shadow-2xl">
                <div className="mb-8">
                  <h3 className="text-2xl font-black text-slate-900">{pkg.name}</h3>
                  <p className="mt-2 text-primary font-bold">{pkg.speed}</p>
                </div>
                
                <div className="mb-8 flex items-baseline gap-1">
                  <span className="text-4xl font-black text-slate-900">৳{pkg.price}</span>
                  <span className="text-slate-500 font-medium">/month</span>
                </div>

                <ul className="mb-10 flex-1 space-y-4">
                   <li className="flex items-center gap-2 text-sm text-slate-600">
                      <CheckCircle2 className="h-4 w-4 text-green-500" /> Unlimited Data
                   </li>
                   <li className="flex items-center gap-2 text-sm text-slate-600">
                      <CheckCircle2 className="h-4 w-4 text-green-500" /> Fiber Optic Connection
                   </li>
                   <li className="flex items-center gap-2 text-sm text-slate-600">
                      <CheckCircle2 className="h-4 w-4 text-green-500" /> 24/7 Priority Support
                   </li>
                </ul>

                <button className="w-full rounded-2xl bg-slate-900 py-4 font-black text-white transition-all hover:bg-primary hover:shadow-lg shadow-primary/20">
                  Choose Plan
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form Placeholder */}
      <section id="contact" className="bg-primary/5 py-24">
        <div className="mx-auto max-w-3xl px-6 text-center">
           <h2 className="text-3xl font-black text-slate-900 lg:text-5xl">Join the Network</h2>
           <p className="mt-4 text-slate-600 italic">Ready to make the switch? Let us know and we'll be at your doorstep within 24 hours.</p>
           
           <form className="mt-12 text-left space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                 <input className="rounded-2xl border border-slate-200 bg-white px-6 py-4 outline-none focus:border-primary" placeholder="Full Name" />
                 <input className="rounded-2xl border border-slate-200 bg-white px-6 py-4 outline-none focus:border-primary" placeholder="Phone Number" />
              </div>
              <input className="w-full rounded-2xl border border-slate-200 bg-white px-6 py-4 outline-none focus:border-primary" placeholder="Your Address" />
              <button className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-5 font-black text-white shadow-xl shadow-primary/30 transition-all hover:bg-primary-hover">
                 Request Connection <ArrowRight className="h-5 w-5" />
              </button>
           </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 bg-white py-12">
        <div className="mx-auto max-w-7xl px-6 text-center text-slate-400">
          <p>© 2026 U-CONNECT ISP Services. All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
}
