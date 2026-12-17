import type { Metadata } from "next";
import { TeamsView } from "./TeamsView";

export const metadata: Metadata = { title: "ทีม" };

export default function Page() {
  return <TeamsView />;
}
