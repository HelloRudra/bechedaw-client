"use client";

import { useEffect, useState } from "react";
import { Check, Search, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { apiGetAuth, apiSend } from "@/lib/api";
import { formatDate, formatPrice, SORT_OPTIONS } from "@/lib/format";
import type { Listing, Pagination as PageInfo } from "@/lib/types";
import StatusBadge from "@/components/StatusBadge";
import ConfirmDialog from "@/components/ConfirmDialog";
import Pagination from "@/components/Pagination";

const TABS = [
  { value: "pending", label: "Pending" },
  { value: "", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
];

type Result = { key: string; listings?: Listing[]; pagination?: PageInfo; error?: string };
type Dialog = { type: "reject" | "remove"; listing: Listing } | null;

export default function AdminListingsPage() {
  const [status, setStatus] = useState("pending");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [busyId, setBusyId] = useState("");

  const params = new URLSearchParams({ page: String(page), limit: "10", sort });
  if (status) params.set("status", status);
  if (search) params.set("search", search);
  const query = params.toString();
  const key = `${query}|${reload}`;

  useEffect(() => {
    let cancelled = false;
    apiGetAuth<{ data: Listing[]; pagination: PageInfo }>(`/api/listings/admin/all?${query}`)
      .then((r) => {
        if (!cancelled) setResult({ key, listings: r.data, pagination: r.pagination });
      })
      .catch((e) => {
        if (!cancelled) setResult({ key, error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, [query, key]);

  const loading = result?.key !== key;

  async function act(id: string, success: string, fn: () => Promise<unknown>) {
    setBusyId(id);
    try {
      await fn();
      toast.success(success);
      setReload((r) => r + 1);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusyId("");
    }
  }

  const approve = (l: Listing) =>
    act(l._id, "Listing approved", () => apiSend("PATCH", `/api/listings/${l._id}/status`, { status: "approved" }));

  const toggleFeature = (l: Listing) =>
    act(l._id, l.isFeatured ? "Listing unfeatured" : "Listing featured", () =>
      apiSend("PATCH", `/api/listings/${l._id}/feature`, { isFeatured: !l.isFeatured })
    );

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  }

  const small = "inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-xs font-semibold transition disabled:opacity-50";

  return (
    <div>
      <h1 className="text-3xl font-bold text-navy">Manage Listings</h1>
      <p className="mb-6 text-charcoal">Review new listings and keep the marketplace clean.</p>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <form onSubmit={submitSearch} className="relative min-w-[220px] flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by title or description"
            className="w-full rounded-lg border border-teal bg-cream py-2 pl-9 pr-3 text-sm text-charcoal outline-none focus:border-navy"
          />
        </form>
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          aria-label="Sort listings"
          className="rounded-lg border border-teal bg-cream px-3 py-2 text-sm text-charcoal outline-none focus:border-navy"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.label}
            onClick={() => {
              setStatus(t.value);
              setPage(1);
            }}
            className={`rounded-full border px-4 py-1 text-sm font-semibold transition ${
              status === t.value ? "border-navy bg-navy text-cream" : "border-navy text-navy hover:bg-navy hover:text-cream"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-teal/30" />
          ))}
        </div>
      )}

      {!loading && result?.error && (
        <p className="rounded-xl border border-pink p-6 font-semibold text-pink">Could not load listings: {result.error}</p>
      )}

      {!loading && result?.listings?.length === 0 && (
        <div className="rounded-2xl border border-teal p-10 text-center">
          <h2 className="text-xl font-bold text-navy">Nothing to show</h2>
          <p className="mt-2 text-charcoal">No listings match this filter.</p>
        </div>
      )}

      {!loading && result?.listings && result.listings.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-2xl border border-teal">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-navy text-cream">
                <tr>
                  <th className="px-4 py-3">Listing</th>
                  <th className="px-4 py-3">Seller</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Views</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal/40">
                {result.listings.map((l) => {
                  const busy = busyId === l._id;
                  return (
                    <tr key={l._id} className="align-middle">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={l.images[0]} alt="" className="h-12 w-12 rounded-lg object-cover" />
                          <div>
                            <p className="line-clamp-1 max-w-[200px] font-semibold text-navy">{l.title}</p>
                            <p className="text-xs text-charcoal">{l.category?.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-charcoal">
                        <p className="font-medium">{l.seller?.name}</p>
                        <p className="text-xs">{l.seller?.email}</p>
                      </td>
                      <td className="px-4 py-3 font-semibold text-charcoal">{formatPrice(l.price)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={l.status} />
                        {l.isFeatured && <p className="mt-1 text-xs font-bold text-plum">Featured</p>}
                      </td>
                      <td className="px-4 py-3 text-charcoal">{l.views}</td>
                      <td className="px-4 py-3 text-charcoal">{formatDate(l.createdAt)}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          {l.status !== "approved" && l.status !== "sold" && (
                            <button disabled={busy} onClick={() => approve(l)} className={`${small} border-navy bg-navy text-cream hover:bg-plum`}>
                              <Check size={14} /> Approve
                            </button>
                          )}
                          {l.status !== "rejected" && l.status !== "sold" && (
                            <button disabled={busy} onClick={() => setDialog({ type: "reject", listing: l })} className={`${small} border-pink text-pink hover:bg-pink hover:text-cream`}>
                              <X size={14} /> Reject
                            </button>
                          )}
                          {l.status === "approved" && (
                            <button disabled={busy} onClick={() => toggleFeature(l)} className={`${small} border-navy text-navy hover:bg-navy hover:text-cream`}>
                              <Star size={14} /> {l.isFeatured ? "Unfeature" : "Feature"}
                            </button>
                          )}
                          <button disabled={busy} onClick={() => setDialog({ type: "remove", listing: l })} aria-label="Remove listing" className={`${small} border-pink text-pink hover:bg-pink hover:text-cream`}>
                            <Trash2 size={14} /> Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {result.pagination && (
            <Pagination page={result.pagination.page} totalPages={result.pagination.totalPages} onChange={setPage} />
          )}
        </>
      )}

      <ConfirmDialog
        open={dialog?.type === "reject"}
        danger
        withReason
        loading={busyId !== ""}
        title="Reject this listing?"
        message={`Tell the seller why "${dialog?.listing.title}" is being rejected.`}
        confirmLabel="Reject"
        onCancel={() => setDialog(null)}
        onConfirm={async (reason) => {
          const l = dialog!.listing;
          await act(l._id, "Listing rejected", () =>
            apiSend("PATCH", `/api/listings/${l._id}/status`, { status: "rejected", reason: reason || undefined })
          );
          setDialog(null);
        }}
      />

      <ConfirmDialog
        open={dialog?.type === "remove"}
        danger
        loading={busyId !== ""}
        title="Remove this listing?"
        message={`"${dialog?.listing.title}" will be taken off the marketplace. Past orders keep their history.`}
        confirmLabel="Remove"
        onCancel={() => setDialog(null)}
        onConfirm={async () => {
          const l = dialog!.listing;
          await act(l._id, "Listing removed", () => apiSend("DELETE", `/api/listings/${l._id}`));
          setDialog(null);
        }}
      />
    </div>
  );
}
