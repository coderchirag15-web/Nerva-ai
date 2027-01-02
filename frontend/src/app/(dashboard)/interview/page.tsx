"use client";

import { useState } from "react";
import { Sparkles, CheckCircle2, Copy, Check } from "lucide-react";
import {
  AI_MODELS,
  ANSWER_LENGTHS,
  DIFFICULTY_LEVELS,
  EXPERIENCE_LEVELS,
  INTERVIEW_CATEGORIES,
  INTERVIEW_TYPES,
  type InterviewMode,
} from "@/config/interview";

export default function InterviewAssistantPage() {
  const [category, setCategory] = useState<(typeof INTERVIEW_CATEGORIES)[number]>("Software Engineering");
  const [jobRole, setJobRole] = useState("Full Stack Developer");
  const [industry, setIndustry] = useState("SaaS");
  const [experienceLevel, setExperienceLevel] = useState<(typeof EXPERIENCE_LEVELS)[number]>("mid");
  const [interviewType, setInterviewType] = useState<(typeof INTERVIEW_TYPES)[number]>("technical");
  const [difficulty, setDifficulty] = useState<(typeof DIFFICULTY_LEVELS)[number]>("medium");
  const [answerLength, setAnswerLength] = useState<(typeof ANSWER_LENGTHS)[number]>("structured");
  const [model, setModel] = useState<(typeof AI_MODELS)[number]>("gemini");
  const [mode, setMode] = useState<InterviewMode>("generate_questions");
  const [prompt, setPrompt] = useState("");
  const [userAnswer, setUserAnswer] = useState("");
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [history, setHistory] = useState<Array<{ role: "user" | "assistant"; content: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);

    const res = await fetch("/api/interview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        conversationId,
        mode,
        category,
        jobRole,
        industry,
        experienceLevel,
        interviewType,
        difficulty,
        answerLength,
        model,
        prompt,
        userAnswer: mode === "evaluate_answer" ? userAnswer : undefined,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Failed to generate interview response");
      return;
    }

    if (data.conversationId) setConversationId(data.conversationId);
    setHistory((prev) => [
      ...prev,
      { role: "user", content: mode === "evaluate_answer" ? `${prompt}\n\nAnswer: ${userAnswer}` : prompt },
      { role: "assistant", content: data.reply },
    ]);
    setPrompt("");
    setUserAnswer("");
  };

  const copyMessage = async (text: string, idx: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-emerald-900" />
          <h1 className="text-xl font-bold text-slate-950">AI Interview Assistant</h1>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <select value={category} onChange={(e) => setCategory(e.target.value as typeof category)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {INTERVIEW_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input value={jobRole} onChange={(e) => setJobRole(e.target.value)} placeholder="Job role" className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            <input value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="Industry" className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            <select value={model} onChange={(e) => setModel(e.target.value as typeof model)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {AI_MODELS.map((m) => (
                <option key={m} value={m}>{m.toUpperCase()}</option>
              ))}
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <select value={mode} onChange={(e) => setMode(e.target.value as InterviewMode)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
              <option value="generate_questions">Generate Questions</option>
              <option value="explain_concept">Explain Concept & Outline</option>
              <option value="star_outline">STAR Method Practice</option>
              <option value="evaluate_answer">Evaluate Practice Answer</option>
            </select>
            <select value={interviewType} onChange={(e) => setInterviewType(e.target.value as typeof interviewType)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {INTERVIEW_TYPES.map((t) => <option key={t} value={t}>{t.replace("_", " ")}</option>)}
            </select>
            <select value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value as typeof experienceLevel)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {EXPERIENCE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
            <div className="flex gap-2">
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as typeof difficulty)} className="w-1/2 rounded-xl border border-slate-200 px-3 py-2 text-sm">
                {DIFFICULTY_LEVELS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <select value={answerLength} onChange={(e) => setAnswerLength(e.target.value as typeof answerLength)} className="w-1/2 rounded-xl border border-slate-200 px-3 py-2 text-sm">
                {ANSWER_LENGTHS.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
          </div>

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            required
            placeholder="Ask for interview questions, concept explanations, STAR outlines, or paste a question to evaluate..."
            className="w-full rounded-2xl border border-slate-200 p-3.5 text-sm"
          />

          {mode === "evaluate_answer" && (
            <textarea
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              rows={4}
              placeholder="Paste your draft answer for gap analysis and improvement suggestions..."
              className="w-full rounded-2xl border border-emerald-900/20 bg-emerald-50/40 p-3.5 text-sm"
            />
          )}

          {error && <p className="rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</p>}

          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
              Cost: {mode === "evaluate_answer" ? 2 : 1} credit(s) • Persisted to PostgreSQL
            </span>
            <button
              type="submit"
              disabled={loading}
              className="rounded-full bg-emerald-950 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {loading ? "Generating..." : "Run Coach"}
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-3">
        {history.map((msg, idx) => (
          <div
            key={idx}
            className={`rounded-2xl border p-4 text-sm whitespace-pre-wrap ${
              msg.role === "assistant"
                ? "border-emerald-900/10 bg-white text-slate-800"
                : "border-slate-200 bg-slate-50 text-slate-900 font-medium"
            }`}
          >
            <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
              <span className="uppercase font-semibold">{msg.role}</span>
              {msg.role === "assistant" && (
                <button
                  type="button"
                  onClick={() => copyMessage(msg.content, idx)}
                  className="inline-flex items-center gap-1 hover:text-emerald-950"
                >
                  {copiedIdx === idx ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedIdx === idx ? "Copied" : "Copy"}
                </button>
              )}
            </div>
            {msg.content}
          </div>
        ))}
      </div>
    </div>
  );
}