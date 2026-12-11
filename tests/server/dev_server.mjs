// Runs the class-server functions locally on the given port with an in-memory store (for browser tests).
// Usage: node dev_server.mjs <port>     The admin key is "admin-key-123". GET /dump lists stored keys.
import http from "node:http";
import { install } from "./memstore.mjs";
const mem = install();
const R = (await import("./.build/results.mjs")).default, M = (await import("./.build/manage.mjs")).default;
const port = +process.argv[2] || 8790;
http.createServer(async (q, s) => {
  let b = ""; for await (const c of q) b += c;
  if (q.url.startsWith("/dump")) { s.end(JSON.stringify([...mem.keys()])); return; }
  const fn = q.url.startsWith("/api/manage") ? M : R;
  // Test pages run on random local ports; present them to the functions as the allowed local origin.
  const origin = q.headers.origin, headers = { ...q.headers };
  if (origin) headers.origin = "http://localhost:8766";
  const r = await fn(new Request(`http://127.0.0.1:${port}${q.url}`, { method: q.method, headers, body: ["GET", "HEAD", "OPTIONS"].includes(q.method) ? undefined : b }), {});
  const out = Object.fromEntries(r.headers);
  if (origin) out["access-control-allow-origin"] = origin;
  s.writeHead(r.status, out); s.end(await r.text());
}).listen(port, "127.0.0.1", () => console.log("class server on", port));
