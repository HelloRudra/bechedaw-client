"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { BadgeCheck, Lock, Search, ShieldCheck } from "lucide-react";
import { apiGet } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { useSellHref } from "@/lib/useSellHref";
import type { Category, Listing } from "@/lib/types";

const trust = [
  { icon: BadgeCheck, label: "Verified sellers" },
  { icon: Lock, label: "Secure payments" },
  { icon: ShieldCheck, label: "Moderated listings" },
];

const spots = [
  { left: 0, top: 56, rotate: -6 },
  { left: 112, top: 0, rotate: 0 },
  { left: 224, top: 100, rotate: 6 },
];

export default function Hero() {
  const router = useRouter();
  const sellHref = useSellHref();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [cards, setCards] = useState<Listing[] | null>(null);

  useEffect(() => {
    apiGet<{ data: Category[] }>("/api/categories")
      .then((r) => setCategories(r.data))
      .catch(() => {});

    apiGet<{ data: Listing[] }>("/api/listings/featured?limit=3")
      .then(async (r) =>
        r.data.length >= 3
          ? r.data
          : (await apiGet<{ data: Listing[] }>("/api/listings?limit=3&sort=popular")).data
      )
      .then(setCards)
      .catch(() => setCards([]));
  }, []);

  function search(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("search", query.trim());
    if (category) params.set("category", category);
    const qs = params.toString();
    router.push(qs ? `/listings?${qs}` : "/listings");
  }

  return (
    <section className="relative overflow-hidden bg-navy text-cream">
      <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-purple opacity-60" />
      <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-plum opacity-30" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 md:py-24 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-block rounded-full border border-cream/40 px-4 py-1 text-sm font-semibold"
          >
            The trusted community marketplace
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-5 text-4xl font-extrabold leading-tight md:text-6xl"
          >
            Buy and sell pre-owned goods you can <span className="text-orange">trust</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-5 max-w-xl text-lg text-cream/90"
          >
            Bechedaw.com brings your community together in one place, with approved sellers, checked listings and
            secure online payment. No more risky social media groups.
          </motion.p>

          <motion.form
            onSubmit={search}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8 flex max-w-2xl flex-col gap-2 rounded-2xl bg-cream p-2 sm:flex-row"
          >
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Category"
              className="rounded-xl bg-cream px-3 py-3 text-sm text-charcoal outline-none sm:w-44"
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="What are you looking for?"
              aria-label="Search listings"
              className="min-w-0 flex-1 rounded-xl bg-cream px-3 py-3 text-charcoal outline-none"
            />
            <button type="submit" className="btn-primary px-6 py-3">
              <Search size={18} /> Search
            </button>
          </motion.form>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-6 flex flex-wrap gap-3"
          >
            <Link
              href={sellHref}
              className="inline-flex items-center justify-center rounded-lg bg-orange px-7 py-3 text-lg font-bold text-charcoal transition hover:bg-cream"
            >
              Start Selling
            </Link>
            <Link
              href="/listings"
              className="inline-flex items-center justify-center rounded-lg border-2 border-cream px-7 py-3 text-lg font-bold text-cream transition hover:bg-cream hover:text-navy"
            >
              Explore Listings
            </Link>
            <a href="#how-it-works" className="inline-flex items-center px-3 py-3 font-semibold underline hover:text-orange">
              How it works
            </a>
          </motion.div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
            {trust.map((t) => (
              <li key={t.label} className="flex items-center gap-2">
                <t.icon size={18} className="text-teal" /> {t.label}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto hidden h-[420px] w-full max-w-md lg:block">
          {cards === null &&
            spots.map((s, i) => (
              <div
                key={i}
                className="absolute h-64 w-56 animate-pulse rounded-2xl bg-cream/20"
                style={{ left: s.left, top: s.top }}
              />
            ))}

          {cards?.slice(0, 3).map((l, i) => {
            const s = spots[i];
            return (
              <motion.div
                key={l._id}
                className="absolute w-56"
                style={{ left: s.left, top: s.top }}
                initial={{ opacity: 0, y: 30, rotate: s.rotate }}
                animate={{ opacity: 1, y: [0, -10, 0], rotate: s.rotate }}
                transition={{
                  opacity: { duration: 0.5, delay: i * 0.15 },
                  y: { duration: 4 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 },
                }}
                whileHover={{ scale: 1.06 }}
              >
                <Link href={`/listings/${l._id}`} className="block overflow-hidden rounded-2xl bg-cream text-charcoal shadow-xl">
                  <div className="aspect-[4/3]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={l.images[0]} alt={l.title} className="h-full w-full object-cover" />
                  </div>
                  <div className="p-3">
                    <p className="line-clamp-1 font-bold text-navy">{l.title}</p>
                    <p className="font-extrabold text-plum">{formatPrice(l.price)}</p>
                  </div>
                </Link>
              </motion.div>
            );
          })}

          {cards?.length === 0 && (
            <div className="absolute inset-x-0 top-12 rounded-3xl border border-cream/30 bg-cream/10 p-8 text-center">
              <p className="text-2xl font-bold">Fresh listings every day</p>
              <p className="mt-2 text-cream/90">Be the first to list something your neighbours will love.</p>
              <Link href={sellHref} className="btn-light mt-5">Start Selling</Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
