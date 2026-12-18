// Builds the Vercel preview (king-spa-virginia.vercel.app) into .vercel-out/:
//   /      the live-site copy (this repository's site, `npm run build` -> out/)
//   /v1/   Rory's redesign, Direction A  (redesign/, `npm run build --prefix redesign` -> redesign/out/)
//   /v2/   Rory's redesign, Direction B
// Vercel runs it as the build command (vercel.json). Locally: node scripts/build-vercel.mjs
//   --skip-builds   only merge out/ and redesign/out/ (both already built)
import { execSync } from "node:child_process";
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { configText } from "./vercel-config.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const dest = join(root, ".vercel-out");
const run = (cmd) => execSync(cmd, { cwd: root, stdio: "inherit" });

if (readFileSync(join(root, "vercel.json"), "utf8") !== configText()) {
  console.error("vercel.json is out of date with public/.htaccess: run `node scripts/vercel-config.mjs` and commit it.");
  process.exit(1);
}

if (!process.argv.includes("--skip-builds")) {
  run("npm run build");
  run("npm run build --prefix redesign");
}

rmSync(dest, { recursive: true, force: true });

// The live-site copy. Not copied: api/ (the PHP form handler only runs on SiteGround; Vercel would serve its
// source as a file).
cpSync(join(root, "out"), dest, { recursive: true, filter: (src) => !src.startsWith(join(root, "out", "api")) });
// Vercel shows /404.html for unknown addresses: the site's own 404 page, as on SiteGround.
cpSync(join(root, "out", "404-error", "index.html"), join(dest, "404.html"));

// The redesign: its pages (/v1/, /v2/), photos and build files. Its 404 pages are left out.
const redesign = join(root, "redesign", "out");
const clashes = [];
function merge(from, to) {
  for (const name of readdirSync(from)) {
    const a = join(from, name);
    const b = join(to, name);
    if (statSync(a).isDirectory()) {
      if (!existsSync(b)) cpSync(a, b, { recursive: true });
      else merge(a, b);
    } else if (!existsSync(b)) cpSync(a, b);
    else if (!readFileSync(a).equals(readFileSync(b))) clashes.push(b.slice(dest.length));
  }
}
for (const name of ["v1", "v2", "photos", "_next"]) {
  if (existsSync(join(dest, name)) && name !== "_next") throw new Error(`/${name}/ exists in both sites`);
  merge(join(redesign, name), join(dest, name));
}
if (clashes.length) {
  console.error(`Files that differ between the two builds:\n  ${clashes.join("\n  ")}`);
  process.exit(1);
}
console.log("Vercel preview built in .vercel-out/ (/ = live-site copy, /v1/ and /v2/ = redesign).");
