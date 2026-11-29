// The hosted router's search_sfx returns <host>/sfx_library/files/<id>.mp3. With the site as Vercel's output
// directory, those files must be inside dist, so copy them after the build.  node scripts/copy-sfx.mjs
import { cpSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url)), ROOT = join(here, "..", ".."), DIST = join(here, "..", "dist");
if (!existsSync(DIST)) throw new Error("run vite build first");
for (const f of ["files", "credits.txt"]) cpSync(join(ROOT, "sfx_library", f), join(DIST, "sfx_library", f), { recursive: true });
console.log("sfx_library copied into dist");
