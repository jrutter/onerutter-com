# GitHub Copilot

See [AGENTS.md](../AGENTS.md). That file is the canonical guide. Follow it when this summary and the code disagree.

onerutter.com is Jake Rutter's personal site. Next.js 16.5.2 (App Router), React 19.3, TypeScript 5.9, Tailwind CSS 4, MDX via `gray-matter` and `next-mdx-remote`. Vercel deploys `main` to production and opens a preview for each pull request. Cloudflare Workers setup is in `docs/cloudflare.md`.

Commands: `npm run dev`, `npm run build`, `npm run lint`, `npm run typecheck`.

- Notes stay in the repo and off the public site. `notesUrl` in `lib/site.ts` is `https://medium.com/@jakerutter`. The header, footer, and 404 label is “Blog” and opens that URL in a new tab. `/notes`, `/notes/*`, and `/feed.xml` are temporary redirects to the same URL. Do not render the MDX or add it to the home page, sitemap, or a feed. Files: `content/notes/<slug>.mdx` and `public/note-covers/`. Files starting with `_` are ignored.
- Travel is hidden while `travelSectionPublic` in `lib/site.ts` is false. Do not link to `/travel`. Set the flag to true to publish it again. Trip files stay in the repo.
- Trips: `content/trips/<slug>/index.mdx`. Required: `title`, `draft`. `places` is optional (country or city centroids, at most two decimal places, never an exact spot) and is not shown. Dates are optional `YYYY-MM-DD` or `YYYY-MM` and display as a month and year. `/travel` lists a trip only once it has photographs. Usual 3, maximum 10, prepared with `node scripts/prepare-trip-photos.mjs`. Watermark defaults on; `--no-watermark` skips it.
- Do not invent biographical facts, trip details, captions, or place names. Do not mention a planned move. Do not expose exact photo locations. Keep drafts out of production. Keep Jake's story wording.
- Lab cards: `#0A1045`, `#00C2D1`, `#F9E900`, `#F6AF65`, `#ED33B9`. Pink text is navy, because white on `#ED33B9` is under AA.
- Site chrome: Outfit, warm paper `#F3EEE6`, Thames `#1E4A42`, clay `#C45C32`.
- Contact form: Resend server action. Env vars `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`. Honeypot is `hp_field`.

How-tos live in `docs/`.
