"use client";

import Link from "next/link";
import { useLiveQuery } from "@/hooks/useLiveQuery";
import { fetchMatches } from "@/lib/queries";
import { dayKey, todayKey } from "@/lib/format";
import { MatchList } from "@/components/MatchCard";
import { fetchStandings } from "@/lib/standings";
import { TeamFilter, filterByTeam } from "@/components/TeamFilter";
import { useMyTeam } from "@/hooks/useMyTeam";
import { ErrorBox, LiveIndicator, Loading, SectionTitle } from "@/components/ui";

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

const MoreLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className="text-sm font-semibold text-brand-700 hover:underline">
    {children}
  </Link>
);

export function HomeView() {
  const { data: raw, error, loading, connected } = useLiveQuery(loadHome, "home");
  const [myTeam] = useMyTeam();
  const data = raw && {
    live: filterByTeam(raw.live, myTeam),
    today: filterByTeam(raw.today, myTeam),
    next: filterByTeam(raw.next, myTeam).slice(0, 5),
    recent: filterByTeam(raw.recent, myTeam).slice(0, 5),
  };
  const standings = useLiveQuery(fetchStandings, "home-standings");
  const overall = standings.data?.overall ?? [];
  const top = overall[0]?.points ?? 0;

  return (
    <div className="space-y-7">
      {/* คะแนนรวมแต่ละสี */}
      {overall.length > 0 && (
        <section className="animate-rise rounded-3xl bg-gradient-to-br from-brand-900 to-brand-700 p-5 text-white">
          <div className="mb-3 flex items-center justify-between">
            <h1 className="text-lg font-extrabold">คะแนนรวมแต่ละสี</h1>
            <Link href="/standings" className="text-xs font-semibold text-brand-100 hover:text-white">
              ดูแยกกีฬา →
            </Link>
          </div>
          <ol className="space-y-2">
            {overall.map((r, i) => (
              <li key={r.team.id} className="flex items-center gap-3 transition-all duration-500">
                <span className="w-4 text-sm font-bold tabular-nums text-brand-200">{i + 1}</span>
                <span className="w-14 shrink-0 text-sm font-semibold">{r.team.name}</span>
                <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
                  <span
                    className="block h-full origin-left animate-grow rounded-full transition-[width] duration-700"
                    style={{ width: `${top ? Math.max(4, (r.points / top) * 100) : 4}%`, background: r.team.color ?? "#fff" }}
                  />
                </span>
                <span key={r.points} className="font-display inline-block w-10 animate-pop text-right text-lg font-bold tabular-nums">{r.points}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {error && <ErrorBox message={error} />}

      <TeamFilter />

      {loading ? (
        <Loading />
      ) : (
        <>
          {data!.live.length > 0 && (
            <section>
              <SectionTitle right={<LiveIndicator connected={connected} />}>
                <span className="inline-flex items-center gap-2 text-red-600">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-red-600" /> กำลังแข่งขัน
                </span>
              </SectionTitle>
              <MatchList matches={data!.live} />
            </section>
          )}

          <section>
            <SectionTitle right={<MoreLink href="/schedule">ตารางทั้งหมด</MoreLink>}>แข่งวันนี้</SectionTitle>
            {data!.today.length === 0 ? (
              <p className="rounded-2xl bg-white px-4 py-5 text-sm text-stone-500 ring-1 ring-stone-200">
                วันนี้ไม่มีแมตช์ที่รอแข่ง
              </p>
            ) : (
              <MatchList matches={data!.today} />
            )}
          </section>

          {data!.next.length > 0 && (
            <section>
              <SectionTitle>นัดถัดไป</SectionTitle>
              <MatchList matches={data!.next} showDate />
            </section>
          )}

          {data!.recent.length > 0 && (
            <section>
              <SectionTitle right={<MoreLink href="/results">ผลทั้งหมด</MoreLink>}>ผลล่าสุด</SectionTitle>
              <MatchList matches={data!.recent} showDate />
            </section>
          )}
        </>
      )}
    </div>
  );
}
