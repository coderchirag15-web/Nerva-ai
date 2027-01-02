"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@/lib/validation/auth";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { z } from "zod";

type LoginInput = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginInput) => {
    setLoading(true);
    setErrorMsg(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setErrorMsg(data.error ?? "Authentication failed.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  };

  const handleGoogleOAuth = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/api/auth/callback` },
    });
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md items-center px-4">
      <div className="w-full rounded-3xl border border-emerald-900/10 bg-white p-8 shadow-lg">
        <h1 className="text-2xl font-bold text-slate-950">Sign in to Nerva AI</h1>
        <p className="mt-1 text-sm text-slate-600">Access your sessions, credits, and transcripts.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700">Email</label>
            <input
              type="email"
              {...register("email")}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Password</label>
            <input
              type="password"
              {...register("password")}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
          </div>

          {errorMsg && <p className="rounded-xl bg-red-50 p-3 text-xs text-red-700">{errorMsg}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-emerald-950 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <button
          type="button"
          onClick={handleGoogleOAuth}
          className="mt-3 w-full rounded-full border border-slate-200 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
        >
          Continue with Google
        </button>

        <div className="mt-5 flex justify-between text-xs text-slate-600">
          <Link href="/forgot-password" className="hover:underline">Forgot password?</Link>
          <Link href="/register" className="font-semibold text-emerald-950 hover:underline">Create account</Link>
        </div>
      </div>
    </div>
  );
}