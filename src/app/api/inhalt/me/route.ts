import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * Sagt dem Editor im Browser, ob ein:e Betreiber:in eingeloggt ist, und welche
 * Stellen bereits bearbeitet wurden (für "Original wiederherstellen").
 * Bewusst außerhalb von /api/admin, damit nicht eingeloggte Aufrufe eine
 * einfache JSON-Antwort statt einer Weiterleitung auf die Login-Seite bekommen.
 */
export async function GET() {
  const session = await getAdminSession();
  if (!session.adminUserId) {
    return NextResponse.json({ admin: false }, { headers: { "Cache-Control": "no-store" } });
  }
  const rows = await prisma.siteContent.findMany({ select: { key: true, credit: true } });
  const credits = [...new Set(rows.map((r) => r.credit).filter((c): c is string => !!c))];
  return NextResponse.json(
    { admin: true, name: session.name, customized: rows.map((r) => r.key), credits },
    { headers: { "Cache-Control": "no-store" } },
  );
}
