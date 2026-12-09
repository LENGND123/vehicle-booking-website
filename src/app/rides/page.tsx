"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import StatusBadge from "@/components/StatusBadge";
import { VEHICLES, type VehicleType } from "@/lib/fare";
import { api, rupees } from "@/lib/client";

type Row = {
  _id: string;
  status: string;
  vehicleType: VehicleType;
  pickup: { address: string };
  drop: { address: string };
  fare: number;
  distanceKm: number;
  createdAt: string;
};

export default function RidesPage() {
  const [rows, setRows] = useState<Row[] | null>(null);

  useEffect(() => {
    api("/api/bookings").then((d) => setRows(d.bookings));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Your account</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Your rides.</h1>
          <p className="mt-2 text-sm text-gray-600">View past trips and follow rides that are still in progress.</p>
        </div>
        <Link href="/book" className="btn-primary rounded-full px-5">
          Book a ride <span className="ml-2">↗</span>
        </Link>
      </div>
      {!rows ? (
        <div className="card flex items-center gap-3">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-gray-950" />
          <p className="text-sm text-gray-500">Loading your rides…</p>
        </div>
      ) : rows.length === 0 ? (
        <div className="card flex min-h-64 flex-col items-center justify-center text-center">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-gray-100 text-3xl">🚘</span>
          <h2 className="mt-4 text-lg font-bold">Your next ride starts here.</h2>
          <p className="mt-1 max-w-sm text-sm text-gray-500">You haven&apos;t booked a ride yet. Choose a pickup and destination to get started.</p>
          <Link href="/book" className="btn-primary mt-5 rounded-full px-5">
            Book your first ride
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <Link
              key={r._id}
              href={`/rides/${r._id}`}
              className="group flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-[0_8px_30px_rgba(17,19,17,0.04)] transition hover:border-gray-400 hover:shadow-md sm:p-5"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gray-100 text-2xl">{VEHICLES[r.vehicleType].icon}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-gray-950">{r.pickup.address}</p>
                <p className="mt-1 truncate text-sm text-gray-500">→ {r.drop.address}</p>
                <p className="mt-2 text-xs text-gray-400">
                  {new Date(r.createdAt).toLocaleString()} <span className="mx-1">·</span> {r.distanceKm} km
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <p className="font-bold">{rupees(r.fare)}</p>
                <StatusBadge status={r.status} />
              </div>
              <span className="hidden text-lg text-gray-400 transition group-hover:translate-x-1 group-hover:text-gray-950 sm:block">→</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
