import { conditionLabel } from "@/lib/format";

const styles: Record<string, string> = {
  new: "bg-teal text-charcoal",
  "like-new": "bg-navy text-cream",
  used: "bg-plum text-cream",
  refurbished: "bg-purple text-cream",
};

export default function ConditionBadge({ condition }: { condition: string }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[condition] ?? "bg-navy text-cream"}`}>
      {conditionLabel(condition)}
    </span>
  );
}