import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { isAuthenticated } from "../../../lib/auth";

export const runtime = "nodejs";
type Kind = "client" | "task" | "project" | "habit" | "journal";
const allowed: Kind[] = ["client", "task", "project", "habit", "journal"];
function db() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL n'est pas configuré.");
  return neon(url);
}
async function ensureSchema(sql: ReturnType<typeof neon>) {
  await sql`CREATE TABLE IF NOT EXISTS workspace_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kind TEXT NOT NULL CHECK (kind IN ('client','task','project','habit','journal')),
    title TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'À faire',
    priority TEXT NOT NULL DEFAULT 'Moyenne',
    due_date DATE,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  await sql`CREATE INDEX IF NOT EXISTS workspace_records_kind_idx ON workspace_records(kind)`;
}
export async function GET(req: NextRequest) {
  if (!isAuthenticated(req)) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  try {
    const sql = db(); await ensureSchema(sql);
    const rows = await sql`SELECT id, kind, title, status, priority, due_date, payload, created_at, updated_at FROM workspace_records ORDER BY created_at DESC`;
    return NextResponse.json({ records: rows });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Erreur base de données." }, { status: 503 });
  }
}
export async function POST(req: NextRequest) {
  if (!isAuthenticated(req)) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  try {
    const body = await req.json();
    const sql = db(); await ensureSchema(sql);
    if (body.action === "delete" && typeof body.id === "string") {
      await sql`DELETE FROM workspace_records WHERE id = ${body.id}::uuid`;
      return NextResponse.json({ ok: true });
    }
    const r = body.record ?? {};
    if (body.action === "update" && typeof r.id === "string") {
      if (!allowed.includes(r.kind)) return NextResponse.json({ error: "Type invalide." }, { status: 400 });
      await sql`UPDATE workspace_records SET kind=${r.kind}, title=${String(r.title ?? "").slice(0,180)}, status=${String(r.status ?? "À faire").slice(0,60)}, priority=${String(r.priority ?? "Moyenne").slice(0,40)}, due_date=${r.due_date || null}, payload=${JSON.stringify(r.payload ?? {})}::jsonb, updated_at=NOW() WHERE id=${r.id}::uuid`;
      return NextResponse.json({ ok: true });
    }
    if (body.action === "create") {
      if (!allowed.includes(r.kind) || !String(r.title ?? "").trim()) return NextResponse.json({ error: "Titre et type requis." }, { status: 400 });
      const rows = await sql`INSERT INTO workspace_records (kind,title,status,priority,due_date,payload) VALUES (${r.kind},${String(r.title).slice(0,180)},${String(r.status ?? "À faire").slice(0,60)},${String(r.priority ?? "Moyenne").slice(0,40)},${r.due_date || null},${JSON.stringify(r.payload ?? {})}::jsonb) RETURNING id`;
      return NextResponse.json({ ok: true, id: rows[0].id });
    }
    return NextResponse.json({ error: "Action invalide." }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Erreur base de données." }, { status: 503 });
  }
}