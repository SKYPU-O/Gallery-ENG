import type { Metadata } from "next";
import { StatsView } from "./StatsView";

export const metadata: Metadata = { title: "สถิตินักกีฬา" };

export default function Page() {
  return <StatsView />;
}
