"use client";

import { useEffect, useState } from "react";
import { AdminLoginForm } from "./admin/AdminLoginForm";
import { BottomSheet } from "./BottomSheet";
import { EDITOR_LOGIN_EVENT, hasEditorCookie } from "./editable/EditorLoader";
import { Icon } from "./Icon";

/**
 * Dezentes Schloss im Footer: öffnet die Anmeldung als Fenster, damit man
 * die Seite nicht verlässt. Nach dem Login verschwindet das Fenster, man
 * bleibt auf der aktuellen Seite und kann dort direkt Texte und Fotos ändern
 * (siehe components/editable/Editor.tsx). Ist man schon angemeldet, wird das
 * Schloss ausgeblendet – Abmelden geht über die Leiste des Editors.
 */
export function FooterLogin() {
  const [open, setOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    // Cookie ist nur im Browser lesbar, daher erst nach dem Laden prüfen.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoggedIn(hasEditorCookie());
    const onLogin = () => setLoggedIn(true);
    window.addEventListener(EDITOR_LOGIN_EVENT, onLogin);
    return () => window.removeEventListener(EDITOR_LOGIN_EVENT, onLogin);
  }, []);

  if (loggedIn) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Anmelden (nur für Inhaber und Mitarbeiter)"
        title="Anmelden"
        className="flex h-9 w-9 items-center justify-center rounded-full text-[#7FA6B3] hover:bg-white/10 hover:text-white"
      >
        <Icon name="lock" size={16} />
      </button>
      <BottomSheet open={open} onClose={() => setOpen(false)} title="Anmelden">
        <p className="m-0 mb-4 text-sm text-text-muted">
          Nur für Inhaber und Mitarbeiter. Nach der Anmeldung können Sie Texte
          und Fotos direkt auf der Seite ändern.
        </p>
        <AdminLoginForm
          onSuccess={() => {
            setOpen(false);
            window.dispatchEvent(new Event(EDITOR_LOGIN_EVENT));
          }}
        />
      </BottomSheet>
    </>
  );
}
