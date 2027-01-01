"use client";

import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setStatus(error ? error.message : "Password reset link sent if the email exists.");
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md items-center px-4">
      <form onSubmit={handleReset} className="w-full rounded-3xl border border-emerald-900/10 bg-white p-8 shadow-lg space-y-4">
        <h1 className="text-xl font-bold text-slate-950">Reset password</h1>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
        />
        {status && <p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">{status}</p>}
        <button type="submit" className="w-full rounded-full bg-emerald-950 py-2.5 text-sm font-semibold text-white">
          Send Reset Link
        </button>
      </form>
    </div>
  );
}