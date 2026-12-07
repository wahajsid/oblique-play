-- Ten-question rounds: referral points halved to match.
--
-- From launch (15 Dec 2026) a day's scored round is 10 questions a track,
-- not 20, so the most quiz points a player can earn in a day is 20, not 40.
-- A friend is now worth 5 points instead of 10, still for up to 10 friends
-- a month (50 points), so referrals stay a small share of a month's total:
--   31 days x 20 = 620 quiz points; 50 / 620 = 8%
--   28 days x 20 = 560 quiz points; 50 / 560 = 9%
-- Everything else in prize_totals() is unchanged. Keep the numbers in step
-- with src/content/prizes.json and docs/PRIZES.md.

create or replace function public.prize_totals(p_from date, p_to date)
returns table (player_id uuid, quiz_points bigint, time_ms bigint, rounds bigint, referrals bigint, referral_points bigint, points bigint)
language sql
stable
security definer
set search_path = ''
as $$
  with quiz as (
    select a.player_id, sum(a.score)::bigint as quiz_points, sum(a.time_ms)::bigint as time_ms, count(*)::bigint as rounds
    from public.quiz_attempts a
    where a.scored and a.completed_at is not null and a.track in ('ct', 'vat') and a.set_date between p_from and p_to
    group by a.player_id
  ),
  first_round as (
    select a.player_id, min(a.set_date) as qualified_on
    from public.quiz_attempts a
    where a.scored and a.completed_at is not null
    group by a.player_id
  ),
  first_of_mailbox as (
    select distinct on (public.normalize_email(p.email)) p.id
    from public.players p
    order by public.normalize_email(p.email), p.created_at, p.id
  ),
  refs as (
    select friend.referred_by as player_id, count(*)::bigint as referrals
    from public.players friend
    join first_round fr on fr.player_id = friend.id
    join public.players referrer on referrer.id = friend.referred_by
    where fr.qualified_on between p_from and p_to
      and friend.id in (select id from first_of_mailbox)
      and public.normalize_email(friend.email) <> public.normalize_email(referrer.email)
    group by friend.referred_by
  )
  select
    coalesce(q.player_id, r.player_id),
    coalesce(q.quiz_points, 0),
    coalesce(q.time_ms, 0),
    coalesce(q.rounds, 0),
    coalesce(r.referrals, 0),
    least(coalesce(r.referrals, 0), 10) * 5,
    coalesce(q.quiz_points, 0) + least(coalesce(r.referrals, 0), 10) * 5
  from quiz q
  full join refs r on r.player_id = q.player_id;
$$;
