import { siteUrl } from "@/lib/supabase/config";

// A plain page list for AI assistants (llmstxt.org): what the game is and
// which pages are worth reading. It follows the same rule as robots.txt: a
// test copy (NOINDEX=true) does not publish it.
export const dynamic = "force-dynamic";

export function GET() {
  if (process.env.NOINDEX === "true") return new Response("Not Found\n", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  const body = `# UAE Tax Learning Game by Oblique

> A free daily quiz on UAE Corporate Tax and VAT from Oblique Consult, a tax and accounting advisory firm in Dubai. Each day has 10 Corporate Tax questions, 10 VAT questions and one tax document to check for an error. Every answer comes with a short explanation and a reference to the rule.

Key facts:

- Publisher: Oblique Consult, https://www.obliqueconsult.com/
- Cost: free
- Daily quizzes run from 15 December 2026, with a new set every day
- A sample round of five questions needs no sign-in. Signing in keeps a player's streak and places them on the leaderboard
- For finance staff, accountants and students who want to learn the rules. It is a learning game, not tax advice
- Language: English

## Play

- [Home](${siteUrl}/): What the game is and today's rounds
- [Sample round](${siteUrl}/quiz/sample): Five sample questions, no sign-in needed
- [Daily quiz](${siteUrl}/quiz): Today's Corporate Tax and VAT questions
- [Spot the error](${siteUrl}/spot-the-error): One new tax document a day, the same for everyone. Is it right, or is something off?
- [Document review](${siteUrl}/review): Ten documents in about three minutes, with one new VAT rule per shift

## Rules and policies

- [Prize rules](${siteUrl}/prizes/rules): Rules for the monthly prizes
- [Privacy notice](${siteUrl}/privacy): What the game records about players
- [Terms](${siteUrl}/terms): Terms of use

## Optional

- [Site map](${siteUrl}/sitemap.xml)
- [Oblique tax calculators](https://tax.obliqueconsult.com/): UAE and Saudi tax calculators with the working shown
- [Oblique Consult](https://www.obliqueconsult.com/): The firm's main website, services and contact details
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
