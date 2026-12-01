import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isTruncatedJpeg, resizeForWeb } from "@/lib/image-resize";
import { prisma } from "@/lib/prisma";
import {
  CONTENT_KEY_PATTERN,
  MAX_TEXT_LENGTH,
  getSitePhotosDir,
} from "@/lib/site-content";
import { getAdminSession } from "@/lib/session";

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const MAX_ALT_LENGTH = 250;
const MAX_CREDIT_LENGTH = 150;
const SITE_PHOTO_MAX_DIMENSION = 2400;
const SITE_PHOTO_QUALITY = 88;

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

function fail(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

/** Zusätzlich zum Proxy: jede Schreib-Aktion prüft die Anmeldung selbst. */
async function requireSession() {
  const session = await getAdminSession();
  return session.adminUserId ? session : null;
}

function refreshPublicPages() {
  // Alle öffentlichen Seiten neu erzeugen lassen (Texte stecken überall).
  revalidatePath("/", "layout");
}

async function removePhotoFile(filename: string | undefined) {
  const dir = getSitePhotosDir();
  if (!dir || !filename || !/^[a-zA-Z0-9_-]+\.[a-z]{3,4}$/.test(filename)) return;
  await unlink(path.join(/* turbopackIgnore: true */ dir, filename)).catch(() => {});
}

/** Text einer Stelle speichern. Body: { key, text } */
export async function PUT(request: Request) {
  const session = await requireSession();
  if (!session) return fail("Nicht angemeldet.", 401);

  const body = await request.json().catch(() => null);
  const key = typeof body?.key === "string" ? body.key : "";
  if (!CONTENT_KEY_PATTERN.test(key)) return fail("Ungültige Stelle.");
  if (typeof body?.text !== "string") return fail("Kein Text übergeben.");

  const text = body.text.replace(/\r\n?/g, "\n").trim();
  if (!text) {
    return fail("Der Text darf nicht leer sein. Mit „Original wiederherstellen“ kommt der ursprüngliche Text zurück.");
  }
  if (text.length > MAX_TEXT_LENGTH) {
    return fail(`Der Text ist zu lang (maximal ${MAX_TEXT_LENGTH} Zeichen).`);
  }

  const previous = await prisma.siteContent.findUnique({ where: { key } });
  await prisma.siteContent.upsert({
    where: { key },
    create: { key, kind: "text", value: text, updatedBy: session.email },
    update: { kind: "text", value: text, alt: null, credit: null, updatedBy: session.email },
  });
  if (previous?.kind === "image") await removePhotoFile(previous.value);

  refreshPublicPages();
  return NextResponse.json({ ok: true });
}

/** Foto einer Stelle ersetzen. multipart: key, photo, alt (optional) */
export async function POST(request: Request) {
  const session = await requireSession();
  if (!session) return fail("Nicht angemeldet.", 401);

  const dir = getSitePhotosDir();
  if (!dir) return fail("SITE_PHOTOS_DIR bzw. PRODUCT_PHOTOS_DIR fehlt in .env", 500);

  const form = await request.formData().catch(() => null);
  const key = typeof form?.get("key") === "string" ? (form.get("key") as string) : "";
  if (!CONTENT_KEY_PATTERN.test(key)) return fail("Ungültige Stelle.");

  const photo = form?.get("photo");
  if (!(photo instanceof File) || photo.size === 0) return fail("Kein Foto ausgewählt.");
  if (photo.size > MAX_UPLOAD_BYTES) return fail("Das Foto ist größer als 25 MB.");
  const originalExt = ALLOWED_IMAGE_TYPES[photo.type];
  if (!originalExt) return fail("Bitte ein Foto als JPG, PNG oder WebP hochladen.");

  const altRaw = form?.get("alt");
  const alt =
    typeof altRaw === "string" && altRaw.trim()
      ? altRaw.trim().slice(0, MAX_ALT_LENGTH)
      : null;

  const creditRaw = form?.get("credit");
  const credit =
    typeof creditRaw === "string"
      ? creditRaw.replace(/^\s*©\s*/, "").replace(/\s+/g, " ").trim().slice(0, MAX_CREDIT_LENGTH)
      : "";
  if (!credit) {
    return fail("Bitte das Copyright angeben (Fotograf:in bzw. Quelle), z. B. „Mathäus Gartner/TVB Wilder Kaiser“.");
  }

  // Automatisch auf Web-Größe (max. 1600 px, WebP) bringen.
  // Seitenfotos füllen oft große Flächen (z. B. das Hero-Foto, bis ~1300 px
  // breit und auf Retina-Displays doppelt so viel) – daher größer und mit
  // höherer Qualität als die Shop-Produktfotos.
  const original = Buffer.from(await photo.arrayBuffer());
  if (isTruncatedJpeg(original)) {
    return fail("Das Foto ist unvollständig angekommen (Verbindung unterbrochen oder Datei noch nicht fertig kopiert). Bitte noch einmal hochladen.");
  }
  const { buffer, ext } = await resizeForWeb(original, originalExt, {
    maxDimension: SITE_PHOTO_MAX_DIMENSION,
    quality: SITE_PHOTO_QUALITY,
  });
  if (ext !== ".webp") {
    return fail("Diese Datei ist kein gültiges Foto oder stark beschädigt. Bitte ein anderes Foto (JPG, PNG oder WebP) versuchen.");
  }

  await mkdir(dir, { recursive: true });
  const filename = `${randomUUID()}${ext}`;
  await writeFile(path.join(/* turbopackIgnore: true */ dir, filename), buffer);

  const previous = await prisma.siteContent.findUnique({ where: { key } });
  await prisma.siteContent.upsert({
    where: { key },
    create: { key, kind: "image", value: filename, alt, credit, updatedBy: session.email },
    update: { kind: "image", value: filename, alt, credit, updatedBy: session.email },
  });
  if (previous?.kind === "image") await removePhotoFile(previous.value);

  refreshPublicPages();
  return NextResponse.json({ ok: true });
}

/** Original wiederherstellen: ?key=… löscht die Bearbeitung der Stelle. */
export async function DELETE(request: Request) {
  const session = await requireSession();
  if (!session) return fail("Nicht angemeldet.", 401);

  const key = new URL(request.url).searchParams.get("key") ?? "";
  if (!CONTENT_KEY_PATTERN.test(key)) return fail("Ungültige Stelle.");

  const previous = await prisma.siteContent.findUnique({ where: { key } });
  if (previous) {
    await prisma.siteContent.delete({ where: { key } });
    if (previous.kind === "image") await removePhotoFile(previous.value);
  }

  refreshPublicPages();
  return NextResponse.json({ ok: true });
}
