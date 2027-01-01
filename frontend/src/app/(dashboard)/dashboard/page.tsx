import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const uid = user!.id;

  const [profileRes, sessionsRes, docsRes, transcriptsRes, usageRes, subRes] = await Promise.all([
    supabase.from("profiles").select("full_name, credit_balance, role").eq("id", uid).single(),
    supabase.from("sessions").select("*").eq("user_id", uid).order("created_at", { ascending: false }).limit(5),
    supabase.from("documents").select("id, file_name, created_at").eq("user_id", uid).order("created_at", { ascending: false }).limit(4),
    supabase.from("transcripts").select("id, content, created_at").eq("user_id", uid).order("created_at", { ascending: false }).limit(4),
    supabase.from("usage_history").select("credits_used").eq("user_id", uid),
    supabase.from("subscriptions").select("plan, status").eq("user_id", uid).single(),
  ]);

  const totalCreditsUsed = (usageRes.data ?? []).reduce((sum, r) => sum + (r.credits_used ?? 0), 0);
  const recentSessions = sessionsRes.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">
            Welcome back, {profileRes.data?.full_name || user!.email}
          </h1>
          <p className="text-sm text-slate-600">
            Plan: <span className="font-semibold capitalize">{subRes.data?.plan ?? "free"}</span> ({subRes.data?.status ?? "active"})
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link href="/sessions?new=1" className="rounded-full bg-emerald-950 px-5 py-2.5 text-sm font-semibold text-white">
            New Session
          </Link>
          <Link href="/interview" className="rounded-full border border-emerald-900/15 bg-emerald-50 px-5 py-2.5 text-sm font-semibold text-emerald-950">
            AI Answers
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Credit Balance", value: profileRes.data?.credit_balance ?? 0 },
          { label: "Recent Sessions", value: recentSessions.length },
          { label: "AI Credits Used", value: totalCreditsUsed },
          { label: "Documents", value: (docsRes.data ?? []).length },
        ].map((stat) => (
          <div key={stat.label} className="rounded-3xl border border-emerald-900/10 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-slate-500">{stat.label}</p>
            <p className="mt-2 text-3xl font-bold text-slate-950">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-950">Recent Sessions</h2>
            <Link href="/sessions" className="text-xs font-semibold text-emerald-900 hover:underline">View all</Link>
          </div>
          {recentSessions.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No sessions yet. Create your first interview or coding session.</p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {recentSessions.map((s) => (
                <li key={s.id} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-sm">
                  <span className="font-medium text-slate-900">{s.title}</span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-950">{s.status}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-950">Recent Transcripts & Files</h2>
          <div className="mt-4 space-y-2 text-sm text-slate-600">
            <p>Transcript snippets: {(transcriptsRes.data ?? []).length}</p>
            <p>Uploaded documents: {(docsRes.data ?? []).length}</p>
          </div>
        </section>
      </div>
    </div>
  );
}