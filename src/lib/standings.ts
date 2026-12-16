import { supabase } from "./supabase";
import type { EventStanding, Sport, SportEvent, Team } from "./database.types";

export const POINTS = { win: 3, draw: 1, loss: 0 };

export type Row = { team: Team; played: number; wins: number; draws: number; losses: number; scoreFor: number; points: number };
export type EventTable = { event: SportEvent; rows: Row[] };
export type SportTable = { sport: Sport; events: EventTable[]; rows: Row[] };

function emptyRow(team: Team): Row {
  return { team, played: 0, wins: 0, draws: 0, losses: 0, scoreFor: 0, points: 0 };
}

function addInto(target: Row, s: Pick<Row, "played" | "wins" | "draws" | "losses" | "scoreFor" | "points">) {
  target.played += s.played;
  target.wins += s.wins;
  target.draws += s.draws;
  target.losses += s.losses;
  target.scoreFor += s.scoreFor;
  target.points += s.points;
}

export function sortRows(rows: Row[]) {
  return rows.sort(
    (a, b) => b.points - a.points || b.wins - a.wins || b.scoreFor - a.scoreFor || a.team.name.localeCompare(b.team.name, "th"),
  );
}

/** ตารางคะแนนของทุกสี แยกตามรายการ ตามกีฬา และคะแนนรวม (ชนะ 3 เสมอ 1 แพ้ 0) */
export async function fetchStandings() {
  const [teamsRes, sportsRes, standRes] = await Promise.all([
    supabase.from("teams").select("*").order("id"),
    supabase.from("sports").select("*, events(*)").order("id"),
    supabase.from("event_standings").select("*"),
  ]);
  if (teamsRes.error) throw teamsRes.error;
  if (sportsRes.error) throw sportsRes.error;
  if (standRes.error) throw standRes.error;

  const teams = teamsRes.data as Team[];
  const standings = standRes.data as EventStanding[];
  const overall = new Map(teams.map((t) => [t.id, emptyRow(t)]));

  const sports: SportTable[] = (sportsRes.data as (Sport & { events: SportEvent[] })[]).map((sport) => {
    const sportRows = new Map(teams.map((t) => [t.id, emptyRow(t)]));
    const events = [...sport.events]
      .sort((a, b) => a.id - b.id)
      .map((event) => {
        const rows = teams.map((team) => {
          const s = standings.find((x) => x.event_id === event.id && x.team_id === team.id);
          const row = emptyRow(team);
          if (s) {
            addInto(row, {
              played: s.played ?? 0,
              wins: s.wins ?? 0,
              draws: s.draws ?? 0,
              losses: s.losses ?? 0,
              scoreFor: s.score_for ?? 0,
              points: (s.wins ?? 0) * POINTS.win + (s.draws ?? 0) * POINTS.draw,
            });
          }
          addInto(sportRows.get(team.id)!, row);
          addInto(overall.get(team.id)!, row);
          return row;
        });
        return { event, rows: sortRows(rows) };
      });
    return { sport, events, rows: sortRows([...sportRows.values()]) };
  });

  return { teams, sports, overall: sortRows([...overall.values()]) };
}
