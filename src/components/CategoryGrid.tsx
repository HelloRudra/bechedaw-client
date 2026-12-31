"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Laptop,
  Sofa,
  Car,
  BookOpen,
  Shirt,
  Refrigerator,
  Tag,
  type LucideIcon,
} from "lucide-react";
import { apiGet } from "@/lib/api";
import type { Category } from "@/lib/types";

const icons: Record<string, LucideIcon> = {
  electronics: Laptop,
  furniture: Sofa,
  vehicles: Car,
  books: BookOpen,
  fashion: Shirt,
  "home appliances": Refrigerator,
};

export default function CategoryGrid({ title = "Popular Categories" }: { title?: string }) {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiGet<{ data: Category[] }>("/api/categories")
      .then((res) => setCategories(res.data))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <section className="w-full max-w-7xl">
      <h2 className="mb-6 text-3xl font-bold text-navy">{title}</h2>
      {error && <p className="font-medium text-pink">Could not load categories: {error}</p>}

      {!error && categories === null && (
        <div className="grid auto-rows-fr grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl bg-teal/30" />
          ))}
        </div>
      )}

      {categories && categories.length === 0 && (
        <p className="text-charcoal">No categories yet. Check back soon.</p>
      )}

      {categories && categories.length > 0 && (
        <div className="grid auto-rows-fr grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6 lg:grid-cols-6">
          {categories.map((c) => {
            const Icon = icons[c.name.toLowerCase()] ?? Tag;
            return (
              <motion.div
                key={c._id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3 }}
              >
                <Link
                  href={`/categories/${c._id}`}
                  className="flex h-full flex-col items-center gap-3 rounded-2xl border border-teal bg-cream p-6 text-center transition hover:border-navy hover:shadow-md"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-navy text-cream">
                    <Icon size={26} />
                  </span>
                  <h3 className="font-semibold text-navy">{c.name}</h3>
                  <p className="line-clamp-2 text-sm text-charcoal">{c.description}</p>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}