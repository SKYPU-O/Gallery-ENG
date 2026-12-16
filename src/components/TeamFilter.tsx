"use client";

import { useQuery } from "@/hooks/useLiveQuery";
import { useMyTeam } from "@/hooks/useMyTeam";
import { supabase } from "@/lib/supabase";
import type { Team } from "@/lib/database.types";
import type { MatchWithDetails } from "@/lib/queries";

async function loadTeams() {
  const { data, error } = await supabase.from("teams").select("*").order("id");
  if (error) throw error;
  return data as Team[];
}

/** ปุ่มเลือก "สีของฉัน" แบบกะทัดรัด เพื่อดูเฉพาะแมตช์ของสีนั้น */
export function TeamFilter() {
  const { data: teams } = useQuery(loadTeams, "team-filter");
  const [myTeam, setMyTeam] = useMyTeam();
  if (!teams?.length) return null;
  return (
    <div className="flex items-center gap-1 overflow-x-auto rounded-full bg-white p-1 ring-1 ring-stone-200">
      <button
        onClick={() => setMyTeam(null)}
        className={`whitespace-nowrap rounded-full px-3 py-1 text-sm ${myTeam == null ? "bg-stone-900 font-semibold text-white" : "text-stone-600"}`}
      >
        ทุกสี
      </button>
      {teams.map((t) => {
        const on = myTeam === t.id;
        return (
          <button
            key={t.id}
            onClick={() => setMyTeam(on ? null : t.id)}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-sm ${on ? "font-semibold text-white" : "text-stone-600"}`}
            style={on ? { background: t.color ?? "#57534e" } : undefined}
          >
            {!on && <span className="h-2.5 w-2.5 rounded-full" style={{ background: t.color ?? "#a8a29e" }} />}
            {t.name}
          </button>
        );
      })}
    </div>
  );
}

export function filterByTeam(matches: MatchWithDetails[], teamId: number | null) {
  return teamId == null ? matches : matches.filter((m) => m.participants.some((p) => p.team_id === teamId));
}
