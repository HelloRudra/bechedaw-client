"use client";

import { Star } from "lucide-react";

export function StarRating({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} className={n <= Math.round(value) ? "fill-orange text-orange" : "text-teal"} />
      ))}
    </span>
  );
}

const hints = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

export function StarPicker({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-label={`${n} star${n === 1 ? "" : "s"}`}
          className="transition hover:scale-110"
        >
          <Star size={32} className={n <= value ? "fill-orange text-orange" : "text-teal"} />
        </button>
      ))}
      {value > 0 && <span className="ml-2 text-sm font-semibold text-navy">{hints[value]}</span>}
    </div>
  );
}
