"use client";

import { useCallback, useSyncExternalStore } from "react";

const KEY = "myTeamId";
const EVENT = "my-team-change";

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** สีที่ผู้ชมเลือกติดตาม จำไว้ในเบราว์เซอร์และใช้ร่วมกันทุกหน้า (null = ทุกสี) */
export function useMyTeam() {
  const value = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(KEY),
    () => null,
  );
  const setTeam = useCallback((id: number | null) => {
    if (id == null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, String(id));
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return [value ? Number(value) : null, setTeam] as const;
}
