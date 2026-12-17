import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { TeamView } from "./TeamView";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <TeamView />
    </Suspense>
  );
}
