"use client";

import { useEffect, useState } from "react";

/** Marker-Cookie, das beim Login gesetzt wird (siehe /api/admin/login). */
export const EDITOR_COOKIE = "sss-editor";

/**
 * Lädt den Editor nur, wenn jemand eingeloggt ist. Normale Besucher:innen
 * laden weder den Editor-Code noch stellen sie eine zusätzliche Anfrage –
 * das Marker-Cookie ist nur ein Hinweis, die eigentliche Prüfung macht der
 * Server (/api/inhalt/me und die Schreib-Routen).
 */
export function EditorLoader() {
  const [Editor, setEditor] = useState<React.ComponentType | null>(null);

  useEffect(() => {
    if (!document.cookie.split("; ").includes(`${EDITOR_COOKIE}=1`)) return;
    let cancelled = false;
    import("./Editor").then((m) => {
      if (!cancelled) setEditor(() => m.Editor);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return Editor ? <Editor /> : null;
}
