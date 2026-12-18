/**
 * Host-agnostic deploy environment.
 *
 * Vercel sets `VERCEL_ENV` (`production`, `preview`, or `development`).
 * Cloudflare has no equivalent runtime flag. Set `SITE_ENV` to `production`
 * or `preview` on the Worker (and as a Workers Builds build variable) so
 * Google Analytics and draft trips match the current Vercel rules.
 * Workers Builds also sets `WORKERS_CI=1` and `WORKERS_CI_BRANCH` during
 * the build, which is enough for statically generated pages.
 */

function workersPreviewBuild() {
  return (
    process.env.WORKERS_CI === "1" &&
    Boolean(process.env.WORKERS_CI_BRANCH) &&
    process.env.WORKERS_CI_BRANCH !== "main"
  );
}

function workersProductionBuild() {
  return process.env.WORKERS_CI === "1" && (!process.env.WORKERS_CI_BRANCH || process.env.WORKERS_CI_BRANCH === "main");
}

/** True on the live site. Preview deploys and `next dev` stay false. */
export function isProductionSite() {
  if (process.env.VERCEL_ENV) return process.env.VERCEL_ENV === "production";
  if (process.env.SITE_ENV === "production") return true;
  if (process.env.SITE_ENV === "preview" || process.env.SITE_ENV === "development") return false;
  if (workersPreviewBuild()) return false;
  if (workersProductionBuild()) return true;
  return process.env.NODE_ENV === "production";
}

/** Draft trips render in `next dev`, on Vercel previews, and when `SHOW_DRAFTS=true`. */
export function draftsAreVisible() {
  if (process.env.SHOW_DRAFTS === "true") return true;
  if (process.env.VERCEL_ENV === "preview") return true;
  if (process.env.SITE_ENV === "preview") return true;
  if (workersPreviewBuild()) return true;
  return process.env.NODE_ENV !== "production";
}
