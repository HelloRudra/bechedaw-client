"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiGet } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

type Health = {
  success: boolean;
  status: string;
  database: string;
  collections: number;
};

export default function Home() {
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState("");
  const [tokenInfo, setTokenInfo] = useState("");

  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    apiGet<Health>("/api/health")
      .then(setHealth)
      .catch((e) => setError(e.message));
  }, []);

  async function testToken() {
    const { data, error: tokenError } = await authClient.token();
    if (tokenError || !data) return setTokenInfo("Could not get a token");
    const payload = JSON.parse(atob(data.token.split(".")[1]));
    setTokenInfo(JSON.stringify({ id: payload.id, email: payload.email }, null, 2));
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
            <Link
              href="/login"
              className="rounded-lg bg-navy px-5 py-2 font-semibold text-cream hover:bg-plum"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="rounded-lg border border-navy px-5 py-2 font-semibold text-navy hover:bg-navy hover:text-cream"
            >
              Register
            </Link>
          </div>
        )}

        {session && (
          <>
            <p className="text-charcoal">
              Logged in as <strong>{session.user.name}</strong> ({session.user.email})
            </p>
            <p className="text-charcoal">
              Role: <strong>{session.user.role}</strong>
              {session.user.sellerStatus && ` | Seller status: ${session.user.sellerStatus}`}
            </p>
            <div className="flex gap-3">
              <button
                onClick={testToken}
                className="rounded-lg bg-navy px-5 py-2 font-semibold text-cream hover:bg-plum"
              >
                Test JWT
              </button>
              <button
                onClick={() => authClient.signOut()}
                className="rounded-lg border border-navy px-5 py-2 font-semibold text-navy hover:bg-navy hover:text-cream"
              >
                Logout
              </button>
            </div>
            {tokenInfo && (
              <pre className="rounded-lg bg-charcoal p-3 text-left text-sm text-cream">
                {tokenInfo}
              </pre>
            )}
          </>
        )}
      </div>
    </main>
  );
}