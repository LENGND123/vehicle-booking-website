"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import RideSupportChat from "@/components/RideSupportChat";

type User = { name: string; role: "user" | "driver" | "admin" } | null;

const LINKS = {
  user: [
    { href: "/book", label: "Book a ride" },
    { href: "/rides", label: "My rides" },
  ],
  driver: [
    { href: "/driver", label: "Dashboard" },
    { href: "/driver/kyc", label: "Video KYC" },
  ],
  admin: [{ href: "/admin", label: "Admin" }],
};

export default function Navbar() {
  const [user, setUser] = useState<User>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    api<{ user: User }>("/api/auth/me").then((d) => setUser(d.user)).catch(() => setUser(null));
  }, [pathname]);

  async function logout() {
    await api("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  }

  return (
    <>
      <header className="sticky top-0 z-[1100] bg-[#f7f7f5]/90 px-4 pt-3 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl bg-[#111311] px-4 py-3 text-white shadow-lg sm:px-6">
          <Link href="/" className="text-xl font-black tracking-[-0.06em]">
            RYDE<span className="text-green-400">X</span>
          </Link>
          <div className="flex flex-1 flex-wrap items-center gap-4 text-sm">
            <Link href="/tutorials" className={pathname === "/tutorials" ? "font-semibold text-white" : "text-gray-400 transition hover:text-white"}>Video guides</Link>
            {user &&
              LINKS[user.role].map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={pathname === l.href ? "font-semibold text-white" : "text-gray-400 transition hover:text-white"}
                >
                  {l.label}
                </Link>
              ))}
          </div>
          {user ? (
            <div className="flex items-center gap-3 text-sm">
              <span className="hidden text-gray-300 sm:inline">
                {user.name} <span className="text-gray-500">· {user.role === "user" ? "rider" : user.role}</span>
              </span>
              <button onClick={logout} className="rounded-xl border border-white/20 px-3 py-2 font-medium text-white transition hover:bg-white/10">
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm">
              <Link href="/login" className="rounded-xl px-3 py-2 font-medium text-gray-300 transition hover:bg-white/10 hover:text-white">
                Log in
              </Link>
              <Link href="/register" className="rounded-xl bg-white px-4 py-2 font-semibold text-gray-950 transition hover:bg-gray-200">
                Sign up
              </Link>
            </div>
          )}
        </nav>
      </header>
      {user?.role === "user" && <RideSupportChat />}
    </>
  );
}
