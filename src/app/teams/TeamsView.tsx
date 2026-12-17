"use client";

import Link from "next/link";
import { useQuery } from "@/hooks/useLiveQuery";
import { supabase } from "@/lib/supabase";
import type { Team } from "@/lib/database.types";
import { Empty, ErrorBox, Loading, TeamDot } from "@/components/ui";

export function TeamsView() {
  const { data, error, loading } = useQuery(async () => {
    const { data, error } = await supabase.from("teams").select("*, athletes(count)").order("name");
    if (error) throw error;
    return data as (Team & { athletes: { count: number }[] })[];
  }, "teams");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">ทีม</h1>
        <p className="text-sm text-stone-500">ทีมที่เข้าร่วมการแข่งขันและสมาชิกในทีม</p>
      </div>
      {error && <ErrorBox message={error} />}
      {loading ? (
        <Loading />
      ) : data!.length === 0 ? (
        <Empty>ยังไม่มีทีม</Empty>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data!.map((t) => (
            <Link
              key={t.id}
              href={`/teams/${t.id}`}
              className="flex items-center gap-3 rounded-xl border border-stone-200 bg-white p-4 hover:shadow-md"
              style={{ borderLeft: `6px solid ${t.color ?? "#94a3b8"}` }}
            >
              <TeamDot team={t} size={18} />
              <div>
                <p className="font-bold">{t.name}</p>
                <p className="text-xs text-stone-500">สมาชิก {t.athletes[0]?.count ?? 0} คน</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
