"use client";

import { useEffect, useState } from "react";

/** Marker-Cookie, das beim Login gesetzt wird (siehe /api/admin/login). */
export const EDITOR_COOKIE = "sss-editor";
/** Wird nach erfolgreichem Login im Fenster aus dem Footer ausgelöst. */
export const EDITOR_LOGIN_EVENT = "sss-editor-login";

export function hasEditorCookie() {
  return document.cookie.split("; ").includes(`${EDITOR_COOKIE}=1`);
}

/**
 * Lädt den Editor nur, wenn jemand eingeloggt ist. Normale Besucher:innen
 * laden weder den Editor-Code noch stellen sie eine zusätzliche Anfrage –
 * das Marker-Cookie ist nur ein Hinweis, die eigentliche Prüfung macht der
 * Server (/api/inhalt/me und die Schreib-Routen).
 *
 * Nach dem Login im Footer-Fenster startet der Editor sofort, ohne dass die
 * Seite neu geladen werden muss.
 */
export function EditorLoader() {
  const [Editor, setEditor] = useState<React.ComponentType<{ justLoggedIn?: boolean }> | null>(null);
  const [justLoggedIn, setJustLoggedIn] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = () =>
      import("./Editor").then((m) => {
        if (!cancelled) setEditor(() => m.Editor);
      });
    if (hasEditorCookie()) void load();
    const onLogin = () => {
      setJustLoggedIn(true);
      void load();
    };
    window.addEventListener(EDITOR_LOGIN_EVENT, onLogin);
    return () => {
      cancelled = true;
      window.removeEventListener(EDITOR_LOGIN_EVENT, onLogin);
    };
  }, []);

  return Editor ? <Editor justLoggedIn={justLoggedIn} /> : null;
}
