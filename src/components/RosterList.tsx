import type { Athlete, EventRoster, Team } from "@/lib/database.types";

export type RosterRow = EventRoster & { athlete: Athlete | null; team: Team | null };

export function RosterList({ players }: { players: RosterRow[] }) {
  const sorted = [...players].sort(
    (a, b) => Number(b.is_captain) - Number(a.is_captain) || (Number(a.jersey_number) || 999) - (Number(b.jersey_number) || 999),
  );
  return (
    <ul className="mt-2 divide-y divide-slate-100 text-sm">
      {sorted.map((p) => (
        <li key={p.athlete_id} className="flex items-center gap-3 py-1.5">
          <span className="w-8 text-right font-semibold tabular-nums text-slate-400">{p.jersey_number ?? "–"}</span>
          <span className="flex-1">
            {p.athlete?.full_name}
            {p.athlete?.nickname && <span className="text-slate-400"> ({p.athlete.nickname})</span>}
            {p.is_captain && <span className="ml-1.5 rounded bg-amber-100 px-1 text-xs font-bold text-amber-800">กัปตัน</span>}
          </span>
          {p.position && <span className="text-xs text-slate-500">{p.position}</span>}
        </li>
      ))}
    </ul>
  );
}
