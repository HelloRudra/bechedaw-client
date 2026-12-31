"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiGetAuth, apiSend, ApiRequestError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { StarPicker, StarRating } from "./Stars";

type Mine = { rating: number; comment: string; createdAt: string };

export default function OrderReview({ orderId }: { orderId: string }) {
  const [state, setState] = useState<{ key: string; review: Mine | null } | null>(null);
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiGetAuth<{ data: Mine | null }>(`/api/reviews/order/${orderId}`)
      .then((r) => {
        if (!cancelled) setState({ key: orderId, review: r.data });
      })
      .catch(() => {
        if (!cancelled) setState({ key: orderId, review: null });
      });
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (rating < 1) return setError("Choose a rating from 1 to 5 stars");
    if (comment.trim().length < 5) return setError("Write at least 5 characters");

    setError("");
    setSaving(true);
    try {
      const res = await apiSend<{ data: Mine }>("POST", "/api/reviews", { orderId, rating, comment: comment.trim() });
      toast.success("Thank you for your review");
      setState({ key: orderId, review: res.data });
      setOpen(false);
    } catch (err) {
      if (err instanceof ApiRequestError && err.errors.length > 0) setError(err.errors[0].message);
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (!state || state.key !== orderId) return <div className="h-10 animate-pulse rounded-lg bg-teal/30" />;

  if (state.review) {
    return (
      <div className="rounded-xl bg-teal/20 p-3 text-sm">
        <p className="mb-1 font-semibold text-navy">Your review</p>
        <StarRating value={state.review.rating} />
        <p className="mt-1 text-charcoal">{state.review.comment}</p>
        <p className="mt-1 text-xs text-charcoal">{formatDate(state.review.createdAt)}</p>
      </div>
    );
  }

  return (
    <>
      <p className="text-sm text-charcoal">Delivered. How was your experience?</p>
      <button onClick={() => setOpen(true)} className="btn-primary w-full">Leave a Review</button>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button aria-label="Close" className="absolute inset-0 cursor-default bg-charcoal/60" onClick={() => setOpen(false)} />
          <form onSubmit={submit} className="relative w-full max-w-md space-y-4 rounded-2xl border border-teal bg-cream p-6 shadow-xl">
            <h2 className="text-xl font-bold text-navy">Rate this seller</h2>
            <StarPicker value={rating} onChange={(n) => { setRating(n); setError(""); }} />
            <textarea
              value={comment}
              onChange={(e) => { setComment(e.target.value); setError(""); }}
              rows={4}
              maxLength={500}
              placeholder="How was the item and the seller?"
              className="w-full rounded-lg border border-teal bg-cream px-3 py-2 text-sm text-charcoal outline-none focus:border-navy"
            />
            {error && <p className="text-sm font-medium text-pink">{error}</p>}
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setOpen(false)} disabled={saving} className="btn-outline">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary">{saving ? "Sending..." : "Submit review"}</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
