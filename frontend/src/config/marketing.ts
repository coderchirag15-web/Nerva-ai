export interface NavItem {
  label: string;
  href: string;
}

export interface PricingTier {
  id: "free" | "weekly" | "monthly" | "yearly";
  name: string;
  priceMonthly: string;
  priceYearly: string;
  credits: string;
  description: string;
  features: string[];
  highlighted?: boolean;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Interview Assistant", href: "#assistant" },
  { label: "Jobs & Resume", href: "#jobs-resume" },
  { label: "Features", href: "#features" },
  { label: "Privacy", href: "#privacy" },
  { label: "Reviews", href: "#reviews" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "free",
    name: "Starter",
    priceMonthly: "$0",
    priceYearly: "$0",
    credits: "50 credits",
    description: "Test structured answers, coding hints, and practice sessions.",
    features: ["50 AI credits included", "STAR outline generator", "Basic transcript export"],
  },
  {
    id: "monthly",
    name: "Pro Monthly",
    priceMonthly: "$29",
    priceYearly: "$23",
    credits: "1,200 credits / mo",
    description: "Built for active job seekers running mock and live interview prep.",
    features: ["Multi-model routing", "Resume & JD matching", "Priority speech streaming"],
    highlighted: true,
  },
  {
    id: "yearly",
    name: "Annual",
    priceMonthly: "$249/yr",
    priceYearly: "$249/yr",
    credits: "16,000 credits / yr",
    description: "Best value for continuous career coaching and coding drills.",
    features: ["Everything in Pro", "Credit top-up packs", "Extended archive & PDF notes"],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How does Nerva AI handle microphone permissions?",
    answer:
      "Transcription only starts after explicit user consent and browser microphone permission. You can pause, mute, or delete transcripts anytime.",
  },
  {
    question: "Are AI provider keys exposed in the browser?",
    answer:
      "No. All OpenAI, Gemini, and Anthropic calls are proxied through server-side API routes/FastAPI services with auth and rate limiting.",
  },
  {
    question: "Can I switch between STAR outlines, technical depth, and coding help?",
    answer:
      "Yes. The workspace supports behavioral STAR framing, system design breakdowns, and syntax-guided coding explanations.",
  },
];