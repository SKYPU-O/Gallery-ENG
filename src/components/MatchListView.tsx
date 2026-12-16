"use client";

import { useState } from "react";
import { useLiveQuery } from "@/hooks/useLiveQuery";
import { fetchMatches, type MatchWithDetails } from "@/lib/queries";
import type { MatchStatus } from "@/lib/database.types";
import { dayKey, formatDate } from "@/lib/format";
import { MatchCard } from "./MatchCard";
import { TeamFilter, filterByTeam } from "./TeamFilter";
import { useMyTeam } from "@/hooks/useMyTeam";
import { Empty, ErrorBox, LiveIndicator, Loading } from "./ui";

type Props = {
  title: string;
  description: string;
  statuses: MatchStatus[];
  ascending: boolean;
  emptyText: string;
};

export function MatchListView({ title, description, statuses, ascending, emptyText }: Props) {
  const { data, error, loading, connected } = useLiveQuery(
    () => fetchMatches({ status: statuses, ascending }),
    `list-${statuses.join(",")}`,
  );
  const [sportId, setSportId] = useState<number | "all">("all");
  const [myTeam] = useMyTeam();

  const sports = new Map<number, { name: string; icon: string | null }>();
  data?.forEach((m) => m.event?.sport && sports.set(m.event.sport.id, m.event.sport));

  const filtered = filterByTeam(data ?? [], myTeam).filter((m) => sportId === "all" || m.event?.sport_id === sportId);
  const groups = new Map<string, MatchWithDetails[]>();
  for (const m of filtered) {
    const k = dayKey(m.scheduled_at);
    groups.set(k, [...(groups.get(k) ?? []), m]);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">{title}</h1>
          <p className="text-sm text-slate-500">{description}</p>
        </div>
        <LiveIndicator connected={connected} />
      </div>

      <TeamFilter />

      {sports.size > 1 && (
        <div className="flex flex-wrap gap-2">
          <FilterChip active={sportId === "all"} onClick={() => setSportId("all")}>
            ทุกกีฬา
          </FilterChip>
          {[...sports.entries()].map(([id, s]) => (
            <FilterChip key={id} active={sportId === id} onClick={() => setSportId(id)}>
              {s.icon} {s.name}
            </FilterChip>
          ))}
        </div>
      )}

      {error && <ErrorBox message={error} />}
      {loading ? (
        <Loading />
      ) : filtered.length === 0 ? (
        <Empty>{emptyText}</Empty>
      ) : (
        [...groups.entries()].map(([day, matches]) => (
          <section key={day}>
            <h2 className="mb-2 text-sm font-bold text-slate-600">
              {day === "ไม่ระบุ" ? "ยังไม่กำหนดวัน" : formatDate(matches[0].scheduled_at)}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {matches.map((m) => (
                <MatchCard key={m.id} match={m} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-sm transition ${
        active ? "border-brand-800 bg-brand-800 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-slate-500"
      }`}
    >
      {children}
    </button>
  );
}
