"use client";

import Link from "next/link";
import { use, useState } from "react";
import MapView from "@/components/MapView";
import PayRideButton from "@/components/PayRideButton";
import StatusBadge from "@/components/StatusBadge";
import { VEHICLES, haversineKm, type VehicleType } from "@/lib/fare";
import { api, rupees, usePoll } from "@/lib/client";

type Booking = {
  _id: string;
  status: string;
  vehicleType: VehicleType;
  pickup: { address: string; lat: number; lng: number };
  drop: { address: string; lat: number; lng: number };
  route: number[][];
  fare: number;
  distanceKm: number;
  durationMin: number;
  otp?: string;
  rating: number | null;
  paymentStatus: "unpaid" | "pending" | "paid";
  driverInfo: {
    name: string;
    phone: string;
    vehicleModel: string;
    vehicleNumber: string;
    location: { lat: number | null; lng: number | null; updatedAt: string | null };
  } | null;
};

const LIVE = ["requested", "accepted", "arrived", "ongoing"];

export default function TrackRidePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [b, setB] = useState<Booking | null>(null);
  const [error, setError] = useState("");

  // Poll every 3s while the ride is live — this is what moves the driver on the map.
  usePoll(
    async () => {
      if (b && !LIVE.includes(b.status)) return;
      try {
        const d = await api(`/api/bookings/${id}`);
        setB(d.booking);
      } catch (e) {
        setError((e as Error).message);
      }
    },
    3000,
    [id, b?.status]
  );

  async function act(body: object) {
    try {
      const d = await api(`/api/bookings/${id}`, { method: "PATCH", body });
      setB(d.booking);
    } catch (e) {
      alert((e as Error).message);
    }
  }

  if (error && !b) return <p className="text-red-600">{error}</p>;
  if (!b) return <p className="text-gray-500">Loading ride…</p>;

  const loc = b.driverInfo?.location;
  const driverPos = loc?.lat != null && loc?.lng != null ? { lat: loc.lat, lng: loc.lng } : null;
  const showDriver = driverPos && ["accepted", "arrived", "ongoing"].includes(b.status);
  const target = b.status === "ongoing" ? b.drop : b.pickup;
  const etaMin = showDriver ? Math.max(1, Math.round((haversineKm(driverPos!, target) * 1.3 * 60) / 25)) : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Your ride</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Trip tracking.</h1>
          <p className="mt-2 text-sm text-gray-600">Follow your driver and check your trip details here.</p>
        </div>
        <Link href="/rides" className="btn-secondary rounded-full px-4">
          All rides <span className="ml-2">↗</span>
        </Link>
      </div>
      <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
      <div className="space-y-4">
        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-gray-100 text-2xl">{VEHICLES[b.vehicleType].icon}</span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-gray-500">{VEHICLES[b.vehicleType].label}</p>
                <h2 className="font-bold tracking-tight">Ride details</h2>
              </div>
            </div>
            <StatusBadge status={b.status} />
          </div>

          {b.status === "requested" && (
            <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
              <span className="relative flex h-3 w-3 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-amber-500" />
              </span>
              Finding a nearby {VEHICLES[b.vehicleType].label.toLowerCase()} driver…
            </div>
          )}

          {etaMin != null && (
            <p className="rounded-xl bg-gray-100 px-3 py-2.5 text-sm font-semibold text-gray-900">
              {b.status === "ongoing" ? `About ${etaMin} min to your drop` : b.status === "arrived" ? "Your driver is at the pickup" : `Driver arriving in ~${etaMin} min`}
            </p>
          )}

          {b.otp && ["requested", "accepted", "arrived"].includes(b.status) && (
            <div className="rounded-2xl bg-gray-950 p-4 text-center text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-400">Your ride start code</p>
              <p className="mt-1 font-mono text-4xl font-bold tracking-[0.4em]">{b.otp}</p>
              <p className="mt-1 text-xs text-gray-400">Share this code with your driver when they arrive.</p>
            </div>
          )}

          <div className="relative space-y-3 before:absolute before:left-[7px] before:top-3 before:h-[calc(100%-1.5rem)] before:border-l before:border-dashed before:border-gray-300">
            <p className="relative flex gap-3 text-sm leading-5">
              <span className="mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-4 border-gray-950 bg-white" />
              {b.pickup.address}
            </p>
            <p className="relative flex gap-3 text-sm leading-5">
              <span className="mt-1 h-3.5 w-3.5 shrink-0 rounded-[4px] bg-gray-950 ring-2 ring-white" />
              {b.drop.address}
            </p>
          </div>
          <div className="flex justify-between border-t border-gray-100 pt-3 text-sm">
            <span className="text-gray-600">
              {b.distanceKm} km · {b.durationMin} min
            </span>
            <span className="text-lg font-bold">{rupees(b.fare)}</span>
          </div>
        </div>

        {b.driverInfo && (
          <div className="card space-y-3">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-gray-100 text-xl">👤</span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-500">Your driver</p>
                <p className="mt-0.5 truncate text-lg font-bold">{b.driverInfo.name}</p>
              </div>
              <span className="text-xs font-semibold text-green-700">✓ Verified</span>
            </div>
            <div className="rounded-xl bg-gray-50 p-3">
              <p className="font-medium">{b.driverInfo.vehicleModel}</p>
              <p className="mt-0.5 font-mono text-sm text-gray-600">{b.driverInfo.vehicleNumber}</p>
              <p className="mt-2 text-xs text-gray-500">Video KYC verified partner</p>
            </div>
            {b.driverInfo.phone && LIVE.includes(b.status) && (
              <a href={`tel:${b.driverInfo.phone}`} className="btn-secondary w-full rounded-full">
                📞 Call {b.driverInfo.phone}
              </a>
            )}
          </div>
        )}

        {["requested", "accepted", "arrived"].includes(b.status) && (
          <button className="btn-danger w-full rounded-full" onClick={() => confirm("Cancel this ride?") && act({ action: "cancel" })}>
            Cancel ride
          </button>
        )}

        {b.status === "completed" && (
          <>
            <div className="card space-y-1 text-center">
              <p className="text-2xl">✓</p>
              <p className="font-bold">You have arrived.</p>
              <p className="mt-1 text-sm text-gray-600">Thanks for riding with RYDEX.</p>
              <p className="mt-3 text-sm">{b.rating ? "Thanks for rating!" : "Rate your driver"}</p>
              <div className="mt-1 text-3xl">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} aria-label={`Rate ${n} out of 5`} disabled={!!b.rating} onClick={() => act({ action: "rate", rating: n })} className="px-0.5 text-amber-500 transition hover:scale-110 disabled:cursor-default">
                    {n <= (b.rating ?? 0) ? "★" : "☆"}
                  </button>
                ))}
              </div>
            </div>
            <PayRideButton
              bookingId={b._id}
              fare={b.fare}
              status={b.paymentStatus}
              onStatusChange={(paymentStatus) => setB({ ...b, paymentStatus })}
            />
            {b.paymentStatus !== "paid" && (
              <p className="text-center text-xs text-gray-500">Prefer cash? You can settle the fare directly with your driver.</p>
            )}
          </>
        )}

        {!LIVE.includes(b.status) && (
          <Link href="/book" className="btn-primary w-full rounded-full">
            Book another ride
          </Link>
        )}
      </div>

      <div className="relative min-h-[480px] overflow-hidden rounded-[1.75rem] border border-gray-200 bg-[#eeefec] shadow-sm lg:min-h-[680px]">
        <MapView
          pickup={b.pickup}
          drop={b.drop}
          route={b.route}
          driver={showDriver ? driverPos : null}
          driverIcon={VEHICLES[b.vehicleType].icon}
          className="h-[60vh] min-h-[480px] w-full lg:h-[680px]"
        />
        <div className="pointer-events-none absolute left-4 right-4 top-4 flex items-start justify-between gap-3 sm:left-5 sm:right-5 sm:top-5">
          <div className="rounded-2xl bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500">Live trip map</p>
            <p className="mt-1 text-sm font-semibold text-gray-900">
              {b.status === "ongoing" ? "On the way to your destination" : "Pickup to destination"}
            </p>
          </div>
          {etaMin != null && (
            <span className="rounded-full bg-gray-950 px-3 py-2 text-xs font-semibold text-white shadow-lg">
              ~{etaMin} min
            </span>
          )}
        </div>
        <div className="pointer-events-none absolute bottom-4 left-4 rounded-xl bg-white/95 px-3 py-2 text-xs text-gray-600 shadow-md backdrop-blur sm:bottom-5 sm:left-5">
          Driver location updates live
        </div>
      </div>
      </div>
    </div>
  );
}
