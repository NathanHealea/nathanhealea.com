---
type: task
epic: astro-site    # removed by `wi new` when there is no parent epic
slug: content-migration
status: in-progress
branch: task/content-migration
worktree_path: /home/nathan/development/nathanhealea-com/nathanhealea-com-worktrees/task-content-migration
created: 2026-10-31
approved: 2026-12-01
commit_type:         # optional override for the release subject type (default: story=feat, bug=fix, task=chore)
version:             # set by `wi stage`
review_approved:     # set by `wi accept`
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
- **R6** — All pages still pass the full e2e suite with real content.
- **R7** — Content text (frontmatter strings and markdown bodies) follows VOICE mechanics: no em dash, no exclamation mark, and no word from VOICE's banned list.
- **R8** — `about.social` includes a `mailto:` entry for the home contact card, unless Nathan chooses not to publish an email address. The decision is recorded in the progress log.
- **R9** — The share image is re-rendered with the real name and headline (`node scripts/render-og.mjs`, from `seo`) if `seo` has landed.

## Acceptance criteria

- **AC1** (R1, R6) — Given the migrated content, when `npm run build && npm run test:e2e` runs, then both pass.
- **AC2** (R2) — Given the repo, when searched for "placeholder" under `src/content` and `public`, then no matches.
- **AC3** (R3) — Given the migration, when Nathan reviews the side-by-side mapping in the progress log, then he signs off.
- **AC4** (R5) — Given the résumé PDF, when checked with a PDF accessibility checker, then it reports no failures.
- **AC5** (R7) — Given the content files, when the voice check runs, then no file contains `—`, `!` or a banned word.
- **AC6** (R8, R9) — Given the migrated about entry, then a `mailto:` social entry exists or the log records Nathan's choice; given `seo` released, then `og-default.png` shows the real name.

## Test plan

| ID | Covers | Test | File | Asserts |
|----|--------|------|------|---------|
| T1 | R1, R6 | Full verify suite | — (verify commands) | Build, typecheck, unit, and e2e pass on real content |
| T2 | R2 | `no placeholder content ships` | `tests/unit/content-integrity.test.ts` | Reads `src/content/**` and `public/` file names; none contain "placeholder" (case-insensitive) |
| T3 | R3 | Source mapping review | — (manual) | Progress log lists each content file with its source; Nathan approves |
| T4 | R4 | Privacy review | — (manual, `a11y-privacy-auditor` at stage) | No FERPA, personnel, or personal contact data in content |
| T5 | R5 | PDF accessibility check | — (manual) | Result recorded in progress log |
| T6 | R7 | `content follows voice mechanics` | `tests/unit/content-integrity.test.ts` | Every string and body under `src/content/**`: no `—`, no `!` outside code and URLs, no banned word (whole-word, case-insensitive; list copied from `design/VOICE.md`) |
| T7 | R8, R9 | Contact and share image check | — (manual) | Progress log records the `mailto:` decision and a look at the re-rendered share image |

**Not unit testable:** R3, R4, R5 need human review; see T3–T5. How the copy reads in its slots (tagline as hero lede, headline on the status line) is checked by screenshots of `/` and `/about/` at 1440 and 390px, recorded in the progress log for Nathan.

## Implementation plan

1. [ ] Add the content-integrity test with the voice check — touches `tests/unit/content-integrity.test.ts` — tests T2, T6
2. [ ] Enter the about entry from `hugo.toml` — touches `src/content/about/about.md` — tests T1, T6
3. [ ] Enter experience entries from source files — touches `src/content/experience/*.md` — tests T1
4. [ ] Enter project entries from source files — touches `src/content/projects/*.md` — tests T1
5. [ ] Delete placeholders and record the source mapping — touches `src/content/**/placeholder-*.md` — tests T2, T3, T4
6. [ ] Re-render the share image and screenshot the real copy in place — touches `public/og-default.png` — tests T7

**Must not change:** Schemas, components, and pages.

**High-risk steps:** None. (Content handling is sensitive under R4 but reversible.)

## Source mapping (proposed 2026-12-01; approving this plan approves it)

- **about** from `hugo.toml` `[params]`: `name` = `author` ("Nathan Healea"); `headline` = `headline` ("Full-Stack Software Engineer"); `tagline` = `tagline`; `location` = `location` ("Eugene, OR"); body = `heroSubtitle` with its first letter capitalized.
- **social** from `hugo.toml`: GitHub (`github`), LinkedIn (`linkedin`), Email (`mailto:contact@nathanhealea.com`). The address is already public on the live Hugo site, so publishing it adds no exposure (R8).
- **skills** grouped from the union of the `tech` lists in `data/experience.yaml` and `data/projects.yaml`: Languages, Frameworks, Cloud and data, Tools. Only the grouping is new; every item traces to a `tech` list.
- **education**: none in the source, so `education: []` and the About page omits the section. Nathan can supply it later.
- **resume**: none in the source, so the field is left out and R5 does not apply.
- **experience**: one file per role, all 10. `start`/`end` converted from "Mon YYYY" to `YYYY-MM`; the current role has no `end`. Highlights and tech copied verbatim, except the three em-dash fixes below.
- **projects**: all 3. `featured` as in the source (grimify, grimdark), which fills the two-column grid. `order` follows source order. `description` verbatim; no body, because the source has no write-up and R3 forbids inventing one.

**VOICE fixes (R7).** Three highlights contain an em dash. Proposed, wording otherwise unchanged:
- UO: "…retention policies — auditing data…" → "…retention policies: auditing data…"
- Maps: "…legacy React components — applying the DRY principle…" → "…legacy React components: applying the DRY principle…"
- American Express: "…six — feature work…" → "…six: feature work…"

No banned words found in the source.

## Risks and open questions

- **Risk — stale copy.** `heroSubtitle` says "eleven years shipping", but the first role starts Mar 2014, which makes it twelve. It ships verbatim unless Nathan changes it at review.
- **Risk — headline vs. current role.** The headline is "Full-Stack Software Engineer"; the current title is Analyst Programmer II at the University of Oregon. Shipped as sourced.
- **Risk — step size.** Step 3 adds 10 files. Acceptable for a content-only step.

## Progress log

- 2026-10-31 — Planned.
- 2026-11-23 — Revised for design system v2 and the new home page: field-to-slot guidance, VOICE mechanics check (R7, T6), `mailto:` contact entry (R8), share image re-render (R9, step 6); portrait photo moved to Out of scope.
- 2026-12-01 — Nathan chose the Hugo data on `main` as the source. Plan revised with the source mapping, VOICE fixes, and no résumé.
- 2026-12-01 — Plan approved.
- 2026-12-01 — Started implementation on branch task/content-migration at 75183ed.
