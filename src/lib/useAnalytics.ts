"use client";

import { useEffect, useState } from "react";
import { apiGetAuth } from "./api";

export function useAnalytics<T>(path: string) {
  const [state, setState] = useState<{ path: string; data?: T; error?: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiGetAuth<{ data: T }>(path)
      .then((r) => {
        if (!cancelled) setState({ path, data: r.data });
      })
      .catch((e) => {
        if (!cancelled) setState({ path, error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, [path]);

  const ready = state?.path === path;
  return { loading: !ready, data: ready ? state?.data : undefined, error: ready ? state?.error : undefined };
}
