# Adding a note

On-site notes are not published. `/notes` redirects to [Medium](https://medium.com/@jakerutter), and these files are not rendered. Keep the MDX in the repo. Do not link it from a page, the sitemap, or a feed unless Jake asks to bring notes back on the site.

Notes are MDX files in the repo. There is no CMS. Copy the template and open a pull request.

1. Copy `content/notes/_template.mdx` to `content/notes/<slug>.mdx`.
2. The filename is the slug. `content/notes/having-fun-with-grokbot.mdx` would be `/notes/having-fun-with-grokbot`, which redirects to Medium and does not render the file. Use lowercase kebab-case. Do not put the date in the filename. Files that start with `_` are ignored.
3. Fill the frontmatter. `title`, `date`, `summary`, `tags`, and `draft` are required. `date` is the day the note was added. The build fails if one is missing or the wrong type.

```yaml
---
title: Title of the note
date: "2026-11-01"          # the day the note was added. YYYY-MM-DD, quoted so it stays a string
summary: One or two sentences for the index, the RSS feed, and the social card.
tags:                       # lowercase, hyphenated when a tag is more than one word
  - technology
draft: true                 # true hides it on production; false publishes it
cover: /note-covers/title-of-the-note.svg
coverAlt: What the illustration shows.
# updated: "2026-11-02"     # optional revision day; the page then also shows “Updated …”
# image: ./images/example.png  # optional; the generated social card does not read this
---
```

4. Add an illustrated SVG cover at `public/note-covers/<slug>.svg` and point `cover` at `/note-covers/<slug>.svg`. Every new note ships with that file and with `coverAlt`. Draw it in the site’s style: flat shapes on a 1200×750 canvas, using the Lab palette (navy `#0A1045`, cyan `#00C2D1`, yellow `#F9E900`, peach `#F6AF65`, pink `#ED33B9`) with paper `#F3EEE6`, Thames `#1E4A42`, and clay `#C45C32`. Match the covers already in `public/note-covers/`. The notes index uses it on the card. The note page shows the title, the added date, and the tags, then the cover. The social card uses that picture. `coverAlt` describes the drawing. The build fails if the file is missing, the path leaves `public/`, or `coverAlt` is set on its own. Without `cover`, the index draws a colour pattern from the title and tags. A new note still includes the SVG.

5. Write the body in Markdown (headings, paragraphs, lists, links). Images used by a note go in `content/notes/images/` and are referenced with a relative path. The body is set in Source Serif 4.
6. Leave `draft: true`. The file is not shown on the site, in `/feed.xml`, or in `/sitemap.xml`.
7. Open a pull request. Include the title, date, summary, and that it is not published on the site. Run `npm run lint`, `npm run typecheck`, and `npm run build` before pushing. Skip screenshots. When the Vercel preview deploy is ready, add the preview URL of each changed page. `/notes/<slug>` on that preview redirects to Medium.
8. Setting `draft: false` does not publish the note on the site while the Medium redirect is in place.

Write about technology, the apps, or something Jake is exploring. Do not invent biographical facts. If a sentence needs a personal claim that is not already on the site, mark it as a placeholder or ask.

A request for `/notes/tag/<tag>` redirects to Medium.
