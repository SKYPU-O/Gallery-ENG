"use client";

import { useQuery } from "@/hooks/useLiveQuery";
import { supabase } from "@/lib/supabase";
import type { Venue } from "@/lib/database.types";
import { Empty, ErrorBox, Loading } from "@/components/ui";

/** ลิงก์ Google Maps แบบฝังได้ (มี /embed หรือ output=embed) จะแสดงเป็นแผนที่ ลิงก์อื่นแสดงเป็นปุ่ม */
function embeddable(url: string) {
  try {
    const u = new URL(url);
    return /(^|\.)google\.[a-z.]+$/.test(u.hostname) && (u.pathname.startsWith("/maps/embed") || u.searchParams.get("output") === "embed");
  } catch {
    return false;
  }
}

export function VenuesView() {
  const { data, error, loading } = useQuery(async () => {
    const { data, error } = await supabase.from("venues").select("*").order("id");
    if (error) throw error;
    return data as Venue[];
  }, "venues");

  if (error) return <ErrorBox message={error} />;
  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">แผนที่สนาม</h1>
        <p className="text-sm text-stone-500">สถานที่แข่งขันของแต่ละกีฬา</p>
      </div>
      {data!.length === 0 ? (
        <Empty>ยังไม่มีข้อมูลสนาม</Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {data!.map((v) => (
            <article key={v.id} className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
              {v.map_url && embeddable(v.map_url) ? (
                <iframe src={v.map_url} title={v.name} className="aspect-video w-full" loading="lazy" />
              ) : v.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={v.image_url} alt={v.name} className="aspect-video w-full object-cover" />
              ) : null}
              <div className="p-4">
                <h2 className="text-lg font-bold">📍 {v.name}</h2>
                {v.description && <p className="mt-1 whitespace-pre-wrap text-sm text-stone-600">{v.description}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  {v.map_url && (
                    <a href={v.map_url} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-brand-800 px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-700">
                      เปิดใน Google Maps ↗
                    </a>
                  )}
                  {v.image_url && v.map_url && embeddable(v.map_url) && (
                    <a href={v.image_url} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm">
                      ดูแผนผัง ↗
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
