import sharp from "sharp";

/** Maximale Kantenlänge (Breite/Höhe) für hochgeladene Produktfotos. */
const MAX_DIMENSION = 1600;
const WEBP_QUALITY = 82;

/**
 * Verkleinert ein hochgeladenes Produktfoto auf eine web-taugliche Größe und
 * konvertiert es nach WebP (EXIF-Rotation wird dabei eingebrannt). Schlägt
 * die Konvertierung fehl (z. B. bei einem HEIC-Format, das die
 * sharp/libvips-Installation nicht lesen kann), wird die Originaldatei
 * unverändert zurückgegeben – lieber ein unoptimiertes Foto als ein
 * fehlgeschlagener Upload.
 */
export async function resizeForWeb(
  buffer: Buffer,
  originalExt: string,
  options: { maxDimension?: number; quality?: number } = {},
): Promise<{ buffer: Buffer; ext: string }> {
  const maxDimension = options.maxDimension ?? MAX_DIMENSION;
  try {
    // failOn "none": leicht beschädigte Fotos (z. B. einzelne fehlerhafte Bytes)
    // trotzdem verarbeiten, statt sie abzulehnen.
    const webp = await sharp(buffer, { failOn: "none" })
      .rotate()
      .resize({
        width: maxDimension,
        height: maxDimension,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: options.quality ?? WEBP_QUALITY })
      .toBuffer();
    return { buffer: webp, ext: ".webp" };
  } catch {
    return { buffer, ext: originalExt };
  }
}

/**
 * Erkennt ein unvollständig übertragenes JPEG (Verbindung abgebrochen,
 * Upload noch nicht fertig): Ein vollständiges JPEG endet mit der Marke
 * FF D9 (danach höchstens Füll-Nullbytes). Andere Formate: kein Befund.
 */
export function isTruncatedJpeg(buffer: Buffer): boolean {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) return false;
  let end = buffer.length;
  while (end > 2 && buffer[end - 1] === 0x00) end--;
  return !(buffer[end - 2] === 0xff && buffer[end - 1] === 0xd9);
}
