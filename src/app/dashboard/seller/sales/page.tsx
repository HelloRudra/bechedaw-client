"use client";

import { useEffect, useState } from "react";
import { Truck } from "lucide-react";
import { toast } from "sonner";
import { apiGetAuth, apiSend } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import type { Order, Pagination as PageInfo } from "@/lib/types";
import StatusBadge from "@/components/StatusBadge";
import ConfirmDialog from "@/components/ConfirmDialog";
import Pagination from "@/components/Pagination";

const TABS = [
  { value: "", label: "All" },
  { value: "confirmed", label: "To ship" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
];

type Result = { key: string; orders?: Order[]; pagination?: PageInfo; error?: string };

export default function MySalesPage() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [target, setTarget] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);

  const query = `status=${status}&page=${page}&limit=10`;
  const key = `${query}|${reload}`;

  useEffect(() => {
    let cancelled = false;
    apiGetAuth<{ data: Order[]; pagination: PageInfo }>(`/api/orders/sales?${query}`)
      .then((r) => {
        if (!cancelled) setResult({ key, orders: r.data, pagination: r.pagination });
      })
      .catch((e) => {
        if (!cancelled) setResult({ key, error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, [query, key]);

  const loading = result?.key !== key;

  async function confirmShip() {
    if (!target) return;
    setBusy(true);
    try {
      await apiSend("PATCH", `/api/orders/${target._id}/ship`);
      toast.success("Order marked as shipped");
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
      <h1 className="text-3xl font-bold text-navy">My Sales</h1>
      <p className="mb-6 text-charcoal">Orders from buyers. Ship paid orders to the address shown.</p>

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
        <p className="rounded-xl border border-pink p-6 font-semibold text-pink">Could not load sales: {result.error}</p>
      )}

      {!loading && result?.orders?.length === 0 && (
        <div className="rounded-2xl border border-teal p-10 text-center">
          <h2 className="text-xl font-bold text-navy">No sales here yet</h2>
          <p className="mt-2 text-charcoal">Paid orders for your listings will appear here.</p>
        </div>
      )}

      {!loading && result?.orders && result.orders.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-2xl border border-teal">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="bg-navy text-cream">
                <tr>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Buyer and address</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal/40">
                {result.orders.map((o) => (
                  <tr key={o._id} className="align-top">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={o.listing?.image} alt="" className="h-12 w-12 rounded-lg object-cover" />
                        <div>
                          <p className="line-clamp-1 max-w-[180px] font-semibold text-navy">{o.listing?.title}</p>
                          <p className="font-mono text-xs text-charcoal">#{o._id.slice(-8).toUpperCase()}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-charcoal">
                      <p className="font-semibold">{o.shippingAddress.fullName}</p>
                      <p>{o.shippingAddress.phone}</p>
                      <p className="max-w-[220px]">
                        {o.shippingAddress.address}, {o.shippingAddress.city} {o.shippingAddress.postalCode}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-charcoal">{formatPrice(o.amount)}</td>
                    <td className="px-4 py-3"><StatusBadge status={o.paymentStatus} /></td>
                    <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-4 py-3 text-charcoal">{formatDate(o.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      {o.status === "confirmed" && (
                        <button onClick={() => setTarget(o)} className="btn-primary px-4 py-1 text-xs">
                          <Truck size={14} /> Mark as shipped
                        </button>
                      )}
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
        loading={busy}
        title="Mark this order as shipped?"
        message={`The buyer will be notified that "${target?.listing?.title}" is on its way.`}
        confirmLabel="Yes, shipped"
        onCancel={() => setTarget(null)}
        onConfirm={confirmShip}
      />
    </div>
  );
}
