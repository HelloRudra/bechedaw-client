"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Calendar, Eye, MapPin, ShieldCheck, Tag } from "lucide-react";
import { apiGet } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { formatDate, formatPrice } from "@/lib/format";
import type { Listing } from "@/lib/types";
import ConditionBadge from "@/components/ConditionBadge";
import WishlistButton from "@/components/WishlistButton";
import SellerRating from "@/components/SellerRating";

type State = { key: string; listing?: Listing; error?: string };

export default function ListingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: session, isPending } = authClient.useSession();
  const [state, setState] = useState<State | null>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let cancelled = false;
    apiGet<{ data: Listing }>(`/api/listings/${id}`)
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
    return (
      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-2">
        <div className="aspect-[4/3] animate-pulse rounded-2xl bg-teal/30" />
        <div className="space-y-4">
          <div className="h-8 w-3/4 animate-pulse rounded bg-teal/30" />
          <div className="h-6 w-1/3 animate-pulse rounded bg-teal/30" />
          <div className="h-32 animate-pulse rounded bg-teal/30" />
        </div>
      </main>
    );
  }

  if (state.error || !state.listing) {
    return (
      <main className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-3xl font-bold text-navy">Listing unavailable</h1>
        <p className="text-charcoal">{state.error ?? "This listing could not be found."}</p>
        <Link href="/listings" className="btn-primary">Back to listings</Link>
      </main>
    );
  }

  const listing = state.listing;
  const user = session?.user;
  const isOwner = !!user && user.id === listing.sellerId;
  const note = "rounded-lg border border-teal p-3 text-center text-charcoal";

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/listings" className="mb-6 inline-flex items-center gap-2 font-semibold text-navy hover:text-plum">
        <ArrowLeft size={18} /> Back to listings
      </Link>

      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-teal bg-teal/20">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={listing.images[active] ?? listing.images[0]} alt={listing.title} className="h-full w-full object-cover" />
          </div>
          {listing.images.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-2">
              {listing.images.map((src, i) => (
                <button
                  key={src}
                  onClick={() => setActive(i)}
                  className={`aspect-square overflow-hidden rounded-lg border-2 ${i === active ? "border-navy" : "border-transparent"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`${listing.title} ${i + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <ConditionBadge condition={listing.condition} />
            {listing.category && (
              <Link href={`/categories/${listing.category._id}`} className="flex items-center gap-1 rounded-full border border-navy px-3 py-1 text-xs font-semibold text-navy hover:bg-navy hover:text-cream">
                <Tag size={12} /> {listing.category.name}
              </Link>
            )}
          </div>

          <div className="flex items-start justify-between gap-3">
            <h1 className="text-3xl font-bold text-navy">{listing.title}</h1>
            <WishlistButton listingId={listing._id} />
          </div>
          <p className="text-4xl font-extrabold text-navy">{formatPrice(listing.price)}</p>

          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-charcoal">
            <li className="flex items-center gap-1"><MapPin size={16} /> {listing.location}</li>
            <li className="flex items-center gap-1"><Eye size={16} /> {listing.views} views</li>
            <li className="flex items-center gap-1"><Calendar size={16} /> Listed {formatDate(listing.createdAt)}</li>
          </ul>

          <div>
            <h2 className="mb-1 text-lg font-bold text-navy">Description</h2>
            <p className="whitespace-pre-line text-charcoal">{listing.description}</p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-teal p-4">
            {listing.seller?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={listing.seller.image} alt="" className="h-12 w-12 rounded-full object-cover" />
            ) : (
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-navy text-lg font-bold text-cream">
                {listing.seller?.name?.[0]?.toUpperCase() ?? "S"}
              </span>
            )}
            <div>
              <p className="flex items-center gap-1 font-semibold text-navy">
                {listing.seller?.businessName || listing.seller?.name || "Seller"}
                <ShieldCheck size={16} className="text-plum" />
              </p>
              <p className="text-sm text-charcoal">
                Verified seller{listing.seller?.createdAt && ` · Member since ${formatDate(listing.seller.createdAt)}`}
              </p>
              {listing.seller?._id && <SellerRating sellerId={listing.seller._id} />}
            </div>
          </div>

          {isPending ? (
            <div className="h-11 animate-pulse rounded-lg bg-teal/30" />
          ) : !user ? (
            <Link href="/login" className="btn-primary w-full">Login to Buy</Link>
          ) : isOwner ? (
            <p className={note}>This is your listing</p>
          ) : user.role === "admin" ? (
            <p className={note}>Admin accounts cannot place orders</p>
          ) : (
            <Link href={`/checkout/${listing._id}`} className="btn-primary w-full">Buy Now</Link>
          )}
        </div>
      </div>
    </main>
  );
}