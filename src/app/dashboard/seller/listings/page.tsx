"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiGetAuth, apiSend } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import type { Listing, Pagination as PageInfo } from "@/lib/types";
import StatusBadge from "@/components/StatusBadge";
import ConfirmDialog from "@/components/ConfirmDialog";
import Pagination from "@/components/Pagination";

const TABS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
];

type Result = { key: string; listings?: Listing[]; pagination?: PageInfo; error?: string };

export default function MyListingsPage() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [target, setTarget] = useState<Listing | null>(null);
  const [deleting, setDeleting] = useState(false);

  const query = `status=${status}&page=${page}&limit=10`;
  const key = `${query}|${reload}`;

  useEffect(() => {
    let cancelled = false;
    apiGetAuth<{ data: Listing[]; pagination: PageInfo }>(`/api/listings/mine?${query}`)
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

  function chooseTab(value: string) {
    setStatus(value);
    setPage(1);
  }

  async function confirmDelete() {
    if (!target) return;
    setDeleting(true);
    try {
      await apiSend("DELETE", `/api/listings/${target._id}`);
      toast.success("Listing deleted");
      setTarget(null);
      setReload((r) => r + 1);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-navy">My Listings</h1>
          <p className="text-charcoal">Manage the products you are selling.</p>
        </div>
        <Link href="/dashboard/seller/listings/create" className="btn-primary">
          <Plus size={18} /> Create Listing
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => chooseTab(t.value)}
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
          <h2 className="text-xl font-bold text-navy">No listings here yet</h2>
          <p className="mt-2 text-charcoal">Create your first listing to start selling.</p>
          <Link href="/dashboard/seller/listings/create" className="btn-primary mt-4">Create Listing</Link>
        </div>
      )}

      {!loading && result?.listings && result.listings.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-2xl border border-teal">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-navy text-cream">
                <tr>
                  <th className="px-4 py-3">Listing</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Views</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal/40">
                {result.listings.map((l) => (
                  <tr key={l._id} className="align-middle">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={l.images[0]} alt="" className="h-12 w-12 rounded-lg object-cover" />
                        <span className="line-clamp-2 max-w-[220px] font-semibold text-navy">{l.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-charcoal">{formatPrice(l.price)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={l.status} />
                      {l.status === "rejected" && l.rejectionReason && (
                        <p className="mt-1 max-w-[180px] text-xs text-charcoal">Reason: {l.rejectionReason}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-charcoal">{l.views}</td>
                    <td className="px-4 py-3 text-charcoal">{formatDate(l.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        {l.status !== "sold" && (
                          <Link href={`/dashboard/seller/listings/${l._id}/edit`} aria-label="Edit listing" className="btn-outline px-3">
                            <Pencil size={16} />
                          </Link>
                        )}
                        <button onClick={() => setTarget(l)} aria-label="Delete listing" className="inline-flex items-center rounded-lg border border-pink px-3 py-2 text-pink transition hover:bg-pink hover:text-cream">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {result.pagination && (
            <Pagination page={result.pagination.page} totalPages={result.pagination.totalPages} onChange={setPage} />
          )}
        </>
      )}

      <ConfirmDialog
        open={!!target}
        danger
        loading={deleting}
        title="Delete this listing?"
        message={`"${target?.title}" will be removed from the marketplace. Past orders keep their history.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
      />
    </div>
  );
}