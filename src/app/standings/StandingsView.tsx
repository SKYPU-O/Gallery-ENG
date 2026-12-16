"use client";

import Link from "next/link";
import { useState } from "react";
import { useLiveQuery } from "@/hooks/useLiveQuery";
import { fetchStandings, POINTS } from "@/lib/standings";
import { StandingsTable } from "@/components/StandingsTable";
import { Empty, ErrorBox, LiveIndicator, Loading, SectionTitle, TeamDot } from "@/components/ui";

export function StandingsView() {
  const { data, error, loading, connected } = useLiveQuery(fetchStandings, "standings");
  const [sportId, setSportId] = useState<number | "all">("all");

  if (error) return <ErrorBox message={error} />;
  if (loading) return <Loading />;
  const { sports, overall, teams } = data!;
  const shown = sports.filter((s) => sportId === "all" || s.sport.id === sportId);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">ตารางคะแนน</h1>
          <p className="text-sm text-slate-500">
            คะแนนแต่ละสี แยกตามกีฬาและรายการ (ชนะ {POINTS.win} คะแนน เสมอ {POINTS.draw} คะแนน นับเฉพาะแมตช์ที่จบแล้ว)
          </p>
        </div>
        <LiveIndicator connected={connected} />
      </div>

      {teams.length === 0 ? (
        <Empty>ยังไม่มีทีม</Empty>
      ) : (
        <>
          <section>
            <SectionTitle>คะแนนรวมทุกกีฬา</SectionTitle>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {overall.map((r, i) => (
                <div
                  key={r.team.id}
                  className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
                  style={{ borderTop: `6px solid ${r.team.color ?? "#94a3b8"}` }}
                >
                  <p className="text-xs font-semibold text-slate-400">อันดับ {i + 1}</p>
                  <p className="mt-1 flex items-center gap-2 font-bold">
                    <TeamDot team={r.team} /> {r.team.name}
                  </p>
                  <p className="mt-2 text-3xl font-extrabold tabular-nums text-brand-800">{r.points}</p>
                  <p className="text-xs text-slate-500">
                    ชนะ {r.wins} · เสมอ {r.draws} · แพ้ {r.losses}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <SectionTitle>คะแนนรวมแยกตามกีฬา</SectionTitle>
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-sm">
                <thead className="bg-brand-50 text-brand-900">
                  <tr>
                    <th className="px-3 py-2 text-left">สี</th>
                    {sports.map((s) => (
                      <th key={s.sport.id} className="whitespace-nowrap px-3 py-2 text-center">
                        {s.sport.icon} {s.sport.name}
                      </th>
                    ))}
                    <th className="px-3 py-2 text-center">รวม</th>
                  </tr>
                </thead>
                <tbody>
                  {overall.map((r) => (
                    <tr key={r.team.id} className="border-t border-slate-100">
                      <td className="px-3 py-2">
                        <span className="flex items-center gap-2 font-semibold">
                          <TeamDot team={r.team} /> {r.team.name}
                        </span>
                      </td>
                      {sports.map((s) => (
                        <td key={s.sport.id} className="px-3 py-2 text-center tabular-nums">
                          {s.rows.find((x) => x.team.id === r.team.id)?.points ?? 0}
                        </td>
                      ))}
                      <td className="px-3 py-2 text-center text-base font-extrabold tabular-nums text-brand-800">{r.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="flex flex-wrap gap-2">
            <Chip active={sportId === "all"} onClick={() => setSportId("all")}>ทุกกีฬา</Chip>
            {sports.map((s) => (
              <Chip key={s.sport.id} active={sportId === s.sport.id} onClick={() => setSportId(s.sport.id)}>
                {s.sport.icon} {s.sport.name}
              </Chip>
            ))}
          </div>

          {shown.map((s) => (
            <section key={s.sport.id} className="space-y-4">
              <SectionTitle>
                {s.sport.icon} {s.sport.name}
              </SectionTitle>
              <div className="grid gap-4 lg:grid-cols-2">
                {s.events.map((e) => (
                  <div key={e.event.id}>
                    <Link href={`/events/${e.event.id}`} className="mb-2 inline-block font-bold hover:text-brand-700">
                      {e.event.name} →
                    </Link>
                    <StandingsTable rows={e.rows} compact />
                  </div>
                ))}
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-sm transition ${
        active ? "border-brand-800 bg-brand-800 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-brand-400"
      }`}
    >
      {children}
    </button>
  );
}
