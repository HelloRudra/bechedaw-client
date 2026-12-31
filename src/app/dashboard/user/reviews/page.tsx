"use client";

import { useState } from "react";
import Link from "next/link";
import { useAdminList } from "@/lib/useAdminList";
import { formatDate } from "@/lib/format";
import type { Review } from "@/lib/types";
import { StarRating } from "@/components/Stars";
import Pagination from "@/components/Pagination";
import ListStates from "@/components/ListStates";

export default function MyReviewsPage() {
  const [page, setPage] = useState(1);
  const { loading, rows, pagination, error } = useAdminList<Review>("/api/reviews/mine", `page=${page}&limit=10`, 0);

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold text-navy">My Reviews</h1>
      <p className="mb-6 text-charcoal">Reviews you have written. You can review an order once it is delivered.</p>

      <ListStates
        loading={loading}
        error={error}
        empty={!!rows && rows.length === 0}
        title="No reviews yet"
        text="After an order is delivered, open it and leave a review for the seller."
      />

      {rows && rows.length > 0 && (
        <>
          <ul className="space-y-4">
            {rows.map((r) => (
              <li key={r._id} className="flex gap-4 rounded-2xl border border-teal bg-cream p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.listing?.image} alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" />
                <div className="min-w-0">
                  <p className="font-semibold text-navy">{r.listing?.title}</p>
                  <p className="text-sm text-charcoal">Seller: {r.seller?.businessName || r.seller?.name}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <StarRating value={r.rating} />
                    <span className="text-xs text-charcoal">{formatDate(r.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-charcoal">{r.comment}</p>
                </div>
              </li>
            ))}
          </ul>
          {pagination && <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />}
        </>
      )}

      <Link href="/dashboard/user/orders" className="btn-outline mt-6">Go to my orders</Link>
    </div>
  );
}
