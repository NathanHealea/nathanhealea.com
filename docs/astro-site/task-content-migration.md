---
type: task
epic: astro-site    # removed by `wi new` when there is no parent epic
slug: content-migration
status: planned      # planned | in-progress | changes-requested | staged | released
branch: task/content-migration
worktree_path:       # set by `wi start`
created: 2026-10-31
approved:            # set by `wi approve`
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

Depends on `content-collections`. **Blocked:** the source files have not been supplied. The Hugo site on `main` has `data/experience.yaml`, `data/projects.yaml`, and identity in `hugo.toml`; whether those are a source, a cross-check, or ignored is an open question. This task adds no code beyond one integrity test, only content files and a résumé PDF.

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
2. [ ] Enter the about entry and résumé from source files — touches `src/content/about/about.md`, `public/resume.pdf` — tests T5
3. [ ] Enter experience entries from source files — touches `src/content/experience/*.md` — tests T1
4. [ ] Enter project entries from source files — touches `src/content/projects/*.md` — tests T1
5. [ ] Delete placeholders and record the source mapping — touches `src/content/**/placeholder-*.md`, `public/resume-placeholder.pdf` — tests T2, T3, T4
6. [ ] Re-render the share image and screenshot the real copy in place — touches `public/og-default.png` — tests T7

**Must not change:** Schemas, components, and pages.

**High-risk steps:** None. (Content handling is sensitive under R4 but reversible.)

## Risks and open questions

- **Blocker — source files.** Nathan to supply the path(s): résumé, LinkedIn export, notes.
- **Open — Hugo data.** Use `main`'s `data/*.yaml` as a source, as a cross-check against the new files, or not at all?
- **Open — which projects.** Hugo lists several projects. Are all of them on the new site, and which are featured?
- **Open — featured projects.** Home shows featured projects in two columns, so an even count (2 or 4) fills the grid. Nathan picks.
- **Open — public email.** Publishing an address in a `mailto:` link invites spam. Options: a forwarding alias, or no email and the contact card lists profiles only (R8).
- **Risk — voice check vs. real copy.** Résumé text often uses em dashes and banned words ("leverage", "robust"). T6 fails on them by design; the fix is Nathan's call, not the agent's.
- **Risk — step size.** If there are many roles or projects, steps 3 and 4 exceed five files. That is acceptable for content-only steps; split per employer if review is easier.

## Progress log

- 2026-10-31 — Planned.
- 2026-11-23 — Revised for design system v2 and the new home page: field-to-slot guidance, VOICE mechanics check (R7, T6), `mailto:` contact entry (R8), share image re-render (R9, step 6); portrait photo moved to Out of scope.
