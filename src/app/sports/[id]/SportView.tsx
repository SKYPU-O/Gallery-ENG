"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useLiveQuery, useQuery } from "@/hooks/useLiveQuery";
import { supabase } from "@/lib/supabase";
import { fetchMatches } from "@/lib/queries";
import type { Sport, SportEvent } from "@/lib/database.types";
import { MatchCard } from "@/components/MatchCard";
import { Empty, ErrorBox, LiveIndicator, Loading, SectionTitle } from "@/components/ui";

export function SportView() {
  const { id } = useParams<{ id: string }>();
  const sportId = Number(id);

  const sport = useQuery(async () => {
    const { data, error } = await supabase.from("sports").select("*, events(*)").eq("id", sportId).maybeSingle();
    if (error) throw error;
    return data as (Sport & { events: SportEvent[] }) | null;
  }, `sport-${sportId}`);

  const matches = useLiveQuery(async () => {
    const all = await fetchMatches({});
    return all.filter((m) => m.event?.sport_id === sportId);
  }, `sport-matches-${sportId}`);

  if (sport.error) return <ErrorBox message={sport.error} />;
  if (sport.loading) return <Loading />;
  if (!sport.data) return <Empty>ไม่พบชนิดกีฬานี้</Empty>;

  const live = matches.data?.filter((m) => m.status === "live") ?? [];
  const upcoming = matches.data?.filter((m) => m.status === "scheduled" || m.status === "postponed") ?? [];
  const finished = (matches.data?.filter((m) => m.status === "finished") ?? []).reverse();

  return (
    <div className="space-y-8">
      <div>
        <Link href="/sports" className="text-sm text-slate-500 hover:underline">← รายการแข่งขัน</Link>
        <h1 className="mt-1 text-2xl font-extrabold">
          {sport.data.icon} {sport.data.name}
        </h1>
        <div className="mt-3 flex flex-wrap gap-2">
          {sport.data.events.map((e) => (
            <Link key={e.id} href={`/events/${e.id}`} className="rounded-full border border-slate-300 bg-white px-3 py-1 text-sm hover:border-slate-500">
              {e.name}
              {e.category ? ` · ${e.category}` : ""}
            </Link>
          ))}
        </div>
      </div>

      {matches.error && <ErrorBox message={matches.error} />}
      {[
        { title: "กำลังแข่งขัน", list: live, empty: "ไม่มีการแข่งขันที่กำลังแข่ง" },
        { title: "ตารางการแข่งขัน", list: upcoming, empty: "ไม่มีการแข่งขันที่รอแข่ง" },
        { title: "ผลการแข่งขัน", list: finished, empty: "ยังไม่มีผลการแข่งขัน" },
      ].map((s, i) => (
        <section key={s.title}>
          <SectionTitle right={i === 0 ? <LiveIndicator connected={matches.connected} /> : undefined}>{s.title}</SectionTitle>
          {matches.loading ? (
            <Loading />
          ) : s.list.length === 0 ? (
            <Empty>{s.empty}</Empty>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {s.list.map((m) => (
                <MatchCard key={m.id} match={m} showDate />
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
