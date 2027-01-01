import { useRef, useState } from "react";
import { ClipboardCopy, Download, ShieldAlert, Upload } from "lucide-react";
import { toast } from "sonner";
import { careerCode, careerLine, readCareerCode } from "@/game/backup";
import type { Game } from "@/game/types";
import { downloadBlob } from "./legacyImage";
import { Btn } from "./ui";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Copies the career code, or shows it to be copied by hand where the clipboard is not allowed. */
export function useCareerCopy(g: Game | null) {
  const [code, setCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const copy = async () => {
    if (!g || busy) return;
    setBusy(true);
    try {
      const c = await careerCode(g);
      setCode(c);
      if (await copyText(c)) toast.success("Career code copied. Paste it somewhere safe: a note, or an email to yourself.");
      else toast("Couldn't reach the clipboard. The code is shown below: press and hold to copy it.");
    } finally {
      setBusy(false);
    }
  };
  const file = async () => {
    if (!g) return;
    const c = code ?? (await careerCode(g));
    setCode(c);
    const name = g.player.name.trim().replace(/[^A-Za-z0-9]+/g, "-").toLowerCase() || "career";
    downloadBlob(new Blob([c], { type: "text/plain" }), `long-way-up-${name}.txt`);
  };
  return { code, busy, copy, file };
}

/**
 * Backup and restore, on the front screen: copy the career on this device as a code (or a
 * file), and bring one back from a code. Restoring replaces the career here, and says so.
 */
export function BackupPanel({
  g,
  onRestore,
}: {
  /** The career saved on this device, if there is one. */
  g: Game | null;
  onRestore: (g: Game) => void;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [found, setFound] = useState<Game | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pick = useRef<HTMLInputElement>(null);
  const { code, busy, copy, file } = useCareerCopy(g);

  const check = async (raw: string) => {
    setFound(null);
    setError(null);
    if (!raw.trim()) return;
    const r = await readCareerCode(raw);
    if (r.g) setFound(r.g);
    else setError(r.error);
  };

  if (!open)
    return (
      <Btn variant="ghost" onClick={() => setOpen(true)}>
        <span data-testid="backup-open">Back up or restore a career</span>
      </Btn>
    );
  return (
    <section className="panel space-y-3 p-4 text-left" data-testid="backup-panel">
      <div>
        <div className="label-caps text-primary">Save backup</div>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Careers are kept on this device by the browser, and a browser can clear them: Safari on
          iPhone does after a few weeks away, and private tabs keep nothing. A career code is your
          own copy. Keep it in a note, and paste it back here, on this phone or another.
        </p>
      </div>
      {g ? (
        <div className="space-y-2">
          <Btn onClick={() => void copy()} disabled={busy}>
            <ClipboardCopy className="size-5" /> <span data-testid="backup-copy">Copy my career</span>
          </Btn>
          <Btn variant="ghost" className="bg-secondary" onClick={() => void file()}>
            <Download className="size-5" /> Save it as a file
          </Btn>
          {code && (
            <textarea
              readOnly
              value={code}
              rows={3}
              aria-label="Your career code"
              data-testid="backup-code"
              onFocus={(e) => e.currentTarget.select()}
              className="w-full rounded-lg border border-input bg-background/70 p-2 font-mono text-xs break-all"
            />
          )}
          <p className="text-xs text-muted-foreground">{careerLine(g)}.</p>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground" data-testid="backup-none">
          There is no career on this device to back up yet.
        </p>
      )}
      <div className="border-t border-border pt-3">
        <label className="label-caps" htmlFor="restore-code">
          Restore from a code
        </label>
        <textarea
          id="restore-code"
          value={text}
          rows={3}
          placeholder="Paste a career code here (it starts with LWU)"
          data-testid="restore-input"
          onChange={(e) => {
            setText(e.target.value);
            void check(e.target.value);
          }}
          className="mt-1.5 w-full rounded-lg border border-input bg-background/70 p-2 font-mono text-xs break-all"
        />
        <input
          ref={pick}
          type="file"
          accept=".txt,text/plain"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            void f.text().then((t) => {
              setText(t);
              void check(t);
            });
          }}
        />
        <button
          type="button"
          onClick={() => pick.current?.click()}
          className="mt-1 inline-flex min-h-10 items-center gap-1.5 text-sm text-muted-foreground underline underline-offset-4"
        >
          <Upload className="size-4" /> or choose a backup file
        </button>
        {error && (
          <p role="alert" className="mt-1.5 text-sm font-medium text-destructive" data-testid="restore-error">
            {error}
          </p>
        )}
        {found && (
          <div className="mt-2 space-y-2" data-testid="restore-found">
            <p className="text-sm">
              Found: <span className="font-semibold">{careerLine(found)}</span>.
            </p>
            {g && (
              <p className="text-sm font-medium text-destructive">
                Restoring replaces the career on this device ({g.player.name}). Copy that one first
                if you want to keep it.
              </p>
            )}
            <Btn
              onClick={() => {
                onRestore(found);
                setText("");
                setFound(null);
                setOpen(false);
              }}
            >
              <span data-testid="restore-go">{g ? "Replace with this career" : "Restore this career"}</span>
            </Btn>
          </div>
        )}
      </div>
    </section>
  );
}

/** Shown the moment a save does not take: never silent, and with the way out in the same box. */
export function SaveWarning({ g }: { g: Game | null }) {
  const { code, busy, copy } = useCareerCopy(g);
  return (
    <div
      role="alert"
      data-testid="save-warning"
      className="mb-3 rounded-lg border border-destructive/60 bg-card p-3 text-sm"
    >
      <p className="flex items-center gap-1.5 font-semibold">
        <ShieldAlert className="size-4 shrink-0 text-destructive" /> This career is not being saved
      </p>
      <p className="mt-1 text-muted-foreground">
        The browser refused the save: storage is full, blocked, or this is a private tab. You can
        keep playing, but closing the page would lose it.
        {g ? " Copy the career code now and it is safe." : ""}
      </p>
      {g && (
        <button
          type="button"
          onClick={() => void copy()}
          disabled={busy}
          data-testid="save-warning-copy"
          className="mt-2 inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-primary px-4 font-semibold text-primary-foreground"
        >
          <ClipboardCopy className="size-4" /> Copy my career
        </button>
      )}
      {code && (
        <textarea
          readOnly
          value={code}
          rows={2}
          aria-label="Your career code"
          onFocus={(e) => e.currentTarget.select()}
          className="mt-2 w-full rounded-lg border border-input bg-background/70 p-2 font-mono text-xs break-all"
        />
      )}
    </div>
  );
}
