import type { Metadata } from "next";
import { MatchListView } from "@/components/MatchListView";

export const metadata: Metadata = { title: "ผลการแข่งขัน" };

export default function Page() {
  return (
    <MatchListView
      title="ผลการแข่งขัน"
      description="ผลการแข่งขันที่จบแล้ว ล่าสุดอยู่ด้านบน"
      statuses={["finished", "cancelled"]}
      ascending={false}
      emptyText="ยังไม่มีผลการแข่งขัน"
    />
  );
}
