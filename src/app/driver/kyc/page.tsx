"use client";

import Link from "next/link";
import { useState } from "react";
import KycCall from "@/components/KycCall";
import StatusBadge from "@/components/StatusBadge";
import { api, usePoll } from "@/lib/client";

export default function DriverKycPage() {
  const [status, setStatus] = useState<string | null>(null);
  const [hasVehicle, setHasVehicle] = useState(true);
  const [started, setStarted] = useState(false);

  // Watch for the officer's decision while the call is going on.
  usePoll(async () => {
    const d = await api("/api/driver/me");
    setHasVehicle(!!d.driver);
    setStatus(d.driver?.kycStatus ?? null);
  }, 4000);

  if (!hasVehicle) {
    return (
      <div className="card mx-auto max-w-xl space-y-3 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gray-100 text-2xl">🚘</span>
        <h1 className="text-xl font-bold">Add your vehicle first</h1>
        <p className="text-sm text-gray-600">Your vehicle details are needed before you can complete video verification.</p>
        <Link href="/driver" className="btn-primary mx-auto rounded-full px-6">
          Add vehicle details
        </Link>
      </div>
    );
  }

  if (status === "approved") {
    return (
      <div className="card mx-auto max-w-xl space-y-4 py-10 text-center">
        <p className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-green-100 text-3xl">✓</p>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Verification complete</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight">You&apos;re verified.</h1>
        </div>
        <p className="text-gray-600">Your video KYC is approved. Go online to start getting rides.</p>
        <Link href="/driver" className="btn-primary rounded-full px-6">
          Go to your dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Driver partner</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Video verification.</h1>
          <p className="mt-2 text-sm text-gray-600">A quick call helps keep rides safe for everyone.</p>
        </div>
        {status && <StatusBadge status={status} />}
      </div>

      {!started ? (
        <div className="grid gap-5 lg:grid-cols-[1fr_0.8fr]">
          <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-[#111311] p-6 text-white sm:p-8">
            <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full border border-white/10" />
            <div className="absolute -right-2 -top-8 h-48 w-48 rounded-full border border-white/10" />
            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-gray-200">
                <span className="h-2 w-2 rounded-full bg-green-400" />
                Secure partner verification
              </span>
              <h2 className="mt-8 max-w-sm text-3xl font-black leading-tight tracking-tight sm:text-4xl">
                Ready to get on the road?
              </h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-gray-300">
                Meet a RYDEX officer on a short video call to verify your identity and vehicle documents.
              </p>
            </div>
            <div className="relative mt-8 flex items-center justify-between gap-4">
              <span className="text-xs text-gray-400">Usually takes just a few minutes</span>
              <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-xl text-gray-950">↗</span>
            </div>
          </div>

          <div className="card flex flex-col justify-between gap-5">
            <div>
              <h2 className="text-lg font-bold tracking-tight">Before you join</h2>
              <ul className="mt-4 space-y-4 text-sm text-gray-600">
                <li className="flex gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gray-100 text-xs font-bold text-gray-900">01</span>
                  <span>Keep your driving licence and vehicle RC in hand.</span>
                </li>
                <li className="flex gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gray-100 text-xs font-bold text-gray-900">02</span>
                  <span>Sit in a bright, quiet place and allow camera and microphone access.</span>
                </li>
                <li className="flex gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gray-100 text-xs font-bold text-gray-900">03</span>
                  <span>A RYDEX officer will check your documents during the call.</span>
                </li>
              </ul>
            </div>
            <button
              className="btn-primary w-full rounded-full py-3"
              onClick={async () => {
                await api("/api/driver/kyc", { body: { action: "join" } }).catch((e) => alert(e.message));
                setStarted(true);
              }}
            >
              Join the KYC call <span className="ml-2">↗</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-amber-500" />
            </span>
            <div>
              <p className="text-sm font-semibold">Waiting for an officer</p>
              <p className="text-xs text-gray-500">Keep this page open. Your verification status updates automatically.</p>
            </div>
          </div>
          <KycCall onLeave={() => api("/api/driver/kyc", { body: { action: "leave" } }).finally(() => setStarted(false))} />
        </div>
      )}
    </div>
  );
}
