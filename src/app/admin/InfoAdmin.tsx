"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useLiveQuery, useQuery } from "@/hooks/useLiveQuery";
import type { Sport, Venue } from "@/lib/database.types";
import { ImagePicker } from "@/components/ImageUpload";

const input = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";

/** จัดการสนามแข่ง: ชื่อ คำอธิบาย ลิงก์ Google Maps และรูปแผนผัง */
export function VenuesAdmin() {
  const { data, reload } = useLiveQuery(async () => {
    const { data, error } = await supabase.from("venues").select("*").order("id");
    if (error) throw error;
    return data as Venue[];
  }, "admin-venues", ["venues"]);
  const [form, setForm] = useState({ name: "", description: "", map_url: "", image_url: "" });
  const [err, setErr] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <form
        className="space-y-2 rounded-xl border border-slate-200 bg-white p-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const { error } = await supabase.from("venues").insert({
            name: form.name.trim(),
            description: form.description || null,
            map_url: form.map_url.trim() || null,
            image_url: form.image_url.trim() || null,
          });
          setErr(error ? error.message : null);
          if (!error) setForm({ name: "", description: "", map_url: "", image_url: "" });
          reload();
        }}
      >
        <p className="font-bold">เพิ่มสนาม</p>
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="ชื่อสนาม เช่น โรงยิม 1" className={input} />
        <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="รายละเอียด เช่น ชั้น 2 อาคารกีฬา ใช้แข่ง FUTSAL และ BASKETBALL" className={input} />
        <input value={form.map_url} onChange={(e) => setForm({ ...form, map_url: e.target.value })} placeholder="ลิงก์ Google Maps (ถ้าใช้ลิงก์จากปุ่มแชร์ > ฝังแผนที่ จะแสดงแผนที่ในหน้าเว็บ)" className={input} />
        <div>
          <p className="mb-1 text-sm text-slate-600">รูปแผนผังสนาม (ไม่บังคับ)</p>
          <ImagePicker folder="venues" value={form.image_url} onChange={(url) => setForm({ ...form, image_url: url })} label="อัปโหลดรูปแผนผัง" />
        </div>
        <div className="flex items-center gap-2">
          <button className="rounded-lg bg-brand-800 px-4 py-1.5 text-sm font-semibold text-white">เพิ่มสนาม</button>
          {err && <span className="text-sm text-red-600">{err}</span>}
        </div>
      </form>
      <ul className="space-y-2">
        {data?.map((v) => (
          <li key={v.id} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 text-sm">
            <span className="flex-1">
              <b>📍 {v.name}</b>
              {v.description && <span className="block text-xs text-slate-500">{v.description}</span>}
              <span className="mt-2 block">
                <ImagePicker
                  folder="venues"
                  value={v.image_url ?? ""}
                  label="เพิ่มรูปแผนผัง"
                  onChange={async (url) => {
                    const { error } = await supabase.from("venues").update({ image_url: url || null }).eq("id", v.id);
                    setErr(error ? `บันทึกรูปไม่สำเร็จ: ${error.message}` : null);
                    reload();
                  }}
                />
              </span>
            </span>
            <button
              onClick={async () => {
                if (!confirm(`ลบสนาม "${v.name}"?`)) return;
                const { error } = await supabase.from("venues").delete().eq("id", v.id);
                setErr(error ? `ลบไม่สำเร็จ: ${error.message}` : null);
                reload();
              }}
              className="rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-700"
            >
              ลบ
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** แก้กติกาของแต่ละกีฬา (แสดงที่หน้ากติกา) */
export function RulesAdmin() {
  const { data } = useQuery(async () => {
    const { data, error } = await supabase.from("sports").select("*").order("id");
    if (error) throw error;
    return data as Sport[];
  }, "admin-rules");
  const [sportId, setSportId] = useState<number | null>(null);
  const [saved, setSaved] = useState<Record<number, string | null>>({});
  if (!data) return null;
  const current = data.find((s) => s.id === sportId) ?? data[0];

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <p className="font-bold">กติกาการแข่งขัน</p>
      <div className="flex flex-wrap gap-2">
        {data.map((s) => (
          <button
            key={s.id}
            onClick={() => setSportId(s.id)}
            className={`rounded-full border px-3 py-1 text-sm ${current?.id === s.id ? "border-brand-800 bg-brand-800 text-white" : "border-slate-300"}`}
          >
            {s.icon} {s.name}
          </button>
        ))}
      </div>
      {current && (
        <RulesEditor
          key={current.id}
          sport={current}
          initial={current.id in saved ? saved[current.id] : current.rules}
          onSaved={(rules) => setSaved((m) => ({ ...m, [current.id]: rules }))}
        />
      )}
    </div>
  );
}

function RulesEditor({ sport, initial, onSaved }: { sport: Sport; initial: string | null; onSaved: (rules: string | null) => void }) {
  const [text, setText] = useState(initial ?? "");
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={12} placeholder="พิมพ์หรือวางกติกาที่นี่ ขึ้นบรรทัดใหม่ได้ตามปกติ" className={input} />
      <div className="flex items-center gap-2">
        <button
          onClick={async () => {
            const { error } = await supabase.from("sports").update({ rules: text.trim() || null }).eq("id", sport.id);
            setMsg(error ? `บันทึกไม่สำเร็จ: ${error.message}` : `บันทึกกติกา ${sport.name} แล้ว`);
            if (!error) onSaved(text.trim() || null);
          }}
          className="rounded-lg bg-brand-800 px-4 py-1.5 text-sm font-semibold text-white"
        >
          บันทึกกติกา
        </button>
        {msg && <span className="text-sm text-slate-600">{msg}</span>}
      </div>
    </>
  );
}
