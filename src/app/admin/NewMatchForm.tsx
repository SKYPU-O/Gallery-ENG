"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useQuery } from "@/hooks/useLiveQuery";
import type { Sport, SportEvent, Team } from "@/lib/database.types";
import { TeamDot } from "@/components/ui";

async function loadOptions() {
  const [sports, teams, venues] = await Promise.all([
    supabase.from("sports").select("*, events(*)").order("id"),
    supabase.from("teams").select("*").order("id"),
    supabase.from("venues").select("name").order("id"),
  ]);
  if (sports.error) throw sports.error;
  if (teams.error) throw teams.error;
  return {
    sports: sports.data as (Sport & { events: SportEvent[] })[],
    teams: teams.data as Team[],
    venues: (venues.data ?? []).map((v) => v.name as string),
  };
}

const input = "rounded-lg border border-slate-300 px-2 py-1.5 text-sm";

/** ฟอร์มเพิ่มแมตช์ใหม่: เลือกรายการ ทีมที่แข่ง วันเวลา (เวลาไทย) สนาม และรอบ */
export function NewMatchForm() {
  const { data } = useQuery(loadOptions, "admin-options");
  const [open, setOpen] = useState(false);
  const [eventId, setEventId] = useState("");
  const [teamIds, setTeamIds] = useState<number[]>([]);
  const [when, setWhen] = useState("");
  const [venue, setVenue] = useState("");
  const [round, setRound] = useState("");
  const [stream, setStream] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="w-full rounded-xl border-2 border-dashed border-brand-300 bg-white py-3 font-semibold text-brand-800 hover:bg-brand-50">
        + เพิ่มแมตช์ใหม่
      </button>
    );

  const toggle = (id: number) => setTeamIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  return (
    <form
      className="space-y-3 rounded-xl border border-brand-200 bg-white p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (teamIds.length < 2) return setMsg({ ok: false, text: "เลือกสีที่แข่งอย่างน้อย 2 สี" });
        setBusy(true);
        const { data: match, error } = await supabase
          .from("matches")
          .insert({
            event_id: Number(eventId),
            scheduled_at: when ? new Date(`${when}:00+07:00`).toISOString() : null,
            venue: venue || null,
            round: round || null,
            stream_url: stream.trim() || null,
          })
          .select("id")
          .single();
        if (error || !match) {
          setBusy(false);
          return setMsg({ ok: false, text: `บันทึกไม่สำเร็จ: ${error?.message}` });
        }
        const { error: e2 } = await supabase
          .from("match_participants")
          .insert(teamIds.map((team_id, i) => ({ match_id: match.id, team_id, side: i + 1 })));
        setBusy(false);
        if (e2) return setMsg({ ok: false, text: `เพิ่มสีในแมตช์ไม่สำเร็จ: ${e2.message}` });
        setMsg({ ok: true, text: "เพิ่มแมตช์เรียบร้อย" });
        setTeamIds([]);
        setRound("");
        setStream("");
        setStream("");
      }}
    >
      <div className="flex items-center justify-between">
        <p className="font-bold">เพิ่มแมตช์ใหม่</p>
        <button type="button" onClick={() => setOpen(false)} className="text-sm text-slate-500 hover:underline">ปิด</button>
      </div>

      <select required value={eventId} onChange={(e) => setEventId(e.target.value)} className={`${input} w-full`}>
        <option value="">เลือกรายการแข่งขัน</option>
        {data?.sports.map((s) => (
          <optgroup key={s.id} label={`${s.icon ?? ""} ${s.name}`}>
            {[...s.events].sort((a, b) => a.id - b.id).map((ev) => (
              <option key={ev.id} value={ev.id}>{ev.name}</option>
            ))}
          </optgroup>
        ))}
      </select>

      <div>
        <p className="mb-1 text-sm text-slate-600">สีที่แข่ง (เลือกตามลำดับ: สีแรกอยู่ซ้าย)</p>
        <div className="flex flex-wrap gap-2">
          {data?.teams.map((t) => {
            const idx = teamIds.indexOf(t.id);
            return (
              <button
                type="button"
                key={t.id}
                onClick={() => toggle(t.id)}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${idx >= 0 ? "border-brand-800 bg-brand-50 font-semibold" : "border-slate-300"}`}
              >
                <TeamDot team={t} /> {t.name}
                {idx >= 0 && <span className="rounded-full bg-brand-800 px-1.5 text-xs text-white">{idx + 1}</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <label className="text-sm text-slate-600">
          วันเวลาแข่ง (เวลาไทย)
          <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} className={`${input} mt-1 w-full`} />
        </label>
        <label className="text-sm text-slate-600">
          สนาม
          <input list="venue-options" value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="เช่น โรงยิม 1" className={`${input} mt-1 w-full`} />
          <datalist id="venue-options">
            {data?.venues.map((v) => <option key={v} value={v} />)}
          </datalist>
        </label>
        <label className="text-sm text-slate-600">
          รอบ
          <input value={round} onChange={(e) => setRound(e.target.value)} placeholder="เช่น รอบแรก, ชิงชนะเลิศ" className={`${input} mt-1 w-full`} />
        </label>
      </div>

      <label className="block text-sm text-slate-600">
        ลิงก์ถ่ายทอดสด (ไม่บังคับ)
        <input value={stream} onChange={(e) => setStream(e.target.value)} placeholder="https://youtube.com/live/..." className={`${input} mt-1 w-full`} />
      </label>

      <div className="flex items-center gap-3">
        <button disabled={busy} className="rounded-lg bg-brand-800 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">
          {busy ? "กำลังบันทึก…" : "บันทึกแมตช์"}
        </button>
        {msg && <p className={`text-sm ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>{msg.text}</p>}
      </div>
    </form>
  );
}
