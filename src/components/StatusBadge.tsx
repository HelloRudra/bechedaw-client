const styles: Record<string, string> = {
  pending: "bg-orange text-charcoal",
  unpaid: "bg-orange text-charcoal",
  approved: "bg-teal text-charcoal",
  confirmed: "bg-teal text-charcoal",
  paid: "bg-teal text-charcoal",
  shipped: "bg-purple text-cream",
  delivered: "bg-navy text-cream",
  sold: "bg-navy text-cream",
  rejected: "bg-pink text-cream",
  cancelled: "bg-pink text-cream",
  failed: "bg-pink text-cream",
  refunded: "bg-plum text-cream",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${styles[status] ?? "bg-navy text-cream"}`}>
      {status}
    </span>
  );
}
