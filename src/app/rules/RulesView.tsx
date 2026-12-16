"use client";

import { useQuery } from "@/hooks/useLiveQuery";
import { supabase } from "@/lib/supabase";
import type { Sport, SportEvent } from "@/lib/database.types";
import { Empty, ErrorBox, Loading } from "@/components/ui";

export function RulesView() {
  const { data, error, loading } = useQuery(async () => {
    const { data, error } = await supabase.from("sports").select("*, events(id, name)").order("id");
    if (error) throw error;
    return data as (Sport & { events: Pick<SportEvent, "id" | "name">[] })[];
  }, "rules");

  if (error) return <ErrorBox message={error} />;
  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">กติกาการแข่งขัน</h1>
        <p className="text-sm text-slate-500">กติกาและข้อกำหนดของแต่ละชนิดกีฬา</p>
      </div>
      {data!.length === 0 && <Empty>ยังไม่มีชนิดกีฬา</Empty>}
      <div className="flex flex-wrap gap-2">
        {data!.map((s) => (
          <a key={s.id} href={`#sport-${s.id}`} className="rounded-full border border-slate-300 bg-white px-3 py-1 text-sm hover:border-brand-400">
            {s.icon} {s.name}
          </a>
        ))}
      </div>
      {data!.map((s) => (
        <section key={s.id} id={`sport-${s.id}`} className="scroll-mt-32 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-xl font-extrabold text-brand-800">
            {s.icon} {s.name}
          </h2>
          <p className="mt-1 text-xs text-slate-500">รายการ: {s.events.map((e) => e.name).join(", ") || "-"}</p>
          {s.rules ? (
            <div className="mt-3 whitespace-pre-wrap leading-relaxed text-slate-800">{s.rules}</div>
          ) : (
            <p className="mt-3 text-sm text-slate-400">ยังไม่ได้ใส่กติกา</p>
          )}
        </section>
      ))}
    </div>
  );
}
