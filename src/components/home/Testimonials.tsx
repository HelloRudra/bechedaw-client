"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Quote } from "lucide-react";
import { apiGet } from "@/lib/api";
import type { Review } from "@/lib/types";
import { StarRating } from "../Stars";

export default function Testimonials() {
  const [items, setItems] = useState<Review[]>([]);

  useEffect(() => {
    apiGet<{ data: Review[] }>("/api/reviews/testimonials?limit=3")
      .then((r) => setItems(r.data))
      .catch(() => {});
  }, []);

  // Nothing to show yet: the whole section stays hidden
  if (items.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-16">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-navy md:text-4xl">What our community says</h2>
        <p className="mx-auto mt-2 max-w-xl text-charcoal">Real reviews from real buyers.</p>
      </div>

      <div className="mt-10 grid auto-rows-fr gap-5 md:grid-cols-3">
        {items.map((t, i) => (
          <motion.figure
            key={t._id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="flex flex-col gap-4 rounded-2xl border border-teal bg-cream p-6"
          >
            <Quote className="text-plum" size={28} />
            <blockquote className="line-clamp-5 flex-1 text-charcoal">{t.comment}</blockquote>
            <StarRating value={t.rating} />
            <figcaption className="flex items-center gap-3">
              {t.reviewer?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={t.reviewer.image} alt="" className="h-10 w-10 rounded-full object-cover" />
              ) : (
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy font-bold text-cream">
                  {t.reviewer?.name?.[0]?.toUpperCase() ?? "B"}
                </span>
              )}
              <span className="font-semibold text-navy">{t.reviewer?.name ?? "Buyer"}</span>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  );
}
