import type { LucideIcon } from "lucide-react";

const accents = {
  navy: "bg-navy text-cream",
  plum: "bg-plum text-cream",
  purple: "bg-purple text-cream",
  teal: "bg-teal text-charcoal",
  orange: "bg-orange text-charcoal",
  pink: "bg-pink text-cream",
};

export function StatGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid auto-rows-fr gap-4 sm:grid-cols-2 xl:grid-cols-4">{children}</div>;
}

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  accent = "navy",
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  hint?: string;
  accent?: keyof typeof accents;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-teal bg-cream p-5">
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${accents[accent]}`}>
        <Icon size={24} />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-charcoal">{label}</p>
        <p className="truncate text-2xl font-extrabold text-navy">{value}</p>
        {hint && <p className="text-xs text-charcoal">{hint}</p>}
      </div>
    </div>
  );
}

export function Panel({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-teal bg-cream p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-navy">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function OverviewSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-9 w-64 animate-pulse rounded bg-teal/30" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-teal/30" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="h-80 animate-pulse rounded-2xl bg-teal/30" />
        ))}
      </div>
    </div>
  );
}

export function OverviewError({ message }: { message: string }) {
  return <p className="rounded-xl border border-pink p-6 font-semibold text-pink">Could not load the dashboard: {message}</p>;
}
