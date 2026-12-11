import type { Config } from "@netlify/functions";
import { audit, snapshot } from "../../lib/acct.mts";

// Daily backup of the class store into the "march-backups" store, kept 7 days (see lib/acct.mts snapshot()).
export default async () => {
  const r = await snapshot();
  await audit("system", "daily backup", { n: r.results });
};

export const config: Config = { schedule: "@daily" };
