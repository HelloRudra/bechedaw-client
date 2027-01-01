"use client";

import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { formatPrice, monthLabel } from "@/lib/format";

// Only your eight palette colors
export const COLORS = {
  navy: "#1D356D", purple: "#52366F", plum: "#86396E", pink: "#C23E73",
  cream: "#EFE8DD", teal: "#76ABAE", charcoal: "#303841", orange: "#FF5722",
};

export const STATUS_COLORS: Record<string, string> = {
  approved: COLORS.teal, active: COLORS.teal, pending: COLORS.orange, rejected: COLORS.pink,
  sold: COLORS.navy, confirmed: COLORS.teal, shipped: COLORS.purple, delivered: COLORS.navy,
  cancelled: COLORS.pink, refunded: COLORS.plum,
};

const tooltipStyle = {
  background: COLORS.cream,
  border: `1px solid ${COLORS.teal}`,
  borderRadius: 12,
  color: COLORS.charcoal,
};
const axis = { fontSize: 12, fill: COLORS.charcoal };

export function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-teal bg-cream p-5">
      <h2 className="text-lg font-bold text-navy">{title}</h2>
      {subtitle && <p className="text-sm text-charcoal">{subtitle}</p>}
      <div className="mt-4 h-64 w-full">{children}</div>
    </section>
  );
}

function NoData() {
  return (
    <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-teal text-sm text-charcoal">
      No data yet
    </div>
  );
}

export type Series = { key: string; label: string; color: string };
type Row = Record<string, number | string>;

export function MonthlyBars({ data, series, money }: { data: Row[]; series: Series[]; money?: boolean }) {
  if (data.every((d) => series.every((s) => !Number(d[s.key])))) return <NoData />;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={COLORS.teal} vertical={false} />
        <XAxis dataKey="month" tickFormatter={(v: string) => monthLabel(v)} tick={axis} />
        <YAxis
          tick={axis}
          allowDecimals={false}
          width={48}
          tickFormatter={(v: number) => (money && v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
        />
        <Tooltip
          contentStyle={tooltipStyle}
          labelFormatter={(l) => monthLabel(String(l))}
          formatter={(value) => (money ? formatPrice(Number(value)) : String(value))}
        />
        {series.length > 1 && <Legend />}
        {series.map((s) => (
          <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color} radius={[6, 6, 0, 0]} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DonutChart({ items }: { items: { name: string; value: number; color?: string }[] }) {
  const shown = items.filter((i) => i.value > 0);
  if (shown.length === 0) return <NoData />;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={shown} dataKey="value" nameKey="name" innerRadius={52} outerRadius={84} paddingAngle={2}>
          {shown.map((i) => (
            <Cell key={i.name} fill={i.color ?? STATUS_COLORS[i.name.toLowerCase()] ?? COLORS.navy} />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function HorizontalBars({ data }: { data: { name: string; count: number }[] }) {
  if (data.length === 0) return <NoData />;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={COLORS.teal} horizontal={false} />
        <XAxis type="number" allowDecimals={false} tick={axis} />
        <YAxis type="category" dataKey="name" width={110} tick={axis} />
        <Tooltip contentStyle={tooltipStyle} />
        <Bar dataKey="count" name="Listings" fill={COLORS.plum} radius={[0, 6, 6, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
