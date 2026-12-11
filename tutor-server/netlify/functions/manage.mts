import type { Config, Context } from "@netlify/functions";
import { ALLOWED, DAY, RETAIN_DAYS, allClasses, audit, auth, backups, body as readBody, canSee, classById, code, cors, delAll, expired, getAll, joinCode, keysWith, normJoin, pubClass, purgeClass, sha, snapshot, store, token, weakAdminKey } from "../../lib/acct.mts";

// Instructor accounts and classes. Every call needs X-Instructor-Key (personal token or the admin key).
// POST {op, ...}
//   me                                  who am I, role
//   classes                             my classes (admin: all) with result counts
//   createClass {name, ids, days}       ids: 'name' | 'number'; days: 90 | 180 | 365  → class with join code
//   newCode {id}                        replace the join code (old code stops working)
//   extend {id, days}                   set deletion date to `days` from today
//   deleteTrainee {id, who}             delete every result under that name or number in the class
//   deleteClass {id}                    delete the class and all its results now
// Admin only
//   addInstructor {name}                → personal token, shown once
//   instructors                         list (no tokens)
//   revoke {iid}                        the token stops working; their classes stay, readable by the admin
//   transfer {id, iid}                  give a class to another instructor
//   audit {month?}                      audit log for a month (yyyy-mm), newest first
//   legacy                              classes created with the old shared class code
//   deleteLegacy {cohort}               delete one of them

const nameOk = (n: unknown) => typeof n === "string" && n.trim().length >= 1 && n.trim().length <= 60 && !/[<>]/.test(n);
const iid = () => code(8).toLowerCase();

export default async (req: Request, context: Context) => {
  const origin = req.headers.get("origin");
  const h = cors(origin, "POST, OPTIONS");
  const J = (b: unknown, status = 200) => Response.json(b, { status, headers: h });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST") return J({ error: "method" }, 405);
  if (origin && !ALLOWED.includes(origin)) return J({ error: "origin" }, 403);
  const a = await auth(req);
  if (a === "unset") return J({ error: "not configured" }, 503);
  if (!a) return J({ error: "key" }, 401);
  let b: any;
  try { b = await readBody(req, 16 * 1024); } catch (e: any) { return J({ error: e.message }, e.status || 400); }
  const s = store(), op = String(b?.op || "");
  const admin = a.role === "admin";
  const mine = async () => { const c = await classById(b?.id); if (!c) return null; return canSee(a, c) ? c : "no"; };

  if (op === "me") return J({ role: a.role, name: admin ? "Administrator" : a.name, id: admin ? null : a.id, weakKey: admin ? weakAdminKey() : undefined });

  if (op === "classes") {
    const list = (await allClasses()).filter((c) => canSee(a, c)).sort((x, y) => y.created - x.created);
    const out = [];
    for (const c of list) out.push(pubClass(c, (await keysWith(`r/${c.id}/`)).length));
    return J({ classes: out });
  }

  if (op === "createClass") {
    if (!nameOk(b?.name)) return J({ error: "name" }, 400);
    const days = RETAIN_DAYS.includes(Number(b?.days)) ? Number(b.days) : 180;
    let j = "";
    for (let i = 0; i < 5 && !j; i++) { const t = joinCode(); if (!(await s.get(`join/${normJoin(t)}`, { type: "json" }))) j = t; }
    if (!j) return J({ error: "busy" }, 503);
    const c = { id: iid(), name: b.name.trim(), owner: admin ? "admin" : a.id, ownerName: admin ? "Administrator" : a.name, ids: b?.ids === "number" ? "number" : "name", created: Date.now(), until: Date.now() + days * DAY, join: j };
    await s.setJSON(`cls/${c.id}`, c);
    await s.setJSON(`join/${normJoin(j)}`, { classId: c.id });
    await audit(a, "created class", { classId: c.id, name: c.name, days });
    return J({ class: pubClass(c, 0) });
  }

  if (op === "newCode" || op === "extend" || op === "deleteTrainee" || op === "deleteClass") {
    const c = await mine();
    if (!c) return J({ error: "class" }, 404);
    if (c === "no") return J({ error: "not your class" }, 403);
    if (op === "newCode") {
      let j = "";
      for (let i = 0; i < 5 && !j; i++) { const t = joinCode(); if (!(await s.get(`join/${normJoin(t)}`, { type: "json" }))) j = t; }
      if (!j) return J({ error: "busy" }, 503);
      await s.delete(`join/${normJoin(c.join)}`);
      c.join = j;
      await s.setJSON(`join/${normJoin(j)}`, { classId: c.id });
      await s.setJSON(`cls/${c.id}`, c);
      await audit(a, "replaced join code", { classId: c.id });
      return J({ class: pubClass(c) });
    }
    if (op === "extend") {
      const days = Number(b?.days);
      if (!RETAIN_DAYS.includes(days)) return J({ error: "days" }, 400);
      c.until = Date.now() + days * DAY;
      await s.setJSON(`cls/${c.id}`, c);
      await audit(a, "changed deletion date", { classId: c.id, days });
      return J({ class: pubClass(c) });
    }
    if (op === "deleteTrainee") {
      const w = typeof b?.who === "string" ? b.who : "";
      const keys = await keysWith(`r/${c.id}/`), del: string[] = [];
      for (let i = 0; i < keys.length; i += 25) {
        const part = await Promise.all(keys.slice(i, i + 25).map((k) => s.get(k, { type: "json" })));
        part.forEach((e: any, j: number) => { if (e && (e.who || "") === w) del.push(keys[i + j]); });
      }
      const n = await delAll(del);
      await audit(a, "deleted a trainee's results", { classId: c.id, n });
      return J({ deleted: n });
    }
    const n = await purgeClass(c);
    await audit(a, "deleted class", { classId: c.id, name: c.name, n });
    return J({ deleted: n });
  }

  if (!admin) return J({ error: "admin only" }, 403);

  if (op === "addInstructor") {
    if (!nameOk(b?.name)) return J({ error: "name" }, 400);
    const id = iid(), tok = `mi_${id}_${token()}`;
    await s.setJSON(`acct/${id}`, { id, name: b.name.trim(), hash: sha(tok), created: Date.now() });
    await audit(a, "added instructor", { iid: id, name: b.name.trim() });
    return J({ id, name: b.name.trim(), token: tok });
  }
  if (op === "instructors") {
    const list = await getAll(await keysWith("acct/"));
    const cls = await allClasses();
    return J({ instructors: list.map((x) => ({ id: x.id, name: x.name, created: x.created, revoked: x.revoked || null, classes: cls.filter((c) => c.owner === x.id).length })).sort((x, y) => x.created - y.created) });
  }
  if (op === "revoke") {
    const x = typeof b?.iid === "string" && /^[a-z0-9]{6,12}$/.test(b.iid) ? await s.get(`acct/${b.iid}`, { type: "json" }) : null;
    if (!x) return J({ error: "instructor" }, 404);
    x.revoked = Date.now();
    await s.setJSON(`acct/${x.id}`, x);
    await audit(a, "revoked instructor", { iid: x.id, name: x.name });
    return J({ ok: true });
  }
  if (op === "transfer") {
    const c = await classById(b?.id);
    const x = typeof b?.iid === "string" && /^[a-z0-9]{6,12}$/.test(b.iid) ? await s.get(`acct/${b.iid}`, { type: "json" }) : null;
    if (!c || !x || x.revoked) return J({ error: "not found" }, 404);
    c.owner = x.id; c.ownerName = x.name;
    await s.setJSON(`cls/${c.id}`, c);
    await audit(a, "transferred class", { classId: c.id, to: x.id });
    return J({ class: pubClass(c) });
  }
  if (op === "audit") {
    const m = typeof b?.month === "string" && /^\d{4}-\d{2}$/.test(b.month) ? b.month : new Date().toISOString().slice(0, 7);
    const rows = (await getAll((await keysWith(`audit/${m}/`)).slice(-500))).sort((x, y) => y.t - x.t);
    return J({ month: m, rows });
  }
  if (op === "backupNow") {
    const r = await snapshot();
    await audit(a, "made a backup", { n: r.results });
    return J(r);
  }
  if (op === "backups") {
    const { blobs } = await backups().list({ prefix: "snap/" });
    const out = [], live = new Set((await keysWith("cls/")).map((k) => k.slice(4)));
    for (const x of (blobs || []).sort((p: any, q: any) => (p.key < q.key ? 1 : -1))) {
      const v = await backups().get(x.key, { type: "json" });
      if (!v) continue;
      const gone = Object.entries(v.data || {}).filter(([k, c]: any) => k.startsWith("cls/") && !live.has(c.id) && !expired(c)).map(([, c]: any) => ({ id: c.id, name: c.name, ownerName: c.ownerName, n: Object.keys(v.data).filter((k) => k.startsWith(`r/${c.id}/`)).length }));
      out.push({ key: x.key, at: v.at, classes: v.classes, results: v.results, restorable: gone });
    }
    return J({ backups: out });
  }
  if (op === "download") {
    const k = typeof b?.key === "string" && /^snap\/\d{4}-\d{2}-\d{2}$/.test(b.key) ? b.key : null;
    const v = k ? await backups().get(k, { type: "json" }) : null;
    if (!v) return J({ error: "backup" }, 404);
    await audit(a, "downloaded a backup", { key: k });
    return J(v);
  }
  if (op === "restoreClass") {
    const k = typeof b?.key === "string" && /^snap\/\d{4}-\d{2}-\d{2}$/.test(b.key) ? b.key : null;
    const v = k ? await backups().get(k, { type: "json" }) : null;
    const c = v && v.data && v.data[`cls/${b?.id}`];
    if (!c) return J({ error: "backup" }, 404);
    if (await store().get(`cls/${c.id}`, { type: "json" })) return J({ error: "class exists" }, 409);
    if (expired(c)) return J({ error: "expired" }, 410);
    let j = c.join;
    if (await store().get(`join/${normJoin(j)}`, { type: "json" })) j = joinCode();
    const cls = { ...c, join: j };
    await store().setJSON(`cls/${c.id}`, cls);
    await store().setJSON(`join/${normJoin(j)}`, { classId: c.id });
    let n = 0;
    for (const [key, val] of Object.entries(v.data)) if (key.startsWith(`r/${c.id}/`) || key.startsWith(`dev/${c.id}/`)) { await store().setJSON(key, val); if (key.startsWith("r/")) n++; }
    await audit(a, "restored class from backup", { classId: c.id, name: c.name, n, key: k });
    return J({ class: pubClass(cls, n) });
  }
  if (op === "legacy") {
    const { directories } = await s.list({ directories: true });
    return J({ cohorts: (directories || []).filter((d: string) => !["acct", "cls", "join", "r", "dev", "audit"].includes(d)) });
  }
  if (op === "deleteLegacy") {
    const c = typeof b?.cohort === "string" && /^[A-Z0-9_-]{1,40}$/.test(b.cohort) ? b.cohort : "";
    if (!c || ["acct", "cls", "join", "r", "dev", "audit"].includes(c)) return J({ error: "class" }, 400);
    const n = await delAll(await keysWith(c + "/"));
    await audit(a, "deleted legacy class", { cohort: c, n });
    return J({ deleted: n });
  }
  return J({ error: "op" }, 400);
};

export const config: Config = {
  path: "/api/manage",
  method: ["POST", "OPTIONS"],
  rateLimit: { action: "rate_limit", aggregateBy: ["ip", "domain"], windowSize: 60, windowLimit: 30 },
};
