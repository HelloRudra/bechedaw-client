"use client";

import Link from "next/link";
import { ClipboardList, Package, ShoppingCart, Store, Users, Wallet } from "lucide-react";
import { useAnalytics } from "@/lib/useAnalytics";
import { formatPrice } from "@/lib/format";
import { ChartCard, COLORS, DonutChart, HorizontalBars, MonthlyBars } from "@/components/charts/ChartKit";
import { OverviewError, OverviewSkeleton, Panel, StatCard, StatGrid } from "@/components/StatCard";

type Stats = {
  totalUsers: number;
  sellers: { pending: number; approved: number; rejected: number; total: number };
  listings: { total: number; active: number; pending: number; sold: number; rejected: number };
  totalOrders: number;
  totalRevenue: number;
  pendingApplications: number;
  monthly: { month: string; orders: number; revenue: number; listings: number }[];
  popularCategories: { name: string; count: number }[];
  topSellers: { name: string; orders: number; revenue: number; listings: number }[];
  applicationTrend: { month: string; applied: number; approved: number; rejected: number }[];
};

export default function AdminOverviewPage() {
  const { loading, data, error } = useAnalytics<Stats>("/api/analytics/admin");

  if (loading) return <OverviewSkeleton />;
  if (error || !data) return <OverviewError message={error ?? "No data"} />;

  const l = data.listings;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-navy">Platform overview</h1>
        <p className="text-charcoal">Live numbers for all of Bechedaw.com.</p>
      </div>

      <StatGrid>
        <StatCard icon={Users} label="Total users" value={data.totalUsers} hint="Buyer accounts" />
        <StatCard icon={Store} label="Total sellers" value={data.sellers.total} accent="plum" hint={`${data.sellers.approved} approved · ${data.sellers.pending} pending`} />
        <StatCard icon={Package} label="Total listings" value={l.total} accent="teal" hint={`${l.active} active · ${l.pending} pending · ${l.sold} sold`} />
        <StatCard icon={ShoppingCart} label="Total orders" value={data.totalOrders} accent="purple" hint="Paid orders" />
        <StatCard icon={Wallet} label="Total revenue" value={formatPrice(data.totalRevenue)} accent="orange" />
        <Link href="/dashboard/admin/sellers" className="block">
          <StatCard icon={ClipboardList} label="Applications to review" value={data.pendingApplications} accent="pink" hint="Open Manage Sellers" />
        </Link>
      </StatGrid>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Revenue by month" subtitle="Last 6 months">
          <MonthlyBars data={data.monthly} money series={[{ key: "revenue", label: "Revenue", color: COLORS.navy }]} />
        </ChartCard>
        <ChartCard title="Orders and new listings by month" subtitle="Monthly trends">
          <MonthlyBars
            data={data.monthly}
            series={[
              { key: "orders", label: "Orders", color: COLORS.plum },
              { key: "listings", label: "New listings", color: COLORS.teal },
            ]}
          />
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
        <ChartCard title="Most popular categories" subtitle="By number of listings">
          <HorizontalBars data={data.popularCategories} />
        </ChartCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Seller applications" subtitle="Applied, approved and rejected per month">
          <MonthlyBars
            data={data.applicationTrend}
            series={[
              { key: "applied", label: "Applied", color: COLORS.orange },
              { key: "approved", label: "Approved", color: COLORS.teal },
              { key: "rejected", label: "Rejected", color: COLORS.pink },
            ]}
          />
        </ChartCard>

        <Panel title="Top sellers" action={<span className="text-xs text-charcoal">By revenue</span>}>
          {data.topSellers.length === 0 ? (
            <p className="text-sm text-charcoal">Seller rankings appear after the first paid orders.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[380px] text-left text-sm">
                <thead className="text-charcoal">
                  <tr><th className="py-2">Seller</th><th className="py-2">Listings</th><th className="py-2">Orders</th><th className="py-2">Revenue</th></tr>
                </thead>
                <tbody className="divide-y divide-teal/40">
                  {data.topSellers.map((s) => (
                    <tr key={s.name}>
                      <td className="py-3 font-semibold text-navy">{s.name}</td>
                      <td className="py-3 text-charcoal">{s.listings}</td>
                      <td className="py-3 text-charcoal">{s.orders}</td>
                      <td className="py-3 font-semibold text-charcoal">{formatPrice(s.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
