"use client";

import Link from "next/link";
import { useState } from "react";
import StatusBadge from "@/components/StatusBadge";
import { VEHICLES, type VehicleType } from "@/lib/fare";
import { api, rupees, usePoll } from "@/lib/client";

type Stats = Record<"riders" | "drivers" | "onlineDrivers" | "kycWaiting" | "activeRides" | "completed" | "revenue", number>;
type DriverRow = {
  _id: string;
  user: { name: string; email: string; phone: string } | null;
  vehicleType: VehicleType;
  vehicleModel: string;
  vehicleNumber: string;
  licenseNumber: string;
  kycStatus: string;
  kycWaitingSince: string | null;
  isOnline: boolean;
};
type RideRow = {
  _id: string;
  status: string;
  vehicleType: VehicleType;
  fare: number;
  distanceKm: number;
  createdAt: string;
  user: { name: string } | null;
  driver: { vehicleNumber: string; user: { name: string } | null } | null;
  pickup: { address: string };
  drop: { address: string };
};

export default function AdminPage() {
  const [tab, setTab] = useState<"drivers" | "rides">("drivers");
  const [stats, setStats] = useState<Stats | null>(null);
  const [drivers, setDrivers] = useState<DriverRow[]>([]);
  const [rides, setRides] = useState<RideRow[]>([]);

  usePoll(async () => {
    const [s, d, r] = await Promise.all([api("/api/admin/stats"), api("/api/admin/drivers"), api("/api/admin/bookings")]);
    setStats(s);
    setDrivers(d.drivers);
    setRides(r.bookings);
  }, 5000);

  const waiting = drivers.filter((d) => d.kycStatus === "pending" && d.kycWaitingSince);

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">RYDEX operations</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Admin dashboard.</h1>
          <p className="mt-2 text-sm text-gray-600">Monitor driver verification, trips, and platform activity.</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700">
          <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
          Live overview
        </span>
      </div>

      {stats && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            ["Riders", stats.riders],
            ["Drivers", `${stats.drivers} (${stats.onlineDrivers} online)`],
            ["Active rides", stats.activeRides],
            ["Revenue", rupees(stats.revenue)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-[0_8px_30px_rgba(17,19,17,0.04)] sm:p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-500">{label}</p>
              <p className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">{value}</p>
            </div>
          ))}
        </div>
      )}

      {waiting.length > 0 && (
        <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-bold text-amber-950">Drivers waiting for verification</p>
              <p className="mt-1 text-xs text-amber-800">Join a video call to review their documents.</p>
            </div>
            <span className="rounded-full bg-amber-200 px-2.5 py-1 text-xs font-bold text-amber-950">{waiting.length} waiting</span>
          </div>
          {waiting.map((d) => (
            <div key={d._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3">
              <div>
                <p className="font-semibold">{d.user?.name}</p>
                <p className="mt-0.5 text-xs text-gray-500">
                  {VEHICLES[d.vehicleType].label} · <span className="font-mono">{d.vehicleNumber}</span>
                </p>
              </div>
              <Link href={`/admin/kyc/${d._id}`} className="btn-primary rounded-full px-4">
                Join video call <span className="ml-2">↗</span>
              </Link>
            </div>
          ))}
        </div>
      )}

      <div className="inline-flex gap-1 rounded-xl bg-gray-100 p-1">
        {(["drivers", "rides"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize transition ${tab === t ? "bg-white text-gray-950 shadow-sm" : "text-gray-500 hover:text-gray-900"}`}
          >
            {t} <span className="ml-1 text-xs text-gray-400">{t === "drivers" ? drivers.length : rides.length}</span>
          </button>
        ))}
      </div>

      {tab === "drivers" ? (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-[0_8px_30px_rgba(17,19,17,0.04)]">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-[11px] font-semibold uppercase tracking-[0.1em] text-gray-500">
              <tr>
                <th className="p-3">Driver</th>
                <th className="p-3">Vehicle</th>
                <th className="p-3">Licence</th>
                <th className="p-3">KYC</th>
                <th className="p-3">Online</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {drivers.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-gray-500">
                    No driver partners yet.
                  </td>
                </tr>
              )}
              {drivers.map((d) => (
                <tr key={d._id} className="border-t border-gray-100 transition hover:bg-gray-50/70">
                  <td className="p-3">
                    <p className="font-medium">{d.user?.name}</p>
                    <p className="text-xs text-gray-500">{d.user?.email}</p>
                  </td>
                  <td className="p-3">
                    {VEHICLES[d.vehicleType].icon} {d.vehicleModel}
                    <p className="font-mono text-xs">{d.vehicleNumber}</p>
                  </td>
                  <td className="p-3 font-mono text-xs">{d.licenseNumber}</td>
                  <td className="p-3">
                    <StatusBadge status={d.kycStatus} />
                  </td>
                  <td className="p-3">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-gray-700">
                      <span className={`h-2 w-2 rounded-full ${d.isOnline ? "bg-green-500" : "bg-gray-300"}`} />
                      {d.isOnline ? "Online" : "Offline"}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <Link href={`/admin/kyc/${d._id}`} className="btn-secondary rounded-full">
                      Review
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-[0_8px_30px_rgba(17,19,17,0.04)]">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-[11px] font-semibold uppercase tracking-[0.1em] text-gray-500">
              <tr>
                <th className="p-3">When</th>
                <th className="p-3">Rider</th>
                <th className="p-3">Driver</th>
                <th className="p-3">Trip</th>
                <th className="p-3">Fare</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {rides.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-gray-500">
                    No rides to show yet.
                  </td>
                </tr>
              )}
              {rides.map((r) => (
                <tr key={r._id} className="border-t border-gray-100 align-top transition hover:bg-gray-50/70">
                  <td className="p-3 text-xs text-gray-500">{new Date(r.createdAt).toLocaleString()}</td>
                  <td className="p-3">{r.user?.name}</td>
                  <td className="p-3">
                    {r.driver ? (
                      <>
                        {r.driver.user?.name}
                        <p className="font-mono text-xs">{r.driver.vehicleNumber}</p>
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="max-w-xs p-3">
                    <p className="truncate">{r.pickup.address}</p>
                    <p className="truncate text-gray-500">→ {r.drop.address}</p>
                    <p className="text-xs text-gray-400">
                      {VEHICLES[r.vehicleType].label} · {r.distanceKm} km
                    </p>
                  </td>
                  <td className="p-3 font-semibold">{rupees(r.fare)}</td>
                  <td className="p-3">
                    <StatusBadge status={r.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
