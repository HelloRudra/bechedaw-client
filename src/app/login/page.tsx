"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage, NETWORK_ERROR } from "@/lib/authError";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) return setError("Please enter your email and password");

    setError("");
    setLoading(true);
    try {
      const { error } = await authClient.signIn.email({ email, password });
      if (error) {
        setError(error.status === 401 ? "Invalid email or password" : authErrorMessage(error, "Login failed"));
        return;
      }
      router.push("/");
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setLoading(false); // always runs, so the button can never get stuck
    }
  }

  const input =
    "w-full rounded-lg border border-teal bg-cream px-4 py-2 text-charcoal outline-none focus:border-navy";

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-4 rounded-2xl border border-teal bg-cream p-8 shadow-lg">
        <h1 className="text-3xl font-bold text-navy">Welcome back</h1>

        <input className={input} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className={input} type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />

        {error && <p className="font-medium text-pink">{error}</p>}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="text-center text-charcoal">
          New here?{" "}
          <Link href="/register" className="font-semibold text-navy underline">Register</Link>
        </p>
      </form>
    </main>
  );
}
