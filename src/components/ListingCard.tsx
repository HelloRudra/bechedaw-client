import Link from "next/link";
import { MapPin, Star } from "lucide-react";
import type { Listing } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import ConditionBadge from "./ConditionBadge";

export default function ListingCard({ listing }: { listing: Listing }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-teal bg-cream transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[4/3] bg-teal/20">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={listing.images[0]}
          alt={listing.title}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <span className="absolute left-3 top-3">
          <ConditionBadge condition={listing.condition} />
        </span>
        {listing.isFeatured && (
          <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-plum px-3 py-1 text-xs font-semibold text-cream">
            <Star size={12} /> Featured
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-plum">
          {listing.category?.name ?? "Uncategorized"}
        </p>
        <h3 className="line-clamp-1 text-lg font-bold text-navy">{listing.title}</h3>
        <p className="line-clamp-2 text-sm text-charcoal">{listing.description}</p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <p className="text-xl font-extrabold text-navy">{formatPrice(listing.price)}</p>
          <p className="flex items-center gap-1 text-sm text-charcoal">
            <MapPin size={14} /> {listing.location}
          </p>
        </div>

        <Link href={`/listings/${listing._id}`} className="btn-primary mt-2 w-full">
          View Details
        </Link>
      </div>
    </article>
  );
}

export function ListingSkeleton() {
  return (
    <div className="h-full overflow-hidden rounded-2xl border border-teal/40 bg-cream">
      <div className="aspect-[4/3] animate-pulse bg-teal/30" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-1/3 animate-pulse rounded bg-teal/30" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-teal/30" />
        <div className="h-4 w-full animate-pulse rounded bg-teal/30" />
        <div className="h-10 w-full animate-pulse rounded bg-teal/30" />
      </div>
    </div>
  );
}