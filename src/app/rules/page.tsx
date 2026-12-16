import type { Metadata } from "next";
import { RulesView } from "./RulesView";

export const metadata: Metadata = { title: "กติกาการแข่งขัน" };

export default function Page() {
  return <RulesView />;
}
