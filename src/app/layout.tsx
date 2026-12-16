import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Noto_Sans_Thai } from "next/font/google";
import { NavFallback, NavLinks } from "@/components/Nav";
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
        <header className="sticky top-0 z-20 bg-slate-900 text-white shadow">
          <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-red-600">🏆</span>
              ผลการแข่งขันกีฬา
            </Link>
            <Suspense fallback={<NavFallback />}>
              <NavLinks />
            </Suspense>
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">{children}</main>
        <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400">
          ข้อมูลอัปเดตแบบเรียลไทม์ · <Link href="/admin" className="hover:underline">สำหรับผู้ดูแล</Link>
        </footer>
      </body>
    </html>
  );
}
