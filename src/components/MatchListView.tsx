"use client";

import { useState } from "react";
import { useLiveQuery } from "@/hooks/useLiveQuery";
import { fetchMatches, type MatchWithDetails } from "@/lib/queries";
import type { MatchStatus } from "@/lib/database.types";
import { dayKey, formatDate } from "@/lib/format";
import { MatchList } from "./MatchCard";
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
          <p className="text-sm text-stone-500">{description}</p>
        </div>
        <LiveIndicator connected={connected} />
      </div>

      <div className="space-y-2">
        <TeamFilter />
        {sports.size > 1 && (
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4">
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
      </div>

      {error && <ErrorBox message={error} />}
      {loading ? (
        <Loading />
      ) : filtered.length === 0 ? (
        <Empty>{emptyText}</Empty>
      ) : (
        [...groups.entries()].map(([day, matches]) => (
          <section key={day}>
            <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-stone-500">
              {day === "ไม่ระบุ" ? "ยังไม่กำหนดวัน" : formatDate(matches[0].scheduled_at)}
            </h2>
            <MatchList matches={matches} wide />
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
      className={`whitespace-nowrap rounded-full px-3 py-1 text-sm transition ${
        active ? "bg-brand-800 font-semibold text-white" : "text-stone-600 hover:bg-stone-200/60"
      }`}
    >
      {children}
    </button>
  );
}
