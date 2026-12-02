---
type: story
epic: astro-site    # removed by `wi new` when there is no parent epic
slug: home-page
status: staged
branch: story/home-page
worktree_path: /home/nathan/development/nathanhealea-com/nathanhealea-com-worktrees/story-home-page
created: 2026-10-31
approved: 2026-12-01
commit_type:         # optional override for the release subject type (default: story=feat, bug=fix, task=chore)
version: 0.8.0
review_approved: 2026-12-01
pr:                  # set by `wi pr`
tag:                 # set by `wi release`; the tag sits on the branch's last commit
---

# Home page

## Summary

Replace the placeholder `/` with the product-grade home page from the design pack: a display hero with a sample-data interface window, selected work, recent experience, an about block and a contact card. The contact card gives the header a "Get in touch" button on every page. For a mixed audience the page weights work and experience equally; its one accent button points at the work.

## Context

Depends on `experience-page` (`ExperienceItem`), `projects-pages` (`ProjectItem`), `about-page` (`initials`, `aboutFacts`, `ResumeLink`) and `product-grade-design` (tokens, shell, reveal). All released. Reuses those components instead of new markup.

**Design reference.** `design/DESIGN-SYSTEM.md` v2 and the home mockup on branch `design/product-grade` at `9abb610`, `public/mockups/product-grade/index.html` (styles in `style.css` beside it). Read it with `git show design/product-grade:public/mockups/product-grade/index.html`. The mockup's copy, projects, employers, numbers and contact details are placeholders and do not ship. Real copy comes from the `about`, `experience` and `projects` collections; the few fixed strings this page adds follow `design/VOICE.md`.

**Mapping from mockup to data.** Status line: `about.headline · about.location`. `h1`: `about.name` at `--text-display`. Lede: `about.tagline`. Selected work: `getFeaturedProjects()`. Experience: the first 3 of `getExperience()`. About block: `initials(about.name)` in the portrait slot, the about entry's body, `aboutFacts()`. Contact: `about.social`, with a `mailto:` entry first.

**Where it departs from the mockup, and why.**

- Header nav stays Experience, Projects, About (site routes). The mockup's Work/Experience/About anchors were a one-page demo.
- Work cards are copy-only `ProjectItem` cards in a two-column grid. A per-project interface view needs a schema field (follow-up story, see Out of scope).
- The "Sample data" label on the hero window stays visible at every width. The mockup hides it below 720px, which breaks the design system's rule that every interface window says so.
- The window's sidebar items are plain text, not `tabindex="-1"` links. Nothing in the window is focusable or looks clickable.
- No "Day to day" tech strip and no "What I work on" section. No collection holds that data, and inventing it breaks the copy rules.
- No experience lede ("Ten years…") and no work lede ("rebuilt views…"). Both make claims the data does not back.
- One résumé button (hero), not two. The experience block links to `/experience/` instead.
- The site footer stays as built in `product-grade-design`.

## Scope

**In scope**

- Hero: status line, `h1`, lede, accent and ghost buttons, the sample-data interface window
- Selected work: featured projects as `ProjectItem` cards, link to `/projects/`
- Experience: the 3 most recent roles in a compact `ExperienceItem` variant beside a sticky heading column, link to `/experience/`
- About block: portrait slot, bio, facts, link to `/about/`
- Contact card from `about.social`
- Header "Get in touch" button linking to `/#contact`

**Out of scope**

- Per-project interface views on work cards: needs an optional `visual` schema field and per-project components (follow-up story, as `product-grade-design` already proposed)
- Mockup "What I work on" capabilities and "Day to day" tech strip: no data source
- Real copy and a real portrait photo: `content-migration`
- `<title>`, meta description, Open Graph: `seo`
- ~~R2's link text "All experience" and R3's "All projects"~~ kept as R6 and R5 below; ~~R4 omit empty featured section~~ kept as R5; ~~R5 axe and 320px~~ kept as R11

## Requirements

- **R1** — `/` has exactly one `<h1>`, containing `about.name`. Above it a status line shows `about.headline` and `about.location`; below it a lede shows `about.tagline`.
- **R2** — The hero has at most one accent button, "View selected work", linking to `#work`. When no project is featured, it links to `/projects/` instead. When `about.resume` is set, a ghost `ResumeLink` sits beside it; otherwise no résumé link renders.
- **R3** — The hero shows an interface window built in HTML: a title bar with a mono path, sample rows in a `<table>` with header cells, and status chips that carry text labels. The text "Sample data" is visible in the window at every width from 320px up.
- **R4** — Nothing inside the interface window is focusable, and it contains no `<a>`, `<button>` or `tabindex`. It holds no person's name, no student or personnel data, no UO brand colors and no UO logos or system names. Decorative parts (the floating CI log card) are `aria-hidden="true"` and hidden below 720px.
- **R5** — A "Selected work" section (`<h2>`, `id="work"`) shows every featured project as a `ProjectItem` card in order, in two columns from 720px and one column below, and links to `/projects/` with the text "All projects". When no project is featured, the section is omitted.
- **R6** — An "Experience" section (`<h2>`, `id="experience"`) shows the first 3 roles from `getExperience()`, newest first, with an `<h3>` per role and no `details` disclosure, and links to `/experience/` with the text "All experience". From 1000px the heading column sticks below the header while the list scrolls.
- **R7** — An "About" section (`<h2>`, `id="about"`) shows a portrait slot with `initials(about.name)` (`aria-hidden`), the about entry's body, the facts from `aboutFacts()`, and a link to `/about/` with the text "More about me".
- **R8** — A contact section (`<h2>`, `id="contact"`) shows one link per `about.social` entry, with its label as visible text. A `mailto:` entry is listed first and styled as primary. When `about.social` is empty, the section is omitted.
- **R9** — When the contact section exists, the header on every page shows a primary button "Get in touch" linking to `/#contact`, after the theme toggle in tab order. When it does not, the button is not rendered.
- **R10** — At 320px the header keeps base-layout's guarantee: wordmark, toggle and "Get in touch" fit on the top row, all three nav links stay visible on the row below, and the page has no horizontal scroll.
- **R11** — `/` passes the axe helper in light and dark themes, reflows at 320px without horizontal scroll, shows every section's heading and text without JavaScript, and animates nothing under `prefers-reduced-motion: reduce`.
- **R12** — Fixed strings this page adds ("View selected work", "Selected work", "All projects", "Experience", "All experience", "About", "More about me", the contact heading and lede, "Get in touch", "Sample data") are sentence case, have no exclamation marks or em dashes, and use no word on VOICE's banned list.

## Acceptance criteria

- **AC1** (R1) — Given the placeholder about entry, when `/` loads, then there is one `h1`, its text is the entry's `name`, and the headline, location and tagline are visible.
- **AC2** (R2) — Given one featured project and no `resume`, when `/` loads, then "View selected work" links to `#work` and no résumé link exists. Given no featured projects, then it links to `/projects/`.
- **AC3** (R3) — Given `/` at 320px and 1440px, when it loads, then the hero window's "Sample data" text is visible and its table has `th` cells.
- **AC4** (R4) — Given the rendered window, then it contains no `a`, `button` or `[tabindex]`, and Tab from the last hero button moves focus past the window to the next section.
- **AC5** (R5) — Given one featured placeholder project, when `/` loads, then exactly one card appears in `#work` and "All projects" links to `/projects/`. Given none featured, when sections are selected, then there is no work section.
- **AC6** (R6) — Given more than 3 roles, when the selector runs, then exactly 3 are returned, newest first. Given the placeholder roles, when `/` loads, then each shows an `h3` and no `details`, and "All experience" links to `/experience/`.
- **AC7** (R7) — Given the placeholder about entry, when `/` loads, then `#about` shows the initials, the body text, "Based in" with the location, and "More about me" links to `/about/`.
- **AC8** (R8, R9) — Given a `mailto:` social entry listed second, when sorted, then it comes first. Given empty `social`, then no contact section and no header button render. Given the placeholder entry, then the header button on `/experience/` links to `/#contact`.
- **AC9** (R10) — Given a 320px viewport on `/` and `/experience/`, then the wordmark, toggle and "Get in touch" share one row, the three nav links are visible, and `scrollWidth` equals `clientWidth`.
- **AC10** (R11) — Given `/` in each theme, when axe runs, then zero violations; with JavaScript disabled, every section `h2` is visible; under reduced motion, no element has a running transition or animation.
- **AC11** (R12) — Given the fixed strings, then each passes the VOICE check (sentence case, no `!`, no `—`, no banned word).

## Test plan

Unit tests under Vitest (`tests/unit/*.test.ts`), components rendered with `experimental_AstroContainer` as `experience-item.test.ts` does. E2E under Playwright (`tests/e2e/*.spec.ts`) with `expectNoA11yViolations` from `tests/e2e/helpers/a11y.ts`.

| ID | Covers | Test | File | Asserts |
|----|--------|------|------|---------|
| T1 | R6 | `recentRoles takes the newest three` | `tests/unit/home.test.ts` | 5 roles → 3, newest first; 2 roles → 2; input not mutated |
| T2 | R5, R8 | `homeSections omits empty work and contact` | `tests/unit/home.test.ts` | Zero featured → no work section; empty social → no contact section and `showContact` false |
| T3 | R8 | `contactLinks puts email first` | `tests/unit/home.test.ts` | `mailto:` moves to the front and is marked primary; others keep their order; no `mailto:` → none primary |
| T4 | R2 | `workHref falls back to projects` | `tests/unit/home.test.ts` | Featured present → `#work`; none → `/projects/` |
| T5 | R6 | `compact variant drops details and steps heading down` | `tests/unit/experience-item.test.ts` | `compact` with `hasDetails` renders no `details`; role heading is `h3`; default render unchanged (`h2`, `details` present) |
| T6 | R3, R4 | `sample window is labelled and inert` | `tests/unit/sample-window.test.ts` | Renders "Sample data", a `table` with `th`; no `<a`, `<button`, `tabindex`; float card has `aria-hidden="true"`; no `#154733`/`#FEE123`, no "University of Oregon", "UO", "Duck" |
| T7 | R12 | `home copy follows voice` | `tests/unit/home.test.ts` | Each exported fixed string: sentence case, no `!`, no `—`, no banned word (list from `design/VOICE.md`) |
| T8 | R1, R2 | `home shows the hero` | `tests/e2e/home.spec.ts` | One `h1` equal to `name`; headline, location, tagline visible; "View selected work" → `#work`; no résumé link (placeholder has none) |
| T9 | R3, R4 | `hero window says sample data at every width` | `tests/e2e/home.spec.ts` | "Sample data" visible at 320 and 1440; Tab from the last hero button lands outside the window |
| T10 | R5 | `home shows selected work` | `tests/e2e/home.spec.ts` | Card count in `#work` equals featured count; two columns at 1440, one at 390; "All projects" → `/projects/` |
| T11 | R6 | `home shows recent experience` | `tests/e2e/home.spec.ts` | ≤3 roles, newest first, `h3` each, no `details`; "All experience" → `/experience/`; heading column `position: sticky` at 1440 |
| T12 | R7 | `home shows the about block` | `tests/e2e/home.spec.ts` | Initials, body text, "Based in" fact; "More about me" → `/about/` |
| T13 | R8 | `home shows contact links` | `tests/e2e/home.spec.ts` | One link per social entry with its label; `#contact` exists |
| T14 | R9, R10 | `header offers get in touch` | `tests/e2e/layout.spec.ts` | On every route the button links to `/#contact` and follows the toggle in tab order; at 320px it shares the wordmark's row and nav links stay visible; no horizontal scroll |
| T15 | R11 | `home is accessible and reflows` | `tests/e2e/home.spec.ts` | Axe clean (light and dark covered by `themes-a11y.spec.ts`, which already lists `/`); no horizontal scroll at 320; no-JS `h2`s visible; reduced motion runs nothing |
| T16 | — | `home page loads and is accessible` | `tests/e2e/smoke.spec.ts` | Kept; still passes against the new page |

**Not unit testable:** Fidelity to the mockup (spacing, type scale, window shadow, card rhythm) is checked by screenshots of `/` at 1440, 768 and 390px in both themes, critiqued against `design/DESIGN-SYSTEM.md` and the mockup, and recorded in the progress log. Same no-inspector fallback `base-layout` and `product-grade-design` used.

## Implementation plan

1. [x] Add the home selectors and fixed copy — touches `src/lib/home.ts`, `tests/unit/home.test.ts` — tests T1, T2, T3, T4, T7
2. [x] Add the compact variant to `ExperienceItem` (`compact` and `headingLevel` props) — touches `src/components/ExperienceItem.astro`, `tests/unit/experience-item.test.ts` — tests T5
3. [x] Build the sample-data interface window — touches `src/components/SampleWindow.astro`, `tests/unit/sample-window.test.ts` — tests T6
4. [x] Build the home page sections — touches `src/pages/index.astro`, `tests/e2e/home.spec.ts`, `tests/e2e/smoke.spec.ts` — tests T8, T9, T10, T11, T12, T13, T15, T16
5. [x] Add the header "Get in touch" button — touches `src/components/Header.astro`, `tests/e2e/layout.spec.ts` — tests T14
6. [x] Make the wordmark's accessible name contain its visible text at every width (WCAG 2.5.3) — touches `src/components/Header.astro`, `tests/e2e/layout.spec.ts` — review request
7. [x] Add an optional heading level to `ProjectItem` and use h3 in `#work` (WCAG 1.3.1) — touches `src/components/ProjectItem.astro`, `src/pages/index.astro`, `tests/unit/project-item.test.ts`, `tests/e2e/home.spec.ts` — review request

**Must not change:** `ExperienceItem` default rendering on `/experience/` (`h2`, details disclosure); `ProjectItem` markup; the content schemas in `src/content.config.ts`; the primary nav items; tokens in `src/styles/tokens.css` (new styles use existing tokens only, which `tokens.test.ts` enforces).

**High-risk steps:** None. No auth, data, deletion or secrets. Step 3 carries the FERPA constraint (sample data only), which T6 and review check.

## Risks and open questions

- **Decided (2026-11-23, Nathan) — `h1` is the name.** `name` is the display `h1` and `tagline` the lede, so no schema change. The mockup's statement-as-`h1` with an `intro` field was declined.
- **Decided (2026-11-23, Nathan) — hero window subject.** The accessibility audit dashboard from the mockup reflects real work. Build it with generic paths and invented numbers, labelled "Sample data" (R3, R4).
- **Decided (2026-11-23, Nathan) — contact copy.** Heading "Let's talk." Lede: "Have a role, a project, or a question about accessibility in your stack? Send me a note." No reply-time promise.
- **Proposed — N = 3** recent roles.
- **Risk — header crowding at 320px.** Wordmark, toggle and a ~120px button on one row is tight. If it doesn't fit, the fallback is a shorter label ("Contact"); T14 decides.
- **Risk — duplicated bio.** The about block repeats the About page's body. If the real bio runs long, `content-migration` may want a short home version; that would be a schema change and is not taken here.
- **Risk — sticky header over anchors.** `#work` and `#contact` targets sit under the 64px header. `product-grade-design` set `scroll-padding-top`; T14 and the screenshot pass check the header button's jump.

## Progress log

- 2026-10-31 — Planned.
- 2026-11-20 — Re-planned against design system v2 and the product-grade home mockup: added hero window, about block, contact card and header button (R2–R4, R7–R10, R12); old R1–R5 carried forward as R1, R5, R6, R11.
- 2026-11-23 — Nathan decided the open questions: name as h1, audit dashboard as hero window, contact lede without a reply promise.
- 2026-12-01 — Plan approved.
- 2026-12-01 — Started implementation on branch story/home-page at 5a7d833.
- 2026-12-01 — Steps 1-4 done. Step 2 needed a follow-up fix: a dynamic heading tag dropped the space before the company span and changed /experience/ markup; explicit h2/h3 branches restore it, with a unit test. Step 4 also touched tests/e2e/layout.spec.ts: the tall-window footer test no longer visits / (now taller than 1440px). smoke.spec.ts needed no change. The mockup branch design/product-grade (9abb610) is not in this clone, so the page follows DESIGN-SYSTEM.md and the doc's mapping.
- 2026-12-01 — Step 5 blocked on R10: at 320px the top row has 280px; wordmark 154 + toggle 44 + 'Get in touch' 120 + two 16px gaps = 350px. The planned 'Contact' fallback still needs ~293px with 8px gaps. Needs a decision before step 5 can finish.
- 2026-12-01 — Decided (2026-12-01, Nathan): below 400px the header wordmark shows only the NH mark; the name text is visually hidden (font-size 0) so the link's accessible name stays 'Nathan Healea'. Reason: at 320px neither 'Get in touch' nor 'Contact' fits beside the full wordmark and toggle in 280px. T14 kept as written.
- 2026-12-01 — Screenshot pass at 1440, 768, 390 and 320px in light and dark: hero window, two-column work grid, sticky experience heading, about block and contact card render with tokens only; 'Sample data' visible at every width; no overflow. A single featured card fills half the row at 1440 by design (two columns). Mockup itself unavailable for side-by-side comparison.
- 2026-12-01 — Staged: verification passed; version 0.6.0 → 0.7.0; no changelog file.
- 2026-12-01 — Changes requested: fix label-in-name on narrow wordmark and heading level of project titles under Selected work
- 2026-12-01 — Resumed to address requested changes.
- 2026-12-01 — Review changes requested by Nathan on 2026-12-01, added as steps 6 and 7: (6) wordmark accessible name must contain the visible text at every width, WCAG 2.5.3; (7) ProjectItem gets an optional heading level defaulting to h2, home #work uses h3, WCAG 1.3.1. Nathan's request authorizes changing ProjectItem despite the plan's must-not-change entry; /projects/ markup stays the same. Merged local v10 (seo release) into the branch; only conflict was the epic status table.
- 2026-12-01 — Steps 6 and 7 done. /projects/ body markup is byte-identical before and after (only ProjectItem's scoped CSS gained h3 selectors); the unit test pins the default render.
- 2026-12-01 — Staged: verification passed; version 0.7.0 → 0.8.0; no changelog file.
- 2026-12-01 — Review approved.
