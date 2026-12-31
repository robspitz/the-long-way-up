import { came, type ShotResult, type ShotSpec } from "@/game/playable";

/**
 * The pixel-art match scene for a playable moment. `frameAt` works out where everyone is at a
 * given moment (pure, so it can be tested); `paint` draws that frame in chunky pixels on a small
 * canvas that the page scales up.
 */
export const W = 160;
export const H = 112;
const GX0 = 42;
const GX1 = 118;
const BAR = 7;
const LINE = 34;
const SPOT = { x: 80, y: 62 };
const FLIGHT = 430;

export interface Kit {
  c1: string;
  c2: string;
}
export type Side = "me" | "mate" | "opp" | "oppgk" | "megk";
export type Pose = "run" | "stand" | "up" | "dive" | "kick";
export interface Man {
  x: number;
  y: number;
  side: Side;
  pose: Pose;
  frame: number;
  lean?: number;
  you?: boolean;
}
export interface Frame {
  phase: "wait" | "run" | "flight" | "after";
  men: Man[];
  ball: { x: number; y: number };
  marker: number | null;
  zone: { x0: number; x1: number; g0: number; g1: number } | null;
  headline: string | null;
  good: boolean;
  /** Net bulging where the ball went in: strength 1 to 0. */
  ripple: { x: number; y: number; k: number; v: number } | null;
  /** Milliseconds of celebration so far, or -1. */
  party: number;
  tick: number;
  still: boolean;
}
export interface SceneIn {
  spec: ShotSpec;
  pass: boolean;
  /** The marker is live: the chance has started. */
  aiming: boolean;
  /** Milliseconds since the chance started. */
  t: number;
  /** Where the marker is across the goal, 0 to 1. */
  pos: number | null;
  shot: { pos: number; result: ShotResult; t: number } | null;
  /** Wall clock, for idle wobble and the crowd. */
  tick: number;
  /** Reduced motion: no running, no confetti, the result drawn at once. */
  still: boolean;
}

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => 1 - (1 - k) * (1 - k);
const mix = (a: { x: number; y: number }, b: { x: number; y: number }, k: number) => ({
  x: lerp(a.x, b.x, k),
  y: lerp(a.y, b.y, k),
});
/** Across the goal mouth, 0 to 1, in scene pixels. */
export const goalX = (pos: number) => GX0 + 3 + pos * (GX1 - GX0 - 6);

export function frameAt(i: SceneIn): Frame {
  const { spec, pass, shot, still } = i;
  const BIG = 9e6;
  // The run-up clock stops when the ball is struck.
  const runT = still ? BIG : shot ? shot.t : i.t;
  const u = shot ? (still ? BIG : i.t - shot.t) : -1;
  const step = still ? 0 : Math.floor(i.tick / 110) % 4;
  const bob = still ? 0 : Math.floor(i.tick / 220) % 2;
  const sway = (ms: number, px: number) => (still ? 0 : Math.sin(i.tick / ms) * px);
  const K = spec.penalty ? 380 : 90;
  const f = shot ? clamp((u - K) / FLIGHT) : 0;
  const v = shot ? u - K - FLIGHT : -1;
  const ok = shot ? came(shot.result) : false;
  const men: Man[] = [];
  let ball = { x: 0, y: 0 };
  let headline: string | null = null;
  let ripple: Frame["ripple"] = null;
  let party = -1;
  const arc = (k: number) => (k > 0 && k < 1 ? Math.sin(Math.PI * k) * 4 : 0);
  const half = (pass ? spec.passWidth : spec.width) / 2;
  const zone =
    i.aiming || shot
      ? {
          x0: goalX(clamp(spec.at - half)),
          x1: goalX(clamp(spec.at + half)),
          g0: goalX(clamp(spec.at - spec.gold / 2)),
          g1: goalX(clamp(spec.at + spec.gold / 2)),
        }
      : null;
  const marker = shot ? shot.pos : i.aiming ? i.pos : null;

  if (spec.keeper) {
    // You are in goal: the keeper follows the marker along the line, the striker bears down.
    const run = ease(clamp(runT / 2600));
    const striker = spec.penalty ? { x: 92, y: 84 } : mix({ x: 100, y: 108 }, { x: 86, y: 68 }, run);
    let st = { ...striker };
    let stPose: Pose = spec.penalty ? "stand" : "run";
    if (shot && spec.penalty) st = mix(striker, { x: 85, y: 64 }, clamp(u / K));
    if (shot && u >= K) stPose = "kick";
    const from = spec.penalty ? SPOT : { x: st.x - 5, y: st.y - 1 };
    const tx = goalX(spec.at);
    const target = { x: tx, y: 20 };
    const kx0 = marker === null ? 80 + sway(330, 4) : goalX(marker);
    let me: Man = { x: kx0, y: LINE + 1, side: "megk", pose: "stand", frame: bob, you: true };
    ball = spec.penalty && (!shot || u < K) ? { ...SPOT } : { x: st.x - 5, y: st.y - 1 + (step & 1) };
    if (shot && u >= K) {
      const b = mix(from, target, f);
      ball = { x: b.x, y: b.y - arc(f) };
      const reach = shot.result === "beaten" ? 0.35 : 1;
      const kd = ease(clamp((u - K) / 300));
      const kx = lerp(kx0, lerp(kx0, tx, reach), kd);
      me = { ...me, x: kx, pose: "dive", lean: tx >= kx0 ? 1 : -1, y: LINE - 2 };
      if (v >= 0) {
        party = ok ? v : -1;
        if (shot.result === "held") {
          headline = "HELD!";
          ball = { x: kx + (tx >= kx0 ? 13 : -13), y: LINE - 10 };
          if (v > 350) me = { ...me, pose: "up", y: LINE + 1, frame: bob };
          if (v > 350) ball = { x: kx, y: LINE - 30 };
        } else if (shot.result === "save") {
          headline = "SAVED!";
          const away = clamp(v / 420);
          ball = mix(target, { x: tx + (tx < 80 ? -16 : 16), y: 2 }, away);
          if (v > 450) me = { ...me, pose: "up", y: LINE + 1, frame: bob };
        } else {
          headline = "BEATEN";
          ball = { x: tx, y: lerp(20, LINE - 4, clamp(v / 300)) };
          ripple = { x: tx, y: 20, k: clamp(1 - v / 700), v };
        }
      }
    }
    men.push(me);
    if (!spec.penalty)
      men.push({
        x: lerp(30, st.x - 18, clamp(runT / 4200) * 0.8),
        y: lerp(60, st.y - 2, clamp(runT / 4200) * 0.8),
        side: "me",
        pose: shot ? "stand" : "run",
        frame: step,
      });
    men.push({ x: st.x, y: st.y, side: "opp", pose: stPose, frame: shot && !spec.penalty ? 0 : spec.penalty && !shot ? bob : step });
  } else {
    const run = ease(clamp(runT / 2600));
    const base = spec.penalty ? { x: 66, y: 84 } : mix({ x: 56, y: 108 }, { x: 70, y: 70 }, run);
    let me = { ...base };
    let mePose: Pose = spec.penalty ? "stand" : "run";
    let meFrame = spec.penalty ? bob : step;
    if (!spec.penalty && !shot && run >= 1) me.x += sway(260, 1.5);
    if (shot && spec.penalty) {
      me = mix(base, { x: 75, y: 64 }, clamp(u / K));
      mePose = u < K ? "run" : "kick";
    } else if (shot) {
      mePose = "kick";
      meFrame = 0;
    }
    const kx0 = 80 + (shot ? 0 : sway(spec.penalty ? 210 : 330, spec.penalty ? 9 : 5));
    let keeper: Man = {
      x: kx0,
      y: LINE + 1,
      side: "oppgk",
      pose: spec.penalty && !shot && Math.sin(i.tick / 210) > 0.3 && !still ? "up" : "stand",
      frame: bob,
    };
    const chase = clamp(runT / 4200) * 0.85;
    let def: Man | null = spec.penalty
      ? null
      : {
          x: lerp(134, me.x + 17, chase),
          y: lerp(60, me.y - 5, chase),
          side: "opp",
          pose: shot ? "stand" : "run",
          frame: step,
        };
    const mateAt = mix({ x: 116, y: 108 }, { x: 112, y: 60 }, ease(clamp(runT / 3000)));
    let mate: Man | null = spec.canPass
      ? { x: mateAt.x, y: mateAt.y, side: "mate", pose: shot ? "stand" : "run", frame: step }
      : null;
    const feet = { x: me.x + 5, y: me.y - 1 };
    ball = spec.penalty && (!shot || u < K) ? { ...SPOT } : { x: feet.x, y: feet.y + (shot ? 0 : step & 1) };
    const from = spec.penalty ? SPOT : feet;

    if (shot && u >= K && !pass) {
      const gx = goalX(shot.pos);
      const r = shot.result;
      const target =
        r === "wide"
          ? { x: spec.at < 0.5 ? GX0 - 9 : GX1 + 9, y: 3 }
          : { x: gx, y: r === "perfect" ? 12 : r === "goal" ? 21 : 24 };
      const b = mix(from, target, f);
      ball = { x: b.x, y: b.y - arc(f) };
      const kt = r === "perfect" ? clamp(W - gx, GX0 + 6, GX1 - 6) : r === "goal" ? lerp(kx0, gx, 0.45) : gx;
      const kx = lerp(kx0, kt, ease(clamp((u - K) / 300)));
      keeper = { ...keeper, x: kx, y: LINE - 2, pose: "dive", lean: kt >= kx0 ? 1 : -1 };
      if (v >= 0) {
        if (ok) {
          headline = "GOAL!";
          party = v;
          ripple = { x: gx, y: target.y, k: clamp(1 - v / 700), v };
          ball = { x: gx, y: lerp(target.y, LINE - 4, clamp(v / 300)) };
          const away = mix(me, { x: 20, y: 82 }, ease(clamp(v / 1100)));
          me = away;
          mePose = "up";
          meFrame = step;
        } else if (r === "saved") {
          headline = "SAVED!";
          ball = { x: kx + (keeper.lean ?? 1) * 13, y: LINE - 9 };
        } else {
          headline = "WIDE!";
        }
      }
    } else if (shot && u >= K && pass && mate) {
      const mid = mix(from, mate, 0.55);
      if (ok) {
        const b = mix(from, { x: mate.x - 5, y: mate.y - 1 }, f);
        ball = { x: b.x, y: b.y };
        const g2 = clamp(v / 380);
        const corner = { x: GX1 - 9, y: 18 };
        if (v >= 0) {
          mate = { ...mate, pose: "kick", frame: 0 };
          const b2 = mix({ x: mate.x - 5, y: mate.y - 1 }, corner, g2);
          ball = { x: b2.x, y: b2.y - arc(g2) };
          keeper = { ...keeper, x: lerp(kx0, GX0 + 12, ease(g2)), y: LINE - 2, pose: "dive", lean: -1 };
        }
        const w = v - 380;
        if (w >= 0) {
          headline = "ASSIST!";
          party = w;
          ripple = { x: corner.x, y: corner.y, k: clamp(1 - w / 700), v: w };
          ball = { x: corner.x, y: lerp(corner.y, LINE - 4, clamp(w / 300)) };
          me = { x: me.x, y: me.y };
          mePose = "up";
          meFrame = step;
          mate = { ...mate, pose: "up", frame: step };
        }
      } else {
        const cut = clamp(f / 0.55);
        const b = mix(from, mid, cut);
        ball = { x: b.x, y: b.y };
        if (def) def = { ...def, x: lerp(def.x, mid.x + 6, ease(cut)), y: lerp(def.y, mid.y + 1, ease(cut)), pose: cut < 1 ? "run" : "stand" };
        if (v >= 0) headline = "CUT OUT";
      }
    }
    men.push(keeper);
    if (def) men.push(def);
    if (mate) men.push(mate);
    men.push({ x: me.x, y: me.y, side: "me", pose: mePose, frame: meFrame, you: true });
  }
  men.sort((a, b) => a.y - b.y);
  return {
    phase: !i.aiming && !shot ? "wait" : !shot || u < K ? "run" : v < 0 ? "flight" : "after",
    men,
    ball,
    marker,
    zone,
    headline,
    good: ok,
    ripple,
    party: still ? -1 : party,
    tick: i.tick,
    still,
  };
}

// ---------- painting ----------

type Ctx = Pick<CanvasRenderingContext2D, "fillRect"> & { fillStyle: unknown };

const SKIN = ["#e8b890", "#c98e62", "#8a5a3a"];
const FONT: Record<string, string> = {
  A: "010101111101101",
  B: "110101110101110",
  C: "011100100100011",
  D: "110101101101110",
  E: "111100110100111",
  G: "011100101101011",
  H: "101101111101101",
  I: "111010010010111",
  L: "100100100100111",
  N: "111101101101101",
  O: "111101101101111",
  S: "011100010001110",
  T: "111010010010010",
  U: "101101101101111",
  V: "101101101101010",
  W: "101101101111101",
  "!": "010010010000010",
};

function rgb(hex: string): [number, number, number] {
  const n = hex.replace("#", "");
  const p = (k: number) => parseInt(n.slice(k, k + 2), 16) || 0;
  return [p(0), p(2), p(4)];
}
const lum = (hex: string) => {
  const [r, g, b] = rgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};
const grassy = (hex: string) => {
  const [r, g, b] = rgb(hex);
  return g > r * 1.2 && g > b * 1.2 && lum(hex) < 0.62;
};

/** Shirt and shorts for everyone on the pitch, kept apart from each other and from the grass. */
export function palette(kit: Kit): Record<Side, { shirt: string; shorts: string }> {
  let shirt = kit.c1;
  let shorts = kit.c2;
  if (grassy(shirt)) [shirt, shorts] = grassy(shorts) ? ["#d8f5c8", shirt] : [shorts, shirt];
  const light = lum(shirt) > 0.6;
  const reddish = rgb(shirt)[0] > 150 && rgb(shirt)[1] < 110;
  return {
    me: { shirt, shorts },
    mate: { shirt, shorts },
    opp: light ? { shirt: reddish ? "#27408b" : "#b3261e", shorts: "#14161c" } : { shirt: "#eef0f4", shorts: reddish ? "#27408b" : "#1d2433" },
    oppgk: { shirt: "#ff5fa2", shorts: "#3a1030" },
    megk: { shirt: "#f5b942", shorts: "#2a2110" },
  };
}

export function paint(ctx: Ctx, fr: Frame, kit: Kit): void {
  const px = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const pal = palette(kit);
  const beat = fr.still ? 0 : Math.floor(fr.tick / 130);

  // Stand, crowd and floodlights.
  px(0, 0, W, 22, "#0d1216");
  const crowd = [pal.me.shirt, "#f5b942", "#dfe4ea", "#5a6672", pal.me.shirt, "#39424c"];
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 53; c++) {
      const h = (c * 7 + r * 13 + ((c * r) % 5)) % crowd.length;
      const up = fr.party >= 0 && (c + r + beat) % 2 === 0 ? -1 : 0;
      px(1 + c * 3 + (r % 2), 3 + r * 3 + up, 2, 2, crowd[h] ?? "#5a6672");
    }
  for (const lx of [3, 147]) {
    px(lx, 0, 10, 3, "#fff3c4");
    px(lx + 1, 1, 8, 1, "#f5b942");
    for (let k = 0; k < 6; k++) px(lx - k * 2, 3 + k * 3, 10 + k * 4, 3, "rgba(255,240,190,0.045)");
  }
  for (let k = 0; k < 10; k++) px(k * 16, 19, 16, 3, k % 2 ? "#f5b942" : k % 4 === 0 ? pal.me.shirt : "#1b2229");

  // Pitch.
  for (let y = 22, k = 0; y < H; y += 10, k++) px(0, y, W, 10, k % 2 ? "#1f6d39" : "#237a40");
  const line = "rgba(255,255,255,0.78)";
  px(0, LINE, W, 1, line);
  px(28, LINE, 1, 14, line);
  px(131, LINE, 1, 14, line);
  px(28, 48, 104, 1, line);
  px(10, LINE, 1, 40, line);
  px(149, LINE, 1, 40, line);
  px(10, 74, 140, 1, line);
  px(SPOT.x - 1, SPOT.y, 2, 2, line);
  for (let a = 0.25; a < Math.PI - 0.2; a += 0.14) px(80 + Math.cos(a) * 16, 74 + Math.sin(a) * 9, 1, 1, line);

  // Goal and net.
  px(GX0, BAR + 2, GX1 - GX0, LINE - BAR - 2, "rgba(0,0,0,0.38)");
  const net = "rgba(255,255,255,0.24)";
  const rp = fr.ripple && fr.ripple.k > 0 ? fr.ripple : null;
  for (let y = BAR + 4; y < LINE; y += 4) {
    if (!rp) px(GX0, y, GX1 - GX0, 1, net);
    else
      for (let x = GX0; x < GX1; x += 2) {
        const d = Math.hypot(x - rp.x, y - rp.y);
        px(x, y - rp.k * 3 * Math.exp((-d * d) / 260) * (1 + Math.sin(d / 3 - rp.v / 60)), 2, 1, net);
      }
  }
  for (let x = GX0 + 4; x < GX1; x += 4) px(x, BAR + 2, 1, LINE - BAR - 2, net);
  if (fr.zone) {
    const z = fr.zone;
    px(z.x0, BAR + 2, z.x1 - z.x0, LINE - BAR - 2, "rgba(70,225,120,0.34)");
    px(z.g0, BAR + 2, Math.max(2, z.g1 - z.g0), LINE - BAR - 2, "rgba(255,205,70,0.62)");
    px(z.x0, LINE, z.x1 - z.x0, 2, "#46e178");
    px(z.g0, LINE, Math.max(2, z.g1 - z.g0), 2, "#ffcd46");
  }
  px(GX0 - 2, BAR, 2, LINE - BAR + 1, "#f4f6f8");
  px(GX1, BAR, 2, LINE - BAR + 1, "#f4f6f8");
  px(GX0 - 2, BAR, GX1 - GX0 + 4, 2, "#f4f6f8");
  if (fr.marker !== null) {
    const mx = goalX(fr.marker);
    px(mx - 1, BAR - 2, 2, LINE - BAR + 4, "#ffffff");
    px(mx - 3, BAR - 6, 6, 2, "#ffcd46");
    px(mx - 2, BAR - 4, 4, 2, "#ffffff");
  }

  // Players, back to front, with the ball among them.
  const man = (m: Man, n: number) => {
    const k = pal[m.side];
    const skin = SKIN[n % SKIN.length] ?? "#e8b890";
    const x = Math.round(m.x);
    const y = Math.round(m.y);
    // Sprites are drawn at double size: one sprite pixel is a 2x2 block.
    const q = (dx: number, dy: number, w: number, h: number, c: string) =>
      px(x + dx * 2, y + dy * 2, w * 2, h * 2, c);
    px(x - 7, y, 14, 2, "rgba(0,0,0,0.3)");
    const glove = m.side === "oppgk" || m.side === "megk" ? "#ffffff" : skin;
    if (m.pose === "dive") {
      const s = (m.lean ?? 1) >= 0 ? 1 : -1;
      q(-3, -6, 7, 4, k.shirt);
      q(s * 4 - 1, -7, 3, 3, skin);
      q(s * 7 - 1, -8, 2, 3, glove);
      q(-s * 6 - 1, -5, 3, 2, k.shorts);
      q(-s * 8 - 1, -4, 2, 2, "#f4f6f8");
    } else {
      const lift = m.pose === "stand" || m.pose === "up" ? m.frame & 1 : 0;
      const T = -13 - lift;
      q(-1, T, 3, 1, "#22160f");
      q(-1, T + 1, 3, 3, skin);
      q(-2, T + 4, 5, 5, k.shirt);
      q(-2, T + 9, 5, 2, k.shorts);
      if (m.pose === "up") {
        q(-3, T, 1, 5, k.shirt);
        q(3, T, 1, 5, k.shirt);
        q(-3, T - 1, 1, 1, glove);
        q(3, T - 1, 1, 1, glove);
      } else {
        const sw = m.pose === "run" ? (m.frame === 1 ? 1 : m.frame === 3 ? -1 : 0) : 0;
        q(-3, T + 4 + sw, 1, 3, k.shirt);
        q(3, T + 4 - sw, 1, 3, k.shirt);
        q(-3, T + 7 + sw, 1, 1, glove);
        q(3, T + 7 - sw, 1, 1, glove);
      }
      const sock = "#f4f6f8";
      if (m.pose === "kick") {
        q(-2, T + 11, 2, 2 + lift, sock);
        q(1, T + 10, 2, 1, sock);
        q(2, T + 9, 2, 1, "#14161c");
      } else {
        const runs = m.pose === "run" || m.pose === "up";
        q(-2, T + 11, 2, (runs && m.frame === 1 ? 1 : 2) + lift, sock);
        q(1, T + 11, 2, (runs && m.frame === 3 ? 1 : 2) + lift, sock);
      }
      if (m.you && y + (T - 6) * 2 < 0) {
        // No room above a keeper on his line: the arrow points up from under his feet.
        q(0, 2, 1, 1, "#ffcd46");
        q(-1, 3, 3, 1, "#ffcd46");
        q(-2, 4, 5, 1, "#ffcd46");
      } else if (m.you) {
        q(-2, T - 6, 5, 1, "#ffcd46");
        q(-1, T - 5, 3, 1, "#ffcd46");
        q(0, T - 4, 1, 1, "#ffcd46");
      }
    }
  };
  const drawBall = () => {
    px(fr.ball.x - 2, fr.ball.y + 1, 5, 1, "rgba(0,0,0,0.28)");
    px(fr.ball.x - 2, fr.ball.y - 3, 4, 4, "#ffffff");
    px(fr.ball.x - 1, fr.ball.y - 1, 2, 2, "#22262c");
  };
  let ballDone = false;
  fr.men.forEach((m, n) => {
    if (!ballDone && fr.ball.y < m.y) {
      drawBall();
      ballDone = true;
    }
    man(m, n);
  });
  if (!ballDone) drawBall();

  // Celebration.
  if (fr.party >= 0) {
    if (fr.party < 110) px(0, 0, W, H, "rgba(255,255,255,0.22)");
    const cols = ["#ffcd46", "#ffffff", pal.me.shirt, "#46e178"];
    if (fr.party < 3200)
      for (let n = 0; n < 34; n++) {
        const sx = (n * 47) % W;
        const sp = 0.03 + ((n * 13) % 7) * 0.006;
        const y = ((n * 29) % 60) - 60 + fr.party * sp;
        if (y > 0 && y < H) px(sx + Math.sin(fr.party / 180 + n) * 3, y, 2, 2, cols[n % cols.length] ?? "#fff");
      }
  }
  if (fr.headline) {
    const s = 3;
    const text = fr.headline;
    const wide = text.length * 4 * s - s;
    const x0 = Math.round((W - wide) / 2);
    const y0 = 90;
    px(0, y0 - 4, W, 5 * s + 8, "rgba(6,10,12,0.72)");
    px(0, y0 - 4, W, 1, fr.good ? "#ffcd46" : "#8c97a3");
    px(0, y0 + 5 * s + 3, W, 1, fr.good ? "#ffcd46" : "#8c97a3");
    [...text].forEach((ch, n) => {
      const g = FONT[ch];
      if (!g) return;
      for (let k = 0; k < 15; k++)
        if (g[k] === "1")
          px(x0 + n * 4 * s + (k % 3) * s, y0 + Math.floor(k / 3) * s, s, s, fr.good ? "#ffcd46" : "#e6ebf0");
    });
  }
}
