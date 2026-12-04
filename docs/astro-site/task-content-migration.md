---
type: task
epic: astro-site    # removed by `wi new` when there is no parent epic
slug: content-migration
status: staged
branch: task/content-migration
worktree_path: /home/nathan/development/nathanhealea-com/nathanhealea-com-worktrees/task-content-migration
created: 2026-10-31
approved: 2026-12-01
commit_type:         # optional override for the release subject type (default: story=feat, bug=fix, task=chore)
version: 0.8.1
review_approved: 2026-12-04
pr:                  # set by `wi pr`
tag:                 # set by `wi release`; the tag sits on the branch's last commit
---

# Enter real content from source files

## Summary

Replace the placeholder entries with Nathan's real experience, projects, and about content, converted from the source files he provides into markdown that passes the schemas. After this, the site says true things about Nathan and nothing else.

## Context

Depends on `content-collections`. **Source (decided 2026-12-01):** the Hugo site on `main` is the source: `data/experience.yaml` (10 roles), `data/projects.yaml` (3 projects), and identity in `hugo.toml` `[params]`. Every statement traces to one of those three files or to Nathan's approval of this plan. No résumé PDF exists in the source, so none ships. This task adds no code beyond one integrity test, only content files.

**Design (revised 2026-11-23 for design system v2).** Copy now has to read well in specific slots and follow `design/VOICE.md`. Where each field lands:

- `about.headline` is the home status line, next to `location`, and the About lede. Keep it short, like "Software engineer, University of Oregon".
- `about.tagline` is the home lede under the display `h1`. One or two sentences in the voice of VOICE's example lede.
- The about body shows on both `/about/` and the home about block, so keep it short.
- `about.social` drives the footer, the home contact card and the header "Get in touch" button. A `mailto:` entry becomes the contact card's primary link. With no entries, the contact card and the button disappear.
- `featured: true` projects are home's "Selected work", shown in a two-column grid.
- The first 3 roles appear compact on home.

There is still no portrait field, so the portrait slot shows initials (see Out of scope).

## Scope

**In scope**

- One markdown file per role in `src/content/experience/`
- One markdown file per project in `src/content/projects/`
- The `about` entry: identity, bio, skills, education, social links
- The résumé PDF in `public/`, if Nathan supplies one
- Deleting the placeholder entries and placeholder PDF
- Moving the placeholder entries to `tests/fixtures/content/` as e2e fixtures, and pointing the e2e build and specs at them (decided 2026-12-04)

**Out of scope**

- Writing new copy Nathan has not supplied or approved (no invented bios, highlights, or project descriptions)
- Schema changes (if a field is missing, that goes back to `content-collections`)
- A portrait photo: needs a schema field and required alt text, a separate story
- Rewriting Nathan's copy to fit VOICE: violations are flagged to Nathan with a suggested fix, and he decides (R3 still holds)

## Requirements

- **R1** — Every role and project in the source files has exactly one content file, and the build passes.
- **R2** — No placeholder entry or placeholder file remains (`grep -ri placeholder src/content public` finds nothing).
- **R3** — Every factual statement in the content traces to a source file or to Nathan's written approval; nothing is invented.
- **R4** — No content includes student records, names of people served, or other FERPA-protected or personnel data; no home address or personal phone number.
- **R5** — The résumé PDF, if included, is tagged, has a document title, and passes a PDF accessibility check.
- **R6** — The full e2e suite passes against a build of the fixture content in `tests/fixtures/content/`, and the real-content build passes `npm run build`, typecheck, and unit tests. The content root comes from `CONTENT_ROOT` (default `./src/content`) and the build output from `ASTRO_OUT_DIR` (default `./dist`), so the e2e build lands in `dist-e2e/` and never overwrites the real `dist/`.
- **R7** — Content text (frontmatter strings and markdown bodies) follows VOICE mechanics: no em dash, no exclamation mark, and no word from VOICE's banned list.
- **R8** — `about.social` includes a `mailto:` entry for the home contact card, unless Nathan chooses not to publish an email address. The decision is recorded in the progress log.
- **R9** — The share image is re-rendered with the real name and headline (`node scripts/render-og.mjs`, from `seo`) if `seo` has landed.

## Acceptance criteria

- **AC1** (R1, R6) — Given the migrated content, when `npm run build && npm run test:e2e` runs, then both pass, `dist/` holds the real content, and the e2e run served the fixture build from `dist-e2e/`.
- **AC2** (R2) — Given the repo, when searched for "placeholder" under `src/content` and `public`, then no matches.
- **AC3** (R3) — Given the migration, when Nathan reviews the side-by-side mapping in the progress log, then he signs off.
- **AC4** (R5) — Given the résumé PDF, when checked with a PDF accessibility checker, then it reports no failures.
- **AC5** (R7) — Given the content files, when the voice check runs, then no file contains `—`, `!` or a banned word.
- **AC6** (R8, R9) — Given the migrated about entry, then a `mailto:` social entry exists or the log records Nathan's choice; given `seo` released, then `og-default.png` shows the real name.

## Test plan

| ID | Covers | Test | File | Asserts |
|----|--------|------|------|---------|
| T1 | R1, R6 | Full verify suite | — (verify commands) | Build, typecheck and unit pass on real content; e2e passes on the fixture build |
| T8 | R6 | `e2e reads the fixture content` | `tests/unit/content-integrity.test.ts` | The e2e content-root helper resolves to `tests/fixtures/content`, and that folder holds `placeholder-alpha` and `placeholder-beta` |
| T9 | R6 | `e2e builds into its own output folder` | `tests/unit/content-integrity.test.ts` | `astro.config.mjs` takes `outDir` from `ASTRO_OUT_DIR`; the Playwright web server env sets it to a folder other than `dist` (added at stage after a surviving mutant) |
| T2 | R2 | `no placeholder content ships` | `tests/unit/content-integrity.test.ts` | No file name under `src/content/**` or `public/`, and no text file's contents there, contain "placeholder" (case-insensitive) |
| T3 | R3 | Source mapping review | — (manual) | Progress log lists each content file with its source; Nathan approves |
| T4 | R4 | Privacy review | — (manual, `a11y-privacy-auditor` at stage) | No FERPA, personnel, or personal contact data in content |
| T5 | R5 | PDF accessibility check | — (manual) | Result recorded in progress log |
| T6 | R7 | `content follows voice mechanics` | `tests/unit/content-integrity.test.ts` | Every string and body under `src/content/**`: no `—`, no `!` outside code and URLs, no banned word (whole-word, case-insensitive; list copied from `design/VOICE.md`) |
| T7 | R8, R9 | Contact and share image check | — (manual) | Progress log records the `mailto:` decision and a look at the re-rendered share image |

**Not unit testable:** R3, R4, R5 need human review; see T3–T5. How the copy reads in its slots (tagline as hero lede, headline on the status line) is checked by screenshots of `/` and `/about/` at 1440 and 390px, recorded in the progress log for Nathan.

## Implementation plan

1. [x] Move placeholders to e2e fixtures: `CONTENT_ROOT` in the three loaders, `ASTRO_OUT_DIR` in `astro.config.mjs`, a shared content-root helper for the specs, `test:e2e` builds the fixtures into `dist-e2e/` first, `dist-e2e/` gitignored — touches `src/content.config.ts`, `astro.config.mjs`, `package.json`, `playwright.config.ts`, `.gitignore`, `tests/e2e/*.spec.ts`, `tests/fixtures/content/**` — tests T1, T8
2. [x] Add the content-integrity test with the voice check — touches `tests/unit/content-integrity.test.ts` — tests T2, T6
3. [x] Enter the about entry from `hugo.toml` — touches `src/content/about/about.md` — tests T1, T6
4. [x] Enter experience entries from source files — touches `src/content/experience/*.md` — tests T1
5. [x] Enter project entries from source files — touches `src/content/projects/*.md` — tests T1
6. [x] Delete the remaining placeholders from `src/content` and record the source mapping — touches `src/content/**/placeholder-*.md` — tests T2, T3, T4
7. [x] Re-render the share image and screenshot the real copy in place — touches `public/og-default.png` — tests T7
8. [x] Apply the review copy changes: "12 years shipping", "a team of 6", "build competitive decks" — touches `src/content/about/about.md`, `src/content/experience/american-express-2020-09.md`, `src/content/projects/budget-commander.md` — tests T1, T6

**Must not change:** Schemas, components, and pages. In the e2e specs only the content-root path changes; no assertion is loosened.

**High-risk steps:** None. (Content handling is sensitive under R4 but reversible.)

## Source mapping (proposed 2026-12-01; approving this plan approves it)

- **about** from `hugo.toml` `[params]`: `name` = `author` ("Nathan Healea"); `headline` = `headline` ("Full-Stack Software Engineer"); `tagline` = `tagline`; `location` = `location` ("Eugene, OR"); body = `heroSubtitle` with its first letter capitalized.
- **social** from `hugo.toml`: GitHub (`github`), LinkedIn (`linkedin`), Email (`mailto:contact@nathanhealea.com`). The address is already public on the live Hugo site, so publishing it adds no exposure (R8).
- **skills** grouped from the union of the `tech` lists in `data/experience.yaml` and `data/projects.yaml`: Languages, Frameworks, Cloud and data, Tools. Only the grouping is new; every item traces to a `tech` list.
- **education**: none in the source, so `education: []` and the About page omits the section. Nathan can supply it later.
- **resume**: none in the source, so the field is left out and R5 does not apply.
- **experience**: one file per role, all 10. `start`/`end` converted from "Mon YYYY" to `YYYY-MM`; the current role has no `end`. Highlights and tech copied verbatim, except the three em-dash fixes below.
- **projects**: all 3. `featured` as in the source (grimify, grimdark), which fills the two-column grid. `order` follows source order. `description` verbatim; no body, because the source has no write-up and R3 forbids inventing one.

**VOICE fixes (R7).** Three highlights and one project description contain an em dash. Proposed, wording otherwise unchanged:
- UO: "…retention policies — auditing data…" → "…retention policies: auditing data…"
- Maps: "…legacy React components — applying the DRY principle…" → "…legacy React components: applying the DRY principle…"
- American Express: "…six — feature work…" → "…six: feature work…"
- budget-commander: "…Budget Commander format — builds and validates…" → "…Budget Commander format: builds and validates…" (added 2026-12-04)

No banned words found in the source.

## Risks and open questions

- **Risk — stale copy.** `heroSubtitle` says "eleven years shipping", but the first role starts Mar 2014, which makes it twelve. It ships verbatim unless Nathan changes it at review.
- **Risk — headline vs. current role.** The headline is "Full-Stack Software Engineer"; the current title is Analyst Programmer II at the University of Oregon. Shipped as sourced.
- **Risk — content cache.** Switching `CONTENT_ROOT` between builds may reuse Astro's content-layer cache from the other root. Step 1 checks the e2e build shows only fixtures and the real build only real content; if not, the e2e build passes `--force`.
- **Risk — step size.** Step 4 adds 10 files. Acceptable for a content-only step.

## Progress log

- 2026-10-31 — Planned.
- 2026-11-23 — Revised for design system v2 and the new home page: field-to-slot guidance, VOICE mechanics check (R7, T6), `mailto:` contact entry (R8), share image re-render (R9, step 6); portrait photo moved to Out of scope.
- 2026-12-01 — Nathan chose the Hugo data on `main` as the source. Plan revised with the source mapping, VOICE fixes, and no résumé.
- 2026-12-01 — Plan approved.
- 2026-12-01 — Started implementation on branch task/content-migration at 75183ed.
- 2026-12-01 — Build paused before step 1. Two plan gaps. (1) R6 cannot hold as planned: the e2e suite reads src/content and asserts on fixture shapes the real content lacks: about.spec needs an education entry (education: [] fails), experience.spec needs a role with a body, projects.spec needs a project with a body, one without tech, and slugs placeholder-alpha/placeholder-beta with Context/Approach/Outcome h2s for the TOC tests. Fixing that means changing e2e tests or adding test fixtures, which the plan does not list. (2) A fourth em dash: the budget-commander description ('...Budget Commander format — builds and validates...') is not among the three planned VOICE fixes. Needs Nathan's decision on both.
- 2026-12-04 — LinkedIn tried as an extra source; the public view lacks titles, dates and descriptions, so the Hugo data stays the only source. Nathan accepted both copy risks as sourced.
- 2026-12-04 — Plan gaps resolved. E2E runs against the placeholders moved to tests/fixtures/content via CONTENT_ROOT and ASTRO_OUT_DIR (new step 1, T8, R6 revised). Fourth em-dash fix (budget-commander) added.
- 2026-12-04 — Step 1 done. The e2e build runs from the Playwright webServer with CONTENT_ROOT and ASTRO_OUT_DIR set, rather than a package.json script, so plain 'playwright test' stays self-contained; package.json unchanged.
- 2026-12-04 — Steps 2-6 done. Source mapping: about.md from hugo.toml [params] (author, headline, tagline, location, heroSubtitle capitalized as body; github, linkedin, email as social); skills grouped from the union of the experience and project tech lists; education [] and no resume. Experience: 10 files named <company>-<YYYY-MM>.md, one per data/experience.yaml role, checked field by field against the source with only the three planned em-dash fixes. Projects: grimify, grimdark, budget-commander from data/projects.yaml, checked against the source with only the budget-commander em-dash fix; order 1-3. mailto: contact@nathanhealea.com included (R8). Placeholders deleted; the e2e copy lives in tests/fixtures/content. --force dropped from the e2e build: a fixture build right after a real build showed only fixture entries.
- 2026-12-04 — Step 7 done. og-default.png re-rendered: 'Nathan Healea' over 'Full-Stack Software Engineer'. Screenshots of / and /about/ at 1440 and 390px (reduced motion; without it, full-page captures leave reveal sections blank) show the headline and location on the status line, the tagline as hero lede, grimify and grimdark in Selected work, the three latest roles, the about block, and the Email/GitHub/LinkedIn contact card. About page omits education as planned.
- 2026-12-04 — Cache check, reverse order: a real build right after an e2e build has only real projects in dist/ and no 'placeholder' anywhere in dist/. Both orders are clean without --force.
- 2026-12-04 — Stage review, cycle 1. Security: no findings. Privacy: no findings (R4 holds). A11y MED, verified: at 320px, / and /projects/ have scrollWidth 354 because the unbreakable title grimdark.nathanhealea.com widens the project card (WCAG 1.4.10). The fix belongs in src/components/ProjectItem.astro, which this plan says must not change: needs Nathan's call. Code review MED, verified, VOICE items not flagged at planning: 'craft' in the budget-commander description (VOICE requires 'built' over 'crafted'), 'Eleven years' in the about body and 'a team of six' in American Express (VOICE: digits for counts), 'managed users' in Providence (VOICE: 'people who use it' over 'users'; arguable, since these are accounts). Copy left unchanged pending Nathan's decision.
- 2026-12-04 — Review cycle 1 fixes. Nathan approved fixing reflow in this item: 5246d3d adds overflow-wrap: anywhere to the project title link (ProjectItem.astro) and the breadcrumb's current item ([slug].astro), plus fixture placeholder-gamma with a long hyphen-free hostname title so the e2e 320px checks cover it. Real build: every route is 320px wide at 320px. 448757d corrects the banned-list comment (code-review LOW). Proposed new bug, not fixed here: the BaseLayout reveal script decides 'already on screen' before web fonts load; when a font swap moves a reveal block across the fold, it fades in while visible. Seen on the fixture projects page with the footer at 918px before the swap and 859px after, in a 900px window; the real build's footer sits at 1114px and is unaffected. The gamma fixture's description is long to keep its footer clear of that edge. VOICE copy items stay open for Nathan.
- 2026-12-04 — Test audit: 14 of 15 mutants killed. The survivor (outDir hardcoded to dist: 78/78 e2e green while dist/ took the fixtures) is now caught by T9. T2 widened to file contents to match R2; the 'Placeholder copy.' mutant is now killed. Left for Nathan: banned-word matching is whole-word, so inflections ('crafted', 'Leveraged') pass.
- 2026-12-04 — First stage computed 0.7.1 from a stale origin/v10 (home-page 0.8.0 unpushed). Nathan approved pushing v10; the local stage commit was undone and the item re-staged.
- 2026-12-04 — Staged: verification passed; version 0.8.0 → 0.8.1; no changelog file.
- 2026-12-04 — Changes requested: Nathan: fix VOICE copy, then release. budget-commander 'craft competitive decks' -> 'build competitive decks'; about body 'Eleven years shipping' -> '12 years shipping' (stale and VOICE numerals); American Express 'a team of six' -> 'a team of 6'. Keep 'managed users' (accounts).
- 2026-12-04 — Resumed to address requested changes.
- 2026-12-04 — Step 8 added and done for the review changes; 'managed users' kept as Nathan decided. Re-staging.
- 2026-12-04 — Staged: verification passed; version 0.8.0 → 0.8.1; no changelog file.
- 2026-12-04 — Review approved.
