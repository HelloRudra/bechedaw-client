"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage, NETWORK_ERROR } from "@/lib/authError";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    image: "",
    intent: "buy",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function validate() {
    if (form.name.trim().length < 2) return "Please enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return "Please enter a valid email";
    if (form.password.length < 6) return "Password must be at least 6 characters";
    if (!/[A-Z]/.test(form.password)) return "Password needs an uppercase letter";
    if (!/[a-z]/.test(form.password)) return "Password needs a lowercase letter";
    return "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const problem = validate();
    if (problem) return setError(problem);

    setError("");
    setLoading(true);
    try {
      const { error } = await authClient.signUp.email({
        name: form.name.trim(),
        email: form.email,
        password: form.password,
        image: form.image || undefined,
        signupIntent: form.intent,
      });
      if (error) return setError(authErrorMessage(error, "Registration failed"));
      router.push("/");
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setLoading(false);
    }
  }

  const input =
    "w-full rounded-lg border border-teal bg-cream px-4 py-2 text-charcoal outline-none focus:border-navy";

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-4 rounded-2xl bg-cream p-8 shadow-lg border border-teal">
        <h1 className="text-3xl font-bold text-navy">Create your account</h1>

        <input className={input} placeholder="Full name" value={form.name} onChange={(e) => update("name", e.target.value)} />
        <input className={input} type="email" placeholder="Email" value={form.email} onChange={(e) => update("email", e.target.value)} />
        <input className={input} type="password" placeholder="Password" value={form.password} onChange={(e) => update("password", e.target.value)} />
        <input className={input} placeholder="Profile image URL (optional)" value={form.image} onChange={(e) => update("image", e.target.value)} />

        <div className="grid grid-cols-2 gap-3">
          {[
            { value: "buy", label: "I want to Buy" },
            { value: "sell", label: "I want to Sell" },
          ].map((opt) => (
            <button
              type="button"
              key={opt.value}
              onClick={() => update("intent", opt.value)}
              className={`rounded-lg border px-4 py-2 font-medium transition ${
                form.intent === opt.value
                  ? "border-navy bg-navy text-cream"
                  : "border-teal text-charcoal hover:border-navy"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {error && <p className="font-medium text-pink">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-navy px-4 py-2 font-semibold text-cream transition hover:bg-plum disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Register"}
        </button>

        <p className="text-center text-charcoal">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-navy underline">Login</Link>
        </p>
      </form>
    </main>
  );
}