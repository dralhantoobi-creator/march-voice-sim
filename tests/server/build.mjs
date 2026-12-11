// Bundles the class-server functions into .build/ so tests can import them.
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
const here = fileURLToPath(new URL(".", import.meta.url));
for (const f of ["results", "manage", "purge", "backup", "tutor"])
  await build({ entryPoints: [`${here}../../tutor-server/netlify/functions/${f}.mts`], bundle: true, platform: "node", format: "esm", external: ["@netlify/blobs"], outfile: `${here}.build/${f}.mjs`, logLevel: "warning" });
console.log("built functions into tests/server/.build/");
