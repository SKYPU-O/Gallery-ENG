import type { Metadata } from "next";
import { VenuesView } from "./VenuesView";

export const metadata: Metadata = { title: "แผนที่สนาม" };

export default function Page() {
  return <VenuesView />;
}
