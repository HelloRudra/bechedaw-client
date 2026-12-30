"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiGet } from "@/lib/api";
import type { Listing } from "@/lib/types";
import ListingCard, { ListingSkeleton } from "./ListingCard";

export default function FeaturedListings() {
  const [listings, setListings] = useState<Listing[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiGet<{ data: Listing[] }>("/api/listings/featured?limit=8")
      .then((r) => setListings(r.data))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <section className="w-full max-w-5xl">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="text-3xl font-bold text-navy">Featured Listings</h2>
        <Link href="/listings" className="font-semibold text-navy underline hover:text-plum">View all</Link>
      </div>

      {error && <p className="font-medium text-pink">Could not load listings: {error}</p>}

      {!error && listings === null && (
        <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <ListingSkeleton key={i} />)}
        </div>
      )}

      {listings && listings.length === 0 && (
        <p className="rounded-2xl border border-teal p-8 text-center text-charcoal">
          No featured listings yet. Check back soon.
        </p>
      )}

      {listings && listings.length > 0 && (
        <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((l) => <ListingCard key={l._id} listing={l} />)}
        </div>
      )}
    </section>
  );
}