import type { Metadata } from "next";
import { SportsView } from "./SportsView";

export const metadata: Metadata = { title: "รายการแข่งขัน" };

export default function Page() {
  return <SportsView />;
}
