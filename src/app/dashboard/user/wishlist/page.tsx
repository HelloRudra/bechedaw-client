"use client";

import Link from "next/link";
import { useAdminList } from "@/lib/useAdminList";
import type { Listing } from "@/lib/types";
import ListingCard from "@/components/ListingCard";
import ListStates from "@/components/ListStates";

export default function WishlistPage() {
  const { loading, rows, error } = useAdminList<Listing>("/api/wishlist", "", 0);

  return (
    <div>
      <h1 className="text-3xl font-bold text-navy">Wishlist</h1>
      <p className="mb-6 text-charcoal">Listings you saved for later.</p>

      <ListStates loading={loading} error={error} empty={!!rows && rows.length === 0} title="Nothing saved yet" text="Tap the heart on a listing to save it here." />

      {rows && rows.length > 0 && (
        <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((l) => <ListingCard key={l._id} listing={l} />)}
        </div>
      )}

      {rows?.length === 0 && <Link href="/listings" className="btn-primary mt-4">Browse listings</Link>}
    </div>
  );
}
