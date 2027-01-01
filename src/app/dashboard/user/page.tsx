"use client";

import Link from "next/link";
import { Heart, ShoppingBag, Wallet } from "lucide-react";
import { useAnalytics } from "@/lib/useAnalytics";
import { formatDate, formatPrice } from "@/lib/format";
import { ChartCard, COLORS, DonutChart, MonthlyBars } from "@/components/charts/ChartKit";
import { OverviewError, OverviewSkeleton, Panel, StatCard, StatGrid } from "@/components/StatCard";
import { StarRating } from "@/components/Stars";
import StatusBadge from "@/components/StatusBadge";

type Stats = {
  totalOrders: number;
  totalSpent: number;
  wishlistCount: number;
  recentOrders: { _id: string; listing?: { title: string; image: string }; amount: number; status: string; createdAt: string }[];
  recentReviews: { _id: string; rating: number; comment: string; listing?: { title: string }; createdAt: string }[];
  monthlySpending: { month: string; spent: number; orders: number }[];
  ordersByStatus: { status: string; count: number }[];
};

export default function UserOverviewPage() {
  const { loading, data, error } = useAnalytics<Stats>("/api/analytics/user");

  if (loading) return <OverviewSkeleton />;
  if (error || !data) return <OverviewError message={error ?? "No data"} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-navy">Overview</h1>
        <p className="text-charcoal">A summary of your activity on Bechedaw.com.</p>
      </div>

      <StatGrid>
        <StatCard icon={ShoppingBag} label="Orders placed" value={data.totalOrders} hint="Paid orders" />
        <StatCard icon={Wallet} label="Total spent" value={formatPrice(data.totalSpent)} accent="plum" />
        <StatCard icon={Heart} label="Wishlist" value={data.wishlistCount} accent="pink" hint="Saved listings" />
      </StatGrid>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Spending by month" subtitle="Last 6 months">
          <MonthlyBars data={data.monthlySpending} money series={[{ key: "spent", label: "Spent", color: COLORS.navy }]} />
        </ChartCard>
        <ChartCard title="Orders by status">
          <DonutChart items={data.ordersByStatus.map((s) => ({ name: s.status, value: s.count }))} />
        </ChartCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Recent orders" action={<Link href="/dashboard/user/orders" className="text-sm font-semibold text-navy underline">View all</Link>}>
          {data.recentOrders.length === 0 ? (
            <p className="text-sm text-charcoal">No orders yet. <Link href="/listings" className="font-semibold text-navy underline">Browse listings</Link></p>
          ) : (
            <ul className="divide-y divide-teal/40">
              {data.recentOrders.map((o) => (
                <li key={o._id}>
                  <Link href={`/dashboard/user/orders/${o._id}`} className="flex items-center gap-3 py-3 hover:opacity-80">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={o.listing?.image} alt="" className="h-11 w-11 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 font-semibold text-navy">{o.listing?.title}</p>
                      <p className="text-xs text-charcoal">{formatDate(o.createdAt)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-charcoal">{formatPrice(o.amount)}</p>
                      <StatusBadge status={o.status} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent reviews" action={<Link href="/dashboard/user/reviews" className="text-sm font-semibold text-navy underline">View all</Link>}>
          {data.recentReviews.length === 0 ? (
            <p className="text-sm text-charcoal">You have not written any reviews yet.</p>
          ) : (
            <ul className="space-y-3">
              {data.recentReviews.map((r) => (
                <li key={r._id} className="rounded-xl bg-teal/20 p-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="line-clamp-1 font-semibold text-navy">{r.listing?.title}</span>
                    <StarRating value={r.rating} size={13} />
                  </div>
                  <p className="mt-1 line-clamp-2 text-charcoal">{r.comment}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
