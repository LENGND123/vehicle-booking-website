"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { api } from "@/lib/client";

const HOME: Record<string, string> = { user: "/book", driver: "/driver", admin: "/admin" };

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    adminSetupToken: "",
    role: params.get("role") === "driver" ? "driver" : "user",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { user } = await api("/api/auth/register", { body: form });
      router.push(HOME[user.role]);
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
        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.16em] text-gray-400">Get moving</p>
        <h1 className="mt-3 max-w-md text-4xl font-black leading-tight tracking-tight sm:text-5xl">
          A smoother ride starts here.
        </h1>
        <p className="mt-4 max-w-md text-sm leading-6 text-gray-300">
          Join as a rider or driver partner. Simple booking, live tracking, and verified trips—all in one place.
        </p>
        <div className="mt-10 space-y-3">
          {[
            ["01", "Choose your role", "Book trips or earn as a driver partner."],
            ["02", "Set up your account", "Add your contact details securely."],
            ["03", "Get on your way", "Book your first trip or complete driver verification."],
          ].map(([number, title, text]) => (
            <div key={number} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-xs font-bold text-gray-950">{number}</span>
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="mt-1 text-xs leading-5 text-gray-400">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <form onSubmit={submit} className="card mx-auto w-full max-w-md space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gray-500">Join RYDEX</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight">Create account.</h2>
          <p className="mt-2 text-sm text-gray-600">Choose how you&apos;d like to use RYDEX.</p>
        </div>
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-gray-100 p-1">
          {[
            { v: "user", icon: "🧍", label: "I need rides" },
            { v: "driver", icon: "🚗", label: "I want to drive" },
          ].map((option) => (
            <button
              type="button"
              key={option.v}
              aria-pressed={form.role === option.v}
              onClick={() => setForm({ ...form, role: option.v })}
              className={`rounded-xl px-2 py-3 text-sm font-semibold transition ${form.role === option.v ? "bg-white text-gray-950 shadow-sm" : "text-gray-600 hover:text-gray-950"}`}
            >
              <span className="mr-1.5">{option.icon}</span>
              {option.label}
            </button>
          ))}
        </div>
        <label className="block space-y-1.5 text-sm font-medium text-gray-700">
          Full name
          <input className="input" autoComplete="name" placeholder="Your name" value={form.name} onChange={set("name")} required />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5 text-sm font-medium text-gray-700">
            Email address
            <input className="input" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set("email")} required />
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-gray-700">
            Phone number
            <input className="input" type="tel" autoComplete="tel" placeholder="Your phone" value={form.phone} onChange={set("phone")} required />
          </label>
        </div>
        <label className="block space-y-1.5 text-sm font-medium text-gray-700">
          Password
          <input
            className="input"
            type="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            value={form.password}
            onChange={set("password")}
            minLength={6}
            required
          />
        </label>
        {params.get("role") === "admin" && (
          <label className="block space-y-1.5 text-sm font-medium text-gray-700">
            Admin setup token
            <input className="input" type="password" autoComplete="off" value={form.adminSetupToken} onChange={set("adminSetupToken")} required />
          </label>
        )}
        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button className="btn-primary w-full rounded-full py-3" disabled={busy}>
          {busy ? "Creating your account…" : "Create account"}
        </button>
        <p className="text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-gray-950 underline decoration-gray-300 underline-offset-4">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<p className="py-16 text-center text-sm text-gray-500">Loading registration…</p>}>
      <RegisterForm />
    </Suspense>
  );
}
