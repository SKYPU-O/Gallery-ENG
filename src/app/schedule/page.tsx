import type { Metadata } from "next";
import { MatchListView } from "@/components/MatchListView";

export const metadata: Metadata = { title: "ตารางการแข่งขัน" };

export default function Page() {
  return (
    <MatchListView
      title="ตารางการแข่งขัน"
      description="การแข่งขันที่กำลังแข่งและที่จะแข่ง เรียงตามวันและเวลา"
      statuses={["live", "scheduled", "postponed"]}
      ascending
      emptyText="ยังไม่มีตารางการแข่งขัน"
    />
  );
}
