import type { Config, Context } from "@netlify/functions";
import { ALLOWED, CONSENT_VERSION, audit, auth, body as readBody, canSee, classById, classByJoin, cors, delAll, getAll, keysWith, sha, store } from "../../lib/acct.mts";

const MAX_BODY = 256 * 1024, MAX_PER_CLASS = 5000;

// Class results for the MARCH simulator's instructor dashboard.
//
// Trainees
//   GET  ?join=CODE                          class name, ID style and deletion date, shown before consent
//   POST {join, consent:'c1', del, entries}  send scored runs (del = the device's own deletion secret)
//   POST {op:'forget', join, dev, del}       delete everything this device sent to the class
// Instructors (X-Instructor-Key: personal token, or the admin key)
//   GET  ?class=ID                           results of a class the instructor owns (admin: any class)
// Legacy, from the single shared class code (TUTOR_CODE) used before accounts:
//   POST {code, cohort, entries}             still accepted so phones with queued results can send them
//   GET  ?cohort=NAME                        admin only

const cohortOk = (c: unknown) => typeof c === "string" && /^[A-Za-z0-9 _-]{1,40}$/.test(c.trim());
const norm = (c: string) => c.trim().toUpperCase().replace(/\s+/g, "-");
const str = (v: unknown, n = 80) => (typeof v === "string" ? v.slice(0, n) : "");
const num = (v: unknown) => (typeof v === "number" && isFinite(v) ? Math.round(v * 1000) / 1000 : null);
const devOk = (d: unknown) => typeof d === "string" && /^[a-z0-9]{4,40}$/.test(d);
const delOk = (d: unknown) => typeof d === "string" && /^[A-Za-z0-9_-]{16,64}$/.test(d);
// In a class that uses trainee numbers, anything that is not a short number-like code is dropped.
const whoFor = (c: any, w: unknown) => { const s = str(w, 60).trim(); return c && c.ids === "number" ? (/^[A-Za-z0-9-]{1,20}$/.test(s) ? s.toUpperCase() : "") : s; };

function clean(e: any) {
  const ph: Record<string, number> = {};
  if (e && typeof e.ph === "object") for (const k of ["M", "A", "R", "C", "H", "P", "E", "CUF"]) { const v = num(e.ph[k]); if (v != null) ph[k] = v; }
  const res = Array.isArray(e?.res) ? e.res.slice(0, 12).map((x: any) => ({ k: str(x?.k, 30), score: num(x?.score), pass: !!x?.pass, dead: !!x?.dead, crit: Array.isArray(x?.crit) ? x.crit.slice(0, 8).map((c: any) => str(c, 40)) : [] })) : undefined;
  return {
    type: e?.type === "assess" ? "assess" : "run",
    id: str(String(e?.id ?? ""), 40).replace(/[^A-Za-z0-9_-]/g, ""), dev: str(e?.dev, 40), t: num(e?.t), who: str(e?.who, 60),
    k: str(e?.k, 30), name: str(e?.name, 120), score: num(e?.score), dead: !!e?.dead, cause: str(e?.cause, 30),
    tier: str(e?.tier, 10), lang: str(e?.lang, 4), input: str(e?.input, 10), sim: num(e?.sim), seed: num(e?.seed), assess: !!e?.assess,
    guide: str(e?.guide, 8), nudges: num(e?.nudges),
    app: str(e?.app, 12), cv: str(e?.cv, 12),
    ph, errs: Array.isArray(e?.errs) ? e.errs.slice(0, 20).map((x: any) => str(x, 40)) : [], tqT: num(e?.tqT), txaT: num(e?.txaT),
    pass: e?.type === "assess" ? !!e?.pass : undefined, set: str(e?.set, 10) || undefined, res,
  };
}

export default async (req: Request, context: Context) => {
  const origin = req.headers.get("origin");
  const h = cors(origin);
  const J = (b: unknown, status = 200) => Response.json(b, { status, headers: h });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (origin && !ALLOWED.includes(origin)) return J({ error: "origin" }, 403);
  const s = store();

  if (req.method === "POST") {
    let body: any;
    try { body = await readBody(req, MAX_BODY); } catch (e: any) { return J({ error: e.message }, e.status || 400); }

    // ---- class join code (accounts) ----
    if (body?.join != null) {
      const c = await classByJoin(body.join);
      if (!c) return J({ error: "class" }, 404);
      const dev = body?.dev ?? body?.entries?.[0]?.dev;
      if (body?.op === "forget") {
        if (!devOk(dev) || !delOk(body?.del)) return J({ error: "bad" }, 400);
        const rec = await s.get(`dev/${c.id}/${dev}`, { type: "json" });
        if (!rec || rec.delHash !== sha(body.del)) return J({ error: "not yours" }, 403);
        const n = await delAll(await keysWith(`r/${c.id}/${dev}-`));
        await s.delete(`dev/${c.id}/${dev}`);
        await audit("trainee device", "trainee deleted own results", { classId: c.id, n });
        return J({ deleted: n });
      }
      if (body?.consent !== CONSENT_VERSION) return J({ error: "consent" }, 400);
      if (!delOk(body?.del)) return J({ error: "bad" }, 400);
      const list = (Array.isArray(body?.entries) ? body.entries : []).slice(0, 50).map(clean).filter((e: any) => e.id && devOk(e.dev));
      if ((await keysWith(`r/${c.id}/`)).length + list.length > MAX_PER_CLASS) return J({ error: "class full" }, 413);
      for (const d of new Set(list.map((e: any) => e.dev))) {
        const rec = await s.get(`dev/${c.id}/${d}`, { type: "json" });
        if (!rec) await s.setJSON(`dev/${c.id}/${d}`, { delHash: sha(body.del), consent: CONSENT_VERSION, at: Date.now() });
        else if (rec.delHash !== sha(body.del)) return J({ error: "not yours" }, 403);
      }
      for (const e of list) await s.setJSON(`r/${c.id}/${e.dev}-${e.type}-${e.id}`, { ...e, who: whoFor(c, e.who), cls: c.id });
      return J({ ok: list.length, until: c.until });
    }

    // ---- legacy shared class code ----
    const code = Netlify.env.get("TUTOR_CODE");
    if (!code) return J({ error: "not configured" }, 503);
    if (String(body?.code || "").trim().toUpperCase() !== code.trim().toUpperCase()) return J({ error: "code" }, 401);
    if (!cohortOk(body?.cohort)) return J({ error: "class" }, 400);
    const cohort = norm(body.cohort);
    const list = (Array.isArray(body?.entries) ? body.entries : []).slice(0, 50).map(clean).filter((e: any) => e.id && devOk(e.dev));
    for (const e of list) await s.setJSON(`${cohort}/${e.dev}-${e.type}-${e.id}`, { ...e, cohort });
    return J({ ok: list.length, legacy: true });
  }

  if (req.method === "GET") {
    const url = new URL(req.url);
    const join = url.searchParams.get("join");
    if (join != null) {
      const c = await classByJoin(join);
      if (!c) return J({ error: "class" }, 404);
      return J({ name: c.name, ids: c.ids, until: c.until, teacher: c.ownerName || "", consent: CONSENT_VERSION });
    }
    const a = await auth(req);
    if (a === "unset") return J({ error: "not configured" }, 503);
    if (!a) return J({ error: "key" }, 401);
    const id = url.searchParams.get("class");
    if (id != null) {
      const c = await classById(id);
      if (!c) return J({ error: "class" }, 404);
      if (!canSee(a, c)) return J({ error: "not your class" }, 403);
      const entries = await getAll((await keysWith(`r/${c.id}/`)).slice(-3000));
      await audit(a, "viewed class results", { classId: c.id, n: entries.length });
      return J({ class: { id: c.id, name: c.name, until: c.until, ids: c.ids }, entries });
    }
    const coh = url.searchParams.get("cohort");
    if (coh != null) {
      if (a.role !== "admin") return J({ error: "admin only" }, 403);
      if (!cohortOk(coh)) return J({ error: "class" }, 400);
      const entries = await getAll((await keysWith(norm(coh) + "/")).slice(-3000));
      await audit(a, "viewed legacy class", { cohort: norm(coh), n: entries.length });
      return J({ cohort: norm(coh), entries });
    }
    return J({ error: "class" }, 400);
  }
  return J({ error: "method" }, 405);
};

export const config: Config = {
  path: "/api/results",
  method: ["GET", "POST", "OPTIONS"],
  rateLimit: { action: "rate_limit", aggregateBy: ["ip", "domain"], windowSize: 60, windowLimit: 30 },
};
