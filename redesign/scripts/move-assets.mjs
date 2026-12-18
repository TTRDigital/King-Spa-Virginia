// After `next build`: moves out/_next/ to out/redesign/_next/, where the pages load them from (assetPrefix in
// next.config.ts), so they never mix with the live-site copy's /_next/ files on the same domain.
import { mkdirSync, renameSync, rmSync } from "node:fs";

const out = new URL("../out/", import.meta.url);
rmSync(new URL("redesign/", out), { recursive: true, force: true });
mkdirSync(new URL("redesign/", out));
renameSync(new URL("_next", out), new URL("redesign/_next", out));
