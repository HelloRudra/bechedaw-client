const styles: Record<string, string> = {
  pending: "bg-orange text-charcoal",
  approved: "bg-teal text-charcoal",
  rejected: "bg-pink text-cream",
  sold: "bg-navy text-cream",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${styles[status] ?? "bg-navy text-cream"}`}>
      {status}
    </span>
  );
}