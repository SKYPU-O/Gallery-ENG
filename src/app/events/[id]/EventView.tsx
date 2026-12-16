"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useLiveQuery, useQuery } from "@/hooks/useLiveQuery";
import { supabase } from "@/lib/supabase";
import { fetchMatches } from "@/lib/queries";
import type { EventStanding, Sport, SportEvent, Team, Tournament } from "@/lib/database.types";
import { RosterList, type RosterRow } from "@/components/RosterList";
import { MatchCard } from "@/components/MatchCard";
import { Empty, ErrorBox, LiveIndicator, Loading, SectionTitle, TeamDot } from "@/components/ui";


export function EventView() {
  const { id } = useParams<{ id: string }>();
  const eventId = Number(id);

  const info = useQuery(async () => {
    const [ev, roster] = await Promise.all([
      supabase.from("events").select("*, sport:sports(*), tournament:tournaments(*)").eq("id", eventId).maybeSingle(),
      supabase
        .from("event_rosters")
        .select("*, athlete:athletes(*), team:teams(*)")
        .eq("event_id", eventId),
    ]);
    if (ev.error) throw ev.error;
    if (roster.error) throw roster.error;
    return {
      event: ev.data as (SportEvent & { sport: Sport | null; tournament: Tournament | null }) | null,
      roster: roster.data as RosterRow[],
    };
  }, `event-${eventId}`);

  const live = useLiveQuery(async () => {
    const [matches, standings] = await Promise.all([
      fetchMatches({ eventId }),
      supabase.from("event_standings").select("*").eq("event_id", eventId),
    ]);
    if (standings.error) throw standings.error;
    const table = (standings.data as EventStanding[]).sort(
      (a, b) => (b.wins ?? 0) - (a.wins ?? 0) || (b.draws ?? 0) - (a.draws ?? 0) || (b.score_for ?? 0) - (a.score_for ?? 0),
    );
    return { matches, standings: table };
  }, `event-live-${eventId}`);

  if (info.error) return <ErrorBox message={info.error} />;
  if (info.loading) return <Loading />;
  const ev = info.data!.event;
  if (!ev) return <Empty>ไม่พบรายการแข่งขันนี้</Empty>;

  const teams = new Map<number, { team: Team | null; players: RosterRow[] }>();
  for (const r of info.data!.roster) {
    const g = teams.get(r.team_id) ?? { team: r.team, players: [] };
    g.players.push(r);
    teams.set(r.team_id, g);
  }

  return (
    <div className="space-y-8">
      <div>
        {ev.sport && (
          <Link href={`/sports/${ev.sport.id}`} className="text-sm text-slate-500 hover:underline">
            ← {ev.sport.icon} {ev.sport.name}
          </Link>
        )}
        <h1 className="mt-1 text-2xl font-extrabold">
          {ev.name}
          {ev.category && <span className="ml-2 text-base font-semibold text-slate-500">{ev.category}</span>}
        </h1>
        {ev.tournament && <p className="text-sm text-slate-500">{ev.tournament.name}</p>}
      </div>

      {live.error && <ErrorBox message={live.error} />}

      {live.data && live.data.standings.length > 0 && (
        <section>
          <SectionTitle>ตารางคะแนน</SectionTitle>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-3 py-2 text-left">#</th>
                  <th className="px-3 py-2 text-left">ทีม</th>
                  <th className="px-3 py-2 text-center">แข่ง</th>
                  <th className="px-3 py-2 text-center">ชนะ</th>
                  <th className="px-3 py-2 text-center">เสมอ</th>
                  <th className="px-3 py-2 text-center">แพ้</th>
                  <th className="px-3 py-2 text-center">คะแนนรวม</th>
                </tr>
              </thead>
              <tbody>
                {live.data.standings.map((s, i) => (
                  <tr key={s.team_id} className="border-t border-slate-100">
                    <td className="px-3 py-2 font-semibold text-slate-400">{i + 1}</td>
                    <td className="px-3 py-2 font-medium">
                      <Link href={`/teams/${s.team_id}`} className="hover:text-brand-700">{s.team_name}</Link>
                    </td>
                    <td className="px-3 py-2 text-center tabular-nums">{s.played}</td>
                    <td className="px-3 py-2 text-center tabular-nums">{s.wins}</td>
                    <td className="px-3 py-2 text-center tabular-nums">{s.draws}</td>
                    <td className="px-3 py-2 text-center tabular-nums">{s.losses}</td>
                    <td className="px-3 py-2 text-center font-semibold tabular-nums">{s.score_for}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section>
        <SectionTitle right={<LiveIndicator connected={live.connected} />}>การแข่งขัน</SectionTitle>
        {live.loading ? (
          <Loading />
        ) : live.data!.matches.length === 0 ? (
          <Empty>ยังไม่มีแมตช์ในรายการนี้</Empty>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {live.data!.matches.map((m) => (
              <MatchCard key={m.id} match={m} showDate />
            ))}
          </div>
        )}
      </section>

      <section>
        <SectionTitle>รายชื่อนักกีฬาแต่ละทีม</SectionTitle>
        {teams.size === 0 ? (
          <Empty>ยังไม่มีรายชื่อนักกีฬา</Empty>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {[...teams.entries()].map(([teamId, g]) => (
              <div key={teamId} className="rounded-xl border border-slate-200 bg-white p-4">
                <Link href={`/teams/${teamId}`} className="flex items-center gap-2 font-bold hover:text-brand-700">
                  <TeamDot team={g.team} /> {g.team?.name}
                </Link>
                <RosterList players={g.players} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
