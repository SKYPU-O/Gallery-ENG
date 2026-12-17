import Link from "next/link";
import type { MatchWithDetails } from "@/lib/queries";
import { formatTime } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/format";
import { TeamDot } from "./ui";

const TZ = "Asia/Bangkok";
const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString("th-TH", { timeZone: TZ, day: "numeric", month: "short" });

/** รายการแมตช์ในกล่องเดียว แบ่งแต่ละแมตช์ด้วยเส้นบาง ๆ (wide = จอใหญ่แสดง 2 คอลัมน์) */
export function MatchList({ matches, showDate = false, wide = false }: { matches: MatchWithDetails[]; showDate?: boolean; wide?: boolean }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200">
      <div className={`-mb-px ${wide ? "lg:grid lg:grid-cols-2" : ""}`}>
        {matches.map((m, i) => (
          <div
            key={m.id}
            className={`animate-rise border-b border-stone-100 ${wide ? "lg:odd:border-r" : ""}`}
            style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}
          >
            <MatchCard match={m} showDate={showDate} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** แถวแมตช์แบบกะทัดรัด: ซ้ายเวลา/สถานะ กลางทีม ขวาคะแนน */
export function MatchCard({ match, showDate = false }: { match: MatchWithDetails; showDate?: boolean }) {
  const sport = match.event?.sport;
  const live = match.status === "live";
  const showScore = live || match.status === "finished";
  const ranked = match.participants.some((p) => p.result_rank != null) || match.participants.length > 2;
  const list = ranked ? match.participants.slice(0, 3) : match.participants;

  return (
    <Link
      href={`/matches/${match.id}`}
      className={`group relative flex gap-4 px-4 py-3 transition duration-200 hover:bg-stone-50 hover:pl-5 active:scale-[0.99] ${live ? "bg-red-50/40" : ""}`}
    >
      {live && <span className="absolute inset-y-0 left-0 w-1 bg-red-600" />}

      {/* เวลา / สถานะ */}
      <div className="w-14 shrink-0 pt-0.5 text-center">
        {live ? (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-600" /> สด
          </span>
        ) : match.status === "scheduled" ? (
          <span className="whitespace-nowrap text-sm font-bold tabular-nums text-stone-800">{formatTime(match.scheduled_at).replace(" น.", "")}</span>
        ) : (
          <span
            className={`text-xs font-semibold ${
              match.status === "finished" ? "text-stone-400" : "text-amber-600"
            } ${match.status === "cancelled" ? "line-through" : ""}`}
          >
            {match.status === "finished" ? "จบ" : STATUS_LABEL[match.status]}
          </span>
        )}
        {showDate && match.scheduled_at && (
          <p className="mt-0.5 text-[11px] text-stone-400">{shortDate(match.scheduled_at)}</p>
        )}
        {live && match.period && <p className="mt-0.5 text-[11px] text-red-500">{match.period}</p>}
      </div>

      {/* ทีมและคะแนน */}
      <div className="min-w-0 flex-1">
        <p className="mb-1 flex items-center truncate text-xs text-stone-500">
          {sport?.icon && (
            <span className="mr-1.5 inline-grid h-5 w-5 place-items-center rounded-md bg-stone-100 text-[12px] transition group-hover:scale-110">
              {sport.icon}
            </span>
          )}
          {match.event?.name}
          {match.round ? ` · ${match.round}` : ""}
          {match.stream_url && <span className="ml-1.5 font-semibold text-red-600">● ถ่ายทอดสด</span>}
        </p>
        {match.participants.length === 0 ? (
          <p className="text-sm text-stone-400">ยังไม่ระบุทีม</p>
        ) : (
          <ul className="space-y-0.5">
            {list.map((p, i) => {
              const lost = match.status === "finished" && !ranked && !p.is_winner;
              return (
                <li key={p.team_id} className="flex items-center gap-2 text-[15px]">
                  {ranked && <span className="w-4 text-xs font-bold tabular-nums text-stone-400">{p.result_rank ?? i + 1}</span>}
                  <TeamDot team={p.team} size={10} />
                  <span className={`flex-1 truncate ${p.is_winner || p.result_rank === 1 ? "font-bold" : ""} ${lost ? "text-stone-400" : ""}`}>
                    {p.team?.name}
                  </span>
                  {showScore && (
                    <span
                      key={`${match.id}-${p.team_id}-${p.score}`}
                      className={`font-display inline-block min-w-6 rounded px-1 text-right font-bold tabular-nums ${live ? "animate-[pop_0.5s_ease-out,flash_1.2s_ease-out] text-red-600" : ""} ${live ? "text-red-600" : lost ? "text-stone-400" : "text-stone-900"}`}
                    >
                      {p.score}
                      {ranked && sport?.scoring_unit ? <span className="ml-0.5 text-xs font-normal">{sport.scoring_unit}</span> : null}
                    </span>
                  )}
                </li>
              );
            })}
            {ranked && match.participants.length > 3 && (
              <li className="pl-6 text-xs text-stone-400">และอีก {match.participants.length - 3} สี</li>
            )}
          </ul>
        )}
        {match.venue && <p className="mt-1 truncate text-xs text-stone-400">{match.venue}</p>}
      </div>
    </Link>
  );
}
