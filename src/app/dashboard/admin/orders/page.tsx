"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { useAdminList } from "@/lib/useAdminList";
import { formatDate, formatPrice } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";
import Pagination from "@/components/Pagination";
import ListStates from "@/components/ListStates";
import FilterChips from "@/components/FilterChips";

type Row = {
  _id: string;
  listing?: { title: string; image: string };
  amount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  buyer?: { name: string; email: string };
  seller?: { name: string };
};

export default function AdminOrdersPage() {
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const params = new URLSearchParams({ page: String(page), limit: "10" });
  const filters: [string, string][] = [["status", status], ["paymentStatus", paymentStatus], ["from", from], ["to", to], ["search", search]];
  filters.forEach(([k, v]) => {
    if (v) params.set(k, v);
  });

  const { loading, rows, pagination, error } = useAdminList<Row>("/api/admin/orders", params.toString(), 0);
  const field = "rounded-lg border border-teal bg-cream px-3 py-2 text-sm text-charcoal outline-none focus:border-navy";
  const reset = (fn: (v: string) => void) => (v: string) => { fn(v); setPage(1); };

  return (
    <div>
      <h1 className="text-3xl font-bold text-navy">Orders</h1>
      <p className="mb-6 text-charcoal">Every order on the platform.</p>

      <div className="mb-4 flex flex-wrap items-end gap-3">
        <form onSubmit={(e) => { e.preventDefault(); setSearch(searchInput.trim()); setPage(1); }} className="relative min-w-[240px] flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal" />
          <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Order ID, buyer, seller or item" className={`${field} w-full pl-9`} />
        </form>
        <select value={paymentStatus} onChange={(e) => reset(setPaymentStatus)(e.target.value)} aria-label="Payment status" className={field}>
          <option value="">All payments</option>
          <option value="unpaid">Unpaid</option>
          <option value="paid">Paid</option>
          <option value="refunded">Refunded</option>
          <option value="failed">Failed</option>
        </select>
        <label className="text-xs font-semibold text-navy">From <input type="date" value={from} onChange={(e) => reset(setFrom)(e.target.value)} className={`${field} mt-1 block`} /></label>
        <label className="text-xs font-semibold text-navy">To <input type="date" value={to} onChange={(e) => reset(setTo)(e.target.value)} className={`${field} mt-1 block`} /></label>
      </div>

      <FilterChips
        value={status}
        onChange={reset(setStatus)}
        options={[
          { value: "", label: "All" }, { value: "pending", label: "Pending" }, { value: "confirmed", label: "Confirmed" },
          { value: "shipped", label: "Shipped" }, { value: "delivered", label: "Delivered" },
          { value: "cancelled", label: "Cancelled" }, { value: "refunded", label: "Refunded" },
        ]}
      />

      <ListStates loading={loading} error={error} empty={!!rows && rows.length === 0} title="No orders found" text="Try different filters." />

      {rows && rows.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-2xl border border-teal">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-navy text-cream">
                <tr>
                  <th className="px-4 py-3">Order</th><th className="px-4 py-3">Buyer</th><th className="px-4 py-3">Seller</th>
                  <th className="px-4 py-3">Amount</th><th className="px-4 py-3">Payment</th><th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th><th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal/40">
                {rows.map((o) => (
                  <tr key={o._id} className="align-middle">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={o.listing?.image} alt="" className="h-11 w-11 rounded-lg object-cover" />
                        <div>
                          <p className="line-clamp-1 max-w-[180px] font-semibold text-navy">{o.listing?.title}</p>
                          <p className="font-mono text-xs text-charcoal">#{o._id.slice(-8).toUpperCase()}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-charcoal"><p className="font-semibold">{o.buyer?.name}</p><p className="text-xs">{o.buyer?.email}</p></td>
                    <td className="px-4 py-3 text-charcoal">{o.seller?.name}</td>
                    <td className="px-4 py-3 font-semibold text-charcoal">{formatPrice(o.amount)}</td>
                    <td className="px-4 py-3"><StatusBadge status={o.paymentStatus} /></td>
                    <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-4 py-3 text-charcoal">{formatDate(o.createdAt)}</td>
                    <td className="px-4 py-3 text-right"><Link href={`/dashboard/admin/orders/${o._id}`} className="btn-outline px-4 py-1 text-xs">View</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination && <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />}
        </>
      )}
    </div>
  );
}
