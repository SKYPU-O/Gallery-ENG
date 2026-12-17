"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useQuery } from "@/hooks/useLiveQuery";
import { parseCsv } from "@/lib/csv";
import type { Athlete, SportEvent, Team } from "@/lib/database.types";

const HEADERS = ["ชื่อ-นามสกุล", "ชื่อเล่น", "สี", "รายการ", "เบอร์เสื้อ", "ตำแหน่ง", "กัปตัน"];
const TEMPLATE = `${HEADERS.join(",")}\nสมชาย ใจดี,ชาย,ชมพู,FUTSAL ชาย,10,กองหน้า,ใช่\nสมหญิง รักเรียน,หญิง,ฟ้า,BADMINTON คู่หญิง,,,\n`;

type Parsed = {
  line: number;
  full_name: string;
  nickname: string | null;
  team?: Team;
  event?: SportEvent;
  jersey: string | null;
  position: string | null;
  captain: boolean;
  error?: string;
};

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

async function loadRefs() {
  const [teams, events] = await Promise.all([
    supabase.from("teams").select("*"),
    supabase.from("events").select("*"),
  ]);
  if (teams.error) throw teams.error;
  if (events.error) throw events.error;
  return { teams: teams.data as Team[], events: events.data as SportEvent[] };
}

/** นำเข้านักกีฬาจากไฟล์ CSV (ส่งออกจาก Excel หรือ Google Sheets) พร้อมลงทะเบียนในรายการแข่งขัน */
export function CsvImport() {
  const refs = useQuery(loadRefs, "csv-refs");
  const [rows, setRows] = useState<Parsed[] | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const parse = (text: string) => {
    if (!refs.data) return;
    const all = parseCsv(text);
    const body = all.length && norm(all[0][0]).includes("ชื่อ") ? all.slice(1) : all;
    setResult(null);
    setRows(
      body.map((r, i) => {
        const [full_name = "", nickname = "", color = "", eventName = "", jersey = "", position = "", captain = ""] = r;
        const c = norm(color).replace(/^สี/, "");
        const team = refs.data!.teams.find((t) => norm(t.name).replace(/^สี/, "") === c || norm(t.short_name ?? "") === c);
        const event = eventName ? refs.data!.events.find((e) => norm(e.name) === norm(eventName)) : undefined;
        const error = !full_name
          ? "ไม่มีชื่อ"
          : !team
            ? `ไม่พบสี "${color}"`
            : eventName && !event
              ? `ไม่พบรายการ "${eventName}"`
              : undefined;
        return {
          line: i + 1,
          full_name,
          nickname: nickname || null,
          team,
          event,
          jersey: jersey || null,
          position: position || null,
          captain: /^(ใช่|y|yes|true|1|✓)$/i.test(captain),
          error,
        };
      }),
    );
  };

  const importRows = async () => {
    if (!rows) return;
    setBusy(true);
    const ok = rows.filter((r) => !r.error);
    const { data: existing, error: e0 } = await supabase.from("athletes").select("id, full_name, team_id");
    if (e0) {
      setBusy(false);
      return setResult(`โหลดรายชื่อเดิมไม่สำเร็จ: ${e0.message}`);
    }
    const key = (name: string, team: number | null) => `${norm(name)}|${team}`;
    const ids = new Map((existing as Pick<Athlete, "id" | "full_name" | "team_id">[]).map((a) => [key(a.full_name, a.team_id), a.id]));

    // เพิ่มนักกีฬาที่ยังไม่มี (ชื่อเดียวกันในสีเดียวกันถือเป็นคนเดียวกัน)
    const fresh = new Map<string, Parsed>();
    for (const r of ok) if (!ids.has(key(r.full_name, r.team!.id))) fresh.set(key(r.full_name, r.team!.id), r);
    if (fresh.size) {
      const { data, error } = await supabase
        .from("athletes")
        .insert([...fresh.values()].map((r) => ({ full_name: r.full_name, nickname: r.nickname, team_id: r.team!.id })))
        .select("id, full_name, team_id");
      if (error) {
        setBusy(false);
        return setResult(`เพิ่มนักกีฬาไม่สำเร็จ: ${error.message}`);
      }
      for (const a of data) ids.set(key(a.full_name, a.team_id), a.id);
    }

    const rosterRows = ok
      .filter((r) => r.event)
      .map((r) => ({
        event_id: r.event!.id,
        team_id: r.team!.id,
        athlete_id: ids.get(key(r.full_name, r.team!.id))!,
        jersey_number: r.jersey,
        position: r.position,
        is_captain: r.captain,
      }));
    if (rosterRows.length) {
      const { error } = await supabase.from("event_rosters").upsert(rosterRows, { onConflict: "event_id,athlete_id" });
      if (error) {
        setBusy(false);
        return setResult(`ลงทะเบียนรายการไม่สำเร็จ: ${error.message}`);
      }
    }
    setBusy(false);
    setResult(`นำเข้าเรียบร้อย: นักกีฬาใหม่ ${fresh.size} คน, ลงทะเบียนรายการ ${rosterRows.length} แถว, ข้ามแถวที่มีปัญหา ${rows.length - ok.length} แถว`);
    setRows(null);
  };

  const errors = rows?.filter((r) => r.error).length ?? 0;

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
      <div>
        <p className="font-bold">นำเข้านักกีฬาจากไฟล์ CSV</p>
        <p className="mt-1 text-sm text-slate-600">
          คอลัมน์: {HEADERS.join(", ")} · คนที่แข่งหลายรายการใส่ได้หลายแถว · สีใส่ได้ทั้ง &ldquo;ชมพู&rdquo; หรือ &ldquo;สีชมพู&rdquo; · ชื่อรายการต้องตรงกับในเว็บ เช่น FUTSAL ชาย, VALORANT
        </p>
        <a
          href={`data:text/csv;charset=utf-8,${encodeURIComponent("﻿" + TEMPLATE)}`}
          download="athletes-template.csv"
          className="mt-2 inline-block text-sm font-semibold text-brand-700 hover:underline"
        >
          ⬇ ดาวน์โหลดไฟล์ตัวอย่าง
        </a>
      </div>

      <input
        type="file"
        accept=".csv,text/csv"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) parse(await f.text());
        }}
        className="block text-sm"
      />

      {rows && (
        <>
          <p className="text-sm">
            พบ {rows.length} แถว
            {errors > 0 && <span className="text-red-600"> · มีปัญหา {errors} แถว (จะถูกข้าม)</span>}
          </p>
          <div className="max-h-80 overflow-auto rounded-lg border border-slate-200">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-slate-100">
                <tr>{["#", ...HEADERS, "สถานะ"].map((h) => <th key={h} className="px-2 py-1 text-left">{h}</th>)}</tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.line} className={`border-t ${r.error ? "bg-red-50" : ""}`}>
                    <td className="px-2 py-1">{r.line}</td>
                    <td className="px-2 py-1">{r.full_name}</td>
                    <td className="px-2 py-1">{r.nickname}</td>
                    <td className="px-2 py-1">{r.team?.name}</td>
                    <td className="px-2 py-1">{r.event?.name}</td>
                    <td className="px-2 py-1">{r.jersey}</td>
                    <td className="px-2 py-1">{r.position}</td>
                    <td className="px-2 py-1">{r.captain ? "ใช่" : ""}</td>
                    <td className={`px-2 py-1 ${r.error ? "text-red-600" : "text-emerald-700"}`}>{r.error ?? "พร้อม"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            onClick={importRows}
            disabled={busy || rows.length === errors}
            className="rounded-lg bg-brand-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            {busy ? "กำลังนำเข้า…" : `นำเข้า ${rows.length - errors} แถว`}
          </button>
        </>
      )}
      {result && <p className="text-sm font-semibold text-emerald-700">{result}</p>}
    </div>
  );
}
