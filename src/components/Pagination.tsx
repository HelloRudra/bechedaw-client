import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

export default function Pagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;

  // Show at most 5 page numbers around the current page
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  const base = "flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 font-semibold transition";
  const idle = "border-navy text-navy hover:bg-navy hover:text-cream";
  const disabled = "disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-navy";

  return (
    <nav aria-label="Pagination" className="mt-8 flex flex-wrap items-center justify-center gap-2">
      <button onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Previous page" className={`${base} ${idle} ${disabled}`}>
        <ChevronLeft size={18} />
      </button>

      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onChange(p)}
          aria-current={p === page ? "page" : undefined}
          className={`${base} ${p === page ? "border-navy bg-navy text-cream" : idle}`}
        >
          {p}
        </button>
      ))}

      <button onClick={() => onChange(page + 1)} disabled={page >= totalPages} aria-label="Next page" className={`${base} ${idle} ${disabled}`}>
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}