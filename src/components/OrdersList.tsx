"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiGetAuth } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import type { Order, Pagination as PageInfo } from "@/lib/types";
import StatusBadge from "./StatusBadge";
import Pagination from "./Pagination";

const TABS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

type Result = { key: string; orders?: Order[]; pagination?: PageInfo; error?: string };

export default function OrdersList({ basePath, title }: { basePath: string; title: string }) {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Result | null>(null);

  const query = `status=${status}&page=${page}&limit=10`;

  useEffect(() => {
    let cancelled = false;
    apiGetAuth<{ data: Order[]; pagination: PageInfo }>(`/api/orders/mine?${query}`)
      .then((r) => {
        if (!cancelled) setResult({ key: query, orders: r.data, pagination: r.pagination });
      })
      .catch((e) => {
        if (!cancelled) setResult({ key: query, error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, [query]);

  const loading = result?.key !== query;

  return (
    <div>
      <h1 className="text-3xl font-bold text-navy">{title}</h1>
      <p className="mb-6 text-charcoal">Track everything you have bought.</p>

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
        <p className="rounded-xl border border-pink p-6 font-semibold text-pink">Could not load orders: {result.error}</p>
      )}

      {!loading && result?.orders?.length === 0 && (
        <div className="rounded-2xl border border-teal p-10 text-center">
          <h2 className="text-xl font-bold text-navy">No orders yet</h2>
          <p className="mt-2 text-charcoal">When you buy something, it will show up here.</p>
          <Link href="/listings" className="btn-primary mt-4">Browse listings</Link>
        </div>
      )}

      {!loading && result?.orders && result.orders.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-2xl border border-teal">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-navy text-cream">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal/40">
                {result.orders.map((o) => (
                  <tr key={o._id} className="align-middle">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={o.listing?.image} alt="" className="h-12 w-12 rounded-lg object-cover" />
                        <div>
                          <p className="line-clamp-1 max-w-[220px] font-semibold text-navy">{o.listing?.title}</p>
                          <p className="font-mono text-xs text-charcoal">#{o._id.slice(-8).toUpperCase()}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-charcoal">{formatPrice(o.amount)}</td>
                    <td className="px-4 py-3"><StatusBadge status={o.paymentStatus} /></td>
                    <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-4 py-3 text-charcoal">{formatDate(o.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`${basePath}/${o._id}`} className="btn-outline px-4 py-1 text-xs">View</Link>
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
    </div>
  );
}
