import fs from "node:fs";
import path from "node:path";

/**
 * OpenNext serves `/_next/image` before Next.js proxy. While Travel is hidden,
 * keep the prepared JPEGs out of the Worker asset bundle so those files and
 * the image optimizer cannot return them. Direct `/travel/<slug>/…` requests
 * still go through `proxy.ts` because `run_worker_first` is set.
 */
const site = fs.readFileSync("lib/site.ts", "utf8");
const hidden = /export const travelSectionPublic:\s*boolean\s*=\s*false/.test(site);
const assetsDir = path.join(".open-next", "assets");
const ignorePath = path.join(assetsDir, ".assetsignore");

if (!fs.existsSync(assetsDir)) {
  throw new Error("Run opennextjs-cloudflare build before scripts/cloudflare-assets.mjs");
}

if (hidden) {
  fs.writeFileSync(ignorePath, "travel/**\n");
} else if (fs.existsSync(ignorePath)) {
  fs.unlinkSync(ignorePath);
}
