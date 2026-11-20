---
type: story
epic: astro-site    # removed by `wi new` when there is no parent epic
slug: about-page
status: staged
branch: story/about-page
worktree_path: /Users/nhealea/Personal/Development/nathanhealea/nathanhealea-com-worktrees/story-about-page
created: 2026-10-31
approved: 2026-11-18
commit_type:         # optional override for the release subject type (default: story=feat, bug=fix, task=chore)
version: 0.6.0
review_approved: 2026-11-19
pr:                  # set by `wi pr`
tag:                 # set by `wi release`; the tag sits on the branch's last commit
---

# About page with résumé download

## Summary

Add `/about/`, rendering Nathan's bio, grouped skills, education, social links, and an optional résumé download, all from the single `about` entry, in the product-grade design. It gives a general audience the background that the experience list does not. It is also the last page the primary nav links to that does not exist yet.

## Context

Depends on `content-collections` (`getAbout()`, about schema), `base-layout`, and `product-grade-design` (released 2026-11-16 as v0.5.0), which set the tokens, shell, reveal motion and page-header pattern this page reuses. The Hugo site has no separate about page; identity lived in `hugo.toml` params.

**Design.** Build to `design/DESIGN-SYSTEM.md` v2 and the about section of the mockup on branch `design/product-grade` (`git show 9abb610:public/mockups/product-grade/index.html`, `#about`; styles in `style.css` under `/* About */`). Mockup copy is sample text and does not ship. Patterns to reuse from the shipped pages: the Experience page's sticky page header and the project cards' tech chips.

**What exists:** the about entry (`src/content/about/about.md`) is placeholder content with `name`, `headline`, `tagline`, `location`, `social`, `skills` (two groups), `education` (one entry) and a one-paragraph body; `resume` is unset. The schema already validates `resume` as a site path. Nav already links to `/about/`; `tests/e2e/layout.spec.ts` skips `/about/` in "nav marks current section" until this page exists, with a comment saying so.

**Design (revised 2026-11-16 by `product-grade-design`).** Build to `design/DESIGN-SYSTEM.md` v2 and the about section of the mockup on branch `design/product-grade` (`public/mockups/product-grade/index.html`, `#about`): a portrait slot beside the bio (a placeholder showing initials until a photo exists), the bio in `--color-ink-2` at 18px, and a three-cell facts grid. Skills render as chips, education and social links as plain lists. The page header follows the Experience and Projects pattern (`h1` at `--text-section` with a muted lede). The résumé link is a ghost button.

## Scope

**In scope**

- `/about/` in `BaseLayout`: portrait slot, name, headline, bio, a facts grid, skills, education, social links, résumé link
- A build-time helper that reads the résumé file's format and size
- Removing the `/about/` skip in `layout.spec.ts` and adding `/about/` to the route lists in `layout.spec.ts` and `themes-a11y.spec.ts`

**Out of scope**

- Producing the résumé PDF (Nathan supplies it, through `content-migration`)
- A real headshot (no `image` field yet; see open questions)
- Real bio, skills and education text (`content-migration`)
- Shipping a placeholder PDF (see Risks)

## Requirements

- **R1** — `/about/` has one `h1` with the about entry's `name`, a lede with `headline`, and the rendered markdown bio.
- **R2** — A portrait slot shows the initials of `name` as decoration (`aria-hidden`), with no text claiming a photo is coming. At ≥1000px it sits in a left column beside the text; narrower, above it.
- **R3** — A facts list (`dl`) shows "Based in" with `location` and "Studied" with the first education entry's credential and school. A fact with no value is omitted.
- **R4** — Skills render under one `h2` "Skills", with an `h3` per group and that group's items as a list of chips.
- **R5** — Education renders under an `h2` "Education": school, credential, and year when present.
- **R6** — Social links from `social` render under an `h2` "Elsewhere", each link named by its label.
- **R7** — When `resume` is set, a link appears whose visible text states the format and size ("Download résumé (PDF, 92 KB)"), computed at build time. When unset, no link renders.
- **R8** — If `resume` points to a file that does not exist in `public/`, the build fails naming the path.
- **R9** — Sections reveal on scroll like the other pages, and all content is visible without JavaScript.
- **R10** — The page has zero axe violations in light and dark, reflows at 320px with no horizontal scroll, and the About nav link is marked current.

## Acceptance criteria

- **AC1** (R1) — Given the placeholder about entry, when `/about/` loads, then `h1` equals its `name` and the lede equals its `headline`.
- **AC2** (R2) — Given `name: Placeholder Name`, when the page loads, then the portrait shows "PN", hidden from assistive technology, left of the `h1` at 1280px and above it at 390px.
- **AC3** (R3) — Given the placeholder entry, when the page loads, then the facts list has "Based in: Placeholder City" and "Studied: Placeholder Degree, Placeholder University".
- **AC4** (R4) — Given two skill groups, when the page loads, then there are two `h3`s under "Skills", each followed by a list of its items.
- **AC5** (R7) — Given `resume` unset, when built, then no résumé link renders; given a present file, the helper returns its format and size in KB.
- **AC6** (R8) — Given `resume: /missing.pdf`, when the helper runs, then it throws naming `/missing.pdf`.
- **AC7** (R10) — Given `/about/`, when axe runs in light and dark, then zero violations; and the Primary nav's About link has `aria-current="page"`.

## Test plan

| ID | Covers | Test | File | Asserts |
|----|--------|------|------|---------|
| T1 | R7, R8 | `resumeLinkInfo` | `tests/unit/resume.test.ts` | Pure helper over a public dir: unset → null; missing file → throws naming the path; present file (fixture written to a temp dir) → `{ format: 'PDF', sizeKb }` with size rounded up |
| T2 | R2 | `initials` | `tests/unit/about.test.ts` | First letters of the first and last words, uppercased; one word → one letter |
| T3 | R1, R3, R4, R5, R6 | `about page renders sections` | `tests/e2e/about.spec.ts` | `h1` and lede text from the entry; facts `dt`/`dd` pairs; Skills `h2` then one `h3` and list per group; Education and Elsewhere `h2`s with the entry's values; no résumé link while `resume` is unset |
| T4 | R2 | `portrait sits beside then above` | `tests/e2e/about.spec.ts` | Initials text, `aria-hidden="true"`; at 1280px portrait right edge ≤ `h1` left; at 390px portrait bottom ≤ `h1` top |
| T5 | R9 | `about content is visible without JS` | `tests/e2e/about.spec.ts` | `javaScriptEnabled: false`: every `[data-reveal]` has opacity 1; at least one exists |
| T6 | R10 | Route lists and nav | `tests/e2e/layout.spec.ts`, `tests/e2e/themes-a11y.spec.ts` | `/about/` added to `EVERY_ROUTE` and the theme sweep; the `/about/` skip removed from "nav marks current section" |

**Not unit testable:** Visual fidelity to the mockup. Verified by screenshots at 1440, 768 and 390px in both themes, recorded in the progress log.

## Implementation plan

1. [x] Write the résumé and initials helpers — touches `src/lib/resume.ts`, `src/lib/about.ts`, `tests/unit/resume.test.ts`, `tests/unit/about.test.ts` — tests T1, T2
2. [x] Build the about page — touches `src/pages/about.astro`, `tests/e2e/about.spec.ts` — tests T3, T4, T5
3. [x] Add `/about/` to the shared route sweeps and drop the nav-test skip — touches `tests/e2e/layout.spec.ts`, `tests/e2e/themes-a11y.spec.ts` — tests T6

**Must not change:** About schema field names and types; `getAbout()`; shell components and tokens (reuse, do not restyle); URL `/about/`.

**High-risk steps:** None.

## Risks and open questions

- **Proposed — no placeholder PDF.** The old plan shipped `public/resume-placeholder.pdf`. A linked PDF is content under WCAG 2.1 AA (tagged, real text, a title), and a placeholder résumé on a live site reads as broken. The helper is tested against a temporary fixture file instead, and the page renders no link until Nathan's real PDF lands in `content-migration`.
- **Proposed — facts from the schema only.** The mockup's facts ("Focus", "Standard") are not in the schema. "Based in" and "Studied" come from existing fields; adding others means a schema change, which is out of scope.
- **Proposed — initials, no "photo coming soon".** The user asked for a photo slot for later. Initials hold the space without telling visitors something is missing. A photo needs an `image` field with required alt text: a follow-up story.
- **Proposed — "Elsewhere" for social links.** The footer already lists them; repeating them here with a heading keeps the page complete for people who read top to bottom. Nathan may prefer to drop the section.
- **Open — résumé PDF accessibility and privacy.** When supplied: tagged PDF, logical reading order, real text, document title; no home address or personal phone number. Checked in `content-migration`.
- **Risk — résumé size at build.** The helper reads `public/` with `node:fs` at build time; Astro static builds run in Node, so this works for `astro build` and `astro dev`. It would not work in an edge runtime, which this site does not use.

## Progress log

- 2026-10-31 — Planned.
- 2026-11-17 — Revised for the product-grade design: portrait slot, facts list, chips, Elsewhere section, reveal and both-theme checks; no placeholder PDF; route sweeps take `/about/`.
- 2026-11-18 — Plan approved.
- 2026-11-18 — Started implementation on branch story/about-page at 8d90aee.
- 2026-11-18 — Rebased the unpushed branch onto local v10 (f1ac48b); wi start had cut it from origin/v10, which lacks the unpushed v0.5.0 release.
- 2026-11-18 — Step 2: R8 checked by hand — resume: /missing.pdf fails the build naming the path; a 94,000-byte /resume.pdf renders 'Download résumé (PDF, 92 KB)'. Both edits reverted.
- 2026-11-18 — Step 3: the theme sweep caught the initials in line-strong failing contrast; switched to muted (separate fix commit). Full verify green: typecheck, build, 82 unit, 61 e2e.
- 2026-11-18 — Screenshots at 1440, 768, 390 in light and dark checked against the mockup; fixed education rows stopping at the 68ch measure and tightened section gaps. Full verify green.
- 2026-11-19 — Review: fixed h1 size, ghost résumé button, résumé path containment/dir/extension checks, empty section guards; audit gaps closed with 1000/999px layout checks, dir.pdf test, aboutFacts helper and ResumeLink component tests. Second review cycle ran before the two refactors; they were verified by tests and a hand build.
- 2026-11-19 — Staged: verification passed; version 0.4.0 → 0.5.0; no changelog file.
- 2026-11-19 — Review approved.
- 2026-11-19 — Changes requested: re-stage: v0.5.0 was taken by product-grade-design; bump to next version
- 2026-11-19 — Resumed to address requested changes.
- 2026-11-19 — Staged: verification passed; version 0.4.0 → 0.5.0; no changelog file.
- 2026-11-19 — Changes requested: re-stage after pushing v10: bump from 0.5.0
- 2026-11-19 — Resumed to address requested changes.
- 2026-11-19 — Staged: verification passed; version 0.5.0 → 0.6.0; no changelog file.
- 2026-11-19 — Review approved.
