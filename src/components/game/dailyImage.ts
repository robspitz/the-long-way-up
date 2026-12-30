import { getClub } from "@/game/core";
import { dayLabel } from "@/game/dailyDay";
import { DISPLAY, SANS, loadBadge } from "./legacyImage";
import { logoSvg } from "./logo";
import { clubShades } from "./theme";

/** "I scored X in today's Long Way Up Daily": a square picture in the starting club's colours. */
export async function renderDailyImage(o: {
  name: string;
  score: number;
  day: string;
  clubId: string;
  rank: number | null;
  total: number;
}): Promise<Blob> {
  const W = 1080;
  const H = 1080;
  try {
    await Promise.all([
      document.fonts.load(`800 120px ${DISPLAY}`),
      document.fonts.load(`500 36px ${SANS}`),
    ]);
  } catch {
    /* system fonts will do */
  }
  const club = getClub(o.clubId);
  const [a, b] = clubShades(club.c1, club.c2);
  const badge = await loadBadge(o.clubId);
  const logo = new Image();
  const url = URL.createObjectURL(new Blob([logoSvg()], { type: "image/svg+xml" }));
  try {
    logo.src = url;
    await logo.decode();
  } finally {
    URL.revokeObjectURL(url);
  }
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.fillStyle = "#0b1410";
  ctx.fillRect(0, 0, W, H);
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, a);
  grad.addColorStop(1, "#0b1410");
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 1;
  // The club's two colours as a stripe across the top.
  ctx.fillStyle = club.c1;
  ctx.fillRect(0, 0, W * 0.62, 18);
  ctx.fillStyle = club.c2;
  ctx.fillRect(W * 0.62, 0, W * 0.38, 18);
  ctx.drawImage(logo, 72, 70, 150, 150);
  ctx.fillStyle = "#f3f4ea";
  ctx.font = `800 54px ${DISPLAY}`;
  ctx.fillText("THE LONG WAY UP", 250, 132);
  ctx.fillStyle = "#f2b632";
  ctx.font = `700 40px ${DISPLAY}`;
  ctx.fillText(`DAILY CHALLENGE · ${dayLabel(o.day).toUpperCase()}`, 250, 186);

  ctx.fillStyle = "#f3f4ea";
  ctx.font = `600 52px ${SANS}`;
  ctx.fillText("I scored", 72, 380);
  ctx.fillStyle = "#f2b632";
  ctx.font = `800 300px ${DISPLAY}`;
  ctx.fillText(o.score.toLocaleString("en-GB"), 64, 640);
  ctx.fillStyle = "#f3f4ea";
  ctx.font = `600 52px ${SANS}`;
  ctx.fillText("in today's Long Way Up Daily", 72, 730);

  if (badge) ctx.drawImage(badge, 72, 800, 110, 110);
  const tx = badge ? 206 : 72;
  ctx.font = `800 56px ${DISPLAY}`;
  let nm = o.name.toUpperCase();
  while (ctx.measureText(nm).width > W - tx - 72 && nm.length > 4) nm = `${nm.slice(0, -2)}…`;
  ctx.fillText(nm, tx, 848);
  ctx.fillStyle = b === "#0b1410" ? "#9fb3a6" : "#c9d6cc";
  ctx.font = `500 36px ${SANS}`;
  ctx.fillText(
    `Started at ${club.name}${o.rank ? ` · #${o.rank} of ${o.total}` : ""}`,
    tx,
    900,
  );
  ctx.fillStyle = "#f2b632";
  ctx.font = `700 44px ${DISPLAY}`;
  ctx.fillText("LONGWAYUP.ROBSPITZ.COM", 72, 1010);
  ctx.strokeStyle = "#f2b632";
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(18, 18, W - 36, H - 36, 36);
  ctx.stroke();
  ctx.globalAlpha = 1;
  return new Promise((resolve, reject) =>
    c.toBlob((x) => (x ? resolve(x) : reject(new Error("image failed"))), "image/png"),
  );
}
