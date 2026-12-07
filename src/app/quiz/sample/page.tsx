import { SampleQuiz } from "@/components/quiz/SampleQuiz";
import { longDate } from "@/lib/quiz/dates";
import { FIRST_PRIZE_MONTH, PRIZE_GIFTS, prizePhase, prizesEnabled } from "@/lib/prizes";
import { getSampleQuestions } from "@/lib/quiz/content";

export const metadata = {
  title: "Try 5 UAE tax questions · by Oblique",
  description: "Five sample questions from Oblique's free UAE tax game. No sign-in needed.",
};

// Whether a prize is running depends on today's date, so it's built per visit.
export const dynamic = "force-dynamic";

// A taste of the daily quiz for anyone, before they're asked for an email.
// The five questions are fixed and already public, so nothing here helps
// with the day's scored quizzes.
export default function SamplePage() {
  // In a prize month the result says what the top player wins; in the
  // weeks before the first one it says when prizes start.
  const phase = prizesEnabled ? prizePhase() : "after";
  return (
    <SampleQuiz
      questions={getSampleQuestions()}
      prize={phase === "after" ? null : PRIZE_GIFTS[0]}
      prizeStarts={phase === "before" ? longDate(FIRST_PRIZE_MONTH) : null}
    />
  );
}
