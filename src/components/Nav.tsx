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
