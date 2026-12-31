# Codebase review (2026-12-30)

> Lily Design System™ specification — topic doc. All topics: [spec index](../index.md).

## Summary

A review of the whole monorepo for architecture, integration, usability, scalability and code quality. The components, their
tests and their documentation are strong. What limits Lily now is **repetition**: of theme rules, shared modules, language
data and repository files. It makes each change larger, each release wider and each install heavier than the work needs. The
second limit is **decisions**: most of the large improvements below were proposed before and wait for one. New tasks are in
[tasks.md Phase 107](../../tasks.md#phase-107--codebase-review-2026-12-30); tasks already open are cited, not repeated.

## Scope

- In scope: the layout of the repository, themes, helpers, packages, CI, releases, the way in for a new adopter.
- Out of scope: the accessibility of single components, the native packages, and anything that needs a person with assistive
  technology.

## Findings

Measured on commit `5c088841b8`, except where a row says otherwise.

### Architecture

| #   | Finding                                                                                                                                                                                                          | Evidence                                                                          |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 1   | The 74 themes are mostly one stylesheet. 88.3% of 213,605 declarations are identical in every theme; the median theme has 324 of its own.                                                                        | declarations compared with their selectors and at-rules, comments removed         |
| 2   | Each theme is about 62 KB compressed (`light.css`, gzip), so choosing another theme downloads the shared rules again.                                                                                            | `gzip` of `themes/light.css`, 285,883 bytes                                       |
| 3   | All 74 themes are committed in ten places: `themes/`, eight example apps and the docs site. The extra copies are about 193 MB of the working tree. _Since 2026-12-31 in two: `themes/` and the docs site._       | `git ls-files`                                                                    |
| 4   | 52 shared modules have 673 copies at package roots. An app that uses the five grid-like helpers in one framework gets 50% repeated shared source, which a bundler cannot merge because the files differ in path. | `shared/*.ts` against Svelte and React helpers. Source bytes, not minified output |
| 5   | 33,908 of 85,235 tracked files are exact copies of another. 7,110 of them are `AGENTS/` files and governance documents.                                                                                          | `git ls-files -s`                                                                 |
| 6   | 99 of 181 entries in `bin/` name subproject directories themselves. There is no single list of what each subproject is.                                                                                          | `grep`                                                                            |

### Integration and releases

| #   | Finding                                                                                                                                                                                          | Evidence                   |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------- |
| 7   | Finished work can wait unseen. An adopter reported on 2026-12-30 that `SortableTable` and `preferences.css` were on `main` but not on npm. 24 package changelogs had entries under "Unreleased". | the report; the changelogs |
| 8   | The consumer smoke test does not install most helper packages.                                                                                                                                   | P73-T2                     |

### Usability

| #   | Finding                                                                                 | Evidence                      |
| --- | --------------------------------------------------------------------------------------- | ----------------------------- |
| 9   | The way in is long: `index.md` is 1,096 lines and `INSTALL.md` 391, for 203 packages.   | `wc`, `package-sizes.tsv`     |
| 10  | 674 components are offered at one level, and Lily Core, the proven set, has no members. | P50-T27                       |
| 11  | `docs/adopters.md` records no adopters, though at least two projects send feedback.     | the file; Phase 96; finding 7 |

### Scalability

| #   | Finding                                                                                                                                                        | Evidence                             |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| 12  | 19 of the last 59 finished CI runs failed. The coverage floor was among the failed jobs in 13 and the only one in 7. It also fails when coverage **improves**. | `gh run list`; `bin/coverage-report` |
| 13  | A small change is a large commit. Four strings in 64 languages changed 876 files (`e4a9e56c55`).                                                               | `git show --stat`                    |
| 14  | 213 lockfiles. A security fix to one development dependency changed 34 of them.                                                                                | `9884bb1896`                         |

### Code quality

| #   | Finding                                                                                                                                                      | Evidence                                  |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| 15  | The largest components grow back. `DataGrid.svelte` was cut to 1,854 lines and is 2,150 now. `DateTimePicker.svelte` (2,407) is the largest and has no task. | P12-T11; `wc`                             |
| 16  | 183 tasks are open in a file of 822 KB. At least 29 wait for a decision and 14 for a person.                                                                 | `tasks.md`, by keyword, so a low estimate |
| 17  | The rules loaded into every AI session are 78 KB; `AGENTS.md` promises under 60 KB. `AGENTS/components.md` is 29 KB of it.                                   | `wc -c`                                   |

## Advice, in order

1. **Let a coverage gain pass** (12, P107-T1). The smallest change here, and it removes a cause of red runs. The
   [2026-11-24 review](../quality-review/index.md) advised it too. A loss still fails.
2. **Show what is waiting for release** (7, P107-T2), then release little and often.
3. **Split the theme source without changing the output** (1 to 3, P107-T3). One shared sheet and one small file per theme, joined
   by the build into the same bytes as today. No adopter sees a difference, and it makes the later choice (P22-T13) cheap.
4. **Offer the shared sheet and small themes to adopters** (2, P22-T13, P93-T1, P90-T1), keeping the standalone files.
5. **Stop committing copies** of repository documents (5, 13, P107-T4) and themes (3, P107-T5). `bin/sync` copies them so that a
   subproject works alone, but the separate repositories were retired on 2026-10-10. A package can receive them when it is packed.
6. **Pilot `@lilydesignsystem/core` on two Svelte helpers** (4, P12-T10, P107-T6) and decide on the measured bundle.
7. **One payload of language data** (P73-T3): framework packages depend on the neutral one.
8. **One list of subprojects** (6, P107-T7), then CI that runs only what a change can affect (P85-T28).
9. **Smoke-test every package** (8, P73-T2) before any of 4 to 7 ships, since each changes what an install contains.
10. **A shorter way in** (9 to 11, P107-T8), and no new components until Core has members (P50-T27).
11. **Keep large components from growing** (15, P107-T9), then split `DateTimePicker` (P107-T10).
12. **Settle the open decisions** (16, P107-T11) and return the AI context to its limit (17, P107-T12).

## Decisions for the maintainer

| Decision                                                                | Recommendation                                                      | What it costs                                                                           |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| P22-T13 one component sheet with token-only themes (adopted 2026-12-30) | Yes, after P107-T3; keep standalone files                           | Two files to load in the new form; nested themes need testing                           |
| P12-T10 `@lilydesignsystem/core` (adopted 2026-12-30)                   | Pilot first, then decide                                            | Core must be published before its dependants; one bad core release reaches every helper |
| P73-T3 one language payload                                             | Yes                                                                 | The same publishing order                                                               |
| P73-T4 copying shared modules                                           | Keep until the core pilot is measured                               | Repeated code stays meanwhile                                                           |
| P12-T8 dependency versions                                              | One pnpm workspace and version catalog, tried on the Svelte helpers | Subprojects no longer install alone from their own lockfile                             |
| P50-T27 pause new components                                            | Yes, until Core has ten members                                     | Some requests wait                                                                      |

## Not advised

- **A rewrite, or a compiler that generates every framework from one source.** Each catalog is written for its framework, and
  its tests show it. Share the logic, not the rendering.
- **Fewer frameworks**, on this evidence. No usage figures were examined, so none can be called unused.
- **Removing the coverage floor**, or retrying until it passes. Both hide a loss.
- **Doing 3 to 7 at once.** Each changes what a package contains. One at a time, each with its own release.

## Limits of this review

- Counts come from scripts and from task text. The components were not read line by line, and no adopter was interviewed.
- The repeated module bytes are source. P107-T6 then measured a minified application: 15% smaller with two helpers on a
  shared core, 23% with five, no change with one.
- CI failures were grouped by job name. How many coverage failures were gains, not losses, was not counted.

## Acceptance criteria

- [ ] Each decision above has a dated answer in the spec it belongs to.
- [ ] Phase 107 is done, or each open task has a reason.
- [ ] The figures are measured again after the theme split and the core pilot, and recorded here beside these.

## Related topics

- [architecture](../architecture/index.md), [tooling](../tooling/index.md), [theme](../theme/index.md),
  [helpers](../helpers/index.md), [headless-improvements](../headless-improvements/index.md),
  [quality-review](../quality-review/index.md), [testing](../testing/index.md)

---

Lily™ and Lily Design System™ are trademarks.
