"use client";

import { useSyncExternalStore } from "react";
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

const KEY = "dismissedAnnouncements";
const EVENT = "announcement-dismiss";
const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
};
function dismiss(id: number) {
  const ids: number[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
  localStorage.setItem(KEY, JSON.stringify([...ids, id].slice(-50)));
  window.dispatchEvent(new Event(EVENT));
}

/** แบนเนอร์ประกาศด่วน แสดงทุกหน้า และอัปเดตทันทีเมื่อผู้ดูแลเพิ่มหรือปิดประกาศ */
export function AnnouncementBanner() {
  const { data } = useLiveQuery(loadAnnouncements, "announcements", ["announcements"]);
  const dismissed = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) ?? "[]", () => "[]");
  const hidden: number[] = JSON.parse(dismissed);
  const shown = data?.filter((a) => !hidden.includes(a.id)) ?? [];
  if (!shown.length) return null;
  return (
    <div role="status" aria-live="polite">
      {shown.map((a) => (
        <div key={a.id} className={`${STYLE[a.level]} relative px-10 py-2 text-center text-sm font-semibold`}>
          {ICON[a.level]} {a.message}
          <button
            onClick={() => dismiss(a.id)}
            aria-label="ปิดประกาศนี้"
            className="absolute top-1/2 right-2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-lg leading-none opacity-80 hover:bg-black/10 hover:opacity-100"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
