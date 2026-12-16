"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { fetchMatches, type MatchWithDetails } from "@/lib/queries";
import type { MatchStatus } from "@/lib/database.types";
import { STATUS_LABEL, formatDateTime } from "@/lib/format";
import { useLiveQuery, useQuery } from "@/hooks/useLiveQuery";
import { NEXT_FOR_LOSER, NEXT_FOR_WINNER } from "@/lib/bracket";
import { NewMatchForm } from "./NewMatchForm";
import { AnnouncementsAdmin } from "./AnnouncementsAdmin";
import { BracketSetup } from "./BracketSetup";
import { CsvImport } from "./CsvImport";
import { RulesAdmin, VenuesAdmin } from "./InfoAdmin";
import { Empty, ErrorBox, LiveIndicator, Loading, StatusBadge, TeamDot } from "@/components/ui";

export function AdminView() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return;
    supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", session.user.id)
      .maybeSingle()
      .then(({ data }) => setIsAdmin(!!data));
  }, [session]);

  if (session === undefined) return <Loading />;
  if (!session) return <Login />;
  if (isAdmin === null) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">บันทึกผลการแข่งขันสด</h1>
          <p className="text-sm text-slate-500">เข้าสู่ระบบเป็น {session.user.email}</p>
        </div>
        <button onClick={() => supabase.auth.signOut()} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100">
          ออกจากระบบ
        </button>
      </div>
      {isAdmin ? (
        <AdminTabs />
      ) : (
        <ErrorBox message="บัญชีนี้ยังไม่ได้เป็นผู้ดูแล ให้เพิ่ม user id ของบัญชีนี้ลงในตาราง admins ใน Supabase ก่อน" />
      )}
    </div>
  );
}

const TABS = [
  { id: "live", label: "ผลสด / แมตช์" },
  { id: "bracket", label: "สายแข่ง E-SPORT" },
  { id: "announce", label: "ประกาศด่วน" },
  { id: "athletes", label: "นักกีฬา (CSV)" },
  { id: "venues", label: "สนาม" },
  { id: "rules", label: "กติกา" },
] as const;

function AdminTabs() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("live");
  return (
    <div className="space-y-4">
      <div className="flex gap-1 overflow-x-auto border-b border-slate-200">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold ${tab === t.id ? "border-brand-800 text-brand-800" : "border-transparent text-slate-500 hover:text-slate-800"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "live" && <MatchEditorList />}
      {tab === "bracket" && <BracketSetup />}
      {tab === "announce" && <AnnouncementsAdmin />}
      {tab === "athletes" && <CsvImport />}
      {tab === "venues" && <VenuesAdmin />}
      {tab === "rules" && <RulesAdmin />}
    </div>
  );
}

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="mx-auto max-w-sm space-y-3 rounded-2xl border border-slate-200 bg-white p-6"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        setBusy(false);
        setError(error ? "อีเมลหรือรหัสผ่านไม่ถูกต้อง" : null);
      }}
    >
      <h1 className="text-xl font-extrabold">เข้าสู่ระบบผู้ดูแล</h1>
      <input className="w-full rounded-lg border border-slate-300 px-3 py-2" type="email" placeholder="อีเมล" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input className="w-full rounded-lg border border-slate-300 px-3 py-2" type="password" placeholder="รหัสผ่าน" value={password} onChange={(e) => setPassword(e.target.value)} required />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={busy} className="w-full rounded-lg bg-brand-800 py-2 font-semibold text-white disabled:opacity-50">
        {busy ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบ"}
      </button>
    </form>
  );
}

function MatchEditorList() {
  const [showFinished, setShowFinished] = useState(false);
  const { data, error, loading, connected } = useLiveQuery(
    () =>
      showFinished
        ? fetchMatches({ status: ["finished", "cancelled"], ascending: false, limit: 50 })
        : fetchMatches({ status: ["live", "scheduled", "postponed"] }),
    `admin-${showFinished}`,
  );
  return (
    <div className="space-y-4">
      <NewMatchForm />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1 rounded-full bg-white p-1 text-sm ring-1 ring-slate-200">
          <button onClick={() => setShowFinished(false)} className={`rounded-full px-3 py-1 ${!showFinished ? "bg-brand-800 font-semibold text-white" : ""}`}>
            กำลังแข่ง / รอแข่ง
          </button>
          <button onClick={() => setShowFinished(true)} className={`rounded-full px-3 py-1 ${showFinished ? "bg-brand-800 font-semibold text-white" : ""}`}>
            จบแล้ว (แก้ไขผล)
          </button>
        </div>
        <LiveIndicator connected={connected} />
      </div>
      {showFinished && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          แก้คะแนนแล้วกด &quot;จบการแข่งขัน&quot; อีกครั้งเพื่อคำนวณผู้ชนะใหม่ หรือกด &quot;กำลังแข่ง&quot; เพื่อเปิดแมตช์กลับมาแข่งต่อ
        </p>
      )}
      {error && <ErrorBox message={error} />}
      {loading ? (
        <Loading />
      ) : data!.length === 0 ? (
        <Empty>{showFinished ? "ยังไม่มีแมตช์ที่จบแล้ว" : "ไม่มีแมตช์ที่กำลังแข่งหรือรอแข่ง กดปุ่มเพิ่มแมตช์ใหม่ด้านบนเพื่อสร้างแมตช์"}</Empty>
      ) : (
        data!.map((m) => <MatchEditor key={m.id} match={m} />)
      )}
    </div>
  );
}

function MatchEditor({ match }: { match: MatchWithDetails }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [period, setPeriod] = useState(match.period ?? "");
  const [stream, setStream] = useState(match.stream_url ?? "");
  const [when, setWhen] = useState(
    match.scheduled_at ? new Date(match.scheduled_at).toLocaleString("sv-SE", { timeZone: "Asia/Bangkok" }).slice(0, 16).replace(" ", "T") : "",
  );
  const [venue, setVenue] = useState(match.venue ?? "");
  const [ev, setEv] = useState({ event_type: "", minute: "", team_id: "", athlete_id: "", points: "", description: "" });
  const teamKey = match.participants.map((p) => p.team_id).join(",");
  const roster = useQuery(async () => {
    if (!teamKey) return [] as { athlete_id: number; team_id: number; athlete: { full_name: string } | null }[];
    const { data, error } = await supabase
      .from("event_rosters")
      .select("athlete_id, team_id, athlete:athletes(full_name)")
      .eq("event_id", match.event_id)
      .in("team_id", teamKey.split(",").map(Number));
    if (error) throw error;
    return data as unknown as { athlete_id: number; team_id: number; athlete: { full_name: string } | null }[];
  }, `roster-${match.event_id}-${teamKey}`);
  const ranked = match.participants.length > 2 || match.participants.some((p) => p.result_rank != null);

  const run = async (p: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await p;
    setMsg(error ? `บันทึกไม่สำเร็จ: ${error.message}` : null);
    return !error;
  };

  const setStatus = async (status: MatchStatus) => {
    const now = new Date().toISOString();
    const patch: Record<string, unknown> = { status };
    if (status === "live" && !match.started_at) patch.started_at = now;
    if (status === "finished") {
      patch.ended_at = now;
      // ตัดสินผู้ชนะ: ถ้ามีอันดับให้ใช้อันดับ 1 ไม่งั้นใช้คะแนนสูงสุด (คะแนนเท่ากัน = เสมอ)
      const best = ranked && match.participants.some((p) => p.result_rank != null)
        ? match.participants.filter((p) => p.result_rank === 1).map((p) => p.team_id)
        : (() => {
            const max = Math.max(...match.participants.map((p) => p.score));
            const top = match.participants.filter((p) => p.score === max);
            return top.length === 1 ? [top[0].team_id] : [];
          })();
      for (const p of match.participants) {
        await run(
          supabase.from("match_participants").update({ is_winner: best.includes(p.team_id) })
            .eq("match_id", match.id).eq("team_id", p.team_id),
        );
      }
      if (match.bracket_round === 1 && match.bracket_slot) {
        if (best.length !== 1 || match.participants.length !== 2) {
          await run(supabase.from("matches").update(patch).eq("id", match.id));
          setMsg("คะแนนเสมอ ระบบจึงยังไม่ส่งทีมเข้ารอบถัดไป แก้คะแนนแล้วกดจบการแข่งขันอีกครั้ง");
          return;
        }
        const loser = match.participants.find((p) => p.team_id !== best[0])!.team_id;
        await advance(NEXT_FOR_WINNER, best[0]);
        await advance(NEXT_FOR_LOSER, loser);
      }
    }
    await run(supabase.from("matches").update(patch).eq("id", match.id));
  };

  // ส่งทีมเข้าแมตช์รอบถัดไปของสายน็อกเอาต์ (ฝั่งเดียวกับหมายเลขคู่)
  const advance = async (to: { round: number; slot: number }, teamId: number) => {
    const { data: next } = await supabase
      .from("matches")
      .select("id")
      .eq("event_id", match.event_id)
      .eq("bracket_round", to.round)
      .eq("bracket_slot", to.slot)
      .maybeSingle();
    if (!next) return;
    await supabase.from("match_participants").delete().eq("match_id", next.id).eq("side", match.bracket_slot!);
    await run(
      supabase.from("match_participants").upsert({ match_id: next.id, team_id: teamId, side: match.bracket_slot, score: 0 }),
    );
  };

  const updateParticipant = (teamId: number, patch: { score?: number; result_rank?: number | null }) =>
    run(supabase.from("match_participants").update(patch).eq("match_id", match.id).eq("team_id", teamId));

  return (
    <div className={`rounded-xl border bg-white p-4 ${match.status === "live" ? "border-red-300" : "border-slate-200"}`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="font-bold">
          {match.event?.sport?.icon} {match.event?.sport?.name} · {match.event?.name}
          {match.round ? ` · ${match.round}` : ""}
          <span className="ml-2 text-xs font-normal text-slate-500">{formatDateTime(match.scheduled_at)}</span>
        </p>
        <StatusBadge status={match.status} />
      </div>

      <div className="space-y-2">
        {match.participants.map((p) => (
          <div key={p.team_id} className="flex flex-wrap items-center gap-2">
            <TeamDot team={p.team} />
            <span className="min-w-28 flex-1 font-medium">{p.team?.name}</span>
            {ranked && (
              <label className="flex items-center gap-1 text-xs text-slate-500">
                อันดับ
                <input
                  type="number"
                  min={1}
                  defaultValue={p.result_rank ?? ""}
                  className="w-14 rounded border border-slate-300 px-1.5 py-1 text-sm"
                  onBlur={(e) => updateParticipant(p.team_id, { result_rank: e.target.value ? Number(e.target.value) : null })}
                />
              </label>
            )}
            <button onClick={() => updateParticipant(p.team_id, { score: Math.max(0, p.score - 1) })} className="h-8 w-8 rounded-lg border border-slate-300 font-bold hover:bg-slate-100">−</button>
            <span className="w-12 text-center text-xl font-extrabold tabular-nums">{p.score}</span>
            <button onClick={() => updateParticipant(p.team_id, { score: p.score + 1 })} className="h-8 w-8 rounded-lg bg-brand-800 font-bold text-white hover:bg-brand-700">+</button>
          </div>
        ))}
        {match.participants.length === 0 && <p className="text-sm text-slate-400">ยังไม่มีทีมในแมตช์นี้ (เพิ่มในตาราง match_participants)</p>}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
        {(["live", "finished", "postponed", "scheduled"] as MatchStatus[])
          .filter((s) => s !== match.status || s === "finished")
          .map((s) => (
            <button key={s} onClick={() => setStatus(s)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${s === "live" ? "bg-red-600 text-white" : s === "finished" ? "bg-emerald-600 text-white" : "border border-slate-300"}`}>
              {s === "live" ? "เริ่มแข่ง / กำลังแข่ง" : s === "finished" ? (match.status === "finished" ? "บันทึกผลใหม่" : "จบการแข่งขัน") : STATUS_LABEL[s]}
            </button>
          ))}
        <form
          className="ml-auto flex items-center gap-1"
          onSubmit={(e) => {
            e.preventDefault();
            run(supabase.from("matches").update({ period: period || null }).eq("id", match.id));
          }}
        >
          <input value={period} onChange={(e) => setPeriod(e.target.value)} placeholder="ช่วงเวลา เช่น ครึ่งแรก, เซต 2" className="w-48 rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
          <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">บันทึก</button>
        </form>
      </div>

      <form
        className="mt-3 flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(
            supabase
              .from("matches")
              .update({ scheduled_at: when ? new Date(`${when}:00+07:00`).toISOString() : null, venue: venue.trim() || null })
              .eq("id", match.id),
          );
        }}
      >
        <span className="text-sm">🗓</span>
        <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
        <input value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="สนาม" className="w-40 rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
        <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">บันทึกเวลา/สนาม</button>
      </form>

      {match.bracket_round != null && (
        <div className="mt-3 flex items-center gap-2 text-sm">
          <span>รูปแบบ</span>
          {[1, 3, 5].map((n) => (
            <button
              key={n}
              onClick={() => run(supabase.from("matches").update({ best_of: n }).eq("id", match.id))}
              className={`rounded-lg px-3 py-1.5 font-semibold ${match.best_of === n ? "bg-brand-800 text-white" : "border border-slate-300"}`}
            >
              BO{n}
            </button>
          ))}
        </div>
      )}

      <form
        className="mt-3 flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(supabase.from("matches").update({ stream_url: stream.trim() || null }).eq("id", match.id));
        }}
      >
        <span className="text-sm">📺</span>
        <input value={stream} onChange={(e) => setStream(e.target.value)} placeholder="ลิงก์ถ่ายทอดสด (YouTube, Facebook, Twitch)" className="flex-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
        <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">บันทึกลิงก์</button>
      </form>

      <form
        className="mt-3 grid gap-2 sm:grid-cols-[1fr_4rem_1fr_1fr_4rem_1fr_auto]"
        onSubmit={async (e) => {
          e.preventDefault();
          const ok = await run(
            supabase.from("match_events").insert({
              match_id: match.id,
              event_type: ev.event_type,
              minute: ev.minute || null,
              team_id: ev.team_id ? Number(ev.team_id) : null,
              athlete_id: ev.athlete_id ? Number(ev.athlete_id) : null,
              points: ev.points ? Number(ev.points) : null,
              description: ev.description || null,
            }),
          );
          if (ok) setEv({ event_type: "", minute: "", team_id: "", athlete_id: "", points: "", description: "" });
        }}
      >
        <input required value={ev.event_type} onChange={(e) => setEv({ ...ev, event_type: e.target.value })} placeholder="เหตุการณ์ เช่น ประตู, ใบเหลือง" className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
        <input value={ev.minute} onChange={(e) => setEv({ ...ev, minute: e.target.value })} placeholder="นาที" className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
        <select value={ev.team_id} onChange={(e) => setEv({ ...ev, team_id: e.target.value, athlete_id: "" })} className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm">
          <option value="">ทีม</option>
          {match.participants.map((p) => (
            <option key={p.team_id} value={p.team_id}>{p.team?.name}</option>
          ))}
        </select>
        <select
          value={ev.athlete_id}
          onChange={(e) => {
            const r = roster.data?.find((x) => String(x.athlete_id) === e.target.value);
            setEv({ ...ev, athlete_id: e.target.value, team_id: r ? String(r.team_id) : ev.team_id });
          }}
          className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
        >
          <option value="">นักกีฬา</option>
          {roster.data
            ?.filter((r) => !ev.team_id || String(r.team_id) === ev.team_id)
            .map((r) => (
              <option key={r.athlete_id} value={r.athlete_id}>{r.athlete?.full_name}</option>
            ))}
        </select>
        <input type="number" value={ev.points} onChange={(e) => setEv({ ...ev, points: e.target.value })} placeholder="แต้ม" className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
        <input value={ev.description} onChange={(e) => setEv({ ...ev, description: e.target.value })} placeholder="รายละเอียด" className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
        <button className="rounded-lg bg-brand-800 px-3 py-1.5 text-sm font-semibold text-white">เพิ่ม</button>
      </form>

      {msg && <p className="mt-2 text-sm text-red-600">{msg}</p>}
    </div>
  );
}
