"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useSellHref } from "@/lib/useSellHref";

export default function CtaBanner() {
  const sellHref = useSellHref();

  return (
    <section className="mx-auto max-w-7xl px-4 py-16">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="rounded-3xl bg-gradient-to-r from-purple to-plum px-6 py-14 text-center text-cream"
      >
        <h2 className="text-3xl font-extrabold md:text-4xl">Turn what you no longer need into cash</h2>
        <p className="mx-auto mt-3 max-w-xl text-cream/90">
          List your first item in minutes. We handle the secure payment, you handle the handover.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href={sellHref}
            className="inline-flex items-center justify-center rounded-lg bg-orange px-8 py-3 text-lg font-bold text-charcoal transition hover:bg-cream"
          >
            Start Selling
          </Link>
          <Link
            href="/listings"
            className="inline-flex items-center justify-center rounded-lg border-2 border-cream px-8 py-3 text-lg font-bold transition hover:bg-cream hover:text-navy"
          >
            Explore Listings
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
