"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Mic,
  Code2,
  ShieldCheck,
  FileText,
  CheckCircle2,
  Sparkles,
  Play,
  Copy,
  Check,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { FAQ_ITEMS, PRICING_TIERS } from "@/config/marketing";

const PREVIEW_TABS = {
  answer: {
    label: "AI Answers",
    prompt: "How do you prevent race conditions in distributed credit deductions?",
    output:
      "Use atomic conditional updates or database transactions with row-level locks, idempotency keys on retries, and server-side webhook verification before mutating balances.",
  },
  coding: {
    label: "Coding Support",
    prompt: "Optimize sliding-window rate limiter in Python",
    output:
      "Store request timestamps in a Redis sorted set (ZREMRANGEBYSCORE + ZADD inside a Lua script/pipeline) for O(log N) eviction and atomic checks.",
  },
  star: {
    label: "STAR Outline",
    prompt: "Tell me about a production incident you resolved.",
    output:
      "S: API 500 spike during peak traffic. T: Restore latency without dropping webhooks. A: Added Redis rate limits and DB indexes. R: P95 dropped 62%.",
  },
} as const;

export default function LandingPage() {
  const [tab, setTab] = useState<keyof typeof PREVIEW_TABS>("answer");
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const [copied, setCopied] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const activePreview = PREVIEW_TABS[tab];

  const handleCopy = async () => {
    await navigator.clipboard.writeText(activePreview.output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="min-h-screen text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-12">
        {/* Hero */}
        <section className="grid items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="space-y-6 lg:col-span-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-800/15 bg-emerald-100/80 px-3.5 py-1 text-xs font-semibold text-emerald-950">
              <Sparkles className="h-3.5 w-3.5" />
              Permission-first interview copilot
            </span>

            <h1 className="text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
              Your Real-Time{" "}
              <span className="rounded-xl bg-emerald-950 px-2.5 py-0.5 text-emerald-200">
                AI Interview Assistant
              </span>
            </h1>

            <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
              Prepare for technical, behavioral, and system design rounds with structured answer
              outlines, syntax-aware coding guidance, resume matching, and consent-based live notes.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/register"
                className="rounded-full bg-emerald-950 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
              >
                Try for Free
              </Link>
              <button
                type="button"
                onClick={() => setDemoOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-emerald-900/15 bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-emerald-50"
              >
                <Play className="h-4 w-4 text-emerald-900" />
                Demo Video
              </button>
            </div>
          </motion.div>

          {/* Interactive Dashboard Preview */}
          <div className="rounded-3xl border border-emerald-900/10 bg-white p-5 shadow-xl shadow-emerald-950/5 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex gap-1.5">
                {(Object.keys(PREVIEW_TABS) as Array<keyof typeof PREVIEW_TABS>).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTab(key)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      tab === key
                        ? "bg-emerald-950 text-white"
                        : "bg-emerald-50 text-emerald-950 hover:bg-emerald-100"
                    }`}
                  >
                    {PREVIEW_TABS[key].label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-2xl bg-slate-50 p-3.5 text-sm font-medium text-slate-800">
                {activePreview.prompt}
              </div>
              <div className="rounded-2xl border border-emerald-900/10 bg-emerald-50/60 p-4 text-sm leading-relaxed text-slate-700">
                {activePreview.output}
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mt-24 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Mic, title: "Speech Recognition", body: "Explicit mic consent, pause/resume controls, and exportable transcripts." },
            { icon: Code2, title: "AI Coding Support", body: "Complexity breakdowns, debugging, and algorithm walkthroughs." },
            { icon: FileText, title: "AI Notes & Docs", body: "Post-session action items grounded in your uploaded PDFs and resumes." },
            { icon: ShieldCheck, title: "Security First", body: "Server-side AI keys, RLS isolation, rate limits, and audit trails." },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-950">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-slate-950">{title}</h2>
              <p className="mt-2 text-sm text-slate-600">{body}</p>
            </div>
          ))}
        </section>

        {/* Workflow */}
        <section id="assistant" className="mt-24 rounded-3xl border border-emerald-900/10 bg-white p-8">
          <h2 className="text-2xl font-bold text-slate-950">Before, During, and After</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {[
              ["Before", "Analyze job descriptions, tailor resumes, and drill role-specific questions."],
              ["During", "Keep structured talking points, STAR cues, and complexity checks accessible."],
              ["After", "Review summaries, action items, and mock interview scorecards."],
            ].map(([phase, desc]) => (
              <div key={phase} className="rounded-2xl bg-emerald-50/70 p-5">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-900">{phase}</span>
                <p className="mt-2 text-sm text-slate-700">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Jobs & Resume + Privacy + Reviews */}
        <section id="jobs-resume" className="mt-16 grid gap-6 md:grid-cols-3">
          <div id="privacy" className="rounded-3xl border border-emerald-900/10 bg-white p-6">
            <h3 className="text-lg font-semibold">Privacy & Consent</h3>
            <p className="mt-2 text-sm text-slate-600">
              No covert capture. Users control recording state, export data, and delete accounts.
            </p>
          </div>
          <div className="rounded-3xl border border-emerald-900/10 bg-white p-6">
            <h3 className="text-lg font-semibold">Resume & JD Matching</h3>
            <p className="mt-2 text-sm text-slate-600">
              Compare skills against target roles and track application stages in one workspace.
            </p>
          </div>
          <div id="reviews" className="rounded-3xl border border-emerald-900/10 bg-white p-6">
            <h3 className="text-lg font-semibold">Verified Pilot Feedback</h3>
            <p className="mt-2 text-sm text-slate-600">
              Placeholder testimonials are intentionally omitted until real user reviews are collected.
            </p>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="mt-24">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-950">Pricing</h2>
              <p className="text-sm text-slate-600">Subscription plans plus credit-based usage.</p>
            </div>
            <div className="inline-flex rounded-full border border-emerald-900/15 bg-white p-1">
              {(["monthly", "yearly"] as const).map((cycle) => (
                <button
                  key={cycle}
                  type="button"
                  onClick={() => setBilling(cycle)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize ${
                    billing === cycle ? "bg-emerald-950 text-white" : "text-slate-700"
                  }`}
                >
                  {cycle}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {PRICING_TIERS.map((tier) => (
              <div
                key={tier.id}
                className={`rounded-3xl border p-6 ${
                  tier.highlighted
                    ? "border-emerald-950 bg-emerald-950 text-white shadow-xl"
                    : "border-emerald-900/10 bg-white text-slate-950"
                }`}
              >
                <h3 className="text-lg font-semibold">{tier.name}</h3>
                <p className="mt-2 text-3xl font-bold">
                  {billing === "monthly" ? tier.priceMonthly : tier.priceYearly}
                </p>
                <p className={`mt-1 text-xs ${tier.highlighted ? "text-emerald-200" : "text-slate-500"}`}>
                  {tier.credits}
                </p>
                <p className={`mt-3 text-sm ${tier.highlighted ? "text-emerald-100" : "text-slate-600"}`}>
                  {tier.description}
                </p>
                <ul className="mt-5 space-y-2 text-sm">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/register"
                  className={`mt-6 block rounded-full py-2.5 text-center text-sm font-semibold ${
                    tier.highlighted ? "bg-white text-emerald-950" : "bg-emerald-950 text-white"
                  }`}
                >
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mt-24 space-y-3">
          <h2 className="text-2xl font-bold text-slate-950">Frequently Asked Questions</h2>
          {FAQ_ITEMS.map((item, idx) => (
            <div key={item.question} className="rounded-2xl border border-emerald-900/10 bg-white p-5">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between text-left text-sm font-semibold text-slate-950"
              >
                <span>{item.question}</span>
                <span>{openFaq === idx ? "−" : "+"}</span>
              </button>
              {openFaq === idx && <p className="mt-3 text-sm text-slate-600">{item.answer}</p>}
            </div>
          ))}
        </section>
      </main>

      {demoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-semibold">Nerva AI Walkthrough</h3>
            <p className="mt-2 text-sm text-slate-600">
              Embed your verified product demo video URL here once recorded.
            </p>
            <button
              type="button"
              onClick={() => setDemoOpen(false)}
              className="mt-5 rounded-full bg-emerald-950 px-5 py-2 text-sm font-semibold text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}