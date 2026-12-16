"use client";

import Link from "next/link";
import { useLiveQuery } from "@/hooks/useLiveQuery";
import { supabase } from "@/lib/supabase";
import { MATCH_SELECT, sortParticipants, type MatchWithDetails } from "@/lib/queries";
import type { Sport, SportEvent } from "@/lib/database.types";
import { Empty, ErrorBox, LiveIndicator, Loading } from "@/components/ui";

const TZ = "Asia/Bangkok";
const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString("th-TH", { timeZone: TZ, day: "numeric", month: "short" });
const shortTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("th-TH", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });

async function load() {
  const { data: events, error } = await supabase
    .from("events")
    .select("*, sport:sports(*)")
    .eq("has_bracket", true)
    .order("id");
  if (error) throw error;
  const ids = (events ?? []).map((e) => e.id);
  const { data: matches, error: e2 } = ids.length
    ? await supabase.from("matches").select(MATCH_SELECT).in("event_id", ids).not("bracket_round", "is", null)
    : { data: [], error: null };
  if (e2) throw e2;
  return {
    events: events as (SportEvent & { sport: Sport | null })[],
    matches: (matches as unknown as MatchWithDetails[]).map(sortParticipants),
  };
}

export function BracketView() {
  const { data, error, loading, connected } = useLiveQuery(load, "bracket");
  if (error) return <ErrorBox message={error} />;
  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">สายการแข่งขัน E-SPORT</h1>
          <p className="text-sm text-stone-500">ผู้ชนะรอบรองชนะเลิศเข้าชิงชนะเลิศ ผู้แพ้ชิงอันดับ 3</p>
        </div>
        <LiveIndicator connected={connected} />
      </div>

      {data!.events.length === 0 && <Empty>ยังไม่มีรายการที่แข่งแบบน็อกเอาต์</Empty>}

      {data!.events.map((ev) => (
        <BracketBoard key={ev.id} event={ev} matches={data!.matches.filter((m) => m.event_id === ev.id)} />
      ))}
    </div>
  );
}

function BracketBoard({ event, matches }: { event: SportEvent & { sport: Sport | null }; matches: MatchWithDetails[] }) {
  const find = (r: number, s: number) => matches.find((m) => m.bracket_round === r && m.bracket_slot === s);
  const semi1 = find(1, 1);
  const semi2 = find(1, 2);
  const final = find(2, 1);
  const third = find(2, 2);
  const champion = final?.status === "finished" ? final.participants.find((p) => p.is_winner) : undefined;

  return (
    <section className="relative animate-rise overflow-hidden rounded-3xl bg-gradient-to-br from-brand-950 via-brand-950 to-brand-800 text-white shadow-lg">
      {/* ตราโลโก้จาง ๆ เป็นพื้นหลังสาย */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png"
        alt=""
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 opacity-[0.07] brightness-0 invert"
      />
      <div className="relative">
      {/* หัวสาย */}
      <div className="flex flex-wrap items-end justify-between gap-2 px-6 pt-6">
        <div>
          <p className="text-xs font-semibold tracking-[0.3em] text-brand-200">{event.sport?.name ?? "E-SPORT"}</p>
          <h2 className="text-3xl font-black tracking-tight">{event.name}</h2>
        </div>
        <p className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">สายการแข่งขัน 4 สี</p>
      </div>

      {matches.length === 0 ? (
        <p className="px-6 pt-4 pb-8 text-sm text-brand-100">ยังไม่ได้จัดสายการแข่งขัน</p>
      ) : (
        <>
        {/* มือถือ: เรียงรอบจากบนลงล่าง */}
        <div className="space-y-5 px-5 pt-5 pb-6 sm:hidden">
          <div className="animate-rise space-y-2.5">
            <RoundHeader title="รอบรองชนะเลิศ" bestOf={semi1?.best_of ?? semi2?.best_of} />
            <MatchTile match={semi1} no={1} />
            <MatchTile match={semi2} no={2} />
          </div>
          <div className="animate-rise space-y-2.5 [animation-delay:150ms]">
            <RoundHeader title="รอบชิงชนะเลิศ" bestOf={final?.best_of} highlight />
            <MatchTile match={final} no={4} big />
          </div>
          <div className="animate-rise space-y-2.5 [animation-delay:250ms]">
            <RoundHeader title="ชิงอันดับ 3" bestOf={third?.best_of} />
            <MatchTile match={third} no={3} loserSlots />
          </div>
          <div
            className="flex animate-rise items-center gap-3 rounded-xl border-2 border-amber-300/80 bg-white/10 px-4 py-3 [animation-delay:350ms]"
            style={champion?.team?.color ? { boxShadow: `inset 6px 0 0 ${champion.team.color}` } : undefined}
          >
            <span className={`text-4xl ${champion ? "animate-float" : ""}`}>🏆</span>
            <div>
              <p className="text-xs text-brand-200">แชมป์</p>
              <p className={champion ? "text-lg font-bold" : "text-sm text-brand-100"}>{champion ? champion.team?.name : "ผู้ชนะแมตช์ 4"}</p>
            </div>
          </div>
        </div>
        <div className="hidden overflow-x-auto px-6 pt-5 pb-7 sm:block">
          <div className="grid min-w-[720px] grid-cols-[1fr_2.5rem_1fr_2.5rem_0.85fr] gap-y-2">
            {/* หัวคอลัมน์ */}
            <RoundHeader title="รอบรองชนะเลิศ" bestOf={semi1?.best_of ?? semi2?.best_of} />
            <div />
            <RoundHeader title="รอบชิงชนะเลิศ" bestOf={final?.best_of} highlight />
            <div />
            <RoundHeader title="แชมป์" />

            {/* รองชนะเลิศ: สองแมตช์ จุดกึ่งกลางอยู่ที่ 25% และ 75% ของความสูง */}
            <div className="flex flex-col">
              <div className="flex flex-1 animate-rise items-center py-3"><MatchTile match={semi1} no={1} /></div>
              <div className="flex flex-1 animate-rise items-center py-3 [animation-delay:100ms]"><MatchTile match={semi2} no={2} /></div>
            </div>
            <div className="relative animate-draw [animation-delay:250ms]" aria-hidden>
              <span className="absolute top-1/4 left-0 h-1/2 w-1/2 rounded-r-md border-y-2 border-r-2 border-white/40" />
              <span className="absolute top-1/2 right-0 w-1/2 border-t-2 border-white/40" />
            </div>
            <div className="flex animate-rise items-center [animation-delay:400ms]"><MatchTile match={final} no={4} big /></div>
            <div className="relative animate-draw [animation-delay:550ms]" aria-hidden>
              <span className="absolute top-1/2 inset-x-0 border-t-2 border-amber-300/70" />
            </div>
            <div className="flex animate-rise flex-col items-center justify-center text-center [animation-delay:650ms]">
              <div className={`text-6xl drop-shadow-lg ${champion ? "animate-float" : ""}`}>🏆</div>
              <div
                className="mt-3 w-full rounded-xl border-2 border-amber-300/80 bg-white/10 px-3 py-3"
                style={champion?.team?.color ? { boxShadow: `inset 6px 0 0 ${champion.team.color}` } : undefined}
              >
                {champion ? (
                  <p className="text-lg font-black">{champion.team?.name}</p>
                ) : (
                  <p className="text-sm font-semibold text-brand-100">ผู้ชนะแมตช์ 4</p>
                )}
              </div>
            </div>

            {/* ชิงอันดับ 3 อยู่ใต้รอบชิงชนะเลิศ */}
            <div />
            <div />
            <div className="animate-rise pt-2 [animation-delay:500ms]">
              <p className="mb-1.5 text-xs font-bold tracking-wide text-brand-100">
                ชิงอันดับ 3{third?.best_of ? ` [BO${third.best_of}]` : ""}
              </p>
              <MatchTile match={third} no={3} loserSlots />
            </div>
          </div>
        </div>
        </>
      )}
      </div>
    </section>
  );
}

function RoundHeader({ title, bestOf, highlight }: { title: string; bestOf?: number | null; highlight?: boolean }) {
  return (
    <div>
      <span
        className={`inline-flex items-center gap-2 rounded-md px-2.5 py-1 text-xs font-extrabold tracking-wide ${
          highlight ? "bg-amber-300 text-brand-950" : "bg-white text-brand-900"
        }`}
      >
        {title}
        {bestOf ? <span className="opacity-70">[BO{bestOf}]</span> : null}
      </span>
    </div>
  );
}

function MatchTile({ match, no, big, loserSlots }: { match?: MatchWithDetails; no: number; big?: boolean; loserSlots?: boolean }) {
  const showScore = match && (match.status === "live" || match.status === "finished");
  const placeholder = (side: number) => (loserSlots ? `ผู้แพ้แมตช์ ${side}` : `ผู้ชนะแมตช์ ${side}`);

  const tile = (
    <div className={`w-full overflow-hidden rounded-lg bg-white text-stone-900 shadow-md ${match?.status === "live" ? "ring-2 ring-red-400" : ""}`}>
      <div className="flex items-center justify-between gap-2 bg-stone-900 px-2.5 py-1 text-[11px] font-bold tracking-wide text-white">
        <span>MATCH {no}</span>
        <span className="font-medium text-stone-300">
          {match?.status === "live" ? (
            <span className="text-red-300">● LIVE</span>
          ) : match?.scheduled_at ? (
            `${shortDate(match.scheduled_at)} · ${shortTime(match.scheduled_at)}`
          ) : (
            ""
          )}
        </span>
      </div>
      {[1, 2].map((side) => {
        const p = match?.participants.find((x) => x.side === side) ?? match?.participants[side - 1];
        const lost = showScore && match?.status === "finished" && p && !p.is_winner;
        return (
          <div key={side} className={`flex items-stretch border-t border-stone-200 first:border-t-0 ${big ? "h-11" : "h-9"}`}>
            <span className="w-1.5 shrink-0" style={{ background: p?.team?.color ?? "#d6d3d1" }} />
            <span
              className={`flex flex-1 items-center truncate px-2.5 text-sm ${p ? "font-bold" : "font-medium text-stone-400"} ${
                lost ? "text-stone-400" : ""
              } ${big ? "text-base" : ""}`}
            >
              {p?.team?.name ?? placeholder(side)}
            </span>
            <span
              className={`grid w-10 place-items-center text-base font-black tabular-nums ${
                p?.is_winner ? "bg-brand-800 text-white" : "bg-stone-100 text-stone-700"
              }`}
            >
              {showScore && p ? (
                <span key={p.score} className={`inline-block ${match?.status === "live" ? "animate-pop" : ""}`}>
                  {p.score}
                </span>
              ) : (
                ""
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
  return match ? (
    <Link href={`/matches/${match.id}`} className="block w-full transition hover:-translate-y-0.5">
      {tile}
    </Link>
  ) : (
    tile
  );
}

