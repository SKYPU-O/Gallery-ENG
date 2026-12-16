"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useLiveQuery, useQuery } from "@/hooks/useLiveQuery";
import { supabase } from "@/lib/supabase";
import { MATCH_SELECT, sortParticipants, type MatchWithDetails } from "@/lib/queries";
import type { Athlete, Sport, SportEvent, Team } from "@/lib/database.types";
import { MatchCard } from "@/components/MatchCard";
import { RosterList, type RosterRow } from "@/components/RosterList";
import { Empty, ErrorBox, LiveIndicator, Loading, SectionTitle, TeamDot } from "@/components/ui";

type RosterWithEvent = RosterRow & { event: (SportEvent & { sport: Sport | null }) | null };

export function TeamView() {
  const { id } = useParams<{ id: string }>();
  const teamId = Number(id);

  const info = useQuery(async () => {
    const [team, athletes, rosters] = await Promise.all([
      supabase.from("teams").select("*").eq("id", teamId).maybeSingle(),
      supabase.from("athletes").select("*").eq("team_id", teamId).order("full_name"),
      supabase
        .from("event_rosters")
        .select("*, athlete:athletes(*), team:teams(*), event:events(*, sport:sports(*))")
        .eq("team_id", teamId),
    ]);
    if (team.error) throw team.error;
    if (athletes.error) throw athletes.error;
    if (rosters.error) throw rosters.error;
    return {
      team: team.data as Team | null,
      athletes: athletes.data as Athlete[],
      rosters: rosters.data as RosterWithEvent[],
    };
  }, `team-${teamId}`);

  const matches = useLiveQuery(async () => {
    const { data: ids, error: e1 } = await supabase.from("match_participants").select("match_id").eq("team_id", teamId);
    if (e1) throw e1;
    if (!ids.length) return [];
    const { data, error } = await supabase
      .from("matches")
      .select(MATCH_SELECT)
      .in("id", ids.map((r) => r.match_id))
      .order("scheduled_at", { ascending: true, nullsFirst: false });
    if (error) throw error;
    return (data as unknown as MatchWithDetails[]).map(sortParticipants);
  }, `team-matches-${teamId}`);

  if (info.error) return <ErrorBox message={info.error} />;
  if (info.loading) return <Loading />;
  const { team, athletes, rosters } = info.data!;
  if (!team) return <Empty>ไม่พบทีมนี้</Empty>;

  const byEvent = new Map<number, { event: RosterWithEvent["event"]; players: RosterRow[] }>();
  for (const r of rosters) {
    const g = byEvent.get(r.event_id) ?? { event: r.event, players: [] };
    g.players.push(r);
    byEvent.set(r.event_id, g);
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3 rounded-2xl bg-white p-5 shadow-sm" style={{ borderLeft: `8px solid ${team.color ?? "#94a3b8"}` }}>
        <TeamDot team={team} size={24} />
        <div>
          <Link href="/teams" className="text-sm text-slate-500 hover:underline">← ทีมทั้งหมด</Link>
          <h1 className="text-2xl font-extrabold">{team.name}</h1>
          <p className="text-sm text-slate-500">สมาชิก {athletes.length} คน · ลงแข่ง {byEvent.size} รายการ</p>
        </div>
      </div>

      <section>
        <SectionTitle>นักกีฬาแยกตามรายการที่แข่ง</SectionTitle>
        {byEvent.size === 0 ? (
          <Empty>ยังไม่มีการลงทะเบียนนักกีฬาในรายการแข่งขัน</Empty>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {[...byEvent.entries()].map(([eventId, g]) => (
              <div key={eventId} className="rounded-xl border border-slate-200 bg-white p-4">
                <Link href={`/events/${eventId}`} className="font-bold hover:text-brand-700">
                  {g.event?.sport?.icon} {g.event?.sport?.name} · {g.event?.name}
                  {g.event?.category ? ` (${g.event.category})` : ""}
                </Link>
                <RosterList players={g.players} />
              </div>
            ))}
          </div>
        )}
      </section>

      {athletes.length > 0 && (
        <section>
          <SectionTitle>สมาชิกทั้งหมด</SectionTitle>
          <div className="flex flex-wrap gap-2">
            {athletes.map((a) => (
              <span key={a.id} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-sm">
                {a.full_name}
                {a.nickname && <span className="text-slate-400"> ({a.nickname})</span>}
              </span>
            ))}
          </div>
        </section>
      )}

      <section>
        <SectionTitle right={<LiveIndicator connected={matches.connected} />}>การแข่งขันของทีม</SectionTitle>
        {matches.error && <ErrorBox message={matches.error} />}
        {matches.loading ? (
          <Loading />
        ) : matches.data!.length === 0 ? (
          <Empty>ยังไม่มีการแข่งขัน</Empty>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {matches.data!.map((m) => (
              <MatchCard key={m.id} match={m} showDate />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
