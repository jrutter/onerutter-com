import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No ISR, revalidate, or "use cache" in this app, so the default dummy cache is enough.
// Add R2 / Durable Objects later only if those Next.js cache features are introduced.
export default defineCloudflareConfig();
