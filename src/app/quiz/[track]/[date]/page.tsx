import { notFound, redirect } from "next/navigation";
import { QuizGame } from "@/components/quiz/QuizGame";
import { challengeInfoFor } from "@/lib/challenges";
import { getProfile } from "@/lib/players";
import { getDailySet, getPlayIds, getPublicQuestions, hasDrafts, isPlayTrack, QUIZ_FORMAT, TRACKS } from "@/lib/quiz/content";
import { longDate, uaeToday } from "@/lib/quiz/dates";
import { getScoredState, isMixedUnlocked } from "@/lib/quiz/record";
import { authEnabled } from "@/lib/supabase/config";
import { getSignedInPlayer } from "@/lib/supabase/server";

type Params = { track: string; date: string };

export default async function QuizPage({ params, searchParams }: { params: Promise<Params>; searchParams: Promise<{ c?: string }> }) {
  const [{ track, date }, { c }] = await Promise.all([params, searchParams]);
  if (!isPlayTrack(track)) notFound();
  // getDailySet returns nothing for future dates, so tomorrow stays private.
  const day = getDailySet(date);
  if (!day) notFound();

  // Today's mixed quiz stays shut until both scored rounds are finished.
  if (track === "both" && date === uaeToday() && !(await isMixedUnlocked(date))) redirect("/quiz");

  const ids = getPlayIds(day, track);
  const [player, serverScored, profile] = await Promise.all([getSignedInPlayer(), getScoredState(track, date), getProfile()]);
  const challenge = await challengeInfoFor(c, player?.id ?? null, { kind: "quiz", track, date });

  // With sign-in on, no question is sent with the page, to anyone: the game
  // fetches each one, in order, from /api/quiz/shown, which starts its clock
  // first. Only with sign-in off (local development, no scores) do the
  // answer-free questions come with the page.
  const { foundation, intermediate, advanced } = QUIZ_FORMAT.mix;
  return (
    <QuizGame
      key={`${track}:${date}`}
      track={track}
      trackTitle={TRACKS[track].title}
      date={date}
      isToday={date === uaeToday()}
      total={ids.length}
      mix={`${foundation} foundation, ${intermediate} intermediate and ${advanced} advanced`}
      preloaded={authEnabled ? null : getPublicQuestions(ids)}
      needsSignIn={authEnabled && !player}
      signedIn={!!player}
      draft={hasDrafts(ids)}
      serverScored={serverScored}
      profile={profile}
      challenge={challenge}
    />
  );
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { track, date } = await params;
  if (!isPlayTrack(track)) return { title: "Daily quiz · by Oblique" };
  return { title: `${TRACKS[track].title} quiz, ${longDate(date)} · by Oblique` };
}
