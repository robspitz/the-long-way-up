CREATE TABLE public.daily_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day date NOT NULL,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 28),
  score integer NOT NULL CHECK (score BETWEEN 0 AND 100000),
  club_id text NOT NULL DEFAULT '',
  device_id text NOT NULL CHECK (char_length(device_id) BETWEEN 8 AND 64),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (day, device_id)
);
CREATE INDEX daily_scores_day_score_idx ON public.daily_scores (day, score DESC, created_at);
GRANT SELECT (id, day, name, score, club_id, created_at) ON public.daily_scores TO anon, authenticated;
GRANT ALL ON public.daily_scores TO service_role;
ALTER TABLE public.daily_scores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read the leaderboard" ON public.daily_scores FOR SELECT TO anon, authenticated USING (true);