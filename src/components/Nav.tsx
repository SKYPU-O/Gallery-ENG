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

function LinkRow({ pathname }: { pathname: string }) {
  return (
    <nav className="-mx-1 flex gap-1 overflow-x-auto pb-1 text-sm">
      {MAIN_LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={`whitespace-nowrap rounded-full px-3 py-1.5 transition ${
            isActive(pathname, l.href) ? "bg-white font-semibold text-brand-800" : "text-brand-100 hover:bg-white/15"
          }`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}

export function InfoLinks() {
  return (
    <div className="hidden gap-3 text-xs text-brand-100 sm:flex">
      {INFO_LINKS.map((l) => (
        <Link key={l.href} href={l.href} className="whitespace-nowrap hover:text-white hover:underline">
          {l.label}
        </Link>
      ))}
    </div>
  );
}
