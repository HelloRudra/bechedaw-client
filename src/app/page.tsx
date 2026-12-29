"use client";

import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api";

type Health = {
  success: boolean;
  status: string;
  database: string;
  collections: number;
};

export default function Home() {
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiGet<Health>("/api/health")
      .then(setHealth)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="text-5xl font-bold text-navy">Bechedaw.com</h1>
      <p className="max-w-md text-charcoal">
        Community marketplace for pre-owned goods.
      </p>

      <div className="rounded-xl bg-navy px-6 py-4 text-cream shadow-md">
        {!health && !error && <p>Checking server connection...</p>}
        {error && <p className="text-cream">Server unreachable: {error}</p>}
        {health && (
          <p>
            Server: <strong>{health.status}</strong> | Database:{" "}
            <strong>{health.database}</strong>
          </p>
        )}
      </div>
    </main>
  );
}