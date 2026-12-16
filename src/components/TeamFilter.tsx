"use client";

import { useQuery } from "@/hooks/useLiveQuery";
import { useMyTeam } from "@/hooks/useMyTeam";
import { supabase } from "@/lib/supabase";
import type { Team } from "@/lib/database.types";
import type { MatchWithDetails } from "@/lib/queries";
import { TeamDot } from "./ui";

async function loadTeams() {
  const { data, error } = await supabase.from("teams").select("*").order("id");
  if (error) throw error;
  return data as Team[];
}

/** แถบเลือก "สีของฉัน" เพื่อดูเฉพาะแมตช์ของสีนั้น */
export function TeamFilter() {
  const { data: teams } = useQuery(loadTeams, "team-filter");
  const [myTeam, setMyTeam] = useMyTeam();
  if (!teams?.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-semibold text-slate-600">สีของฉัน:</span>
      <button
        onClick={() => setMyTeam(null)}
        className={`rounded-full border px-3 py-1 text-sm ${myTeam == null ? "border-brand-800 bg-brand-800 text-white" : "border-slate-300 bg-white"}`}
      >
        ทุกสี
      </button>
      {teams.map((t) => (
        <button
          key={t.id}
          onClick={() => setMyTeam(t.id)}
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm ${
            myTeam === t.id ? "border-brand-800 bg-brand-50 font-semibold text-brand-900" : "border-slate-300 bg-white"
          }`}
          style={myTeam === t.id ? { borderColor: t.color ?? undefined } : undefined}
        >
          <TeamDot team={t} size={10} /> {t.name}
        </button>
      ))}
    </div>
  );
}

export function filterByTeam(matches: MatchWithDetails[], teamId: number | null) {
  return teamId == null ? matches : matches.filter((m) => m.participants.some((p) => p.team_id === teamId));
}
