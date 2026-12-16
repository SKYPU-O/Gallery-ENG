import type { Metadata } from "next";
import { StandingsView } from "./StandingsView";

export const metadata: Metadata = { title: "ตารางคะแนน" };

export default function Page() {
  return <StandingsView />;
}
