"use client";

import Link from "next/link";
import { useQuery } from "@/hooks/useLiveQuery";
import { supabase } from "@/lib/supabase";
import type { Sport, SportEvent, Tournament } from "@/lib/database.types";
import { Empty, ErrorBox, Loading } from "@/components/ui";

type SportWithEvents = Sport & { events: SportEvent[] };

async function load() {
  const [sports, tournaments] = await Promise.all([
    supabase.from("sports").select("*, events(*)").order("name"),
    supabase.from("tournaments").select("*").order("start_date", { ascending: false }),
  ]);
  if (sports.error) throw sports.error;
  if (tournaments.error) throw tournaments.error;
  return { sports: sports.data as SportWithEvents[], tournaments: tournaments.data as Tournament[] };
}

export function SportsView() {
  const { data, error, loading } = useQuery(load, "sports-page");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">รายการแข่งขัน</h1>
        <p className="text-sm text-slate-500">ชนิดกีฬาและรายการที่แข่งขันทั้งหมด</p>
      </div>

      {data && data.tournaments.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {data.tournaments.map((t) => (
            <div key={t.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="font-bold">{t.name}</p>
              {t.description && <p className="mt-1 text-sm text-slate-600">{t.description}</p>}
              <p className="mt-2 text-xs text-slate-500">
                {t.location && <>📍 {t.location} · </>}
                {t.start_date && <>🗓 {t.start_date}</>}
                {t.end_date && t.end_date !== t.start_date && <> ถึง {t.end_date}</>}
              </p>
            </div>
          ))}
        </div>
      )}

      {error && <ErrorBox message={error} />}
      {loading ? (
        <Loading />
      ) : data!.sports.length === 0 ? (
        <Empty>ยังไม่มีชนิดกีฬา</Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {data!.sports.map((s) => (
            <section key={s.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <Link href={`/sports/${s.id}`} className="text-lg font-bold hover:text-brand-700">
                {s.icon} {s.name}
              </Link>
              {s.events.length === 0 ? (
                <p className="mt-2 text-sm text-slate-400">ยังไม่มีรายการ</p>
              ) : (
                <ul className="mt-2 divide-y divide-slate-100">
                  {s.events.map((e) => (
                    <li key={e.id}>
                      <Link href={`/events/${e.id}`} className="flex justify-between py-2 text-sm hover:text-brand-700">
                        <span>{e.name}</span>
                        {e.category && <span className="text-slate-400">{e.category}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
