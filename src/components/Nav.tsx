"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "หน้าแรก" },
  { href: "/schedule", label: "ตารางแข่ง" },
  { href: "/results", label: "ผลการแข่งขัน" },
  { href: "/standings", label: "ตารางคะแนน" },
  { href: "/sports", label: "รายการแข่งขัน" },
  { href: "/teams", label: "ทีม" },
];

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto text-sm">
      {LINKS.map((l) => {
        const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`whitespace-nowrap rounded-full px-3 py-1.5 transition ${
              active ? "bg-white text-brand-800 font-semibold" : "text-brand-100 hover:bg-white/15"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function NavFallback() {
  return (
    <nav className="flex gap-1 overflow-x-auto text-sm">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} className="whitespace-nowrap rounded-full px-3 py-1.5 text-slate-300">
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
