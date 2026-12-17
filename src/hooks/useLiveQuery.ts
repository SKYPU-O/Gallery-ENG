"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";

// ตารางที่เปิด Realtime ไว้ใน Supabase
const DEFAULT_TABLES = ["matches", "match_participants", "match_events"];

/**
 * โหลดข้อมูลครั้งแรก แล้วโหลดใหม่อัตโนมัติทุกครั้งที่ตารางผลการแข่งขันมีการเปลี่ยนแปลง
 * (คะแนน สถานะ หรือเหตุการณ์ในแมตช์) ผ่าน Supabase Realtime
 */
export function useLiveQuery<T>(fetcher: () => Promise<T>, key: string, tables: string[] = DEFAULT_TABLES) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [tick, setTick] = useState(0);
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const load = async () => {
      try {
        const result = await fetcherRef.current();
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "โหลดข้อมูลไม่สำเร็จ");
      }
    };
    load();

    // รวมการเปลี่ยนแปลงที่เกิดติดกันให้โหลดครั้งเดียว
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(load, 300);
    };

    let channel = supabase.channel(`live-${key}-${Math.random().toString(36).slice(2)}`);
    for (const table of tables) {
      channel = channel.on("postgres_changes", { event: "*", schema: "public", table }, schedule);
    }
    channel.subscribe((status) => {
      if (!cancelled) setConnected(status === "SUBSCRIBED");
    });

    return () => {
      cancelled = true;
      clearTimeout(timer);
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tables.join(",")]);

  // โหลดใหม่ทันทีหลังผู้ดูแลแก้ข้อมูล (ไม่ต้องรอ Realtime)
  useEffect(() => {
    if (tick === 0) return;
    let cancelled = false;
    fetcherRef.current().then((d) => !cancelled && setData(d)).catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [tick]);

  return { data, error, loading: data === null && error === null, connected, reload: () => setTick((t) => t + 1) };
}

/** โหลดข้อมูลครั้งเดียว สำหรับข้อมูลที่ไม่ค่อยเปลี่ยน (กีฬา ทีม นักกีฬา) */
export function useQuery<T>(fetcher: () => Promise<T>, key: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    let cancelled = false;
    fetcherRef
      .current()
      .then((d) => !cancelled && (setData(d), setError(null)))
      .catch((e) => !cancelled && setError(e instanceof Error ? e.message : "โหลดข้อมูลไม่สำเร็จ"));
    return () => {
      cancelled = true;
    };
  }, [key]);

  return { data, error, loading: data === null && error === null };
}
