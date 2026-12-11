import type { Config, Context } from "@netlify/functions";
import { SYSTEM, contextLine } from "../../lib/prompt.mts";
import { body as readBody, classByJoin } from "../../lib/acct.mts";

// The browser app is on GitHub Pages, so this endpoint must answer cross-origin requests from it.
const ALLOWED = ["https://dralhantoobi-creator.github.io", "http://localhost:8766"];



const cors = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && ALLOWED.includes(origin) ? origin : ALLOWED[0],
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Vary": "Origin",
});

export default async (req: Request, context: Context) => {
  const origin = req.headers.get("origin");
  const h = cors(origin);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST") return Response.json({ error: "method" }, { status: 405, headers: h });
  if (origin && !ALLOWED.includes(origin)) return Response.json({ error: "origin" }, { status: 403, headers: h });

  let body: any;
  try { body = await readBody(req, 64 * 1024); } catch (e: any) { return Response.json({ error: e.message }, { status: e.status || 400, headers: h }); }

  // Access: the shared tutor code (TUTOR_CODE), or the code of an open class the trainee has joined.
  // With neither configured or matching, the tutor refuses, so it can never run open to the internet.
  const code = Netlify.env.get("TUTOR_CODE");
  const codeOk = !!code && String(body?.code || "").trim().toUpperCase() === code.trim().toUpperCase();
  const joinOk = !codeOk && body?.join ? !!(await classByJoin(body.join).catch(() => null)) : false;
  if (!codeOk && !joinOk) return Response.json({ error: "code" }, { status: 401, headers: h });

  const key = Netlify.env.get("ANTHROPIC_API_KEY");
  if (!key) return Response.json({ error: "not configured" }, { status: 503, headers: h });

  const msgs = (Array.isArray(body?.messages) ? body.messages : [])
    .filter((m: any) => (m?.role === "user" || m?.role === "assistant") && typeof m?.content === "string")
    .slice(-12)
    .map((m: any) => ({ role: m.role, content: m.content.slice(0, 1500) }));
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== "user")
    return Response.json({ error: "no question" }, { status: 400, headers: h });

  const tier = ["asm", "cls", "medic", "cp"].includes(body?.tier) ? body.tier : "medic";

  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: Netlify.env.get("TUTOR_MODEL") || "claude-sonnet-5-5",
      max_tokens: 900,
      system: [
        { type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } },
        { type: "text", text: contextLine(body?.lang, tier) },
      ],
      messages: msgs,
    }),
  });
  if (!r.ok) {
    console.log("anthropic error", r.status, (await r.text()).slice(0, 300));
    return Response.json({ error: "upstream" }, { status: r.status === 429 ? 429 : 502, headers: h });
  }
  const j: any = await r.json();
  const text = (j.content || []).filter((c: any) => c.type === "text").map((c: any) => c.text).join("\n").trim();
  return Response.json({ text }, { headers: h });
};

export const config: Config = {
  path: "/api/tutor",
  method: ["POST", "OPTIONS"],
  rateLimit: { action: "rate_limit", aggregateBy: ["ip", "domain"], windowSize: 60, windowLimit: 8 },
};
