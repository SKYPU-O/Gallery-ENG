import type { MatchStatus } from "./database.types";

const TZ = "Asia/Bangkok";

export const STATUS_LABEL: Record<MatchStatus, string> = {
  scheduled: "ยังไม่แข่ง",
  live: "กำลังแข่ง",
  finished: "จบการแข่งขัน",
  postponed: "เลื่อนการแข่งขัน",
  cancelled: "ยกเลิก",
};

export function formatTime(iso: string | null) {
  if (!iso) return "ยังไม่กำหนดเวลา";
  return new Date(iso).toLocaleTimeString("th-TH", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }) + " น.";
}

export function formatDate(iso: string | null) {
  if (!iso) return "ยังไม่กำหนดวัน";
  return new Date(iso).toLocaleDateString("th-TH", {
    timeZone: TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatDateTime(iso: string | null) {
  if (!iso) return "ยังไม่กำหนดเวลา";
  return new Date(iso).toLocaleString("th-TH", {
    timeZone: TZ,
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }) + " น.";
}

/** วันที่ตามเวลาไทย รูปแบบ YYYY-MM-DD ใช้จัดกลุ่มตารางแข่ง */
export function dayKey(iso: string | null) {
  if (!iso) return "ไม่ระบุ";
  return new Date(iso).toLocaleDateString("en-CA", { timeZone: TZ });
}

export function todayKey() {
  return new Date().toLocaleDateString("en-CA", { timeZone: TZ });
}
