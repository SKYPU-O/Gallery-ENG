"use client";

import { useState } from "react";
import { useLiveQuery } from "@/hooks/useLiveQuery";
import { supabase } from "@/lib/supabase";
import type { Athlete, Sport, Team } from "@/lib/database.types";
import { Empty, ErrorBox, LiveIndicator, Loading, SectionTitle, TeamDot } from "@/components/ui";

type Row = {
  athlete_id: number;
  event_type: string;
  points: number | null;
  athlete: Pick<Athlete, "id" | "full_name" | "nickname"> | null;
  team: Pick<Team, "id" | "name" | "color" | "logo_url"> | null;
  match: { event: { id: number; name: string; sport: Pick<Sport, "id" | "name" | "icon" | "scoring_unit"> | null } | null } | null;
};

type Leader = {
  athlete: NonNullable<Row["athlete"]>;
  team: Row["team"];
  points: number;
  count: number;
  byType: Map<string, number>;
};

async function load() {
  const { data, error } = await supabase
    .from("match_events")
    .select(
      "athlete_id, event_type, points, athlete:athletes(id, full_name, nickname), team:teams(id, name, color, logo_url), match:matches(event:events(id, name, sport:sports(id, name, icon, scoring_unit)))",
    )
    .not("athlete_id", "is", null);
  if (error) throw error;
  const rows = data as unknown as Row[];

  const sports = new Map<number, { sport: NonNullable<NonNullable<NonNullable<Row["match"]>["event"]>["sport"]>; leaders: Map<number, Leader> }>();
  for (const r of rows) {
    const sport = r.match?.event?.sport;
    if (!sport || !r.athlete) continue;
    const g = sports.get(sport.id) ?? { sport, leaders: new Map() };
    const l = g.leaders.get(r.athlete.id) ?? { athlete: r.athlete, team: r.team, points: 0, count: 0, byType: new Map() };
    l.points += r.points ?? 0;
    l.count += 1;
    l.byType.set(r.event_type, (l.byType.get(r.event_type) ?? 0) + 1);
    g.leaders.set(r.athlete.id, l);
    sports.set(sport.id, g);
  }
  return [...sports.values()]
    .sort((a, b) => a.sport.id - b.sport.id)
    .map((g) => ({
      sport: g.sport,
      leaders: [...g.leaders.values()].sort((a, b) => b.points - a.points || b.count - a.count).slice(0, 10),
    }));
}

export function StatsView() {
  const { data, error, loading, connected } = useLiveQuery(load, "stats");
  const [sportId, setSportId] = useState<number | "all">("all");
  if (error) return <ErrorBox message={error} />;
  if (loading) return <Loading />;
  const shown = data!.filter((g) => sportId === "all" || g.sport.id === sportId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">สถิตินักกีฬา</h1>
          <p className="text-sm text-stone-500">อันดับนักกีฬาที่ทำแต้มมากที่สุดในแต่ละกีฬา นับจากเหตุการณ์ที่บันทึกในแต่ละแมตช์</p>
        </div>
        <LiveIndicator connected={connected} />
      </div>

      {data!.length === 0 ? (
        <Empty>ยังไม่มีสถิติ ผู้ดูแลบันทึกได้ในหน้าผู้ดูแล โดยเลือกชื่อนักกีฬาตอนเพิ่มเหตุการณ์ เช่น ทำประตู</Empty>
      ) : (
        <>
          {data!.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {[{ id: "all" as const, label: "ทุกกีฬา" }, ...data!.map((g) => ({ id: g.sport.id, label: `${g.sport.icon ?? ""} ${g.sport.name}` }))].map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSportId(c.id)}
                  className={`rounded-full border px-3 py-1 text-sm ${sportId === c.id ? "border-brand-800 bg-brand-800 text-white" : "border-stone-300 bg-white"}`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          )}
          {shown.map((g) => (
            <section key={g.sport.id}>
              <SectionTitle>
                {g.sport.icon} {g.sport.name}
              </SectionTitle>
              <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
                <table className="w-full text-sm">
                  <thead className="bg-brand-50 text-brand-900">
                    <tr>
                      <th className="px-3 py-2 text-left">#</th>
                      <th className="px-3 py-2 text-left">นักกีฬา</th>
                      <th className="px-3 py-2 text-left">สี</th>
                      <th className="px-3 py-2 text-left">ผลงาน</th>
                      <th className="px-3 py-2 text-center">{g.sport.scoring_unit ?? "แต้ม"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {g.leaders.map((l, i) => (
                      <tr key={l.athlete.id} className={`border-t border-stone-100 ${i === 0 ? "bg-amber-50/60" : ""}`}>
                        <td className="px-3 py-2 font-bold text-stone-400">{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}</td>
                        <td className="px-3 py-2 font-semibold">
                          {l.athlete.full_name}
                          {l.athlete.nickname && <span className="font-normal text-stone-400"> ({l.athlete.nickname})</span>}
                        </td>
                        <td className="px-3 py-2">
                          <span className="flex items-center gap-1.5">
                            <TeamDot team={l.team} size={10} /> {l.team?.name}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-stone-600">
                          {[...l.byType.entries()].map(([t, n]) => `${t} ${n}`).join(" · ")}
                        </td>
                        <td className="px-3 py-2 text-center text-base font-extrabold tabular-nums text-brand-800">{l.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
