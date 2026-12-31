# Lily Design System™ — Improvement Tasks

Checklist companion to [plan.md](plan.md), revision 2026-08-26. Task
IDs are `P{phase}-T{n}` and restart from this revision; the 2026-07-11
task list is superseded (its completed items are recorded in plan.md
§"Completed since the 2026-07-11 plan").

Rules for the executing agent:

- Do a task's **Verify** step before checking its box; `bin/test` must
  also exit 0 at the end of every session.
- Follow `AGENTS/*.md` binding rules. Svelte subprojects are canonical;
  implement there first, then port to the other frameworks.
- The helpers are eleven `*-picker` packages (`motion-picker` joined 2026-09-03, `search-picker` 2026-10-02,
  `link-picker` 2026-10-07, `menu-picker` and `settings-picker` 2026-10-08, `time-zone-picker` 2026-10-24) plus `picker-bar` and the grid-like
  `data-grid`, `kanban-board`, `gantt-chart`, `calendar` and `filter` (167 packages across nine catalogs); `*-select` naming is obsolete.
- Run `bin/sync-special-files` after touching any root special file.
- Reference completed task IDs in commit messages. When a task changes
  something the spec claims, update `spec/index.md` (and the relevant
  `spec/{topic}/index.md`) in the same commit.

## Release handoff — 2026-12-29

See Phase 104 for 0.12.0. The maintainer has kept publishing and deployment on hold while local fixes continue. The 17 December notes below are historical.

P50-T6 now has nine runners, including Blazor, Android Compose and SwiftUI.
`bin/test-packed-clinical-transitions` also runs the suites against locally built packages.
Alpine.js ships static clinical snippets and Nunjucks renders these components on the server. Neither has an in-place client update.
HC-T6 step 3 needs a decision. An unavailable list hides its supplied entries on mobile while the web lists show them.

P12-T11 now has Blazor modules for the data grid, Kanban board and Gantt chart. The eight web calendars and Blazor now share the event placement rules. Alpine.js supports only single-day events.
The Svelte template split still needs a maintainer decision.

## Release handoff — 2026-12-30

0.13.0 (tag `v0.13.0`) and then patch versions of 85 npm packages are on npm `latest`, with the NuGet packages; the docs
site is deployed. Not released: the themes' resize-handle fix and the Solid data grid's column-width store (their
changelogs say Unreleased). Held: the two MAUI packages (first publish by hand).

**P99-T9 is complete (2026-12-29).** All 221 packages (`shared/`, all 18 Vitest/Blazor headless and identifier catalogs,
and all 202 helper packages across every framework) are measured and floored in `coverage-floor.tsv`, `docs/coverage.md`,
and `.github/workflows/ci.yml` (96.0% line coverage overall; `html-headless` and `html-headless-identifiers` are static
HTML snippets verified by WebdriverIO rather than Vitest).

**Remaining work for the next session:**

- **Release / maintainer-gated:** 0.13.0 and the patch releases are on npm `latest` (2026-12-30). Export Swift 0.3.1
  (`P104-T4` after green `bin/ci --full`); decide
  `HC-T6` step 3 (mobile vs. web unavailable list entries), `P12-T11` (Svelte DataGrid template split), `P96-T59`
  (compositions package), and `P99-T8` (`ageParts` end-of-month clinical rule).
- **Ready backlog (no maintainer decision needed):** `P95-T3` (Te Reo Māori `mi-001` draft label pack), `P95-T14`
  (editor-family themes), `P95-T15` (`--lily-theme-family` light/dark pair support), `P74-T1` / `P102` (remaining dependency migrations), and human-assisted checks
  (`P103-T4` NestNav assistive-tech focus check, `P39-T3` IME browser exercise, screen-reader matrix sessions).

## Work in progress handoff — 2026-12-17

Nothing is half-edited: every change is committed and pushed to GitHub, GitLab and the codefloe.com mirror.

**Released 2026-12-17, npm `latest`:** `@lilydesignsystem/svelte-headless` 0.22.0 (publish run 50170876191) and
`@lilydesignsystem/themes` 0.15.0 (run 50170883206), both from `9afc4daacf` after CI run 50163014817 passed, with provenance.
This is the release the Roadmaps project was waiting for (P96-T3's theme tiers). Roadmaps' own reports were written against
svelte-headless 0.15.0; the Roadmaps repository is not cloned here, so what it pins now is unchecked.

**Done this session:** P50-T6's Angular runner (`lily-design-system-angular-headless/components/clinical-transitions.spec.ts`),
six runtimes now; the generated healthcare requirements table and the hazard log's evidence name Angular.

**CodeFloe replaced Codeberg (2026-12-23).** The Forgejo mirror is `git@codefloe.com:LilyDesignSystem/lily-design-system.git`; the
Codeberg repositories no longer answer ("Cannot find repository"). Confirm each mirror with `git ls-remote` after a push. Open, for the maintainer: create
`LilyDesignSystem/lilydesignsystem.github.io` on CodeFloe, then add it to the `github-pages` push URLs.

**Next, for an agent:**

1. P50-T6, the rest: runners for Blazor (a C# reading of the table), Alpine.js, the Nunjucks client script, Swift and Kotlin; then
   running the table against the packed packages rather than source.
2. P12-T11, the Blazor port of the grid rules (C#, no shared code).

**Waiting for the maintainer:**

- **Other releases.** Only svelte-headless and themes went out on 2026-12-17; the other catalogs and the helpers carry unreleased
  changes (see each package's CHANGELOG). Each helper release wants a CHANGELOG line.
- **Deprecations** listed on 2026-12-14 for the old faulty `latest` headless versions (needs `npm login`): check
  `npm view {package} dist-tags` first; several `latest` tags have moved on since.
- **Decide** whether to split the Svelte data grid's template into sub-components (the rest of P12-T11), and P96-T59 (the
  compositions as a package) before a release Roadmaps adopts.
- The tasks marked as needing a person or a release stay as they are (P44-T2, P48-T14b, P66-T3, P67-T7, P68-T2).

**Backlog:** P77-T2 (sortable label-pack section), P78-T4, P78-T7.

## Archived phases

Finished work is kept word for word in [tasks-archive.md](tasks-archive.md): whole phases, and the done tasks of phases that still have open ones. `bin/archive-finished-tasks` moves them; a task's number does not change. What waits for the maintainer is on one page, [docs/open-decisions.md](docs/open-decisions.md), written by `bin/list-open-decisions`.

## Phase 8 — Follow-ups surfaced 2026-09-03

Every item here is a real gap observed during the 2026-09-03 sessions
(web-components-headless, the glyph-convention reversal, and the
Dependabot remediation), recorded rather than silently fixed or silently
dropped. None is speculative.

- [x] **Web Components helpers catalog (maintainer-directed, 2026-09-03).**
      `lily-design-system-web-components-helpers`: the six `*-picker`
      helpers as `<lily-theme-picker>`, `<lily-locale-picker>`,
      `<lily-text-size-picker>`, `<lily-motion-picker>`,
      `<lily-share-picker>`, `<lily-date-time-picker>`. Surfaced before
      building, not after: `lily-design-system-html-helpers` was already
      six vanilla custom elements (`<theme-picker>` etc.), so this is an
      **independent copy** differing only in tag prefix and package
      naming; the alternatives (alias `lily-*` tags onto the HTML catalog;
      thin re-export packages) were offered and declined in favour of the
      literal request. Tag rewrites scoped to tag-shaped contexts only —
      never the `.x-picker` class hooks the 45 themes target nor
      `data-lily-*` attributes — with a post-copy report of every
      remaining bare tag string reviewed by hand (three test-helper
      defaults fixed). Provenance note in the catalog's `index.md`,
      `AGENTS.md`, `spec/index.md`; wired into `bin/publish-helpers`,
      `AGENTS/helpers.md`, `AGENTS/lily.md`, `spec/helpers`, root spec
      (7 → 8 catalogs, 42 → 48 packages). No standalone remote. npm publish
      attempted twice the same day (see P8-T11): blocked on a missing
      `NPM_TOKEN` secret, not on the packages.
      Verify: 6 files / 346 tests green — exactly the HTML catalog's count
      — under the new tags; all six packages build; `bin/test` exits 0;
      `bin/check-links` clean with the catalog's 74 markdown files linked.

- [x] **P8-T17 lilydesignsystem.github.io: multi-locale infrastructure
      (15 locales), real `PickerBar`, real text-size defaults.** Implements
      `lilydesignsystem.github.io/spec/locales-for-global-sharing-with-svelte`
      (adapted from another project's SvelteKit i18n playbook — this site has
      no `[locale]` dynamic route or markdown-per-topic content model, so the
      adaptation is real static directories per locale plus a shared
      `LocaleHome.svelte`, not a literal port).
  - [x] `src/lib/locales.ts` — `LOCALE_LABELS` (endonyms, English
        variants qualified for the picker), `locales()`, `bcp47Tag()`,
        `isRtl()`. Fixed two real data bugs in the spec's own
        `locales.tsv` along the way: `ar-001`/`bn-001` had their
        endonym/exonym columns merged (missing tab), and `zh-cn`'s endonym
        was a literal `?` placeholder (now `中文`).
  - [x] `src/lib/i18n.ts` — real (not machine-stub) translations of the
        nav/footer/picker-label/home-hero chrome strings for all 15 locales,
        including the two RTL ones (Arabic, Urdu).
  - [x] `src/hooks.server.ts` sets `<html lang dir>` correctly at
        prerender time per locale (adapter-static still runs hooks once per
        discovered page during the build); `+layout.svelte` keeps both in
        sync across client-side navigation too.
  - [x] Root `SitePreferences.svelte` rewritten to compose the real
        `@lilydesignsystem/svelte-picker-bar` helper instead of assembling
        theme/text-size/share pickers by hand, adding the locale picker as a
        fourth control that navigates to `/<code>/` on change —
        "add lily pickerbar" from earlier the same session.
  - [x] Adopted `svelte-picker-bar`'s own `DEFAULT_SIZES` (the seven-step
        largest…smallest scale) instead of this site's old bespoke
        small/medium/large/x-large set — "add lily text-size-picker
        defaults." Found while verifying the swap: `static/assets/style.css`
        never actually had a `[data-text-size]` rule at all despite a
        comment claiming it did — the picker worked and set the attribute,
        but no CSS ever consumed it, so changing text size has silently done
        nothing since the picker was first added. Added the real
        `html[data-text-size="…"] { font-size: …% }` scale.
  - [x] `src/routes/` — an index page (locale list ordered per
        the spec: default first, then grouped by language name, then
        alphabetically by label) plus one real static directory per locale
        (`ar-001`, `bn-001`, `cy-001`, `en-001`, `en-gb`, `en-gb-oxendict`,
        `en-us`, `es-001`, `fr-001`, `hi-001`, `id-001`, `pt-001`, `ru-001`,
        `ur-001`, `zh-cn`), each a thin `+page.svelte` around the shared
        `LocaleHome.svelte`. A footer link to `/locales/` makes all 16 pages
        discoverable to the static-adapter's prerender crawler (no dynamic
        route, so nothing else would find them).
  - [x] Verified: `pnpm run check` (0 errors), `pnpm run build` (all 16
        pages prerendered, `<html lang dir>` spot-checked correct per
        locale including RTL, no prerender warnings), root `/` unchanged
        (still exactly `en-001`'s strings, which are the site's original
        hardcoded English verbatim), `bin/test` clean.
  - [ ] **Deliberately not done**: translating the site's ~550 other
        pages (tutorials, component docs, about, comparisons, etc.) into
        these 15 locales. Every locale gets only its home page for now,
        per the spec's own "starts empty" rollout note — each locale's home
        page says so, in that locale's own language (`home.notice`). A
        real per-page translation effort is a separate, much larger,
        ongoing task, not a one-session addition.

_Done, now in [tasks-archive.md](tasks-archive.md): P8-T1, P8-T2, P8-T3, P8-T4, P8-T5, P8-T6, P8-T7, P8-T8, P8-T9, P8-T10, P8-T11, P8-T12, P8-T13, P8-T15, P8-T16._

## Phase 9 — October 2026: pickers, Baby UI triage, charts, demonstration pages

All items below are done and verified (suites green, `bin/test`, `bin/check-coverage`,
`bin/check-links`); the verification for each is in its CHANGELOG entry.

### Open

- [ ] **P9-T12 Deferred Baby UI ideas**: `attachment`, `tool-chips`, the other agent components
      (`conversation`, `message`, `task-steps`, `loading-state`, …), advanced widgets (`table-of-contents`,
      `filter-table`, `wheel-picker`, `flowchart`, …) and the small primitives (`native-select`,
      `theme-toggle`, `date-picker`, …). Each needs a design pass first (see CHANGELOG 2026-10-05/06).
      _(2026-10-30: `wheel-picker` is done (P13-T12, catalog); `table-of-contents` is covered by `contents-nav` with
      `spy` (P10-T15); `theme-toggle` and `native-select` are partly answered by the theme-picker's `variant="select"`
      (P18-T12). The rest have no design pass.)_
      Verify: each remaining name has a dated add / recipe / decline decision in this item.
---

_Done, now in [tasks-archive.md](tasks-archive.md): P9-T1, P9-T2, P9-T3, P9-T4, P9-T5, P9-T6, P9-T7, P9-T8, P9-T9, P9-T10, P9-T11, P9-T13, P9-T14, P9-T15, P9-T16._

## Phase 10 — bref-ui survey (2026-10-11)

Ideas from reading [bref-ui](https://github.com/feuersteiner/bref-ui) at commit `3333552`; the reasoning for each is in
[plan.md § Research findings (2026-10-11)](plan.md#research-findings-2026-10-11-bref-ui). None was started when
the phase was written; each item carries its own status.

### Open

- [ ] **P10-T6 Decide on a copy-into-project path.** Proposal written 2026-10-11, awaiting a decision:
      [docs/copy-into-project-proposal.md](docs/copy-into-project-proposal.md). A maintainer decision first: whether Lily should offer a
      shadcn-style `add <component>` that copies one component and its dependencies into a consumer project. If yes:
      a per-component manifest (files, exports, dependencies) validated by one loader (unique ids, files exist, no cycles),
      and an `add` that previews add / unchanged / conflict files and confirms each overwrite.
      _(2026-10-29: proposed as superseded by the shadcn registry (P16-T5); awaiting the maintainer's confirmation.)_
      Verify: the decision is recorded in `docs/copy-into-project-proposal.md` with a date.
      Decision: Should Lily offer its own `add <component>` command, now that the shadcn-compatible registry copies a component into a project?
      Advice: no: the registry (P16-T5) does it; close this task.
      Blocks: nothing.

_Done, now in [tasks-archive.md](tasks-archive.md): P10-T1, P10-T3, P10-T4, P10-T5, P10-T7, P10-T8, P10-T9, P10-T10, P10-T11, P10-T12, P10-T13, P10-T14, P10-T15._

## Phase 11 — Grid-like helpers, label packs and parity (2026-10-17/18)

Work from a developer's two rounds of feedback on the Svelte grid-like helpers, and what followed from it. Detail per change
is in `CHANGELOG.md` (2026-10-18) and each package's own CHANGELOG.

- [ ] **P11-T8 Native-speaker review of the 63 draft label packs** (45 when written; 64 locales since 2026-10-18), Welsh
      first. Flip a pack's `"reviewed"` to `true` only when a native speaker has read it, screen-reader wording especially.
      _(2026-10-30: only `en-001` is reviewed, per `bin/check-worldwide`.)_
      Verify: `bin/check-worldwide` reports the reviewed count rising, and each flipped pack names its reviewer in its
      commit.

_Done, now in [tasks-archive.md](tasks-archive.md): P11-T1, P11-T2, P11-T3, P11-T4, P11-T5, P11-T6, P11-T7, P11-T9, P11-T10, P11-T11, P11-T12, P11-T13, P11-T14._

## Phase 12 — Code quality and capability gaps (2026-10-21)

From the capabilities and code-quality audit in [plan.md](plan.md) § "Research findings (2026-10-21)". Every number in
a task was measured on 2026-10-21; re-measure before closing it.

- [ ] **P12-T8 Decide a dependency policy** (maintainer decision). Options: (a) a root `pnpm-workspace.yaml` with a shared
      catalog of versions (`catalog:` protocol), subprojects still publishable alone; (b) keep separate lockfiles but add a
      `bin/check-dependency-versions` that fails on mixed ranges. Today: `vitest` ^4 in 15 packages vs ^5 in 122,
      `typescript` ^5.9 in 90 vs ^6.0 in 43, ~24 GB of `node_modules`. Then align the ranges.
      Verify: one version per dev dependency across the repo, enforced by a check in `bin/test`.
      Decision: One pnpm workspace with a shared version catalog, or separate lockfiles with a check that fails on mixed versions?
      Advice: the check first: it changes no package, and shows whether a workspace is worth its larger move.
      Blocks: one version per dev dependency; faster installs in CI.
- [ ] **P12-T11 Move non-rendering logic out of the big helper components.** _(2026-12-06, step 1: `shared/data-grid-pipeline.ts`
      (column order, filter, multi-key sort, paging, roving clamp, windowing, scroll-to-reveal), 36 tests at 100%; the Svelte `DataGrid` uses it
      (2,396 to 2,319 lines, its 294 tests unchanged). The other eight catalogs adopt it by copying it in, then `bin/sync-shared-modules`
      keeps it current. Step 2: the types moved to `data-grid-types.ts`, and `shared/data-grid-state.ts` (sort toggling, selection, column move, width clamp, pinned offset), 18 tests at 100%; `DataGrid.svelte` is now 1,927 lines, 312 tests green. Step 3: `shared/data-grid-editing.ts` and `shared/data-grid-export.ts`, 25 tests at 100%; `DataGrid.svelte` is 1,854 lines, 337 tests green. Step 4: `shared/data-grid-cells.ts` (widgets in cells) and `shared/data-grid-view-state.ts` (the saved view), 10 tests at 100%; 1,808 lines, 347 tests and 15 browser tests green. What is left in the script is the component's own state and event glue; getting under 1,000 now needs the 777-line template split into sub-components, which changes the package's files and is worth a maintainer's yes first. 2026-12-06: the React grid uses the same six modules (2,592 lines to 2,367; 341 tests). 2026-12-07: the Vue grid too (2,628 lines to 2,393; 337 tests). The Angular grid too (2,353 lines to 2,103; 209 specs; its runner takes `*.spec.ts` only, so the module tests run in `shared/`). The Solid grid too (2,732 lines to 2,487; 342 tests); it showed that `windowItems` read the roving row and scroll position even without virtualisation, which rebuilt Solid's rows and lost focus, so both are now getters, with a test. The Web Components, HTML and Nunjucks grids too (one element in three packages; 2,750 lines to 2,526; 206, 206 and 256 tests). Alpine, a much smaller grid, keeps its own sort and selection model (adopting the shared rules would change its behaviour), but reading it found a defect: after a filter removed the active row no cell was tabbable (§8.20). It now uses `clampRoving`, with two tests that failed first. Left: Blazor, which needs its own C# port.)_ _(2026-12-08, the kanban board, step 1: `shared/kanban-board-layout.ts` (optimistic moves, cards by column, the filtered and searched view, swimlane cells, the row and lane layout, windowing and scroll-to-reveal, the move rules: lane change, allowed columns, `canMove`, the strict WIP limit, move targets, the moving group, column reorder and the undo stack), 20 tests at 100%; `KanbanBoard.svelte` uses it (2,009 lines to 1949; its 199 tests unchanged). The other catalogs adopt it by copying it in. The React board (2,301 lines to 2,243; 195 tests), the Vue board (2,130 to 2,079; 190) and the Solid board (2,555 to 2,489; 195) use it too, the same day. The Angular board (2,089 to 2,025; 145 specs; the module's tests are copied as `kanban-board-layout.spec.ts`, since its runner takes `*.spec.ts`) and the HTML board, from which the Web Components board is generated (HTML 167 tests, Web Components 2,884 lines to 2,844 and 165 tests; the reviewed HTML-to-Web Components patch regenerated, its differences unchanged), the same day. Nunjucks' board is its own client script without this code. 2026-12-09: the Alpine board (299 lines) keeps its own model, as the Alpine grid does: it has no lanes, selection, `allowedColumns`, column reorder, undo or windowing, and its `accepts` treats a card's own column as no target, where the shared `isMoveRefused` reads staying put as not refused, so adopting the module would change what its drop and menu states show. Read for defects against the shared move rules (strict WIP count, `canMove` on drag and keyboard, the blocked announcement, the cursor following a moved card); none found. Left: Blazor, which needs its own C# port.)_ _(2026-12-09, the Gantt chart, step 1: `shared/gantt-chart-layout.ts` (UTC civil-date arithmetic, columns, the hierarchy and parents' derived spans, search and filter with ancestors, marker, today, non-working and weekend flags per column, zoom steps, Alt+Arrow and drop moves, baseline variance, windowing and scroll-to-reveal), 22 tests at 100%; `GanttChart.svelte` uses it (1,777 lines to 1,559; its 263 tests unchanged). The React chart (2,016 lines to 1,818; 255 tests) and the Vue chart (1,964 to 1,764; 253 tests; its exported `generateColumns` keeps its third argument, now unused, so existing calls still type-check) use it too, and so does the Solid chart (2,189 to 1,982; 255 tests; the windowing reads its scroll position and tab stop through getters, as before), and the Angular chart (1,825 to 1,615; 167 tests; the module's test is copied in as `gantt-chart-layout.spec.ts`, mapped in `bin/sync-shared-modules`, because Angular runs only `*.spec.ts`). The HTML chart (2,351 to 2,173; 213 tests) and the Web Components chart generated from it (2,378 to 2,188; 211 tests; its reviewed patch in `bin/sync-web-components-helpers.patches/gantt-chart/` re-based on the new source by a three-way merge) use it too. So does the Nunjucks client (1,823 to 1,729; 248 tests): its rows are rendered by the macro, so it uses the date arithmetic, columns, parents' spans, column flags, zoom, moves and windowing, and keeps its own DOM-based search and collapse. Left: Blazor, which would need a C# port.)_ `DataGrid.svelte` 1,843 lines,
      `KanbanBoard.svelte` 1,496, `GanttChart.svelte` 1,304, `CalendarView.svelte` 1,179. Extract sorting, filtering,
      selection, column state and windowing into tested pure modules in `shared/` (as `grid-navigation.ts` was), Svelte
      first, then each port.
      Verify: each Svelte component under ~1,000 lines; new `shared/*.test.ts`; all helper suites green.
      _(2026-12-28, Blazor grid: `GridPipeline.cs` now handles column order, filtering, stable sorting, paging,
      windowing and scroll-to-reveal. A regression test first reproduced stale selection ids when only `RowId`
      changed. The grid now refreshes the ids independently of its cell cache. All 417 tests passed. The remaining
      grid state and editing logic, the Blazor board and chart and the Svelte template decision stay open.)_
      _(2026-12-29) The Blazor grid now uses `GridState.cs` for sorting, selection and columns and `GridEditing.cs`
      for drafts, parsing, comparisons and validation. Tests cover select-all scope, delayed callbacks, extreme
      comparer results, unchanged dates and links, and changes to person lists while editing or undoing.
      Kanban, Gantt and calendar now share regression tests for typed dates. All 443 grid, 130 board, 167 chart
      and 113 calendar tests passed.
      _(2026-12-29)_ Blazor now uses `KanbanLayout.cs` for the board view and windowing and `KanbanMoves.cs`
      for move rules. The board keeps a tab stop after a search, and notices a reused selection list. A regression
      test caught double counting during async moves into a strict column in Svelte, Vue, Angular, HTML,
      Web Components and Blazor. All six now determine which cards fit before starting moves. React and Solid
      already passed that case.
      _(2026-12-29)_ Blazor uses `GanttLayout.cs` for the task tree, search, filtering, sibling order and windowing,
      and `GanttTimeline.cs` for columns, markers, zoom and moves. Search reveals collapsed matches and keeps
      their ancestors. Visible exports follow the displayed order and all-task exports keep the full tree.
      Moving an off-chart edge by keyboard could jump to the first column. The fix covers Blazor and all
      eight web ports. The shared layout passed 23 tests at 100% coverage and the eight web chart suites
      passed 2,485 tests. Blazor passed 183 chart tests.
      _(2026-12-29)_ The Svelte calendar uses `shared/calendar-layout.ts` for event placement, agenda days,
      marked ranges and export rows. Rendering clips long events to the shown days, including month padding.
      Invalid dates no longer stall the event or agenda loop. Six shared tests passed at 100% coverage, along
      with the 231 Svelte calendar tests, type check and package build.
      _(2026-12-29)_ React, Solid, Vue, Angular, HTML, Web Components and Nunjucks now use the same calendar
      layout as Svelte. All eight shared tests passed at 100% coverage. The web calendar suites passed 1,732
      tests. All eight packages passed type checks and builds. Blazor uses `CalendarLayout.cs` to remove the
      10,000-day cutoff and handle invalid events, custom search, filters and lists changed in place.
      All 121 Blazor calendar tests passed. Alpine.js only matches single dates. The Svelte template split
      still needs a maintainer decision.
      Decision: May the Svelte data grid's template be split into sub-components?
      Advice: yes: the logic is already in shared modules, and the template is what is left of the size. The markup and tests stay as they are.
      Blocks: the end of the data grid clean-up.

_Done, now in [tasks-archive.md](tasks-archive.md): P12-T1, P12-T2, P12-T3, P12-T4, P12-T4a, P12-T5, P12-T5a, P12-T5c, P12-T5b, P12-T6, P12-T7, P12-T9, P12-T10, P12-T12, P12-T13, P12-T14, P12-T15, P12-T16, P12-T17._

## Phase 16 — Competitive position (2026-10-29)

Source and rationale: [spec/competitive-position](spec/competitive-position/index.md) (items 1–11). Nothing below was
built when the phase was written; each task carries its own status. Counts were measured 2026-10-29; competitor facts come from the sources cited in the spec, so re-check them before
closing a task.

- [ ] **P16-T8 Audit funding application.**
  - Status (2026-10-29): draft planning notes only, `docs/funding/ngi-zero-commons-application.md`. **The NGI Zero Commons Fund closed 2026-06-01.** Open now: NLnet Restack and CodeSupply (deadline 2026-11-03), weak fit. NLnet GenAI policy 2.0 (2026-10-20) forbids AI-written proposals and makes mostly-LLM-generated work ineligible, so the maintainer must write any proposal and disclose AI_STATEMENT.md. Sovereign Tech Agency: Fund minimum €50,000 and excludes user-facing apps. Findings in `spec/free-open-source-funding`.
  - Turn `docs/audit-readiness.md` into an application to the NLnet NGI Zero Commons Fund. First confirm whether
    accessibility audits are still offered through NGI Zero Review.
  - Check the Sovereign Tech Agency programmes.
  - Record both in `spec/free-open-source-funding`.
  - Spec item 8.
  - Verify: one application submitted, with its date and outcome recorded.
      Action: Write any funding application yourself.
      Advice: NLnet accepts no proposal written by AI, so an agent can only gather facts for it.
      Blocks: a paid accessibility audit (P25-T13).
- [ ] **P16-T9 Fill the screen-reader matrix.**
  - At least two combinations (for example VoiceOver with Safari on macOS, and VoiceOver on iOS) for all 20 rows of
    `docs/screen-reader-matrix.md`, with versions and an issue or PR per cell.
  - This needs a human session; an agent must not fill cells it has not observed.
  - Status (2026-11-03): no cell filled. [docs/screen-reader-session.md](docs/screen-reader-session.md) is a script for the session.
  - Spec item 9. Advances P4-T4.
  - Verify: no empty cell in the two chosen columns.
- [~] **P16-T10 Support policy and second publisher.**
  - Status (2026-10-29): "Support policy" in `MAINTAINERS.md`, synced: latest minor only until 1.0, SECURITY.md response times, deprecation period **proposed** (maintainer to confirm). Open: a second publisher on npm and NuGet.
  - Add a policy to `MAINTAINERS.md`: supported versions, the security-fix target, the deprecation notice period, what
    "best effort" means.
  - Add a second person with publish rights on npm and NuGet.
  - Spec item 10.
  - Verify: `bin/sync-special-files` propagates the policy; the second publisher is listed in `MAINTAINERS.md`.

_Done, now in [tasks-archive.md](tasks-archive.md): P16-T1, P16-T2, P16-T4, P16-T6, P16-T7, P16-T11._

## Phase 22 — Lessons topics triaged into tasks (2026-11-02)

Plan: [plan.md § Phase 22](plan.md#phase-22--lessons-topics-triaged-into-tasks-2026-11-02). Source topics:
[bootstrap-lessons](spec/lessons/bootstrap/index.md), [daisyui-lessons](spec/lessons/daisyui/index.md),
[shardsui-lessons](spec/lessons/shardsui/index.md), [coss-ui-lessons](spec/lessons/coss-ui/index.md). Items marked
"maintainer decision" are decisions first and build tasks only if adopted. P22-T20 can start now.

- [ ] **P22-T3 Decide the paired, cancelable event convention (maintainer decision).** Bootstrap 3. `lily:open`/`lily:close` (cancelable) and `lily:opened`/`lily:closed`, old names kept as aliases one minor release. Touches every openable component in three DOM-event catalogs, so decide before building.
      Verify: A recorded decision in `spec/headless`; if adopted, a conformance test per interactive component.
      Decision: Should components that open also send `lily:open` and `lily:close` events that a page can cancel?
      Advice: not before 1.0: no adopter has asked, and it touches every component that opens in three catalogs.
      Blocks: nothing.
- [ ] **P22-T4 `open()` / `close()` / `toggle()` on openable elements.** Bootstrap 4. HTML, Alpine and Web Components. Depends on P22-T3. State changes are synchronous; document that.
      Verify: One test per catalog calls each method and asserts ARIA and events.
- [ ] **P22-T14 CSS slicer `bin/build-css`.** daisyUI 2. Depends on P22-T13.
      Verify: A five-component slice renders identically to the full sheet.
- [ ] **P22-T15 Theme generator on the docs site.** daisyUI 3. Depends on P22-T13; refuses to export a failing contrast pair without explicit acceptance.
      Verify: A generated theme passes `bin/check-theme`.
- [ ] **P22-T16 Variant vocabulary `data-color`, `data-size`, `data-variant` (maintainer decision).** daisyUI 4. Agree one naming rule with P22-T23 so they cannot collide; a Variants table per component; all 63 themes style them.
      Verify: `bin/check-data-attributes` includes the variant allow-list.
      Decision: Should variants share three attribute names, `data-color`, `data-size` and `data-variant`?
      Advice: yes for new variants, with the existing names left as they are.
      Blocks: consistent variants across the 74 themes.
- [ ] **P22-T18 Decide the assistant rules files (maintainer decision).** daisyUI 7. Generated `llms-rules.md` and `llms-components-{category}.md` beside the curated `llms.txt`; reopens the recorded "no llms-full.txt" decision, so record the new one.
      Verify: A recorded decision; if adopted, `--check` in `bin/test` and a size budget per file.
      Decision: Should Lily generate rules files for AI assistants beside `llms.txt`?
      Advice: no: the skills and `llms.txt` already do this, and more copies go stale.
      Blocks: nothing.
- [ ] **P22-T19 Read-only MCP server.** daisyUI 8. Depends on P22-T18 and the per-component manifests (coss 2).
      Verify: Protocol tests over stdio; `check_markup` passes every catalog snippet and fails broken ones.
- [ ] **P22-T22 Server-host install guides and a playground.** daisyUI 11. Guides for Laravel, Rails, Django, Phoenix, Astro, Eleventy, Hugo, Jekyll, WordPress; a browser-only playground with the snippet in the URL fragment. Depends on P22-T12.
      Verify: Each guide's snippet builds in CI.
- [ ] **P22-T23 One state data-attribute vocabulary.** ShardsUI 1. `data-open`/`data-closed`, `data-highlighted`, `data-checked`/`data-unchecked`, `data-disabled`, `data-side`/`data-align`; an audit table first; old attributes kept one minor release.
      Verify: `bin/check-data-attributes` fails an attribute outside the vocabulary.
- [ ] **P22-T24 Missing menu parts (maintainer decision).** ShardsUI 2. `menu-checkbox-item`, `menu-radio-group`, `menu-radio-item`, `menu-group-label`, `menu-link-item`, `menu-separator`: six catalog additions in eight libraries plus the Alpine plugin; the catalog count and every hard-coded 607 move, so decide first.
      Verify: A recorded decision; if adopted, the standard coverage matrix is green.
      Decision: Add six menu parts, such as a checkbox item and a radio item?
      Advice: wait for an adopter who needs one: each is a new component in every catalog.
      Blocks: nothing.
- [ ] **P22-T26 Published positioning variables.** ShardsUI 4. Custom properties per popup component, only where the component already computes the value.
      Verify: A test per component reads the documented properties.
- [ ] **P22-T28 Decide where to publish the skills (maintainer decision).** coss 4. Which registries; the two entry skills first; listing is outward-facing and hard to retract, so a go-ahead per registry.
      Verify: The install snippet in each skill's `index.md` matches the root `llms.txt`.
      Decision: In which registries should the skills be listed?
      Advice: start with the two entry skills in one registry; a listing is hard to take back.
      Blocks: people finding the skills.
- [ ] **P22-T29 Chat composed page.** coss 6. `/chat-interface` in every example app: a conversation, a streaming reply, a failing tool call, the composer with stop; scripted content only. _(2026-12-03: the SvelteKit reference. An invented conversation in `ChatNav`/`ChatList`/`ChatMessage`; an earlier `opening_hours` tool call that failed, open, with its input and its error as an alert; each reply streams a word at a time inside `StreamingText` (busy while it moves, announced once when it settles); `ChatComposer` sends on Enter, keeps Shift+Enter for a new line, and becomes Stop while a reply streams, and Stop keeps the words that arrived and says the reply was stopped. `e2e/chat-interface.spec.ts`, keyboard only, on Playwright's clock, in three engines (WebKit reaches Stop with Alt+Tab, as Safari does), with axe before, during and after a reply and at 320px; it fails when Stop does nothing or the stream is never busy. React, Vue, Angular, HTML, Nunjucks and Blazor the same day (Blazor's stream runs on the server, so its spec waits in real time), with the same spec (HTML's page script supplies the composer behaviour the markup-only catalog leaves to the page). Solid waits for a release: porting it found that the Solid `ChatComposer` never stopped a reply that began after its first render (an event handler chosen by `busy` when rendered), fixed in `solid-headless` (Unreleased, `7ee84b1fd`), and the example app takes the published package; the page is the React one with signals, `For` passing each item itself and no ready flag (the app renders on the client). Open: Solid, HTML, Nunjucks and Blazor; Swift and Kotlin first need the chat components themselves (`mobile/components-mobile.tsv` marks `chat-message`, `streaming-text`, `tool-call` and `chat-composer` as Lily-built, and neither package has them yet).)_ _(2026-12-04: the Alpine examples app has it too (`01e183991`), as an Alpine component with the Nunjucks spec. The same day the
      Alpine app gained every composed page the Nunjucks app has (18 composed pages and 13 older demonstrations, each with a spec of its own or the
      Nunjucks one) except `/pickers/`, which exists for the share and date-time picker helpers and has no Alpine edition of either;
      `test/names.test.js` now fails when a page's `Alpine.data` name repeats a plugin's. Open now: Solid, waiting for the
      `solid-headless` release with `7ee84b1fd` (redo its page from the React one); Swift and Kotlin, which first need the chat
      components; and MAUI, on hold with the other MAUI composed pages (P56-T6).)_ _(2026-12-08: Solid done, on the published
      `solid-headless` 0.7.0, which has `7ee84b1fd`: the React page with signals, no ready flag, and the React spec, in three
      engines and in the axe sweep (591 pass); its Stop test fails when Stop does nothing. Open now: Swift and Kotlin (the chat
      components first) and MAUI (P56-T6).)_ _(2026-12-08: Swift and Kotlin done. The chat components in LilyUI and
      lily-compose on the web contract: `StreamingText` is announced once, politely, when it settles (Swift posts the
      announcement; Compose is no live region and reads its label alone while streaming, then a polite live region with its
      words), `ToolCallError` is an assertive alert, and `ChatComposer`'s one button sends or stops, disabled not hidden. A
      hardware Return sends and Shift+Return breaks the line; the on-screen keyboard's Return breaks the line, as in the
      platforms' messaging apps. SwiftUI reports no input-method composition, so an Enter that confirms one is Compose's
      check only; that and what VoiceOver and TalkBack say need a device. A `chat-interface` screen in both example apps
      runs the web page's scripted conversation, its model tested without a clock and, in Compose, Send and Stop pressed
      under a paused clock. Each new rule's test fails with the rule removed. Open: MAUI (P56-T6).)_
      Verify: An axe sweep and a keyboard-only Playwright test per app.
- [ ] **P22-T30 TypeScript 7 at the root (blocked).** _(2026-11-02: tried `typescript@7.0.2` at the root; `typescript-eslint` 8.72.1, the latest, peers `typescript >=4.8.4 <6.1.0` and `npm run lint` fails with "typescript-eslint does not support TS 7.0". Reverted to 6.0.3. ESLint 10 was upgraded the same day, commit `4b543394d`.)_ Retry when `typescript-eslint` supports 7, then check `svelte-check`, `vue-tsc`, the Angular and Blazor-adjacent toolchains and each package's own `typescript`.
      Verify: `npm run lint` and every package `check` script pass on TypeScript 7.

_Done, now in [tasks-archive.md](tasks-archive.md): P22-T1, P22-T2, P22-T5, P22-T6, P22-T7, P22-T8, P22-T9, P22-T10, P22-T10a, P22-T10b, P22-T10c, P25-T21, P25-T22, P25-T24, P25-T23, P25-T25, P25-T26, P25-T27, P25-T28, P25-T29, P25-T30, P22-T11, P22-T13, P22-T17, P22-T20, P22-T21, P22-T25, P22-T27, P22-T31, P22-T32._

## Phase 23 — Design system survey (2026-11-03)

Source and rationale: [spec/design-system-survey-lessons](spec/lessons/design-system-survey/index.md); plan:
[plan.md § Phase 23](plan.md#phase-23--design-system-survey-2026-11-03). Task numbers match the topic's item numbers. Nothing
below was built when the phase was written. Marked unverified in that topic: re-check before relying on it.

- [~] **P23-T1 Shared pattern testers.** _(2026-11-03: first stage. `shared/pattern-contracts.json` with a DOM and a bUnit driver; 32 `picker-listbox` and 16 `picker-disclosure` runs across eight catalogs, no drift found. Removing `aria-selected` fails in each port. Core (a) went from 3 to 7 of 40. Second stage: `tabs`, `menu`, `menubar` and `tree` contracts with their own fixtures, in seven of the eight catalogs plus Alpine; breaking `End` fails in each. `bin/generate-core` now reads Blazor's `tests/js`. Nunjucks has no client behaviour for these, so `tab-bar`, `menu` and `menu-bar` stop at 7 of 8: a maintainer decision. Third stage: `combobox`, `dialog` (five overlays) and `grid` (the `data-grid` helper), which found and fixed three defects: Escape prevented on a closed combobox, Escape not prevented on an open Alpine one, and overlays closing on an Escape already handled inside them; plus `aria-modal` missing from `file-dialog`. Blazor cannot do the second half: recorded in spec/testing. Fourth stage: `autosuggest`, the combobox keys, less the APG's optional Alt+Arrow keys; `tree-expand`, which found Web Components and Blazor without ArrowRight and ArrowLeft, now fixed; page keys in `grid`; and a coverage table in the package's `index.md`, because a pass is not a conformance claim. The package `lily-design-system-pattern-testers` is built and passes `npm pack --dry-run`. Fifth stage (2026-11-04): `combobox` is the whole APG list-autocomplete pattern in all eight catalogs and Alpine, from `shared/combobox-keys.ts` and its plain copy, with Alt+Arrow, IME safety, typing, blur and pointer choosing; Nunjucks gained `combobox.js` and `tree-list/tree.js`, so `tree` and `tree-expand` run there too. Breaking the keys fails each port. Sixth stage (2026-11-04): Alt+Arrow and an IME guard in `autosuggest`; Nunjucks client modules for `tab-bar`, `menu`, `menu-bar` and `autosuggest`, so those contracts run in all eight. Seventh stage (2026-11-04): `menu-submenu` and `menubar-submenu`, type-ahead and activation in `shared/menu-keys.ts`; `grid-actions`, which found the data grid losing focus on Enter in three catalogs; `command`, where four catalogs were shells. Eighth stage (2026-11-04): `shared/widget-keys.ts` gives `action-bar`, `action-group`, `task-bar`, `segment-group`, `splitter`, `split-view`, `cascader`, `tree-select`, `mentions-input` and `image-cropper` their keys in every catalog, with six more contracts; many of those were stubs in Blazor, Angular or HTML. Open: pointer dragging for the splitters and the cropper; its name and `npm publish`.)_ React Aria's test-utils. DOM-level testers for listbox, combobox, menu, tabs, dialog, tree and grid, taking a root element and driving the APG contract. Run them in Lily's own eight catalogs first (listbox first: it has one shared machine); publish once proved.
  Verify: one tester passes in all eight catalogs for a pattern; removing `aria-selected` from any one port fails it; `bin/generate-core` reports a higher count for criterion (a) than 3 of 40.
- [ ] **P23-T7 Lint rules adopters can run.** _(2026-11-04: the "no unnamed interactive element" rule exists as `shared/page-check.js`, P23-T2.)_ EUI, Aksel. One rule core over rendered HTML, shared with `check_markup` in P22-T19. Five markup rules (no unnamed interactive element, no nested interactive element, table caption, tooltip anchor focusable, required `label`) and two stylelint rules (unknown `--lily-*` token, retired class hook). Depends on P22-T19.
      Verify: each rule has a passing and a failing fixture; the eight example apps are clean.
- [ ] **P23-T8 Rename data and a small codemod.** Aksel, PatternFly. `renames.json` (old, new, kind, version), read by a codemod and the retired-hook lint rule. Start when P22-T23 lands, not before.
      Verify: a fixture project migrates cleanly, and a name with no mechanical replacement is reported, not guessed.
- [~] **P23-T9 Form-validation pattern and the `error-summary` decision.** Aksel, Lion. Aksel says move focus to the summary rather than `role="alert"`; Lily and GOV.UK do both. Decide by testing the six pairings (needs P16-T9). Write `docs/patterns/form-validation.md` with the timing rules and a non-blocking warning as hint text. Lily stays out of validation logic.
  Verify: a recorded result per pairing; an e2e of the pattern in one example app. _(2026-11-21: the pattern and its e2e are done: [docs/patterns/form-validation](docs/patterns/form-validation/index.md) gives the timing (not on load, `:user-invalid` after leaving a field, re-check only to clear, everything on submit), the summary, the field in error and a non-blocking warning as hint text; `e2e/form-validation.spec.ts` in the HTML app checks, in three browsers, that nothing is invalid on load, each summary link moves focus to its field, and the field carries `aria-invalid` and a visible linked message. Open: the six screen-reader pairings, which need the matrix (P16-T9); and the example apps' booking flow links a message with `aria-errormessage` only, not also `aria-describedby` as the pattern recommends.)_
- [~] **P23-T10 Native watch list.** Designsystemet. Add `closedby` and `focusgroup` to `native-primitives.tsv` as watch, not adopt, after confirming their status on webstatus.dev. Reproduce the reported `details` bug with Firefox and TalkBack; if real, list it under known limitations (P22-T5).
  Verify: the rows exist with a dated status; the bug has a recorded result. _(2026-11-21: the watch half is done: `closedby` and `focusgroup` are in the notes of the 11 rows they would change, with dated browser status and sources, in [spec/competitive-position](spec/competitive-position/index.md#4-platform-first-use-the-primitives-browsers-already-test). Open: the `details` bug needs a person with Firefox on Android and TalkBack.)_
- [ ] **P23-T12 Regional theme gaps.** See [spec/theme](spec/theme/index.md#candidates-read-2026-11-03-p23-t12). UAE first, after verifying its RTL support; Designsystemet (Norway) second; Colombia and India wait for a licence; ask a person about Africa, since English searches found nothing. No marks, per `AGENTS/visual-identity.md`.
      Verify: `bin/check-theme` and `themes/references.tsv` for each built theme; a dated row for each declined one.
- [ ] **P23-T13 Angular Aria spike (maintainer decision).** Port `tree` or `combobox` in `lily-design-system-angular-headless` to `@angular/aria`. Measure lines removed, tests kept, bundle change and the effect on the peer range `>=20 <23`; confirm its stability status first. Weigh against the shared machine (competitive-position item 3).
      Verify: a recorded decision with the numbers.
      Decision: Try Angular's own accessibility package, `@angular/aria`, for one component?
      Advice: yes, as a measured trial only, once it is marked stable.
      Blocks: nothing.
Notes for P22-T11, T15, T16, T17, T19, T23, T26 and the P16 support policy are in
[the topic](spec/lessons/design-system-survey/index.md#notes-for-existing-tasks); read them when picking up those tasks.

_Done, now in [tasks-archive.md](tasks-archive.md): P23-T2, P23-T3, P23-T4, P23-T5, P23-T11, P23-T14, P23-T15, P23-T16, P23-T19, P24-T14, P24-T13, P24-T12, P23-T18, P23-T17._

## Phase 24 — Local CI/CD (2026-11-04)

Source and rationale: [spec/local-ci](spec/local-ci/index.md); plan: [plan.md § Phase 24](plan.md#phase-24--local-cicd-2026-11-04).
Nothing below was built when the phase was written. Web claims are marked unverified in the topic: re-check before relying on them.

- [ ] **P24-T7 Trial `act` on one job.** Run `verify` and one Playwright job with `act` (not installed); record what does not work and what the arm64 versus amd64 images change. Reported gaps (concurrency, parts of the `github` context, `workflow_dispatch` inputs, service containers) are from secondary sources and unverified. Not a gate.
      Verify: the notes in `spec/local-ci` list each failure with its job.
- [ ] **P24-T8 Trial a Forgejo runner with the unchanged `ci.yml`.** Register a Forgejo Actions runner on the Mac or a small VM against CodeFloe (the mirror moved from Codeberg 2026-12-23) and run one job from the same file.
      Verify: one job runs green on the Forgejo runner, or the notes name why it cannot.
- [ ] **P24-T9 Decide on a second forge's CI.** _(Maintainer decision.)_ Options (written for Codeberg; what CI CodeFloe offers is unchecked): Woodpecker on Codeberg by request form (hosted, "as-is and might break at any time", `linux/amd64` only), Forgejo Actions on your own runner (T8), a self-hosted GitHub runner, or none. A self-hosted runner on this public repository must run only `push` on `main`, never pull requests from forks. GitLab's open source program and the postponed GitHub self-hosted fee are unverified for 2026.
      Verify: the decision and its reason are recorded in `spec/local-ci`.
      Decision: Should a second code host also run the checks?
      Advice: no: `bin/ci` already runs them on any machine, and GitHub is the one that gates a release.
      Blocks: nothing.
- [ ] **P24-T11 Measure before optimising.** Record each job's duration and cache hit rate for a month (`gh run list`, `gh run view`); the 13 jobs repeat the same installs, so a shared cache or a combined install may save more than any local tool.
      Verify: a table of job, median minutes and cache hits is in `spec/local-ci`.

_Done, now in [tasks-archive.md](tasks-archive.md): P24-T1, P24-T2, P24-T3, P24-T4, P24-T5, P24-T6, P24-T10._

## Phase 25 — WAI-ARIA across the full catalog (2026-11-06)

From [docs/aria-assessment.md](docs/aria-assessment.md), measured on all 609 components with `docs/aria-assessment.tsv` per component: 31 confirmed axe failures, 131 with incomplete key evidence, 300 with incomplete ARIA evidence, 146 with complete automated evidence, and no screen-reader result at all. Contract fixes go to every catalog, Svelte first. In order of harm:

- [ ] **P25-T8 A second Core tier.** Add the hardest APG widgets to `bin/generate-core` as their own tier, with separate figures: `combobox`, `listbox`, `slider`, `splitter`, `tooltip`, `popover`, `autosuggest`, `multi-select`, `tool-bar`, `segment-group`, `file-tree`, `tree-menu`, `command`, `carousel`. Add e2e in three browsers and matrix rows.
      Verify: `bin/generate-core --check`; the first tier's figures do not change.
- [ ] **P25-T12 Screen-reader evidence.** _(Needs a person.)_ Fill the matrix for the 40 candidates: the two VoiceOver columns first ([session script](docs/screen-reader-session.md)), then NVDA, JAWS and TalkBack. Nothing can be called compliant until this has results.
      Verify: `bin/generate-core` shows Core members above zero.
- [ ] **P25-T13 An independent audit.** _(Maintainer decision; [docs/audit-readiness.md](docs/audit-readiness.md).)_ After T1 to T4, T12 and a published statement of what is covered.
      Decision: Pay for an independent accessibility audit?
      Advice: yes, when there is money for it: it is the claim adopters in health and government ask about first.
      Blocks: an accessibility statement that someone else has confirmed.

_Done, now in [tasks-archive.md](tasks-archive.md): P25-T1, P25-T2, P25-T3, P25-T4, P25-T5, P25-T6, P25-T9, P25-T10, P25-T14, P25-T15, P25-T16, P25-T17, P25-T18, P25-T19, P25-T20._

## Phase 29 — Lessons from openEHR (2026-11-16)

From [spec/lessons/openehr](spec/lessons/openehr/index.md). Order: T1 to T4 (contract changes to existing components and
`shared/clinical-format.ts`), then T5 to T8, then T9 and T10 (maintainer decisions). New components go through
`bin/new-component` into all nine catalogs, Svelte first; changes to shared modules include the C# port. Lily ships no clinical
logic: no constraint validation, no score sums, no unit conversion.

- [ ] **P29-T11b The guide's site page and its translations (maintainer decision).** The 2026-11-17 guide changes (Phases 29 to
      34: about 8 KB of new English) on `/patterns/healthcare/` and in its 63 unreviewed machine translations, which
      `bin/check-site-page-translations` requires to keep the English structure. About 500 KB of machine translation in all.
      Verify: `bin/extract-site-pages --check`, `bin/check-site-page-translations` and `bin/generate-locale-pages --check` pass.
      Decision: Publish about 500 KB of machine translation of the healthcare guide, unreviewed, in 63 languages?
      Advice: no: publish the new English and mark it as English in the other languages until a reviewer exists. A wrong clinical sentence is worse than an untranslated one.
      Blocks: P35-T9.

_Done, now in [tasks-archive.md](tasks-archive.md): P29-T1, P29-T2, P29-T3, P29-T4, P29-T5, P29-T6, P29-T7, P29-T8, P29-T9, P29-T10, P29-T11._

## Phase 32 — Lessons from Magic UI (2026-11-16)

From [spec/lessons/magicui](spec/lessons/magicui/index.md). Order: T1 and T2, then T3 and T4, then T5 and T6 (maintainer
decisions). No animation enters the headless layer.

- [ ] **P32-T6 Registry listing (maintainer decision).** List Lily's shadcn-compatible registry in the shadcn registry directory
      under a namespace.
      Verify: the decision is recorded in the topic.
      Decision: List Lily in the public shadcn registry directory?
      Advice: yes: it costs nothing and brings React and Svelte users.
      Blocks: people finding the registry.

_Done, now in [tasks-archive.md](tasks-archive.md): P32-T1, P32-T2, P32-T3, P32-T4, P32-T5._

## Phase 34 — Lessons from Retool's input components (2026-11-17)

From [spec/lessons/retool](spec/lessons/retool/index.md). Order: T2, then T1 and T3, then T4 and T5. New components go through
`bin/new-component` into all nine catalogs.

- [ ] **P34-T4 Multi-select listbox (maintainer decision).** `aria-multiselectable` on `listbox` with the APG keys.
      Verify: the decision is recorded in the topic; if built, key tests in all nine catalogs.
      Decision: Should `listbox` allow several choices?
      Advice: wait for an adopter: `CheckboxGroup` does this today with native controls.
      Blocks: nothing.

_Done, now in [tasks-archive.md](tasks-archive.md): P34-T1, P34-T2, P34-T3, P34-T5._

## Phase 35 — Quality and learning (2026-11-17)

Maintainer-directed, in this order.

- [ ] **P35-T9 Link the new tutorials and training from the tutorials index (waits on P29-T11b).** Cards for Alpine.js, Web
      Components, accessible forms, worldwide forms and `/training` on `/tutorials`, translated with the rest of that page into
      its 63 languages, or English cards accepted in the translations, as the maintainer decides.
      Verify: `bin/check-site-page-translations` passes with the cards in.
      Decision: May the tutorials page show English cards in its translated versions?
      Advice: yes, marked as English.
      Blocks: links to four finished tutorials and the training page.

_Done, now in [tasks-archive.md](tasks-archive.md): P35-T1, P35-T2, P35-T3, P35-T4, P35-T5, P35-T6, P35-T7, P35-T8._

## Phase 38 — The maintainer's queue (2026-11-18)

Maintainer-directed, in this order.

- [ ] **P39-T3 Observe composition through a browser and input method.** Use a Japanese or Korean IME in a searchable
      picker. Record the browser, OS, input method, active option and submitted value while composing and after commit.
      Verify that confirming a candidate leaves the picker open for selection and that selecting an option fires one change.
      Add a browser regression for the observed event sequence and link the human observation from the testing spec.
- [ ] **P39-T4 Review which marks search may ignore.** `shared/search-text.ts` currently folds both `की` and `कु`
      to `क`. Agree a matching policy with Hindi readers for these vowel signs. Verify the agreed behavior in filtering,
      highlighting and type-ahead, alongside the existing `cafe` / `Café` contract.

_Done, now in [tasks-archive.md](tasks-archive.md): P38-T1, P38-T2, P38-T3, P38-T4, P38-T5, P38-T11, P38-T6, P38-T7, P38-T8, P38-T9, P38-T12, P38-T10, P39-T1, P39-T2, P39-T5, P39-T6, P39-T7, P39-T8, P38-T13._

## Phase 41 — Public-sector health adoption (2026-11-21)

From a review of what a public-sector health digital team needs before it would adopt Lily alongside, then instead of, its
current design system. No person or organisation is named. Order: T1 first (a trust gap), then T2 and T3, then T4 to T6.

- [ ] **P41-T1 A reviewed Welsh label pack.** `cy-001` is an unreviewed machine draft, and equal treatment of Welsh is a core
      expectation of a Welsh public service. Have a Welsh-speaking clinician or translator review it, record who and when, and
      drop the "unreviewed" note for `cy-001` only.
      Verify: `bin/check-label-packs` passes; the label-packs topic records the review.
- [ ] **P41-T5b Ship an SBOM and check provenance.** A CycloneDX document per published package, generated in the release
      pipeline and attached to the release; a script that verifies each registry's provenance for the latest version.
      Verify: `bin/verify-published` reports provenance, and the assurance pack's gap rows are removed.
- [ ] **P41-T8a Translate the three new tile strings.** 51 of 59 languages done 2026-11-22 (unreviewed drafts; the Compare and Accessibility headings are the titles of each language's own pages). Open: Luxembourgish, Javanese, Hausa, Bhojpuri, Scottish Gaelic, Nigerian Pidgin, Khmer, Lao, Wu Chinese, Scots, Cornish and Maltese (English until a speaker supplies them), and a native-speaker review of the 51, as for the label packs. Original description: `styles`, `compare` and `accessibility` have English words only; every other
      language shows them (`homeTile` falls back). Add them to each language in `src/lib/i18n.ts`.
      Verify: `tests/home-tiles.spec.ts` no longer needs the English fallback for a language it lists; a check that every language
      in `i18n.ts` has all six tiles.

_Done, now in [tasks-archive.md](tasks-archive.md): P41-T2, P41-T3, P41-T4, P41-T5, P41-T5c, P41-T6, P41-T7, P41-T8, P41-T8b, P41-T9._

## Phase 43 — Mobile foundations (2026-11-22)

From adopter feedback asking for Lily's semantics in native mobile apps, and the research in
[spec/apple-swift](spec/apple-swift/index.md) and [spec/android-kotlin](spec/android-kotlin/index.md). This phase is shared by
both platforms and comes first: it decides what each component is on mobile and makes the logic portable before any Swift or
Kotlin UI is written. Order: T1 and T2 first (decisions), then T4 and T3 (logic), then T5 and T6 (assets).

- [ ] **P43-T3 Test vectors for the shared modules.** For each module a mobile package uses (search-text, typeahead,
      edit-history, filter-model, clinical-format, calendar-system, middle-truncation, wheel-picker, zones, direction,
      intl-labels), export input/output cases to `shared/vectors/{module}.json` from the TypeScript tests, and have those
      tests read the same file so the vectors cannot drift.
      Verify: `cd shared && pnpm test` passes and reads every vector file; a `--check` fails when a vector is edited without
      the tests agreeing.
      _(2026-11-22, progress: `shared/vectors/` holds 88 cases for `search-text`, `middle-truncation` and the locale-independent
      half of `clinical-format`, and `shared/vectors.test.ts` replays them, so a vector that disagrees with the module fails
      `pnpm test` (no separate `--check` is needed). The first run found that `ageParts` returned a negative day count after
      the end of a short month (31 January to 1 March: 13 months and −2 days); fixed in `shared/clinical-format.ts` and the C#
      twin, with tests, and synced to every copy. Still to add: typeahead, edit-history, filter-model, calendar-system,
      wheel-picker, zones, direction, intl-labels.)_
      _(2026-11-22, coverage: 93 cases now (truncation without `end`, emoji in search). They show that one astral character, such
      as an emoji, anywhere in the text turns off `highlightSegments` for the whole text, because the per-code-point fold is
      compared by UTF-16 length. It is the documented fallback, not a crash, but a search for "cafe" in "😀 cafe" marks nothing.
      Fixed the same day: `highlightSegments` compares folded code points, in `shared/search-text.ts` (synced to the 38 packages
      that carry it), Swift and Kotlin, with vectors for an emoji, a supplementary CJK character and a combining mark; the Svelte
      data grid's 249 tests pass.)_
      _(2026-11-22: `typeahead` (`isTypeaheadKey`, `nextTypeaheadState`, `findTypeaheadMatch`) and `direction`'s `logicalKey`
      added, 47 cases including Hangul, a supplementary ideograph, Greek and IME composition; ported to Swift (scalar comparison,
      so a Hangul initial matches as the TypeScript's code-unit comparison does) and Kotlin. 142 vectors, all three languages,
      100% of lines. Still to add: edit-history, filter-model, calendar-system, wheel-picker, zones, intl-labels.)_
      _(2026-11-22: `ips-sections` added (18 cases: the registry, required sections, ids, the contents with missing required
      sections appended), ported to Swift and Kotlin; 160 vectors in all.)_
      _(2026-11-22: `wheel-picker`'s pure functions added (51 cases: move keys by orientation and direction, the option nearest
      the centre, next index with disabled options, loop and page size, type-ahead), ported to Swift and Kotlin, the base for
      Android's `WheelPicker`; 211 vectors. The module folds with `toLocaleLowerCase`, so labels whose lower case depends on the
      locale (Turkish İ) are kept out of the vectors. Still to add: edit-history, filter-model, calendar-system, zones,
      intl-labels.)_
      _(2026-12-03: `edit-history` added (20 cases: recording ends the redo chain and keeps the newest within the limit, undo and redo
      move one record between the stacks or nothing, and which key presses are undo or redo), ported to Swift (`EditHistory`, generic
      over the value) and Kotlin (commonMain); each runner fails with Shift+Ctrl+Y read as redo. 231 vectors. Still to add:
      filter-model, calendar-system, zones, intl-labels.)_
      _(2026-12-05: `zones`' locale-independent half added (43 cases: `formatOffset`, `offsetMinutes`, `isDaylightTime`, with
      half and three-quarter hour offsets, Lord Howe's half-hour daylight time, Dublin and an unknown id), ported to Swift
      (`Zones.swift`) and Kotlin (`Zones.kt`, platform lookups in `jvmMain`); both runners fail when the daylight comparison
      is reversed. 405 vectors in all. Still to add: filter-model, calendar-system, intl-labels.)_
      _(2026-12-05: `filter-model`, `calendar-system` and `intl-labels` still have no vectors, and no Swift or Kotlin
      source uses them or an equivalent. This task is for modules a mobile package uses, so add each with its first port.)_
- [ ] **P43-T4 Identifier validation, written for the first time.** Corrected 2026-11-22: there
      are no validators to move. The 94 web identifier inputs validate nothing beyond the browser: 5 carry an HTML `pattern`
      (Ireland IHI, France NIR, UK NHS number, Northern Ireland H&C number, US SSN), the rest none, and no catalog computes a check
      digit. `spec/national-identifiers/national-person-identifiers.tsv` describes one in prose for 63 identifiers (Modulus-11, Modulus-97, Luhn,
      Verhoeff and others). Writing them is correctness-critical (a wrong validator rejects a real patient's number), so decide
      first: whether inputs validate at all or only format; and for each identifier, the authoritative algorithm source and
      official test numbers. Then, in `shared/identifiers.ts` with vectors (valid and invalid official examples), one identifier
      at a time, synced to the web catalogs and ported to `LilyCore` and `lily-core`; a `pattern` and grouping for display can
      come first, as they cannot reject a valid number if they are only advisory.
      Verify: per identifier, vectors from its official source pass in TypeScript, C#, Swift and Kotlin; the source is cited in
      the TSV.
      _(Decided 2026-11-22 by the maintainer: validate. Each input checks its format and, where the identifier has one, its
      check digit; an invalid number is an error the input reports, never a silent fix. Per identifier: the official algorithm
      source and test numbers first, then the validator with valid and invalid vectors.)_
- [ ] **P43-T5 Swift and Kotlin token output.** `bin/generate-theme-tokens --swift` and `--kotlin` write per-theme token files
      (colours in light, dark and high-contrast sets; `rem` to points and `dp`; type roles to text styles, never fixed
      sizes) for a first set of six themes: light, dark, NHS England, GOV.UK, USWDS and one non-Anglophone public-sector
      theme. Add the outputs to the Generated files table.
      Verify: `bin/generate-theme-tokens --check` covers the new outputs; `bin/check-generated-files` passes; the contrast gate
      holds for the generated pairs.
      _(2026-11-22, progress: done as `bin/generate-mobile-tokens` (a separate script; `--check` in `bin/test`, in the Generated
      files table) for the six themes, writing `LilyThemes/LilyTokens.swift` and the `lily-compose-themes` module. OKLCH is
      converted to sRGB (it reproduces daisyUI's `#422AD5` and GOV.UK's `#1D70B8`); rem is 16 points or dp; type stays with the
      platform's text styles. Tests in both languages check every light and dark pair at 4.5:1. Found: the NHS England
      themes' primary, `oklch(45% 0.17 251)`, is `#0054AE` in the browser too, not the NHS Blue `#005EB8` their comment
      names; decide whether to re-baseline it (a web theme change, not a mobile one). The same day, Swift's `LilyThemes` gained
      the themed `.lily` styles (alert, badge, tag, card, inset text, warning text, summary list item) and `.lilyTheme(_:)`,
      rendered in all six themes, at 100% of lines. Compose followed: `LilyDecoration` in `lily-compose` (applied after each
      component's semantics; `PlainDecoration` by default) and `LilyTheme(tokens) { }` in `lily-compose-themes`, tested to keep
      every component's semantics in every theme, with the rails drawn under Robolectric's native graphics. Not yet:
      high-contrast variants.)_
      _(2026-12-05: the high-contrast pair (`lightHighContrast`, `darkHighContrast`, from the web's `light-high-contrast` and
      `dark-high-contrast` tokens) is generated for Swift, Kotlin and MAUI, eight themes in all, with every colour pair and
      the link tested at 7:1 in all three. An app chooses them itself: nothing follows the system's contrast setting yet.)_
- [ ] **P43-T6 Label packs as mobile resources.** A copy of `shared/label-packs/*.json` in each mobile package's resources,
      kept by `bin/sync-shared-modules`, with a loader in Swift and Kotlin; optionally generated `.xcstrings` and `strings.xml`.
      A key a pack lacks stays unset, never another language.
      Verify: `bin/sync-shared-modules --check` passes; `bin/check-label-packs` covers the mobile helpers' keys.
      _(2026-12-03: the 64 packs are in Swift `LilyCore` (bundle resource `LabelPacks`) and Kotlin `lily-core` (JVM resources), kept by `bin/sync-shared-modules` (which also removes a pack that leaves `shared/`), with `LabelPack.load(locale)` and `string(path…)` in both: no pack or no key gives nil/null, never another language, and a malformed locale throws. Four tests in each language, each proved to fail without the locale check. Open: the optional `.xcstrings` and `strings.xml`, and the label-pack check over the mobile helpers' keys once there are mobile helpers.)_

_Done, now in [tasks-archive.md](tasks-archive.md): P43-T1, P43-T2, P43-T7._

## Phase 44 — Apple Swift (2026-11-22)

A Swift package of SwiftUI components: [spec/apple-swift](spec/apple-swift/index.md). Depends on P43-T1 to T4. Order: T1, T2,
T3, then T4 and T5 together, then T6 to T8.

- [ ] **P44-T2 `LilyCore` from the vectors.** Port the P43-T3 modules and the P43-T4 identifier validators to Swift, with
      Swift Testing reading every vector file.
      Verify: `swift test` passes on macOS and Linux; every vector file is read.
      _(2026-11-22, progress: `search-text`, `middle-truncation` and the locale-independent `clinical-format` functions pass all
      88 vectors on macOS; breaking `foldText` makes 12 cases fail. Linux not run yet. The rest follow P43-T3 and T4.)_
      _(2026-12-28: Linux run and now in CI (`bin/ci --job swift-linux`): all 52 `LilyCore` tests, every vector file read,
      pass on Swift 6.3.3. `LabelPack.locales` did not compile there and now lists the resource folder itself; the manifest
      offers only `LilyCore` on Linux, the other products being SwiftUI.)_
- [ ] **P44-T3 Style protocol pattern and a first slice.** Define the `{Name}Style` / configuration / `.plain` / `.lily`
      pattern and ship it for a first slice of `lily` components: `field` (label, hint, error message), `error-summary`
      (takes VoiceOver focus and lists links to fields), `summary-list`, `alert`, `warning-text`, `badge`, `tag`, `card`,
      `empty-state`. Each gets an "Apple" section in its `AGENTS.md` with the accessibility and keyboard contract.
      Verify: a UI test per contract clause; no hardcoded user-facing string (a Swift rule in `bin/check-worldwide` and
      `bin/check-built-english`).
      _(2026-11-22, progress: the pattern and `Field`, `ErrorSummary`, `SummaryList`, `SummaryListItem`, `WarningText` and
      `LilyAlert` are in `LilyUI`; each keeps its accessibility outside the style, and the decisions that can be computed are in
      `LilySemantics` with five Swift Testing tests. `Badge`, `Tag`, `Card` (with heading levels) and `InsetText` followed the same day. Not yet: a linked card; the per-clause UI tests (they
      need the example app, P44-T5); the Swift rule in the string checks. The six AGENTS files gained a "Mobile" section,
      Apple and Android together, on 2026-11-22.)_
- [ ] **P44-T4 Healthcare and identifier views.** `observation-view`, `allergy-record-list`, `medication-view`, `age-view`,
      `duration-view`, `early-warning-score-view` in `LilyUI`; the identifier `-input` / `-view` pairs in `LilyIdentifiers`
      (start with the types the first adopter needs, then all 94), each input with the right `keyboardType`, autocorrection
      off and no autofill leak, each view with a grouped spoken form.
      Verify: UI tests per clause; the input properties asserted for every identifier input.
      _(2026-11-22, progress: `ObservationView` done, with its rules as `ObservationRules` in `LilyCore` (seven tests): a missing
      result speaks its status words, any status but final is shown, no flag is inferred from a range, value and unit are
      joined by a no-break space, missing words warn in debug builds. In the example catalog. `AgeView` and `DurationView`
      followed the same day, then `AllergyRecordList` and its item on `AllergyRules`, then `MedicationView` (tall man segments), then `EarlyWarningScoreView`, then `DecisionSupportCard`
      (a refused dismissal moves VoiceOver to the reasons), then `RecordList` and `RecordListItem` on `RecordRules`; the five
      specialised record lists are a pattern of these on mobile, then `InternationalPatientSummary` and its section on the
      ported IPS registry (contents call back to the app; missing required sections are added). Still to do: the identifiers.)_
      _(2026-12-03, the identifiers begin: `shared/vectors/national-identifiers.json` (16 cases, `stripSeparators` and
      `validateNhsNumber`, ASCII digits only) replayed against the TypeScript, and the NHS number validator ported to Swift `LilyCore`
      and Kotlin `lily-core`, each vector runner failing when a full-width digit counts as a digit. Then the same day the `LilyIdentifiers`
      product: `EnglandNationalHealthServiceNumberInput` (number pad; autocorrection, capitalisation and autofill off; privacy
      sensitive; its `IdentifierInputTraits` asserted in a test) and `EnglandNationalHealthServiceNumberView` (spelled out a
      character at a time, its separators as pauses), neither validating; four tests, failing when autocorrection is on, and an
      iOS Simulator build. Next: the other validators and their inputs and views, family by family, and the same in Kotlin.)_
      _(2026-12-03, the hand-ported validators were reverted: 32 further validators had been copied into Swift `LilyCore` and Kotlin
      `lily-core`, but every national identifier is already a generated package in 15 languages, Swift and Kotlin included, in
      publicprojects-io/identifiers, built from Lily's vectors. Lily keeps the NHS number validator and its input and view, and will
      depend on those packages for the rest when the maintainer asks for the switch. The inputs and views remain Lily's work.)_
- [ ] **P44-T5 Example app.** `lily-design-system-swift-examples`: home, a searchable component list and a detail screen per
      shipped component (demo, code, variants), plus patient banner, vaccination record and contact form screens.
      Verify: `performAccessibilityAudit()` passes on every screen (ignores listed with reasons; the list may only shrink);
      the Dynamic Type sweep (default, `accessibility3`, `accessibility5`) finds no clipped text or controls.
      _(2026-11-22, progress: `LilyUIExamples` in the package holds a worked example of each of the nine `LilyUI` components,
      with its code, and `ExampleCatalog`, a searchable list and detail screen (search through `LilyCore`'s folding). Tests
      render every example and the catalog. Then `lily-design-system-swift-examples`: a hand-written Xcode project (synchronized
      folders) with the app and a UI-test target, depending on the package locally. `performAccessibilityAudit` passes on the
      catalog and every detail screen at the default and largest text sizes (iPhone 17 Pro simulator). Getting there found and
      fixed, in Lily: ten views that dropped the static-text trait (the audit took them for undersized controls), and button
      and link tint below 4.5:1 (now the generated `link` token); in the app: code samples as selectable text (one line high).
      Exclusions are in `isIgnored` with reasons (system search field and bars, the scroll-edge effect). Still to do: UI tests of
      each component's accessibility tree, the Dynamic Type clipping sweep, composed screens.)_ _(2026-12-08: the catalog had
      fallen behind the package. `rail-nav` and `nest-nav` (P66-T4) now have worked examples, in Swift and Kotlin alike.
      Still without one: `date-field`, `quantity-input`, `repeatable-fieldset` and `step-list` (and `disclosure` in Kotlin);
      the "every shipped component" test lists slugs by hand, so it did not notice. Next: the four, then make the test compare
      with the package's own list.)_ _(2026-12-08, later: done. `date-field`, `quantity-input`, `repeatable-fieldset` and
      `step-list` in both catalogs, and in Kotlin `disclosure` and the two NHS number components, which the new check found.
      Each catalog now has a test that reads its package's sources (Swift: every `public struct …: View` in `LilyUI`; Kotlin:
      every capitalised `@Composable public fun` in `lily-compose`) and fails when one is used in no example's code; the
      Swift one fails with "no example uses [StepList]" when that example's code is renamed. Found on the way: `lily-compose-examples`
      lint failed on six `java.time` calls in `MoreScreens.kt` and `PatientScreens.kt` that need API 26 while `minSdk` is
      24, so those screens would crash on Android 7. Fixed the same day with `java.text` (strict, UTC), no new dependency; lint
      has 0 errors, and a test that an impossible date (30 February) or month (13) is still an error fails on a lenient parse.)_
      _(2026-12-28: the catalog audit on the iPhone 18 Pro (iOS 27.2) and iPhone 17 Pro (iOS 26.1) simulators
      reports possible clipping of `UISearchBarTextField` at larger Dynamic Type sizes. The original example
      app also failed on iOS 27.2. Showing the search drawer and shortening the prompt independently failed
      to clear the report. Separate search field screenshots showed the entire original prompt at both
      `accessibility3` and `accessibility5` on both simulators. The audit still fails. No exclusions added.)_
- [ ] **P44-T7 Skill, docs and `bin/ci`.** `lily-design-system-swift-skill`; a Swift tab in shipped components' usage on the
      docs site; `bin/ci --job swift`; Apple columns in `docs/screen-reader-matrix.md` (VoiceOver, Voice Control, Switch
      Control, Full Keyboard Access).
      Verify: `bin/ci --job swift` passes locally; the skill passes the skill checks in `bin/test`.
      _(2026-12-28, progress: `bin/ci --job swift` and `--job kotlin`, run by `.github/workflows/mobile.yml` when those
      packages or `shared/vectors` and `shared/label-packs` change. No workflow had run either toolchain, and the Kotlin
      line floor had fallen to 87.9% unseen. Restored to 100%: each example screen is now driven through its own controls,
      which found that after a new session the first "Stay signed in" was never answered (fixed; Swift now binds a reply to
      the session that asked). Still to do: the skill, the docs-site tab and the screen-reader columns.)_
      _(2026-12-28: `lily-design-system-swift-skill` added, its sample compiled against `main` and release 0.3.0. Still to do:
      the docs-site tab and the screen-reader columns.)_
- [ ] **P44-T8 Brand theme and time-zone helpers.** `ThemePicker` for an app's brand themes (`@AppStorage`) and
      `TimeZonePicker` on Foundation names ordered by UTC offset. Text-size, motion, locale, share, search, date-time and
      colour pickers are declined or native (see the topic).
      Verify: tests per clause; the helpers' AGENTS files name the declined pickers and their native replacements.

_Done, now in [tasks-archive.md](tasks-archive.md): P44-T1, P44-T6._

## Phase 45 — Android Kotlin (2026-11-22)

Kotlin libraries of Jetpack Compose components: [spec/android-kotlin](spec/android-kotlin/index.md). Depends on P43-T1 to T4.
Same order as Phase 44; the two can run side by side once P43 is done.

- [ ] **P45-T2 `lily-core` from the vectors.** Port the P43-T3 modules and the P43-T4 validators to Kotlin `commonMain`, with
      `kotlin.test` reading every vector file.
      Verify: `./gradlew :lily-core:allTests` passes; every vector file is read.
      _(2026-11-22, progress: JVM target only; the same three modules as P44-T2 pass all 88 vectors, and a broken `foldText`
      fails them. Dates are UTC epoch milliseconds, with a civil-date algorithm, so no date library is needed.)_
- [ ] **P45-T3 Composable pattern and the first slice.** The `{Name}Defaults` / colours / slots / `modifier` pattern on
      foundation only, for the same first slice as P44-T3, with `error(...)`, `heading()`, `paneTitle`, `liveRegion` and
      traversal semantics as the semantics map says, a 48dp minimum target, and an "Android" section in each `AGENTS.md`.
      Verify: a Robolectric semantics test per clause; no hardcoded string or `stringResource` default.
      _(2026-11-22, progress: `Field`, `ErrorSummary`, `SummaryList`, `SummaryListItem`, `WarningText` and `LilyAlert` on
      foundation only, with eight Robolectric tests of the semantics tree; removing `heading()` from the error summary's title
      fails one. `LilyBadge`, `Tag`, `LilyCard` and `InsetText` followed the same day (12 tests, 100% of lines). Not yet: a linked
      card. The AGENTS files have a "Mobile" section.)_
- [ ] **P45-T4 Healthcare and identifier composables.** As P44-T4, with `KeyboardOptions` asserted for every identifier input.
      Verify: Robolectric tests per clause; ATF (`enableAccessibilityChecks()`) passes on an API 34+ emulator.
      _(2026-11-22, progress: `ObservationView` done on the same `ObservationRules` (in `lily-core`, six tests), with a hidden
      `Canvas` meter and `LilyWarnings`; in the example catalog. `AgeView`, `DurationView`, `AllergyRecordList`, `MedicationView`, `EarlyWarningScoreView` and `DecisionSupportCard` (reasons as a radio group) and `RecordList` (a struck-through
      text style for records entered in error) and `InternationalPatientSummary` (with a new `Disclosure`, since foundation
      has none) followed. ATF not run yet.)_
      _(2026-12-03, the identifiers begin, as on Swift: `EnglandNationalHealthServiceNumberInput` (a number keyboard, nothing corrected or
      capitalised, no autofill content type; the options are `IdentifierInputs.digits`, a value the test asserts) and
      `EnglandNationalHealthServiceNumberView`, whose spoken form `spokenIdentifier` gives each digit with a pause between the
      groups ("9 4 3, 4 7 6, 5 9 1 9"), since Compose has no spell-out-characters setting. Neither validates; the app calls
      lily-core's `validateNhsNumber`. Three Robolectric tests, failing when autocorrection is on. Next: the other validators.)_
- [ ] **P45-T5 Example app.** `lily-design-system-android-examples`, adaptive (list-detail on wide windows), with the same
      screens as P44-T5.
      Verify: every screen at 320dp, font scale 1.0, 1.5 and 2.0 and a large resizable window shows no clipped text or lost
      control (`DeviceConfigurationOverride`); ATF passes with ignores listed and reasons.
      _(2026-11-22, progress: `lily-compose-examples` holds a worked example of each of the nine `lily-compose` components, with
      its code, and `ExampleCatalog`, a searchable list and detail view (navigation left to the app). Six Robolectric tests,
      100% of lines. Then `lily-compose-examples-app`, an application module hosting the catalog in `LilyTheme`, light or dark
      with the system, edge to edge, system back closing a detail, its words in `strings.xml`: `assembleDebug` builds an APK,
      lint is clean. Building it found that Compose 1.13 needs `minSdk` 24, so every module moved from 23. Still to do: run it
      on an emulator, ATF and the size sweep.)_
      _(2026-11-22: ATF runs. `AccessibilityChecksTest` (androidTest, `enableAccessibilityChecks()`) checks the catalog and every
      detail view on the `Pixel_10_API_37` emulator, and passes at font scale 1.0 and 2.0 (`adb shell settings put system
font_scale 2.0`). Its first run found the catalog's search field 44dp tall; it now has the 48dp minimum. Still to do: the
      320dp and large-window size sweep, and running ATF on each component's own composable in `lily-compose`.)_
- [ ] **P45-T6 Publish to Maven Central.** Prepared 2026-11-23: `maven-publish` and `signing` on `lily-core`, `lily-compose`, `lily-compose-themes` and `lily-compose-examples` (POM with name, description, url, the seven licences at the recipient's option, developer and scm; an empty javadoc jar; signing only when `SIGNING_KEY` is set), and `bin/publish-kotlin` (`--dry-run` builds every publication into `build/repo` and checks each POM, which passes; a real run needs `CENTRAL_USERNAME`, `CENTRAL_PASSWORD`, `SIGNING_KEY`, `SIGNING_PASSWORD` and a green receipt). Not done, and not mine to do: verify the `io.github.lilydesignsystem` namespace in the Central Portal, make a Portal token and a signing key. Original: Verify the `io.github.lilydesignsystem` namespace (or a domain the project owns),
      sign artifacts, add `bin/publish-kotlin` publishing from the monorepo like `bin/publish-helpers`, and extend
      `bin/check-package-metadata` and `bin/verify-published` to the POMs. Ask before the first publish.
      Verify: a fresh Android Studio project resolves the release from Maven Central and builds.
- [ ] **P45-T7 Skill, docs and `bin/ci`.** `lily-design-system-kotlin-skill`; a Kotlin tab on the docs site; `bin/ci --job
kotlin` (JVM) and `--job kotlin-emulator` (ATF); Android columns in the screen-reader matrix (TalkBack, Switch Access,
      Voice Access, hardware keyboard).
      Verify: both jobs pass locally.
      _(2026-12-28: `bin/ci --job kotlin` passes and runs in CI; `lily-design-system-kotlin-skill` added, its sample compiled
      against the modules. Still to do: the docs-site tab, `--job kotlin-emulator` and the screen-reader columns.)_
- [ ] **P45-T8 Helpers and Compose Multiplatform.** `ThemePicker` (DataStore), `TimeZonePicker`, a thin per-app language
      helper over `LocaleManager`, and a `ColorPicker` (Compose has none). Run one `lily-compose` screen under Compose
      Multiplatform on iOS with VoiceOver and record the result; it is a bonus, not the Apple product.
      Verify: tests per clause; the CMP result recorded in the Android topic.

_Done, now in [tasks-archive.md](tasks-archive.md): P45-T1._

## Phase 48 — Quality review (2026-11-24)

From [spec/quality-review](spec/quality-review/index.md); the numbers in brackets are its findings. Order: T1 to T4 first.

### Claims and privacy

### Gates

### Code

### Releases and docs

- [ ] **P48-T19 One register in the Javanese pack, and native review (20).** Verify: a speaker's review, then `reviewed: true`.

_Done, now in [tasks-archive.md](tasks-archive.md): P48-T1, P48-T2, P48-T3, P48-T9, P48-T4, P48-T5, P48-T6, P48-T7, P48-T8, P48-T10, P48-T11, P48-T12, P48-T13, P48-T14, P48-T14b, P48-T15, P48-T16, P48-T17, P48-T18._

## Phase 49 — Lessons from the project and healthcare audit (2026-11-25)

From an audit of 2026-11-25, which names the revision it read (`git show 2dd6b65d0:docs/audits/gpt-6-2-astra-high/index.md`). T1 to T7 are built
and unreleased; T8 to T13 are open, and T9 to T12 need people.

- [ ] **P49-T9 Two assisted tasks with people (screen reader).** A clinician finds which of two similar names has a corrected
      result; a patient or carer says whether an allergy was ruled out or not known. Confirm the spoken order of a withdrawn
      result. _(Needs people.)_ Verify: browser, assistive technology, language and misunderstanding recorded, and a retest.
- [ ] **P49-T10 Review by a pharmacist or nurse, a laboratory or clinical reviewer, and a clinical safety lead** of the medicines
      chart, the corrected result and the hazard log. _(Needs people.)_ Verify: their names, dates and changes recorded.
- [ ] **P49-T11 A theme and language evidence page.** A clinical example in ordinary, forced-colours and narrow layouts, and a
      right-to-left fixture mixing a name, number and unit, read by a fluent reviewer. _(The reading needs people.)_
      Verify: theme, locale and date published with the result.
- [ ] **P49-T12 An outside team installs and explains one summary** from one page: exact versions, framework, synthetic example,
      limits and fix history. _(Needs people.)_ Verify: done without maintainer help.
- [ ] **P49-T13 Which package was tested.** With P48-T3, P48-T6 and P48-T17: for each safety rule, runtime, package version,
      commit, job and outcome, skipped checks included, and one dated release matrix. Verify: one fix traced from its
      requirement to the installed package.
- [ ] **P49-T14 Fill the register's blanks.** _(2026-11-25: HC-C1, C9, C11 and F15 tested in six more catalogs and Blazor; a
      mutation of each caught in React; existing Blazor, Swift and Kotlin tests cited.)_ Left: HC-C5 in Web Components, Nunjucks and
      Blazor, where a missing status does not warn, and the Swift and Kotlin component rules.
      Verify: the table has no blank that is not explained.

_Done, now in [tasks-archive.md](tasks-archive.md): P49-T1, P49-T2, P49-T3, P49-T4, P49-T5, P49-T6, P49-T7, P49-T8, P49-T15, P49-T16, P49-T17, P49-T18, P49-T19, P49-T20, P49-T21._

## Phase 50 — Lessons from the four audits (2026-11-25)

The audits are deleted from the tree and kept in history: `git show 2dd6b65d0:docs/audits/<path>`. They are
`gpt-6-2-astra/index.md` (a production audit for healthcare, at revision 8f5c98174), `gpt-6-2-astra-high/index.md` (Phase 49),
`mistral/` (2026-11-04) and `mistral-medium-3-5-high/index.md`. T1 to T5 are safety findings in the revision prepared for release;
each was checked against the source on 2026-11-25, not reproduced in a browser here.

### Safety: what happens between two valid states (audit 1 to 5)

- [ ] **P50-T6 A shared table of state transitions.** Each rule's transitions and expected outcome, driven by each framework's own update,
      beginning with T1 to T4; published per runtime and package version. Add the conflicting list and the stale reason to the worked
      hazard log, and ids to `spec/healthcare-ui/requirements.md`. Verify: each planted defect fails in each runtime that has the part.
      _(2026-12-09, first part: `shared/clinical-transitions.ts` holds ten transitions, HC-T1 to HC-T10 in the register (a result masked, withdrawn, corrected, replaced by another patient's, and its words gone blank four ways; a list with an entry told none known, and another patient's; an override reason after a new card, after it is no longer offered, and on the same card), each a mounted component given one complete set of props after another, with what it must and must not show in text and attributes. Runners in Svelte (rerender), React (rerender), Vue (reactive props and slot), Solid (a signal) and Web Components (attributes) apply each step through the framework's own update; all pass. Planted defects, each run in all five: a blank label taken for words (HC-T5 fails), no conflict found (HC-T6), the status read once at mount (HC-T1 and HC-T3; Vue and React also HC-T2, Web Components every transition, since its defect stops all updates) and one identity for every card (HC-T8). `bin/generate-clinical-transitions` publishes `spec/healthcare-ui/transitions.md` with each runtime's package and version; its `--check` is in `bin/test`. The worked hazard log's conflicting list (4) and stale reason (5) were already there; their evidence, and that of 2 and 6, now names the transitions. Left: runners for Blazor (a C# reading of the table), Alpine.js, the Nunjucks client script, Swift and Kotlin; and running against the packed packages rather than source. Open when saved: cspell flags "Nunjucks" in `bin/generate-clinical-transitions`, though the word is used throughout the repository; check whether the spell check covers `bin/` before rewording.)_ _(2026-12-17, Angular: `components/clinical-transitions.spec.ts` runs the table with `ComponentRef.setInput`, a prop a step leaves out set back to the input's own default, and a record list through a host whose signal holds the step and its projected entries; all ten pass. Planted defects: a blank label taken for words fails HC-T5, no conflict found HC-T6, the status read once at mount HC-T1 and HC-T2 (the plant froze the missing and withdrawn checks; the preliminary label still read the live status, so HC-T3 passed), and one identity for every card HC-T8. The shared table now reads `step.props["dismissLabel"]`, as Angular's `noPropertyAccessFromIndexSignature` requires. `bin/generate-clinical-transitions` lists six runtimes.)_
      _(2026-12-28, Blazor: bUnit runs all ten transitions on mounted components with parameter and child content updates.
      The generator exports the shared table as JSON, reads the Blazor package version and checks the fixture for drift.
      All ten passed. Four isolated mutations failed as expected. Blank words failed HC-T5, an ignored conflict HC-T6,
      status frozen on mount HC-T1 through HC-T3, and a constant card identity HC-T8. Seven runtimes now run the table.)_
      _(2026-12-28, Android: `ClinicalTransitionTest.kt` recomposes one mounted component per case under Robolectric.
      HC-T6 step 3 failed against the web expectation. The test records the existing mobile behavior for that step
      pending review. The other steps agree. Four isolated mutations failed as expected. Blank words failed HC-T5,
      a missed conflict HC-T6, status frozen on mount HC-T1 through HC-T3, and a shared card identity HC-T8.
      The Android build and `checkNoMaterial` passed. The generator checks the version, runner, case ids and JSON fixture.)_
      _(2026-12-28, local package checks: `bin/test-packed-clinical-transitions` runs the suites in isolated consumers.
      All ten tests passed for each of six npm tarballs, the Blazor NuGet package and the Android release AAR with
      its core JAR, including the Android exception above. These are local builds.)_
      _(2026-12-28, SwiftUI: all ten XCUITests passed against the local package and an isolated copy of its SwiftPM
      sources on iOS 27.2. They inspect the accessibility tree and observation style fields, operate the picker
      and verify the dismissal callback. Four isolated faults failed as expected on iOS 26.1. Blank words failed
      HC-T5, a missed conflict HC-T6, a frozen status HC-T1 to HC-T3 and a constant card identity HC-T8.
      SwiftUI shares the HC-T6 step 3 exception with Android. Keep this open pending the decision above.)_
### Examples, privacy and release

- [ ] **P50-T9 What replay and error tools receive.** An independent check of custom-element host attributes and DOM updates
      (`check-phi-attributes` reads Svelte only), with synthetic sentinel values through a record switch, a mask and an error.
      Verify: a value planted in each is found, or absent, as `PHI.md` says. _(A configured staging deployment needs an adopter.)_
      _(2026-12-09, the in-repository part: `lily-design-system-web-components-headless/phi-sentinels.test.ts` renders the 30 components of `phi-attributes.tsv` (copied into the package by `bin/sync`) in jsdom with a distinct sentinel in every attribute each reads, observed or read once on upgrade. A value reaches only an attribute listed for its component (relations built from the consumer's `id` aside, as in `bin/check-phi-attributes`), and listed attributes do carry them; `age-view`, `duration-view` and `date-time-view` render the value and leave none on the host; after a switch to a second record, nothing of the first is in an attribute or text; a record masked from the start or after it was shown shows only its label and status words (HC-C12, HC-C16); and no value is in a console line or an error, including `international-patient-summary`'s, which the sweep raises. Each was shown to fail with a planted defect: the host keeping `value`, an unlisted `data-phone`, a stale `data-status`, a label in an error, masking turned off. It agrees with `PHI.md`; no correction was needed. Left: the other catalogs are read from source only, and the staging deployment with a real replay and error tool needs an adopter.)_
- [ ] **P50-T10 A real publish needs evidence for its commit, in CI too.** `publish.yml` runs a real publish with no dependency on a
      green CI run, and the scripts skip the receipt when `CI` is set. With P48-T15 and P49-T13: the smoke test covers the transitions,
      and the release note links digest, rule, runtime, job and skips. Verify: a planted failed clinical check stops a publish. _(2026-11-30: `publish.yml` runs `bin/check-ci-green` before a real publish: it stops unless a completed `ci.yml` run for the commit succeeded, so a failed check (the planted failure in `bin/check-ci-green.test`), a run still going, no run, or GitHub not answering each stop it; the `only` input no longer reaches the shell as pasted text. Open: the smoke test over the transitions, and the release note's links.)_
- [ ] **P50-T11 Clinical users and assistive technology on a change.** A clinician and an assistive-technology user review a corrected
      result and an alert, by keyboard only, at high zoom, with a long translated label. With P49-T9. _(Needs people.)_
      Verify: what was identified, announced and misunderstood, and the retest.
### From the Mistral audits: open

- [ ] **P50-T12 A quick start per framework.** `INSTALL.md` is generic. Verify: an outside reader renders a component in five minutes. _(2026-11-29: `INSTALL.md` now has a quick start for all ten catalogs (Solid, Web Components and Alpine.js added, each from its package's own documented usage), the requirements of each, and the published versions with their `next` tags as of today; the HTML section named the Alpine identifiers package and now names `html-headless-identifiers`. Open: the Verify, an outside reader timed on each.)_
- [ ] **P50-T17 Screen-reader testing for newcomers.** Fold what is useful in the Mistral guide (one component, one combination) into
      `docs/screen-reader-session.md`, after checking its VoiceOver commands, some of which look wrong. Verify: followed once for real.
### For the maintainer

- [ ] **P50-T26 Decide which of these to take up.** People or money: an external WCAG and security audit, grants and sponsors, a second
      publisher and co-maintainers (P16-T10), an enterprise support offer. Outreach: an organization profile README, a press kit, a
      newsletter, an adopter showcase (no adopter is recorded), a content calendar, talks, videos, workshops, coding challenges, a
      certificate, a contributors page. Engineering: one pnpm workspace, commit linting, automated releases, Windows and macOS runners,
      self-hosted runners (P24-T9), deployment previews, SonarQube, a Figma exchange, a shared types package.
      Decision: Which of the audits' larger suggestions do you want, such as a co-maintainer, a newsletter or paid support?
      Advice: a second person who can publish comes first: today one lost account stops every release.
      Blocks: the project outliving one maintainer.
- [ ] **P50-T27 Decide whether to stop adding components until Lily Core has members.** The Mistral assessment's main advice. Core has 0.
      Decision: Stop adding components until Lily Core has members?
      Advice: yes: Core has no members yet, and proving some of the 674 components matters more to an adopter than a 675th.
      Blocks: effort for proving the components that exist.

Already done or tracked, so not repeated: CI green, pre-push hooks, frozen lockfiles, type checking and lint in CI, caches, Dependabot,
the weekly security audit, coverage floor, mutation, property and benchmark tests, visual regression, axe in every app, keyboard gaps,
Popover API, form reset, coarse-pointer targets, forced colours, reduced motion, theme references, the shadcn registry, the framework
comparison, component contracts on the site, training (P35-T5), the playground (P22-T22), stale counts (P48-T17), adopter lint rules.
Declined: the assessments' metrics (stars, downloads, coverage, open issues), which cite no source; IE11; a 20-second `bin/test`.

_Done, now in [tasks-archive.md](tasks-archive.md): P50-T1, P50-T2, P50-T3, P50-T4, P50-T5, P50-T7, P50-T8, P50-T29, P50-T28, P50-T13, P50-T14, P50-T15, P50-T16, P50-T18, P50-T19, P50-T20, P50-T21, P50-T22, P50-T23, P50-T24, P50-T25, P50-T32, P50-T33, P50-T34, P50-T35, P50-T31, P50-T30._

## Phase 51 — Project tutorials (2026-11-25)

Requested by the maintainer: tutorials that teach how to build three of our projects, each leading on to the real one. Contract:
[spec/tutorials](spec/tutorials/index.md).

- [ ] **P51-T5 A developer new to Lily follows one, start to end.** Verify: what stopped them, and the fix. _(Needs a person.)_
- [ ] **P51-T8 The project tutorials' finished apps in the example apps?** Or a repository to clone. Decide with T5.
      Decision: Should the tutorials' finished applications live in this repository or in one that people clone?
      Advice: one repository to clone, after a reader has followed a tutorial (P51-T5).
      Blocks: nothing.

_Done, now in [tasks-archive.md](tasks-archive.md): P51-T1, P51-T2, P51-T3, P51-T4, P51-T6, P51-T7, P51-T9._

## Phase 52 — Test implementations: Playwright and Selenium (2026-11-25)

Requested by the maintainer: two subprojects of annotated end-to-end tests of every Svelte headless component, for developers learning
test automation to copy into their own code: `lily-design-system-svelte-headless-testing-with-playwright-typescript` and
`lily-design-system-svelte-headless-testing-with-selenium-javascript`.

Decided by the maintainer, 2026-11-25: the tests run against the SvelteKit example app, made live; the 473 core components first, then
the 188 national identifiers; one self-contained file per component, with no shared helpers; Mocha for Selenium.

Defaults, told to the maintainer: a pilot of about ten components is reviewed before the rest; not published to npm; weekly in CI;
Playwright in Chromium, Firefox and WebKit, Selenium in Chrome and Firefox.

- [ ] **P52-T1 The spec topic**, `spec/testing-implementations/index.md`: the file shape, what an annotation must explain, locators by
      role and name, what each kind of component is tested for, and what is not (the theme, or Lily's internals).
- [ ] **P52-T2 Make the SvelteKit example app live.** `/components/{slug}` renders `{@html}` from `component-demos.ts`, so nothing on it
      behaves. One `src/lib/live/{slug}.svelte` per component, shown in place of the static demo with its own source; the static map
      stays for the other example apps. A list of components still static, which may only shrink. The existing
      `e2e/components/*.spec.ts` and the visual references move with each batch.
      Verify: each live page passes its existing spec and axe, and renders the same root element as the static demo.
- [ ] **P52-T3 The pilot, both projects.** About ten, one of each kind: `button`, `text-input`, `dialog`, `tab-bar`, `accordion-nav`,
      `dropdown-menu`, `combobox`, `data-table`, `allergy-record-list`, `progress`. Verify: the maintainer's review.
      Action: Review the ten pilot tests (Playwright and Selenium) and say whether the pattern is right.
      Advice: an agent can write the pilot first; the review comes before the other components.
      Blocks: the rest of Phase 52.
- [ ] **P52-T4 The rest of the 473**, in batches by category, live page first.
- [ ] **P52-T5 The 188 national identifiers.**
- [ ] **P52-T6 The checks.** Every component has a file in each project, no file imports a local helper, each test is proved to fail
      against a planted fault, and both suites run weekly.
- [ ] **P52-T7 Selenium needs Node 26.12.1 or 24.22.1** (`selenium-webdriver` 4.54); the maintainer's machine has 26.8.1. Upgrade, or
      pin an older release whose engines allow it.

## Phase 53 — Lessons from the worldwide healthcare audit and the FAQ (2026-11-26)

Two audits, deleted from the tree and kept in history: `git show 7292d3ada:docs/audits/<path>`, and their revisions of 21:05 at `fb5b99cd8` (T11 to T13 come from those). `gpt-world-research/index.md` is a
healthcare software audit against ten systems worldwide (KenyaEMR, Bahmni, NHS e-Referral and TrakCare, Dr@Hakeem, e-SUS APS, DHIS2,
the Community Health Toolkit, ABHA, MyKanta and My Health Record, the NHI) and four certification programmes, at `a9761da28`.
`gpt-faq/index.md` is a newcomer FAQ with its research, at `7ff0e2b41`. Each finding below was checked against the source on
2026-11-26.

Assessment: the one reproduced defect (T1) is real and worse than reported. The search's Mary Jones has the summary's Alexandra's
NHS number and Chidi Okafor has Alexander's, so the example teaches a link that lands on a different person with the same number.
Fix it first. The four FAQ findings (T6 to T9) are true and small. The workflow examples (T2 to T5) are sound and in Lily's lane:
composed example pages from existing components, with clinical meaning, permissions and storage left to the service. No new
component is proposed, and none is needed until two workflows need semantics the catalog lacks. The certification table (T10) is
advice for adopters; Lily can supply evidence records, not certification.

### Safety

### Workflow examples (SvelteKit example app, synthetic data, no new package)

### Assurance

- [ ] **P53-T10 Certification-ready evidence.** For each hazard, the display control Lily tests apart from the service behaviour and the
      residual risk a local owner holds (DCB0129 and DCB0160); evidence tagged by care setting, role, language and activity (SBIS);
      a versioned task script for an adopter's usability study (ONC 170.315(g)(3)). Decline a certificate-verification component
      until an adopter has passing and failing examples.

### Onboarding (the FAQ)

- [ ] **P53-T9 An FAQ page.** The audit's eighteen questions, its research kept here, as `docs/faq/index.md` and a docs-site page linked
      from Getting Started and Help, the old Help fragment kept for its links. Verify: links resolve; three first-time users (a developer
      with the offline example, one styling a component in an existing app, a designer finding a token) are watched without coaching. _(2026-11-30: `docs/faq/index.md`, the fourteen questions with the research kept below them, every fact checked again and its links resolving (`bin/check-links`); two of the research's findings marked resolved. The site's `/faq/` renders it at build time (copied by `bin/sync`; `renderDoc` now resolves a document's links against its own directory), and Getting started links to it; `tests/faq.spec.ts` checks the questions, the links and the way there. Then Help links to it too, after its own FAQ section, in English and all 63 translations (each saying the page is in English; unreviewed drafts), checked in `tests/faq.spec.ts` with the German page. Open: the three watched first-time users, which need people.)_

_Done, now in [tasks-archive.md](tasks-archive.md): P53-T1, P53-T1a, P53-T2, P53-T3, P53-T4, P53-T5a, P53-T5, P53-T6, P53-T7, P53-T8, P53-T11, P53-T12, P53-T13._

## Phase 55 — Lessons from the second healthcare production audit (2026-11-26)

The audit was committed by accident in `7564681b9` and is deleted from the tree: `git show 7564681b9:docs/audits/gpt-6-2-astra/index.md`
(a production audit for healthcare, at `a9761da28`, with probes run on synthetic records). It found the wrong-patient search
independently of Phase 53 (fixed in P53-T1) and five more.

Assessment, checked against the source on 2026-11-26: all six are true. T2 and T3 are in the IPS tutorial's reader, the code adopters
copy, and are the most serious left: a scoped "no known food allergies" becomes "none known" for the whole section, the first coding
wins (FHIR gives coding order no meaning), and an allergy belonging to another person in the bundle is shown as the banner patient's.
T4 is HC-C17 promised as tested while server HTML still shows the contradiction (documented, but the register overstates it). T5 and
T6 are props the types accept that lose meaning in text. The order the audit gives is right: identity at both boundaries first.

- [ ] **P55-T4 HC-C17 in server HTML.** An adapter derives the status from the entries before rendering (React, Solid, Vue, Angular,
      Svelte), and `international-patient-summary-section` takes the same decision (with P50-T29). Until then the register says which
      rendering modes are tested. Verify: response HTML, hydrated DOM, no script, and print, for active, refuted and entered-in-error.
      _(2026-12-05: the interim half is done: the register states which rendering modes are tested and that server HTML before
      its script does not meet the rule. Left, and needs a maintainer decision: a list cannot see its entries before they are
      rendered (a Svelte snippet and a Vue slot are opaque, and a wrapped item hides its props), so deciding on the server
      needs a new input from the app, such as a boolean "this list holds an entry" prop in each of the six catalogs.)_
      Decision: How should a list learn its entries before it is rendered on a server?
      Advice: let the consumer pass the entries as a prop as well, and keep the present way for browsers.
      Blocks: clinical status rules that hold in server HTML.
- [ ] **P55-T5 A flag and a superseded value always have words.** _(2026-11-26: the development warnings already exist in all six TypeScript catalogs (`warnMissingProp`), silent in production. Pairing `previousValue` with `previousLabel` by a second union type was tried and reverted: TypeScript then refuses a `status` read from data (a non-literal union), which `type-tests/observation-view.ts` accepts today. The way to pair them by type is one prop, `previous: { value, label }`, beside the old two, in every catalog.)_ `observation-view` with an abnormal `interpretation` and no
      `flagLabel`, or a `previousValue` with no `previousLabel`, warns in development (as `bin/check-dev-warnings` does for labels) and
      the types pair them. Verify: the text copied from the page, and print, carry the flag and the earlier value's label.

_Done, now in [tasks-archive.md](tasks-archive.md): P55-T1, P55-T2, P55-T3, P55-T6, P55-T6a, P55-T7._

## Phase 56 — .NET MAUI (2026-11-26)

Requested by the maintainer: a .NET MAUI implementation "on par with Blazor, React, Vue". Topic and decisions:
[spec/dotnet-maui](spec/dotnet-maui/index.md). On par means two layers: native controls for the mobile subset (the rows Swift and
Kotlin build) and the full catalog through Blazor Hybrid, where the Blazor headless library runs in a `BlazorWebView`.

- [ ] **P56-T6 The example app.** _(2026-11-26: `lily-design-system-maui-examples` with native, healthcare and Blazor Hybrid pages; builds for Mac Catalyst and Android with the workloads installed. Open: running it under the three screen readers, iOS and Windows builds.)_ _(2026-12-04: the composed pages the web apps have are on hold for MAUI: the app has no UI test harness and no CI job, so a page would
      have nothing to check it. When they are wanted, keep each page thin with its behaviour in plain C# classes tested with xUnit (a late
      answer cannot extend an ended session; a receipt confirms only its own visit), and add Appium as a separate step.)_ `lily-design-system-maui-examples`: a page per control with its code, a searchable catalog, and a
      Blazor Hybrid page rendering the Blazor catalog with a reference theme. Needs the MAUI workload: `dotnet workload install maui`
      (the maintainer's machine has none as of 2026-11-26). Verify: runs on Android, iOS, Mac Catalyst and Windows; a TalkBack,
      VoiceOver and Narrator session recorded in docs/screen-reader-matrix.md.
- [ ] **P56-T7 Publishing and docs.** _(2026-11-26: `bin/check-package-metadata` already covers both packages; `lily-design-system-maui-skill` added; MAUI's reading of `mobile/components-mobile.tsv` is a rule in `mobile/index.md`, not a column. Open: NuGet, the docs-site tab, the framework comparison.)_ NuGet packages from the monorepo (receipt first), `bin/check-package-metadata` covering them, a
      `lily-design-system-maui-skill`, a MAUI column in `mobile/components-mobile.tsv` (or a rule that MAUI follows the stricter of
      Apple and Android), a MAUI tab on the docs site, and the framework comparison.

_Done, now in [tasks-archive.md](tasks-archive.md): P56-T1, P56-T2, P56-T3, P56-T4, P56-T5._

## Phase 60 — Lessons from the DHCW design system factory (2026-11-26)

The four original factory proposals moved here from Phase 56 when that number was also used for .NET MAUI.
The [factory source review](spec/lessons/dhcw-design-system-factory/index.md) records the release used by the agents, the evidence
available in the public checkout and how to evaluate these pilots in Lily.

DHCW's proof of concept takes a service request through nine Claude Code roles. Each role names its inputs, its output and
who uses it next. The accessibility reviewer records checks a person still owes. The tester starts from the agreed scenarios
and checks whether a regression test fails on the baseline and passes on the change. The factory has agent definitions,
templates and two tool hooks. It has no `SKILL.md` files. [Factory workflow at 44adb5c](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system-factory/blob/44adb5c848efd4060a75e41767cf95abaa892eb3/AGENTS.md)

Lily already has component contracts, a component proposal form, task-shaped skills (P22-T7) and an opt-in Git pre-push check
(P24-T3). Start with one existing service example where a maintainer can compare the intended journey with observed behaviour.
Nine sequential handoffs, a second wireframe renderer and a patch-only development workflow would add maintenance to routine
changes. Trial the dedicated agent and hook only where they help someone complete a specific job.

- [ ] **P60-T2a Review one booking error in English and Welsh.** Alongside T2, record the field label, inline error, summary link
      and recovery action for one booking validation state. Identify the service or label pack that supplies each string.
      **Verify** the summary and field give the same instruction and the link reaches the field. Record the Welsh reviewer's name
      and review date, or mark the wording as awaiting review. P41-T1 tracks the reusable pack.
- [ ] **P60-T3 Trial one read-only accessibility review agent.** After T2, try `.claude/agents/accessibility-reviewer.md`
      as a thin entry point to a review procedure in the existing maintainer skill. Give it the component contract, changed
      example, diff and test results. Ask for findings by file and state, observed keyboard and focus behaviour, and manual
      checks still owed under Lily's accessibility guidance. **Verify** on paired good and deliberately regressed examples.
      The reviewer should identify the broken focus transition, cite the evidence and leave the files untouched. Try the
      same procedure directly from the skill before deciding whether a dedicated agent file earns its upkeep.
      [DHCW accessibility reviewer](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system-factory/blob/44adb5c848efd4060a75e41767cf95abaa892eb3/.claude/agents/ceri-contrast.md)

_Done, now in [tasks-archive.md](tasks-archive.md): P60-T1, P60-T2, P60-T4._

## Phase 62 — A pre-operative assessment tutorial (2026-11-27)

A project tutorial, `/tutorials/pre-operative-assessment-by-patient/`: a patient fills in a short pre-operative questionnaire, leading to
[Form Examples](https://github.com/FormExamples/form-examples) (`forms/pre-operative-assessment-by-patient`). From a review of
that form and its clinician counterpart: Lily already has every web part it needs (`repeatable-fieldset`, `date-field`,
`quantity-input-div`, `radio-group`, `step-list`, `error-summary`, `summary-list`), so no new web component; the mobile
catalogs lack four parts the mobile catalog marks as Lily's.

- [ ] **P62-T5 The clinician form**, later: findings, vital signs, six scoring instruments and a sign-off, where the ASA grade does
      belong. Decide with T2's reader feedback.
      Decision: Build the clinician's half of the pre-operative assessment tutorial?
      Advice: after a reader has tried the patient's half.
      Blocks: nothing.
---

Lily™ and Lily Design System™ are trademarks.

_Done, now in [tasks-archive.md](tasks-archive.md): P62-T1, P62-T2, P62-T3, P62-T4, P62-T6, P62-T7, P62-T8._

## Phase 63 — Validation and check-digit logic for national identifiers (2026-11-22)

_Numbered Phase 43 until 2026-12-03, when it was renumbered so that Phase 43 means only the mobile foundations (P48-T17); a "P43-T" reference to identifier validation from before then means the task of the same number here._

Decision (2026-11-22): pure shared functions, documented algorithms only. Components stay headless and never validate; a consumer calls a validator. A validator returns `{ valid: true }` or `{ valid: false, reason }` (`characters`, `length`, `checksum`, `date`, `structure`); a value that is not a string throws a `TypeError`; nothing is trimmed, padded, re-cased or defaulted (checked arithmetic: invalid input is reported, never repaired). Only an algorithm with a published worked example is added; a type whose algorithm is not documented stays format-only and is listed under P63-T4.

- [ ] **P63-T3 More validators.** First family done 2026-11-22 (Bulgaria EGN, Norway fodselsnummer, Estonia isikukood, the Czech and Slovak rodne cislo, Hungary TAJ, Russia SNILS, Finland henkilotunnus, Italy codice fiscale; 58 TypeScript and 21 C# tests); second family done 2026-11-22 (Portugal NIF, Chile RUT, Uruguay cedula, Ecuador cedula, Argentina CUIL/CUIT, Mexico CURP, South Africa ID, Singapore NRIC/FIN, Taiwan ID, Japan My Number, China resident ID, Latvia, Lithuania; 85 TypeScript and 34 C# tests). Third family done 2026-11-22 (Croatia OIB, Slovenia EMSO, Romania CNP, Austria, Iceland, Israel, Iran, UAE Emirates ID, Hong Kong, Thailand; 107 TypeScript and 44 C# tests; 46 of 94 types validated). Fourth family done 2026-11-22 (Australia IHI, Germany KVNR, Poland NIP, UK National Insurance number and US Social Security number (format rules, no check digit), Kazakhstan IIN, Ukraine RNOKPP, Saudi ID; 124 TypeScript and 52 C# tests; 54 of 94 types validated). Fifth family done 2026-11-22 (Spain's documented eight digits and letter, Denmark, Malaysia and Indonesia as date rules; 132 TypeScript and 56 C# tests; 58 of 94 validated). Open: Egypt (its fourteenth digit is a check whose algorithm is not documented), Korea (numbers issued since October 2020 carry no valid check digit, so the check cannot be applied), Colombia, Peru and the rest, each only with a published algorithm. Original: One family at a time, each from a published algorithm with a worked example: Modulus-11 (Bulgaria EGN, Norway fodselsnummer, Scotland CHI, Czech and Slovak rodne cislo, Hungary TAJ, Russia SNILS), Luhn (Israel, Finland check letter, Italy codice fiscale), date-encoded numbers (Denmark, Estonia, Lithuania, Latvia), Spanish and Portuguese tax numbers, the ID numbers of China, Korea, Taiwan, Japan and Singapore, and the Latin American cedulas.
      Verify: as P63-T1.
- [ ] **P63-T5 Depend on publicprojects-io/identifiers.** Every national identifier is a generated package in 15 languages, Swift and
      Kotlin included, in publicprojects-io/identifiers, built from Lily's worked vectors. When the maintainer asks, Lily's Swift
      `LilyCore`, Kotlin `lily-core` (and, if wanted, the TypeScript and C# copies) take their validators from those packages
      instead of keeping their own. _(2026-12-04: on 2026-12-03, 32 validators were hand-ported into `LilyCore` and `lily-core` before
      this was noticed, then reverted in `259f73450`; the NHS number validator, input and view stay until the switch. The
      identifier inputs and views remain Lily's work, family by family, after the switch.)_
      Decision: Should Lily take its identifier checks from the publicprojects packages instead of keeping its own?
      Advice: yes: they cover every identifier in 15 languages, and two copies of a check digit can disagree.
      Blocks: checking identifiers in Swift and Kotlin (P43-T4).

_Done, now in [tasks-archive.md](tasks-archive.md): P63-T1, P63-T2, P63-T4._

## Phase 64 — Post-quantum cryptography (2026-12-04)

Applying [spec/post-quantum-cryptography](spec/post-quantum-cryptography/index.md) to this repository. How it applies, and what
was measured: [project.md](spec/post-quantum-cryptography/project.md). No PostgreSQL is used here, so the request to move a
PostgreSQL older than 18 to 19 had nothing to change.

- [ ] **P64-T4 Measure where publishing runs.** (The runner's hops are measured and in `project.md`, 2026-12-29; .NET and JDK handshakes are left.) Run `bin/check-pqc-hops` on the GitHub runner (a manual workflow or a step in the
      publish dry run), and measure .NET's and the JDK's own handshakes. Verify: the results are in `project.md`.
- [ ] **P64-T5 The Central Portal token and signing key** (maintainer). The token is long-lived and the signature is classical:
      rotate the token yearly and record the OpenPGP key type in `inventory.tsv`. Verify: the row names the key type.
      Action: Create the Maven Central token and signing key, and record the key type.
      Advice: use a yearly reminder to renew the token.
      Blocks: the first Kotlin release.
- [ ] **P64-T6 Yearly review**, first by 2027-12-04: rerun `bin/check-pqc-hops`, reread the dated sources in the guidance, and
      look again at npm, GitHub, NuGet and Gradle. Verify: `project.md` has the new date.

_Done, now in [tasks-archive.md](tasks-archive.md): P64-T1, P64-T2, P64-T3._

## Phase 65 — Repository audit of 3 December 2026 (2026-12-04)

An outside review (Codex) of commit `259f73450`, assessed 2026-12-04; the report file was removed after this phase was written.
**Assessment:** sound and worth doing. No finding was found to be wrong. "Reproduced" below means run here on 2026-12-04;
"read" means the source was read here and matches the report, which had run it.

**Advice:** do P65-T1 to T4 first (a wrong amount, invented clinical facts, a hung page, an unintended commit). T13 has a date:
those suites start to fail after 15 January 2027. Fix shared logic in `shared/` and run `bin/sync-shared-modules`; do Svelte first,
then the ports (React, Swift and Kotlin early). Each fix gets a test that fails without it. Published packages that carry a fix
need a changelog entry; publishing waits for the maintainer.

- [ ] **P65-T23 What should a skipped wall time do? (maintainer decision).** 02:30 in New York on 2026-03-08 never happened. The data
      grid still orders and exports it with the offset found at that time read as UTC, so the result differs by zone (New York
      gives 07:30 UTC, an hour after 01:30; London 01:30 on 2026-03-29 gives 00:30, which is 00:30 GMT). By the checked-arithmetic
      rule this is bad input and no result should be invented: decide whether it is invalid in the cell, blank in the UTC column,
      or something else.
      Decision: What should the data grid do with a clock time that never happened, such as 02:30 on the night the clocks go forward?
      Advice: mark the cell invalid and leave the UTC column blank, so no time is invented.
      Blocks: correct exports of such times.
- [ ] **P65-T26 What should a Gantt chart do with an impossible date? (maintainer decision).** Measured in Svelte,
      2026-12-05, task start `2026-02-30`: the bar is drawn from 1 March with no start mark; Alt+Right calls `onTaskChange` with
      the first two columns of the chart (26 and 27 February), moving the task backwards; a baseline ending `2026-02-31` reports
      variance 0; a chart range starting there skips 1 and 2 March. Blazor's moves fall back to `default` (year 1), read, not
      run. By the checked-arithmetic rule no value should be invented: choose between throwing, and treating the task as
      unscheduled with no move, as `criticalPath()` already does (P65-T9; confirm that choice too).
      Decision: What should a Gantt chart do with an impossible date, such as 30 February?
      Advice: treat the task as unscheduled, as the critical path already does: no bar, no move, no variance.
      Blocks: Gantt charts that never move a task because of bad data.
The report also listed what it did not cover: other browsers, assistive technology and native devices.

_Done, now in [tasks-archive.md](tasks-archive.md): P65-T1, P65-T2, P65-T3, P65-T4, P65-T5, P65-T6, P65-T7, P65-T8, P65-T9, P65-T10, P65-T11, P65-T12, P65-T13, P65-T14, P65-T15, P65-T16, P65-T17, P65-T18, P65-T19, P65-T20, P65-T25, P65-T21, P65-T22, P65-T27, P65-T28, P65-T29, P65-T30, P65-T24._

## Phase 66 — Drill navigation, renamed nest navigation (2026-12-05)

Renamed `drill-*` to `nest-*` on 2026-12-07 (P66-T9); the entries below keep the names they were written with.

The user's request of 2026-12-05: a drawer menu whose submenus slide the drawer, built as five components, `drill-nav`,
`drill-list`, `drill-list-item`, `drill-button` and `drill-back-button`. The contract is each component's `AGENTS.md`.

- [ ] **P66-T5 Screen readers (needs a person).** VoiceOver and NVDA on the drawer: what is announced when a level opens.

_Done, now in [tasks-archive.md](tasks-archive.md): P66-T1, P66-T2, P66-T6, P66-T7, P66-T8, P66-T3, P66-T4, P66-T9._

## Phase 67 — Rail navigation (2026-12-05)

The user's request of 2026-12-05. A developer declares each destination once (URL, label, icon or initials, current page),
and it works as an expanded sidebar, a folded icon rail and a labelled list in the existing `drawer`, with no focus
handler, tooltip handler or second list of their own. Routing, breakpoints, saved preferences, search logic and status
counts stay with the application. `navigation-menu`'s "Icon navigation rail" guidance (another session's, uncommitted
when this was written) should point here once these exist.

- [ ] **P67-T7 Screen readers (needs a person).**

_Done, now in [tasks-archive.md](tasks-archive.md): P67-T1, P67-T2, P67-T3, P67-T4, P67-T5, P67-T6, P67-T8._

## Phase 72 — Two Codex audits of 7 December 2026 (2026-12-10)

From `docs/audits/codex/2026-12-07.md` (ten defects, reproduced at `246069889`) and `docs/audits/codex/testing.md` (CI time,
measured at `33086ace2` and runs ending `f1e15c19a`); both files removed once copied here. Assessment, 2026-12-10: every defect's
cause is still in `origin/main` (`shared/print-open.ts` opens members of a named group one by one; `Date.UTC` on a raw year in
`shared/filter-model.ts` and `shared/zones.ts`; `Number()` before token checks in the HTML picker; the file-level drawer in
`shared/org-format.ts`). Advice: the defects first, in the order below (two can send or print the wrong clinical content); the
CI items after, each behind a comparison that proves the same cases still run. Every fix in a shared module lands in every
catalog that copies it (`bin/sync-shared-modules`), and each defect gets a test that fails first.

- [ ] **P72-T17 Split consumer-smoke preparation by framework** (testing 7), once it finishes last. Verify: the same manifests,
      tarball contents and render results, one required smoke result.
      Measured 2026-12-13, run 49052057170: with the Eleventy job in two shards (about 16 min each), consumer smoke
      (15 min 5 s) is no longer the outlier; splitting it would shorten the run by about a minute. Held until it is the
      longest job again.
      _(2026-12-28: it was the longest again (20 min); its packages now build in parallel within the one job, P85-T29.)_

_Done, now in [tasks-archive.md](tasks-archive.md): P72-T1, P72-T2, P72-T3, P72-T4, P72-T5, P72-T6, P72-T7, P72-T8, P72-T9, P72-T10, P72-T11, P72-T12, P72-T13, P72-T14, P72-T15, P72-T16, P72-T18._

## Phase 73 — Antigravity audit of 30 November 2026 (2026-12-10)

From `doc/audits/antigravity.md` (22 defects, P0-1 to P3-4, at `3c7dfa724`; committed in `b12802fb9` with the fixes it
made in the same pass, and removed once copied here; read it with `git show b12802fb9:doc/audits/antigravity.md`; the theme
comments that cite its P2-3 refer to that copy). Assessment, 2026-12-10, each item checked on `origin/main`: fixed and still
fixed are P0-1 (no `CC-BY-NC-SA` in any manifest), P0-2 (the PHI answer in `SECURITY.md`), P0-3 (non-affiliation notices),
P1-2 (`bin/check-ci-green` reads the jobs), P1-3 (no `aria-query`), P1-7 (`make test` runs `bin/test`), P2-5, P2-7, P2-8 and
P3-1. P1-6 (no human screen-reader or clinical review) is already P16-T9 and P49-T9 to T12. Open: the items below. Advice: the
count check first (done), then the smoke test, because a package that does not load is the failure a consumer meets first;
the architecture decision last, as a written choice rather than a rewrite.

- [ ] **P73-T2 Smoke-test every published npm package** (audit P2-4). `bin/smoke-packages` installs 73 of the 196 published
      `@lilydesignsystem/*` packages (the nine headless libraries, the nine identifier add-ons and nine pickers in six catalogs).
      It does not load `search-picker`, `time-zone-picker`, `color-picker`, `picker-bar`, `data-grid`, `kanban-board`,
      `gantt-chart`, `calendar`, `filter`, `markdown-editor`, `org-editor` or `locale-translations` in any catalog. Add them,
      generated from `bin/list-helper-packages` so a new helper is covered without an edit. Verify: the script's package count
      equals the published count; a package with a broken `exports` entry fails it.
- [ ] **P73-T3 One locale-translations payload, not ten** (audit P2-2). Ten `*-locale-translations` packages each ship the same
      ~1.7 MB of JSON. Decide, in `spec/helpers`, whether they depend on one framework-neutral package or keep the copies (the
      copy model keeps each subproject publishable on its own, which the audit's 2.2 acknowledges). Verify: the decision and
      its reason are in the spec; if shared, `bin/check-package-sizes` shows the drop.
      Decision: Should ten packages keep their own copy of 1.7 MB of translations, or depend on one?
      Advice: one: `@lilydesignsystem/locale-translations` exists. Do it in the same release as the move to core (P107-T14).
      Blocks: smaller packages.
- [ ] **P73-T4 Decide the copy-sync model at its current size** (audit P2-2). `bin/sync-shared-modules` copies `shared/` into
      several hundred files, and `DataGrid` and `DateTimePicker` are each written nine or ten times. Record in `spec/tooling`
      what the copies cost (lines, sync time, drift found by `--check`) against a shared package per runtime, and which one Lily
      keeps. No code change until the decision is made. Verify: the measured numbers and the decision are in the spec.
      Decision: Keep copying `shared/` into each package, or depend on `@lilydesignsystem/core`?
      Advice: core for the helpers, which P107-T14 starts; copies stay in .NET, Swift and Kotlin.
      Blocks: P107-T14.
- [ ] **P73-T5 The one-time publishing setup outside the repository** (audit P1-1, needs the maintainer). Confirm the
      `production` environment has required reviewers, that npm Trusted Publishing is bound to `publish.yml` and `production`
      for the `@lilydesignsystem` scope, that the nuget.org policy names the same environment, and that no long-lived
      `NPM_TOKEN` remains. Verify: `gh api repos/LilyDesignSystem/lily-design-system/environments/production` lists reviewers;
      the npm and NuGet settings pages show the bindings; `gh secret list` has no `NPM_TOKEN`.
      Action: Look at the npm and NuGet publishing settings once and confirm that they name `publish.yml` and `production`.
      Advice: an agent confirmed on 2026-12-31 that `production` needs your review; the registries' own pages need your login.
      Blocks: nothing.

_Done, now in [tasks-archive.md](tasks-archive.md): P73-T1._

## Phase 74 — Dependency follow-ups from the 2026-12-10 update

The 2026-12-10 update moved every package to its newest minor and patch releases (`--cooldown 1`, so nothing inside pnpm's
one-day minimum release age), Analog to 3 and Storybook to 11. Two releases were held back, because each broke something
that a version bump should not.

- [ ] **P74-T1 Prettier 3.10 and prettier-plugin-svelte 4.2.** Both change the formatting of about 860 files, many of them
      generated or synced copies. Pinned at `~3.9.10` and `~4.1.1` in the root `package.json`. Upgrade in its own commit:
      bump, format the sources, re-run every generator and `bin/sync`, `bin/sync-special-files` and
      `bin/sync-shared-modules`, and never pass a generated file to Prettier by path. Verify: `pnpm format:check` and every
      generator's `--check` pass.
- [ ] **P74-T3 An intermittent WebKit test.** `e2e/clinical-reflow.spec.ts` "a wide clinical table scrolls by keyboard in
      its own named region" in the SvelteKit app failed twice and passed three times on the same code on 2026-12-10
      (WebKit only: after ArrowRight the region's `scrollLeft` stayed 0). Find whether the key press races the focus or the
      layout, and fix the cause in the page or the test; do not add a retry. Verify: 50 consecutive runs pass in WebKit.
      Also seen once, on a loaded machine: `e2e/book-an-appointment.spec.ts` "Keep my answers returns to the same step"
      timed out at 30 s in Chromium, then passed on the next run.
      Seen again 2026-12-10 with the machine's load average above 90: bUnit's
      `TextAreaInputWithCharacterCounterTests.Typing_is_announced_once_after_the_pause` (twice), and 30-second timeouts in
      Firefox in the Nunjucks app's `rail-nav` and `component-pages` specs, the Blazor app's accessibility spec and the
      SvelteKit app's responsive spec. Each passed when its job ran alone. A test that waits on a real timer is the cause.
      Progress 2026-12-11: the bUnit tests no longer name two-to-four-second limits; `TestWait.cs` sets bUnit's default
      wait to 30 seconds for the whole test assembly (a wait returns as soon as its assertion holds), and
      `TestWaitTests` pins it.
      The WebKit scroll test is fixed (2026-12-11). Cause: it pressed ArrowRight before Svelte had hydrated, and WebKit
      does not scroll a focused overflow region by keyboard until then. The key event reaches the region, nothing
      cancels it, and the region is scrollable (570 px in 272 px), but `scrollLeft` stays 0; once hydrated, the same key
      scrolls it. With the app's JavaScript delayed 1.5 s the old test failed every time. The test now waits for
      `networkidle` first, as the app's other specs already do. It passed 4 of 4 runs with the JavaScript delayed and 50
      of 50 runs in WebKit.
      `book-an-appointment.spec.ts` had the same race in Chromium: "Start now" clicked before hydration was lost and the
      next step never came. Its thirteen page loads now go through one `open(page)` that waits for `networkidle`; with
      the JavaScript delayed 1.5 s the old spec fails and the new one passes, and all 18 tests pass.
      Left: the Firefox axe scans that time out at 30 s under load (nine on 2026-12-11, load average about 50). On a quiet
      machine the 38 scans take 2 to 6 s each, so this is CPU starvation, not a slow test: lower `LILY_CI_WORKERS` for the
      Firefox project in `bin/ci` when the machine is loaded, rather than raising the timeout. Also find out whether real Safari has the same pre-hydration gap; if it does,
      it is a defect for keyboard users on a slow connection, not only a test-timing problem.
      Seen once 2026-12-12 (load average about 45): the SvelteKit app's `e2e/nest-nav-theme.spec.ts` "a level slides in
      mirrored for right-to-left" read `--lily-nest-side` as 1, not -1, in Chromium; it passed 50 of 50 runs alone. Check
      whether something in the app (the locale picker restoring `dir`) resets the root's `dir` after the test sets it.
      Progress 2026-12-13: the only writer of the root's `dir` is the locale picker's first apply, at hydration (a
      setAttribute hook with stack traces; the server's `<html>` has none). In every run here it lands before
      `networkidle` (also with the CPU throttled 20 times), so the one failure was a hydration that finished later, under
      load. `nest-nav-theme.spec.ts` and `rail-nav.spec.ts` now wait for that write (`html[dir]`) before setting
      `rtl`: a condition, not a retry; 50 of 50 runs pass. And the Firefox starvation: every Playwright config with a
      Firefox project (11) takes `LILY_CI_FIREFOX_WORKERS` as that project's worker limit, which `bin/ci` sets to half
      a lane's workers when the load average is above half the cores at the start of a run; checked by the tests'
      parallel indexes (Firefox in one slot with the limit at 1, six without). Left: whether real Safari has the
      pre-hydration keyboard gap.

_Done, now in [tasks-archive.md](tasks-archive.md): P74-T2, P74-T4._

## Phase 76 — Lessons from human-kit design (2026-12-10)

From [spec/lessons/human-kit-design](spec/lessons/human-kit-design/index.md), in priority order. Nothing built yet.

- [ ] **P76-T1 Contrast of value-bearing fills and translucent colours.** Add the WCAG 1.4.11 non-text pairs to
      `bin/check-theme --contrast` (field and checkbox borders, `progress` and `meter` fill and track, `switch` thumb and
      track, the selected `segment-group` item) and blend each translucent value over every surface it can sit on, judging the
      worst. Gate light and dark; report the rest. Verify: a planted 2.5:1 field border fails the gate.
      Progress 2026-12-10: the gate has the field border (composited over the field's fill) and the primary fill on the
      three base surfaces. It found the border below 3:1 in 60 of 65 themes (light 2.37:1); the shared formula is now 60%
      of the content colour, and the old 40% fails the gate. Reported, not gated: 5 themes' borders and 18 themes'
      primary fills. Left: a control drawn with `--lily-border` (a rule that fails it), a track against the page, and
      the 23 reported theme pairs.
      Progress 2026-12-13: rule 23 in `bin/check-theme` fails a field hook (`-input`, `-search`, `-search-field`,
      `-textarea`) whose border is `--lily-border`. It found 195 (three rules in each of the 65 themes: the data-grid,
      kanban, Gantt and calendar search fields, the markdown and org editor text areas), now `--lily-border-strong`.
      Later the same day: rule 24 gives the switch, progress and meter tracks an inset `--lily-border-strong` line; rule 25
      fails a pseudo-element inside `:where()`, which had silently dropped six rules in every theme (dialog backdrops,
      `menu-group::before`, the progress and meter colours, reduced motion on `::before`/`::after`). Checked in Chromium:
      progress and meter now take the theme's colours. Left: Chrome draws the meter's value thinner than its track (an inner
      box the theme cannot size), and the 23 reported theme pairs.

_Done, now in [tasks-archive.md](tasks-archive.md): P76-T2, P76-T3, P76-T4, P76-T4a, P76-T5._

## Phase 77 — Lessons from svelte-sortable-list (2026-12-10)

From [spec/lessons/svelte-sortable-list](spec/lessons/svelte-sortable-list/index.md), in priority order. Nothing built yet.

- [ ] **P77-T1 Focus stays on the move button in every framework.** A Playwright spec in all ten example apps presses "Move
      down" three times and "Move up" once by keyboard and asserts focus stays on the same item's button. Where a keyed update
      moves the focused `<li>` and focus falls to `<body>`, the item restores it after the render. Verify: the spec fails
      with the restore removed.
      Progress 2026-12-10: found and fixed in Svelte. In Chromium a keyed update moved the focused `<li>` and focus sat on
      `<body>` until a zero-delay timer ran, so a second key press was lost; the item now restores focus in a microtask
      (Svelte, React, Vue, Solid, Angular; Blazor already restores after render). React was probed in three browsers and
      was never affected. `/sortable-priorities` and `e2e/sortable-priorities.spec.ts` in the SvelteKit app prove it and
      fail with the old helper. Left: the same page and spec in the other nine example apps.
      Progress 2026-12-13: the React (Next) app has `/sortable-priorities` and the same spec, run in Chromium, Firefox and
      WebKit; it passes, and fails when the page keys each item by its index, so the item mounts afresh and focus is lost.
      The Vue (Nuxt) app has it too, in all three engines; there the spec fails in all three with the item's focus restore
      removed, and it waits for hydration first (a key pressed on the server-rendered page reached no handler in WebKit).
      Angular has it too, in all three engines, and fails in all three with the item's focus restore removed. Zoneless
      Angular renders after the click, so two things the other apps got away with did not hold: the page moves a topic by
      name (a second press before the render carried the old index and moved a different topic back), and the spec's
      order checks now retry (in all four apps), because the moves can land after the key presses return.
      Left: Solid (its app installs solid-headless 0.7.0 from npm, which has no SortableList; waits for the 0.7.1
      publish), Blazor, Web Components (no example app of its own), HTML, Nunjucks and Alpine.
      The HTML app has it too (`sortable-priorities.html`), with `assets/js/sortable-list.js` generated from
      `shared/sortable-list.ts` by bin/sync-shared-modules; the list moves its own items and the page only says each move.
      The spec passes in all three engines and fails in all three when the shared mover moves the pressed item itself.
      Nunjucks has it too (`/sortable-priorities/`, the catalog's macros and its sortable-list.js, copied by
      .eleventy.js), with the same result in all three engines.
      Alpine has it too (`/sortable-priorities/`, the plugin's `lilySortableList`, the status set from its `move`
      event), in Chromium, the one engine that app runs; it fails there when the shared mover moves the pressed item.
      Blazor has it too, in all three engines, and it found two defects in WebKit, where Blazor Server applies the render
      one round trip after the press. A keyed move dropped focus to `<body>` until SortableListItem's FocusAsync came
      back, so a key pressed in between was lost. And a Space press, which clicks on keyup, lost its click when the render
      moved the button mid-press. The new SortableList.razor.js fixes both in the browser: a MutationObserver puts focus
      back on the pressed button straight after the batch, and a Space press that ends on its button with no click is
      clicked once. The page moves a topic by name, and the Blazor and Angular docs now say to. 72 of 72 runs pass; 6 of
      24 fail without the script and 4 of 24 without the Space part.
      Left: Solid, which waits for the solid-headless 0.7.1 publish (its app installs 0.7.0 from npm, which has no
      SortableList).
      Solid has it too (2026-12-27), and it found a library defect in Firefox: Solid moves a row with `moveBefore`, Firefox
      lays it out late, and a key pressed before then went to `<body>` (19 of 20 runs). `shared/sortable-focus.ts` now reads
      the button's box after restoring, in Svelte, React, Vue, Solid, Angular and Blazor; with it the Solid app passed 40 of 40. The spec fails in WebKit and Firefox with the restore removed. Left: publish the fix, then drop the Firefox
      `test.fixme` in the Solid app's `e2e/sortable-priorities.spec.ts`, which installs solid-headless from npm.
- [ ] **P77-T6 Screen-reader pass (needs people).** VoiceOver on macOS and iOS and NVDA on Windows: position read on each
      item, button names, aria-disabled ends, the status after a move. Record results in both `AGENTS.md` files; lift
      "experimental" only after they pass.

_Done, now in [tasks-archive.md](tasks-archive.md): P77-T2, P77-T3, P77-T4, P77-T5._

## Phase 78 — Component card images (2026-12-10)

Contract: [spec/components](spec/components/index.md#card-images).

- [ ] **P78-T4 A national identifier image per country or kind.** Replace the shared image: at least one per kind (health,
      tax, passport, identity card), with an `-input` and a `-view` form. Verify: `--check` then requires them unique.
- [ ] **P78-T7 A second look at the drawings.** Review the 486 with a designer; redraw any that do not say what the
      component is for. Known rough ones: `candlestick-chart` (a wick leaves the axes), `framer`, `screen-reader-span`.

_Done, now in [tasks-archive.md](tasks-archive.md): P78-T1, P78-T2, P78-T3, P78-T5, P78-T6, P78-T8._

## Phase 79 — Framework documentation pages (2026-12-10)

Contract: [spec/examples](spec/examples/index.md#framework-pages-on-the-docs-site).

- [ ] **P79-T3 Keep the site under the size limit.** Measured 2026-12-11 on `/svelte/components/alert/` (55 KB): the
      page header is 31 KB of it, because the locale picker's 124 options and the theme picker's 65 are server-rendered
      into every page; over about 10,500 pages that is roughly 315 MB of the 640 MB. The document itself is carried
      three times (HTML, hydration data, `__data.json`), about 10 KB each. Passing shorter lists from the site is not a
      fix: the theme picker checks a stored theme against its list when it mounts and would drop it. Do, in order:
      (1) in the picker helpers, render a listbox's options when it is first opened, not before, in every catalog (a
      behaviour change: tests that read options from a closed picker change); (2) a size budget for the built site in
      `bin/test` or `bin/ci`; (3) only if still needed, no framework pages for the 188 national identifiers (about
      110 MB). Verify: the built site is under 400 MB and a saved theme still restores.
- [ ] **P79-T5 A live example in the framework.** Show the component running in that framework where the site can (Svelte
      now; the others through each example app's page). Verify: a test per framework.
- [ ] **P79-T8 Translate the framework pages' own words** through the site's page-translation flow.

_Done, now in [tasks-archive.md](tasks-archive.md): P79-T1, P79-T2, P79-T4, P79-T9, P79-T10, P79-T6, P79-T7._

## Phase 80 — Lessons from svelte-sheet and svelte-draw (2026-12-11)

From [spec/lessons/svelte-sheet](spec/lessons/svelte-sheet/index.md), in priority order. Nothing built yet.

- [ ] **P80-T7 A picker choice follows to other open tabs (needs a decision).** If accepted, each picker applies a new
      value from the `storage` event for its own key, never writing back. Verify: a Playwright test with two pages of one
      context.
      Decision: When a person changes the theme in one tab, should their other open tabs follow?
      Advice: yes for theme, text size and motion, and only when the application turns it on.
      Blocks: nothing.

_Done, now in [tasks-archive.md](tasks-archive.md): P80-T1, P80-T2, P80-T3, P80-T3b, P80-T4, P80-T5, P80-T6, P80-T8, P80-T9._

## Phase 81 — Lessons from svelte-board (2026-12-11)

From [spec/lessons/svelte-board](spec/lessons/svelte-board/index.md), in priority order. Nothing built yet.

- [ ] **P81-T4 Scrolling while dragging.** A Playwright test drags a card to an out-of-view column inside
      `.kanban-board-scroll`; add edge scrolling where it fails. Verify: Chromium and WebKit.
      Progress 2026-12-13: Chromium scrolls the board when a dragged card is held at its edge; WebKit and Firefox do not
      (measured on `/task-board` at 420 pixels). New `shared/drag-edge-scroll.ts` (4 unit tests) scrolls the nearest
      scrollable container from each `dragover`; the Svelte board calls it (spec §17). `e2e/task-board-drag.spec.ts`
      passes in all three engines against the Svelte source (9 runs, through a temporary Vite alias) and fails in WebKit
      and Firefox without the call; committed, it runs in Chromium against the published 0.8.3. The other nine ports the same day:
      React, Solid, Vue, Angular, Web Components, HTML, Nunjucks and Alpine call the shared module from their cell
      `dragover` (each package's tests, type check and build pass; the module's tests run in each). Blazor runs
      `dragover` on the server, so a new `KanbanBoard.razor.js`, its scrolling generated into it by
      bin/sync-shared-modules, is attached to the root after the first render; a bUnit test checks the attach and the
      detach and fails without the attach (105 pass). Only the Svelte port is checked in a real browser. Left: after a
      release, the spec in the cross-engine set, and a browser check of one more port.

_Done, now in [tasks-archive.md](tasks-archive.md): P81-T1, P81-T2, P81-T3, P81-T6, P81-T5._

## Phase 84 — A record editor for the Roadmaps staff editor (2026-12-14)

Source: the Roadmaps staff editor specification (draft of 2026-12-14, `spec/lily-svelte-editor/index.md`, not yet in the repository), whose
"reusable form" proposes two Lily pieces: a form with a local draft (`EditorForm`) and its surface (`EditorSurface`).

- [ ] P84-T2 Port `record-editor` to React, Vue, Solid, Angular, Web Components, HTML, Nunjucks, Alpine.js and Blazor,
      sharing `record-draft.ts` through `shared/` and `bin/sync-shared-modules` as the editors share their formatters.
      Progress: `shared/record-draft.ts` done; React, Vue, Solid, Angular and Web Components done 2026-12-14/15
      (`react-record-editor`, `vue-record-editor`, `solid-record-editor`, `angular-record-editor`,
      `web-components-record-editor`; no Playwright suite yet). Next: HTML, Nunjucks, Alpine.js, Blazor.

_Done, now in [tasks-archive.md](tasks-archive.md): P84-T1, P84-T3, P84-T4._

## Phase 85 — Lessons from the Roadmaps integration (2026-12-15)

Source: the Roadmaps staff editor team's `lily-integration-feedback.md` (2026-12-14). Assessment and verdicts:
[spec/lessons/roadmaps-integration](spec/lessons/roadmaps-integration/index.md). Numbers in brackets are the findings'.

- [ ] P85-T38 Focus after a Safari click (found 2026-12-27 by P85-T16's Blazor browser test). Safari does not focus a button
      it is clicked on, so a dialog opened that way notes `<body>` as its opener and focus is lost on closing. Svelte and
      React recover the opener from the click still being dispatched (no listener).
      Vue, Solid, Angular and Web Components done 2026-12-27 (`shared/dialog-opener.ts`). WebKit runs, with and without
      the change: Vue in `e2e/dialog-opener.spec.ts` (Nuxt examples), Solid and Web Components in a one-off harness
      (their examples apps build from the published packages or do not exist), Angular with its examples app switched to
      zone.js for the run. **A zoneless Angular app is not fixed**: it renders after the click is over, so it must pass
      `returnFocus`. Left, for a maintainer decision: zoneless Angular and Blazor, which would each need a document
      listener while dialogs are closed, which [spec/headless](spec/headless/index.md) forbids. Blazor's click test is
      skipped in WebKit.
      Decision: Should Angular without zone.js and Blazor listen for clicks, so that Safari gets its focus back when a dialog closes?
      Advice: no: document `returnFocus`, which already works there.
      Blocks: keyboard focus after a dialog in Safari, in those two.
- [ ] P85-T27 Faster CI, 1 of 4 (asked 2026-12-15: the last green run took 22 minutes, and two commits that day each
      cost a full run for a failure a local check would have caught): the pre-push hook runs `prettier --check` on the
      files the push changes, and a catalog's browser tests (`browser-tests/`) when its components change.
- [x] P85-T28 Faster CI, 2 of 4: a first CI job maps changed paths to the affected packages (the package graph
      `bin/release` already reads) and the other jobs skip. `bin/check-ci-green` accepts a job skipped as unaffected, or a
      release commit always gets the full run, so a publish still rests on full CI for what it ships.
      Done 2026-12-31: `bin/affected-jobs` (tested by `bin/affected-jobs.test`), measured from the last commit that passed. A changed package
      version, a run by hand and a weekly run need every job; `bin/check-ci-green` still refuses a run that skipped one.

_Done, now in [tasks-archive.md](tasks-archive.md): P85-T1, P85-T2, P85-T3, P85-T4, P85-T5, P85-T6, P85-T7, P85-T8, P85-T9, P85-T10, P85-T11, P85-T12, P85-T14, P85-T15, P85-T16, P85-T17, P85-T18, P85-T34, P85-T35, P85-T36, P85-T19, P85-T20, P85-T23, P85-T24, P85-T37, P85-T25, P85-T26, P85-T31, P85-T29, P85-T30, P85-T22, P85-T21, P85-T13, P85-T32, P85-T33._

## Phase 86 — Svelte review (2026-12-15)

A review of the Svelte packages, pasted by the maintainer on 2026-12-15 in three priorities. Each claim is checked
against the code before it is fixed; the P0 claims were confirmed. Svelte first, then the other catalogs where they share
the defect.

P0, critical:

- [ ] P86-T4 `svelte-headless/build.mjs` downloads the packager with `npx --yes` at build time; use the workspace's own
      devDependencies, as `svelte-record-editor` does. Add `svelte-record-editor` to the publish pipeline (P85-T13). npm:
      0.17.0 is `latest` (done 2026-12-15); deprecating versions below 0.15.0 with a clinical safety notice needs the
      maintainer's npm login.
      Done 2026-12-15: build.mjs runs the local svelte-package (exact devDependencies). svelte-record-editor was already
      published by publish.yml (`bin/publish-helpers --only`; the dry run skips 0.1.0 as published). Deprecation remains.
      Action: Deprecate the Svelte headless versions below 0.15.0 on npm, with the clinical safety notice.
      Advice: do it soon: those versions still install without a warning.
      Blocks: people being warned about a known clinical fault.

P1, svelte-record-editor for healthcare forms:

P2, ergonomics and the rest of P85:

Reported 2026-12-15 from building schematron-rust.github.io (against 0.13.1):

- [ ] P86-T11 Localisation contract (Roadmaps review, 2026-12-15), keeping Lily free of any translation engine: (A) an
      optional `LocaleProvider` that gives components the consumer's `locale` and messages through context, with a
      prop on the component always winning; (B) one shared vocabulary of recurring component messages (Field error,
      required, optional; CharacterCounter remaining and over the limit; Dialog close; Pagination; DatePicker; DataGrid;
      RecordEditor; TimeoutDialog; FileUpload); (C) language packs per locale; (D) worked examples with Paraglide JS,
      Sveltia I18n, i18next and a plain TypeScript dictionary. Much of (B) and (C) exists: `shared/label-packs/` (64
      locales, `cy` included; 63 unreviewed drafts) and the `*-locale-translations` packages already feed the grids
      and the pickers (`pickerBarLabels(pack)`). Start by extending those packs to the components in (B), rather than
      a new `svelte-locales` package. Decide (A) against AGENTS/internationalization.md: a provider stays the
      consumer's choice, so components still ship no default text. Before 1.0 if it changes a prop name (P87-T5).
      Tests 2026-12-16 (maintainer's request): browser-tests/translated-dialogs.browser.ts switches nine Svelte dialogs from
      English to Welsh and back while open, in Chromium, Firefox and WebKit: the same element stays open and modal, the
      focused control keeps focus under its new name, `lang` and the dialog's name follow, typed text and the caret
      survive, and nothing closes. Bite-checked with a `{#key}` remount.
      Progress 2026-12-18: (B) and (C) for the Svelte props: date parts, search results, chosen files, the password toggle and
      pagination, in all 64 packs (63 unreviewed drafts), with five helpers tested on the real components
      (`components/label-pack-words.test.ts`). (D): the plain dictionary is in spec/label-packs. Left: (A), and worked examples
      for Paraglide JS, Sveltia I18n and i18next, each run against the library before it is published.

Clinical safety (DCB0129, DCB0160):

_Done, now in [tasks-archive.md](tasks-archive.md): P86-T1, P86-T2, P86-T3, P86-T5, P86-T6, P86-T7, P86-T9, P86-T10, P86-T12, P86-T8._

## Phase 87 — Svelte 1.0 (2026-12-15)

The maintainer asked what Svelte needs for 1.0.0 and approved the plan: freeze the contract written in
[docs/releasing.md § Stability from 1.0](docs/releasing.md#stability-from-10-decided-2026-12-15-tasksmd-phase-87), make the
breaking changes still wanted first, close the quality gaps, then a release candidate. Order matters: breaking work first.

Breaking work, before 1.0:

- [ ] P87-T5 Naming pass over the 486 components and the helpers' props: renames still wanted, and the shared prop names
      in AGENTS/internationalization.md (`label`, `description`, `dismissLabel`, …) used consistently.
      Done 2026-12-15 (maintainer's decision): the helpers' `labels` prop is `messages` and each `*Labels` type
      `*Messages` in the ten Svelte packages that had it (data-grid, calendar, gantt-chart, kanban-board, filter,
      picker-bar, date-time-picker, color-picker, markdown-editor, org-editor), with no deprecated alias. The other nine
      catalogs, the example app and the site (which install the published packages) follow; `labelsFor()` keeps its name.
      Release order: date-time-picker first (0.3.0, breaking), then gantt-chart with its dependency raised to `^0.3.0`,
      since GanttChart now passes `messages` to it (CI builds against the local package, so CI cannot catch a stale range).
      Audit 2026-12-18 of every svelte-headless component's props: text props are consistent; callback names are not. About
      half are lower case as Svelte 5 and the DOM write them (`onclick`, `onclose`, `onsubmit`, `ondismiss`, `onadd`,
      `onsearch`) and half camel case (`onSelect`, `onDismiss`, `onAdd`, `onChange`, `onEscape`), and the same event has both:
      `ondismiss` on StickyPromoBanner, `onDismiss` on Coachmark and DecisionSupportCard; `onadd` on TagInputDiv, `onAdd`
      on RepeatableFieldset. Proposed: lower case throughout, before 1.0. It is breaking, so it waits for the maintainer.
Quality, before the release candidate:

- [ ] P87-T7 Clinical safety: P86-T8 (conflict rendered before hydration) and every open hazard in
      docs/assurance/hazard-log-example.md closed or accepted with a reason.
      2026-12-18: P86-T8 is done in Svelte, and the log has "Where each hazard stands for Svelte 1.0". Left: the maintainer
      and a clinical safety lead accept or change the proposed reasons, and hazard 2 waits for P87-T9.
      Action: Have a clinical safety lead accept or change the reasons in the hazard log.
      Advice: this needs a person with that role; an agent must not sign it.
      Blocks: Svelte 1.0.
- [ ] P87-T9 Screen-reader record: VoiceOver with Safari, NVDA with Firefox and JAWS with Chrome over the composed example
      pages, per AGENTS/accessibility.md, with what was found. Checklist written 2026-12-16:
      docs/screen-reader-checklist.md (15 pages, keys, a record table); the sessions themselves need a person.
Before the release candidate, from the Roadmaps plan A1 to A3 (2026-12-16; assessed against the code that day):

Release:

- [ ] P87-T11 Peers: every Svelte helper's `svelte-headless` peer range becomes `^1.0.0` in the same release.
      Started 2026-12-15: every Svelte package's `svelte` peer is `^5.29.0` (`$props.id()` needs 5.20, `TransferList`'s `{@attach}` 5.29). The helpers' `svelte-headless` range moves to `^1.0.0` at the RC.
- [ ] P87-T12 `1.0.0-rc.1` of every Svelte package under `next`; at least one application on it for four weeks with no
      breaking change; then 1.0.0 to `latest`, with a migration guide from 0.18.

_Done, now in [tasks-archive.md](tasks-archive.md): P87-T1, P87-T2, P87-T3, P87-T4, P87-T13, P87-T6, P87-T8, P87-T10, P87-T14, P87-T15, P87-T16._

## Phase 88 — Lessons from TanStack Table (2026-12-16)

From [spec/lessons/tanstack/table](spec/lessons/tanstack/table/index.md), in priority order. Nothing built yet. Svelte
first, then the other nine data-grid catalogs.

- [ ] **P88-T2 Skills inside the packages.** Each Svelte package ships its `SKILL.md` in its npm `files`, versioned with
      it; a test fails when a skill's component count, package list or import paths differ from the catalog and the
      package's `exports`. Decide whether the separate skill packages stay as aliases. Verify: `npm pack --dry-run` lists
      the skill; the test fails on a wrong count.
- [ ] **P88-T3 Recipe: TanStack Table state with Lily markup.** `docs/patterns/tanstack-table/`: `@tanstack/svelte-table`
      for state and row models, Lily's `DataTable`, `DataTableTH` and `PaginationNav` for markup, `aria-sort` from
      TanStack's sort state. Verify in a scratch SvelteKit app with an axe test and a keyboard sort.
Declined, with the reason in the lessons page: cell spanning in `data-grid`, cell range selection, the worker row
model, fuzzy ranking, a feature registry with gated types, devtools.

_Done, now in [tasks-archive.md](tasks-archive.md): P88-T1, P88-T1b, P88-T4, P88-T4b, P88-T4c, P88-T5, P88-T6, P88-T6b, P88-T6c, P88-T6d, P88-T7._

## Phase 89 — Lessons from the MUI X Data Grid (2026-12-16)

From [spec/lessons/mui/react-data-grid](spec/lessons/mui/react-data-grid/index.md), in priority order. Nothing built
yet. Svelte first, then the other nine data-grid catalogs.

- [ ] **P89-T3 A list layout for narrow screens.** Research and decide: a rendering of the same grid state as a list
      (each row an item, each value labelled by its column), chosen by the consumer, beside today's
      `horizontal-scroller` answer. Record the decision, the screen-reader behaviour of each, and a 320px test.
- Server mode per state slice is folded into P88-T1.
- Later, only if an adopter asks: keyboard row moves (Alt+Arrow Up and Down, announced), replacing the drag-to-reorder
  non-goal; pasting a copied range into editable cells as one undo step.

Declined, with the reason in the lessons page: a fetching data source, Tab between cells, header filters, pivoting,
formulas, charts integration, the AI assistant, loading-overlay variants.

_Done, now in [tasks-archive.md](tasks-archive.md): P89-T1, P89-T1b, P89-T1c, P89-T1d, P89-T1e, P89-T1f, P89-T1g, P89-T1h, P89-T1i, P89-T1j, P89-T2._

## Phase 90 — Lessons from MUI (2026-12-16)

From [spec/lessons/mui](spec/lessons/mui/index.md), in priority order. Nothing built yet.

- [ ] **P90-T1 Every theme rule in a layer.** Move the top-level rules outside any layer (141 in `light.css`) into
      `@layer lily` in all 67 themes, through the shared sections and the generator; `bin/check-theme` fails an unlayered
      rule. Then the Tailwind recipe needs no `layer(lily)` import and a theme loaded by the theme-picker's `<link>`
      loses to utilities. Verify: a browser test where an unlayered consumer rule of lower specificity beats a theme
      rule; the Tailwind check from docs/patterns/tailwind passes with a plain `<link>`. A minor release with a
      changelog note: an adopter's own layered CSS may now lose to nothing it lost to before, or win where it did not.
- [ ] **P90-T3 Where the focus ring goes inside.** Decide which controls draw the ring inside (`outline-offset` below 0):
      tabs, segment groups, data-grid cells, joined buttons, anything in an `overflow`-clipped container. A shared theme
      section, a `bin/check-theme` rule and a browser test that the ring is fully visible. With P87-T15's joined-button
      case.
- [ ] **P90-T4 Say what is tested where.** After P87-T9, the accessibility statement links each component's
      screen-reader results from the matrix, and says plainly which combinations have none.

Declined, with the reason in the lessons page: a Material Design theme, per-component density props.

_Done, now in [tasks-archive.md](tasks-archive.md): P90-T2._

## Phase 91 — OpenEMR, second review (2026-12-16)

From [spec/lessons/openemr](spec/lessons/openemr/index.md#second-review-2026-12-16), in priority order. Nothing built yet.

- [ ] **P91-T4 Lily in a server-rendered application.** A recipe for a PHP and Twig application (OpenEMR's shape):
      Lily's HTML markup (`html-headless`) and a theme stylesheet beside Bootstrap 4, scoped so neither breaks the other,
      covering the items in OpenEMR's accessibility epic (labels, landmarks, skip link, focus, error summary). Verify in a
      scratch page with axe and a keyboard pass. Contacting OpenEMR about it is the maintainer's decision.

Declined, with the reason in the lessons page: billing and integrations, task logic as components, flag storage.

_Done, now in [tasks-archive.md](tasks-archive.md): P91-T1, P91-T2, P91-T3._

## Phase 93 — The Roadmaps adoption blueprint, assessed (2026-12-16)

From [spec/roadmaps-adoption](spec/roadmaps-adoption/index.md). The rest of the blueprint is already in P87-T14 to T16,
P88-T2, P90-T1 and P90-T3.

- [ ] **P93-T1 Tokens tier.** `@lilydesignsystem/themes/tokens/{slug}.css` for all 67 themes: the two token layers only,
      generated by `bin/generate-theme-tokens`, no fonts. `exports` gains `./tokens/*.css`. A parity test for themes that
      promise an upstream's exact colours (DHCW 1.8.0 first: stated hex against rendered). Verify: the package build, a size
      row, and a page that loads tokens only and reads `--color-primary`.
- [ ] **P93-T2 Controls tier.** `themes/controls/{slug}.css`: focus, buttons and densities, fields and search, header and
      phase banner, status surfaces, dialog and menu surfaces, in `@layer lily`, cut from the full theme by section
      markers. `bin/check-theme` fails when the full theme is not tokens plus controls plus the rest, and when a control
      rule touches a bare `<button>`. Start with DHCW Light and Dark; measure the compressed size.

_Done, now in [tasks-archive.md](tasks-archive.md): P93-T3, P93-T4, P93-T5, P93-T6, P93-T7._

## Phase 94 — Five tracks to 1.0 (2026-12-17)

The maintainer's plan of 2026-12-17: proof and contract convergence before catalog breadth. The catalog stays at 674
components while the five tracks run, in this order.

- [ ] P94-T2 Track 2, clinical safety and the Svelte 1.0 contract freeze: one record-editor 1.0 spec and implementation
      (P86-T5, P86-T6, P87-T1, P93-T3); `bin/check-documented-props.allow.json` drained to zero (P65-T30); P85-T16,
      P85-T9 and P93-T5. Verify with `bin/check-documented-props`, the Svelte unit, SSR and three-engine browser tests,
      and the coverage floor.
- [ ] P94-T3 Track 3, cross-catalog parity: the clinical items first (P86-T8, P50-T6), then form and dialog semantics
      (P86-T3, P86-T10, P85-T15, P85-T24, P87-T16), then helpers and plural loaders (P84-T2, P85-T4, P87-T5, P87-T13).
      Verify with the port checks and each framework's CI suite.
- [ ] P94-T4 Track 4, theme architecture: every theme rule in `@layer lily` (P90-T1), three tiers (P93-T1, P93-T2),
      inset focus rings and contrast (P90-T3, P76-T1).
- [ ] P94-T5 Track 5, CI speed and smoke coverage: P85-T27 to T30, `bin/smoke-packages` for every published npm
      package (P73-T2), the site payload (P79-T3), and `bin/` read-only git calls hardened against an external
      `include.path`.

_Done, now in [tasks-archive.md](tasks-archive.md): P94-T1._

## Phase 95 — International, United Nations and popular themes (2026-12-17)

Findings: [lessons/international-government-design-systems](spec/lessons/international-government-design-systems/index.md),
[lessons/united-nations](spec/lessons/united-nations/index.md), [lessons/popular-themes](spec/lessons/popular-themes/index.md).
The catalog stays at 674 (P94): every idea here is a theme, a recipe, a label pack or a check, not a component.

- [ ] P95-T3 A Te Reo Māori label pack, `mi-001`, as an unreviewed draft in every `*-locale-translations` package; ask for
      a native-speaker review.
- [ ] P95-T8 The 17 Sustainable Development Goals colours as a documented chart palette recipe, with the text colour each
      needs for 4.5:1, never colour-only meaning.
- [ ] P95-T9 Native-speaker review of the six official UN languages' label packs (`ar-001`, `zh-001`, `fr-001`,
      `ru-001`, `es-001`; `en-001` is reviewed).
- [x] (checked 2026-12-18: all nine catalogs set `lang` only when the text is the language's own name, never on a consumer's label;
      nothing to fix) P95-T10 Check that `locale-picker` shows each language's endonym with `lang` on its option in all catalogs (WCAG
      3.1.2); fix where it does not.
- [x] (done 2026-12-18 as `browser-tests/rtl-mirror-themed.browser.ts`; it found the select arrow, joined fields, care card, timeline,
      slider and NHS Wales details and inset text drawn on fixed sides in the 74 themes, fixed, and kept by `bin/check-theme` rule 34)
      P95-T12 One Arabic `dir="rtl"` page in the responsive sweep, loaded in every theme.
- [ ] P95-T13 A maintainer reads https://www.un.org/styleguide/ and https://www.un.org/en/webguidelines/design.shtml in a
      browser (both refused automated reading) and re-baselines `united-nations` if UN blue or the rules differ.
      Action: Read the two United Nations style pages in a browser, since both refuse automated reading.
      Advice: ten minutes: compare the blue and the rules with the `united-nations` theme.
      Blocks: nothing.
- [ ] P95-T14 Editor-family themes, by evidence: One Dark, Catppuccin (Latte, Mocha), Tokyo Night, Solarized (light,
      dark), Gruvbox, Rosé Pine, Night Owl, Ayu; each licence read and each pair checked.
- [ ] P95-T15 A `--lily-theme-family` so a picker can offer a family's light and dark pair with "follow the system".

_Done, now in [tasks-archive.md](tasks-archive.md): P95-T1, P95-T2, P95-T4, P95-T5, P95-T6, P95-T7, P95-T11, P95-T16, P95-T17, P95-T18._

## Phase 96 — Roadmaps trackers of 2026-12-17: staff styling, smaller imports and administration patterns

Source: the Roadmaps repository's `docs/analysis/lily-nhs-wales-dhcw.md` and `docs/analysis/lily-design-system.md`, as
updated on 2026-12-17 (read, not edited). The editor reviewed 2,484 of its 5,371 CSS lines (46%) for transfer to Lily,
and the remaining 2,887; its stated ambition is an 80 to 85% transfer, measured by local rules a released Lily group
retires, never by moved or compressed lines. The catalog stays at 674 (P94): compositions and recipes first, a component
only when two applications write the same code.

- [ ] P96-T29 Follow-ups to P96-T4: the NHS Wales patients and practitioners themes still cite `#F5BB66` (DHCW 1.9.0 has
      `#f5bb6b`), and many DHCW token descriptions cite old Sass key names; rewrite them from `themes/dhcw-role-mapping.tsv`.
      Progress 2026-12-18: the colour, and the five descriptions whose value is one the mapping names. Left: the longer ones, and
      three values DHCW has since changed (focus text, warning heading and warning background), which are a decision on looks.
      Decision: Take three colours that DHCW has changed since: focus text, warning heading and warning background?
      Advice: yes: the theme says that it follows DHCW.
      Blocks: nothing.
- [ ] P96-T32 Follow-ups to P96-T8 and T9: framework-native `alert-dismiss` (and `alert-icon`) slots in React, Vue, Angular,
      Solid, Web Components, Blazor, Nunjucks and Alpine; a themed page and e2e test for alerts and checkbox sizes in each
      examples app; confirm `data-density="comfortable"` (40px choices), added on 2026-12-17, as a public value.
- [ ] P96-T40 (themes done 2026-12-17: every theme maps the three small steps and the 0.75rem clinical floor, `bin/check-theme` rule 32; left: the steps in the picker bar defaults and the example apps, once the label packs name them) Extreme density for clinicians (maintainer decision 2026-12-17: doctors ask for text as small as 8px). The
      author never sets text below 1rem; a user may choose smaller for themselves: the text-size picker gains steps down to
      0.5rem, chosen per person, kept and never the default, with browser zoom still working (WCAG 1.4.4). Clinical values
      (`<data>`, `<time>` and the clinical view components: doses, units, dates, identifiers) never render below 0.75rem
      (12px) whatever the chosen size, because a misread dose or decimal point causes harm. Pairs with
      `data-density="highest"` (P96-T34). AGENTS/responsive.md's rule changes to match.
- [ ] P96-T44 Parity and follow-ups for P96-T40: the three user-chosen text-size steps (`tiny`, `tinier`, `tiniest`) and the
      never-the-default rule in Vue, Angular, Solid, HTML, Web Components, Nunjucks and Blazor; drafts of the three step
      names in the 63 other label packs (then remove them from `AWAITING_DRAFTS`); reconcile staff density's 0.875rem
      `small` text (P96-T6), set by the author, with the rule that the author never sets text below 1rem.
- [ ] P96-T48 Follow-ups to P96-T34: themed density tests in React, Swift and Kotlin; density pages and e2e tests in the
      other examples apps, and `e2e/density.spec.ts` in Firefox and WebKit; whether `bin/generate-mobile-tokens` and the
      native catalogs need the levels; prove the "minimum never lowers the coarse floor" test bites.
      Progress 2026-12-28: React's themed test is in (P96-T38); `e2e/density.spec.ts` runs in Firefox and WebKit too
      (9 of 9 pass in the three engines); the floor test bites (moving the themes' "minimum" section after "Coarse pointer
      targets" fails it at 42px). Native: no levels recommended, since Swift and Kotlin ship no button or input of their own
      and the platforms set target sizes. Left: density pages and e2e tests in the other examples apps.
- [ ] P96-T49 National identifiers from Asia and Africa, priority 1 (research 2026-12-17, [spec/national-identifiers-research-2026-12](spec/national-identifiers-research-2026-12/index.md); the catalog is frozen
      during P94, so these start after it; each needs view and input components in every catalog, Swift and Kotlin
      `LilyIdentifiers`, a P43-T4 validator and a package in publicprojects identifiers; a native speaker checks each
      endonym slug; a check digit is only implemented where its algorithm is published):
      Philippines PhilSys Card Number (16 digits; the PSN is confidential under RA 11055); India PAN (5 letters, 4 digits,
      1 letter) and ABHA health account (14 digits); Indonesia BPJS Kesehatan participant number (13 digits); Algeria NIN
      (18 digits); Sudan National Number (11 digits); Iraq Unified National Card (12 digits); Libya National Number (12
      digits, sex, birth year, serial, check digit); Rwanda NIN (16 digits, structure only: its check digits are secret);
      Tanzania NIDA NIN (20 digits); Kenya Maisha Namba (9 digits) and KRA PIN (decide first whether one number serves
      both); Nepal NIN (10 digits); Côte d'Ivoire NNI (11 characters); Mongolia registration number (2 Cyrillic letters, 8
      digits); Georgia personal number (11 digits).
- [ ] P96-T50 National identifiers, priority 2 (same research and rules as P96-T49): Uganda NIN, Somalia NIN, Senegal
      ECOWAS card number, Jordan National Number, Kuwait Civil ID (mod 11; confirm the weights officially), Qatar QID,
      Botswana Omang, Zimbabwe national ID (mod 23 letter; the table is contested), Zambia NRC, Angola BI, Afghanistan
      e-Tazkira (high risk), Azerbaijan FİN and VÖEN, Kyrgyzstan PIN, Mozambique NUIT, Guinea NIFp. Confirm each format
      from an official source before building.
- [ ] P96-T51 National identifiers, priority 3 (same research): Bhutan, Armenia, Bahrain, Yemen, Macau, Brunei, Namibia,
      Cameroon NIU, Mozambique BI, Nigeria BVN, Ghana NHIS. Myanmar NRC needs a maintainer decision first on the
      citizenship category the number encodes. Revisit DRC, Morocco, Cambodia, Laos, Tajikistan, Turkmenistan, Lebanon,
      Maldives, Madagascar, Liberia, Sierra Leone and Malawi when their formats are published.
      Decision: Add Myanmar's identity number, which encodes a citizenship category?
      Advice: no: the category has been used to exclude people, and no adopter has asked.
      Blocks: nothing.
- [ ] P96-T52 Identifier digits beyond ASCII (fold into P43-T4): decide whether identifier inputs accept Eastern Arabic,
      Persian and Devanagari digits and store them as ASCII (a mapping, not a correction); it affects the existing Arabic
      script and Indian identifiers too. Consider an Aadhaar Virtual ID option (16 digits, Verhoeff) on `bharat-aadhaar`.
      Decision: Should identifier fields accept Arabic, Persian and Devanagari digits and store them as 0 to 9?
      Advice: yes: people type the digits of their own keyboard, and the number is the same.
      Blocks: identifier fields for those languages.
- [ ] P96-T56 From the 2026-12-17 refresh of external design systems (sources in docs/migrating and spec/lessons):
      re-check the NHS themes against NHS.UK frontend v10.7.2; a "select all" checkbox recipe with `CheckboxGroup`
      (nhsuk-frontend v10.6.0; done 2026-12-18: `recipes/checkbox-group/select-all.html`, and the CheckboxGroup docs no longer claim a
      built-in "Select all", indeterminate state or binding that no catalog had); the DHCW themes' secondary navigation focus, now a yellow fill across the whole link (DHCW
      v1.9.0; checked 2026-12-18: already so in both DHCW themes, kept by `browser-tests/dhcw-header-nav-focus.browser.ts`); a recipe for DHCW's flush breadcrumb and back-link spacing (done 2026-12-18:
      `recipes/breadcrumb-nav/flush-above-the-heading.html` and `recipes/back-link/flush-above-the-heading.html`); each theme's state styles under forced colors (done 2026-12-18:
      status chips outlined and the status light's dot kept, `browser-tests/forced-colors-status-themed.browser.ts`; pressed and
      focused were already P87-T15);
      a print rule so status shown only as a background colour shows on paper (done 2026-12-18: the shared "Print status
      colours" section, `browser-tests/print-status-colours-themed.browser.ts`); a browser test that popups stay clear of
      the on-screen keyboard; a `wheel-picker` test for notched wheels and trackpads (done 2026-12-18:
      `browser-tests/wheel-picker-wheel.browser.ts`; it found Firefox's per-notch `scrollend` made the picker report every option
      it passed, fixed in `shared/wheel-picker.ts` for every catalog); compare `combobox` with Bootstrap
      6's Combobox when v6 is stable; decide on a virtualised long list or keep pointing to `data-grid`; a wizard
      composition from `step-list` and forms (done 2026-12-18: `/book-an-appointment` already was one, so the recipe
      `recipes/step-list/form-steps.html` records it; see P96-T70).
- [ ] P96-T58 Framework form contracts beyond Angular (from P96-T47): check Vue's `v-model` on every value-holding
      component; form-associated custom elements in Web Components (`ElementInternals`: `setFormValue`,
      `formDisabledCallback`, `formResetCallback`); Blazor `EditForm` with `@bind-Value` and `ValueExpression`
      (`InputBase<T>`); the Angular controls P96-T47 left out.
      Vue done 2026-12-27: `InputWithMask`, `MentionsInput` and `FloatingPanel` lacked `v-model`, and the first two
      erased typed text on a re-render; fixed. The other bindable Svelte props all have a Vue `v-model`.
      Composite text inputs done 2026-12-27: five had no `name`, so a form post left out what was typed; `name` and `form` now
      go on the inner control in all web catalogs. Web Components need no `ElementInternals` for these: their controls are in
      the light DOM. `PinInputDiv` and `Editable` followed (P103-T8).
- [ ] P96-T59 Ask the maintainer (added 2026-12-17 at their request): the eight administration compositions
      (PageHeader, StickyFooter, AppShell, SearchableChecklist, PeoplePicker, RecordComparison, UnsavedChanges, LoadingList)
      are in no npm package: they live only in the SvelteKit examples app (`src/lib/compositions/`) and the HTML recipes, so
      the Roadmaps project would have to copy them. Ask whether Roadmaps copies them, or Lily publishes them as a package
      (for example `@lilydesignsystem/svelte-compositions`), and record the decision here before any release that Roadmaps adopts.
      Decision: Publish the administration screens, such as `PageHeader` and `AppShell`, as a package, or let Roadmaps copy them?
      Advice: copy first; publish when a second project wants them.
      Blocks: Roadmaps adopting them.
- [ ] P96-T62 (scheme scoping done 2026-12-17: the "Colour scheme roles" rule also matches `:root[data-theme="{slug}"]`, `bin/check-theme` rule 31 requires it, `browser-tests/dhcw-both-schemes.browser.ts` checks 25 roles in both import orders and a rendered tag across a switch in four engines; left: the tarball size and an entries test in the HTML or React examples) Follow-ups to P96-T3: the DHCW "Colour scheme roles" rule is not scoped to `data-theme`, so with both DHCW
      token entries (or both full sheets) loaded the second one's tag, statistic and details colours apply under either
      scheme; the themes tarball grows from 2.6 MB to 5.4 MB with the entries (consider shipping only the entries, or
      dropping duplicated header comments); an entries browser test in the HTML or React examples; and, for the Roadmaps
      project to do, production builds against the entries, sign-in without the record-editor entry, the Light to Dark
      switch trial and 200% zoom checked by hand.
- [ ] P96-T74 Ask the maintainer: the three `-for-practitioners` themes set the whole page's text to 14px (0.875rem), by design for
      dense staff tools, while AGENTS/responsive.md says no author rule puts text under 1rem (P96-T40, decided later). Either
      record them as the exception, or set them at 1rem and let staff choose `data-density="high"`.
      Decision: May the three practitioner themes keep 14px text for the whole page?
      Advice: no: set 16px and let staff choose `data-density="high"`, which is the rule for every other theme.
      Blocks: one rule for text size.
- [ ] P96-T76 Audit the stable sub-classes of every component against rendered output, per catalog (found by P96-T75:
      `Expander` had none in six). A source scan over-reports names built at run time (`cookie-banner-${kind}`), so
      render each component and compare with the Svelte catalog's classes.
      First source scan done 2026-12-27 (45 components differed; most HTML and Alpine gaps are optional parts their snippets
      do not show). Fixed the same day: `InfoState` had no sub-classes in React and Solid; `MenuGroup` showed no heading in
      Angular and Blazor; Blazor `StatusLight` with no content was empty; `NewsletterSignup`'s email field had no name with
      `method="post"` in Vue, Solid and Web Components; `government-banner-headline`, `newsletter-signup-input`,
      `feature-photo` and Web Components `info-state` parts; Angular's patient summary `meta` and `warning`. Left:
      Web Components `byline` parts, Angular `VideoPlayer` controls and caption, Nunjucks `alert-dialog` and
      `dropdown-menu`, the HTML, Alpine and Nunjucks `field` parts, and a rendered comparison.
      Done since: `lily-byline`'s three parts, Angular `VideoPlayer` controls and caption classes, and `.alert-dialog-content`
      in Nunjucks and HTML. Nunjucks `dropdown-menu` is the popup alone, so it keeps the root class only (the headless rule).
      Form names compared too (2026-12-27): `SelectWithExtras` and `MultiSelectWithExtras` in Vue, Solid and Web
      Components put `name` and `form` on the wrapper, not the `<select>`; fixed. The Nunjucks `selectWithExtras`,
      `multiSelectWithExtras` and `dateField` had no `form`; added.
      The HTML, Alpine and Nunjucks `field` parts are optional markup the consumer writes; found 2026-12-28 that their
      wrapper never got the documented `data-invalid`, so their shared script sets it now.
      Also fixed 2026-12-28: `go-to-top` and `section-link` had no `href` default in several ports (in React, Vue and
      Solid an unfocusable `<a>`), and `section-list-item` had no `current` in React, Solid and Nunjucks.
      Svelte now renders the `description-list` label (P104-T7). `lily-file-upload` reflects `drop-zone` and clears
      `data-drag-over` when disabled. Its 12 tests and four Storybook stories passed.
- [ ] P96-T63 Follow-ups to P96-T55 and T57: the Solid `/hidden-text-separators` e2e once a solid-headless release after
      0.7.0 is published; `bin/generate-examples` stops on "blazor check-list-item: `<Description>`"; the Alpine status
      lines still say "583 of 608"; the France component's slug and description say "identification" where INSEE says
      "inscription"; identifier labels in a local language (the NIR one) carry no `lang`.
      2026-12-28: `bin/generate-examples` runs through; the Alpine status lines, and the identifier packages' "478 other
      components", are corrected. Left: the Solid e2e, the France slug (a rename, so P87-T5) and the `lang` on labels.

_Done, now in [tasks-archive.md](tasks-archive.md): P96-T1, P96-T2, P96-T3, P96-T4, P96-T5, P96-T6, P96-T7, P96-T8, P96-T9, P96-T10, P96-T11, P96-T12, P96-T13, P96-T14, P96-T15, P96-T16, P96-T17, P96-T18, P96-T19, P96-T20, P96-T21, P96-T22, P96-T23, P96-T24, P96-T25, P96-T26, P96-T27, P96-T28, P96-T30, P96-T33, P96-T34, P96-T35, P96-T36, P96-T37, P96-T38, P96-T39, P96-T41, P96-T42, P96-T43, P96-T45, P96-T46, P96-T47, P96-T53, P96-T54, P96-T55, P96-T57, P96-T72, P96-T60, P96-T61, P96-T68, P96-T69, P96-T73, P96-T70, P96-T75, P96-T77, P96-T64, P96-T65, P96-T66, P96-T67, P96-T71._

## Phase 97 — Lessons from Cally (2026-12-18)

From [spec/lessons/wickynilliams/cally](spec/lessons/wickynilliams/cally/index.md), in priority order. Svelte first, then the
other date-time-picker and calendar catalogs.

- [x] (done in all nine catalogs, 2026-12-18; checked in Chromium, Firefox and WebKit by mouse and keyboard, and in Chromium and WebKit by
      touch, in Svelte, HTML, Web Components and Blazor; Nunjucks by mouse and keyboard; React, Vue, Solid and Angular in jsdom; the
      example is in each calendar's `index.md`) **P97-T3 `calendar`: a range without Shift.** An opt-in mode where the first press sets one end and the second the other,
      in either order, with the range previewed between; the consumer's words say the first day is chosen; Escape drops it; a
      predicate can refuse a range that crosses an unavailable day. Then a `calendar-range-picker` example built on it. Verify: a
      browser test by touch, by keyboard and by mouse.
- [ ] (the questions are in the script as rows 38 and 39, 2026-12-18; the sessions need a person) **P97-T7 Screen-reader sessions:** add two questions to `docs/screen-reader-session.md`: the day grid against a plain
      table of buttons, and how a date range's dash is read.
Declined, with the reason in the lessons page: Cally as a dependency, English fallback words, a Monday default, `Date` objects
in events.

_Done, now in [tasks-archive.md](tasks-archive.md): P97-T1, P97-T2, P97-T4, P97-T5, P97-T6, P97-T9, P97-T10, P97-T11, P97-T12, P97-T13, P97-T14, P97-T15, P97-T8._

## Phase 99 — Audit of 22 December 2026 (2026-12-22)

From `git show 936f449115:docs/audits/2026-12-22.md`, audited at `7d0437b440`. Do P99-T1 and P99-T2 first, then finish the open
P0 and P1 items of Phase 98, whose state was rechecked the same day.

- [ ] **P99-T8 (P1; needs a clinical safety decision) Settle how `ageParts` counts from the end of a month.**
      Born 31 January 2025, on 28 February 2026 the result is 12 months and 28 days, but the function's comment says 13 months.
      Born 29 February 2008, on 28 February 2026 it is 17 years. Advice: choose the rule, write it in
      [spec/healthcare-ui](spec/healthcare-ui/index.md), then make the code, the comment and every port agree. Verify: shared vectors
      for 29, 30 and 31 of a month, run in every language.
      Decision: How old is a baby born on 31 January 2025 on 28 February 2026: 12 months and 28 days, or 13 months?
      Advice: ask a clinical safety lead. Until then the present answer, 12 months and 28 days, never overstates an age.
      Blocks: one rule for age in every language.
- [ ] **P99-T14 (P2) Svelte: move from `use:` to `{@attach}` and from `{@const}` to declaration tags.**
      Svelte 5.62 deprecates both. `use:` is in 34 Svelte headless components, `data-grid` and `record-editor`; `{@const}` is in
      `PinInputDiv`, eight helpers, the example app and the docs site. `check` in Svelte headless ignores the two codes until then.
      Advice: `npx sv migrate const` for the second, but declaration tags need a newer Svelte than the `^5.29.0` the packages
      promise, so settle that range first. `{@attach}` works from 5.29; `fromAction` needs 5.32. An attachment reruns when what it
      reads changes, unlike an action, so test each one for focus and reset. Verify: `check` passes with no `--compiler-warnings`.

_Done, now in [tasks-archive.md](tasks-archive.md): P99-T1, P99-T2, P99-T3, P99-T4, P99-T5, P99-T6, P99-T7, P99-T9, P99-T10, P99-T11, P99-T12, P99-T13, P99-T15, P99-T16, P99-T17, P99-T18, P99-T19, P99-T20._

## Phase 102 — Release and dependency follow-up (2026-12-27)

- [ ] **P102-T5 Finish native releases.** Verify Swift package tests and export the next SwiftPM tag from a green checkout.
      Verify the Kotlin build and publish through Maven Central with the maintainer's signing credentials.
      Action: Provide the Maven Central signing credentials for Kotlin.
      Advice: together with P64-T5.
      Blocks: the first Kotlin release.
- [ ] **P102-T6 Repeat the full grid timing suite on an idle machine.** All four cases produced three samples and passed
      functional checks on 27 December. The runner timed out under load. Verify the timing gate without relaxing the timeout.
- [ ] **P102-T7 Reconcile dependency ranges.** `pnpm deps:check` still flags the TypeScript toolchains, the Eleventy
      Nunjucks alias, Svelte packaging pins and internal dependency ranges. Preserve documented compatibility when
      reconciling them. Check frozen installs and the packed consumers before tightening any public range.
### 0.10.0 release handoff — 27 December 2026

- **P102-T4** — [Release and tag](https://github.com/LilyDesignSystem/lily-design-system/releases/tag/v0.10.0)
  verified on GitHub, tag verified on all three mirrors. [Pages](https://github.com/LilyDesignSystem/lilydesignsystem.github.io/actions/runs/52105307748)
  deployed and the live example matched. The [package dry run](https://github.com/LilyDesignSystem/lily-design-system/actions/runs/52105539220) passed.
  The only change from the tag to `aa31c5708e` is a ScrollerVideo regression test. The local gate and coverage floor passed.
  Confirm [full CI](https://github.com/LilyDesignSystem/lily-design-system/actions/runs/52105789517) before human review of
  [production](https://github.com/LilyDesignSystem/lily-design-system/actions/runs/52105928645). Coordinate with the 0.11.0
  rollout to avoid moving npm tags backwards. Verify the 89 npm and 10 NuGet versions against this checkout after approval.
- **P102-T5** — Swift tests passed and the 0.3.0 export dry run produced `97a0cff21f`. Publish and verify SwiftPM from a
  green checkout. The Android build and local Kotlin publication of four modules passed. Maven Central still needs signing
  credentials and release confirmation. MAUI remains on its separate first-publication hold.

_Done, now in [tasks-archive.md](tasks-archive.md): P102-T1, P102-T2, P102-T3, P102-T4, P102-T8._

## Phase 103 — Handoff on 27 December 2026

- [ ] **P103-T4 Finish verification.** Check NestNav focus with assistive technology. Continue the coverage work in
      P99-T9 and the dependency migrations in P74-T1 and P102. No Dependabot alerts or pull requests were open.
- [ ] **P103-T5 Finish the native releases.** SwiftPM 0.3.0 is published (`97a0cff21f`, with 166 Swift tests passed
      locally; CI has no Swift job, so consider one). Kotlin still needs Maven Central signing credentials, and MAUI
      its first manual publication (see P102-T5).
      _(2026-12-28: the first Swift CI run found that 0.3.0's `LilyUIExamples` crashes the Swift 6.3.3 compiler (Xcode 26.6);
      `main` is fixed. A 0.3.1 tag (`make publish-swift TAG=0.3.1`, after a green `bin/ci --full`) would release the fix.)_
      Action: Publish the two .NET MAUI packages to NuGet by hand once.
      Advice: one of your own keys is needed; later releases then go through `publish.yml`.
      Blocks: people installing Lily for MAUI.
- [ ] **P103-T6 Dependencies held back.** The Web Components Solid recipe is on `jsdom` 31 and `vitest` 5.
      `@testing-library/jest-dom` stays on 7 until `vite-plugin-solid` accepts 8. `npm audit` there reports high
      severity findings in the `parse5` under `babel-plugin-jsx-dom-expressions` (a test-time dependency); the
      non-forced fix did not clear them. `solid-js` 2 is a new major of a peer dependency and needs its own task.

_Done, now in [tasks-archive.md](tasks-archive.md): P103-T1, P103-T2, P103-T3, P103-T9, P103-T10, P103-T11, P103-T7, P103-T8._

## Phase 104 — Handoff on 28 December 2026

Done before the handoff: `node-forge` 1.5.0 and current sibling package floors (`fbbb35dab4`), and the 0.12.0 version bumps
and changelogs (48 packages). The maintainer resumed local verification and fixes on 28 December. Publishing and
deployment remain on hold (P104-T2 through T4).

- [ ] **P104-T4 (P2) Release Swift 0.3.1.** `make publish-swift TAG=0.3.1` with green CI for `HEAD` (P103-T5); it fixes the
      `LilyUIExamples` compiler crash in 0.3.0.
      Action: Release Swift 0.3.1.
      Advice: it fixes a compiler crash in 0.3.0. An agent can run it once you say so.
      Blocks: Swift users on Xcode 26.6.
- [ ] **P104-T6 (P3) HTML examples dialog contrast, once in WebKit.** `e2e/accessibility.spec.ts` on
      `component.html?slug=dialog` passed only on retry in the 28 December weekly run. No cause known; the failure message
      now names the element.
      On 2026-12-28 all 30 local WebKit runs passed with retries disabled. Keep open for the next failure with node details.

_Done, now in [tasks-archive.md](tasks-archive.md): P104-T1, P104-T2, P104-T3, P104-T5, P104-T7._

## Phase 105 — Audits of 22, 25 and 26 December closed (2026-12-29)

The three reports left in `docs/audits/` are deleted from the tree and kept in history: `git show 936f449115:docs/audits/<date>.md`. Checked
against the source on 2026-12-29: the 22 December findings are Phase 99 (open: T8, T9, T14), the 26 December findings are
Phase 101 (all done), and most 25 December findings are fixed (see CHANGELOG). These are what was left, in priority order.

- [ ] **P105-T4 (P2) Make coverage counts the same on every run.** _(2026-12-30: `solid-locale-picker` gave 23 or 24 uncovered branches between runs, `closeList` on a closed picker being reached only by a late `focusout`; a test now takes that path, and the floor is 23.)_ A floor fails on a gain as well as a loss, so a
      branch reached only by timing turns CI red. 2026-12-30: fixed in `solid-motion-picker` and `vue-link-picker`;
      `alpine-headless` measured 1138 uncovered branches once on CI (run 52654066445) against a floor of 1137, and 1137
      on six local runs. Cause found the same day (per-file counts, now printed when a floor moves): the component tests
      reached `context-menu-release.js` only as focus fell; its shared tests now run against the copy, and the floor is 1134.
      2026-12-30: `vue-link-picker` (3 or 4) and `solid-share-picker` (11 or 12) each failed a CI run again; their
      late-close and tooltip-Escape paths now have their own tests, floors 1 and 11, and 8 and 16 loaded runs agreed.
      Still open: `lily-alpine.js` had 35 uncovered lines for 36 in one loaded local run (floor `alpine-headless` 795,
      measured 794); eight more runs all gave 36.
      Verify: three CI runs of the same commit agree.
Already tracked elsewhere: coverage floors (P99-T9) and the AngleSharp advisory in the Blazor test projects (P102-T2).

_Done, now in [tasks-archive.md](tasks-archive.md): P105-T1, P105-T2, P105-T3._

## Phase 107 — Codebase review (2026-12-30)

From the maintainer: "improve overall lily codebase in major ways such as architecture, integration, usability, scalability,
and refactoring". Findings, order and recommended decisions: [spec/codebase-review](spec/codebase-review/index.md). Already
open and needed by it: P22-T13, P90-T1, P93-T1 (themes); P12-T10, P73-T3, P73-T4 (shared code and data); P12-T8 (versions);
P73-T2 (smoke tests); P85-T28 (affected-only CI); P50-T27 (pause new components).

- [ ] **P107-T4 (P2) Stop committing copied documents.** `AGENTS/*.md` and the governance files are 7,110 exact copies. Give each
      subproject a short pointer to the root, and add the files a published package needs when it is packed. Decide first
      which ones a reader of an installed package uses. Verify: `npm pack` file lists before and after match for the files
      kept; `bin/test` checks the pointer.
- [ ] **P107-T5 (P2) Stop committing theme copies.** Eight example apps and the docs site each hold all 74. Copy them from
      `themes/` before `dev`, `build` and test, into an ignored directory. Verify: each app's browser suite and the site build
      pass from a clean clone; the working tree is about 190 MB smaller.
- [ ] **P107-T8 (P2) A shorter way in.** The first screen of `index.md`: what Lily is, one install command per framework, and a
      table "I need… / install…" for the usual cases (a form, a themed page, a data table). The rest moves to linked pages.
      Say plainly which components are proven. Verify: under 200 lines, no link lost, and P50-T12's reader test.
      _(2026-12-31: `index.md` is 134 lines, was 1,100: what Lily is, an install command per framework, "I need… / install…", and what is
      proven and what is not. The lists of components and helper packages, some of them stale, are now written to
      `docs/catalog.md` by `bin/generate-registries`. Left: a reader who is new to Lily (P50-T12).)_
- [ ] **P107-T10 (P3) Split `DateTimePicker`.** 2,407 lines in Svelte, 2,142 in Blazor. Move parsing, the calendar grid and time
      choice into tested `shared/` modules, Svelte first, as P12-T11 does for the grid. Verify: its tests unchanged and
      green; under 1,500 lines.
      _(2026-12-31: dates and typed text are `shared/civil-date.ts` in all eight JavaScript catalogs, 5,200 repeated lines fewer; Svelte is at
      1,730 lines. Left: how a value is shown, and Blazor.)_
- [ ] **P107-T13 (P3) Try unreleased packages before npm.** After a green run on `main`, CI keeps the packed tarballs of the
      packages with unreleased changes as artifacts for 14 days, so an adopter can test before a release. Say that they
      carry no provenance and are not for production. Verify: one adopter installs one and reports.
      _(2026-12-31: `bin/pack-unreleased` runs in `consumer-smoke` on `main`, and INSTALL.md says how to get the files. Left: an adopter's
      report.)_
- [ ] **P107-T14 (P1) Move the helpers to core.** Blocked on the maintainer publishing `@lilydesignsystem/core` 0.1.0 once by hand and
      adding its trusted publisher; then remove it from `bin/release-holds.json` and `UNPUBLISHED` in `bin/sync-special-files`.
      Svelte first, then React, then the other TypeScript catalogs, one release each. Verify: each package's tests unchanged and
      green; `npm ls @lilydesignsystem/core` shows one copy in an application with several helpers; `bin/smoke-packages` installs them.
      Action: Publish `@lilydesignsystem/core` 0.1.0 by hand once, then add its trusted publisher on npm.
      Advice: do this first of all: it unblocks the most work.
      Blocks: the move of nine catalogs' helpers to one core.

_Done, now in [tasks-archive.md](tasks-archive.md): P107-T1, P107-T2, P107-T3, P107-T6, P107-T7, P107-T9, P107-T11, P107-T12._
