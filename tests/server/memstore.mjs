// In-memory stand-in for Netlify Blobs and the Netlify env, used by the server tests and the local dev server.
export function install(env = { TUTOR_CODE: "TCCC-PMGL", INSTRUCTOR_KEY: "admin-key-123" }) {
  globalThis.__env = env;
  globalThis.Netlify = { env: { get: (k) => env[k] } };
  const mem = new Map(), bak = new Map();
  const mk = (m) => ({
    async setJSON(k, v) { m.set(k, JSON.stringify(v)); },
    async get(k) { return m.has(k) ? JSON.parse(m.get(k)) : null; },
    async delete(k) { m.delete(k); },
    async list(o = {}) {
      if (o.directories) return { directories: [...new Set([...m.keys()].map((k) => k.split("/")[0]))], blobs: [] };
      return { blobs: [...m.keys()].filter((k) => k.startsWith(o.prefix || "")).map((key) => ({ key })) };
    },
  });
  globalThis.__testBackupStore = mk(bak);
  globalThis.__testStore = {
    async setJSON(k, v) { mem.set(k, JSON.stringify(v)); },
    async get(k) { return mem.has(k) ? JSON.parse(mem.get(k)) : null; },
    async delete(k) { mem.delete(k); },
    async list(o = {}) {
      if (o.directories) return { directories: [...new Set([...mem.keys()].map((k) => k.split("/")[0]))], blobs: [] };
      return { blobs: [...mem.keys()].filter((k) => k.startsWith(o.prefix || "")).map((key) => ({ key })) };
    },
  };
  mem.backups = bak;
  return mem;
}
