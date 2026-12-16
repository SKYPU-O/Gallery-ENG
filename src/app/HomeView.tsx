"use client";

import Link from "next/link";
import { useLiveQuery, useQuery } from "@/hooks/useLiveQuery";
import { fetchMatches } from "@/lib/queries";
import { dayKey, todayKey } from "@/lib/format";
import { supabase } from "@/lib/supabase";
import type { Sport } from "@/lib/database.types";
import { MatchCard } from "@/components/MatchCard";
import { fetchStandings } from "@/lib/standings";
import { TeamFilter, filterByTeam } from "@/components/TeamFilter";
import { useMyTeam } from "@/hooks/useMyTeam";
import { Empty, ErrorBox, LiveIndicator, Loading, SectionTitle, TeamDot } from "@/components/ui";

async function loadHome() {
  const [live, upcoming, recent] = await Promise.all([
    fetchMatches({ status: ["live"] }),
    fetchMatches({ status: ["scheduled", "postponed"], limit: 30 }),
    fetchMatches({ status: ["finished"], ascending: false, limit: 30 }),
  ]);
  const today = todayKey();
  return {
    live,
    today: upcoming.filter((m) => dayKey(m.scheduled_at) === today),
    next: upcoming.filter((m) => dayKey(m.scheduled_at) !== today),
    recent,
  };
}

export function HomeView() {
  const { data: raw, error, loading, connected } = useLiveQuery(loadHome, "home");
  const [myTeam] = useMyTeam();
  const data = raw && {
    live: filterByTeam(raw.live, myTeam),
    today: filterByTeam(raw.today, myTeam),
    next: filterByTeam(raw.next, myTeam).slice(0, 6),
    recent: filterByTeam(raw.recent, myTeam).slice(0, 6),
  };
  const standings = useLiveQuery(fetchStandings, "home-standings");
  const sports = useQuery(async () => {
    const { data, error } = await supabase.from("sports").select("*").order("name");
    if (error) throw error;
    return data as Sport[];
  }, "sports");

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-950 via-brand-800 to-brand-600 p-6 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="" aria-hidden className="pointer-events-none absolute -right-8 -bottom-10 h-56 w-56 opacity-15 brightness-0 invert" />
        <h1 className="relative text-2xl font-extrabold sm:text-3xl">ผลการแข่งขันสด</h1>
        <p className="relative mt-1 text-sm text-brand-100">
          ติดตามคะแนนแบบเรียลไทม์ ตารางการแข่งขัน และผลการแข่งขันทุกชนิดกีฬา
        </p>
        {sports.data && sports.data.length > 0 && (
          <div className="relative mt-4 flex flex-wrap gap-2">
            {sports.data.map((s) => (
              <Link
                key={s.id}
                href={`/sports/${s.id}`}
                className="rounded-full bg-white/10 px-3 py-1 text-sm hover:bg-white/20"
              >
                {s.icon} {s.name}
              </Link>
            ))}
          </div>
        )}
      </section>

      {error && <ErrorBox message={error} />}

      {standings.data && standings.data.overall.length > 0 && (
        <section>
          <SectionTitle right={<Link href="/standings" className="text-sm font-semibold text-brand-700 hover:underline">ตารางคะแนนแต่ละกีฬา →</Link>}>
            คะแนนรวมแต่ละสี
          </SectionTitle>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {standings.data.overall.map((r, i) => (
              <Link
                key={r.team.id}
                href="/standings"
                className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:shadow-md"
                style={{ borderTop: `6px solid ${r.team.color ?? "#94a3b8"}` }}
              >
                <p className="text-xs font-semibold text-slate-400">อันดับ {i + 1}</p>
                <p className="mt-1 flex items-center gap-2 font-bold">
                  <TeamDot team={r.team} /> {r.team.name}
                </p>
                <p className="mt-1 text-3xl font-extrabold tabular-nums text-brand-800">
                  {r.points} <span className="text-sm font-semibold text-slate-400">คะแนน</span>
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <TeamFilter />

      <section>
        <SectionTitle right={<LiveIndicator connected={connected} />}>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-600" /> กำลังแข่งขันตอนนี้
          </span>
        </SectionTitle>
        {loading ? (
          <Loading />
        ) : data!.live.length === 0 ? (
          <Empty>ขณะนี้ไม่มีการแข่งขันที่กำลังแข่งอยู่</Empty>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {data!.live.map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </div>
        )}
      </section>

      <section>
        <SectionTitle right={<Link href="/schedule" className="text-sm font-semibold text-brand-700 hover:underline">ดูตารางทั้งหมด →</Link>}>
          แข่งวันนี้
        </SectionTitle>
        {loading ? (
          <Loading />
        ) : data!.today.length === 0 ? (
          <Empty>วันนี้ไม่มีการแข่งขันที่รอแข่ง</Empty>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {data!.today.map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </div>
        )}
      </section>

      {data && data.next.length > 0 && (
        <section>
          <SectionTitle>นัดถัดไป</SectionTitle>
          <div className="grid gap-3 sm:grid-cols-2">
            {data.next.map((m) => (
              <MatchCard key={m.id} match={m} showDate />
            ))}
          </div>
        </section>
      )}

      <section>
        <SectionTitle right={<Link href="/results" className="text-sm font-semibold text-brand-700 hover:underline">ผลทั้งหมด →</Link>}>
          ผลการแข่งขันล่าสุด
        </SectionTitle>
        {loading ? (
          <Loading />
        ) : data!.recent.length === 0 ? (
          <Empty>ยังไม่มีผลการแข่งขัน</Empty>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {data!.recent.map((m) => (
              <MatchCard key={m.id} match={m} showDate />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
