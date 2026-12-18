<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# onerutter.com

Canonical guide for coding agents. Jake Rutter's personal site. The running app is the source of truth. [PLAN.md](PLAN.md) is the 1 Nov 2026 design record; later work (Travel, Say hello, Lab color cards) lives in the code. When they disagree, follow the code and this file.

Human overview: [README.md](README.md). How-tos: [docs/](docs/).

## Purpose

A public personal site: who Jake is, the small apps he builds, and a travel timeline. Writing is on Medium (`notesUrl` in `lib/site.ts`). Canonical URL `https://onerutter.com`, hardcoded in `lib/site.ts` (`siteUrl`). There is no CMS, database, or auth. Content is files in this repo, published by merging to `main`.

## Stack

Versions are the ones installed from `package-lock.json`.

| Piece | Version | Role |
| --- | --- | --- |
| Next.js | 16.5.2 | App Router. Read `node_modules/next/dist/docs/` before using a Next API. |
| `@next/third-parties` | 16.5.2 | Google Analytics 4 in the root layout. Production only. |
| `@opennextjs/cloudflare` | 1.21.2 | Builds the Next.js output for Cloudflare Workers. Vercel still runs `next build`. |
| React / React DOM | 19.3.0 | Server Components by default. `"use client"` only where the file already needs it. |
| TypeScript | 5.9.3 | `strict: true`. Path alias `@/*` → repo root. |
| Tailwind CSS | 4.3.3 | Loaded from `app/globals.css` via `@import "tailwindcss"` and `@tailwindcss/turbopack` in `next.config.ts`. Page chrome is custom CSS in that file, not a component library. |
| ESLint | 9.39.5 | `eslint-config-next` 16.5.2 (`eslint.config.mjs`). |
| MDX | `gray-matter` 4.0.3, `next-mdx-remote` 6.0.0 | Notes and trips are read at build time with `gray-matter`, rendered with `next-mdx-remote/rsc`. |
| sharp | 0.35.5 | Trip photo resize, watermark, and the GPS check. |

`PLAN.md` specifies Node 22 (current Vercel default). This repo has no `engines` field. There is no test script.

## Commands

```bash
npm install
npm run dev       # next dev. Prints its own URL.
npm run build     # next build. Fails on bad frontmatter, a centroid finer than two decimals, or a trip photo that still has GPS.
npm start         # next start, after a build.
npm run lint      # eslint
npm run typecheck # tsc --noEmit
npm run cf:build  # OpenNext build for Cloudflare Workers. Runs `next build` first.
npm run preview   # OpenNext build, then a local Wrangler preview. Does not deploy.
```

Trip photographs:

```bash
node scripts/prepare-trip-photos.mjs <slug> <folder-of-photos>
node scripts/prepare-trip-photos.mjs <slug> <folder> --watermark "onerutter.com"
node scripts/prepare-trip-photos.mjs <slug> <folder> --no-watermark
```

## Directory map

| Path | What it is |
| --- | --- |
| `app/` | Routes, `layout.tsx`, `globals.css`. |
| `components/` | Header, footer, cards, note list, timeline, trip gallery, contact form. |
| `content/notes/` | One `.mdx` file per note. `_template.mdx` is ignored. |
| `content/projects/` | One `.md` file per Lab project. |
| `content/trips/<slug>/` | `index.mdx` per trip. Folders starting with `_` are ignored. |
| `lib/` | Loaders and site copy helpers. |
| `public/travel/<slug>/` | Prepared JPEGs. Phone originals do not belong here. |
| `scripts/` | `prepare-trip-photos.mjs`. |
| `mockups/` | Approved static HTML reference. Not served by Next. |
| `docs/` | How-tos for notes, trips, and Lab projects. |

## Routes

| URL | Source | What it shows |
| --- | --- | --- |
| `/` | `app/page.tsx` | Hello, three featured builds, six selected years, and the book. JSON-LD `Person`. No notes section. |
| `/story` | `app/story/page.tsx` | Portrait, published about paragraphs, “What draws me in”, full timeline (newest year first), and interests. |
| `/lab` | `app/lab/page.tsx` | Every project in `content/projects/`, as color cards. |
| `/notes`, `/notes/[slug]`, `/notes/tag/[tag]` | `next.config.ts` `redirects` | Temporary (307) redirect to `https://medium.com/@jakerutter`. The on-site pages are not rendered. |
| `/travel` | `app/travel/page.tsx` | Site 404 while `travelSectionPublic` is false. When that flag is true: vertical timeline of trips that have photographs, newest year first. |
| `/travel/[slug]` | `app/travel/[slug]/page.tsx` | Site 404 while Travel is hidden. When public: album, only when the trip has at least one photo. Other slugs 404. `dynamicParams` is `false`. |
| `/hello` | `app/hello/page.tsx` | Contact form. Header label is “Say hello”. |
| `/feed.xml` | `next.config.ts` `redirects` | Temporary (307) redirect to Medium. It does not list notes. |
| `/sitemap.xml` | `app/sitemap.ts` | Static routes. Trip URLs are included only while Travel is public. Notes and tags are omitted. |
| `/robots.txt` | `app/robots.ts` | Allow `/`, sitemap `https://onerutter.com/sitemap.xml`. |
| `/trip-photos/[slug]/[...file]` | `app/trip-photos/.../route.ts` | Site 404 while Travel is hidden. Otherwise serves a photo that sits beside `index.mdx`, after the GPS check. Prefer `public/travel/`. |

Travel is off the public site. `travelSectionPublic` in `lib/site.ts` is `false`. While it stays false, do not add a link to Travel. `/travel` and `/travel/[slug]` render the site 404 (`app/not-found.tsx`). `/trip-photos/...` does the same. Prepared JPEGs under `/travel/<slug>/` are not served (`proxy.ts` answers 404 before `public/`). On Cloudflare, `wrangler.jsonc` sets `run_worker_first` for those photo paths so the Worker, and `proxy.ts`, run before static assets. Those URLs are left out of `/sitemap.xml`. `/feed.xml` redirects to Medium and does not mention trips. Files in `content/trips/` and `public/travel/` stay in the repo. Set `travelSectionPublic` to `true` to publish the section again. Do not delete trip content to keep it hidden.

Notes are off the public site. `notesUrl` in `lib/site.ts` is `https://medium.com/@jakerutter`. The header, the footer, and the 404 page label that link “Blog” and open it in a new tab. There is no notes section on the home page. `/notes`, `/notes/*`, and `/feed.xml` are temporary redirects (`permanent: false`, 307) to `notesUrl`. Do not render a note, list one on the home page, or add notes or tags to the sitemap or a feed. Files in `content/notes/` and covers in `public/note-covers/` stay in the repo. To publish on-site notes again, remove those redirects and restore the routes.

## Content rules

- Do not mention a planned move. `PLAN.md` records that a future return to the US stays off the site. Do not add that chapter.
- Do not invent trip details, captions, place names, or biographical facts. If a sentence needs a personal claim that is not already on the site, leave a placeholder or ask.
- Do not put exact photo locations in alt text, captions, body copy, or image metadata. The build rejects a trip image that still has GPS. The only coordinates in the repo are `places` centroids: a country, capital, or region centre, at most two decimal places. Never a street address or the spot a photograph was taken.
- Keep Jake's wording for the story. The about paragraphs and the “What draws me in” section in `app/story/page.tsx` are his. The year-by-year sentences in `lib/story.ts` are drafted and marked “Needs an edit” on the page. Do not silently rewrite either. The story page lists those entries newest year first.
- Drafts stay out of production. `draft: true` on a trip is omitted from production HTML and `/sitemap.xml`. Publishing is an explicit `draft: false`. On-site notes are not published at all; see Notes below.
- Do not publish an email address or a `mailto:` link. `/hello` is how to reach Jake.
- Light touch on operating detail. Team size, budget, site counts, and conversion figures stay off the page, as recorded in `PLAN.md`. The Story page shows one portrait, `public/jake-rutter.jpg`. No dark mode, résumé PDF, phone number, GPA, or GitHub link. Google Analytics 4 (`G-QFFMGPLB3J`) loads from the root layout only on the live site (`isProductionSite` in `lib/deploy-env.ts`). On Vercel that is `VERCEL_ENV=production`, or `VERCEL_ENV` unset and `NODE_ENV` production. On Cloudflare set `SITE_ENV=production` for the live Worker and `SITE_ENV=preview` for preview builds. Preview deploys do not load it.

Trip drafts render when `lib/drafts.ts` says so: `SHOW_DRAFTS=true`, or `VERCEL_ENV=preview`, or `SITE_ENV=preview`, or `NODE_ENV` is not `production` (local `npm run dev`). A production build (`npm run build` / `npm start`, the Vercel production deploy, and a Cloudflare production build with `SITE_ENV=production`) omits them. Note files are not rendered in any of those environments.

Note and tag URLs are redirects in `next.config.ts`, not pages, so a preview does not render a note. Trip albums set `dynamicParams` to false, and `generateStaticParams` returns only published trips that have at least one photograph when `travelSectionPublic` is true. While that flag is false it returns no slugs, so every album URL is a 404. Any other slug, including a draft and a trip with no photographs, is a 404 in `next dev`, in `npm start`, and on Vercel. The `/travel` timeline lists a draft in dev and on preview only when Travel is public and that draft has photographs. The album route is dynamic (`ƒ` in `next build`) because the page reads `searchParams` for `?photo=`.

## Notes

On-site notes are not rendered or linked. The public “Blog” link is `notesUrl`. The paragraphs below are the file format, kept so the section can be restored. Do not mount these pages while the redirects are in place.

Path: `content/notes/<slug>.mdx`. The filename is the URL (`having-fun-with-grokbot.mdx` → `/notes/having-fun-with-grokbot`). Lowercase kebab-case. No date in the filename. A file whose name starts with `_` is ignored. Copy `content/notes/_template.mdx`. How-to: [docs/adding-a-note.md](docs/adding-a-note.md).

Required frontmatter, checked in `lib/notes.ts`. The build throws if one is missing or the wrong type.

| Field | Rule |
| --- | --- |
| `title` | Non-empty string. |
| `date` | Required. The day the note was added. `YYYY-MM-DD`. Quote it so YAML does not turn it into a Date. A YAML Date is also accepted and stored as UTC `YYYY-MM-DD`. Shown as “Added 1 Nov 2026”. |
| `summary` | Non-empty string. Index line, RSS description, and the social description. |
| `tags` | Array of strings. May be empty. Lowercase; hyphens for more than one word. The tag URL is the tag string. |
| `draft` | Boolean. |
| `updated` | Optional `YYYY-MM-DD`. When it is set, the same places also show “Updated 1 Nov 2026”. |
| `image` | Optional path string. The loader stores it. The social card (`app/notes/[slug]/opengraph-image.tsx`) is generated from the title and does not read this field. |
| `cover` | Every new note includes an illustrated SVG at `public/note-covers/<slug>.svg`. Frontmatter is that public path, `/note-covers/<slug>.svg`. Shown on the notes index, on the note under the title, added date, and tags, and as that note’s Open Graph image. When `cover` is set, the loader also accepts an existing webp, jpg, png, avif, or gif under `public/`. A new note uses the SVG. |
| `coverAlt` | A description of the illustration. Set it whenever `cover` is set. The note page uses the title when this is omitted. A new note sets both. |

Body is Markdown/MDX: headings, paragraphs, lists, links. Note images go in `content/notes/images/` and are referenced with a relative path. The article body uses Source Serif 4 at 21px / 1.6, measure about 66 characters. Headings inside a note stay in Outfit.

Sort is newest `date` first, then title. The added date is shown as “Added 1 Nov 2026” (`en-GB`, short month, via `formatNoteDate`) inside a `<time dateTime>` element: on the featured card, the grid cards, tag pages, the top of the note, and the home list. An `updated` date, when set, sits beside it as “Updated 1 Nov 2026”. Reading time is about one minute per 200 words.

Every new note ships with an illustrated SVG cover under `public/note-covers/`, named for the slug, plus `cover` and `coverAlt` in the frontmatter. Draw it in the site’s style: flat shapes on a 1200×750 canvas, using the Lab palette (navy `#0A1045`, cyan `#00C2D1`, yellow `#F9E900`, peach `#F6AF65`, pink `#ED33B9`) with paper `#F3EEE6`, Thames `#1E4A42`, and clay `#C45C32`, the same way the covers already in that folder are drawn.

On the note page the title, the “Added …” date, and the tags sit above the cover. The cover is 21:9 and the reading measure (`66ch`, the same width as `.prose`). `NoteCover` paints a small `onerutter.com` mark in the corner of the picture. The home list turns that mark off.

`/notes` leads with the newest note as a large card (cover, title, summary, added date, reading time, tags), then a two-column grid on wide screens and one column on small screens. Tag chips filter with `?tag=`. A note with no `cover` gets a colour pattern from its title and tags, using the Lab palette. A new note still ships with the SVG. Drafts stay off that grid in production.

## Trips

Path: `content/trips/<slug>/index.mdx`. The folder name is the URL (`2025-france` → `/travel/2025-france`). Lowercase kebab-case (`lib/trip-assets.ts` `isTripSlug`). Folders starting with `_` are ignored. Copy `content/trips/_template/index.mdx`. One new file is enough for a trip with no photographs. How-to: [docs/adding-a-trip.md](docs/adding-a-trip.md).

Checked in `lib/trips.ts`:

| Field | Rule |
| --- | --- |
| `title` | Required. The timeline name, in Jake's wording (`France`, `Amsterdam / Iceland`). |
| `draft` | Required boolean. |
| `startDate`, `endDate` | Optional. `YYYY-MM-DD` or `YYYY-MM`. Quote them. `endDate` must be on or after `startDate`. A month-only value sorts as the first of that month. |
| `year` | Required only when both dates are absent. Otherwise derived from the dates. A trip that crosses New Year uses `year` when set, and that year must be the start year or the end year. |
| `order` | Required only when both dates are absent. Integer ≥ 1. Lower comes first within that year. |
| `summary` | Optional. Leave it out when there is nothing to write. |
| `place` | Optional string. The timeline and the album show it only when it is set and it is not the same as `title`. |
| `country` | Optional string. Kicker on the album page. |
| `places` | Optional. Not shown. A draft or a published trip may omit it. Each entry is `name`, `country`, `lat`, `lng`. A city still names its country (Paris uses France). `lat` and `lng` are a country centroid, a capital, or a region centre, at most two decimal places (`lat` from -90 to 90, `lng` from -180 to 180). Never a street address or an exact photo spot. At least one entry when the field is present. Names in one trip are unique, case-insensitive. |
| `photos` | Optional. Omit the list when there are no photographs. At most 10. Three is the usual set. |
| `cover` | Required when `photos` is set, and it must be one of those `src` values. Forbidden when there are no photos. |

Each photo needs `src` and `alt`. `alt` must be a real description; a value that starts with `TODO` fails the build. `caption` is optional, a single line, at most 160 characters. `position` is optional: `top`, `center`, or `bottom`. Album order is the `photos` list. The timeline strip and the album render that whole list. A thumbnail links to `/travel/<slug>?photo=2` (1-based).

`/travel` thumbnails crop to 4:3 (`object-fit: cover`). With no `position`, `object-position` is `right bottom`, so the watermark stays in frame. `top` is `center 15%`, `center` is `center`, and `bottom` is `right bottom`. The album shows the whole photograph. The gallery image uses the same `object-position`, which only changes the picture when that frame is cropped.

The public date line is the month and year of `startDate`, from `formatTripWhen`. Days stay in the file and are what the sort uses. They are not shown. A trip that runs into the next month still shows the start month, so 22 June–5 July 2023 reads June 2023. `startDate: "2026-10"` reads October 2026. If only `endDate` is set, that month is used. With no dates, the line is the year.

`/travel` is a vertical timeline, newest year first, once `travelSectionPublic` is true. It lists only trips with at least one photograph. A trip with no photographs stays in `content/trips/` and is left off the index, the timeline, the sitemap, and `/travel/<slug>` until a `photos` list is added. That URL is a 404. Adding the photographs is enough for it to appear on the next build while Travel is public. The home page does not list trips. Within a year, dated trips are newest first. A missing start date sorts by the end date. Undated trips follow, by `order`.

`src` is either `/travel/<slug>/01.jpg` (file in `public/travel/<slug>/`) or a relative path beside `index.mdx` such as `01.jpg` (served from `/trip-photos/<slug>/` after the same GPS check). Prefer the script and `public/travel/`.

## Photo pipeline

`scripts/prepare-trip-photos.mjs` is how photographs enter the repo. Phone originals stay out. They carry GPS in EXIF, and sometimes in XMP, and a file in `public/` is world-readable.

```bash
node scripts/prepare-trip-photos.mjs <slug> <folder-of-photos>
```

The script:

- Reads JPEG, PNG, WebP, HEIC, TIFF, or AVIF in that folder only. Nested folders are ignored. Filename order (numeric) is album order.
- Stops if there are more than 10. The error tells you to pick the top 3. Up to 10 is allowed.
- Writes `public/travel/<slug>/01.jpg`, `02.jpg`, and so on.
- Bakes in orientation, scales so the longest side is at most 2400 pixels, and does not enlarge a smaller file.
- Burns `onerutter.com` into the bottom-right: white at 60% opacity, a soft shadow, type and margin about 2.5% of the image width. `--watermark "other text"` changes the words. `--no-watermark` skips it. The two flags cannot be combined.
- Saves a progressive JPEG at quality 82 with EXIF, XMP, and IPTC removed. The watermark is pixels, not metadata.
- Deletes the output and exits if any of that metadata is still present.
- Creates `content/trips/<slug>/index.mdx` with `draft: true` and `alt: "TODO"` when that file does not exist. An existing album is left alone. Add the `photos` list to the file that is already there.

`lib/trip-assets.ts` calls `assertNoGps` (`lib/gps.ts`) for every trip image during the build. The build throws if EXIF contains a GPS IFD (`0x8825`) or if XMP matches GPS latitude, longitude, altitude, or position fields. An EXIF block that cannot be parsed also fails the build. Run the script rather than copying a phone photograph into the repo. Timeline thumbnails default to `object-position: right bottom` so the watermarked corner stays in frame. Set `position: top` on a photo when that crop should sit near the top (`center 15%`).

## Lab

Projects are `content/projects/*.md`, loaded by `lib/projects.ts`. How-to: [docs/adding-a-lab-project.md](docs/adding-a-lab-project.md).

Required: `title`, `summary`, `status` (`live`, `building`, or `placeholder`), `tags` (array of strings), `featured` (boolean), `order` (number). Optional: `url` (absolute; omit when there is nothing to link), `homeOrder`, `kicker`, `cardTitle`, `cardSummary`. A featured project must have a `url`. The build fails otherwise.

`featured: true` plus `homeOrder` puts a project on the home row, in `homeOrder`. The home row is Agentic Checkout Index (`homeOrder` 1), Tails over Thames (2), and Mind the Timetable (3). Three Today and Bangers & Postcodes stay on `/lab` with `featured: false`. Home card materials and monograms are hardcoded in `components/build-card.tsx` for those slugs. Agentic Checkout Index uses its Lab title and summary (no separate card lines) on the ink card. Do not add a project Jake has not named.

Lab cards (`components/lab-card.tsx`) take a tone from `labTones`: navy, yellow, pink, cyan, peach, in list order. The same tone is never side by side or stacked in one column on the 4-, 3-, 2-, or 1-column grids. A new project needs no color entry. Status text comes from `statusLabel`: Live, Building, or “No link yet”. A card with a `url` is a link. A card without one is an article.

Palette, in `app/globals.css`:

| Tone | Background | Text |
| --- | --- | --- |
| navy | `#0A1045` | `#FFFFFF` |
| cyan | `#00C2D1` | `#0A1045` |
| yellow | `#F9E900` | `#0A1045` |
| peach | `#F6AF65` | `#0A1045` |
| pink | `#ED33B9` | `#0A1045` |

White on `#ED33B9` is 3.64:1, under AA at this size. Navy on pink is 4.92:1, which is why the pink card uses navy text. Keep that pairing. Focus rings on Lab cards are `#0A1045`.

## Design

Tokens live in `app/globals.css` (`:root` and the Tailwind `@theme` block).

| Token | Hex | Use |
| --- | --- | --- |
| Paper | `#F3EEE6` | Page background |
| Paper deep | `#E7E0D4` | Bands |
| Ink | `#1B1714` | Headlines and body |
| Ink soft | `#3F3A36` | Secondary paragraphs |
| Muted | `#5C564E` | Dates, captions |
| Thames | `#1E4A42` | Live status, note links, pull quote |
| Thames deep | `#14352F` | Home headline gradient start |
| Clay | `#C45C32` | Kickers, focus ring |
| Clay deep | `#8E3B22` | “Say hello”, labels |
| Gold soft | `#F6E2C4` | Draft banner and draft pill |
| Cream | `#FBF7F1` | Text on the ink and clay home cards |

Outfit is the interface font, loaded with `next/font` in `app/layout.tsx` (weights 400–800, CSS variable `--font-outfit`). Source Serif 4 (`--font-source-serif`, weights 400 and 600) is for the body of a note and for trip MDX body text. Open Graph images read `mockups/fonts/outfit-600.ttf`. The mockup licenses are in `mockups/fonts/`.

Light only (`color-scheme: light`). Home headline is the gradient from Thames deep through Thames into clay. Focus is a 2px clay outline. `prefers-reduced-motion: reduce` turns animations and transitions off. The visual reference for the first build is `mockups/`. Lab cards are a later treatment and are not in those mockups.

## Contact form

“Say hello” goes to `/hello`. That form is the only public contact path. The pages, the footer, and JSON-LD do not publish an email address. `components/contact-form.tsx` posts to the server action `sendHello` in `app/hello/actions.ts`, which sends through the Resend API (`https://api.resend.com/emails`). Nothing about the recipient or the sender is stored in the repo.

| Variable | Required | What it is |
| --- | --- | --- |
| `RESEND_API_KEY` | yes | API key from Resend. |
| `CONTACT_TO_EMAIL` | yes | Inbox that receives the note. `name@domain` or `Name <name@domain>`. |
| `CONTACT_FROM_EMAIL` | yes | Sender Resend will accept. Same shape. The domain has to be verified in Resend. |
| `SHOW_DRAFTS` | no | `true` forces drafts to render. Preview and `next dev` already show them. |

Set the three required variables in Vercel for Production and Preview, and locally in `.env.local` (gitignored). On Cloudflare they are Worker secrets or variables, listed in [docs/cloudflare.md](docs/cloudflare.md). See `.env.example`. The page still renders when they are missing. A submit then shows “I can't send notes from here yet. Please try again later.”

The honeypot is the field `hp_field`, hidden, `tabIndex={-1}`, `autoComplete="off"`. If it is non-empty, the action returns success and does not send. Name is limited to 80 characters, email to 254, message to 5000.

## Deploy

Vercel is the live host. No `vercel.json` and no extra framework config. Production auto-deploys `main`. Each pull request gets a preview deployment. Preview builds set `VERCEL_ENV=preview`, which is what makes drafts visible for review. Production omits drafts.

Cloudflare Workers can run the same app through OpenNext (`wrangler.jsonc`, `open-next.config.ts`). That path is not the live host until a later DNS change. `npm run build` remains the Vercel build. How-to: [docs/cloudflare.md](docs/cloudflare.md).

## Pull requests

Keep a pull request small and focused. Before pushing, run `npm run lint`, `npm run typecheck`, and `npm run build`. Skip screenshots. When the Vercel preview deploy is ready, put the preview URL of each changed page in the pull request and in the report (`https://<preview>/<path>`). A note also names the title, date, summary, and whether it is still a draft. A trip also says whether dates, photographs, and `draft` are final. Leave `draft: true` unless Jake asked for that change to go live.

Merging a file that is still `draft: true` does not publish it.
