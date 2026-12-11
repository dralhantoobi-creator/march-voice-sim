// In-memory stand-in for Netlify Blobs and the Netlify env, used by the server tests and the local dev server.
export function install(env = { TUTOR_CODE: "TCCC-PMGL", INSTRUCTOR_KEY: "admin-key-123" }) {
  globalThis.Netlify = { env: { get: (k) => env[k] } };
  const mem = new Map();
  globalThis.__testStore = {
    async setJSON(k, v) { mem.set(k, JSON.stringify(v)); },
    async get(k) { return mem.has(k) ? JSON.parse(mem.get(k)) : null; },
    async delete(k) { mem.delete(k); },
    async list(o = {}) {
      if (o.directories) return { directories: [...new Set([...mem.keys()].map((k) => k.split("/")[0]))], blobs: [] };
      return { blobs: [...mem.keys()].filter((k) => k.startsWith(o.prefix || "")).map((key) => ({ key })) };
    },
  };
  return mem;
}
