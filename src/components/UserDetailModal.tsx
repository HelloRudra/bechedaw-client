"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { apiGetAuth } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import type { UserRow } from "@/lib/types";
import StatusBadge from "./StatusBadge";

type Detail = {
  user: UserRow;
  orders: { _id: string; listing?: { title: string }; amount: number; status: string }[];
  listings: { _id: string; title: string; price: number; status: string }[];
  stats: { orders: number; listings: number; sales: number };
};

export default function UserDetailModal({ userId, onClose }: { userId: string; onClose: () => void }) {
  const [state, setState] = useState<{ key: string; detail?: Detail; error?: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiGetAuth<{ data: Detail }>(`/api/admin/users/${userId}`)
      .then((r) => {
        if (!cancelled) setState({ key: userId, detail: r.data });
      })
      .catch((e) => {
        if (!cancelled) setState({ key: userId, error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const ready = state?.key === userId;
  const d = ready ? state.detail : undefined;
  const stat = "rounded-xl border border-teal p-3 text-center";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <button aria-label="Close" className="absolute inset-0 cursor-default bg-charcoal/60" onClick={onClose} />
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-teal bg-cream p-6 shadow-xl">
        <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 text-navy"><X size={22} /></button>

        {!ready && <div className="h-48 animate-pulse rounded-xl bg-teal/30" />}
        {ready && state.error && <p className="font-semibold text-pink">{state.error}</p>}

        {d && (
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-navy">{d.user.name}</h2>
              <p className="text-charcoal">{d.user.email}</p>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-charcoal">
                <span className="capitalize">{d.user.role}</span>
                {d.user.sellerStatus && <StatusBadge status={d.user.sellerStatus} />}
                {d.user.isBanned && <StatusBadge status="failed" />}
                <span>Joined {formatDate(d.user.createdAt)}</span>
              </p>
              {d.user.businessName && <p className="mt-1 text-sm text-charcoal">Business: {d.user.businessName}</p>}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className={stat}><p className="text-2xl font-extrabold text-navy">{d.stats.orders}</p><p className="text-xs text-charcoal">Orders placed</p></div>
              <div className={stat}><p className="text-2xl font-extrabold text-navy">{d.stats.listings}</p><p className="text-xs text-charcoal">Listings</p></div>
              <div className={stat}><p className="text-2xl font-extrabold text-navy">{d.stats.sales}</p><p className="text-xs text-charcoal">Paid sales</p></div>
            </div>

            <div>
              <h3 className="mb-2 font-bold text-navy">Recent orders</h3>
              {d.orders.length === 0 ? <p className="text-sm text-charcoal">No orders.</p> : (
                <ul className="space-y-2">
                  {d.orders.map((o) => (
                    <li key={o._id} className="flex items-center justify-between gap-2 text-sm text-charcoal">
                      <span className="line-clamp-1">{o.listing?.title}</span>
                      <span className="flex shrink-0 items-center gap-2">{formatPrice(o.amount)} <StatusBadge status={o.status} /></span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {d.user.role === "seller" && (
              <div>
                <h3 className="mb-2 font-bold text-navy">Recent listings</h3>
                {d.listings.length === 0 ? <p className="text-sm text-charcoal">No listings.</p> : (
                  <ul className="space-y-2">
                    {d.listings.map((l) => (
                      <li key={l._id} className="flex items-center justify-between gap-2 text-sm text-charcoal">
                        <span className="line-clamp-1">{l.title}</span>
                        <span className="flex shrink-0 items-center gap-2">{formatPrice(l.price)} <StatusBadge status={l.status} /></span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
