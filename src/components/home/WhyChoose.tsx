"use client";

import { motion } from "motion/react";
import { Bot, BadgeCheck, ClipboardCheck, Lock, MessageSquareHeart, type LucideIcon } from "lucide-react";

const benefits: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: BadgeCheck, title: "Verified Sellers", text: "Every seller is approved by an admin before they can list anything." },
  { icon: ClipboardCheck, title: "Moderated Listings", text: "Each listing is reviewed, so you see real products, not spam." },
  { icon: Lock, title: "Secure Payments", text: "Pay online with Stripe. We verify every payment on our server." },
  { icon: MessageSquareHeart, title: "Community Reviews", text: "Buyers rate sellers after delivery, so trust is earned in public." },
  { icon: Bot, title: "AI Shopping Assistant", text: "Describe what you need and get matching listings in seconds." },
];

export default function WhyChoose() {
  return (
    <section className="bg-navy py-16 text-cream">
      <div className="mx-auto max-w-7xl px-4">
        <div className="text-center">
          <h2 className="text-3xl font-bold md:text-4xl">Why choose Bechedaw.com?</h2>
          <p className="mx-auto mt-2 max-w-xl text-cream/90">Built to replace risky social media buy-and-sell groups.</p>
        </div>

        <div className="mt-10 grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {benefits.map((b, i) => (
            <motion.div
              key={b.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -6 }}
              className="flex flex-col gap-3 rounded-2xl border border-cream/20 bg-cream/10 p-6 transition-colors hover:bg-cream/20"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange text-charcoal">
                <b.icon size={24} />
              </span>
              <h3 className="text-lg font-bold">{b.title}</h3>
              <p className="text-sm text-cream/90">{b.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
