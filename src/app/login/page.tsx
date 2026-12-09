"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { api } from "@/lib/client";

const HOME: Record<string, string> = { user: "/book", driver: "/driver", admin: "/admin" };

function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { user } = await api("/api/auth/login", { body: { email, password } });
      router.push(next && next.startsWith("/") ? next : HOME[user.role]);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto grid min-h-[calc(100vh-190px)] max-w-5xl items-center gap-8 py-8 lg:grid-cols-2">
      <section className="rounded-[2rem] bg-[#111311] p-7 text-white sm:p-10">
        <p className="text-sm font-black tracking-[-0.06em]">RYDE<span className="text-green-400">X</span></p>
        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.16em] text-gray-400">Welcome back</p>
        <h1 className="mt-3 max-w-md text-4xl font-black leading-tight tracking-tight sm:text-5xl">
          Your next trip is just a sign in away.
        </h1>
        <p className="mt-4 max-w-md text-sm leading-6 text-gray-300">
          Pick up where you left off. Book a ride, follow your driver, or manage your driver dashboard.
        </p>
        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
            <span className="text-xl">⌖</span>
            <p className="mt-3 text-sm font-semibold">Live trip updates</p>
            <p className="mt-1 text-xs leading-5 text-gray-400">See your driver move on the map.</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
            <span className="text-xl">✓</span>
            <p className="mt-3 text-sm font-semibold">Verified partners</p>
            <p className="mt-1 text-xs leading-5 text-gray-400">Ride with confidence every time.</p>
          </div>
        </div>
      </section>

      <form onSubmit={submit} className="card mx-auto w-full max-w-md space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gray-500">Your RYDEX account</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight">Sign in.</h2>
          <p className="mt-2 text-sm text-gray-600">Enter your details to continue.</p>
        </div>
        <label className="block space-y-1.5 text-sm font-medium text-gray-700">
          Email address
          <input
            className="input"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="block space-y-1.5 text-sm font-medium text-gray-700">
          Password
          <input
            className="input"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button className="btn-primary w-full rounded-full py-3" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <p className="text-center text-sm text-gray-600">
          New to RYDEX?{" "}
          <Link href="/register" className="font-semibold text-gray-950 underline decoration-gray-300 underline-offset-4">
            Create an account
          </Link>
        </p>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="py-16 text-center text-sm text-gray-500">Loading sign in…</p>}>
      <LoginForm />
    </Suspense>
  );
}
