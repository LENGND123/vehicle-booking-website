import Link from "next/link";
import { VEHICLES } from "@/lib/fare";

const FEATURES = [
  { number: "01", title: "Choose your ride", text: "Pick the vehicle that fits your trip and see your fare upfront." },
  { number: "02", title: "Track in real time", text: "Follow your driver on the road map, from pickup to drop-off." },
  { number: "03", title: "Ride with confidence", text: "Verified driver partners and an OTP-secured trip start." },
];

export default function Home() {
  return (
    <div className="space-y-16 py-8 sm:py-12">
      <section className="grid items-center gap-10 lg:grid-cols-2 lg:gap-10">
        <div className="max-w-xl">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-gray-700">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            A better way to get there
          </p>
          <h1 className="text-5xl font-black leading-[0.98] tracking-[-0.06em] sm:text-6xl">
            Your next ride,
            <br />
            <span className="text-gray-400">made simple.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-gray-600 sm:text-lg">
            Book a bike, auto, car or SUV with clear upfront fares, verified driver partners, and live road tracking.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/register" className="btn-primary rounded-full px-6 py-3.5 text-sm">
              Book your ride <span className="ml-2 text-lg leading-none">↗</span>
            </Link>
            <Link href="/register?role=driver" className="btn-secondary rounded-full px-6 py-3.5 text-sm">
              Become a driver
            </Link>
          </div>
          <div className="mt-8 flex items-center gap-3 text-sm text-gray-500">
            <div className="flex -space-x-2" aria-hidden="true">
              <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#f7f7f5] bg-gray-200 text-xs">R</span>
              <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#f7f7f5] bg-gray-300 text-xs">D</span>
              <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#f7f7f5] bg-gray-400 text-xs text-white">+</span>
            </div>
            <span>For every city trip, big or small</span>
          </div>
        </div>

        <div className="relative min-h-[420px] overflow-hidden rounded-[2rem] border border-gray-200 bg-[#eeefec] p-4 sm:min-h-[500px] sm:p-6">
          <div className="absolute inset-0 opacity-70" aria-hidden="true">
            <svg viewBox="0 0 760 520" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
              <rect width="760" height="520" fill="#eeefec" />
              <g fill="none" stroke="#fff" strokeWidth="24">
                <path d="M-30 90 170 142 300 92 485 145 790 74" />
                <path d="M-20 305 165 260 290 327 495 273 790 350" />
                <path d="M110-30 165 135 120 275 195 550" />
                <path d="M355-30 315 115 380 265 340 550" />
                <path d="M600-20 530 135 600 285 560 550" />
              </g>
              <g fill="none" stroke="#d8dbd7" strokeWidth="2">
                <path d="M-30 90 170 142 300 92 485 145 790 74" />
                <path d="M-20 305 165 260 290 327 495 273 790 350" />
                <path d="M110-30 165 135 120 275 195 550" />
                <path d="M355-30 315 115 380 265 340 550" />
                <path d="M600-20 530 135 600 285 560 550" />
              </g>
              <path d="M174 320 226 300 275 320 324 247 384 228 450 175 523 190 575 127" fill="none" stroke="#171a17" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="174" cy="320" r="13" fill="#171a17" stroke="white" strokeWidth="6" />
              <circle cx="575" cy="127" r="13" fill="#171a17" stroke="white" strokeWidth="6" />
            </svg>
          </div>

          <div className="relative flex items-center justify-between">
            <span className="rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-gray-800 shadow-sm">
              ROAD MAP
            </span>
            <span className="flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-gray-700 shadow-sm">
              <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
              Live tracking
            </span>
          </div>

          <div className="absolute left-[13%] top-[54%] rounded-lg bg-white px-3 py-2 text-xs font-semibold shadow-md">
            PICKUP
          </div>
          <div className="absolute right-[14%] top-[23%] rounded-lg bg-gray-950 px-3 py-2 text-xs font-semibold text-white shadow-md">
            DROP-OFF
          </div>

          <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-white p-4 shadow-xl sm:inset-x-6 sm:bottom-6 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-500">Your ride, in view</p>
                <p className="mt-1 text-lg font-bold tracking-tight">From pickup to destination</p>
              </div>
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gray-100 text-2xl">🚘</span>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-sm">
              <span className="text-gray-500">Clear fares · Verified drivers</span>
              <Link href="/register" className="font-semibold text-gray-950 underline decoration-gray-300 underline-offset-4">
                Get started
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="flex flex-wrap items-center justify-between gap-5 rounded-[2rem] border border-green-200 bg-green-50 p-6 sm:p-8">
        <div className="max-w-xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-green-700">Watch the build</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight">Four videos, one complete walkthrough.</h2>
          <p className="mt-2 text-sm leading-6 text-gray-600">Follow the booking website tutorial series, from the first screen to map tracking and deployment.</p>
        </div>
        <Link href="/tutorials" className="btn-primary rounded-full px-6 py-3">Watch all four videos ↗</Link>
      </section>

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">The RYDEX difference</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Every trip, a little easier.</h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-gray-500">
            A simple booking experience, with the details that make a ride feel right.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {FEATURES.map((feature) => (
            <div key={feature.number} className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
              <span className="text-xs font-bold tracking-[0.14em] text-gray-400">{feature.number}</span>
              <h3 className="mt-8 text-lg font-bold tracking-tight">{feature.title}</h3>
              <p className="mt-2 text-sm leading-6 text-gray-600">{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[2rem] bg-[#111311] p-6 text-white sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-400">Choose your vehicle</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight">One ride for every plan.</h2>
          </div>
          <Link href="/register" className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-gray-950 transition hover:bg-gray-200">
            See fares <span className="ml-1">↗</span>
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Object.values(VEHICLES).map((vehicle) => (
            <div key={vehicle.label} className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 transition hover:bg-white/[0.1]">
              <div className="flex items-center justify-between">
                <span className="text-3xl">{vehicle.icon}</span>
                <span className="text-xs text-gray-400">{vehicle.seats} seats</span>
              </div>
              <div className="mt-4 font-semibold">{vehicle.label}</div>
              <div className="mt-1 text-xs text-gray-400">From ₹{vehicle.perKm}/km</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
