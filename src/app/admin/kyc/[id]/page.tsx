"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import KycCall from "@/components/KycCall";
import StatusBadge from "@/components/StatusBadge";
import { VEHICLES, type VehicleType } from "@/lib/fare";
import { api } from "@/lib/client";

type Driver = {
  _id: string;
  user: { name: string; email: string; phone: string };
  vehicleType: VehicleType;
  vehicleModel: string;
  vehicleNumber: string;
  licenseNumber: string;
  kycStatus: string;
  kycNote: string;
};

const CHECKS = [
  "Face matches the driving licence photo",
  "Licence number matches the one entered",
  "Vehicle RC shows the same vehicle number",
  "Licence is valid (not expired)",
];

export default function AdminKycPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [d, setD] = useState<Driver | null>(null);
  const [inCall, setInCall] = useState(false);
  const [checked, setChecked] = useState<boolean[]>(CHECKS.map(() => false));
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api(`/api/admin/drivers/${id}`).then((r) => setD(r.driver));
  }, [id]);

  async function decide(kycStatus: "approved" | "rejected") {
    if (kycStatus === "rejected" && !note.trim()) return alert("Write a reason so the driver knows what to fix.");
    setBusy(true);
    try {
      await api(`/api/admin/drivers/${id}`, { method: "PATCH", body: { kycStatus, note } });
      router.push("/admin");
    } catch (e) {
      alert((e as Error).message);
      setBusy(false);
    }
  }

  if (!d) return <p className="text-gray-500">Loading…</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/admin" className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-500 transition hover:text-gray-950">
            ← Admin dashboard
          </Link>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Driver verification.</h1>
          <p className="mt-2 text-sm text-gray-600">Review identity and vehicle documents before making a decision.</p>
        </div>
        <StatusBadge status={d.kycStatus} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold">Live verification call</p>
              <p className="mt-1 text-xs text-gray-500">Confirm the driver&apos;s identity and documents on camera.</p>
            </div>
            {inCall && <span className="inline-flex items-center gap-2 text-xs font-semibold text-gray-600"><span className="h-2 w-2 animate-pulse rounded-full bg-green-500" /> In call</span>}
          </div>
          {inCall ? (
            <KycCall driverId={id} onLeave={() => setInCall(false)} />
          ) : (
            <div className="flex h-[420px] flex-col items-center justify-center gap-4 rounded-[1.75rem] border border-gray-200 bg-[#111311] px-6 text-center text-white sm:h-[560px]">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-white/10 text-3xl">⌕</span>
              <div>
                <h2 className="text-xl font-bold">Start the verification call</h2>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-300">
                  Join {d.user.name} in their secure KYC room to check their identity and vehicle documents.
                </p>
              </div>
              <button className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-gray-950 transition hover:bg-gray-200" onClick={() => setInCall(true)}>
                Join video call <span className="ml-2">↗</span>
              </button>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="card space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-500">Applicant</p>
                <h2 className="mt-1 text-lg font-bold">{d.user.name}</h2>
              </div>
              <span className="grid h-11 w-11 place-items-center rounded-full bg-gray-100 text-sm font-bold text-gray-700">
                {d.user.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}
              </span>
            </div>
            <p className="text-sm text-gray-600">
              {d.user.email}
              <br />
              {d.user.phone}
            </p>
            <dl className="grid grid-cols-[90px_1fr] gap-y-2 border-t border-gray-100 pt-3 text-sm">
              <dt className="text-gray-500">Vehicle</dt>
              <dd className="font-medium">{VEHICLES[d.vehicleType].icon} {d.vehicleModel}</dd>
              <dt className="text-gray-500">Number</dt>
              <dd className="break-all font-mono text-xs">{d.vehicleNumber}</dd>
              <dt className="text-gray-500">Licence</dt>
              <dd className="break-all font-mono text-xs">{d.licenseNumber}</dd>
            </dl>
          </div>

          <div className="card space-y-4">
            <div>
              <p className="font-bold">Verification checklist</p>
              <p className="mt-1 text-xs text-gray-500">Confirm every item before approving this driver.</p>
            </div>
            {CHECKS.map((c, i) => (
              <label key={c} className="flex cursor-pointer items-start gap-3 text-sm leading-5 text-gray-700">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 accent-gray-950"
                  checked={checked[i]}
                  onChange={() => setChecked(checked.map((v, j) => (j === i ? !v : v)))}
                />
                {c}
              </label>
            ))}
            <label className="block space-y-1.5 text-sm font-medium text-gray-700">
              Review note
              <textarea className="input" rows={2} placeholder="Required if rejecting" value={note} onChange={(e) => setNote(e.target.value)} />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button className="btn-danger rounded-full" disabled={busy} onClick={() => decide("rejected")}>
                Reject
              </button>
              <button className="btn-primary rounded-full" disabled={busy || !checked.every(Boolean)} onClick={() => decide("approved")}>
                Approve
              </button>
            </div>
            {!checked.every(Boolean) && <p className="text-xs text-gray-500">Tick every check to approve.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
