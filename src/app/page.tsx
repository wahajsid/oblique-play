import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { TAX_TOOLS_URL } from "@/lib/links";
import { PRIZE_GIFTS, PRIZE_MONTHS_SHORT, PRIZE_RULES, prizePhase, prizesEnabled } from "@/lib/prizes";
import { QUIZ_FORMAT } from "@/lib/quiz/content";
import { authEnabled } from "@/lib/supabase/config";
import { getSignedInPlayer } from "@/lib/supabase/server";

export default async function Home() {
  const player = await getSignedInPlayer();
  return (
    <>
      <AppHeader>
        {player ? (
          <Link href="/profile" className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium">
            Profile
          </Link>
        ) : (
          authEnabled && (
            <Link href="/signin" className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium">
              Sign in
            </Link>
          )
        )}
      </AppHeader>
      <main className="flex flex-1 flex-col px-4 pt-6">
        <p className="text-sm font-medium text-muted">A free learning game by Oblique</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-balance">Think you know UAE tax? Prove it in 3 minutes.</h1>
        <p className="mt-3 text-base text-muted">
          {QUIZ_FORMAT.perTrack} Corporate Tax and {QUIZ_FORMAT.perTrack} VAT questions every day, with the rule and the reason
          after each answer. Every business here is made up; the rules are real.
        </p>

        <div className="mt-6 flex flex-col gap-2">
          <Link href="/quiz" className="flex min-h-14 items-center justify-center rounded-full btn-primary px-4 text-base font-semibold">
            Play today&apos;s quiz
          </Link>
          {authEnabled && !player && (
            <Link href="/quiz/sample" className="flex min-h-12 items-center justify-center rounded-full border border-line px-4 text-sm font-semibold">
              Try 5 sample questions, no sign-in
            </Link>
          )}
        </div>

        <div className="mt-8 flex flex-col gap-3">
          <Link
            href="/quiz"
            className="group rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-accent"
          >
            <p className="text-xs font-semibold tracking-wide text-accent uppercase">Corporate Tax · VAT · 3 minutes a track</p>
            <h2 className="mt-1 text-xl font-semibold">Daily quiz</h2>
            <p className="mt-1 text-sm text-muted">
              The same {QUIZ_FORMAT.perTrack} questions a track for everyone, fresh at midnight UAE time. One scored go a day, a
              streak to keep and a leaderboard to climb.
            </p>
            <span className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-accent">Today&apos;s quiz →</span>
          </Link>
          <Link href={player ? "/review/daily" : "/spot-the-error"} className="group rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-accent">
            <p className="text-xs font-semibold tracking-wide text-accent uppercase">One a day · 1 minute</p>
            <h2 className="mt-1 text-xl font-semibold">Spot the error</h2>
            <p className="mt-1 text-sm text-muted">Today&apos;s tax document. Is it right, or is something off?</p>
            <span className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-accent">Today&apos;s document →</span>
          </Link>
          <Link
            href="/review"
            className="group rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-accent"
          >
            <p className="text-xs font-semibold tracking-wide text-accent uppercase">VAT · 6 shifts</p>
            <h2 className="mt-1 text-xl font-semibold">Document review</h2>
            <p className="mt-1 text-sm text-muted">
              Three-minute shifts. Check each document: does it look right, or is something off?
            </p>
            <span className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-accent">Start a shift →</span>
          </Link>

          {prizesEnabled && prizePhase() !== "after" && (
            <Link href="/prizes" className="rounded-2xl bg-[#141428] p-5 text-white">
              <p className="text-xs font-semibold tracking-wide text-[#adebf2] uppercase">Monthly prizes · {PRIZE_MONTHS_SHORT}</p>
              <h2 className="mt-1 text-xl font-semibold">Win an {PRIZE_GIFTS[0]}</h2>
              <p className="mt-1 text-sm text-[#c9cadb]">
                The top player each month wins it; 2nd wins {PRIZE_GIFTS[1]} and 3rd a {PRIZE_GIFTS[2].toLowerCase()}. Earn
                points from the daily quiz, plus {PRIZE_RULES.referralPoints} for each friend you bring. Free to enter.
              </p>
              <span className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-[#adebf2]">See standings →</span>
            </Link>
          )}

          {TAX_TOOLS_URL && (
            <a
              href={`${TAX_TOOLS_URL}?utm_source=oblique-play&utm_medium=home`}
              className="rounded-2xl border border-dashed border-line p-5 transition-colors hover:border-accent"
            >
              <p className="text-xs font-semibold tracking-wide text-muted uppercase">Also free from Oblique</p>
              <h2 className="mt-1 text-lg font-semibold">Need the number, not the rule?</h2>
              <p className="mt-1 text-sm text-muted">
                Work out UAE Corporate Tax, VAT, Saudi zakat and withholding tax, with a working paper you can keep.
              </p>
              <span className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent">Open the tax calculators →</span>
            </a>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
