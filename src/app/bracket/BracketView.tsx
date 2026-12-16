"use client";

import Link from "next/link";
import { useLiveQuery } from "@/hooks/useLiveQuery";
import { supabase } from "@/lib/supabase";
import { MATCH_SELECT, sortParticipants, type MatchWithDetails } from "@/lib/queries";
import type { Sport, SportEvent } from "@/lib/database.types";
import { bracketLabel } from "@/lib/bracket";
import { formatDateTime } from "@/lib/format";
import { Empty, ErrorBox, LiveIndicator, Loading, SectionTitle, StatusBadge, TeamDot } from "@/components/ui";

async function load() {
  const { data: events, error } = await supabase
    .from("events")
    .select("*, sport:sports(*)")
    .eq("has_bracket", true)
    .order("id");
  if (error) throw error;
  const ids = (events ?? []).map((e) => e.id);
  const { data: matches, error: e2 } = ids.length
    ? await supabase.from("matches").select(MATCH_SELECT).in("event_id", ids).not("bracket_round", "is", null)
    : { data: [], error: null };
  if (e2) throw e2;
  return {
    events: events as (SportEvent & { sport: Sport | null })[],
    matches: (matches as unknown as MatchWithDetails[]).map(sortParticipants),
  };
}

export function BracketView() {
  const { data, error, loading, connected } = useLiveQuery(load, "bracket");
  if (error) return <ErrorBox message={error} />;
  if (loading) return <Loading />;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">สายการแข่งขัน E-SPORT</h1>
          <p className="text-sm text-slate-500">รอบน็อกเอาต์ ผู้ชนะเข้ารอบชิงชนะเลิศ ผู้แพ้ชิงอันดับ 3</p>
        </div>
        <LiveIndicator connected={connected} />
      </div>

      {data!.events.length === 0 && <Empty>ยังไม่มีรายการที่แข่งแบบน็อกเอาต์</Empty>}

      {data!.events.map((ev) => {
        const ms = data!.matches.filter((m) => m.event_id === ev.id);
        const find = (r: number, s: number) => ms.find((m) => m.bracket_round === r && m.bracket_slot === s);
        const champion = find(2, 1)?.status === "finished" ? find(2, 1)!.participants.find((p) => p.is_winner) : undefined;
        return (
          <section key={ev.id}>
            <SectionTitle>
              {ev.sport?.icon} {ev.name}
            </SectionTitle>
            {ms.length === 0 ? (
              <Empty>ยังไม่ได้จัดสายการแข่งขัน</Empty>
            ) : (
              <div className="overflow-x-auto">
                <div className="grid min-w-[640px] grid-cols-[1fr_2.5rem_1fr_1fr] items-center gap-y-4">
                  <div className="space-y-6">
                    <BracketBox match={find(1, 1)} label={bracketLabel(1, 1)} />
                    <BracketBox match={find(1, 2)} label={bracketLabel(1, 2)} />
                  </div>
                  <Connector />
                  <div className="space-y-6">
                    <BracketBox match={find(2, 1)} label={bracketLabel(2, 1)} highlight />
                    <BracketBox match={find(2, 2)} label={bracketLabel(2, 2)} />
                  </div>
                  <div className="flex flex-col items-center justify-center text-center">
                    <span className="text-5xl">🏆</span>
                    <p className="mt-2 text-sm text-slate-500">แชมป์</p>
                    {champion ? (
                      <p className="mt-1 flex items-center gap-2 text-lg font-extrabold text-brand-800">
                        <TeamDot team={champion.team} /> {champion.team?.name}
                      </p>
                    ) : (
                      <p className="mt-1 text-sm text-slate-400">รอผลรอบชิงชนะเลิศ</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

function Connector() {
  return (
    <div className="flex h-full flex-col justify-center" aria-hidden>
      <div className="h-1/2 border-y-2 border-r-2 border-brand-200" />
    </div>
  );
}

function BracketBox({ match, label, highlight }: { match?: MatchWithDetails; label: string; highlight?: boolean }) {
  const inner = (
    <div
      className={`rounded-xl border bg-white p-3 shadow-sm ${
        match?.status === "live" ? "border-red-300 ring-1 ring-red-200" : highlight ? "border-brand-300" : "border-slate-200"
      }`}
    >
      <div className="mb-2 flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-600">{label}</span>
        {match && <StatusBadge status={match.status} />}
      </div>
      {[0, 1].map((i) => {
        const p = match?.participants.find((x) => x.side === i + 1) ?? match?.participants[i];
        const show = match && (match.status === "live" || match.status === "finished");
        return (
          <div key={i} className={`flex items-center gap-2 py-1 text-sm ${p?.is_winner ? "font-bold" : ""}`}>
            {p ? <TeamDot team={p.team} size={10} /> : <span className="h-2.5 w-2.5 rounded-full border border-dashed border-slate-300" />}
            <span className={`flex-1 truncate ${p ? "" : "text-slate-400"}`}>{p?.team?.name ?? "รอผู้ชนะ"}</span>
            {show && p && <span className="tabular-nums">{p.score}</span>}
          </div>
        );
      })}
      {match?.scheduled_at && <p className="mt-1 text-xs text-slate-400">{formatDateTime(match.scheduled_at)}</p>}
    </div>
  );
  return match ? <Link href={`/matches/${match.id}`} className="block hover:opacity-90">{inner}</Link> : inner;
}
