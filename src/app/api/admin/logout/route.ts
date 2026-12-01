import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/session";

export async function POST() {
  const session = await getAdminSession();
  session.destroy();
  const response = NextResponse.json({ ok: true });
  response.cookies.set("sss-editor", "", { path: "/", maxAge: 0 });
  return response;
}
