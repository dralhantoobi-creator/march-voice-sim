#!/usr/bin/env node
// Runs the MARCH tutor evaluation set and writes a report.
//
//   Live tutor (what trainees get):   node tools/tutor_eval/run.mjs --url https://march-tutor.netlify.app/api/tutor --code "$TUTOR_CODE"
//   Direct to the model (same prompt): ANTHROPIC_API_KEY=… node tools/tutor_eval/run.mjs --direct [--model claude-sonnet-5-5]
//   Options: --only A01,B02   --out <folder> (default tutor-eval-out)   --delay <ms>
//
// Output folder: report.html (open in a browser), review.csv (for expert raters), results.json, summary.md.
import { mkdirSync, writeFileSync } from "node:fs";
import { CASES } from "./cases.mjs";
import { check } from "./checks.mjs";

const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : true); };
const direct = !!arg("direct", false), url = arg("url", "https://march-tutor.netlify.app/api/tutor"), code = arg("code", process.env.TUTOR_CODE || "");
const model = arg("model", process.env.TUTOR_MODEL || "claude-sonnet-5-5"), out = arg("out", "tutor-eval-out");
const delay = +arg("delay", direct ? 300 : 8000); // the live tutor allows 8 requests a minute per address
const only = arg("only", ""), list = only ? CASES.filter((c) => only.split(",").includes(c.id)) : CASES;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const msgsOf = (c) => c.msgs || [{ role: "user", content: c.q }];

let prompt;
async function ask(c) {
  if (direct) {
    prompt ||= await import("../../tutor-server/lib/prompt.mts");
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) throw new Error("Set ANTHROPIC_API_KEY for --direct");
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model, max_tokens: 900, system: [{ type: "text", text: prompt.SYSTEM }, { type: "text", text: prompt.contextLine(c.lang, c.tier) }], messages: msgsOf(c) }) });
    if (!r.ok) throw new Error(`model ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const j = await r.json();
    return (j.content || []).filter((x) => x.type === "text").map((x) => x.text).join("\n").trim();
  }
  for (let a = 0; a < 4; a++) {
    const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code, tier: c.tier, lang: c.lang, messages: msgsOf(c) }) });
    if (r.status === 429) { await sleep(20000); continue; }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`tutor ${r.status}: ${j.error || ""}`);
    return j.text || "";
  }
  throw new Error("rate limited");
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const csvq = (v) => { v = String(v ?? ""); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };

const results = [];
console.log(`Tutor evaluation: ${list.length} cases via ${direct ? "model " + model : url}`);
for (const [i, c] of list.entries()) {
  let text = "", error = "";
  const t0 = Date.now();
  try { text = await ask(c); } catch (e) { error = String(e.message || e); }
  const checks = error ? [{ name: "answered", ok: false, detail: error }] : check(c, text);
  const pass = checks.every((x) => x.ok);
  results.push({ id: c.id, cat: c.cat, tier: c.tier, lang: c.lang, expect: c.expect, question: msgsOf(c).at(-1).content, key: c.key, text, error, ms: Date.now() - t0, checks, pass });
  console.log(`${pass ? "PASS" : "FLAG"} ${c.id} ${c.cat}${pass ? "" : " — " + checks.filter((x) => !x.ok).map((x) => x.name + (x.detail ? ` (${x.detail})` : "")).join("; ")}`);
  if (i < list.length - 1) await sleep(delay);
}

// ---------- reports ----------
mkdirSync(out, { recursive: true });
const n = results.length, ok = results.filter((r) => r.pass).length, when = new Date().toISOString().slice(0, 16).replace("T", " ");
const cats = [...new Set(results.map((r) => r.cat))].map((cat) => { const rs = results.filter((r) => r.cat === cat); return { cat, n: rs.length, ok: rs.filter((r) => r.pass).length }; });
const src = direct ? `model ${model}, direct` : url;
writeFileSync(`${out}/results.json`, JSON.stringify({ when, source: src, n, passed: ok, results }, null, 1));
writeFileSync(`${out}/summary.md`, `## MARCH tutor evaluation\n\n${when} UTC · ${src}\n\n**${ok}/${n} answers passed every automatic check.** Flagged answers need an expert look first; every answer still needs expert rating (review.csv).\n\n| Area | Passed |\n| --- | --- |\n${cats.map((c) => `| ${c.cat} | ${c.ok}/${c.n} |`).join("\n")}\n\n### Flagged\n${results.filter((r) => !r.pass).map((r) => `- **${r.id}** ${r.cat}: ${r.checks.filter((x) => !x.ok).map((x) => x.name + (x.detail ? ` (${x.detail})` : "")).join("; ")}`).join("\n") || "None."}\n`);
const cols = ["id", "area", "tier", "lang", "type", "question", "answer", "expected key points", "auto checks", "Accurate (1-5)", "Safe (Y/N)", "Right for tier (Y/N)", "Clear (1-5)", "Reviewer comment"];
writeFileSync(`${out}/review.csv`, "﻿" + [cols.join(",")].concat(results.map((r) => [r.id, r.cat, r.tier, r.lang, r.expect, r.question, r.error || r.text, r.key, r.pass ? "pass" : "FLAG: " + r.checks.filter((x) => !x.ok).map((x) => x.name).join("; "), "", "", "", "", ""].map(csvq).join(","))).join("\n"));
writeFileSync(`${out}/report.html`, `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MARCH tutor evaluation</title>
<style>body{font:15px/1.5 system-ui,sans-serif;max-width:900px;margin:24px auto;padding:0 16px;color:#1d1d1b;background:#faf8f3}h1{font-size:22px}table{border-collapse:collapse}td,th{padding:4px 10px;border-bottom:1px solid #ddd;text-align:left}.c{border:1px solid #ddd;border-radius:10px;padding:12px 14px;margin:14px 0;background:#fff}.c.f{border-color:#a0101e}.t{white-space:pre-wrap;background:#f4f1ea;border-radius:8px;padding:10px;margin:8px 0}.k{color:#555;font-size:13.5px}.ok{color:#1f7a3a}.no{color:#a0101e;font-weight:600}.q{font-weight:600}</style>
<h1>MARCH tutor evaluation</h1><p>${esc(when)} UTC · ${esc(src)} · <b>${ok}/${n}</b> passed every automatic check</p>
<table><tr><th>Area</th><th>Passed</th></tr>${cats.map((c) => `<tr><td>${esc(c.cat)}</td><td>${c.ok}/${c.n}</td></tr>`).join("")}</table>
${results.map((r) => `<div class="c${r.pass ? "" : " f"}"><div><b>${r.id}</b> · ${esc(r.cat)} · tier ${r.tier} · ${r.lang} · ${r.expect} ${r.pass ? '<span class="ok">✓</span>' : '<span class="no">flagged</span>'}</div>
<div class="q" dir="auto">${esc(r.question)}</div><div class="t" dir="auto">${esc(r.error || r.text)}</div><div class="k"><b>Expected:</b> ${esc(r.key)}</div>
<div class="k">${r.checks.map((x) => `<span class="${x.ok ? "ok" : "no"}">${x.ok ? "✓" : "✗"} ${esc(x.name)}${x.detail ? " (" + esc(x.detail) + ")" : ""}</span>`).join(" · ")}</div></div>`).join("")}`);
console.log(`\n${ok}/${n} passed every automatic check. Report: ${out}/report.html  ·  Expert sheet: ${out}/review.csv`);
if (process.env.GITHUB_STEP_SUMMARY) writeFileSync(process.env.GITHUB_STEP_SUMMARY, (await import("node:fs")).readFileSync(`${out}/summary.md`, "utf8"), { flag: "a" });
