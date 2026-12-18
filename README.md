# onerutter.com

Personal site for Jake Rutter. Next.js (App Router) and TypeScript, deployed on Vercel. The canonical URL is `https://onerutter.com`. Cloudflare Workers setup lives in [docs/cloudflare.md](docs/cloudflare.md); Vercel remains the live host.

Agents should start at [AGENTS.md](AGENTS.md). That file is the canonical guide: stack, commands, routes, content model, and the rules for notes, trips, and copy. How-tos:

- [Adding a note](docs/adding-a-note.md)
- [Adding a trip](docs/adding-a-trip.md)
- [Adding a Lab project](docs/adding-a-lab-project.md)

Design decisions from 1 Nov 2026 are in [PLAN.md](PLAN.md). The approved visual reference for the first build is the static HTML in `mockups/`. The running app is what ships. [CONTRIBUTING.md](CONTRIBUTING.md) covers pull requests.

## Run it locally

```bash
npm install
npm run dev
```

The dev server prints its URL. Check a production build with:

```bash
npm run lint
npm run typecheck
npm run build
npm start
npm run cf:build
npm run preview
```

`npm run lint` is ESLint. `npm run typecheck` is `tsc --noEmit`. `npm run cf:build` is the OpenNext Cloudflare build. `npm run preview` serves that build locally and does not deploy.

On-site notes are not published. The Blog link and `/notes` (including note and tag URLs) go to [Medium](https://medium.com/@jakerutter). `/feed.xml` redirects there too. The MDX files and covers stay in the repo. Draft trips are visible when `NODE_ENV` is not `production` (so, during `npm run dev`) and on Vercel preview deployments. A draft trip is omitted from the production site and `/sitemap.xml`.

Travel is hidden while `travelSectionPublic` in `lib/site.ts` is `false`. `/travel`, album URLs, and the photo files under `/travel/<slug>/` are 404s, and they are left out of `/sitemap.xml`. Trip files and photographs stay in the repo. Set that flag to `true` to publish the section again. When it is public, a draft trip with photographs is listed on `/travel` in dev and on preview, and a trip with no photographs stays off the index, the sitemap, and its album URL.

The contact form on `/hello` sends through Resend. Variable names are in `.env.example`. Put the values in `.env.local`, which is gitignored. The page still renders without them.

## Routes

- `/` home
- `/story`
- `/lab`
- `/hello`
- `/notes`, `/notes/[slug]`, `/notes/tag/[tag]` (temporary redirect to Medium)
- `/travel` (404 until `travelSectionPublic` is true)
- `/travel/[slug]` (404 until `travelSectionPublic` is true)
- `/feed.xml` (temporary redirect to Medium)
- `/sitemap.xml`
- `/robots.txt`

## Where content lives

Notes are `content/notes/*.mdx`. Trips are `content/trips/<slug>/index.mdx`. `places`, when set, is a country or city centroid at two decimal places, never an exact spot, and is not shown. `/travel` is a timeline of trips that have photographs. Lab projects are `content/projects/*.md`. The home row is Agentic Checkout Index, Tails over Thames, and Mind the Timetable.

Vercel auto-deploys `main` to production. Each pull request gets a preview deployment.
