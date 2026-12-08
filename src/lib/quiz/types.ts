import type { QuestionType } from "@/lib/content/schema";

export type QuizOption = { id: string; label: string };
export type QuizQuestion = {
  id: string;
  type: QuestionType;
  topic: string;
  difficulty: "easy" | "medium" | "hard";
  prompt: string;
  context: string | null;
  code: string | null;
  code_language: string | null;
  options: QuizOption[];
};
export type QuestionFeedback = {
  question_id: string;
  is_correct: boolean;
  selected_option_ids: string[];
  correct_option_ids: string[];
  explanation: string;
  rationales: Record<string, string>;
  locked?: boolean;
};
export type SavedAnswer = { question_id: string; selected_option_ids: string[] } | QuestionFeedback;
export type QuizMeta = {
  id: string;
  slug: string;
  title: string;
  kind: "topic" | "chapter" | "final" | "practice" | "interview";
  feedback_mode: "instant" | "end";
  pass_percent: number;
  time_limit_seconds: number | null;
  xp_reward: number;
};
export type AttemptSession = {
  attempt_id: string;
  started_at: string;
  deadline_at: string | null;
  server_now: string;
  quiz: QuizMeta;
  questions: QuizQuestion[];
  answers: SavedAnswer[];
};
export type TopicResult = { topic: string; correct: number; total: number; accuracy: number; lesson_id: string | null };
export type AttemptResult = {
  attempt_id: string;
  quiz: { id: string; slug: string; title: string; kind: string; pass_percent: number };
  started_at: string;
  submitted_at: string;
  score: number;
  max_score: number;
  accuracy: number;
  passed: boolean;
  questions: QuizQuestion[];
  feedback: QuestionFeedback[];
  topics: TopicResult[];
};

export const isFeedback = (a: SavedAnswer): a is QuestionFeedback => "is_correct" in a;
