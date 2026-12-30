"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { apiGet } from "@/lib/api";
import { SORT_OPTIONS } from "@/lib/format";
import type { Category, Listing, Pagination as PageInfo } from "@/lib/types";
import ListingCard, { ListingSkeleton } from "./ListingCard";
import ListingFilters from "./ListingFilters";
import Pagination from "./Pagination";

type Result = { key: string; listings?: Listing[]; pagination?: PageInfo; error?: string };

export default function ListingsBrowser({
  basePath,
  categoryId,
}: {
  basePath: string;
  categoryId?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.toString();

  // The query sent to the server. A locked category (category page) is added here.
  const apiParams = new URLSearchParams(urlQuery);
  if (categoryId) apiParams.set("category", categoryId);
  const apiQuery = apiParams.toString();

  const [result, setResult] = useState<Result | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    apiGet<{ data: Category[] }>("/api/categories")
      .then((r) => setCategories(r.data))
      .catch(() => {});
  }, []);

  // Runs every time the URL query changes
  useEffect(() => {
    let cancelled = false;
    apiGet<{ data: Listing[]; pagination: PageInfo }>(`/api/listings?${apiQuery}`)
      .then((r) => {
        if (!cancelled) setResult({ key: apiQuery, listings: r.data, pagination: r.pagination });
      })
      .catch((e) => {
        if (!cancelled) setResult({ key: apiQuery, error: e.message });
      });
    return () => {
      cancelled = true; // ignore answers from outdated requests
    };
  }, [apiQuery]);

  // Loading = the latest result does not belong to the current URL yet
  const loading = result?.key !== apiQuery;

  function change(values: Record<string, string>) {
    const next = new URLSearchParams(urlQuery);
    Object.entries(values).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    if (!("page" in values)) next.delete("page"); // any new filter goes back to page 1
    const qs = next.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  const sort = searchParams.get("sort") ?? "newest";

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      <aside>
        <button className="btn-outline mb-4 w-full lg:hidden" onClick={() => setShowFilters(!showFilters)}>
          <SlidersHorizontal size={16} /> {showFilters ? "Hide filters" : "Show filters"}
        </button>
        <div className={`${showFilters ? "block" : "hidden"} lg:block`}>
          <ListingFilters
            key={urlQuery}
            initial={searchParams}
            categories={categories}
            hideCategory={!!categoryId}
            onApply={change}
            onClear={() => router.push(basePath)}
          />
        </div>
      </aside>

      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-charcoal">
            {!loading && result?.pagination
              ? `${result.pagination.total} listing${result.pagination.total === 1 ? "" : "s"} found`
              : "Loading listings..."}
          </p>
          <select
            value={sort}
            onChange={(e) => change({ sort: e.target.value })}
            aria-label="Sort listings"
            className="rounded-lg border border-teal bg-cream px-3 py-2 text-sm text-charcoal outline-none focus:border-navy"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {loading && (
          <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <ListingSkeleton key={i} />)}
          </div>
        )}

        {!loading && result?.error && (
          <div className="rounded-2xl border border-pink p-8 text-center">
            <p className="font-semibold text-pink">Could not load listings: {result.error}</p>
            <button onClick={() => location.reload()} className="btn-primary mt-4">Try again</button>
          </div>
        )}

        {!loading && result?.listings && result.listings.length === 0 && (
          <div className="rounded-2xl border border-teal p-10 text-center">
            <h3 className="text-xl font-bold text-navy">No listings found</h3>
            <p className="mt-2 text-charcoal">Try changing or clearing your filters.</p>
            <button onClick={() => router.push(basePath)} className="btn-primary mt-4">Clear filters</button>
          </div>
        )}

        {!loading && result?.listings && result.listings.length > 0 && result.pagination && (
          <>
            <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {result.listings.map((l) => <ListingCard key={l._id} listing={l} />)}
            </div>
            <Pagination
              page={result.pagination.page}
              totalPages={result.pagination.totalPages}
              onChange={(p) => change({ page: String(p) })}
            />
          </>
        )}
      </section>
    </div>
  );
}