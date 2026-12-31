"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiGetAuth } from "@/lib/api";
import ListingForm from "@/components/ListingForm";

type ServerListing = {
  title: string;
  description: string;
  price: number;
  categoryId: string;
  condition: string;
  location: string;
  images: string[];
  status: string;
  rejectionReason?: string;
};
type State = { key: string; listing?: ServerListing; error?: string };

export default function EditListingPage() {
  const { id } = useParams<{ id: string }>();
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiGetAuth<{ data: ServerListing }>(`/api/listings/mine/${id}`)
      .then((r) => {
        if (!cancelled) setState({ key: id, listing: r.data });
      })
      .catch((e) => {
        if (!cancelled) setState({ key: id, error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (!state || state.key !== id) {
    return <div className="h-96 max-w-3xl animate-pulse rounded-2xl bg-teal/30" />;
  }

  if (state.error || !state.listing) {
    return (
      <div className="max-w-3xl space-y-4">
        <p className="font-semibold text-pink">{state.error ?? "Listing not found"}</p>
        <Link href="/dashboard/seller/listings" className="btn-primary">Back to my listings</Link>
      </div>
    );
  }

  const l = state.listing;

  if (l.status === "sold") {
    return (
      <div className="max-w-3xl space-y-4">
        <p className="text-charcoal">This listing is sold and can no longer be edited.</p>
        <Link href="/dashboard/seller/listings" className="btn-primary">Back to my listings</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold text-navy">Edit Listing</h1>
      {l.status === "rejected" && l.rejectionReason && (
        <p className="mt-3 rounded-lg border border-pink p-3 text-sm text-charcoal">
          <strong className="text-pink">Rejected:</strong> {l.rejectionReason}
        </p>
      )}
      <p className="mb-6 mt-1 text-charcoal">Saving sends your listing back for admin approval.</p>
      <ListingForm
        mode="edit"
        listingId={id}
        initial={{
          title: l.title,
          description: l.description,
          price: String(l.price),
          categoryId: l.categoryId,
          condition: l.condition,
          location: l.location,
          images: l.images,
        }}
      />
    </div>
  );
}