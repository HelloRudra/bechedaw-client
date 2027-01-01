"use client";

import Link from "next/link";
import { Package, Receipt, Star, Truck, Wallet } from "lucide-react";
import { useAnalytics } from "@/lib/useAnalytics";
import { formatDate, formatPrice } from "@/lib/format";
import { ChartCard, COLORS, DonutChart, MonthlyBars } from "@/components/charts/ChartKit";
import { OverviewError, OverviewSkeleton, Panel, StatCard, StatGrid } from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";

type Stats = {
  listings: { total: number; active: number; pending: number; sold: number; rejected: number };
  totalOrders: number;
  totalRevenue: number;
  pendingShipments: number;
  rating: { average: number; count: number };
  recentOrders: { _id: string; listing?: { title: string; image: string }; shippingAddress?: { fullName: string }; amount: number; status: string; createdAt: string }[];
  topListings: { _id: string; title: string; views: number; price: number; status: string }[];
  monthly: { month: string; revenue: number; orders: number }[];
};

export default function SellerOverviewPage() {
  const { loading, data, error } = useAnalytics<Stats>("/api/analytics/seller");

  if (loading) return <OverviewSkeleton />;
  if (error || !data) return <OverviewError message={error ?? "No data"} />;

  const l = data.listings;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-navy">Overview</h1>
        <p className="text-charcoal">How your shop is doing.</p>
      </div>

      <StatGrid>
        <StatCard icon={Package} label="Total listings" value={l.total} hint={`${l.active} active · ${l.pending} pending · ${l.sold} sold`} />
        <StatCard icon={Receipt} label="Orders received" value={data.totalOrders} accent="plum" hint="Paid orders" />
        <StatCard icon={Wallet} label="Total revenue" value={formatPrice(data.totalRevenue)} accent="teal" />
        <StatCard icon={Truck} label="Pending shipments" value={data.pendingShipments} accent="orange" hint="Paid, not shipped yet" />
      </StatGrid>

      {data.rating.count > 0 && (
        <StatGrid>
          <StatCard icon={Star} label="Average rating" value={`${data.rating.average.toFixed(1)} / 5`} accent="purple" hint={`${data.rating.count} review${data.rating.count === 1 ? "" : "s"}`} />
        </StatGrid>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Revenue by month" subtitle="Last 6 months">
          <MonthlyBars data={data.monthly} money series={[{ key: "revenue", label: "Revenue", color: COLORS.navy }]} />
        </ChartCard>
        <ChartCard title="Orders by month" subtitle="Last 6 months">
          <MonthlyBars data={data.monthly} series={[{ key: "orders", label: "Orders", color: COLORS.plum }]} />
        </ChartCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Listing status">
          <DonutChart
            items={[
              { name: "Active", value: l.active, color: COLORS.teal },
              { name: "Pending", value: l.pending, color: COLORS.orange },
              { name: "Sold", value: l.sold, color: COLORS.navy },
              { name: "Rejected", value: l.rejected, color: COLORS.pink },
            ]}
          />
        </ChartCard>

        <Panel title="Most viewed listings">
          {data.topListings.length === 0 ? (
            <p className="text-sm text-charcoal">Approved listings will show up here.</p>
          ) : (
            <ul className="divide-y divide-teal/40">
              {data.topListings.map((t) => (
                <li key={t._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="line-clamp-1 font-semibold text-navy">{t.title}</p>
                    <p className="text-xs text-charcoal">{formatPrice(t.price)}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-navy px-3 py-1 text-xs font-semibold text-cream">{t.views} views</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Recent orders" action={<Link href="/dashboard/seller/sales" className="text-sm font-semibold text-navy underline">View all</Link>}>
        {data.recentOrders.length === 0 ? (
          <p className="text-sm text-charcoal">Paid orders for your listings will appear here.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="text-charcoal">
                <tr><th className="py-2">Item</th><th className="py-2">Buyer</th><th className="py-2">Amount</th><th className="py-2">Status</th><th className="py-2">Date</th></tr>
              </thead>
              <tbody className="divide-y divide-teal/40">
                {data.recentOrders.map((o) => (
                  <tr key={o._id}>
                    <td className="py-3 font-semibold text-navy"><span className="line-clamp-1 max-w-[200px]">{o.listing?.title}</span></td>
                    <td className="py-3 text-charcoal">{o.shippingAddress?.fullName}</td>
                    <td className="py-3 font-semibold text-charcoal">{formatPrice(o.amount)}</td>
                    <td className="py-3"><StatusBadge status={o.status} /></td>
                    <td className="py-3 text-charcoal">{formatDate(o.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
