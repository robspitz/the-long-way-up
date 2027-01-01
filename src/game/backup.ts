import { loadGame } from "./engine";
import type { Game } from "./types";

/**
 * "Copy my career": a whole career as one code that can be pasted back in, on this phone or
 * another. Browsers (Safari on iPhone above all) can clear a site's storage; the code is the
 * copy that is the player's own. A code carries a check of its own, so a paste that lost its
 * end is refused rather than loaded as half a career.
 */
const MARK = "LWU";

function check(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return (h >>> 0).toString(36);
}

function toB64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000)
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64(text: string): Uint8Array {
  const bin = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function pipe(bytes: Uint8Array, stream: TransformStream<Uint8Array, Uint8Array>): Promise<Uint8Array> {
  const w = stream.writable.getWriter();
  // A code cut short fails in the reader below; the writer's own complaint is not a second error.
  w.write(bytes).catch(() => undefined);
  w.close().catch(() => undefined);
  const chunks: Uint8Array[] = [];
  const r = stream.readable.getReader();
  for (;;) {
    const { done, value } = await r.read();
    if (done) break;
    chunks.push(value);
  }
  const out = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0));
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

const canSqueeze = () =>
  typeof CompressionStream !== "undefined" && typeof DecompressionStream !== "undefined";

/** The career as a code. Squeezed where the browser can; plain where it cannot. */
export async function careerCode(g: Game): Promise<string> {
  const json = JSON.stringify(g);
  const bytes = new TextEncoder().encode(json);
  if (canSqueeze()) {
    try {
      const packed = await pipe(
        bytes,
        new CompressionStream("deflate-raw") as unknown as TransformStream<Uint8Array, Uint8Array>,
      );
      return `${MARK}2.${check(json)}.${toB64(packed)}`;
    } catch {
      /* fall through to the plain form */
    }
  }
  return `${MARK}1.${check(json)}.${toB64(bytes)}`;
}

export type Restored = { g: Game; error: null } | { g: null; error: string };

/** Reads a code back into a career, through the same loader as a save, so old careers still load. */
export async function readCareerCode(raw: string): Promise<Restored> {
  const text = raw.replace(/\s+/g, "");
  const m = /^LWU([12])\.([0-9a-z]+)\.([A-Za-z0-9_-]+)$/.exec(text);
  if (!m) {
    // A raw save (the JSON itself) is accepted too: it is what an older backup file holds.
    const plain = raw.trim().startsWith("{") ? loadGame(raw.trim()) : null;
    return plain
      ? { g: plain, error: null }
      : { g: null, error: "That isn't a career code. It should start with LWU." };
  }
  try {
    let bytes = fromB64(m[3] ?? "");
    if (m[1] === "2") {
      if (!canSqueeze())
        return { g: null, error: "This browser can't open that code. Try it in a newer browser." };
      bytes = await pipe(
        bytes,
        new DecompressionStream("deflate-raw") as unknown as TransformStream<Uint8Array, Uint8Array>,
      );
    }
    const json = new TextDecoder().decode(bytes);
    if (check(json) !== m[2])
      return { g: null, error: "The code is incomplete or has been changed. Copy it again, all of it." };
    const g = loadGame(json);
    return g
      ? { g, error: null }
      : { g: null, error: "The code opened, but there was no career inside it." };
  } catch {
    return { g: null, error: "The code is incomplete or has been changed. Copy it again, all of it." };
  }
}

/** One line to show before a restore: whose career it is and where it has got to. */
export function careerLine(g: Game): string {
  const seasons = g.history.length;
  return `${g.player.name}, ${g.player.position}, age ${g.age}: ${seasons} season${seasons === 1 ? "" : "s"} played${g.ending ? ", finished" : ""}`;
}
