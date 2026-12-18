# Cloudflare Workers (OpenNext)

This is the setup for running onerutter.com on Cloudflare Workers with [`@opennextjs/cloudflare`](https://opennext.js.org/cloudflare). Vercel stays the live host until DNS is changed in a later step. Do not merge a DNS or nameserver change with this work.

## Commands

```bash
npm run build              # next build. Vercel still uses this.
npm run cf:build           # OpenNext build for Workers. Runs `npm run build` first.
npm run preview            # OpenNext build, then a local Wrangler preview.
```

`npm run preview` serves the Worker locally. It does not deploy.

## What Cloudflare will need later

Do not put secret values in the repo.

| Name | Where | What it is |
| --- | --- | --- |
| `RESEND_API_KEY` | Worker secret, and a Workers Builds secret if the build ever needs it | Resend API key for `/hello`. |
| `CONTACT_TO_EMAIL` | Worker secret or variable | Inbox that receives the note. |
| `CONTACT_FROM_EMAIL` | Worker secret or variable | Sender Resend will accept. |
| `SITE_ENV` | Build variable and Worker variable | `production` on the live Worker, `preview` on preview builds. Distinguishes Google Analytics and draft trips the way `VERCEL_ENV` does on Vercel. |
| `SHOW_DRAFTS` | Optional | `true` forces draft trips to render. |
| Images binding `IMAGES` | `wrangler.jsonc` | Lets `next/image` resize through Cloudflare Images. |
| Assets binding `ASSETS` | `wrangler.jsonc` | Serves the OpenNext static files. |

`/hello` still renders when the Resend variables are missing. A submit then shows the same “can't send” message as on Vercel.

Local OpenNext preview reads `.env*` the same way Next.js does. Copy `.dev.vars.example` to `.dev.vars` so that preview loads the development env files. Contact values stay in `.env.local`.

## Images

`next/image` on Workers uses the `IMAGES` binding. Cloudflare Images Free includes 5,000 unique transformations a month. After that, new transformations return an error until a paid Images plan is added. Paid transformations are $0.50 per 1,000 unique transformations after the first 5,000. See [Cloudflare Images pricing](https://developers.cloudflare.com/images/pricing/).

The Story portrait is the public `next/image` on the live pages. Travel photographs stay 404 while `travelSectionPublic` is false.

## sharp

`sharp` runs in Node during `next build` and in `scripts/prepare-trip-photos.mjs`. It checks trip photographs and writes blur placeholders. Cloudflare Workers cannot load sharp's native addon. The OpenNext bundle stubs that addon. Hidden `/trip-photos` URLs 404 in `proxy.ts` before the route reads a file. If Travel is published later, the photo route still needs a GPS check that does not call sharp on Workers.

## Hidden travel files

Cloudflare serves files in `public/` before the Worker unless `run_worker_first` is set. `wrangler.jsonc` sends `/travel/*`, `/trip-photos/*`, and `/_next/image` through the Worker first so `proxy.ts` can keep those photographs at 404 while Travel is hidden.

OpenNext answers `/_next/image` before `proxy.ts`. While Travel is hidden, `scripts/cloudflare-assets.mjs` writes `.open-next/assets/.assetsignore` so the prepared JPEGs are not uploaded. The optimizer then cannot fetch them. Set `travelSectionPublic` to true and rebuild before those files should be served.

## Vercel Analytics

`@vercel/analytics` and `@vercel/speed-insights` stay in the root layout so Vercel keeps collecting them. Off Vercel they request `/_vercel/insights/script.js` and `/_vercel/speed-insights/script.js`, which 404 and do not run.
