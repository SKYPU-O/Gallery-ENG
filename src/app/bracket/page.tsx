import type { Metadata } from "next";
import { BracketView } from "./BracketView";

export const metadata: Metadata = { title: "สายการแข่งขัน E-SPORT" };

export default function Page() {
  return <BracketView />;
}
