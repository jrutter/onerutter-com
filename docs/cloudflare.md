# Cloudflare Workers (alongside Vercel)

The live site stays on Vercel. `npm run build` is still `next build`. This setup adds a second deploy path: OpenNext on Cloudflare Workers. It does not change DNS, custom domains, or the Vercel project.

`@opennextjs/cloudflare` is pinned to `1.20.15`. That is the newest adapter whose peer range includes Next.js `16.4.3` and that can bundle `proxy.ts`. Later adapter releases require Next.js `16.4.5` or `16.5.2`.

Pages is the wrong target: the contact form is a server action, Travel uses `proxy.ts`, and album pages read `searchParams`.

## Local Worker preview

```bash
npm install
npm run preview:cloudflare
```

That builds with `ONERUTTER_PREVIEW=true` and serves the Worker locally. `npm run dev` is still `next dev`.

## Deploy a workers.dev preview

Needs a Cloudflare account. Do not add `onerutter.com` or `www.onerutter.com` as Worker routes.

```bash
npx wrangler login
npm run deploy:cloudflare
```

The Worker name is `onerutter-com`. The preview URL is the `*.workers.dev` address Wrangler prints.

Contact form secrets, set in the Worker (not in git):

- `RESEND_API_KEY`
- `CONTACT_TO_EMAIL`
- `CONTACT_FROM_EMAIL`

Without those secrets the form still renders and a submit shows the same “can't send” message as on Vercel.

## What does not carry over from Vercel

| Vercel | On this Worker |
| --- | --- |
| `VERCEL_ENV=preview` shows trip drafts | `ONERUTTER_PREVIEW=true` does the same |
| GA4 loads only when `VERCEL_ENV=production` | Preview sets `ONERUTTER_PREVIEW=true`, so GA4 stays off |
| `@vercel/analytics` and Speed Insights | Scripts load only as no-ops off Vercel |
| `/notes` and `/feed.xml` 307 redirects | Come from `next.config.ts` |
| Travel hidden by `proxy.ts` | OpenNext bundles `proxy.ts` (experimental) |
| `next/image` optimization | Needs a Cloudflare Images `IMAGES` binding. Without it, local images still render; `/_next/image` may not resize |
| `sharp` GPS check | Runs on the Node build machine. Workers cannot load `sharp`, so request-time photo checks fall back to a JPEG size read and a GPS string scan. Travel is hidden, so `/trip-photos` 404s today |
| Content files read with `fs` | Included in the Worker bundle. `process.cwd()` on Workers is `/bundle` |
| Resend env vars | Same names, stored as Worker secrets |

`public/_headers` is for Cloudflare static assets. `proxy.ts` answers `/_headers` with 404 so the file is not a public page.
