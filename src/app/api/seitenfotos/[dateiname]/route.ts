import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getSitePhotosDir } from "@/lib/site-content";

/**
 * Liefert ein im Editor hochgeladenes Seitenfoto aus. Öffentlich – es sind
 * ganz normale Bilder der Website. Dateinamen sind zufällig und ändern sich
 * bei jedem Austausch, daher darf der Browser sie dauerhaft zwischenspeichern.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ dateiname: string }> },
) {
  const dir = getSitePhotosDir();
  if (!dir) return NextResponse.json({ error: "Nicht konfiguriert." }, { status: 500 });

  const { dateiname } = await params;
  // Nur selbst vergebene Namen (UUID.webp) – keine Pfad-Traversal.
  if (!/^[a-zA-Z0-9_-]+\.webp$/.test(dateiname)) {
    return NextResponse.json({ error: "Ungültiger Dateiname." }, { status: 400 });
  }

  try {
    const buffer = await readFile(path.join(/* turbopackIgnore: true */ dir, dateiname));
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "Foto nicht gefunden." }, { status: 404 });
  }
}
