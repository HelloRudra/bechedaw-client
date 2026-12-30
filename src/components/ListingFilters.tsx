"use client";

import { useState } from "react";
import type { Category } from "@/lib/types";
import { CONDITIONS } from "@/lib/format";

type Props = {
  initial: { get(name: string): string | null };
  categories: Category[];
  hideCategory?: boolean;
  onApply: (values: Record<string, string>) => void;
  onClear: () => void;
};

export default function ListingFilters({ initial, categories, hideCategory, onApply, onClear }: Props) {
  const [search, setSearch] = useState(initial.get("search") ?? "");
  const [category, setCategory] = useState(initial.get("category") ?? "");
  const [minPrice, setMinPrice] = useState(initial.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(initial.get("maxPrice") ?? "");
  const [location, setLocation] = useState(initial.get("location") ?? "");
  const [selected, setSelected] = useState<string[]>(
    initial.get("condition")?.split(",").filter(Boolean) ?? []
  );
  const [error, setError] = useState("");

  function toggle(value: string) {
    setSelected((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if ((minPrice !== "" && Number(minPrice) < 0) || (maxPrice !== "" && Number(maxPrice) < 0)) {
      return setError("Prices cannot be negative");
    }
    if (minPrice !== "" && maxPrice !== "" && Number(minPrice) > Number(maxPrice)) {
      return setError("Minimum price cannot be greater than maximum price");
    }
    setError("");
    onApply({
      search: search.trim(),
      category,
      minPrice,
      maxPrice,
      location: location.trim(),
      condition: selected.join(","),
    });
  }

  const field =
    "w-full rounded-lg border border-teal bg-cream px-3 py-2 text-sm text-charcoal outline-none focus:border-navy";
  const label = "mb-1 block text-sm font-semibold text-navy";

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-teal bg-cream p-5">
      <h2 className="text-lg font-bold text-navy">Filters</h2>

      <div>
        <label className={label}>Search</label>
        <input className={field} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Title or description" />
      </div>

      {!hideCategory && (
        <div>
          <label className={label}>Category</label>
          <select className={field} value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className={label}>Price (৳)</label>
        <div className="flex gap-2">
          <input className={field} type="number" min={0} placeholder="Min" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
          <input className={field} type="number" min={0} placeholder="Max" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
        </div>
      </div>

      <div>
        <label className={label}>Condition</label>
        <div className="space-y-2">
          {CONDITIONS.map((c) => (
            <label key={c.value} className="flex cursor-pointer items-center gap-2 text-sm text-charcoal">
              <input type="checkbox" className="h-4 w-4 accent-navy" checked={selected.includes(c.value)} onChange={() => toggle(c.value)} />
              {c.label}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className={label}>Location</label>
        <input className={field} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Dhaka" />
      </div>

      {error && <p className="text-sm font-medium text-pink">{error}</p>}

      <div className="flex gap-2">
        <button type="submit" className="btn-primary flex-1">Apply</button>
        <button type="button" onClick={onClear} className="btn-outline flex-1">Clear</button>
      </div>
    </form>
  );
}