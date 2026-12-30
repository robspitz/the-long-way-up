import { getClub } from "@/game/core";
import { NATION_KIT } from "@/game/data";
import { album, type Sticker } from "@/game/stickers";
import type { BackPage, Game } from "@/game/types";
import { DISPLAY, loadBadge, SANS, wrap } from "./legacyImage";
import { logoSvg } from "./logo";

const W = 1080;
const SERIF = 'Georgia, "Times New Roman", serif';
const INK = "#16130f";
const PAPER = "#efe7d3";

async function fonts() {
  try {
    await Promise.all([
      document.fonts.load(`800 80px ${DISPLAY}`),
      document.fonts.load(`500 30px ${SANS}`),
    ]);
  } catch {
    /* system fonts will do */
  }
}

async function logoImage(): Promise<HTMLImageElement> {
  const logo = new Image();
  const url = URL.createObjectURL(new Blob([logoSvg()], { type: "image/svg+xml" }));
  try {
    logo.src = url;
    await logo.decode();
  } finally {
    URL.revokeObjectURL(url);
  }
  return logo;
}

const toBlob = (c: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject(new Error("image failed"))), "image/png"),
  );

export const light = (hex: string) => {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 150;
};

const rgb = (hex: string) => {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
};
const far = (a: string, b: string) => {
  const [r1, g1, b1] = rgb(a);
  const [r2, g2, b2] = rgb(b);
  return Math.abs(r1 - r2) + Math.abs(g1 - g2) + Math.abs(b1 - b2) > 170;
};
/** Goalkeeper shirts: whichever one the outfield players are not wearing. */
const KEEPER_KITS = ["#2FA84F", "#F28C28", "#E6D32A", "#7A8089"];

export function kitOf(st: Pick<Sticker, "kind" | "clubId" | "season"> & { gk?: boolean }): [
  string,
  string,
] {
  // The shirt is the club's own, or the country's: an outfield player never wears a keeper's green.
  const base: [string, string] =
    st.kind !== "club" && st.kind !== "next"
      ? (NATION_KIT[st.season] ?? ["#1B2A5C", "#FFFFFF"])
      : st.clubId
        ? [getClub(st.clubId).c1, getClub(st.clubId).c2]
        : ["#1B2A5C", "#FFFFFF"];
  if (!st.gk) return base;
  return [KEEPER_KITS.find((k) => far(k, base[0])) ?? "#2FA84F", "#101614"];
}

/** Head and shoulders in the club's shirt: the same figure the on-screen sticker uses. */
function bust(
  o: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  c1: string,
  c2: string,
  grey = false,
  shirt = 0,
) {
  const u = s / 100;
  o.save();
  o.translate(x, y);
  o.lineJoin = "round";
  o.fillStyle = grey ? "#4a463d" : c1;
  o.strokeStyle = "#101614";
  o.lineWidth = 2 * u;
  o.beginPath();
  o.moveTo(8 * u, 100 * u);
  o.quadraticCurveTo(10 * u, 66 * u, 36 * u, 62 * u);
  o.lineTo(64 * u, 62 * u);
  o.quadraticCurveTo(90 * u, 66 * u, 92 * u, 100 * u);
  o.closePath();
  o.fill();
  o.stroke();
  o.fillStyle = grey ? "#8c8778" : c2;
  o.beginPath();
  o.moveTo(38 * u, 62 * u);
  o.lineTo(50 * u, 76 * u);
  o.lineTo(62 * u, 62 * u);
  o.closePath();
  o.fill();
  o.fillStyle = "#1c2622";
  o.fillRect(43 * u, 50 * u, 14 * u, 15 * u);
  o.beginPath();
  o.ellipse(50 * u, 36 * u, 17 * u, 20 * u, 0, 0, Math.PI * 2);
  o.fill();
  if (shirt > 0 && !grey) {
    o.fillStyle = light(c1) ? "#101614" : "#ffffff";
    o.textAlign = "center";
    o.font = `800 ${20 * u}px ${DISPLAY}`;
    o.fillText(String(shirt), 50 * u, 97 * u);
  }
  o.restore();
}

function foil(
  o: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  gold = false,
) {
  const gr = o.createLinearGradient(x, y, x + w, y + h);
  (gold
    ? ["#b8860b", "#ffe9a0", "#f2b632", "#fff8d6", "#c9961a", "#f2b632"]
    : ["#f7d774", "#fff6c8", "#9fe8ff", "#e9a8ff", "#ffd27a", "#f7d774"]
  ).forEach((c, i) => gr.addColorStop(i / 5, c));
  return gr;
}

function drawSticker(
  o: CanvasRenderingContext2D,
  st: Sticker,
  name: string,
  badge: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
) {
  const h = w * 1.4;
  o.save();
  if (!st.got) {
    o.setLineDash([12, 10]);
    o.strokeStyle = "rgba(255,255,255,.45)";
    o.lineWidth = 4;
    o.beginPath();
    o.roundRect(x + 2, y + 2, w - 4, h - 4, 14);
    o.stroke();
    o.setLineDash([]);
    o.textAlign = "center";
    o.fillStyle = "rgba(255,255,255,.55)";
    o.font = `800 ${w * 0.34}px ${DISPLAY}`;
    o.globalAlpha = 0.35;
    bust(o, x + w * 0.12, y + h * 0.28, w * 0.76, "#000", "#000", true);
    o.globalAlpha = 1;
    o.textAlign = "center";
    o.fillStyle = "rgba(255,255,255,.7)";
    o.font = `800 ${w * 0.2}px ${DISPLAY}`;
    o.fillText(st.no, x + w / 2, y + h * 0.2);
    o.font = `700 ${w * 0.13}px ${DISPLAY}`;
    o.fillStyle = "#f2b632";
    o.fillText(st.kind === "next" ? "SOON" : "NEED", x + w / 2, y + h * 0.93);
    o.restore();
    return;
  }
  const [c1, c2] = kitOf(st);
  o.fillStyle = st.gold ? foil(o, x, y, w, h, true) : st.foil ? foil(o, x, y, w, h) : "#ffffff";
  o.beginPath();
  o.roundRect(x, y, w, h, 14);
  o.fill();
  const p = w * 0.045;
  const ix = x + p;
  const iy = y + p;
  const iw = w - p * 2;
  const ih = h - p * 2;
  o.beginPath();
  o.roundRect(ix, iy, iw, ih, 9);
  o.clip();
  const bg = o.createLinearGradient(ix, iy, ix + iw, iy + ih);
  bg.addColorStop(0, "#f4f1e6");
  bg.addColorStop(1, "#cfd3c6");
  o.fillStyle = bg;
  o.fillRect(ix, iy, iw, ih);
  o.fillStyle = c1;
  o.globalAlpha = 0.9;
  o.beginPath();
  o.moveTo(ix, iy);
  o.lineTo(ix + iw * 0.62, iy);
  o.lineTo(ix, iy + ih * 0.5);
  o.closePath();
  o.fill();
  o.fillStyle = c2;
  o.globalAlpha = 0.55;
  o.beginPath();
  o.moveTo(ix + iw, iy + ih * 0.16);
  o.lineTo(ix + iw, iy + ih * 0.62);
  o.lineTo(ix + iw * 0.4, iy + ih * 0.72);
  o.closePath();
  o.fill();
  o.globalAlpha = 1;
  const bs = iw * 0.86;
  bust(o, ix + (iw - bs) / 2, iy + ih * 0.72 - bs, bs, c1, c2, false, st.shirt);
  if (st.foil || st.gold) {
    o.globalAlpha = st.gold ? 0.42 : 0.3;
    o.fillStyle = foil(o, ix, iy, iw, ih, st.gold);
    o.fillRect(ix, iy, iw, ih * 0.72);
    o.globalAlpha = 1;
  }
  // Name plate
  o.fillStyle = "#101614";
  o.fillRect(ix, iy + ih * 0.72, iw, ih * 0.28);
  o.fillStyle = c1;
  o.fillRect(ix, iy + ih * 0.72, iw, 5);
  o.textAlign = "left";
  o.fillStyle = "#ffffff";
  let fs = w * 0.105;
  o.font = `800 ${fs}px ${DISPLAY}`;
  const nm = name.toUpperCase();
  while (o.measureText(nm).width > iw - 16 && fs > 10) {
    fs -= 1;
    o.font = `800 ${fs}px ${DISPLAY}`;
  }
  o.fillText(nm, ix + 8, iy + ih * 0.72 + w * 0.13);
  o.font = `600 ${w * 0.066}px ${SANS}`;
  o.fillStyle = "#c9d2c7";
  o.fillText(st.line, ix + 8, iy + ih * 0.72 + w * 0.215);
  o.fillStyle = "#f2b632";
  o.font = `700 ${w * 0.075}px ${DISPLAY}`;
  o.fillText(
    st.kind !== "club" ? st.season.toUpperCase() : `${st.season}${st.loan ? " · LOAN" : ""}`,
    ix + 8,
    iy + ih * 0.72 + w * 0.305,
  );
  // Number, badge, rating
  o.fillStyle = "rgba(16,22,20,.82)";
  o.beginPath();
  o.roundRect(ix + 6, iy + 6, w * 0.2, w * 0.13, 6);
  o.fill();
  o.fillStyle = "#ffffff";
  o.textAlign = "center";
  o.font = `800 ${w * 0.09}px ${DISPLAY}`;
  o.fillText(st.no, ix + 6 + w * 0.1, iy + 6 + w * 0.1);
  const bw = w * 0.24;
  if (badge) o.drawImage(badge, ix + iw - bw - 6, iy + 6, bw, bw);
  else if (st.kind !== "club") {
    o.fillStyle = "#f2b632";
    o.font = `800 ${w * 0.2}px ${DISPLAY}`;
    o.fillText("★", ix + iw - bw / 2 - 6, iy + 6 + bw * 0.8);
  }
  if (st.rating !== null) {
    const r = w * 0.105;
    const cx = ix + iw - r - 8;
    const cy = iy + ih * 0.72 - r * 0.2;
    o.fillStyle = "#f2b632";
    o.beginPath();
    o.arc(cx, cy, r, 0, Math.PI * 2);
    o.fill();
    o.strokeStyle = "#101614";
    o.lineWidth = 3;
    o.stroke();
    o.fillStyle = "#101614";
    o.font = `800 ${w * 0.085}px ${DISPLAY}`;
    o.fillText(st.rating.toFixed(1), cx, cy + w * 0.03);
  }
  o.restore();
  if (st.dupes > 0) {
    o.fillStyle = "#101614";
    o.beginPath();
    o.roundRect(x + w - w * 0.3, y + h - 4, w * 0.3, 30, 8);
    o.fill();
    o.fillStyle = "#f2b632";
    o.textAlign = "center";
    o.font = `700 20px ${DISPLAY}`;
    o.fillText(`+${st.dupes} SWAPS`, x + w - w * 0.15, y + h + 18);
    o.textAlign = "left";
  }
}

/** The sticker album as one picture: every sticker, the gaps, and the running commentary. */
export async function renderAlbumImage(g: Game): Promise<Blob> {
  await fonts();
  const a = album(g);
  const logo = await logoImage();
  const ids = [...new Set(a.stickers.map((s) => s.clubId).filter(Boolean))];
  const imgs = new Map<string, HTMLImageElement | null>();
  await Promise.all(ids.map(async (id) => imgs.set(id, await loadBadge(id))));
  const PAD = 56;
  const COLS = 4;
  const GAP = 22;
  const sw = (W - PAD * 2 - GAP * (COLS - 1)) / COLS;
  const sh = sw * 1.4 + 44;
  const rows = Math.ceil(a.stickers.length / COLS);
  const scratch = document.createElement("canvas").getContext("2d");
  if (!scratch) throw new Error("no canvas");
  scratch.font = `500 30px ${SANS}`;
  const notes = a.lines.slice(0, 2).flatMap((l) => [...wrap(scratch, l, W - PAD * 2), ""]);
  const top = 250;
  const H = Math.ceil(top + rows * sh + 30 + notes.length * 40 + 110);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const o = c.getContext("2d");
  if (!o) throw new Error("no canvas");
  const bg = o.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#163d2b");
  bg.addColorStop(1, "#0b1712");
  o.fillStyle = bg;
  o.fillRect(0, 0, W, H);
  o.drawImage(logo, PAD, 44, 132, 132);
  o.fillStyle = "#f2b632";
  o.font = `700 30px ${DISPLAY}`;
  o.fillText("THE LONG WAY UP  ·  STICKER ALBUM", PAD + 156, 86);
  o.fillStyle = "#f3f4ea";
  o.font = `800 72px ${DISPLAY}`;
  o.fillText(g.player.name.toUpperCase(), PAD + 156, 156);
  o.fillStyle = "#9fb3a6";
  o.font = `700 30px ${DISPLAY}`;
  o.fillText(
    `${a.pct}% COMPLETE  ·  GOT ${a.got}  ·  NEED ${a.need}  ·  SWAPS ${a.swaps}`,
    PAD,
    222,
  );
  a.stickers.forEach((st, i) => {
    const x = PAD + (i % COLS) * (sw + GAP);
    const y = top + Math.floor(i / COLS) * sh;
    drawSticker(o, st, g.player.name, imgs.get(st.clubId) ?? null, x, y, sw);
  });
  let y = top + rows * sh + 30;
  o.font = `500 30px ${SANS}`;
  o.fillStyle = "#f3f4ea";
  o.textAlign = "left";
  for (const l of notes) {
    y += 40;
    o.fillText(l, PAD, y);
  }
  o.fillStyle = "#9fb3a6";
  o.font = `500 26px ${SANS}`;
  o.fillText("Built by Rob Spitz Labs · longwayup.robspitz.com", PAD, H - 44);
  return toBlob(c);
}

/** A back page as a picture: masthead, pun, photograph, report. */
export async function renderBackPageImage(page: BackPage, name: string): Promise<Blob> {
  await fonts();
  const badge = await loadBadge(page.clubId);
  const PAD = 60;
  const inner = W - PAD * 2;
  const scratch = document.createElement("canvas").getContext("2d");
  if (!scratch) throw new Error("no canvas");
  let hs = 190;
  let headLines: string[] = [];
  do {
    scratch.font = `800 ${hs}px ${DISPLAY}`;
    headLines = wrap(scratch, page.head.toUpperCase(), inner);
    hs -= 10;
  } while (headLines.length > 3 && hs > 90);
  hs += 10;
  const colW = (inner - 40) / 2;
  scratch.font = `400 30px ${SERIF}`;
  const body = page.paras.flatMap((t) => [...wrap(scratch, t, colW), ""]);
  const half = Math.ceil(body.length / 2);
  const second = body.slice(half);
  while (second[0] === "") second.shift();
  const cols = [body.slice(0, half), second];
  const photoH = 420;
  const headTop = 230;
  const photoTop = headTop + headLines.length * hs * 0.9 + 30;
  const bodyTop = photoTop + photoH + 104;
  const H = Math.ceil(bodyTop + half * 40 + 60 + page.inside.length * 40 + 110);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const o = c.getContext("2d");
  if (!o) throw new Error("no canvas");
  o.fillStyle = PAPER;
  o.fillRect(0, 0, W, H);
  o.fillStyle = INK;
  o.textAlign = "center";
  o.font = `900 78px ${SERIF}`;
  o.fillText(page.paper, W / 2, 112);
  o.fillRect(PAD, 136, inner, 6);
  o.font = `700 26px ${SANS}`;
  o.textAlign = "left";
  o.fillText(page.date.toUpperCase(), PAD, 180);
  o.textAlign = "right";
  o.fillText("SPORT  ·  BACK PAGE", W - PAD, 180);
  o.fillRect(PAD, 196, inner, 2);
  o.textAlign = "left";
  o.font = `800 ${hs}px ${DISPLAY}`;
  let y = headTop;
  for (const l of headLines) {
    y += hs * 0.9;
    o.fillText(l, PAD, y - hs * 0.08);
  }
  // Photograph
  const g2 = o.createLinearGradient(0, photoTop, 0, photoTop + photoH);
  g2.addColorStop(0, "#d9d3c0");
  g2.addColorStop(1, "#8f8a7b");
  o.fillStyle = g2;
  o.fillRect(PAD, photoTop, inner, photoH);
  o.save();
  o.beginPath();
  o.rect(PAD, photoTop, inner, photoH);
  o.clip();
  const club = getClub(page.clubId);
  bust(o, PAD + inner * 0.5 - 200, photoTop + photoH - 400, 400, club.c1, club.c2, true);
  o.fillStyle = "rgba(0,0,0,.34)";
  for (let yy = photoTop; yy < photoTop + photoH; yy += 7)
    for (let xx = PAD + ((yy / 7) % 2) * 3.5; xx < PAD + inner; xx += 7) {
      o.beginPath();
      o.arc(xx, yy, 1.5, 0, Math.PI * 2);
      o.fill();
    }
  o.restore();
  if (badge) {
    o.save();
    o.filter = "grayscale(1)";
    o.drawImage(badge, PAD + 24, photoTop + 24, 120, 120);
    o.restore();
  }
  if (page.score) {
    o.font = `800 44px ${DISPLAY}`;
    const tw = o.measureText(page.score.toUpperCase()).width;
    o.fillStyle = INK;
    o.fillRect(W - PAD - tw - 48, photoTop + photoH - 84, tw + 48, 64);
    o.fillStyle = PAPER;
    o.fillText(page.score.toUpperCase(), W - PAD - tw - 24, photoTop + photoH - 38);
  }
  o.fillStyle = INK;
  o.font = `italic 400 26px ${SERIF}`;
  o.fillText(wrap(o, page.caption, inner)[0] ?? "", PAD, photoTop + photoH + 40);
  o.font = `400 30px ${SERIF}`;
  cols.forEach((col, ci) => {
    let yy = bodyTop;
    for (const l of col) {
      o.fillText(l, PAD + ci * (colW + 40), yy);
      yy += 40;
    }
  });
  y = bodyTop + half * 40 + 20;
  o.fillRect(PAD, y, inner, 2);
  o.font = `700 26px ${SANS}`;
  for (const l of page.inside) {
    y += 40;
    o.fillText(`INSIDE: ${l}`, PAD, y);
  }
  o.font = `500 24px ${SANS}`;
  o.fillStyle = "#6b6557";
  o.fillText(`${name} · The Long Way Up · Built by Rob Spitz Labs · longwayup.robspitz.com`, PAD, H - 40);
  return toBlob(c);
}
