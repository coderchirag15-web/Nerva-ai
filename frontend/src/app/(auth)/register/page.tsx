"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "@/lib/validation/auth";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { z } from "zod";

type RegisterInput = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [message, setMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (values: RegisterInput) => {
    setErrorMsg(null);
    setMessage(null);
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: { full_name: values.fullName },
        emailRedirectTo: `${window.location.origin}/api/auth/callback`,
      },
    });
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setMessage("Account created. Check your inbox to verify your email address.");
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md items-center px-4">
      <div className="w-full rounded-3xl border border-emerald-900/10 bg-white p-8 shadow-lg">
        <h1 className="text-2xl font-bold text-slate-950">Create your Nerva AI account</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700">Full Name</label>
            <input {...register("fullName")} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
            {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>}
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Email</label>
            <input type="email" {...register("email")} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Password</label>
            <input type="password" {...register("password")} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
          </div>
          {errorMsg && <p className="rounded-xl bg-red-50 p-3 text-xs text-red-700">{errorMsg}</p>}
          {message && <p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">{message}</p>}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-emerald-950 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            {isSubmitting ? "Creating..." : "Create Account"}
          </button>
        </form>
        <p className="mt-5 text-center text-xs text-slate-600">
          Already have an account? <Link href="/login" className="font-semibold text-emerald-950">Sign in</Link>
        </p>
      </div>
    </div>
  );
}