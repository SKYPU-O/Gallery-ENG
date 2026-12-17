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

/** คะแนนเท่ากันได้อันดับเดียวกัน */
const rankOf = (rows: { points: number }[], i: number) => rows.findIndex((r) => r.points === rows[i].points) + 1;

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
      {/* ส่วนหัวพร้อมตราโลโก้ */}
      <section className="relative animate-rise overflow-hidden rounded-3xl bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 p-6 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo.png"
          alt=""
          aria-hidden
          className="pointer-events-none absolute -right-8 -bottom-10 h-56 w-56 animate-float opacity-15 brightness-0 invert"
        />
        <p className="relative inline-flex items-center gap-1.5 text-sm font-semibold text-brand-200"><span className="h-2 w-2 animate-pulse rounded-full bg-red-400" /> ผลการแข่งขันสด</p>
        <h1 className="relative text-3xl font-bold tracking-wide sm:text-4xl">ENGIN-SPORTGAME</h1>
        <p className="relative mt-1 text-sm text-brand-100">ติดตามคะแนนแบบเรียลไทม์ ตารางการแข่งขัน และผลการแข่งขันทุกชนิดกีฬา</p>
      </section>

      {/* คะแนนรวมแต่ละสี */}
      {overall.length > 0 && (
        <section>
          <SectionTitle right={<MoreLink href="/standings">ดูแยกกีฬา</MoreLink>}>คะแนนรวมแต่ละสี</SectionTitle>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {overall.map((r, i) => {
              const color = r.team.color ?? "#a8a29e";
              const rank = rankOf(overall, i);
              const tied = overall.filter((x) => x.points === r.points).length > 1;
              const noScore = top === 0;
              return (
                <Link
                  key={r.team.id}
                  href="/standings"
                  className="group relative animate-rise overflow-hidden rounded-2xl p-4 text-white shadow-md ring-1 ring-white/5 transition duration-200 hover:-translate-y-1 hover:shadow-xl"
                  style={{ background: `linear-gradient(135deg, #0a0a0a 0%, #171717 45%, #5e0001 85%, ${color}66 120%)`, animationDelay: `${i * 70}ms` }}
                >
                  <span className="absolute inset-x-0 top-0 h-1.5" style={{ background: color }} />
                  {/* เลขอันดับตัวใหญ่ */}
                  {!noScore && (
                    <span
                      className="font-display pointer-events-none absolute -top-2 right-2 text-7xl leading-none font-bold opacity-25 transition group-hover:opacity-40"
                      style={{ color }}
                    >
                      {rank}
                    </span>
                  )}
                  <p className="relative text-xs font-medium text-neutral-400">
                    {noScore ? "ยังไม่มีคะแนน" : tied ? `อันดับร่วม ${rank}` : `อันดับ ${rank}`}
                    {!noScore && rank === 1 && " 👑"}
                  </p>
                  <p className="relative mt-1 flex items-center gap-2 text-lg font-bold">
                    <span className="h-3 w-3 rounded-full ring-2 ring-white/20" style={{ background: color }} /> {r.team.name}
                  </p>
                  <p className="relative mt-2 flex items-baseline gap-1.5">
                    <span key={r.points} className="font-display inline-block animate-pop text-4xl font-bold tabular-nums" style={{ color }}>
                      {r.points}
                    </span>
                    <span className="text-sm text-neutral-400">คะแนน</span>
                  </p>
                  {/* แถบเทียบคะแนนกับสีที่นำ */}
                  <span className="relative mt-3 block h-1.5 overflow-hidden rounded-full bg-white/10">
                    <span
                      className="block h-full origin-left animate-grow rounded-full transition-[width] duration-700"
                      style={{ width: `${top && r.points ? Math.max(3, (r.points / top) * 100) : 0}%`, background: color }}
                    />
                  </span>
                  <span className="relative mt-1 block text-[11px] text-neutral-400">
                    {noScore ? "รอผลแมตช์แรก" : rank === 1 ? "นำอยู่" : `ตามหลัง ${top - r.points} คะแนน`}
                  </span>
                </Link>
              );
            })}
          </div>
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
              <MatchList matches={data!.live} wide />
            </section>
          )}

          <div className="grid items-start gap-7 lg:grid-cols-2 lg:gap-8">
            <div className="space-y-7">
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
            </div>
            <div className="space-y-7">
              {data!.recent.length > 0 && (
                <section>
                  <SectionTitle right={<MoreLink href="/results">ผลทั้งหมด</MoreLink>}>ผลล่าสุด</SectionTitle>
                  <MatchList matches={data!.recent} showDate />
                </section>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
