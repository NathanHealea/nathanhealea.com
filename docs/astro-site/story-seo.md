---
type: story
epic: astro-site    # removed by `wi new` when there is no parent epic
slug: seo
status: staged
branch: story/seo
worktree_path: /home/nathan/development/nathanhealea-com/nathanhealea-com-worktrees/story-seo
created: 2026-10-31
approved: 2026-12-01
commit_type:         # optional override for the release subject type (default: story=feat, bug=fix, task=chore)
version: 0.7.0
review_approved: 2026-12-01
pr:                  # set by `wi pr`
tag:                 # set by `wi release`; the tag sits on the branch's last commit
---

# SEO metadata, sitemap, and structured data

## Summary

Give every page the metadata search engines and link previews need: unique titles, descriptions, canonical URLs, Open Graph and Twitter card tags, a sitemap, `robots.txt`, and Person structured data. Done once in the layout, so every current and future page gets it.

## Context

Depends on `base-layout` (the `title` / `description` prop contract) and reads identity from the `about` entry (`content-collections`). `astro.config.mjs` already sets `site: 'https://nathanhealea.com'` (`astro-scaffold`). The Hugo site set a description, author, and keyword list in `hugo.toml`; `meta keywords` is not carried over because major search engines ignore it.

**Design (revised 2026-11-23 for design system v2).** Every page already passes `title` and `description` to `BaseLayout`, which renders them (tested by `layout renders the page title and description`). The share image follows `design/DESIGN-SYSTEM.md` v2: `--color-bg` light ground (#fbfbfa), the "NH" mark, the name in Geist 600 at `--color-ink`, the headline in `--color-muted`, and one `--color-accent` (#2b59ff) element. Banned there and here: gradients, UO green and yellow, emoji, screenshots. Copy follows `design/VOICE.md`, which bans em dashes, so Hugo's "Nathan Healea — Full-Stack Software Engineer" title does not carry over. `home-page` is rewriting `src/pages/index.astro` at the same time, so this item puts the Person JSON-LD in `Seo.astro` (emitted on `/` only) and does not touch `index.astro`. `about.social` allows `mailto:` links (the home contact card uses one), and those are not profiles, so they stay out of `sameAs`.

## Scope

**In scope**

- `Seo.astro` component rendered by `BaseLayout`
- Per-page title and description for every route, including project detail pages from frontmatter
- Default social share image, built from an HTML source in the v2 design and rendered to PNG with Playwright (already a dev dependency)
- `@astrojs/sitemap` integration and `robots.txt`
- Person JSON-LD on `/`, emitted by `Seo.astro`

**Out of scope**

- Analytics, Search Console verification tags (need Nathan's accounts)
- Per-project generated OG images

## Requirements

- **R1** — Every page has `<title>` in the form `<Page> | <about.name>` (home: `<about.name> | <about.headline>`), unique across the site, with no em dash.
- **R2** — Every page has a `meta name="description"` of 50–160 characters. Project pages use the project `description`, truncated at a word boundary if longer.
- **R3** — Every page has `link rel="canonical"` with the absolute `https://nathanhealea.com` URL ending in `/`.
- **R4** — Every page has `og:title`, `og:description`, `og:url`, `og:type`, `og:image` (absolute), `og:image:alt`, and `twitter:card="summary_large_image"`.
- **R5** — The build emits `sitemap-index.xml` listing every page except the 404, and `robots.txt` allowing all crawlers and referencing the sitemap.
- **R6** — `/` contains one `application/ld+json` block of `@type: Person` with `name`, `jobTitle` (headline), `url`, and `sameAs` (the `https` social URLs; `mailto:` entries excluded), and it parses as valid JSON. No other page has one.
- **R7** — The 404 page has `meta name="robots" content="noindex"`.
- **R8** — `public/og-default.png` is 1200×630, rendered from `design/og-default.html`. The source uses only v2 colors (no gradient, no #154733 or #FEE123), self-hosted Geist from `public/fonts/` and no external request, and shows the name and headline. `og:image:alt` reads "{name}, {headline}".

## Acceptance criteria

- **AC1** (R1) — Given every built page, when titles are collected, then there are no duplicates.
- **AC2** (R2, R3, R4) — Given any page, when its head is inspected, then every listed tag is present with a non-empty value and absolute URLs.
- **AC3** (R5) — Given `dist/`, when built, then `sitemap-index.xml` and `robots.txt` exist and the sitemap does not list `/404`.
- **AC4** (R6) — Given `/`, when the JSON-LD is parsed, then `@type` is `Person` and `sameAs` matches the `https` `about.social` URLs. Given a `mailto:` social entry, then it is not in `sameAs`.
- **AC5** (R8) — Given `public/og-default.png`, when its header is read, then it is 1200×630. Given `design/og-default.html`, then it has no gradient, no banned color and no `http` URL.

## Test plan

| ID | Covers | Test | File | Asserts |
|----|--------|------|------|---------|
| T1 | R1 | `titles are unique` | `tests/e2e/seo.spec.ts` | Visit every route from the sitemap; collect titles; no duplicates; format matches |
| T2 | R2 | `buildDescription truncates at word boundary` | `tests/unit/seo.test.ts` | 200-char input → ≤160 chars ending on a whole word; short input unchanged |
| T3 | R2, R3, R4 | `every page has full meta` | `tests/e2e/seo.spec.ts` | For each route: description length 50–160, canonical absolute with trailing slash, all OG/Twitter tags present |
| T4 | R5 | `sitemap and robots are emitted` | `tests/e2e/seo.spec.ts` | Fetch `/sitemap-index.xml` and `/robots.txt`; robots references sitemap; no 404 URL in sitemap |
| T5 | R6 | `home has Person JSON-LD` | `tests/e2e/seo.spec.ts` | Parse block; check fields against the about entry |
| T6 | R7 | `404 is noindex` | `tests/e2e/seo.spec.ts` | Meta robots on 404 |
| T7 | R6 | `buildPerson drops mailto from sameAs` | `tests/unit/seo.test.ts` | Social with one `https` and one `mailto:` → `sameAs` has only the `https` URL; `jobTitle` is the headline |
| T8 | R8 | `share image matches the design` | `tests/unit/og-image.test.ts` | PNG IHDR width 1200, height 630; HTML source has no `gradient`, no `#154733`/`#FEE123` (any case), no `http://` or `https://` |
| T9 | R1 | `buildTitle formats page and home titles` | `tests/unit/seo.test.ts` | `About` → `About | {name}`; home → `{name} | {headline}`; no `—` in either |

**Not unit testable:** Link-preview rendering on real platforms; verified manually with a preview URL after `cloudflare-deploy` and recorded there. The share image's look is checked by eye against the v2 design and recorded in the progress log.

## Implementation plan

1. [x] Write `buildTitle`, `buildDescription` and `buildPerson` helpers — touches `src/lib/seo.ts`, `tests/unit/seo.test.ts` — tests T2, T7, T9
2. [x] Build `Seo.astro` with the Person JSON-LD on `/`, wire it into `BaseLayout`, and pass page-specific props from every page except `index.astro` — touches `src/components/Seo.astro`, `src/layouts/BaseLayout.astro`, `src/pages/**/*.astro`, `tests/e2e/seo.spec.ts` — tests T1, T3, T5, T6
3. [x] Add the sitemap integration and `robots.txt` — touches `astro.config.mjs`, `package.json`, `package-lock.json`, `public/robots.txt` — tests T4
4. [x] Build the share image source and render it — touches `design/og-default.html`, `scripts/render-og.mjs`, `public/og-default.png`, `tests/unit/og-image.test.ts` — tests T8

**Must not change:** `BaseLayout` prop names `title` and `description`.

**High-risk steps:** None.

## Risks and open questions

- **New dependency.** `@astrojs/sitemap`. Approving this plan approves it. The alternative is a hand-written sitemap endpoint (no dependency, more code).
- ~~**Open — share image.**~~ **Proposed — share image.** The agent builds it from the v2 design (R8): light ground, NH mark, name, headline, one accent rule. A light-ground image reads on both light and dark preview cards. It shows placeholder name and headline until `content-migration` lands, so it is re-rendered there (`node scripts/render-og.mjs`). Nathan to confirm the layout from the screenshot in the progress log.
- ~~**Open — title format.**~~ **Proposed — title format.** `<Page> | Nathan Healea`, home `Nathan Healea | <headline>`. Hugo's em dash is out under VOICE.
- **Risk — conflict with `home-page`.** Both items change how `/` renders. Keeping the JSON-LD in `Seo.astro` and leaving `index.astro` alone avoids a merge conflict. Whichever lands second re-runs `seo.spec.ts` against the other's home page.
- **Verify at build time.** Current `@astrojs/sitemap` output file names and options; check docs.astro.build.

## Progress log

- 2026-10-31 — Planned.
- 2026-11-23 — Revised for design system v2: share image spec and render step (R8, T8), `mailto:` out of `sameAs` (T7), title helper test (T9), JSON-LD moved into `Seo.astro` so `index.astro` is left to `home-page`; share image and title format moved from open to proposed.
- 2026-12-01 — Plan approved.
- 2026-12-01 — Started implementation on branch story/seo at 5a7d833.
- 2026-12-01 — Steps 1-2 done. Step 2 route list comes from the content files, not the sitemap, because the sitemap lands in step 3; T4 checks the sitemap lists the same routes. Updated the home and 404 title assertions in layout.spec.ts to the R1 format.
- 2026-12-01 — Steps 1-4 done. Share image rendered from design/og-default.html with the placeholder about entry: NH mark top left, name in Geist 600 ink, 96px accent rule, headline in muted, on #fbfbfa. Nathan to confirm the layout from public/og-default.png; re-render in content-migration.
- 2026-12-01 — Staged: verification passed; version 0.6.0 → 0.7.0; no changelog file.
- 2026-12-01 — Review approved.
