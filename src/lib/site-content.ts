import "server-only";
import { cache } from "react";
import path from "node:path";
import { prisma } from "@/lib/prisma";

export type SiteContentRow = {
  kind: string;
  value: string;
  alt: string | null;
  credit: string | null;
};

/**
 * Alle bearbeiteten Seiteninhalte, einmal pro Render geladen (React `cache`).
 * Schlägt die Abfrage fehl, zeigt die Seite einfach die Standardinhalte aus
 * dem Code – eine kaputte Inhalte-Tabelle darf die Website nie lahmlegen.
 */
export const getSiteContent = cache(
  async (): Promise<Map<string, SiteContentRow>> => {
    try {
      const rows = await prisma.siteContent.findMany();
      return new Map(
        rows.map((r) => [r.key, { kind: r.kind, value: r.value, alt: r.alt, credit: r.credit }]),
      );
    } catch {
      return new Map();
    }
  },
);

/**
 * Alle Copyright-Angaben der aktuell verwendeten, hochgeladenen Fotos (ohne
 * Doppelte) – für den Abschnitt "Bildnachweise" im Impressum.
 */
export async function getImageCredits(): Promise<string[]> {
  const content = await getSiteContent();
  const seen = new Map<string, string>();
  for (const row of content.values()) {
    const credit = row.kind === "image" ? row.credit?.trim() : undefined;
    if (!credit) continue;
    seen.set(normalizeCredit(credit), credit);
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b, "de"));
}

/** Vergleichsform: ohne "©", Groß-/Kleinschreibung und Leerzeichen um "/". */
export function normalizeCredit(credit: string): string {
  return credit
    .replace(/©/g, "")
    .replace(/\s*\/\s*/g, "/")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** Ordner für hochgeladene Seitenfotos (neben den Produktfotos in storage/). */
export function getSitePhotosDir(): string | null {
  if (process.env.SITE_PHOTOS_DIR) return process.env.SITE_PHOTOS_DIR;
  if (process.env.PRODUCT_PHOTOS_DIR) {
    return path.join(path.dirname(process.env.PRODUCT_PHOTOS_DIR), "seitenfotos");
  }
  return null;
}

/** Erlaubte Kennungen: Kleinbuchstaben, Ziffern, Punkt, Bindestrich. */
export const CONTENT_KEY_PATTERN = /^[a-z0-9][a-z0-9._-]{0,119}$/;

/** Maximale Länge eines bearbeiteten Textes. */
export const MAX_TEXT_LENGTH = 4000;
