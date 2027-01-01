import { BADGES } from "@/game/badges";
import { capsLine } from "@/game/intl";
import { challengeResult, seedCode } from "@/game/challenges";
import { getClub, initials, isNW } from "@/game/core";
import { careerSummary, curveballsSurvived, famousMoments, trophyLabel } from "@/game/engine";
import { archetype, badges as earnedBadges, breakthrough, peakOf, whatIf } from "@/game/legend";
import { careerHonours } from "@/game/honours";
import { money } from "@/game/core";
import { album } from "@/game/stickers";
import type { Game } from "@/game/types";
import { clubShades } from "./theme";
import { logoSvg } from "./logo";

const W = 1080;
const PAD = 72;
const AMBER = "#f2b632";
const TEXT = "#f3f4ea";
const MUTED = "#9fb3a6";
export const DISPLAY = '"Barlow Condensed", "Arial Narrow", sans-serif';
export const SANS = '"Barlow", system-ui, sans-serif';

export function loadBadge(id: string): Promise<HTMLImageElement | null> {
  if (!BADGES[id]) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = `/api/badge/${id}`;
  });
}

export function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxW && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function drawCrest(ctx: CanvasRenderingContext2D, id: string, x: number, y: number, s: number) {
  const club = getClub(id);
  const h = s * 1.16;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + s, y);
  ctx.lineTo(x + s, y + h * 0.64);
  ctx.lineTo(x + s / 2, y + h);
  ctx.lineTo(x, y + h * 0.64);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = club.c1;
  ctx.fillRect(x, y, s, h);
  ctx.fillStyle = club.c2;
  ctx.fillRect(x + s * 0.72, y, s * 0.28, h);
  ctx.restore();
  const ini = initials(club.name);
  ctx.font = `800 ${Math.round(s * (ini.length >= 3 ? 0.32 : 0.4))}px ${DISPLAY}`;
  ctx.textAlign = "center";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(0,0,0,.6)";
  ctx.strokeText(ini, x + s / 2, y + h * 0.52);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(ini, x + s / 2, y + h * 0.52);
  ctx.textAlign = "left";
}

/** Draws the career card as a picture. Runs in the browser only, from the legacy screen. */
/** The looks the career card comes in. */
export type CardStyle = "classic" | "cover" | "press" | "retro";
export const CARD_STYLES: { id: CardStyle; name: string }[] = [
  { id: "classic", name: "Classic" },
  { id: "cover", name: "Cover" },
  { id: "press", name: "Press" },
  { id: "retro", name: "Retro" },
];
const LOOKS: Record<
  CardStyle,
  { accent: string; text: string; muted: string; bg: [string, string] | null; box: string; strap: string; dots: boolean }
> = {
  classic: { accent: AMBER, text: TEXT, muted: MUTED, bg: null, box: "rgba(255,255,255,.06)", strap: "CAREER CARD", dots: true },
  cover: { accent: "#ffffff", text: "#ffffff", muted: "#d7d7d7", bg: ["#c8102e", "#14080b"], box: "rgba(0,0,0,.28)", strap: "COLLECTOR'S ISSUE", dots: false },
  press: { accent: "#9c1c14", text: "#16130f", muted: "#5b554a", bg: ["#efe7d3", "#e4d9bf"], box: "rgba(22,19,15,.07)", strap: "THE BACK PAGE", dots: false },
  retro: { accent: "#b5451b", text: "#3b2412", muted: "#7a5a3a", bg: ["#f4e3b1", "#e9c46a"], box: "rgba(59,36,18,.09)", strap: "OFFICIAL PROGRAMME · 50p", dots: true },
};

export async function renderLegacyImage(g: Game, style: CardStyle = "classic"): Promise<Blob> {
  const look = LOOKS[style];
  // The same drawing in four sets of colours: these names shadow the house colours above.
  const AMBER = look.accent;
  const TEXT = look.text;
  const MUTED = look.muted;
  const s = careerSummary(g);
  const e = g.ending;
  try {
    await Promise.all([
      document.fonts.load(`800 80px ${DISPLAY}`),
      document.fonts.load(`500 30px ${SANS}`),
    ]);
  } catch {
    /* fall back to system fonts */
  }
  const clubIds = s.clubs.slice(0, 16);
  const badges = await Promise.all(clubIds.map(loadBadge));
  const logo = new Image();
  const logoUrl = URL.createObjectURL(new Blob([logoSvg()], { type: "image/svg+xml" }));
  try {
    logo.src = logoUrl;
    await logo.decode();
  } finally {
    URL.revokeObjectURL(logoUrl);
  }

  const tall = document.createElement("canvas");
  tall.width = W;
  tall.height = 2600;
  const ctx = tall.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.textBaseline = "alphabetic";
  const inner = W - PAD * 2;
  let y = PAD + 30;

  const label = (t: string) => {
    ctx.font = `600 26px ${DISPLAY}`;
    ctx.fillStyle = MUTED;
    ctx.fillText(t.toUpperCase().split("").join("\u200a"), PAD, y);
    y += 18;
  };
  const para = (t: string, size: number, color: string, weight = 500, gap = 1.35) => {
    ctx.font = `${weight} ${size}px ${SANS}`;
    ctx.fillStyle = color;
    for (const line of wrap(ctx, t, inner)) {
      y += size * gap;
      ctx.fillText(line, PAD, y);
    }
  };

  // Measured first, painted second: the background needs the final height.
  const ops: (() => void)[] = [];
  const later = (fn: () => void) => ops.push(fn);
  const run = (fn: () => void) => {
    later(fn);
  };

  run(() => {
    ctx.font = `700 30px ${DISPLAY}`;
    ctx.fillStyle = AMBER;
    ctx.drawImage(logo, PAD, y - 46, 60, 60);
    ctx.fillText(`THE LONG WAY UP  ·  ${look.strap}`, PAD + 78, y);
    y += 20;
    ctx.font = `800 118px ${DISPLAY}`;
    ctx.fillStyle = AMBER;
    for (const line of wrap(ctx, (e?.title ?? "Career").toUpperCase(), inner)) {
      y += 104;
      ctx.fillText(line, PAD, y);
    }
    y += 22;
    ctx.font = `700 62px ${DISPLAY}`;
    ctx.fillStyle = TEXT;
    y += 56;
    ctx.fillText(g.player.name.toUpperCase(), PAD, y);
    para(
      `${g.player.nation} · ${g.player.position} · ${g.year - g.history.length}-${g.year} · finished at ${g.age}`,
      30,
      MUTED,
    );
    para(
      isNW(g) ? "Mode: Never Leave The North West" : "Mode: The Long Way Up, any club anywhere",
      28,
      AMBER,
      600,
    );
    if (s.caps > 0)
      para(
        `${g.player.nation} international · ${s.caps} cap${s.caps === 1 ? "" : "s"}${g.player.position === "GK" && !s.intlGoals ? "" : ` · ${s.intlGoals} goal${s.intlGoals === 1 ? "" : "s"}`}`,
        34,
        AMBER,
        700,
      );
    const ch = challengeResult(g);
    if (ch)
      para(`Challenge: ${ch.name} - ${ch.done ? "COMPLETED" : "not completed"}`, 28, AMBER, 600);
    if (e?.blurb) {
      y += 10;
      para(e.blurb, 31, TEXT, 500, 1.4);
    }
    // What sort of career it was, when it took off and where it peaked.
    const arch = archetype(g);
    const bt = breakthrough(g);
    const pk = peakOf(g);
    y += 14;
    para(`${arch.label.toUpperCase()}  ·  ${arch.why}`, 30, AMBER, 700);
    if (bt || pk)
      para(
        [
          bt ? `Breakthrough at ${bt.age} (${getClub(bt.clubId).name})` : "",
          pk ? `Peak ${pk.ovr} at ${pk.age} (${getClub(pk.clubId).name}), worth ${money(pk.value)}` : "",
        ]
          .filter(Boolean)
          .join("  ·  "),
        26,
        MUTED,
      );
    y += 44;

    // Stats
    const stats: [string, string][] = [
      ["Peak", String(s.peak)],
      ["Apps", String(s.apps)],
      ...(g.player.position === "GK"
        ? ([
            ["Clean sheets", String(s.cs)],
            ["Saves", String(g.history.reduce((a, h) => a + (h.saves ?? 0), 0))],
          ] as [string, string][])
        : ([
            ["Goals", String(s.goals)],
            ["Assists", String(s.assists)],
          ] as [string, string][])),
      ["Caps", String(s.caps)],
      ["Trophies", String(s.trophies.length)],
    ];
    const gap = 16;
    const bw = (inner - gap * 2) / 3;
    stats.forEach(([k, v], i) => {
      const bx = PAD + (i % 3) * (bw + gap);
      const by = y + Math.floor(i / 3) * 142;
      ctx.fillStyle = look.box;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 126, 18);
      ctx.fill();
      ctx.font = `600 24px ${DISPLAY}`;
      ctx.fillStyle = MUTED;
      ctx.fillText(k.toUpperCase(), bx + 22, by + 40);
      ctx.font = `800 68px ${DISPLAY}`;
      ctx.fillStyle = TEXT;
      ctx.fillText(v, bx + 22, by + 106);
    });
    y += 142 * 2 + 40;

    // Clubs
    label(`Clubs (${s.clubs.length})`);
    y += 14;
    const cs = 92;
    const per = 8;
    const step = inner / per;
    clubIds.forEach((id, i) => {
      const cx = PAD + (i % per) * step + (step - cs) / 2;
      const cy = y + Math.floor(i / per) * (cs * 1.16 + 22);
      const img = badges[i];
      if (img) {
        const r = Math.min(cs / img.width, (cs * 1.16) / img.height);
        const dw = img.width * r;
        const dh = img.height * r;
        ctx.drawImage(img, cx + (cs - dw) / 2, cy + (cs * 1.16 - dh) / 2, dw, dh);
      } else drawCrest(ctx, id, cx, cy, cs);
    });
    y += Math.ceil(clubIds.length / per) * (cs * 1.16 + 22) + 6;
    para(clubIds.map((id) => getClub(id).name).join(" · "), 25, MUTED, 500, 1.4);
    y += 40;

    label(`Trophies (${s.trophies.length})`);
    para(
      s.trophies.length
        ? s.trophies.slice(0, 14).map(trophyLabel).join(" · ") +
            (s.trophies.length > 14 ? " · and more" : "")
        : "None. The mantelpiece has a nice clock on it instead.",
      28,
      TEXT,
    );
    y += 40;

    const hons = careerHonours(g.history);
    if (hons.length) {
      label("Doubles and trebles");
      para(hons.slice(0, 6).map((h) => `${h.name} ${h.season}`).join(" · "), 28, AMBER, 600);
      y += 40;
    }
    const earned = earnedBadges(g);
    if (earned.length) {
      label(`Badges (${earned.length})`);
      para(
        earned.slice(0, 7).map((b) => b.name).join(" · ") +
          (earned.length > 7 ? ` · +${earned.length - 7}` : ""),
        28,
        TEXT,
      );
      y += 40;
    }
    const wi = whatIf(g);
    if (wi) {
      label(wi.title);
      para(wi.text, 25, MUTED, 500, 1.4);
      y += 40;
    }
    const moments = famousMoments(g).slice(0, 3);
    if (moments.length) {
      label("Remembered for");
      for (const m of moments) para(`• ${m}`, 28, TEXT);
      y += 40;
    }
    const curves = curveballsSurvived(g);
    if (curves.length) {
      label("Life happened");
      for (const c of curves) para(`• ${c}`, 28, TEXT);
      y += 40;
    }
    if (e?.after) {
      label("Afterwards");
      para(e.after.title, 30, AMBER, 600);
      y += 40;
    }
    const al = album(g);
    label("Sticker album");
    para(`${al.pct}% complete · got ${al.got} of ${al.total}`, 28, TEXT);
    y += 40;
    ctx.fillStyle = look.box;
    ctx.fillRect(PAD, y, inner, 2);
    y += 46;
    ctx.font = `500 26px ${SANS}`;
    ctx.fillStyle = MUTED;
    ctx.fillText("Built by Rob Spitz Labs · longwayup.robspitz.com", PAD, y);
    ctx.textAlign = "right";
    ctx.fillStyle = AMBER;
    ctx.font = `700 28px ${DISPLAY}`;
    ctx.fillText(`SEED ${seedCode(g)}`, W - PAD, y);
    ctx.textAlign = "left";
    y += PAD - 10;
  });

  // Pass 1: measure.
  for (const op of ops) op();
  const H = Math.ceil(y);
  // Pass 2: paint the background, then everything again on top of it.
  const out = document.createElement("canvas");
  out.width = W;
  out.height = H;
  const o = out.getContext("2d");
  if (!o) throw new Error("no canvas");
  const bg = o.createLinearGradient(0, 0, W, H);
  // The card wears the colours of the club he finished at; older browsers keep the green.
  const last = g.clubId ? getClub(g.clubId) : null;
  try {
    if (look.bg) {
      bg.addColorStop(0, look.bg[0]);
      bg.addColorStop(1, look.bg[1]);
      throw new Error("styled");
    }
    if (!last) throw new Error("no club");
    const [top, bottom] = clubShades(last.c1, last.c2);
    bg.addColorStop(0, top);
    bg.addColorStop(1, bottom);
  } catch {
    if (!look.bg) {
      bg.addColorStop(0, "#163d2b");
      bg.addColorStop(1, "#0b1712");
    }
  }
  o.fillStyle = bg;
  o.fillRect(0, 0, W, H);
  if (style === "retro") {
    // A programme cover: two stripes down the side, slightly off-register.
    o.fillStyle = "#b5451b";
    o.fillRect(W - 64, 0, 18, H);
    o.fillStyle = "#3b2412";
    o.fillRect(W - 38, 0, 8, H);
  }
  if (style === "cover" && last) {
    o.fillStyle = last.c1;
    o.fillRect(0, 0, W, 22);
    o.fillStyle = last.c2;
    o.fillRect(0, 22, W, 8);
  }
  o.fillStyle = look.dots ? "rgba(255,255,255,.05)" : "rgba(0,0,0,0)";
  for (let yy = 12; yy < Math.min(H, 700); yy += 18)
    for (let xx = 12; xx < W; xx += 20) {
      o.globalAlpha = 1 - yy / 700;
      o.fillRect(xx, yy, 3, 3);
    }
  o.globalAlpha = 1;
  ctx.clearRect(0, 0, tall.width, tall.height);
  y = PAD + 30;
  for (const op of ops) op();
  o.drawImage(tall, 0, 0);
  o.strokeStyle = AMBER;
  o.globalAlpha = 0.6;
  o.lineWidth = 6;
  o.beginPath();
  o.roundRect(18, 18, W - 36, H - 36, 36);
  o.stroke();
  o.globalAlpha = 1;

  return new Promise((resolve, reject) =>
    out.toBlob((b) => (b ? resolve(b) : reject(new Error("image failed"))), "image/png"),
  );
}

interface Page {
  kicker: string;
  title: string;
  clubId: string;
  /** Paragraphs, each with an optional small heading above it. */
  paras: { head?: string; text: string }[];
}

/** Draws the epilogue as a picture: crest, title and the story, in the first club's colours. */
export function renderEpilogueImage(g: Game): Promise<Blob> {
  const ep = g.epilogue;
  if (!ep) return Promise.reject(new Error("no epilogue"));
  return renderPage(g, {
    kicker: `EPILOGUE  ·  ${ep.year}`,
    title: ep.title,
    clubId: ep.clubId,
    paras: ep.paras.map((text) => ({ text })),
  });
}

/** Draws the one-page career story as a picture. */
export function renderStoryImage(g: Game): Promise<Blob> {
  const st = g.story;
  if (!st) return Promise.reject(new Error("no story"));
  const main = g.history[g.history.length - 1]?.clubId ?? g.clubId;
  return renderPage(g, {
    kicker: "THE CAREER, ON ONE PAGE",
    title: g.ending?.title ?? "The story",
    clubId: main,
    paras:
      g.caps > 0
        ? [
            {
              head: `${g.player.nation} international`,
              text: capsLine(g.caps, g.intlGoals ?? 0),
            },
            ...st.paras,
          ]
        : st.paras,
  });
}

async function renderPage(g: Game, ep: Page): Promise<Blob> {
  try {
    await Promise.all([
      document.fonts.load(`800 80px ${DISPLAY}`),
      document.fonts.load(`500 30px ${SANS}`),
    ]);
  } catch {
    /* fall back to system fonts */
  }
  const logo = new Image();
  const logoUrl = URL.createObjectURL(new Blob([logoSvg()], { type: "image/svg+xml" }));
  try {
    logo.src = logoUrl;
    await logo.decode();
  } finally {
    URL.revokeObjectURL(logoUrl);
  }
  const inner = W - PAD * 2;
  const scratch = document.createElement("canvas").getContext("2d");
  if (!scratch) throw new Error("no canvas");
  scratch.font = `800 104px ${DISPLAY}`;
  const titleLines = wrap(scratch, ep.title.toUpperCase(), inner);
  scratch.font = `500 33px ${SANS}`;
  const paras = ep.paras.map((t) => ({ head: t.head, lines: wrap(scratch, t.text, inner) }));
  const LH = 47;
  const GAP = 26;
  const HEAD = 44;
  const top = PAD + 150;
  const textH = paras.reduce((a, l) => a + l.lines.length * LH + GAP + (l.head ? HEAD : 0), 0);
  const H = Math.ceil(top + 70 + titleLines.length * 96 + 70 + textH + 120);

  const out = document.createElement("canvas");
  out.width = W;
  out.height = H;
  const o = out.getContext("2d");
  if (!o) throw new Error("no canvas");
  const bg = o.createLinearGradient(0, 0, W, H);
  try {
    const club = getClub(ep.clubId);
    const [a, b] = clubShades(club.c1, club.c2);
    bg.addColorStop(0, a);
    bg.addColorStop(1, b);
  } catch {
    bg.addColorStop(0, "#163d2b");
    bg.addColorStop(1, "#0b1712");
  }
  o.fillStyle = bg;
  o.fillRect(0, 0, W, H);
  o.textBaseline = "alphabetic";
  o.drawImage(logo, PAD, PAD - 6, 132, 132);
  o.font = `700 30px ${DISPLAY}`;
  o.fillStyle = AMBER;
  o.fillText("THE LONG WAY UP", PAD + 156, PAD + 52);
  o.fillStyle = MUTED;
  o.fillText(ep.kicker, PAD + 156, PAD + 94);
  let y = top + 70;
  o.font = `800 104px ${DISPLAY}`;
  o.fillStyle = AMBER;
  for (const line of titleLines) {
    y += 96;
    o.fillText(line, PAD, y);
  }
  y += 22;
  o.font = `700 44px ${DISPLAY}`;
  o.fillStyle = TEXT;
  y += 44;
  o.fillText(`${g.player.name.toUpperCase()}  ·  ${g.ending?.title.toUpperCase() ?? ""}`, PAD, y);
  y += 30;
  o.font = `500 33px ${SANS}`;
  o.fillStyle = TEXT;
  for (const para of paras) {
    if (para.head) {
      y += HEAD;
      o.font = `700 28px ${DISPLAY}`;
      o.fillStyle = AMBER;
      o.fillText(para.head.toUpperCase(), PAD, y);
      o.font = `500 33px ${SANS}`;
      o.fillStyle = TEXT;
    }
    for (const line of para.lines) {
      y += LH;
      o.fillText(line, PAD, y);
    }
    y += GAP;
  }
  o.fillStyle = "rgba(255,255,255,.12)";
  o.fillRect(PAD, H - 96, inner, 2);
  o.font = `500 26px ${SANS}`;
  o.fillStyle = MUTED;
  o.fillText("Built by Rob Spitz Labs · longwayup.robspitz.com", PAD, H - 50);
  o.textAlign = "right";
  o.fillStyle = AMBER;
  o.font = `700 28px ${DISPLAY}`;
  o.fillText(`SEED ${seedCode(g)}`, W - PAD, H - 50);
  o.textAlign = "left";
  o.strokeStyle = AMBER;
  o.globalAlpha = 0.6;
  o.lineWidth = 6;
  o.beginPath();
  o.roundRect(18, 18, W - 36, H - 36, 36);
  o.stroke();
  o.globalAlpha = 1;
  return new Promise((resolve, reject) =>
    out.toBlob((b) => (b ? resolve(b) : reject(new Error("image failed"))), "image/png"),
  );
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
