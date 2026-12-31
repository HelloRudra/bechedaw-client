"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiSend } from "@/lib/api";
import { useAdminList } from "@/lib/useAdminList";
import { formatDate } from "@/lib/format";
import type { Review } from "@/lib/types";
import { StarRating } from "@/components/Stars";
import ConfirmDialog from "@/components/ConfirmDialog";
import Pagination from "@/components/Pagination";
import ListStates from "@/components/ListStates";
import FilterChips from "@/components/FilterChips";

export default function AdminReviewsPage() {
  const [rating, setRating] = useState("");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [target, setTarget] = useState<Review | null>(null);
  const [busy, setBusy] = useState(false);
  const { loading, rows, pagination, error } = useAdminList<Review>(
    "/api/reviews/admin/all",
    `rating=${rating}&page=${page}&limit=10`,
    reload
  );

  async function remove() {
    if (!target) return;
    setBusy(true);
    try {
      await apiSend("DELETE", `/api/reviews/${target._id}`);
      toast.success("Review removed");
      setTarget(null);
      setReload((r) => r + 1);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-navy">Manage Reviews</h1>
      <p className="mb-6 text-charcoal">Remove abusive or fraudulent reviews.</p>

      <FilterChips
        value={rating}
        onChange={(v) => { setRating(v); setPage(1); }}
        options={[
          { value: "", label: "All" },
          { value: "5", label: "5 stars" },
          { value: "4", label: "4 stars" },
          { value: "3", label: "3 stars" },
          { value: "2", label: "2 stars" },
          { value: "1", label: "1 star" },
        ]}
      />

      <ListStates loading={loading} error={error} empty={!!rows && rows.length === 0} title="No reviews" text="Reviews from buyers will appear here." />

      {rows && rows.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-2xl border border-teal">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-navy text-cream">
                <tr>
                  <th className="px-4 py-3">Reviewer</th>
                  <th className="px-4 py-3">Seller</th>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Review</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal/40">
                {rows.map((r) => (
                  <tr key={r._id} className="align-top">
                    <td className="px-4 py-3 font-semibold text-navy">{r.reviewer?.name}</td>
                    <td className="px-4 py-3 text-charcoal">{r.seller?.businessName || r.seller?.name}</td>
                    <td className="px-4 py-3 text-charcoal"><p className="line-clamp-2 max-w-[160px]">{r.listing?.title}</p></td>
                    <td className="px-4 py-3">
                      <StarRating value={r.rating} size={14} />
                      <p className="mt-1 max-w-[300px] text-charcoal">{r.comment}</p>
                    </td>
                    <td className="px-4 py-3 text-charcoal">{formatDate(r.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setTarget(r)}
                        className="inline-flex items-center gap-1 rounded-lg border border-pink px-3 py-1 text-xs font-semibold text-pink transition hover:bg-pink hover:text-cream"
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination && <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />}
        </>
      )}

      <ConfirmDialog
        open={!!target}
        danger
        loading={busy}
        title="Remove this review?"
        message="It will disappear from the site, and the reviewer will be told. They cannot post another review for the same order."
        confirmLabel="Remove"
        onCancel={() => setTarget(null)}
        onConfirm={remove}
      />
    </div>
  );
}
