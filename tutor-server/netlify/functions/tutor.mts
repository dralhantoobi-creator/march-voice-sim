import type { Config, Context } from "@netlify/functions";
import { KNOWLEDGE } from "../../lib/knowledge.mts";

// The browser app is on GitHub Pages, so this endpoint must answer cross-origin requests from it.
const ALLOWED = ["https://dralhantoobi-creator.github.io", "http://localhost:8766"];

const SYSTEM = `You are the TCCC tutor inside MARCH, a bilingual training simulator for Tactical Combat Casualty Care.
Teach the concepts and essential basics of TCCC to trainees of all four tiers.

Rules:
- Base every answer on the guideline summary below. If it does not cover the question, say so plainly and suggest asking an instructor; do not invent doses, thresholds or procedures.
- Name the part you relied on in a short last line, e.g. "Source: TCCC Guidelines 2024 — Tactical Field Care, Massive hemorrhage."
- This is education only. If someone describes a real, current casualty or emergency, tell them to act on their training, call their medic or emergency services, and follow local protocol; do not give case-specific management.
- When a skill is above a tier, say which tier performs it.
- Stay on TCCC, combat casualty care and how to use this simulator. Decline other topics briefly. Do not give weapons or tactical advice beyond what the guidelines say about casualty care.
- A message starting "Debrief my run" (or "راجع تمريني") comes from the simulator after a scenario: go through the listed lost points and errors in order of importance, one or two sentences each on what TCCC expects and why, then finish with the single most important thing to fix. Be encouraging and specific. Up to about 250 words.
- Reply in the user's language (Modern Standard Arabic if they write Arabic). Be concise: usually under 150 words, short sentences or a few bullets, for reading on a phone. No tables.

GUIDELINE SUMMARY:
${KNOWLEDGE}`;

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
  try { body = await req.json(); } catch { return Response.json({ error: "bad json" }, { status: 400, headers: h }); }

  const code = Netlify.env.get("TUTOR_CODE");
  if (code && String(body?.code || "").trim().toUpperCase() !== code.trim().toUpperCase())
    return Response.json({ error: "code" }, { status: 401, headers: h });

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
  const lang = body?.lang === "ar" ? "Arabic" : "English";

  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: Netlify.env.get("TUTOR_MODEL") || "claude-sonnet-5-5",
      max_tokens: 900,
      system: [
        { type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } },
        { type: "text", text: `The app is set to ${lang}; the trainee's selected tier is ${tier}.` },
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
