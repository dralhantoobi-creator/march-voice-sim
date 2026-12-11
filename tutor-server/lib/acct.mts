import { getStore } from "@netlify/blobs";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

// Shared helpers for instructor accounts, classes, retention and the audit log.
//
// Storage keys in the "march-results" store:
//   acct/<instructorId>          { id, name, hash, created, revoked? }   (hash = sha256 of the personal token)
//   cls/<classId>                { id, name, owner, ids:'name'|'number', created, until, joinHash, join }
//   join/<JOINCODE>              { classId }
//   r/<classId>/<dev>-<type>-<id>  one result
//   dev/<classId>/<dev>          { delHash, consent, at }   (lets a trainee delete their own results)
//   audit/<yyyy-mm>/<time>-<rand>  { t, actor, action, classId?, n? }
//   <COHORT>/...                 legacy results from the shared class code (admin only)

export const ALLOWED = ["https://dralhantoobi-creator.github.io", "http://localhost:8766"];
export const CONSENT_VERSION = "c1";
export const RETAIN_DAYS = [90, 180, 365];
export const DAY = 86400e3;

export const cors = (origin: string | null, methods = "GET, POST, OPTIONS") => ({
  "Access-Control-Allow-Origin": origin && ALLOWED.includes(origin) ? origin : ALLOWED[0],
  "Access-Control-Allow-Methods": methods,
  "Access-Control-Allow-Headers": "Content-Type, X-Instructor-Key",
  "Cache-Control": "no-store",
  "Vary": "Origin",
});

export const store = () => (globalThis as any).__testStore || getStore({ name: "march-results", consistency: "strong" });
export const backups = () => (globalThis as any).__testBackupStore || getStore({ name: "march-backups", consistency: "strong" });
export const BACKUP_DAYS = 7;

// Reads a JSON body, refusing anything larger than `max` bytes (declared or actual).
export async function body(req: Request, max: number): Promise<any> {
  const n = Number(req.headers.get("content-length") || 0);
  if (n > max) throw Object.assign(new Error("too large"), { status: 413 });
  const t = await req.text();
  if (t.length > max) throw Object.assign(new Error("too large"), { status: 413 });
  try { return JSON.parse(t); } catch { throw Object.assign(new Error("bad json"), { status: 400 }); }
}

// An admin key shorter than 20 characters is flagged to the administrator on sign-in.
export const weakAdminKey = () => (Netlify.env.get("INSTRUCTOR_KEY") || "").length < 20;
export const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const same = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no I, O, 0, 1
export const code = (n: number) => { const b = randomBytes(n); let s = ""; for (let i = 0; i < n; i++) s += ALPHA[b[i] % ALPHA.length]; return s; };
export const joinCode = () => code(4) + "-" + code(4);
export const normJoin = (c: unknown) => (typeof c === "string" ? c.toUpperCase().replace(/[^A-Z0-9]/g, "") : "");
export const fmtJoin = (c: string) => c.slice(0, 4) + "-" + c.slice(4, 8);
export const token = () => randomBytes(24).toString("base64url");

export type Actor = { role: "admin" } | { role: "inst"; id: string; name: string };

// The X-Instructor-Key header holds either the admin key (the INSTRUCTOR_KEY secret on Netlify)
// or an instructor's personal token "mi_<id>_<secret>".
export async function auth(req: Request): Promise<Actor | null | "unset"> {
  const k = (req.headers.get("x-instructor-key") || "").trim();
  const admin = Netlify.env.get("INSTRUCTOR_KEY");
  if (!admin) return "unset";
  if (!k) return null;
  if (same(k, admin)) return { role: "admin" };
  const m = /^mi_([a-z0-9]{6,12})_([A-Za-z0-9_-]{20,64})$/.exec(k);
  if (!m) return null;
  const a = await store().get(`acct/${m[1]}`, { type: "json" });
  if (!a || a.revoked || !same(sha(k), a.hash)) return null;
  return { role: "inst", id: a.id, name: a.name };
}

export const actorName = (a: Actor) => (a.role === "admin" ? "admin" : `${a.name} (${a.id})`);
export const canSee = (a: Actor, c: any) => a.role === "admin" || c.owner === a.id;

export async function audit(a: Actor | string, action: string, extra: Record<string, unknown> = {}) {
  const t = Date.now(), d = new Date(t).toISOString();
  await store().setJSON(`audit/${d.slice(0, 7)}/${t}-${code(4)}`, { t, actor: typeof a === "string" ? a : actorName(a), action, ...extra });
}

export async function keysWith(prefix: string): Promise<string[]> {
  const { blobs } = await store().list({ prefix });
  return (blobs || []).map((b: any) => b.key);
}

export async function getAll(keys: string[]) {
  const s = store(), out: any[] = [];
  for (let i = 0; i < keys.length; i += 25) out.push(...(await Promise.all(keys.slice(i, i + 25).map((k) => s.get(k, { type: "json" })))).filter(Boolean));
  return out;
}

export async function delAll(keys: string[]) {
  const s = store();
  for (let i = 0; i < keys.length; i += 25) await Promise.all(keys.slice(i, i + 25).map((k) => s.delete(k)));
  return keys.length;
}

// Removes a class with all of its results, device records and join code.
export async function purgeClass(c: any) {
  const n = await delAll(await keysWith(`r/${c.id}/`));
  await delAll(await keysWith(`dev/${c.id}/`));
  if (c.join) await store().delete(`join/${normJoin(c.join)}`);
  await store().delete(`cls/${c.id}`);
  return n;
}

export const expired = (c: any) => c && c.until && Date.now() > c.until;

// Looks up a class by its join code; an expired class is purged on the spot.
export async function classByJoin(j: string) {
  const n = normJoin(j);
  if (n.length !== 8) return null;
  const p = await store().get(`join/${n}`, { type: "json" });
  if (!p) return null;
  const c = await store().get(`cls/${p.classId}`, { type: "json" });
  if (!c) return null;
  if (expired(c)) { const k = await purgeClass(c); await audit("system", "class expired and deleted", { classId: c.id, n: k }); return null; }
  return c;
}

export async function classById(id: unknown) {
  if (typeof id !== "string" || !/^[a-z0-9]{6,12}$/.test(id)) return null;
  const c = await store().get(`cls/${id}`, { type: "json" });
  if (!c) return null;
  if (expired(c)) { const k = await purgeClass(c); await audit("system", "class expired and deleted", { classId: c.id, n: k }); return null; }
  return c;
}

export async function allClasses() {
  const list = await getAll(await keysWith("cls/"));
  const live: any[] = [];
  for (const c of list) {
    if (expired(c)) { const k = await purgeClass(c); await audit("system", "class expired and deleted", { classId: c.id, n: k }); }
    else live.push(c);
  }
  return live;
}

export const pubClass = (c: any, n?: number) => ({ id: c.id, name: c.name, owner: c.owner, ownerName: c.ownerName, ids: c.ids, created: c.created, until: c.until, join: c.join, n });

// ---------- backups ----------
// A daily snapshot of the whole store, kept BACKUP_DAYS days. Short on purpose: deleted results must not
// live on in backups for long (see PRIVACY.md).
export async function snapshot(now = Date.now()) {
  const keys = await keysWith(""), data: Record<string, unknown> = {};
  const s = store();
  for (let i = 0; i < keys.length; i += 25) {
    const part = await Promise.all(keys.slice(i, i + 25).map((k) => s.get(k, { type: "json" })));
    part.forEach((v: any, j: number) => { if (v != null) data[keys[i + j]] = v; });
  }
  const key = "snap/" + new Date(now).toISOString().slice(0, 10);
  const classes = keys.filter((k) => k.startsWith("cls/")).length, results = keys.filter((k) => k.startsWith("r/")).length;
  await backups().setJSON(key, { at: now, classes, results, data });
  const { blobs } = await backups().list({ prefix: "snap/" });
  const cut = new Date(now - BACKUP_DAYS * DAY).toISOString().slice(0, 10);
  for (const b of blobs || []) if (b.key.slice(5) < cut) await backups().delete(b.key);
  return { key, classes, results };
}
