"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  PlusCircle,
  PhoneCall,
  MessageSquareSparkles,
  FileText,
  AudioLines,
  StickyNote,
  Briefcase,
  Mic,
  Settings,
  CreditCard,
  LogOut,
} from "lucide-react";

const SIDEBAR_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Create Session", href: "/sessions?new=1", icon: PlusCircle },
  { label: "Call Sessions", href: "/sessions", icon: PhoneCall },
  { label: "AI Answers", href: "/interview", icon: MessageSquareSparkles },
  { label: "Documents", href: "/documents", icon: FileText },
  { label: "Transcripts", href: "/transcripts", icon: AudioLines },
  { label: "AI Notes", href: "/notes", icon: StickyNote },
  { label: "Jobs & Resume", href: "/resume", icon: Briefcase },
  { label: "Mock Interview", href: "/mock-interview", icon: Mic },
  { label: "Settings", href: "/settings", icon: Settings },
  { label: "Subscription", href: "/billing", icon: CreditCard },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scope: "local" }),
    });
    router.push("/login");
    router.refresh();
  };

  return (
    <aside className="flex w-full flex-col justify-between rounded-3xl border border-emerald-900/10 bg-white p-4 shadow-sm lg:w-64 lg:shrink-0">
      <div>
        <div className="mb-4 px-2">
          <Link href="/dashboard" className="text-lg font-bold text-emerald-950">
            Nerva AI
          </Link>
          <p className="text-xs text-slate-500">Interview Workspace</p>
        </div>

        <nav className="space-y-1">
          {SIDEBAR_ITEMS.map(({ label, href, icon: Icon }) => {
            const active = pathname === href.split("?")[0];
            return (
              <Link
                key={label}
                href={href}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-emerald-950 text-white"
                    : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-950"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-6 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
      >
        <LogOut className="h-4 w-4" />
        <span>Sign Out</span>
      </button>
    </aside>
  );
}