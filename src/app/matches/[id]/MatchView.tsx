"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useLiveQuery } from "@/hooks/useLiveQuery";
import { supabase } from "@/lib/supabase";
import { fetchMatches } from "@/lib/queries";
import type { Athlete, MatchEvent, Team } from "@/lib/database.types";
import { formatDateTime } from "@/lib/format";
import { StreamEmbed } from "@/components/StreamEmbed";
import { RosterList, type RosterRow } from "@/components/RosterList";
import { Empty, ErrorBox, LiveIndicator, Loading, SectionTitle, StatusBadge, TeamDot } from "@/components/ui";

type TimelineRow = MatchEvent & {
  team: Pick<Team, "id" | "name" | "color"> | null;
  athlete: Pick<Athlete, "id" | "full_name"> | null;
};

export function MatchView() {
  const { id } = useParams<{ id: string }>();
  const matchId = Number(id);

  const { data, error, loading, connected } = useLiveQuery(async () => {
    const [match] = await fetchMatches({ matchId });
    if (!match) return null;
    const [timeline, roster] = await Promise.all([
      supabase
        .from("match_events")
        .select("*, team:teams(id,name,color), athlete:athletes(id,full_name)")
        .eq("match_id", matchId)
        .order("created_at", { ascending: false }),
      supabase
        .from("event_rosters")
        .select("*, athlete:athletes(*), team:teams(*)")
        .eq("event_id", match.event_id)
        .in("team_id", match.participants.map((p) => p.team_id)),
    ]);
    if (timeline.error) throw timeline.error;
    if (roster.error) throw roster.error;
    return { match, timeline: timeline.data as TimelineRow[], roster: roster.data as RosterRow[] };
  }, `match-${matchId}`);

  if (error) return <ErrorBox message={error} />;
  if (loading) return <Loading />;
  if (!data) return <Empty>ไม่พบการแข่งขันนี้</Empty>;

  const { match, timeline, roster } = data;
  const sport = match.event?.sport;
  const headToHead = match.participants.length === 2 && match.participants.every((p) => p.result_rank == null);
  const showScore = match.status === "live" || match.status === "finished";

  return (
    <div className="space-y-8">
      <div>
        <Link href={`/events/${match.event_id}`} className="text-sm text-stone-500 hover:underline">
          ← {sport?.icon} {sport?.name} · {match.event?.name}
          {match.event?.category ? ` (${match.event.category})` : ""}
        </Link>
      </div>

      <section className="rounded-2xl bg-gradient-to-br from-brand-950 to-brand-800 p-6 text-white">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-brand-100">
          <span>
            {match.round && <>{match.round} · </>}
            {formatDateTime(match.scheduled_at)}
            {match.venue && <> · 📍 {match.venue}</>}
          </span>
          <span className="flex items-center gap-3">
            <StatusBadge status={match.status} />
          </span>
        </div>

        {headToHead ? (
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
            {[match.participants[0], null, match.participants[1]].map((p, i) =>
              p ? (
                <Link key={p.team_id} href={`/teams/${p.team_id}`} className="flex flex-col items-center gap-2 text-center hover:opacity-80">
                  <TeamDot team={p.team} size={28} />
                  <span className={`text-lg ${p.is_winner ? "font-extrabold" : "font-semibold"}`}>{p.team?.name}</span>
                </Link>
              ) : (
                <div key={`score-${i}`} className="text-center">
                  {showScore ? (
                    <p className={`font-display text-5xl font-bold tabular-nums ${match.status === "live" ? "text-white" : ""}`}>
                      <span key={`a${match.participants[0].score}`} className="inline-block animate-pop">{match.participants[0].score}</span>
                      {" : "}
                      <span key={`b${match.participants[1].score}`} className="inline-block animate-pop">{match.participants[1].score}</span>
                    </p>
                  ) : (
                    <p className="text-2xl font-bold text-brand-200">VS</p>
                  )}
                  {match.period && <p className="mt-1 text-sm text-brand-100">{match.period}</p>}
                </div>
              ),
            )}
          </div>
        ) : match.participants.length === 0 ? (
          <p className="text-brand-200">ยังไม่ระบุทีมที่แข่ง</p>
        ) : (
          <ol className="space-y-2">
            {match.participants.map((p, i) => (
              <li key={p.team_id} className="flex items-center gap-3 rounded-lg bg-white/5 px-3 py-2">
                <span className="w-8 text-right text-lg font-bold tabular-nums text-brand-200">{p.result_rank ?? i + 1}</span>
                <TeamDot team={p.team} size={14} />
                <Link href={`/teams/${p.team_id}`} className="flex-1 font-semibold hover:underline">{p.team?.name}</Link>
                {showScore && (
                  <span className="text-lg font-bold tabular-nums">
                    {p.score} <span className="text-sm text-brand-200">{sport?.scoring_unit}</span>
                  </span>
                )}
              </li>
            ))}
            {match.period && <p className="pt-1 text-sm text-brand-100">{match.period}</p>}
          </ol>
        )}
        {match.notes && <p className="mt-4 text-sm text-brand-100">{match.notes}</p>}
      </section>

      {match.stream_url && <StreamEmbed url={match.stream_url} live={match.status === "live"} />}

      <section>
        <SectionTitle right={<LiveIndicator connected={connected} />}>เหตุการณ์ในการแข่งขัน</SectionTitle>
        {timeline.length === 0 ? (
          <Empty>ยังไม่มีเหตุการณ์</Empty>
        ) : (
          <ol className="space-y-2">
            {timeline.map((e) => (
              <li key={e.id} className="flex items-start gap-3 rounded-xl border border-stone-200 bg-white p-3 text-sm">
                <span className="w-12 shrink-0 text-right font-bold tabular-nums text-stone-500">{e.minute ?? ""}</span>
                <span className="mt-1"><TeamDot team={e.team ? { ...e.team, logo_url: null } : null} size={10} /></span>
                <div className="flex-1">
                  <p className="font-semibold">
                    {e.event_type}
                    {e.points != null && e.points !== 0 && <span className="ml-1 text-emerald-700">+{e.points}</span>}
                  </p>
                  <p className="text-stone-600">
                    {[e.athlete?.full_name, e.team?.name].filter(Boolean).join(" · ")}
                    {e.description && <> — {e.description}</>}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      {roster.length > 0 && (
        <section>
          <SectionTitle>รายชื่อนักกีฬา</SectionTitle>
          <div className="grid gap-4 sm:grid-cols-2">
            {match.participants.map((p) => {
              const players = roster.filter((r) => r.team_id === p.team_id);
              if (!players.length) return null;
              return (
                <div key={p.team_id} className="rounded-xl border border-stone-200 bg-white p-4">
                  <p className="flex items-center gap-2 font-bold">
                    <TeamDot team={p.team} /> {p.team?.name}
                  </p>
                  <RosterList players={players} />
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
