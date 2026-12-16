import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { SportView } from "./SportView";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <SportView />
    </Suspense>
  );
}
