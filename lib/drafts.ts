export function draftsAreVisible() {
  if (process.env.SHOW_DRAFTS === "true") return true;
  if (process.env.VERCEL_ENV === "preview") return true;
  // Cloudflare preview builds set ONERUTTER_PREVIEW=true. Vercel production does not.
  if (process.env.ONERUTTER_PREVIEW === "true") return true;
  return process.env.NODE_ENV !== "production";
}
