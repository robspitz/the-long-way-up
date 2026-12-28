/** Turns a club's two colours into a dark page theme: tinted surfaces, club-coloured glow and borders. */

function toOklch(hex: string): { l: number; c: number; h: number } {
  const n = hex.replace("#", "");
  const lin = (i: number) => {
    const v = parseInt(n.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const r = lin(0);
  const g = lin(2);
  const b = lin(4);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const h = (Math.atan2(B, A) * 180) / Math.PI;
  return { l: L, c: Math.sqrt(A * A + B * B), h: h < 0 ? h + 360 : h };
}

const f = (n: number) => n.toFixed(3);

/** Two dark shades of a club's colour, for the background of the career card image. */
export function clubShades(c1: string, c2: string): [string, string] {
  const a = toOklch(c1);
  const b = toOklch(c2);
  const vivid = (x: { l: number; c: number }) => x.c >= 0.06 && x.l > 0.18;
  // A club in white keeps a neutral card: Real Madrid is not gold.
  const white = a.l > 0.93 && a.c < 0.03;
  const m = white ? { c: Math.min(0.03, b.c * 0.2), h: b.h } : vivid(a) ? a : vivid(b) ? b : { c: 0, h: 0 };
  return [
    `oklch(0.33 ${f(Math.min(0.1, m.c * 0.6))} ${f(m.h)})`,
    `oklch(0.16 ${f(Math.min(0.035, m.c * 0.22))} ${f(m.h)})`,
  ];
}

/**
 * CSS variables for a club. The colourful one of its two colours sets the hue; black-and-white
 * clubs get slate. Surfaces stay dark and text stays near-white, so contrast holds for any club.
 */
export function clubTheme(c1: string, c2: string): Record<string, string> {
  const a = toOklch(c1);
  const b = toOklch(c2);
  const vivid = (x: { l: number; c: number }) => x.c >= 0.06 && x.l > 0.18;
  // A club that plays in white gets a white page with only a breath of its second colour:
  // Real Madrid is white, not gold.
  const white = a.l > 0.93 && a.c < 0.03;
  const main = white
    ? { l: 0.95, c: vivid(b) ? Math.min(0.022, b.c * 0.15) : 0, h: b.h }
    : vivid(a)
      ? a
      : vivid(b)
        ? b
        : { l: 0.8, c: 0, h: 0 };
  const c = main.c;
  const h = f(main.h);
  const ok = (l: number, ch: number, alpha = "") => `oklch(${l} ${f(ch)} ${h}${alpha})`;
  return {
    "--background": ok(0.15, Math.min(0.035, c * 0.22)),
    "--card": ok(0.205, Math.min(0.05, c * 0.3)),
    "--secondary": ok(0.26, Math.min(0.055, c * 0.34)),
    "--muted": ok(0.245, Math.min(0.05, c * 0.3)),
    "--muted-foreground": ok(0.84, Math.min(0.03, c * 0.18)),
    "--accent": ok(0.32, Math.min(0.08, c * 0.5)),
    // Borders keep close to the club's real shade, lifted just enough to show on a dark page.
    "--club": ok(white ? 0.92 : Math.min(0.74, Math.max(0.56, main.l + 0.08)), Math.min(0.17, c)),
    // The glow behind the heading is a deep shade, so pale colours (yellow, sky blue, mint) never
    // wash out the text on top of it.
    "--club-glow": ok(Math.min(0.5, Math.max(0.36, main.l)), Math.min(0.14, c)),
    "--club-2": c2,
    "--gradient-pitch": `linear-gradient(135deg, ${ok(0.33, Math.min(0.11, c * 0.65))}, ${ok(0.18, Math.min(0.045, c * 0.28))})`,
  };
}
