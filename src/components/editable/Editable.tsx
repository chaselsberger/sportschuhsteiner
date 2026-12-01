import { getSiteContent } from "@/lib/site-content";

type Tag = "p" | "span" | "div" | "li" | "b" | "address";

/**
 * Redaktionell änderbarer Text. Kinder sind der Standardtext aus dem Code;
 * ist in der Datenbank ein bearbeiteter Text hinterlegt, ersetzt er ihn.
 * Das Element selbst (Tag, Klassen, Schrift, Farbe) bleibt immer unverändert –
 * geändert werden kann nur der reine Text.
 *
 * Eingeloggte Betreiber:innen können den Text per Rechtsklick (Handy: Stift
 * im Bearbeiten-Modus) ändern, siehe components/editable/Editor.tsx.
 */
export async function Editable({
  k,
  as: Component = "p",
  children,
  ...rest
}: {
  /** Feste Kennung dieser Stelle, z. B. "ueber-uns.intro-1". */
  k: string;
  as?: Tag;
  children: string;
} & Omit<React.HTMLAttributes<HTMLElement>, "children">) {
  const content = await getSiteContent();
  const row = content.get(k);
  const text = row?.kind === "text" ? row.value : children;
  // Absätze/Zeilenumbrüche aus dem Editor sichtbar machen, ohne Stil zu ändern.
  const style = text.includes("\n")
    ? { whiteSpace: "pre-line" as const, ...rest.style }
    : rest.style;

  return (
    <Component {...rest} style={style} data-edit-key={k} data-edit-type="text">
      {text}
    </Component>
  );
}
