"use client";

import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Review } from "@/lib/types";
import { StarRating } from "./Stars";

type Summary = { average: number; count: number; reviews: Review[] };

export default function SellerRating({ sellerId }: { sellerId: string }) {
  const [state, setState] = useState<{ key: string; data?: Summary } | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiGet<{ data: Summary }>(`/api/reviews/seller/${sellerId}`)
      .then((r) => {
        if (!cancelled) setState({ key: sellerId, data: r.data });
      })
      .catch(() => {
        if (!cancelled) setState({ key: sellerId });
      });
    return () => {
      cancelled = true;
    };
  }, [sellerId]);

  if (!state || state.key !== sellerId) return <div className="mt-1 h-4 w-32 animate-pulse rounded bg-teal/30" />;

  const data = state.data;
  if (!data) return null;
  if (data.count === 0) return <p className="mt-1 text-sm text-charcoal">No reviews yet</p>;

  return (
    <div className="mt-1">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex items-center gap-2 text-sm text-charcoal hover:text-navy"
      >
        <StarRating value={data.average} />
        <span className="font-semibold text-navy">{data.average.toFixed(1)}</span>
        <span>
          ({data.count} review{data.count === 1 ? "" : "s"})
        </span>
        <span className="underline">{open ? "Hide" : "Read"}</span>
      </button>

      {open && (
        <ul className="mt-3 space-y-3">
          {data.reviews.map((r) => (
            <li key={r._id} className="rounded-xl bg-teal/20 p-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-navy">{r.reviewer?.name ?? "Buyer"}</span>
                <StarRating value={r.rating} size={13} />
              </div>
              <p className="mt-1 text-charcoal">{r.comment}</p>
              <p className="mt-1 text-xs text-charcoal">{formatDate(r.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
