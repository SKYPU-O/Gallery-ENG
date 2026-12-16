import type { MatchStatus, Team } from "@/lib/database.types";
import { STATUS_LABEL } from "@/lib/format";

export function StatusBadge({ status }: { status: MatchStatus }) {
  const styles: Record<MatchStatus, string> = {
    live: "bg-red-600 text-white",
    scheduled: "bg-slate-200 text-slate-700",
    finished: "bg-emerald-100 text-emerald-800",
    postponed: "bg-amber-100 text-amber-800",
    cancelled: "bg-slate-100 text-slate-500 line-through",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}>
      {status === "live" && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />}
      {STATUS_LABEL[status]}
    </span>
  );
}

export function TeamDot({ team, size = 12 }: { team: Pick<Team, "color" | "logo_url" | "name"> | null; size?: number }) {
  if (team?.logo_url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={team.logo_url} alt={team.name} width={size * 2} height={size * 2} className="rounded-full object-cover" />;
  }
  return (
    <span
      className="inline-block shrink-0 rounded-full border border-black/10"
      style={{ width: size, height: size, background: team?.color ?? "#94a3b8" }}
    />
  );
}

export function LiveIndicator({ connected }: { connected: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
      <span className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-500 animate-pulse" : "bg-slate-300"}`} />
      {connected ? "อัปเดตอัตโนมัติ" : "กำลังเชื่อมต่อ…"}
    </span>
  );
}

export function Loading({ label = "กำลังโหลด…" }: { label?: string }) {
  return (
    <div className="space-y-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-20 animate-pulse rounded-xl bg-slate-200/70" />
      ))}
      <p className="sr-only">{label}</p>
    </div>
  );
}

export function ErrorBox({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      โหลดข้อมูลไม่สำเร็จ: {message}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
      {children}
    </div>
  );
}

export function SectionTitle({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <h2 className="border-l-4 border-brand-800 pl-2.5 text-lg font-bold text-slate-900">{children}</h2>
      {right}
    </div>
  );
}
