"use client";

import { useEffect, useState } from "react";
import { apiGetAuth } from "./api";
import type { Pagination } from "./types";

type Result<T> = { key: string; rows?: T[]; pagination?: Pagination; error?: string };

// Loads a paginated list from the server and tracks loading and error states
export function useAdminList<T>(path: string, query: string, reload: number) {
  const key = `${path}?${query}|${reload}`;
  const [result, setResult] = useState<Result<T> | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiGetAuth<{ data: T[]; pagination: Pagination }>(`${path}?${query}`)
      .then((r) => {
        if (!cancelled) setResult({ key, rows: r.data, pagination: r.pagination });
      })
      .catch((e) => {
        if (!cancelled) setResult({ key, error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, [path, query, key]);

  const loading = result?.key !== key;
  return {
    loading,
    rows: loading ? undefined : result?.rows,
    pagination: loading ? undefined : result?.pagination,
    error: loading ? undefined : result?.error,
  };
}
