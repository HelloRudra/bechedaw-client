"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { apiGetAuth, apiSend } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export default function WishlistButton({ listingId }: { listingId: string }) {
  const { data: session, isPending } = authClient.useSession();
  const role = session?.user.role;
  const [saved, setSaved] = useState<{ key: string; value: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (role !== "user") return;
    let cancelled = false;
    apiGetAuth<{ data: string[] }>("/api/wishlist/ids")
      .then((r) => {
        if (!cancelled) setSaved({ key: listingId, value: r.data.includes(listingId) });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [role, listingId]);

  const base = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-navy transition";

  if (isPending) return <div className="h-11 w-11 animate-pulse rounded-full bg-teal/30" />;
  if (!session) {
    return (
      <Link href="/login" aria-label="Log in to save this listing" className={`${base} text-navy hover:bg-navy hover:text-cream`}>
        <Heart size={20} />
      </Link>
    );
  }
  if (role !== "user") return null; // only buyer accounts have a wishlist

  const isSaved = saved?.key === listingId && saved.value;

  async function toggle() {
    setBusy(true);
    try {
      await apiSend(isSaved ? "DELETE" : "POST", `/api/wishlist/${listingId}`);
      setSaved({ key: listingId, value: !isSaved });
      toast.success(isSaved ? "Removed from your wishlist" : "Saved to your wishlist");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={busy}
      aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
      aria-pressed={isSaved}
      className={`${base} disabled:opacity-60 ${isSaved ? "border-pink bg-pink text-cream" : "text-navy hover:bg-navy hover:text-cream"}`}
    >
      <Heart size={20} className={isSaved ? "fill-cream" : ""} />
    </button>
  );
}
