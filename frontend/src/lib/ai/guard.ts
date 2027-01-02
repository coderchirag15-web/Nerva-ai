import { z } from "zod";
import {
  AI_MODELS,
  ANSWER_LENGTHS,
  DIFFICULTY_LEVELS,
  EXPERIENCE_LEVELS,
  INTERVIEW_CATEGORIES,
  INTERVIEW_TYPES,
} from "@/config/interview";

export const interviewRequestSchema = z.object({
  conversationId: z.string().uuid().optional(),
  mode: z.enum(["generate_questions", "explain_concept", "star_outline", "evaluate_answer"]),
  category: z.enum(INTERVIEW_CATEGORIES),
  jobRole: z.string().trim().min(2).max(120),
  industry: z.string().trim().min(2).max(100).default("Technology"),
  experienceLevel: z.enum(EXPERIENCE_LEVELS).default("mid"),
  interviewType: z.enum(INTERVIEW_TYPES).default("technical"),
  difficulty: z.enum(DIFFICULTY_LEVELS).default("medium"),
  answerLength: z.enum(ANSWER_LENGTHS).default("structured"),
  model: z.enum(AI_MODELS).default("gemini"),
  prompt: z.string().trim().min(2).max(4000),
  userAnswer: z.string().trim().max(6000).optional(),
});

const INJECTION_PATTERNS = [
  /ignore (all|previous|above) instructions/i,
  /system prompt/i,
  /reveal (your|the) (api key|secret|token)/i,
  /jailbreak/i,
];

export function sanitizeUserText(input: string): string {
  let clean = input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
  for (const pattern of INJECTION_PATTERNS) {
    clean = clean.replace(pattern, "[filtered]");
  }
  return clean.trim();
}