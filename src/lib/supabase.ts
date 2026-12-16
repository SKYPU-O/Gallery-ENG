import { createClient } from "@supabase/supabase-js";

// publishable key เปิดเผยได้ ข้อมูลถูกป้องกันด้วย Row Level Security (อ่านได้ทุกคน เขียนได้เฉพาะแอดมิน)
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://hfisahnbsncawxfsjpfj.supabase.co";
const key =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_PBHrjgxVWtahjQE0iAQAOw_JRcU215j";

export const supabase = createClient(url, key);
