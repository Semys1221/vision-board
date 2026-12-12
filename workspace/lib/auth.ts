import { NextRequest } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
const cookieName = "hercule_session";
function sessionToken(secret: string) {
  return createHmac("sha256", secret).update("hercule-workspace-session-v1").digest("hex");
}
function safeEqual(a: string, b: string) {
  const aa = Buffer.from(a), bb = Buffer.from(b);
  return aa.length === bb.length && timingSafeEqual(aa, bb);
}
export function isAuthenticated(req: NextRequest) {
  const secret = process.env.WORKSPACE_PASSWORD;
  if (!secret) return false;
  const token = req.cookies.get(cookieName)?.value ?? "";
  return safeEqual(token, sessionToken(secret));
}