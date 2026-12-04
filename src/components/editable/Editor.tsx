"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EDITOR_COOKIE } from "./EditorLoader";

type ContentType = "text" | "image";
type Target = { key: string; type: ContentType; el: HTMLElement };
type Pin = { key: string; type: ContentType; top: number; left: number };

const MODE_STORAGE_KEY = "sss-edit-mode";
const MAX_TEXT_LENGTH = 4000;

function readTarget(el: HTMLElement | null): Target | null {
  const hit = el?.closest<HTMLElement>("[data-edit-key]");
  if (!hit) return null;
  const key = hit.dataset.editKey;
  const type = hit.dataset.editType === "image" ? "image" : "text";
  return key ? { key, type, el: hit } : null;
}

/** Oberstes bearbeitbares Element an einer Bildschirmposition (auch unter Überlagerungen). */
function targetAt(x: number, y: number): Target | null {
  for (const el of document.elementsFromPoint(x, y)) {
    const target = readTarget(el as HTMLElement);
    if (target) return target;
  }
  return null;
}

function PencilIcon({ type }: { type: ContentType }) {
  return type === "image" ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20l4-1 11-11-3-3L5 16z" />
      <path d="M14 7l3 3" />
    </svg>
  );
}

/**
 * Bearbeiten-Werkzeug für eingeloggte Betreiber:innen: Rechtsklick (oder der
 * Stift im Bearbeiten-Modus, z. B. am Handy) auf einen Text bzw. ein Foto.
 * Es wird nur der reine Text bzw. die Bilddatei ersetzt – Formatierung
 * kommt weiterhin ausschließlich aus dem Code.
 */
export function Editor({ justLoggedIn = false }: { justLoggedIn?: boolean }) {
  const [admin, setAdmin] = useState<boolean | null>(null);
  const [customized, setCustomized] = useState<Set<string>>(new Set());
  const [credits, setCredits] = useState<string[]>([]);
  const [editMode, setEditMode] = useState(false);
  const [pins, setPins] = useState<Pin[]>([]);
  const [menu, setMenu] = useState<{ x: number; y: number; target: Target } | null>(null);
  const [dialog, setDialog] = useState<Target | null>(null);
  const frame = useRef(0);
  const [hint, setHint] = useState(justLoggedIn);

  // Kurzer Hinweis nach dem Login, damit klar ist, wie es weitergeht.
  useEffect(() => {
    if (!hint) return;
    const timer = window.setTimeout(() => setHint(false), 9000);
    return () => window.clearTimeout(timer);
  }, [hint]);

  const logout = useCallback(async () => {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    window.location.reload();
  }, []);

  // Eingeloggt? Und welche Stellen wurden schon bearbeitet?
  useEffect(() => {
    let cancelled = false;
    fetch("/api/inhalt/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (!data.admin) {
          // Session abgelaufen: Marker-Cookie entfernen.
          document.cookie = `${EDITOR_COOKIE}=; Max-Age=0; path=/`;
          setAdmin(false);
          return;
        }
        setCustomized(new Set<string>(data.customized));
        setCredits(data.credits ?? []);
        setAdmin(true);
        try {
          setEditMode(localStorage.getItem(MODE_STORAGE_KEY) === "1");
        } catch {
          /* ohne Speicher: Modus startet ausgeschaltet */
        }
      })
      .catch(() => !cancelled && setAdmin(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleMode = useCallback(() => {
    setEditMode((on) => {
      try {
        localStorage.setItem(MODE_STORAGE_KEY, on ? "0" : "1");
      } catch {
        /* egal */
      }
      return !on;
    });
  }, []);

  // Stifte neben allen sichtbaren, bearbeitbaren Stellen platzieren (Bearbeiten-Modus).
  const updatePins = useCallback(() => {
    const next: Pin[] = [];
    document.querySelectorAll<HTMLElement>("[data-edit-key]").forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.width < 12 || rect.height < 12) return; // ausgeblendet (z. B. nur Desktop)
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const left = Math.min(Math.max(rect.right - 42, 4), window.innerWidth - 44);
      const top = Math.min(Math.max(rect.top + 6, 6), Math.max(rect.bottom - 42, 6));
      next.push({
        key: el.dataset.editKey ?? "",
        type: el.dataset.editType === "image" ? "image" : "text",
        top,
        left,
      });
    });
    setPins(next);
  }, []);

  useEffect(() => {
    if (!admin || !editMode) return;
    const schedule = () => {
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(updatePins);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });
    const interval = window.setInterval(schedule, 1500); // Bilder laden nach, Layout verschiebt sich
    return () => {
      cancelAnimationFrame(frame.current);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
      window.clearInterval(interval);
    };
  }, [admin, editMode, updatePins]);

  // Rechtsklick (bzw. langes Drücken am Handy) auf eine bearbeitbare Stelle.
  useEffect(() => {
    if (!admin) return;
    const onContextMenu = (e: MouseEvent) => {
      const target = targetAt(e.clientX, e.clientY);
      if (!target) return; // normales Browser-Menü
      e.preventDefault();
      setMenu({ x: e.clientX, y: e.clientY, target });
    };
    const close = () => setMenu(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(null);
    };
    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("click", close);
    window.addEventListener("scroll", close, { passive: true });
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("click", close);
      window.removeEventListener("scroll", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [admin]);

  if (!admin) return null;

  const openPin = (pin: Pin) => {
    const el = document.querySelector<HTMLElement>(
      `[data-edit-key="${CSS.escape(pin.key)}"]`,
    );
    // Bei mehreren Treffern mit gleicher Kennung das sichtbare nehmen.
    const visible = Array.from(
      document.querySelectorAll<HTMLElement>(`[data-edit-key="${CSS.escape(pin.key)}"]`),
    ).find((candidate) => candidate.getBoundingClientRect().width > 0);
    const found = readTarget(visible ?? el);
    if (found) setDialog(found);
  };

  return (
    <>
      {editMode && (
        <style>{`
          [data-edit-key]{outline:2px dashed #f5b800;outline-offset:3px;}
          img[data-edit-key]{outline-offset:-4px;}
        `}</style>
      )}

      {/* Stifte im Bearbeiten-Modus */}
      {editMode && (
        <div className="pointer-events-none fixed inset-0 z-[90]">
          {pins.map((pin, i) => (
            <button
              key={`${pin.key}-${i}`}
              type="button"
              onClick={() => openPin(pin)}
              aria-label={pin.type === "image" ? "Foto ersetzen" : "Text bearbeiten"}
              style={{ top: pin.top, left: pin.left }}
              className="pointer-events-auto absolute flex h-9 w-9 items-center justify-center rounded-full bg-logogelb text-nachtblau shadow-lg ring-2 ring-nachtblau"
            >
              <PencilIcon type={pin.type} />
            </button>
          ))}
        </div>
      )}

      {/* Hinweis direkt nach dem Login */}
      {admin && hint && (
        <div
          role="status"
          className="fixed bottom-[160px] right-3 z-[95] max-w-[300px] rounded-2xl bg-white p-4 text-sm leading-relaxed text-nachtblau shadow-2xl ring-1 ring-karte-rand lg:bottom-20 lg:right-5"
        >
          <b>Angemeldet.</b> Mit Rechtsklick auf einen Text oder ein Foto
          ändern Sie es direkt. Am Handy: unten „Bearbeiten“ einschalten.
          <button
            type="button"
            onClick={() => setHint(false)}
            className="mt-2 block font-extrabold underline"
          >
            Verstanden
          </button>
        </div>
      )}

      {/* Schwebende Leiste */}
      <div className="fixed bottom-[88px] right-3 z-[95] flex items-center gap-2 rounded-full bg-nachtblau py-1.5 pl-4 pr-1.5 text-[0.875rem] font-extrabold text-white shadow-xl lg:bottom-5 lg:right-5">
        <Link href="/admin" className="text-white/85 hover:text-white">
          Verwaltung
        </Link>
        <button
          type="button"
          onClick={() => void logout()}
          className="text-white/85 hover:text-white"
        >
          Abmelden
        </button>
        <button
          type="button"
          onClick={toggleMode}
          aria-pressed={editMode}
          className={`flex h-9 items-center gap-2 rounded-full px-4 ${
            editMode ? "bg-logogelb text-nachtblau" : "bg-white/15 text-white"
          }`}
        >
          {editMode ? "Bearbeiten: an" : "Bearbeiten: aus"}
        </button>
      </div>

      {/* Rechtsklick-Menü */}
      {menu && (
        <div
          role="menu"
          style={{
            top: Math.min(menu.y, window.innerHeight - 140),
            left: Math.min(menu.x, window.innerWidth - 250),
          }}
          className="fixed z-[100] flex w-[240px] flex-col overflow-hidden rounded-2xl border border-karte-rand bg-white py-1.5 text-[0.9375rem] font-bold text-nachtblau shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            role="menuitem"
            className="flex items-center gap-3 px-4 py-3 text-left hover:bg-stein"
            onClick={() => {
              setDialog(menu.target);
              setMenu(null);
            }}
          >
            <PencilIcon type={menu.target.type} />
            {menu.target.type === "image" ? "Foto ersetzen" : "Text bearbeiten"}
          </button>
          {customized.has(menu.target.key) && (
            <button
              type="button"
              role="menuitem"
              className="flex items-center gap-3 px-4 py-3 text-left text-text-muted hover:bg-stein"
              onClick={() => {
                setDialog(menu.target);
                setMenu(null);
              }}
            >
              <span aria-hidden="true" className="w-[18px] text-center">↩</span>
              Original wiederherstellen
            </button>
          )}
        </div>
      )}

      {dialog && (
        <EditDialog
          target={dialog}
          isCustomized={customized.has(dialog.key)}
          credits={credits}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}

/**
 * Verkleinert ein großes Foto schon im Browser (max. 3000 px, hohe JPG-Qualität) –
 * das spart Upload-Zeit am Handy. Der Server verkleinert danach nochmals auf
 * die endgültige Web-Größe. Klappt es nicht, wird das Original hochgeladen.
 */
async function shrinkForUpload(file: File): Promise<File> {
  if (file.size < 1.5 * 1024 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 3000 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.95),
    );
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], "foto.jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

function EditDialog({
  target,
  isCustomized,
  credits,
  onClose,
}: {
  target: Target;
  isCustomized: boolean;
  credits: string[];
  onClose: () => void;
}) {
  const isImage = target.type === "image";
  const imgEl = isImage ? (target.el as HTMLImageElement) : null;
  const [text, setText] = useState(() =>
    isImage ? "" : (target.el.textContent ?? "").trim(),
  );
  const [alt, setAlt] = useState(imgEl?.alt ?? "");
  const [credit, setCredit] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const firstField = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    firstField.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [busy, onClose]);

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  async function send(request: () => Promise<Response>) {
    setBusy(true);
    setError(null);
    try {
      const res = await request();
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Speichern fehlgeschlagen. Bitte erneut versuchen.");
        setBusy(false);
        return;
      }
      // Komplett neu laden: so sind Seite und Zwischenspeicher sicher aktuell.
      window.location.reload();
    } catch {
      setError("Keine Verbindung. Bitte erneut versuchen.");
      setBusy(false);
    }
  }

  const save = () => {
    if (isImage) {
      if (!file) {
        setError("Bitte zuerst ein Foto auswählen.");
        return;
      }
      if (!credit.trim()) {
        setError("Bitte das Copyright angeben (Fotograf:in bzw. Quelle).");
        return;
      }
      void send(async () => {
        const form = new FormData();
        form.set("key", target.key);
        form.set("photo", await shrinkForUpload(file));
        form.set("alt", alt);
        form.set("credit", credit);
        return fetch("/api/admin/inhalt", { method: "POST", body: form });
      });
    } else {
      void send(() =>
        fetch("/api/admin/inhalt", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key: target.key, text }),
        }),
      );
    }
  };

  const reset = () => {
    if (!window.confirm(isImage ? "Das ursprüngliche Foto wiederherstellen?" : "Den ursprünglichen Text wiederherstellen?")) return;
    void send(() =>
      fetch(`/api/admin/inhalt?key=${encodeURIComponent(target.key)}`, { method: "DELETE" }),
    );
  };

  const field =
    "w-full rounded-2xl border border-formrand bg-white px-4 py-3 text-base text-text focus:border-nachtblau";

  return (
    <div className="fixed inset-0 z-[110] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isImage ? "Foto ersetzen" : "Text bearbeiten"}
        className="flex max-h-[92vh] w-full max-w-[640px] flex-col gap-4 overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-7"
      >
        <h2 className="m-0 text-xl font-extrabold text-nachtblau">
          {isImage ? "Foto ersetzen" : "Text bearbeiten"}
        </h2>

        {isImage ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              <figure className="m-0 flex flex-col gap-1.5">
                <figcaption className="text-[0.8125rem] font-extrabold uppercase tracking-wide text-text-muted">
                  Aktuell
                </figcaption>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imgEl?.currentSrc || imgEl?.src}
                  alt=""
                  className="aspect-[4/3] w-full rounded-xl bg-stein object-cover"
                />
              </figure>
              <figure className="m-0 flex flex-col gap-1.5">
                <figcaption className="text-[0.8125rem] font-extrabold uppercase tracking-wide text-text-muted">
                  Neu
                </figcaption>
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt="" className="aspect-[4/3] w-full rounded-xl bg-stein object-cover" />
                ) : (
                  <div className="flex aspect-[4/3] w-full items-center justify-center rounded-xl border-2 border-dashed border-formrand text-sm text-text-muted">
                    noch kein Foto
                  </div>
                )}
              </figure>
            </div>
            <label className="flex h-14 cursor-pointer items-center justify-center gap-2 rounded-full bg-logogelb px-6 text-base font-extrabold text-nachtblau hover:brightness-95">
              {file ? "Anderes Foto wählen" : "Foto auswählen"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </label>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="edit-credit" className="text-[0.875rem] font-extrabold text-nachtblau">
                Copyright / Fotograf:in (Pflichtfeld)
              </label>
              <input
                id="edit-credit"
                value={credit}
                maxLength={150}
                list="edit-credit-list"
                onChange={(e) => setCredit(e.target.value)}
                className={field}
                placeholder="z. B. Mathäus Gartner/TVB Wilder Kaiser"
              />
              <datalist id="edit-credit-list">
                {credits.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
              <p className="m-0 text-[0.8125rem] text-text-muted">
                Wird automatisch im Impressum unter „Bildnachweise“ aufgeführt.
              </p>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="edit-alt" className="text-[0.875rem] font-extrabold text-nachtblau">
                Bildbeschreibung (optional)
              </label>
              <input
                id="edit-alt"
                value={alt}
                maxLength={250}
                onChange={(e) => setAlt(e.target.value)}
                className={field}
                placeholder="z. B. Georg bei der Fußanalyse"
              />
              <p className="m-0 text-[0.8125rem] text-text-muted">
                Hilft sehbehinderten Besucher:innen und Google. Bitte kurz sagen, was auf dem Foto zu sehen ist.
              </p>
            </div>
            <p className="m-0 text-sm text-text-muted">
              Das Foto wird automatisch auf die passende Web-Größe verkleinert
              und zugeschnitten – Sie müssen nichts vorbereiten.
            </p>
          </>
        ) : (
          <>
            <textarea
              ref={firstField}
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={Math.min(14, Math.max(5, Math.ceil(text.length / 50)))}
              maxLength={MAX_TEXT_LENGTH}
              className={`${field} resize-y leading-relaxed`}
            />
            <p className="m-0 text-sm text-text-muted">
              Geändert wird nur der Text – Schrift, Farbe und Layout bleiben
              automatisch wie gestaltet. Eine Leerzeile erzeugt einen neuen Absatz.
            </p>
          </>
        )}

        {error && (
          <p role="alert" className="m-0 rounded-xl bg-[#fde8e8] px-4 py-3 text-sm font-bold text-[#9b1c1c]">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={save}
            disabled={busy || (isImage ? !file || !credit.trim() : !text.trim())}
            className="flex h-12 items-center rounded-full bg-nachtblau px-7 font-extrabold text-white hover:bg-tiefblau disabled:opacity-50"
          >
            {busy ? "Wird gespeichert …" : isImage ? "Foto hochladen" : "Speichern"}
          </button>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="flex h-12 items-center rounded-full border-2 border-nachtblau px-6 font-extrabold text-nachtblau hover:bg-stein"
          >
            Abbrechen
          </button>
          {isCustomized && (
            <button
              type="button"
              onClick={reset}
              disabled={busy}
              className="ml-auto flex h-12 items-center px-2 text-sm font-extrabold text-text-muted underline"
            >
              Original wiederherstellen
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
