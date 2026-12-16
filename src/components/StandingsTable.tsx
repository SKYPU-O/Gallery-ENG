import Link from "next/link";
import type { Row } from "@/lib/standings";
import { TeamDot } from "./ui";

export function StandingsTable({ rows, compact = false }: { rows: Row[]; compact?: boolean }) {
  const leader = rows[0]?.points > 0 ? rows[0].team.id : null;
  return (
    <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
      <table className="w-full text-sm">
        <thead className="bg-brand-50 text-brand-900">
          <tr>
            <th className="px-3 py-2 text-left">#</th>
            <th className="px-3 py-2 text-left">สี</th>
            {!compact && <th className="px-2 py-2 text-center">แข่ง</th>}
            <th className="px-2 py-2 text-center">ชนะ</th>
            <th className="px-2 py-2 text-center">เสมอ</th>
            <th className="px-2 py-2 text-center">แพ้</th>
            {!compact && <th className="px-2 py-2 text-center">ได้</th>}
            <th className="px-3 py-2 text-center">คะแนน</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.team.id} className={`border-t border-stone-100 ${r.team.id === leader ? "bg-amber-50/60" : ""}`}>
              <td className="px-3 py-2 font-bold text-stone-400">{i + 1}</td>
              <td className="px-3 py-2">
                <Link href={`/teams/${r.team.id}`} className="flex items-center gap-2 font-semibold hover:text-brand-700">
                  <TeamDot team={r.team} />
                  {r.team.name}
                  {r.team.id === leader && <span title="อันดับ 1">👑</span>}
                </Link>
              </td>
              {!compact && <td className="px-2 py-2 text-center tabular-nums">{r.played}</td>}
              <td className="px-2 py-2 text-center tabular-nums">{r.wins}</td>
              <td className="px-2 py-2 text-center tabular-nums">{r.draws}</td>
              <td className="px-2 py-2 text-center tabular-nums">{r.losses}</td>
              {!compact && <td className="px-2 py-2 text-center tabular-nums text-stone-500">{r.scoreFor}</td>}
              <td className="px-3 py-2 text-center text-base font-extrabold tabular-nums text-brand-800">{r.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
