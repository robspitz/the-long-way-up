import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  DAILY_SCORE_CAP,
  dayBefore,
  implausible,
  isDay,
  scoreFromParts,
  ukDay,
} from "@/game/dailyDay";

export interface BoardRow {
  name: string;
  score: number;
  clubId: string;
}
export interface Board {
  day: string;
  top: BoardRow[];
  total: number;
  /** Where the given score stands today: 1 is first. Null when no score was given. */
  rank: number | null;
  /** Share of today's players this score is level with or ahead of, 0-100. */
  percentile: number | null;
  yesterday: BoardRow | null;
  error: string | null;
}

const emptyBoard = (day: string, error: string | null): Board => ({
  day,
  top: [],
  total: 0,
  rank: null,
  percentile: null,
  yesterday: null,
  error,
});

/** Today's top hundred, where a score would stand among them, and yesterday's winner. */
export const getDailyBoard = createServerFn({ method: "GET" })
  .inputValidator((d) =>
    z
      .object({
        day: z.string().max(10),
        score: z.number().int().min(0).max(DAILY_SCORE_CAP).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<Board> => {
    if (!isDay(data.day)) return emptyBoard(data.day, "No such day.");
    try {
      const { supabasePublic } = await import("@/integrations/supabase/client.server");
      const [top, total, win, above] = await Promise.all([
        supabasePublic
          .from("daily_scores")
          .select("name, score, club_id")
          .eq("day", data.day)
          .order("score", { ascending: false })
          .order("created_at", { ascending: true })
          .limit(100),
        supabasePublic
          .from("daily_scores")
          .select("id", { count: "exact", head: true })
          .eq("day", data.day),
        supabasePublic
          .from("daily_scores")
          .select("name, score, club_id")
          .eq("day", dayBefore(data.day))
          .order("score", { ascending: false })
          .order("created_at", { ascending: true })
          .limit(1),
        data.score === undefined
          ? Promise.resolve({ count: null, error: null })
          : supabasePublic
              .from("daily_scores")
              .select("id", { count: "exact", head: true })
              .eq("day", data.day)
              .gt("score", data.score),
      ]);
      if (top.error || total.error || win.error || above.error) {
        console.error("daily board", top.error ?? total.error ?? win.error ?? above.error);
        return emptyBoard(data.day, "The leaderboard isn't answering just now.");
      }
      const n = total.count ?? 0;
      const ahead = above.count;
      const w = win.data?.[0];
      return {
        day: data.day,
        top: (top.data ?? []).map((r) => ({ name: r.name, score: r.score, clubId: r.club_id })),
        total: n,
        rank: ahead === null ? null : ahead + 1,
        percentile:
          ahead === null || n === 0 ? null : Math.round(((n - ahead) / Math.max(1, n)) * 100),
        yesterday: w ? { name: w.name, score: w.score, clubId: w.club_id } : null,
        error: null,
      };
    } catch (e) {
      console.error("daily board", e);
      return emptyBoard(data.day, "The leaderboard isn't answering just now.");
    }
  });

/**
 * Saves one score per device per day. There are no accounts by design, so the checks are the
 * ones a server can make on its own: a real day (today or yesterday in the UK, for a run that
 * finished after midnight), a score that is the sum of a career that could have been played
 * (games, goals, caps and medals bounded by its length), and one row per device.
 */
export const submitDailyScore = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        day: z.string().max(10),
        name: z.string().trim().min(1).max(28),
        score: z.number().int().min(0).max(DAILY_SCORE_CAP),
        clubId: z
          .string()
          .max(60)
          .regex(/^[a-z0-9-]*$/),
        deviceId: z
          .string()
          .min(8)
          .max(64)
          .regex(/^[A-Za-z0-9-]+$/),
        // The career behind the score: the server adds it up again and checks it could happen.
        parts: z.object({
          gk: z.boolean(),
          seasons: z.number().int().min(0).max(60),
          age: z.number().int().min(0).max(99),
          apps: z.number().int().min(0).max(5000),
          goals: z.number().int().min(0).max(5000),
          cs: z.number().int().min(0).max(5000),
          assists: z.number().int().min(0).max(5000),
          caps: z.number().int().min(0).max(1000),
          intlGoals: z.number().int().min(0).max(1000),
          peak: z.number().min(0).max(99),
          top: z.number().int().min(0).max(100),
          major: z.number().int().min(0).max(200),
          other: z.number().int().min(0).max(300),
        }),
      })
      .parse(d),
  )
  .handler(
    async ({ data }): Promise<{ saved: boolean; already: boolean; error: string | null }> => {
      const today = ukDay();
      if (!isDay(data.day) || (data.day !== today && data.day !== dayBefore(today)))
        return { saved: false, already: false, error: "That challenge has closed." };
      // The score has to be the sum of a career, and the career has to be one that could be
      // played: sixteen at the start, a season a year, and no more of anything than that holds.
      const why = implausible(data.parts);
      if (why || scoreFromParts(data.parts) !== data.score) {
        console.warn("daily submit refused", why ?? "score does not match its parts");
        return { saved: false, already: false, error: "That score doesn't add up." };
      }
      try {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { error } = await supabaseAdmin.from("daily_scores").insert({
          day: data.day,
          name: data.name,
          score: data.score,
          club_id: data.clubId,
          device_id: data.deviceId,
        });
        if (error) {
          // One scored run per device per day: a second one is told so, not treated as a fault.
          if (error.code === "23505") return { saved: false, already: true, error: null };
          console.error("daily submit", error);
          return { saved: false, already: false, error: "The score couldn't be saved." };
        }
        return { saved: true, already: false, error: null };
      } catch (e) {
        console.error("daily submit", e);
        return { saved: false, already: false, error: "The score couldn't be saved." };
      }
    },
  );
