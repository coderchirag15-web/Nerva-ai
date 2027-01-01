"use client";

import { useEffect, useState, useCallback } from "react";
import { Trash2, Play, Square, Plus } from "lucide-react";

interface SessionRow {
  id: string;
  title: string;
  session_type: string;
  job_role: string | null;
  difficulty: string;
  ai_model: string;
  status: string;
  created_at: string;
}

export default function SessionsPage() {
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [title, setTitle] = useState("");
  const [sessionType, setSessionType] = useState("interview_practice");
  const [jobRole, setJobRole] = useState("");

  const loadSessions = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (typeFilter) params.set("type", typeFilter);

    const res = await fetch(`/api/sessions?${params.toString()}`);
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Failed to load sessions");
      return;
    }
    setSessions(data.sessions ?? []);
  }, [search, typeFilter]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        session_type: sessionType,
        job_role: jobRole.trim(),
        difficulty: "medium",
        ai_model: "gemini",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Could not create session");
      return;
    }
    setTitle("");
    setJobRole("");
    loadSessions();
  };

  const handleAction = async (id: string, action: "start" | "end") => {
    await fetch(`/api/sessions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    loadSessions();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/sessions/${id}`, { method: "DELETE" });
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-slate-950">Call & Practice Sessions</h1>
        <form onSubmit={handleCreate} className="mt-4 grid gap-3 md:grid-cols-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Session title"
            required
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
          <select
            value={sessionType}
            onChange={(e) => setSessionType(e.target.value)}
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          >
            <option value="interview_practice">Interview Practice</option>
            <option value="mock_interview">Mock Interview</option>
            <option value="meeting_assistance">Meeting Assistance</option>
            <option value="coding_practice">Coding Practice</option>
          </select>
          <input
            value={jobRole}
            onChange={(e) => setJobRole(e.target.value)}
            placeholder="Target role (optional)"
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-950 px-4 py-2 text-sm font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            Create
          </button>
        </form>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search sessions..."
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm"
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm"
        >
          <option value="">All types</option>
          <option value="interview_practice">Interview Practice</option>
          <option value="mock_interview">Mock Interview</option>
          <option value="meeting_assistance">Meeting Assistance</option>
          <option value="coding_practice">Coding Practice</option>
        </select>
      </div>

      {error && <p className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="text-sm text-slate-500">Loading sessions...</p>
      ) : sessions.length === 0 ? (
        <div className="rounded-3xl border border-emerald-900/10 bg-white p-8 text-center text-sm text-slate-500">
          No matching sessions found.
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm"
            >
              <div>
                <p className="font-semibold text-slate-950">{s.title}</p>
                <p className="text-xs text-slate-500">
                  {s.session_type.replace("_", " ")} • {s.ai_model} • <span className="font-medium text-emerald-900">{s.status}</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                {s.status !== "active" && (
                  <button
                    type="button"
                    onClick={() => handleAction(s.id, "start")}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-950"
                  >
                    <Play className="h-3.5 w-3.5" /> Start
                  </button>
                )}
                {s.status === "active" && (
                  <button
                    type="button"
                    onClick={() => handleAction(s.id, "end")}
                    className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-950"
                  >
                    <Square className="h-3.5 w-3.5" /> End
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(s.id)}
                  aria-label={`Delete ${s.title}`}
                  className="rounded-full p-2 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}