// สร้างจากโครงสร้างฐานข้อมูล Supabase "sports-results" (ตัดส่วน helper ออก)
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type MatchStatus = "scheduled" | "live" | "finished" | "postponed" | "cancelled";

export type Tournament = {
  id: number;
  name: string;
  description: string | null;
  location: string | null;
  logo_url: string | null;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
};

export type Sport = {
  id: number;
  name: string;
  icon: string | null;
  scoring_unit: string | null;
  rules: string | null;
  created_at: string;
};

export type SportEvent = {
  id: number;
  name: string;
  category: string | null;
  sport_id: number;
  tournament_id: number;
  has_bracket: boolean;
  created_at: string;
};

export type Team = {
  id: number;
  name: string;
  short_name: string | null;
  color: string | null;
  logo_url: string | null;
  tournament_id: number;
  created_at: string;
};

export type Athlete = {
  id: number;
  full_name: string;
  nickname: string | null;
  photo_url: string | null;
  team_id: number | null;
  created_at: string;
};

export type EventRoster = {
  athlete_id: number;
  event_id: number;
  team_id: number;
  is_captain: boolean;
  jersey_number: string | null;
  position: string | null;
};

export type Match = {
  id: number;
  event_id: number;
  status: MatchStatus;
  round: string | null;
  venue: string | null;
  period: string | null;
  notes: string | null;
  stream_url: string | null;
  bracket_round: number | null;
  bracket_slot: number | null;
  best_of: number | null;
  scheduled_at: string | null;
  started_at: string | null;
  ended_at: string | null;
  created_at: string;
  updated_at: string;
};

export type MatchParticipant = {
  match_id: number;
  team_id: number;
  score: number;
  side: number | null;
  is_winner: boolean | null;
  result_rank: number | null;
  updated_at: string;
};

export type MatchEvent = {
  id: number;
  match_id: number;
  event_type: string;
  minute: string | null;
  points: number | null;
  description: string | null;
  team_id: number | null;
  athlete_id: number | null;
  created_at: string;
};

export type EventStanding = {
  event_id: number | null;
  team_id: number | null;
  team_name: string | null;
  played: number | null;
  wins: number | null;
  draws: number | null;
  losses: number | null;
  score_for: number | null;
};

export type Announcement = {
  id: number;
  message: string;
  level: "info" | "warning" | "urgent";
  active: boolean;
  created_at: string;
};

export type Venue = {
  id: number;
  name: string;
  description: string | null;
  map_url: string | null;
  image_url: string | null;
  created_at: string;
};
