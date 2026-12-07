import { NextResponse } from "next/server";
import { LAUNCH_DATE } from "@/lib/launch";
import { getDailySet, scheduledDaysLeft } from "@/lib/quiz/content";
import { uaeToday } from "@/lib/quiz/dates";
import { authEnabled } from "@/lib/supabase/config";
import { createAdminClient } from "@/lib/supabase/server";

// GET /api/health
// For an uptime monitor: 200 when the game can reach its database and has a
// quiz for today, 503 otherwise. Says nothing about players.
//   launched       false before launch day, when having no quiz yet is fine
//   signIn         false means the Supabase settings are missing: fine on a
//                  laptop, a fault on the live site
//   database       null when sign-in is off (there is no database to reach)
//   scheduledDays  days of scheduled quiz sets left, counting today
//   scheduleLow    true with under 7 left: time to run `npm run quiz:schedule`.
//                  A monitor can watch for the text "scheduleLow":true.
export const dynamic = "force-dynamic";

export async function GET() {
  const today = uaeToday();
  let database: boolean | null = null;
  if (authEnabled) {
    const { error } = await createAdminClient().from("players").select("id", { count: "exact", head: true });
    database = !error;
  }
  const quizToday = !!getDailySet(today);
  const scheduledDays = scheduledDaysLeft(today);
  // Before launch day there is no quiz yet, and that isn't a fault.
  const launched = today >= LAUNCH_DATE;
  const ok = database !== false && (quizToday || !launched);
  return NextResponse.json(
    { ok, signIn: authEnabled, database, launched, quizToday, scheduledDays, scheduleLow: scheduledDays < 7, date: today },
    { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
