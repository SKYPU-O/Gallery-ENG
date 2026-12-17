"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useLiveQuery } from "@/hooks/useLiveQuery";
import type { Announcement } from "@/lib/database.types";
import { formatDateTime } from "@/lib/format";

const LEVELS: { value: Announcement["level"]; label: string }[] = [
  { value: "urgent", label: "🚨 ด่วนมาก (แดง)" },
  { value: "warning", label: "⚠️ แจ้งเตือน (เหลือง)" },
  { value: "info", label: "📢 ข่าวทั่วไป" },
];

export function AnnouncementsAdmin() {
  const { data, reload } = useLiveQuery(async () => {
    const { data, error } = await supabase.from("announcements").select("*").order("created_at", { ascending: false }).limit(20);
    if (error) throw error;
    return data as Announcement[];
  }, "admin-announcements", ["announcements"]);
  const [message, setMessage] = useState("");
  const [level, setLevel] = useState<Announcement["level"]>("urgent");
  const [err, setErr] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <form
        className="space-y-2 rounded-xl border border-slate-200 bg-white p-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const { error } = await supabase.from("announcements").insert({ message: message.trim(), level });
          setErr(error ? error.message : null);
          if (!error) setMessage("");
          reload();
        }}
      >
        <p className="font-bold">ประกาศใหม่</p>
        <p className="text-sm text-slate-500">ประกาศจะขึ้นเป็นแถบด้านบนของทุกหน้าทันที จนกว่าจะกดปิด</p>
        <textarea required value={message} onChange={(e) => setMessage(e.target.value)} rows={2} placeholder="เช่น FUTSAL ชาย คู่ชมพู-ฟ้า เลื่อนเป็น 14:00 น. ย้ายไปสนาม 2" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <div className="flex flex-wrap items-center gap-2">
          <select value={level} onChange={(e) => setLevel(e.target.value as Announcement["level"])} className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm">
            {LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
          <button className="rounded-lg bg-brand-800 px-4 py-1.5 text-sm font-semibold text-white hover:bg-brand-700">ประกาศ</button>
          {err && <span className="text-sm text-red-600">{err}</span>}
        </div>
      </form>

      <ul className="space-y-2">
        {data?.map((a) => (
          <li key={a.id} className={`flex items-center gap-3 rounded-xl border bg-white p-3 text-sm ${a.active ? "border-brand-300" : "border-slate-200 opacity-60"}`}>
            <span>{LEVELS.find((l) => l.value === a.level)?.label.split(" ")[0]}</span>
            <span className="flex-1">
              {a.message}
              <span className="block text-xs text-slate-400">{formatDateTime(a.created_at)} · {a.active ? "กำลังแสดง" : "ปิดแล้ว"}</span>
            </span>
            <button
              onClick={async () => {
                // ต้อง await เพราะคำสั่งของ Supabase จะยังไม่ถูกส่งจนกว่าจะ await
                const { error } = await supabase.from("announcements").update({ active: !a.active }).eq("id", a.id);
                setErr(error ? `ปิดประกาศไม่สำเร็จ: ${error.message}` : null);
                reload();
              }}
              className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold"
            >
              {a.active ? "ปิดประกาศ" : "แสดงอีกครั้ง"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
