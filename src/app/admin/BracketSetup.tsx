"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useLiveQuery } from "@/hooks/useLiveQuery";
import type { Match, SportEvent, Team } from "@/lib/database.types";
import { bracketLabel } from "@/lib/bracket";
import { TeamDot } from "@/components/ui";

async function load() {
  const [events, teams, matches] = await Promise.all([
    supabase.from("events").select("*").eq("has_bracket", true).order("id"),
    supabase.from("teams").select("*").order("id"),
    supabase.from("matches").select("id, event_id, bracket_round, bracket_slot, status").not("bracket_round", "is", null),
  ]);
  if (events.error) throw events.error;
  if (teams.error) throw teams.error;
  if (matches.error) throw matches.error;
  return {
    events: events.data as SportEvent[],
    teams: teams.data as Team[],
    matches: matches.data as Pick<Match, "id" | "event_id" | "bracket_round" | "bracket_slot" | "status">[],
  };
}

/** จัดสายน็อกเอาต์ 4 สี: เลือกลำดับมือวาง 1-4 แล้วระบบสร้างรอบรองฯ 2 คู่ (1 พบ 4, 2 พบ 3) + ชิงชนะเลิศ + ชิงอันดับ 3 */
export function BracketSetup() {
  const { data } = useLiveQuery(load, "admin-bracket");
  if (!data) return null;
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        เลือกลำดับมือวาง 1 ถึง 4 ระบบจะจับคู่รอบรองชนะเลิศเป็น มือ 1 พบ มือ 4 และ มือ 2 พบ มือ 3
        เมื่อกดจบการแข่งขันรอบรองฯ ในแท็บผลสด ผู้ชนะจะเข้ารอบชิงชนะเลิศ และผู้แพ้ไปชิงอันดับ 3 ให้อัตโนมัติ
      </p>
      {data.events.map((ev) => (
        <EventBracket key={ev.id} event={ev} teams={data.teams} matches={data.matches.filter((m) => m.event_id === ev.id)} />
      ))}
    </div>
  );
}

function EventBracket({ event, teams, matches }: { event: SportEvent; teams: Team[]; matches: Awaited<ReturnType<typeof load>>["matches"] }) {
  const [seeds, setSeeds] = useState<number[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const toggle = (id: number) => setSeeds((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length < 4 ? [...s, id] : s));

  const create = async () => {
    setBusy(true);
    const plan = [
      { r: 1, s: 1, teams: [seeds[0], seeds[3]] },
      { r: 1, s: 2, teams: [seeds[1], seeds[2]] },
      { r: 2, s: 1, teams: [] },
      { r: 2, s: 2, teams: [] },
    ];
    for (const p of plan) {
      const { data: m, error } = await supabase
        .from("matches")
        .insert({ event_id: event.id, bracket_round: p.r, bracket_slot: p.s, round: bracketLabel(p.r, p.s) })
        .select("id")
        .single();
      if (error || !m) {
        setBusy(false);
        return setMsg(`สร้างไม่สำเร็จ: ${error?.message}`);
      }
      if (p.teams.length) {
        const { error: e2 } = await supabase
          .from("match_participants")
          .insert(p.teams.map((team_id, i) => ({ match_id: m.id, team_id, side: i + 1 })));
        if (e2) {
          setBusy(false);
          return setMsg(`เพิ่มทีมไม่สำเร็จ: ${e2.message}`);
        }
      }
    }
    setBusy(false);
    setMsg("สร้างสายการแข่งขันแล้ว ตั้งวันเวลาแข่งได้ในตาราง matches หรือดูได้ที่หน้าสายแข่ง");
  };

  // ล้างสายทั้งหมดของรายการนี้ (แมตช์ ทีม และเหตุการณ์ในแมตช์จะถูกลบตามกัน)
  const reset = async () => {
    setBusy(true);
    const { error } = await supabase
      .from("matches")
      .delete()
      .eq("event_id", event.id)
      .not("bracket_round", "is", null);
    setBusy(false);
    setConfirmReset(false);
    setSeeds([]);
    setMsg(error ? `ล้างสายไม่สำเร็จ: ${error.message}` : "ล้างสายแล้ว เลือกมือวางเพื่อจัดสายใหม่ได้เลย");
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="font-bold">{event.name}</p>
      {matches.length > 0 ? (
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <p className="text-sm text-emerald-700">จัดสายแล้ว ({matches.length} แมตช์) แก้คะแนนได้ในแท็บผลสด</p>
          {!confirmReset ? (
            <button onClick={() => setConfirmReset(true)} className="ml-auto rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
              ล้างสาย / เริ่มใหม่
            </button>
          ) : (
            <span className="ml-auto flex flex-wrap items-center gap-2 rounded-lg bg-red-50 px-3 py-1.5 text-sm text-red-700">
              ลบแมตช์และคะแนนในสายนี้ทั้งหมด กู้คืนไม่ได้ ยืนยัน?
              <button disabled={busy} onClick={reset} className="rounded-md bg-red-600 px-2.5 py-1 font-semibold text-white disabled:opacity-40">
                {busy ? "กำลังล้าง…" : "ยืนยันล้างสาย"}
              </button>
              <button onClick={() => setConfirmReset(false)} className="rounded-md border border-red-200 px-2.5 py-1">
                ยกเลิก
              </button>
            </span>
          )}
        </div>
      ) : (
        <>
          <div className="mt-2 flex flex-wrap gap-2">
            {teams.map((t) => {
              const idx = seeds.indexOf(t.id);
              return (
                <button
                  key={t.id}
                  onClick={() => toggle(t.id)}
                  className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${idx >= 0 ? "border-brand-800 bg-brand-50 font-semibold" : "border-slate-300"}`}
                >
                  <TeamDot team={t} /> {t.name}
                  {idx >= 0 && <span className="rounded-full bg-brand-800 px-1.5 text-xs text-white">มือ {idx + 1}</span>}
                </button>
              );
            })}
          </div>
          <button
            disabled={seeds.length !== 4 || busy}
            onClick={create}
            className="mt-3 rounded-lg bg-brand-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            {busy ? "กำลังสร้าง…" : "สร้างสายการแข่งขัน"}
          </button>
        </>
      )}
      {msg && <p className="mt-2 text-sm text-slate-600">{msg}</p>}
    </div>
  );
}
