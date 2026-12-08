import type { Config } from "@netlify/functions";
import { DAY, allClasses, audit, delAll, keysWith, store } from "../../lib/acct.mts";

// Runs once a day. Deletes:
//  - classes past their deletion date, with all their results (allClasses does this as it reads them)
//  - legacy results (old shared class code) older than 365 days
//  - audit entries older than 24 months
const SYS = ["acct", "cls", "join", "r", "dev", "audit"];

export async function purge(now = Date.now()) {
  const before = (await keysWith("cls/")).length;
  await allClasses();
  const classes = before - (await keysWith("cls/")).length;

  let legacy = 0;
  const { directories } = await store().list({ directories: true });
  for (const d of (directories || []).filter((x: string) => !SYS.includes(x))) {
    const keys = await keysWith(d + "/");
    const rows = await Promise.all(keys.map((k) => store().get(k, { type: "json" })));
    legacy += await delAll(keys.filter((k, i) => !rows[i] || !rows[i].t || now - rows[i].t > 365 * DAY));
  }

  const cut = new Date(now - 730 * DAY).toISOString().slice(0, 7);
  const old = (await keysWith("audit/")).filter((k) => k.slice(6, 13) < cut);
  const auditN = await delAll(old);

  if (classes || legacy || auditN) await audit("system", "daily clean-up", { classes, legacy, audit: auditN });
  return { classes, legacy, audit: auditN };
}

export default async () => { await purge(); };

export const config: Config = { schedule: "@daily" };
