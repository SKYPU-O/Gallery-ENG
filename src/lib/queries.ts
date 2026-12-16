import { supabase } from "./supabase";
import type { Match, MatchParticipant, Sport, SportEvent, Team, Tournament } from "./database.types";

export type MatchWithDetails = Match & {
  event: (Pick<SportEvent, "id" | "name" | "category" | "sport_id" | "has_bracket"> & {
    sport: Pick<Sport, "id" | "name" | "icon" | "scoring_unit"> | null;
    tournament: Pick<Tournament, "id" | "name"> | null;
  }) | null;
  participants: (MatchParticipant & {
    team: Pick<Team, "id" | "name" | "short_name" | "color" | "logo_url"> | null;
  })[];
};

export const MATCH_SELECT = `
  id, event_id, status, round, venue, period, notes, stream_url, bracket_round, bracket_slot, best_of, scheduled_at, started_at, ended_at, created_at, updated_at,
  event:events ( id, name, category, sport_id, has_bracket,
    sport:sports ( id, name, icon, scoring_unit ),
    tournament:tournaments ( id, name ) ),
  participants:match_participants ( match_id, team_id, score, side, is_winner, result_rank, updated_at,
    team:teams ( id, name, short_name, color, logo_url ) )
`;

export type MatchFilter = {
  status?: Match["status"][];
  eventId?: number;
  matchId?: number;
  ascending?: boolean;
  limit?: number;
};

export async function fetchMatches(filter: MatchFilter = {}): Promise<MatchWithDetails[]> {
  let q = supabase.from("matches").select(MATCH_SELECT);
  if (filter.status?.length) q = q.in("status", filter.status);
  if (filter.eventId) q = q.eq("event_id", filter.eventId);
  if (filter.matchId) q = q.eq("id", filter.matchId);
  q = q.order("scheduled_at", { ascending: filter.ascending ?? true, nullsFirst: false });
  if (filter.limit) q = q.limit(filter.limit);
  const { data, error } = await q;
  if (error) throw error;
  return ((data ?? []) as unknown as MatchWithDetails[]).map(sortParticipants);
}

export function sortParticipants(m: MatchWithDetails): MatchWithDetails {
  const ranked = m.participants.some((p) => p.result_rank != null);
  const participants = [...m.participants].sort((a, b) =>
    ranked
      ? (a.result_rank ?? 999) - (b.result_rank ?? 999)
      : (a.side ?? 99) - (b.side ?? 99) || a.team_id - b.team_id,
  );
  return { ...m, participants };
}
