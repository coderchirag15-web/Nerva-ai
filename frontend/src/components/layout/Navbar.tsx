"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, Sparkles } from "lucide-react";
import { NAV_ITEMS } from "@/config/marketing";

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-4 z-40 mx-auto max-w-6xl px-4">
      <nav
        aria-label="Primary navigation"
        className="flex items-center justify-between rounded-full border border-emerald-900/10 bg-white/90 px-5 py-3 shadow-sm backdrop-blur-md"
      >
        <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-950 text-emerald-200">
            <Sparkles className="h-4 w-4" />
          </span>
          <span>Nerva AI</span>
        </Link>

        <div className="hidden items-center gap-5 lg:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-600 transition hover:text-emerald-950"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/login"
            className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-emerald-50"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="rounded-full bg-emerald-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800"
          >
            Try for Free
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="rounded-full p-2 text-slate-700 hover:bg-emerald-50 md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="mt-2 rounded-3xl border border-emerald-900/10 bg-white p-4 shadow-lg md:hidden">
          <div className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2 border-t border-slate-100 pt-3">
              <Link
                href="/login"
                className="flex-1 rounded-full border border-slate-200 py-2 text-center text-sm font-medium"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="flex-1 rounded-full bg-emerald-950 py-2 text-center text-sm font-medium text-white"
              >
                Try for Free
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}