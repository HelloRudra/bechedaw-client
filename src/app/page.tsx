"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiGet, apiGetAuth } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import CategoryGrid from "@/components/CategoryGrid";
import FeaturedListings from "@/components/FeaturedListings";

type Health = {
  success: boolean;
  status: string;
  database: string;
  collections: number;
};

const protectedTests = [
  { label: "Who am I", path: "/api/me" },
  { label: "Admin area", path: "/api/admin/ping" },
  { label: "Seller area", path: "/api/seller/ping" },
];

export default function Home() {
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState("");
  const [apiResult, setApiResult] = useState("");

  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    apiGet<Health>("/api/health")
      .then(setHealth)
      .catch((e) => setError(e.message));
  }, []);

  async function callProtected(path: string) {
    setApiResult("Loading...");
    try {
      const result = await apiGetAuth(path);
      setApiResult(`OK ${path}\n${JSON.stringify(result, null, 2)}`);
    } catch (e) {
      setApiResult(`BLOCKED ${path}\n${(e as Error).message}`);
    }
  }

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

      <div className="flex flex-col items-center gap-3">
        {isPending && <p>Checking login...</p>}

        {!isPending && !session && (
          <div className="flex gap-3">
            <Link href="/login" className="rounded-lg bg-navy px-5 py-2 font-semibold text-cream hover:bg-plum">
              Login
            </Link>
            <Link href="/register" className="rounded-lg border border-navy px-5 py-2 font-semibold text-navy hover:bg-navy hover:text-cream">
              Register
            </Link>
          </div>
        )}

        {session && (
          <>
            <p className="text-charcoal">
              Logged in as <strong>{session.user.name}</strong> ({session.user.email})
            </p>

            <div className="flex flex-wrap justify-center gap-3">
              {protectedTests.map((t) => (
                <button
                  key={t.path}
                  onClick={() => callProtected(t.path)}
                  className="rounded-lg bg-navy px-5 py-2 font-semibold text-cream hover:bg-plum"
                >
                  {t.label}
                </button>
              ))}
              <button
                onClick={() => authClient.signOut()}
                className="rounded-lg border border-navy px-5 py-2 font-semibold text-navy hover:bg-navy hover:text-cream"
              >
                Logout
              </button>
            </div>

            {apiResult && (
              <pre className="max-w-md whitespace-pre-wrap rounded-lg bg-charcoal p-3 text-left text-sm text-cream">
                {apiResult}
              </pre>
            )}
          </>
        )}
      </div>
      <CategoryGrid />
    </main>
  );
}