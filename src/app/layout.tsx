import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Noto_Sans_Thai } from "next/font/google";
import { INFO_LINKS } from "@/lib/links";
import { InfoLinks, NavFallback, NavLinks } from "@/components/Nav";
import { AnnouncementBanner } from "@/components/AnnouncementBanner";
import "./globals.css";

const notoThai = Noto_Sans_Thai({
  variable: "--font-thai",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: { default: "ผลการแข่งขันกีฬา", template: "%s | ผลการแข่งขันกีฬา" },
  description: "ตารางการแข่งขัน ผลการแข่งขันสด รายการแข่งขัน และรายชื่อนักกีฬาของแต่ละทีม",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={`${notoThai.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">
        <header className="sticky top-0 z-20 bg-brand-800 text-white shadow-md">
          <div className="mx-auto max-w-5xl px-4 pt-3">
            <div className="flex items-center justify-between gap-3">
              <Link href="/" className="flex items-center gap-3 text-lg font-extrabold tracking-tight">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-white p-1 shadow-sm ring-2 ring-white/40">
                  <Image src="/logo.png" alt="โลโก้ผู้จัดการแข่งขัน" width={36} height={36} priority />
                </span>
                ผลการแข่งขันกีฬา
              </Link>
              <InfoLinks />
            </div>
            <div className="mt-2">
              <Suspense fallback={<NavFallback />}>
                <NavLinks />
              </Suspense>
            </div>
          </div>
          <AnnouncementBanner />
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">{children}</main>
        <footer className="bg-brand-950 py-6 text-center text-xs text-brand-200">
          <Image src="/logo.png" alt="" width={32} height={32} className="mx-auto mb-2 rounded-full bg-white p-0.5" />
          <div className="mb-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm">
            {[...INFO_LINKS, { href: "/admin", label: "สำหรับผู้ดูแล" }].map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-white hover:underline">{l.label}</Link>
            ))}
          </div>
          ข้อมูลอัปเดตแบบเรียลไทม์
        </footer>
      </body>
    </html>
  );
}
