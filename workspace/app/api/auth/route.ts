import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";

export const runtime = "nodejs";
const cookieName = "hercule_session";
function sessionToken(secret: string) {
  return createHmac("sha256", secret).update("hercule-workspace-session-v1").digest("hex");
}
function safeEqual(a: string, b: string) {
  const aa = Buffer.from(a), bb = Buffer.from(b);
  return aa.length === bb.length && timingSafeEqual(aa, bb);
}
export async function POST(req: NextRequest) {
  const secret = process.env.WORKSPACE_PASSWORD;
  if (!secret) return NextResponse.json({ error: "WORKSPACE_PASSWORD n'est pas configuré." }, { status: 503 });
  const body = await req.json().catch(() => ({}));
  if (typeof body.password !== "string" || !safeEqual(body.password, secret)) {
    return NextResponse.json({ error: "Mot de passe incorrect." }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(cookieName, sessionToken(secret), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict",
    path: "/", maxAge: 60 * 60 * 24 * 14
  });
  return response;
}
export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(cookieName, "", { httpOnly: true, path: "/", maxAge: 0 });
  return response;
}
export function isAuthenticated(req: NextRequest) {
  const secret = process.env.WORKSPACE_PASSWORD;
  if (!secret) return false;
  const token = req.cookies.get(cookieName)?.value ?? "";
  return safeEqual(token, sessionToken(secret));
}