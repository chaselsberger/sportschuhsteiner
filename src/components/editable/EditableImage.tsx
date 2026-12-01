import Image from "next/image";
import type { ComponentProps } from "react";
import { getSiteContent } from "@/lib/site-content";

/**
 * Redaktionell austauschbares Foto. `src`/`alt` sind das Standardfoto aus dem
 * Code; liegt in der Datenbank ein hochgeladenes Foto, ersetzt es dieses.
 * Größe, Zuschnitt (object-fit), Rundung usw. kommen weiter aus den
 * übergebenen Props/Klassen – ausgetauscht wird nur die Bilddatei.
 */
export async function EditableImage({
  k,
  src,
  alt,
  ...rest
}: { k: string; src: string; alt: string } & Omit<
  ComponentProps<typeof Image>,
  "src" | "alt"
>) {
  const content = await getSiteContent();
  const row = content.get(k);
  const custom = row?.kind === "image" ? row : undefined;

  return (
    <Image
      {...rest}
      src={custom ? `/api/seitenfotos/${custom.value}` : src}
      alt={custom?.alt ?? alt}
      data-edit-key={k}
      data-edit-type="image"
    />
  );
}
