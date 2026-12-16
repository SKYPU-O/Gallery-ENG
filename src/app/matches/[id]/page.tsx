import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { MatchView } from "./MatchView";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <MatchView />
    </Suspense>
  );
}
