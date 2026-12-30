"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiGet } from "@/lib/api";
import type { Category } from "@/lib/types";
import ListingsBrowser from "@/components/ListingsBrowser";

type State = { key: string; category?: Category; error?: string };

export default function CategoryPage() {
  const { id } = useParams<{ id: string }>();
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiGet<{ data: Category }>(`/api/categories/${id}`)
      .then((r) => {
        if (!cancelled) setState({ key: id, category: r.data });
      })
      .catch((e) => {
        if (!cancelled) setState({ key: id, error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (state?.key === id && state.error) {
    return (
      <main className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-3xl font-bold text-navy">Category unavailable</h1>
        <p className="text-charcoal">{state.error}</p>
        <Link href="/categories" className="btn-primary">All categories</Link>
      </main>
    );
  }

  const category = state?.key === id ? state.category : undefined;

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <Link href="/categories" className="text-sm font-semibold text-navy hover:text-plum">
        ← All categories
      </Link>
      <h1 className="mt-2 text-4xl font-bold text-navy">
        {category ? category.name : <span className="inline-block h-10 w-60 animate-pulse rounded bg-teal/30" />}
      </h1>
      <p className="mb-8 mt-2 text-charcoal">{category?.description}</p>

      <Suspense fallback={null}>
        <ListingsBrowser basePath={`/categories/${id}`} categoryId={id} />
      </Suspense>
    </main>
  );
}