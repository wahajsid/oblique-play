import { NextResponse } from "next/server";
import { getDailySet, getPlayIds, getPublicQuestion, isPlayTrack } from "@/lib/quiz/content";
import { markQuestionShown } from "@/lib/quiz/record";
import { getSignedInPlayer } from "@/lib/supabase/server";

// POST /api/quiz/shown
// Body: { date, track, index, attemptId, challengeCode?, withEarlier? }
//       (`questionId` may be sent instead of `index`)
// The game calls this to get a question. It starts the attempt on its first
// question, starts that question's clock on the server, and only then hands
// the question over. Questions come one at a time and in order: asking for
// one before the earlier ones are answered is refused. `withEarlier` also
// returns the questions already answered, for picking a round back up.
const STATUS = { signin: 401, locked: 403, attempt: 409, order: 409 } as const;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const { date, track } = body;
  if (typeof date !== "string" || typeof track !== "string" || !isPlayTrack(track)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const day = getDailySet(date);
  const order = day ? getPlayIds(day, track) : [];
  const questionId = typeof body.questionId === "string" ? body.questionId : Number.isInteger(body.index) ? order[body.index as number] : undefined;
  if (typeof questionId !== "string" && !Number.isInteger(body.index)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!questionId || !order.includes(questionId)) {
    return NextResponse.json({ error: "Question not in this set" }, { status: 404 });
  }
  const shown = await markQuestionShown({ attemptId: body.attemptId, track, date, questionId, order, challengeCode: body.challengeCode });
  if ("blocked" in shown) return NextResponse.json({ error: shown.blocked }, { status: STATUS[shown.blocked] });

  // Each player sees the options in their own order.
  const player = await getSignedInPlayer();
  const seed = player?.id ?? "";
  const index = order.indexOf(questionId);
  return NextResponse.json({
    ...shown,
    index,
    question: getPublicQuestion(questionId, seed),
    ...(body.withEarlier === true ? { earlier: order.slice(0, index).map((id) => getPublicQuestion(id, seed)) } : {}),
  });
}
