import type { Config, Context } from "@netlify/functions";
import { getStore } from "@netlify/blobs";

// Class results for the MARCH simulator's instructor dashboard.
// POST: trainees' devices send scored runs (needs the class code, TUTOR_CODE).
// GET:  the instructor reads a class (needs INSTRUCTOR_KEY).
const ALLOWED = ["https://dralhantoobi-creator.github.io", "http://localhost:8766"];
const cors = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && ALLOWED.includes(origin) ? origin : ALLOWED[0],
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Instructor-Key",
  "Vary": "Origin",
});
const store = () => (globalThis as any).__testStore || getStore({ name: "march-results", consistency: "strong" });
const cohortOk = (c: unknown) => typeof c === "string" && /^[A-Za-z0-9 _-]{1,40}$/.test(c.trim());
const norm = (c: string) => c.trim().toUpperCase().replace(/\s+/g, "-");
const str = (v: unknown, n = 80) => (typeof v === "string" ? v.slice(0, n) : "");
const num = (v: unknown) => (typeof v === "number" && isFinite(v) ? Math.round(v * 1000) / 1000 : null);

function clean(e: any) {
  const ph: Record<string, number> = {};
  if (e && typeof e.ph === "object") for (const k of ["M", "A", "R", "C", "H", "P", "E", "CUF"]) { const v = num(e.ph[k]); if (v != null) ph[k] = v; }
  const res = Array.isArray(e?.res) ? e.res.slice(0, 12).map((x: any) => ({ k: str(x?.k, 30), score: num(x?.score), pass: !!x?.pass, dead: !!x?.dead, crit: Array.isArray(x?.crit) ? x.crit.slice(0, 8).map((c: any) => str(c, 40)) : [] })) : undefined;
  return {
    type: e?.type === "assess" ? "assess" : "run",
    id: str(String(e?.id ?? ""), 40), dev: str(e?.dev, 40), t: num(e?.t), who: str(e?.who, 60),
    k: str(e?.k, 30), name: str(e?.name, 120), score: num(e?.score), dead: !!e?.dead, cause: str(e?.cause, 30),
    tier: str(e?.tier, 10), lang: str(e?.lang, 4), input: str(e?.input, 10), sim: num(e?.sim), seed: num(e?.seed), assess: !!e?.assess,
    ph, errs: Array.isArray(e?.errs) ? e.errs.slice(0, 20).map((x: any) => str(x, 40)) : [], tqT: num(e?.tqT), txaT: num(e?.txaT),
    pass: e?.type === "assess" ? !!e?.pass : undefined, set: str(e?.set, 10) || undefined, res,
  };
}

export default async (req: Request, context: Context) => {
  const origin = req.headers.get("origin");
  const h = cors(origin);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (origin && !ALLOWED.includes(origin)) return Response.json({ error: "origin" }, { status: 403, headers: h });
  const s = store();

  if (req.method === "POST") {
    const code = Netlify.env.get("TUTOR_CODE");
    if (!code) return Response.json({ error: "not configured" }, { status: 503, headers: h });
    let body: any;
    try { body = await req.json(); } catch { return Response.json({ error: "bad json" }, { status: 400, headers: h }); }
    if (String(body?.code || "").trim().toUpperCase() !== code.trim().toUpperCase()) return Response.json({ error: "code" }, { status: 401, headers: h });
    if (!cohortOk(body?.cohort)) return Response.json({ error: "class" }, { status: 400, headers: h });
    const cohort = norm(body.cohort);
    const list = (Array.isArray(body?.entries) ? body.entries : []).slice(0, 50).map(clean).filter((e: any) => e.id && e.dev);
    for (const e of list) await s.setJSON(`${cohort}/${e.dev}-${e.type}-${e.id}`, { ...e, cohort });
    return Response.json({ ok: list.length }, { headers: h });
  }

  if (req.method === "GET") {
    const key = Netlify.env.get("INSTRUCTOR_KEY");
    if (!key) return Response.json({ error: "not configured" }, { status: 503, headers: h });
    if ((req.headers.get("x-instructor-key") || "") !== key) return Response.json({ error: "key" }, { status: 401, headers: h });
    const url = new URL(req.url);
    if (url.searchParams.get("cohorts")) {
      const { directories } = await s.list({ directories: true });
      return Response.json({ cohorts: directories || [] }, { headers: h });
    }
    const c = url.searchParams.get("cohort") || "";
    if (!cohortOk(c)) return Response.json({ error: "class" }, { status: 400, headers: h });
    const { blobs } = await s.list({ prefix: norm(c) + "/" });
    const keys = (blobs || []).map((b: any) => b.key).slice(-3000);
    const entries: any[] = [];
    for (let i = 0; i < keys.length; i += 25) {
      const part = await Promise.all(keys.slice(i, i + 25).map((k: string) => s.get(k, { type: "json" })));
      entries.push(...part.filter(Boolean));
    }
    return Response.json({ cohort: norm(c), entries }, { headers: h });
  }
  return Response.json({ error: "method" }, { status: 405, headers: h });
};

export const config: Config = {
  path: "/api/results",
  method: ["GET", "POST", "OPTIONS"],
  rateLimit: { action: "rate_limit", aggregateBy: ["ip", "domain"], windowSize: 60, windowLimit: 30 },
};
