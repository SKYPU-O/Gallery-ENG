"use client";

import { useLiveQuery } from "@/hooks/useLiveQuery";
import { supabase } from "@/lib/supabase";
import type { Announcement } from "@/lib/database.types";

const STYLE: Record<Announcement["level"], string> = {
  urgent: "bg-red-600 text-white",
  warning: "bg-amber-400 text-amber-950",
  info: "bg-brand-50 text-brand-900 border-b border-brand-100",
};
const ICON: Record<Announcement["level"], string> = { urgent: "🚨", warning: "⚠️", info: "📢" };

async function loadAnnouncements() {
  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as Announcement[];
}

/** แบนเนอร์ประกาศด่วน แสดงทุกหน้า และอัปเดตทันทีเมื่อผู้ดูแลเพิ่มหรือปิดประกาศ */
export function AnnouncementBanner() {
  const { data } = useLiveQuery(loadAnnouncements, "announcements", ["announcements"]);
  if (!data?.length) return null;
  return (
    <div role="status" aria-live="polite">
      {data.map((a) => (
        <div key={a.id} className={`${STYLE[a.level]} px-4 py-2 text-center text-sm font-semibold`}>
          {ICON[a.level]} {a.message}
        </div>
      ))}
    </div>
  );
}
