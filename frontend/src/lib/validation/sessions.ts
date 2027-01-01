import { z } from "zod";

export const SESSION_TYPES = [
  "interview_practice",
  "mock_interview",
  "meeting_assistance",
  "coding_practice",
] as const;

export const SESSION_STATUSES = [
  "scheduled",
  "active",
  "completed",
  "archived",
] as const;

export const createSessionSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(120),
  session_type: z.enum(SESSION_TYPES),
  job_role: z.string().trim().max(100).optional().or(z.literal("")),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
  ai_model: z.enum(["openai", "gemini", "anthropic"]).default("gemini"),
});

export const updateSessionSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  job_role: z.string().trim().max(100).optional().nullable(),
  difficulty: z.enum(["easy", "medium", "hard"]).optional(),
  ai_model: z.enum(["openai", "gemini", "anthropic"]).optional(),
  status: z.enum(SESSION_STATUSES).optional(),
  action: z.enum(["start", "end"]).optional(),
});