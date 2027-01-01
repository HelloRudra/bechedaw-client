"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleAlert, Clock, Search, Undo2, Wallet } from "lucide-react";
import { useAdminList } from "@/lib/useAdminList";
import { useAnalytics } from "@/lib/useAnalytics";
import { formatDateTime, formatPrice } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";
import Pagination from "@/components/Pagination";
import ListStates from "@/components/ListStates";
import FilterChips from "@/components/FilterChips";
import { StatCard, StatGrid } from "@/components/StatCard";

type Row = {
  _id: string;
  transactionId: string;
  orderId: string;
  itemTitle?: string;
  amount: number;
  method: string;
  status: string;
  createdAt: string;
  buyer?: { name: string; email: string };
  seller?: { name: string };
};
type Summary = { revenue: number; paidCount: number; refunded: number; refundedCount: number; pendingCount: number; failedCount: number };

export default function AdminTransactionsPage() {
  const [status, setStatus] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const summary = useAnalytics<Summary>("/api/admin/transactions/summary").data;

  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (status) params.set("status", status);
  if (search) params.set("search", search);
  const { loading, rows, pagination, error } = useAdminList<Row>("/api/admin/transactions", params.toString(), 0);

  return (
    <div>
      <h1 className="text-3xl font-bold text-navy">Transactions</h1>
      <p className="mb-6 text-charcoal">Every payment on the platform.</p>

      {summary && (
        <div className="mb-6">
          <StatGrid>
            <StatCard icon={Wallet} label="Revenue received" value={formatPrice(summary.revenue)} hint={`${summary.paidCount} paid`} />
            <StatCard icon={Undo2} label="Refunded" value={formatPrice(summary.refunded)} accent="plum" hint={`${summary.refundedCount} refunds`} />
            <StatCard icon={Clock} label="Pending" value={summary.pendingCount} accent="orange" />
            <StatCard icon={CircleAlert} label="Failed" value={summary.failedCount} accent="pink" />
          </StatGrid>
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); setSearch(searchInput.trim()); setPage(1); }} className="relative mb-4 max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal" />
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Transaction ID, order ID, buyer or seller"
          className="w-full rounded-lg border border-teal bg-cream py-2 pl-9 pr-3 text-sm text-charcoal outline-none focus:border-navy"
        />
      </form>

      <FilterChips
        value={status}
        onChange={(v) => { setStatus(v); setPage(1); }}
        options={[
          { value: "", label: "All" }, { value: "paid", label: "Paid" }, { value: "pending", label: "Pending" },
          { value: "failed", label: "Failed" }, { value: "refunded", label: "Refunded" },
        ]}
      />

      <ListStates loading={loading} error={error} empty={!!rows && rows.length === 0} title="No transactions found" text="Payments appear here after the first checkout." />

      {rows && rows.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-2xl border border-teal">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-navy text-cream">
                <tr>
                  <th className="px-4 py-3">Transaction</th><th className="px-4 py-3">Order</th><th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Seller</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Status</th><th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal/40">
                {rows.map((t) => (
                  <tr key={t._id} className="align-middle">
                    <td className="px-4 py-3 font-mono text-xs text-navy">{t.transactionId}</td>
                    <td className="px-4 py-3">
                      <Link href={`/dashboard/admin/orders/${t.orderId}`} className="font-mono text-xs font-semibold text-navy underline">#{String(t.orderId).slice(-8).toUpperCase()}</Link>
                      <p className="line-clamp-1 max-w-[160px] text-xs text-charcoal">{t.itemTitle}</p>
                    </td>
                    <td className="px-4 py-3 text-charcoal"><p className="font-semibold">{t.buyer?.name}</p><p className="text-xs">{t.buyer?.email}</p></td>
                    <td className="px-4 py-3 text-charcoal">{t.seller?.name}</td>
                    <td className="px-4 py-3 font-semibold text-charcoal">{formatPrice(t.amount)}</td>
                    <td className="px-4 py-3 capitalize text-charcoal">{t.method}</td>
                    <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                    <td className="px-4 py-3 text-charcoal">{formatDateTime(t.createdAt)}</td>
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
