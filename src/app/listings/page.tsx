import { Suspense } from "react";
import type { Metadata } from "next";
import ListingsBrowser from "@/components/ListingsBrowser";
import { ListingSkeleton } from "@/components/ListingCard";

export const metadata: Metadata = {
  title: "Browse Listings | Bechedaw.com",
  description: "Search and filter pre-owned products from verified sellers.",
};

export default function ListingsPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-4xl font-bold text-navy">Browse Listings</h1>
      <p className="mb-8 mt-2 text-charcoal">
        Find pre-owned products from verified sellers in your community.
      </p>
      <Suspense
        fallback={
          <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <ListingSkeleton key={i} />)}
          </div>
        }
      >
        <ListingsBrowser basePath="/listings" />
      </Suspense>
    </main>
  );
}