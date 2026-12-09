"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import MapView from "@/components/MapView";
import PlaceSearch from "@/components/PlaceSearch";
import { VEHICLES, VEHICLE_TYPES, type VehicleType } from "@/lib/fare";
import { api, rupees, type Place } from "@/lib/client";

type Quote = { distanceKm: number; durationMin: number; route: number[][]; fares: Record<VehicleType, number> };

export default function BookPage() {
  const router = useRouter();
  const [pickup, setPickup] = useState<Place | null>(null);
  const [drop, setDrop] = useState<Place | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [vehicle, setVehicle] = useState<VehicleType>("car");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/api/bookings").then(({ bookings }) => {
      const active = bookings.find((b: { status: string }) => ["requested", "accepted", "arrived", "ongoing"].includes(b.status));
      setActiveId(active?._id ?? null);
    });
  }, []);

  useEffect(() => {
    setQuote(null);
    if (!pickup || !drop) return;
    api<Quote>("/api/quote", { body: { pickup, drop } })
      .then(setQuote)
      .catch((e) => setError(e.message));
  }, [pickup, drop]);

  // Clicking the map fills pickup first, then drop.
  async function onMapClick(p: { lat: number; lng: number }) {
    const { address } = await api(`/api/geocode?lat=${p.lat}&lng=${p.lng}`).catch(() => ({ address: `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}` }));
    const place = { address, ...p };
    if (!pickup) setPickup(place);
    else setDrop(place);
  }

  async function book() {
    setBusy(true);
    setError("");
    try {
      const { booking } = await api("/api/bookings", { body: { pickup, drop, vehicleType: vehicle } });
      router.push(`/rides/${booking._id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Book a ride</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Where are you headed?</h1>
          <p className="mt-2 text-sm text-gray-600">Choose your pickup and destination to see available rides.</p>
        </div>
        <Link href="/rides" className="btn-secondary rounded-full px-4">
          Your rides <span className="ml-2">↗</span>
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
      <div className="space-y-4">
        {activeId && (
          <Link href={`/rides/${activeId}`} className="block rounded-2xl bg-gray-950 p-4 text-white shadow-lg transition hover:bg-gray-800">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold">You have an active ride</p>
                <p className="mt-1 text-sm text-gray-300">Open live trip tracking</p>
              </div>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-lg">↗</span>
            </div>
          </Link>
        )}

        <div className="card space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight">Your route</h2>
            {(pickup || drop) && (
              <button
                className="text-xs font-semibold text-gray-500 underline decoration-gray-300 underline-offset-4 transition hover:text-gray-950"
                onClick={() => {
                  setPickup(null);
                  setDrop(null);
                }}
              >
                Clear
              </button>
            )}
          </div>
          <div className="relative space-y-4 before:absolute before:left-[9px] before:top-5 before:h-[calc(100%-2.5rem)] before:border-l before:border-dashed before:border-gray-300">
            <div className="relative flex gap-3">
              <span className="mt-2.5 h-[19px] w-[19px] shrink-0 rounded-full border-[5px] border-gray-950 bg-white" />
              <div className="min-w-0 flex-1">
                <PlaceSearch label="Pickup location" value={pickup} onChange={setPickup} allowMyLocation />
              </div>
            </div>
            <div className="relative flex gap-3">
              <span className="mt-2.5 h-[19px] w-[19px] shrink-0 rounded-[5px] bg-gray-950 ring-4 ring-white" />
              <div className="min-w-0 flex-1">
                <PlaceSearch label="Drop-off location" value={drop} onChange={setDrop} />
              </div>
            </div>
          </div>
          <p className="rounded-xl bg-gray-50 px-3 py-2.5 text-xs leading-5 text-gray-500">
            Search an address, use your current location, or click anywhere on the map to set your route.
          </p>
        </div>

        {pickup && drop && (
          <div className="card space-y-4">
            {!quote ? (
              <div className="flex items-center gap-3 py-2">
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-gray-950" />
                <div>
                  <p className="text-sm font-semibold">Finding your route</p>
                  <p className="text-xs text-gray-500">Checking distance and available fares…</p>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div>
                    <h2 className="font-bold tracking-tight">Choose your ride</h2>
                    <p className="mt-1 text-xs text-gray-500">Upfront fare · No surprises</p>
                  </div>
                  <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700">
                    {quote.distanceKm} km · {quote.durationMin} min
                  </span>
                </div>
                <div className="space-y-2">
                  {VEHICLE_TYPES.map((t) => (
                    <button
                      key={t}
                      onClick={() => setVehicle(t)}
                      aria-pressed={vehicle === t}
                      className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left ${
                        vehicle === t ? "border-gray-950 bg-gray-50 ring-1 ring-gray-950" : "border-gray-200 transition hover:border-gray-400 hover:bg-gray-50"
                      }`}
                    >
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-2xl shadow-sm">{VEHICLES[t].icon}</span>
                      <span className="flex-1">
                        <span className="block font-semibold">{VEHICLES[t].label}</span>
                        <span className="text-xs text-gray-500">{VEHICLES[t].seats} {VEHICLES[t].seats === 1 ? "seat" : "seats"}</span>
                      </span>
                      <span className="text-right">
                        <span className="block font-bold">{rupees(quote.fares[t])}</span>
                        <span className="text-[11px] text-gray-500">estimated</span>
                      </span>
                    </button>
                  ))}
                </div>
                {error && <p className="text-sm text-red-600">{error}</p>}
                <button className="btn-primary w-full rounded-full py-3.5" disabled={busy || !!activeId} onClick={book}>
                  {busy ? "Confirming your ride…" : `Continue · ${rupees(quote.fares[vehicle])}`}
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <div className="relative min-h-[480px] overflow-hidden rounded-[1.75rem] border border-gray-200 bg-[#eeefec] shadow-sm lg:min-h-[680px]">
        <MapView
          pickup={pickup}
          drop={drop}
          route={quote?.route}
          onMapClick={onMapClick}
          className="h-[60vh] min-h-[480px] w-full lg:h-[680px]"
        />
        <div className="pointer-events-none absolute left-4 top-4 right-4 flex items-start justify-between gap-3 sm:left-5 sm:top-5 sm:right-5">
          <div className="rounded-2xl bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500">Trip map</p>
            <p className="mt-1 text-sm font-semibold text-gray-900">
              {pickup && drop ? "Your route is ready" : pickup ? "Choose your destination" : "Set your pickup"}
            </p>
          </div>
          <span className="rounded-full bg-gray-950 px-3 py-2 text-xs font-semibold text-white shadow-lg">
            OpenStreetMap
          </span>
        </div>
        <div className="pointer-events-none absolute bottom-4 left-4 rounded-xl bg-white/95 px-3 py-2 text-xs text-gray-600 shadow-md backdrop-blur sm:bottom-5 sm:left-5">
          Click the map to set pickup, then drop-off
        </div>
      </div>
      </div>
    </div>
  );
}
