import type { Metadata } from "next";
import { AdminView } from "./AdminView";

export const metadata: Metadata = { title: "ผู้ดูแล: บันทึกผลสด", robots: { index: false } };

export default function Page() {
  return <AdminView />;
}
