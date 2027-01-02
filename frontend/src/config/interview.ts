export const INTERVIEW_CATEGORIES = [
  "Python",
  "Java",
  "JavaScript",
  "HTML",
  "CSS",
  "SQL",
  "Data Science",
  "Machine Learning",
  "Power BI",
  "Software Engineering",
  "Digital Marketing",
  "Sales",
  "Customer Support",
  "HR",
] as const;

export const INTERVIEW_TYPES = [
  "technical",
  "behavioral",
  "hr",
  "star",
  "system_design",
] as const;

export const EXPERIENCE_LEVELS = ["entry", "mid", "senior", "lead"] as const;
export const DIFFICULTY_LEVELS = ["easy", "medium", "hard"] as const;
export const ANSWER_LENGTHS = ["short", "structured", "detailed"] as const;
export const AI_MODELS = ["openai", "gemini", "anthropic"] as const;

export type InterviewCategory = (typeof INTERVIEW_CATEGORIES)[number];
export type InterviewMode = "generate_questions" | "explain_concept" | "star_outline" | "evaluate_answer";