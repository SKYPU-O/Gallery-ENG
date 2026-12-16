"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { INFO_LINKS, MAIN_LINKS } from "@/lib/links";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function NavLinks() {
  const pathname = usePathname();
  return <LinkRow pathname={pathname} />;
}

export function NavFallback() {
  return <LinkRow pathname="" />;
}

/** แถบเมนูหลักแบบแท็บ ขีดเส้นใต้หน้าที่เปิดอยู่ */
function LinkRow({ pathname }: { pathname: string }) {
  return (
    <nav className="-mx-4 flex gap-5 overflow-x-auto px-4 text-sm">
      {MAIN_LINKS.map((l) => {
        const on = isActive(pathname, l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`whitespace-nowrap border-b-2 py-2.5 transition ${
              on ? "border-brand-500 font-bold text-white" : "border-transparent text-neutral-400 hover:text-white"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function InfoLinks() {
  return (
    <div className="hidden gap-4 text-xs text-neutral-300 sm:flex">
      {INFO_LINKS.map((l) => (
        <Link key={l.href} href={l.href} className="whitespace-nowrap hover:text-white">
          {l.label}
        </Link>
      ))}
    </div>
  );
}

const BOTTOM_LINKS = [
  { href: "/", label: "หน้าแรก", icon: "🏠" },
  { href: "/schedule", label: "ตารางแข่ง", icon: "📅" },
  { href: "/results", label: "ผล", icon: "🏁" },
  { href: "/standings", label: "คะแนน", icon: "📊" },
  { href: "/more", label: "เมนู", icon: "☰" },
];

/** แถบเมนูติดล่างจอ แสดงเฉพาะบนมือถือ */
export function BottomBar() {
  const pathname = usePathname();
  return <BottomRow pathname={pathname} />;
}

export function BottomBarFallback() {
  return <BottomRow pathname="" />;
}

function BottomRow({ pathname }: { pathname: string }) {
  const inMore = !BOTTOM_LINKS.slice(0, 4).some((l) => isActive(pathname, l.href)) && pathname !== "";
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-brand-800 bg-brand-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden">
      <div className="grid grid-cols-5">
        {BOTTOM_LINKS.map((l) => {
          const on = l.href === "/more" ? inMore : isActive(pathname, l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex flex-col items-center gap-0.5 py-2 text-[11px] transition active:scale-95 ${
                on ? "text-white" : "text-neutral-400"
              }`}
            >
              <span className={`text-lg leading-none ${on ? "" : "opacity-70 grayscale"}`}>{l.icon}</span>
              <span className={on ? "font-semibold" : ""}>{l.label}</span>
              <span className={`h-0.5 w-6 rounded-full ${on ? "bg-brand-500" : "bg-transparent"}`} />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
