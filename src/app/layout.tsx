import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { IBM_Plex_Sans_Thai, Kanit } from "next/font/google";
import { INFO_LINKS } from "@/lib/links";
import { InfoLinks, NavFallback, NavLinks } from "@/components/Nav";
import { AnnouncementBanner } from "@/components/AnnouncementBanner";
import "./globals.css";

const bodyFont = IBM_Plex_Sans_Thai({
  variable: "--font-thai",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
});

// ฟอนต์หัวข้อและตัวเลขคะแนน
const displayFont = Kanit({
  variable: "--font-kanit",
  subsets: ["thai", "latin"],
  weight: ["500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: { default: "ENGIN-SPORTGAME", template: "%s | ENGIN-SPORTGAME" },
  description: "ตารางการแข่งขัน ผลการแข่งขันสด รายการแข่งขัน และรายชื่อนักกีฬาของแต่ละทีม",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={`${bodyFont.variable} ${displayFont.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-stone-100 text-stone-900">
        <header className="sticky top-0 z-20 shadow-sm">
          <div className="border-b-2 border-brand-800 bg-brand-950 text-white">
            <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-2.5">
              <Link href="/" className="flex items-center gap-2.5 font-extrabold tracking-tight">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-white p-0.5">
                  <Image src="/logo.png" alt="โลโก้ผู้จัดการแข่งขัน" width={28} height={28} priority />
                </span>
                <span className="font-display text-lg font-bold tracking-wide">ENGIN-SPORTGAME</span>
              </Link>
              <InfoLinks />
            </div>
          </div>
          <div className="bg-brand-900">
            <div className="mx-auto max-w-4xl px-4">
              <Suspense fallback={<NavFallback />}>
                <NavLinks />
              </Suspense>
            </div>
          </div>
          <AnnouncementBanner />
        </header>
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">{children}</main>
        <footer className="mt-8 border-t-2 border-brand-800 bg-brand-950 py-6 text-center text-xs text-neutral-500">
          <Image src="/logo.png" alt="" width={32} height={32} className="mx-auto mb-2 rounded-full bg-white p-0.5" />
          <div className="mb-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-neutral-300">
            {[...INFO_LINKS, { href: "/admin", label: "สำหรับผู้ดูแล" }].map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-white">{l.label}</Link>
            ))}
          </div>
          ENGIN-SPORTGAME · ข้อมูลอัปเดตแบบเรียลไทม์
        </footer>
      </body>
    </html>
  );
}
