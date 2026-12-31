"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CreditCard, PackagePlus, Search, ShieldCheck, Star, Truck, UserPlus, type LucideIcon } from "lucide-react";

type Step = { icon: LucideIcon; title: string; text: string };

const flows: Record<"buy" | "sell", Step[]> = {
  buy: [
    { icon: UserPlus, title: "Create your account", text: "Register as a buyer in under a minute. It is free." },
    { icon: Search, title: "Browse listings", text: "Search and filter by category, price, condition and location." },
    { icon: CreditCard, title: "Pay securely", text: "Check out with Stripe. Every payment is verified by our server." },
    { icon: Star, title: "Receive and review", text: "Confirm delivery, then rate the seller to help the community." },
  ],
  sell: [
    { icon: UserPlus, title: "Create your account", text: "Choose I want to Sell. An admin verifies every new seller." },
    { icon: PackagePlus, title: "List your product", text: "Add photos, a price and the condition. Listings are checked before going live." },
    { icon: ShieldCheck, title: "Get a secure order", text: "Buyers pay online, and the paid order appears in your dashboard." },
    { icon: Truck, title: "Ship and build trust", text: "Ship the item, and collect reviews that grow your seller reputation." },
  ],
};

export default function HowItWorks() {
  const [mode, setMode] = useState<"buy" | "sell">("buy");

  return (
    <section id="how-it-works" className="scroll-mt-20 bg-teal/20 py-16">
      <div className="mx-auto max-w-7xl px-4">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-navy md:text-4xl">How Bechedaw.com works</h2>
          <p className="mx-auto mt-2 max-w-xl text-charcoal">Four simple steps, whether you are buying or selling.</p>

          <div className="mx-auto mt-6 inline-flex rounded-full border border-navy p-1">
            {(["buy", "sell"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`rounded-full px-6 py-2 font-semibold transition ${
                  mode === m ? "bg-navy text-cream" : "text-navy hover:bg-navy/10"
                }`}
              >
                {m === "buy" ? "I am buying" : "I am selling"}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.ol
            key={mode}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25 }}
            className="mt-10 grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {flows[mode].map((s, i) => (
              <li key={s.title} className="relative flex flex-col gap-3 rounded-2xl border border-teal bg-cream p-6">
                <span className="absolute right-4 top-3 text-5xl font-extrabold text-teal/50">{i + 1}</span>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-cream">
                  <s.icon size={24} />
                </span>
                <h3 className="text-lg font-bold text-navy">{s.title}</h3>
                <p className="text-sm text-charcoal">{s.text}</p>
              </li>
            ))}
          </motion.ol>
        </AnimatePresence>
      </div>
    </section>
  );
}
