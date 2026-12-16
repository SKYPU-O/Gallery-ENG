import Link from "next/link";
import type { MatchWithDetails } from "@/lib/queries";
import { formatDateTime, formatTime } from "@/lib/format";
import { StatusBadge, TeamDot } from "./ui";

export function MatchCard({ match, showDate = false }: { match: MatchWithDetails; showDate?: boolean }) {
  const sport = match.event?.sport;
  const headToHead = match.participants.length === 2 && match.participants.every((p) => p.result_rank == null);
  const showScore = match.status === "live" || match.status === "finished";

  return (
    <Link
      href={`/matches/${match.id}`}
      className={`block rounded-xl border bg-white p-4 shadow-sm transition hover:shadow-md ${
        match.status === "live" ? "border-red-300 ring-1 ring-red-200" : "border-slate-200"
      }`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span className="font-medium text-slate-700">
          {sport?.icon ? `${sport.icon} ` : ""}
          {sport?.name ?? "กีฬา"} · {match.event?.name}
          {match.event?.category ? ` (${match.event.category})` : ""}
          {match.round ? ` · ${match.round}` : ""}
        </span>
        <StatusBadge status={match.status} />
      </div>

      {match.participants.length === 0 ? (
        <p className="text-sm text-slate-400">ยังไม่ระบุทีมที่แข่ง</p>
      ) : headToHead ? (
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <TeamSide p={match.participants[0]} align="right" />
          <div className="min-w-20 text-center">
            {showScore ? (
              <span className={`text-2xl font-extrabold tabular-nums ${match.status === "live" ? "text-red-600" : "text-slate-900"}`}>
                {match.participants[0].score} - {match.participants[1].score}
              </span>
            ) : (
              <span className="text-sm font-semibold text-slate-500">{formatTime(match.scheduled_at)}</span>
            )}
          </div>
          <TeamSide p={match.participants[1]} align="left" />
        </div>
      ) : (
        <ol className="space-y-1">
          {match.participants.slice(0, 5).map((p, i) => (
            <li key={p.team_id} className="flex items-center gap-2 text-sm">
              <span className="w-6 text-right font-semibold tabular-nums text-slate-400">{p.result_rank ?? i + 1}</span>
              <TeamDot team={p.team} size={10} />
              <span className={`flex-1 truncate ${p.is_winner || p.result_rank === 1 ? "font-bold" : ""}`}>{p.team?.name}</span>
              {showScore && (
                <span className="tabular-nums font-semibold">
                  {p.score} {sport?.scoring_unit ?? ""}
                </span>
              )}
            </li>
          ))}
          {match.participants.length > 5 && (
            <li className="pl-8 text-xs text-slate-400">และอีก {match.participants.length - 5} ทีม</li>
          )}
        </ol>
      )}

      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
        {showDate && <span>🗓 {formatDateTime(match.scheduled_at)}</span>}
        {!showDate && showScore && <span>🕒 {formatTime(match.scheduled_at)}</span>}
        {match.venue && <span>📍 {match.venue}</span>}
        {match.status === "live" && match.period && <span className="font-semibold text-red-600">⏱ {match.period}</span>}
        {match.stream_url && <span className="font-semibold text-red-600">📺 มีถ่ายทอดสด</span>}
      </div>
    </Link>
  );
}

function TeamSide({ p, align }: { p: MatchWithDetails["participants"][number]; align: "left" | "right" }) {
  return (
    <div
      className={`flex min-w-0 items-center gap-2 ${align === "right" ? "justify-end text-right" : "flex-row-reverse justify-end text-left"} ${
        p.is_winner ? "font-bold text-slate-900" : "text-slate-700"
      }`}
    >
      <span className="truncate">{p.team?.short_name || p.team?.name}</span>
      <TeamDot team={p.team} />
    </div>
  );
}
