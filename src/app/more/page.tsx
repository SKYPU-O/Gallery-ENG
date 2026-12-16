import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "เมนู" };

const SECTIONS = [
  {
    title: "การแข่งขัน",
    links: [
      { href: "/schedule", label: "ตารางแข่ง", icon: "📅" },
      { href: "/results", label: "ผลการแข่งขัน", icon: "🏁" },
      { href: "/standings", label: "ตารางคะแนน", icon: "📊" },
      { href: "/bracket", label: "สายแข่ง E-SPORT", icon: "🎮" },
    ],
  },
  {
    title: "ข้อมูล",
    links: [
      { href: "/teams", label: "ทีมและนักกีฬา", icon: "👥" },
      { href: "/stats", label: "สถิตินักกีฬา", icon: "🏅" },
      { href: "/sports", label: "รายการแข่งขัน", icon: "🏆" },
      { href: "/rules", label: "กติกา", icon: "📖" },
      { href: "/venues", label: "แผนที่สนาม", icon: "📍" },
    ],
  },
  { title: "ผู้ดูแล", links: [{ href: "/admin", label: "สำหรับผู้ดูแล", icon: "🔒" }] },
];

/** หน้ารวมเมนูทั้งหมด สำหรับปุ่ม "เมนู" บนมือถือ */
export default function MorePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">เมนู</h1>
      {SECTIONS.map((s) => (
        <section key={s.title}>
          <h2 className="mb-2 text-sm font-semibold text-stone-500">{s.title}</h2>
          <div className="divide-y divide-stone-100 overflow-hidden rounded-2xl bg-white ring-1 ring-stone-200">
            {s.links.map((l) => (
              <Link key={l.href} href={l.href} className="flex items-center gap-3 px-4 py-3.5 transition active:bg-stone-100">
                <span className="text-xl">{l.icon}</span>
                <span className="flex-1">{l.label}</span>
                <span className="text-stone-300">›</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
