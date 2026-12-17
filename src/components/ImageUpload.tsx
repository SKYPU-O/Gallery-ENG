"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

/** อัปโหลดรูปขึ้นที่เก็บไฟล์ของ Supabase (ถัง images) แล้วคืนลิงก์สาธารณะ */
export async function uploadImage(file: File, folder: string) {
  const ext = file.name.split(".").pop()?.toLowerCase() || "png";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("images").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  return supabase.storage.from("images").getPublicUrl(path).data.publicUrl;
}

/** ปุ่มเลือกรูปจากเครื่อง พร้อมตัวอย่างรูป */
export function ImagePicker({
  value,
  onChange,
  folder,
  label = "เลือกรูปจากเครื่อง",
}: {
  value: string;
  onChange: (url: string) => void;
  folder: string;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  return (
    <div className="flex flex-wrap items-center gap-3">
      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" className="h-16 w-24 rounded-lg object-cover ring-1 ring-slate-200" />
      )}
      <label className={`cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-sm ${busy ? "opacity-50" : "hover:bg-slate-50"}`}>
        {busy ? "กำลังอัปโหลด…" : value ? "เปลี่ยนรูป" : `🖼 ${label}`}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          disabled={busy}
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            if (file.size > 5 * 1024 * 1024) return setErr("รูปใหญ่เกิน 5 MB");
            setBusy(true);
            setErr(null);
            try {
              onChange(await uploadImage(file, folder));
            } catch (x) {
              setErr(`อัปโหลดไม่สำเร็จ: ${(x as Error).message}`);
            } finally {
              setBusy(false);
            }
          }}
        />
      </label>
      {value && (
        <button type="button" onClick={() => onChange("")} className="text-sm text-slate-500 underline">
          เอารูปออก
        </button>
      )}
      {err && <span className="text-sm text-red-600">{err}</span>}
    </div>
  );
}
