# Changelog — Lily Design System™

All notable changes to the canonical catalog and monorepo are documented
here. Each helper package keeps its own changelog in its directory,
`lily-design-system-{framework}-{package}/CHANGELOG.md`.

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).
The living specification is [spec/index.md](spec/index.md); its §14.1 mirrors these
highlights.

## Unreleased

- **Fixed (Angular):** a number box no longer drops what was typed when the bound value changes with it (`-5` could become `5`), and `1.0` is no longer rewritten to `1` while it is being typed: the number, date and time inputs, `QuantityInputDiv`, and the data grid, Gantt chart and color picker editors write a value only when it differs from what the box holds.
- **Fixed (Solid):** typing a negative number, an exponent or a leading decimal point into a number box that the page controls no longer drops what was typed (`-5` could become `5`), in `NumberInput`, the date and time inputs, `QuantityInputDiv` and the number and date editors of the data grid, filter, Gantt chart and color picker. `NumberInput` now reports no number, not `0`, for an empty box.
- **Fixed (React):** the radio inputs (`RadioInput`, `ColorRadioInput` and the six rating radios) and `TaskListItem` show a `checked` that changes after the first render, such as saved data that arrives later, as the Svelte and Vue components do.
- **Fixed (Vue):** `Details` and `Collapsible` report the person opening and closing them, so `v-model:open` follows.
- **Fixed (Solid):** changing one prop no longer undoes what a person did. Typed text in an input given no `value`, ticked boxes, open disclosures, popovers and dialogs, chosen options and focus survive an unrelated change such as a new `class`; a pending form reset is no longer dropped; `MedicationView` shows a changed strength, form, route, frequency or dosage text, and `Tag` follows `live`. A text input given no `value` no longer renders `value=""`.
- **Fixed (Web Components):** removing an element's `label` removes the accessible name it gave; rating radios keep `data-value` in step with `value`; a wheel picker's `aria-describedby` and other description attributes are on its listbox only and follow changes; a splitter rewrites its position when `unit-size` changes.
- **Fixed (Web Components):** the five select elements take options added after they are built, such as a list that was loading, and show the value the page asked for, until the person picks one.
- **Fixed (Vue and Solid):** `PinInputDiv` now fills its boxes when the page changes `value`; before, only the first value was shown.
- **Fixed (Angular):** `PinInputDiv` shows the value a form control holds, at first and after `setValue` or `reset`; a native form reset no longer overwrites that value in `PinInputDiv` or `DateField`; and re-enabling a form no longer makes a `SwitchButton` that is off send its name.
- **Fixed (Angular forms):** `LilyFormControl` no longer enables a control that is disabled in its own markup, such as one disabled radio choice; it enables only what it disabled.
- **Fixed (Angular):** `Select`, `SelectWithExtras`, `ThemeSelect`, `MultiSelect` and `MultiSelectWithExtras` select the option their value names when the options load after it, and radio and checkbox groups under `LilyFormControl` check choices that arrive later.

- **Added (locale translations):** the three smallest text sizes (`tiny`, `tinier`, `tiniest`) are named in all 64 label packs, so `textSizeLabels` gives all ten sizes in every language. The 63 beside English are unreviewed machine drafts: have a native speaker check them.

- **Added (Angular):** `formControlName`, `[formControl]` and `ngModel` now work on `ChatComposer`, `Dial`, `Editable` and `CheckboxGroup` (an array of the ticked values) with `LilyFormControl` (tasks.md P96-T58).

- **Added (Blazor):** every component with a bound value tells the surrounding `EditForm` when it changes, as Blazor's own inputs do, so `ValidationMessage`, `ValidationSummary` and `IsModified` follow what is typed, not only what is submitted. `@bind-Value` supplies the field; set `aria-invalid` yourself (tasks.md P96-T58).

- **Fixed (Vue and Solid packages):** the type declarations name each file they import in full, so TypeScript's `nodenext` can follow them. Without an error, props had been `any` there.

- **Added (releases):** a CycloneDX bill of materials for each npm and NuGet package, kept with each publish run, and `bin/verify-published --provenance`, which checks where the npm packages were built.

- **Added (Svelte packages):** each of the 24 ships an agent skill, `skills/lily-svelte-{package}/SKILL.md`, written from its own code, so an assistant gets guidance for the installed version.

- **Fixed (publishing):** `bin/publish-swift` and `bin/publish-kotlin` ask about CI whatever the `CI` variable says, and every workflow names its actions by commit, the site deploy included.

- **Added (themes):** `sliceCss()` and `bin/build-css` cut the component sheet to the components you use: about 8 KB compressed for five, in place of 27 KB.

- **Fixed (Svelte packages):** the built files name each file they import in full, so webpack and Node can load them, not only Vite.

- **Fixed (Web Components headless and identifiers):** `solid-js`, which the `./solid` typings import, is named as an optional peer.

- **Added (not yet published):** `@lilydesignsystem/core`, the logic several helper packages share, so an application with several helpers bundles it once. No helper uses it yet.

- **Added (themes):** `components.css` once and a small `{theme}/theme.css` for 68 themes: a theme change downloads about 0.8 KB in place of 62 KB, and a section of a page can wear another theme. The full theme files are unchanged.

- **Added (example):** patient flags in the `/patient-banner` example and pattern: each with its instruction as visible text, an expired one marked in words.

- **Added:** `timeoutDialogMessages(pack)` in the label packs: the heading, message and two button names of a session-timeout warning, 64 languages, unreviewed drafts except English.
- **Added (example):** a clinical task inbox at `/task-inbox`, and `docs/patterns/recurring-dates`: what "every month" means when the next month is shorter.
- **Added (recipe):** open and close a `<dialog>` or popover with CSS alone, in `docs/patterns/motion`: closing moves in Chromium only, and the page is not inert while it leaves.
- **Added (recipe):** a button bar that does not clip, `docs/patterns/button-overflow`: what does not fit moves into a "More" menu, shown at `/button-overflow`.
- **Added (recipe):** spring motion in `docs/patterns/motion`: `spring-easing.mjs` draws a spring as CSS `linear()`, with Material 3's six standard springs, shown at `/motion-recipes`.

- **Security (development dependencies):** `minimatch` is at 11.0.25 or later in every lockfile (GHSA-p9q2-3w37-w9wr, denial of service). No published package changes.

- **Fixed (builds):** every build script runs `npx --no`, so a missing install fails instead of downloading an unrelated package under the tool's name; `bin/check-package-metadata` keeps it so.

- **Fixed (themes):** the filled stars of `five-star-rating-view` are readable in all 74 themes; plain gold was 1.49:1 on the NHS England theme's page.
- **Added (Alpine):** every component snippet and the four helpers run on `@alpinejs/csp`, without `'unsafe-eval'` in the policy; checked in Chromium. See `docs/content-security-policy.md`.
- **Fixed (documentation):** the identifiers packages' examples are type-checked; five Vue pages showed Svelte code.

- **Fixed (themes):** the sort arrows and the breadcrumb slash are no longer read aloud by screen readers; a sort button is named by its column only.

- **Added:** `SortableTable` in the Svelte data grid (a `DataGrid` in table mode, every column sortable); `errorSummaryMessages(pack)` in the label packs (64 languages, unreviewed drafts except English); the `ErrorNotice` and `PasswordlessSignIn` compositions and a built-in top bar for `AppShell` in the SvelteKit examples; `preferences.css` in the themes package (text size and motion only).
- **Added:** sorting on the five table header cells (`TableTH`, `DataTableTH`, `CalendarTableTH`, `KanbanTableTH`, `GanttTableTH`) in Svelte, React, Vue, Solid, Angular, Blazor and Nunjucks: a `sort` state, and a button that asks for the next direction. You still reorder your own rows. Themes style the button.
- **Added (SvelteKit examples):** `/error-notice`, `/passwordless-sign-in` and `/app-shell-top-bar`, checked in Chromium, Firefox and WebKit.
- **Fixed (`PasswordlessSignIn`):** a second failure with the same message takes focus again.
- **Fixed (themes):** a hero's link colour and underline no longer apply to link-styled buttons (`<a class="button">`).

- **Fixed (ProgressCircle):** the themes draw a progress circle from `--progress`, which nothing set, so it was empty at every value. Every catalog's component now sets it (the static HTML and Alpine snippets carry it for you to keep in step), and the themes draw a 4rem ring with the content in its clear centre, in place of a 2rem filled disc under the text.

- **Fixed (Dial, all web catalogs and Blazor):** the reference themes draw a dial from `--dial-value`, which nothing set, so a themed dial looked the same at every value in Chromium, Firefox and WebKit. Each Dial now sets it to its position within the range, 0 to 100, keeping the caller's `style`.

## 0.13.0 — 2026-12-29

- **Fixed** in all web and Blazor calendars, a long event is placed only on the days shown and keeps its dates in exports.
- **Fixed** in the kanban boards, a group move reserves its capacity before an asynchronous save; in the Gantt charts, a keyboard move cannot wrap off the chart.
- **Fixed** in Blazor, a malformed stored date or time is refused without throwing.
- **Added** sortable list move announcements to all 64 label packs. The 63 translations outside English are unreviewed drafts.
- **Fixed** in Web Components, disabling a file upload clears its drag indicator and prevents late file selections.
- **Fixed** in Svelte, `DescriptionList` now applies an optional `label` to the native list as `aria-label`.

## 0.12.0 — 2026-12-28

- **Added** to every Gantt chart that edits dates: a date or progress change can fail. `onTaskChange` may return a promise; the task is `aria-busy` until it settles.
- **Fixed** .xlsx export in the data grid, calendar, Gantt chart and kanban board: a sheet that would be named `History` is named `Sheet1`.
- **Fixed** in the Blazor menu and settings pickers: a dropped server circuit is no longer an unhandled script error.
- **Fixed** in Blazor headless: nest navigation with a bound `Path` keeps its level and focus on a slow connection.
- **Fixed** in Web Components headless: `lily-file-upload` with `drop-zone` has `data-drop-zone` on its root.
- **Fixed** in React, Vue, Solid, Angular, Web Components and Blazor: a `go-to-top` or `section-link` with no `href` links to
  `#top`, so it stays a real, focusable link.
- **Added** to React, Solid and Nunjucks: `current` on `section-list-item`.
- **Fixed** in HTML, Nunjucks and Alpine.js headless: a `.field` has `data-invalid` while its error is shown, as the component
  catalogs set it, so `.field[data-invalid]` styles work.
- **Added** to HTML, Nunjucks and Alpine.js headless: a splitter position in pixels (`unitSize`) and a tag input `parse` for
  several tags from Enter or a paste, as the other catalogs have.
- **Added** `lily-design-system-swift-skill` and `lily-design-system-kotlin-skill` (38 Claude Skills), and brought the Swift and
  Kotlin READMEs and the site's skill counts up to date.
- **Fixed** Swift release 0.3.0's `LilyUIExamples` crashes the Swift 6.3 compiler; `main` builds with it. `LilyCore` now builds
  and is tested on Linux. After a new session in the Kotlin and Swift session-timeout examples, the first "Stay signed in" is
  answered.
- **Fixed** a sortable list item moved up and pressed again at once lost the key in Firefox (`SortableListItem` in Svelte, React, Vue, Solid, Angular and Blazor).
- **Examples:** the Solid app has `/popups-in-a-modal` and `/sortable-priorities`, with their specs.
- **Fixed** text typed into `PinInputDiv` and `Editable` was left out of a form post in the web catalogs. Both now take `name` (or a named field of yours) and follow a form reset.

## 0.11.0 — 2026-12-27

- **Added** form ownership and field names for composite text inputs in eight web catalogs. Form submission now includes the text entered in the inner control.
- **Fixed** nested navigation in all ten web catalogs. Back returns focus to the current opener after a render. Unavailable controls are skipped, and editing a reported path no longer redirects focus.
- **Fixed** coverage checks that could accept stale reports or totals inconsistent with the underlying files.
- **Added** (HTML and Web Components Gantt chart helpers, 0.10.0) a field edit that waits for a save and keeps what was typed when it fails.
- **Fixed** (HTML and Web Components Gantt chart and kanban board helpers) a click on another field lost while one was being edited.

## 0.10.0 — 2026-12-27

- **Added** server-side processing for data grids and support for asynchronous saves in grids and boards. Rejected edits keep the draft so the user can correct it.
- **Fixed** how field descriptions reach controls, how repeated HTML fields initialize, and how video previews handle localized descriptions and preloading.
- **Fixed** incomplete dependency scans that could report success. Release checks now reject contradictory options. Benchmark checks verify that sorting, row replacement and scrolling actually happen.
- **Changed** the editor and data grid browser suites run on code changes. Updated compatible JavaScript and .NET dependencies.

- **Added:** an accessibility statement page recipe, `recipes/article-layout/accessibility-statement.html`, with the headings of the European Union's model statement; every sentence is the adopter's to write (tasks.md P95-T5).
- **Added:** an "about the data" recipe for under a chart, `recipes/bar-chart/about-the-data.html`: source, period, last updated, methods link and a note on suppressed values (tasks.md P95-T6).
- **Added (HTML, Nunjucks, Alpine.js):** `data-clipboard-fallback` on the copy button (`fallback` in the Nunjucks macro) names the element whose text is selected, a field also focused, when the copy fails, as on a plain-HTTP page. The other catalogs already had it (tasks.md P85-T9).
- **Added:** two card recipes, a document to download (`recipes/card/download-card.html`) and a publication (`recipes/card/publication-card.html`): the title is the one link the card follows, and the type, size, language and dates are words said with it (tasks.md P95-T11).
- **Fixed (tests):** the Swift package's coverage gate failed: five `LilyCore` files were below 100%. Their branches are tested now, two of them by new shared cases (a timestamp with a negative offset, and an age asked before birth) that TypeScript and Kotlin replay too.
- **Added (Swift, Kotlin):** `textLength` and `measureText` in `LilyCore` and `lily-core`: one count for a field's validator and the count you show, by grapheme cluster, code point or UTF-16 unit, trimming as JavaScript does (tasks.md P85-T31).
- **Fixed (looks):** the themes drew the turning ring on the `loading` and `progress-spinner` box itself, 1.5rem square, so the words inside, which the docs ask for, were squeezed into it and turned with it. The ring is now drawn as `::before`, beside the words, in all 74 themes, and an adopter's own `aria-hidden` shape replaces it. The example apps' spinner demo says what is loading in words, and the Nunjucks `progressSpinner` macro takes `text`, `html` or a call block (tasks.md P92-T3b, P92-T3c).
- **Fixed:** 25 December audit (`git show 936f449115:docs/audits/2026-12-25.md`). Date pickers recheck pending input and respect new locks. Grids protect refreshed rows and numeric drafts, cancel interrupted resize gestures, and reuse sort keys. Workbook exports preserve early dates and complete sheet names.
- **Changed:** the component index follows the search URL through navigation. The site loads translated page bodies only on translated routes and minifies the theme stylesheets in the production build.

- **Added:** the data grid's `failed` state, until now in Svelte alone, is in every web catalog: your words when the rows could not be loaded, in one alert in place of the rows and the empty text, so a load that failed is never read as "no rows" (tasks.md P91-T1).
- **Fixed (Blazor):** under Blazor Server, a circuit that dropped while a component loaded or called its script (a closed tab, a lost connection) logged an unhandled `JSDisconnectedException`. All 34 components with such a call now ignore that one error, through one internal helper (`ScriptCalls`); an error in a script still reaches the app. An unguarded script call (BL0016) and a malformed XML comment (CS1570) now fail the build of every Blazor package (tasks.md P99-T12).
- **Fixed:** `quantityProblem` (`shared/form-parts.ts`, Swift, Kotlin and .NET MAUI) accepted a number too large to hold when it had no limit; it is now `not-a-number` (tasks.md P98-T16).
- **Changed:** the Forgejo mirror is now [CodeFloe](https://codefloe.com/LilyDesignSystem) instead of Codeberg, in the docs, the site's help pages (every language), `bin/check-pqc-hops` and the deleted-mirror check in `bin/test`. Older entries below still name Codeberg, as it was then.
- **Fixed:** in the data grid, calendar, Gantt chart and kanban board of every TypeScript catalog, a copy inside a modal dialog, on a page with no async Clipboard API (plain HTTP, for example), put nothing on the clipboard and was announced as done. It now copies, and never moves keyboard focus (`shared/export-data.ts`, tasks.md P99-T2).

## 0.9.1 — 2026-12-20

- **Fixed (shared modules, tasks.md Phase 98):** triaged `docs/audits/codex/index.md` into `tasks.md` Phase 98 (`P98-T1`–`P98-T18`) and removed the audit file from the tree (retained in history as `git show 91880e7f9f:docs/audits/codex/index.md`). Fixed in `shared/` and propagated across catalogs via `bin/sync-shared-modules`:
  - `shared/cell-types.ts`: reject invalid bare time-zone offsets (`±HH:MM` with hours `> 23` or minutes `> 59`), format DST `zoneLabel` at the resolved wall-time instant so it agrees with `zonedUtcTime`, omit default `dateStyle`/`timeStyle` when callers supply explicit `Intl.DateTimeFormat` fields (`hasStyleOrFields`), compute `aggregateValues("range")` in a single loop without call-stack overflow on large arrays, and hoist `Intl.Collator` creation outside `compare` for `text`, `link`, and `select` columns (`P98-T6`, `P98-T7`, `P98-T13`).
  - `shared/data-grid-pipeline.ts`: compute `rowText(i)` once per row in `filterEntries` and add regression test for `null`/`undefined` primary tie falling through to secondary sort key (`P98-T13`, `P98-T14`).
  - `shared/amount-text.ts`: reject numeric overflow (`Infinity`) in `readAmount` and no-locale `readCurrencyText` (`P98-T15`).
  - `shared/listbox-machine.ts`: normalize stale `activeIndex` against `labels.length` so shrinking option lists never activate a missing option or throw in `findTypeaheadMatch`, and clear stale cursors to `-1` (`P98-T11`).
- **Fixed (repo hygiene):** excluded `coverage/` and `**/coverage/` in `.gitignore`, `bin/check-worldwide`, and `bin/check-crypto-inventory` (`P98-T17`).
- **Security & Dependabot:** confirmed Private Vulnerability Reporting enabled on both `LilyDesignSystem/lily-design-system` and `LilyDesignSystem/lilydesignsystem.github.io`, 0 open Dependabot security alerts, and added the 4 missing `.NET MAUI` `.csproj` directories plus `lily-design-system-web-components-headless/recipes/solid` to `.github/dependabot.yml` (56 entries total: 1 github-actions, 36 npm, 19 nuget); updated `shared/label-packs/vi-001.json` for CLDR 49.0 (`bin/check-label-packs --write-plurals`) and tracked the 22 open Dependabot PRs (#572–#601) in `P98-T18`.
- **Post-quantum cryptography:** re-ran `bin/check-crypto-inventory` and `bin/check-pqc-hops` on 2026-12-20 and updated `spec/post-quantum-cryptography/project.md` (`registry.npmjs.org` upgraded to TLS 1.3 `X25519MLKEM768`; SSH to `codefloe.com` upgraded to `mlkem768x25519-sha256`; OpenSSL 4.1.1, OpenSSH 10.6p2, Node 26.15.1).
- **Docs, AGENTS, AI guidance & SEO:** trimmed `AGENTS/lily.md` to 36,881 bytes (< 40 KB) and added `< 40 KB` size checks plus `SKILL.md` count checks to `bin/check-counts`; updated `spec/index.md`, `spec/licenses/index.md` (`CECILL-B`), `spec/agent-skills/index.md`, `spec/dependabot/index.md`, `index.md`, `CONTRIBUTING.md`, `NEWS.md`, `llms.txt`, `llms.json`, `lilydesignsystem.github.io/static/llms.{txt,json}`, `lily-design-system-skill/SKILL.md`, and `lily-design-system-maintainer-skill/SKILL.md`; updated Schema.org JSON-LD in `lilydesignsystem.github.io/src/lib/structured-data.ts` to list all 8 SPDX licenses, Swift/Kotlin languages, and a `WebSite` `SearchAction`.

## Unreleased (2026-11-26)

- Tools: faster local testing and remote CI deferral ([docs/tests/improvements/index.md](docs/tests/improvements/index.md), [spec/tests/optimizations/index.md](spec/tests/optimizations/index.md)). `bin/test` adds `--smoke`, `--changed`, and `--no-cache`, replaces slow shell loops and unpruned `.claude` worktree walks with Node structural checks, and runs gate scripts in bounded parallel waves cached in `.ci/test-cache/` (`CI` always runs uncached); `bin/check-theme-entries.test` parallelizes its refusal cases, `lily-design-system-alpine-headless/generate-components.mjs` caches Prettier config lookup by extension, and `bin/sync-site-component-docs` diffs in Python. `bin/ci` adds `--smoke`, `--changed [--base R] [--with-e2e]`, and `--remote [--watch] [--dispatch]` (backed by `workflow_dispatch` in `.github/workflows/ci.yml`), caps local workers across Playwright (`e2eWorkers()` in `shared/e2e-port.ts`), Vitest (`maxWorkers: "25%"`, `LILY_BROWSER_SMOKE=1`), WebdriverIO, and `bin/coverage-report --only`, and updates `--verify-receipt` to reject empty `steps: []` receipts while accepting clean `HEAD` commits passed on GitHub Actions (`bin/check-ci-green`). `bin/commit-if-green` defers the 3-suite `coverage-floor` run to CI unless `--coverage` is passed and runs targeted `vitest related` smoke on committed `shared/` or Svelte headless changes; `Makefile` adds `test-smoke`, `test-changed`, and `test-remote`.
- **Added:** TagInputDiv `parse` and `inputAttributes` in Vue, Solid, Angular, Web Components and Blazor, as Svelte and React have them (tasks.md P85-T9).
- **Added:** Tooltip `trigger`, Splitter `unitSize` and ClipboardCopyButton `copy`, `fallback` and `duration` in React, Vue, Solid, Angular, Web Components and Blazor, as Svelte has them. A tooltip showing when its trigger element is taken away now hides, in Svelte too (tasks.md P85-T9, P85-T10).
- **Fixed:** in Svelte and React, a text area that grows with its text keeps its `rows` and its width; before, an empty five-row field was one line tall. Blazor, HTML, Nunjucks and Alpine.js now have the option too, and the dropdown menu's first-focus choice (tasks.md P85-T17, P87-T16).
- **Added:** in Vue, Solid, Angular and Web Components, as in Svelte and React, a dropdown menu can have its own name, choose its first focus and take attributes for its button and popup (tasks.md P85-T8, P87-T16).
- **Added:** in Vue, Solid, Angular and Web Components, as in Svelte and React, a text area can grow and shrink with its text (tasks.md P87-T16).
- **Added:** in HTML, Nunjucks and Alpine.js too, a dialog or drawer can close on a backdrop click (off by default), a dialog can name the element focused on closing, and an alert dialog can refuse to close on Escape (tasks.md P85-T16).
- **Added:** in Blazor too, a dialog can be told where focus goes on opening and on closing, a dialog or drawer can close on a backdrop click (off by default), and an alert dialog can have a real heading as its title and refuse to close on Escape (tasks.md P85-T16).
- **Added:** in Vue, Solid, Angular and Web Components, as in Svelte and React, a dialog can be told where focus goes on opening and on closing, and a dialog or drawer can close on a backdrop click (off by default). An alert dialog can have a real heading as its title, and can refuse to close on Escape (tasks.md P85-T16).
- **Added:** in HTML, Nunjucks, Alpine.js and Blazor, as in Svelte, the character counter can count what a person sees as one character, stay quiet below a threshold and use your own words (tasks.md P85-T31).
- **Fixed:** the Nunjucks packages' scripts could not be imported by name in Node; their `exports` used a form Node removed in version 17.
- **Fixed (accessibility):** in Angular, `aria-label`, `aria-describedby` and `aria-invalid` written on a component's tag reach the element inside, instead of staying on the host, where they did nothing (tasks.md P85-T37).
- **Changed (accessibility):** in Nunjucks, as in Svelte, visible text can name every input and group, through `labelledBy` and `inputId`. `dateTimeNowInput` no longer writes `aria-label` twice. In HTML, Nunjucks and Alpine.js, `editable` named by visible text no longer gets a name ending in a comma (tasks.md P85-T24).
- **Changed (accessibility):** in Web Components, as in Svelte, visible text can name every input and group: an empty `label` names nothing, and `input-id` and `labelled-by` name the control inside a composite (tasks.md P85-T24).
- **Changed (accessibility):** in Blazor, as in Svelte, visible text can name every input and group: `Label` is optional on 66 components, with `InputId` and `LabelledBy` for the control inside (tasks.md P85-T24).
- **Changed (accessibility):** in React, Vue, Solid and Angular, as in Svelte, a visible label can name the twenty inputs made of several parts, such as `Combobox`, `Editable`, `WheelPicker` and `DateRange`. In all five, suggestion lists and the fields inside `TagInputDiv` and `PinInputDiv` take that name too (tasks.md P85-T24).
- **Fixed (accessibility):** in Angular, `aria-labelledby` names the element inside in the remaining 70 components; before, it named nothing. In Svelte, `Editable` without a `label` no longer says "undefined" in its button's name (tasks.md P85-T37, P85-T24).
- **Changed (accessibility):** in React, Vue, Solid and Angular, as in Svelte, a `<legend>` can name any of the nine fieldset groups, and `label` is optional. In Angular, `aria-labelledby` on an input or a group now names the field inside; before, it named nothing (tasks.md P85-T24, P85-T37).
- **Changed (accessibility):** in React, Vue, Solid and Angular, as in Svelte, a visible `<label>` can name any of the 37 input components: `label` is optional, and an empty one no longer hides the visible text from a screen reader. Angular's `Select`, `MultiSelect`, `TextAreaInput` and `ThemeSelect` put `id` on the field, so a `<label for>` reaches it (tasks.md P85-T24).
- **Added:** React, Vue, Solid, Angular and Web Components export `measureText` and `textLength`, one character count for a field's validator and its `CharacterCounter`, which takes `threshold` and `format` there as in Svelte (tasks.md P85-T31).
- **Fixed (themes):** in all 74 themes, the label of a folded `rail-nav` link stays level with its link. When focus jumped to a link out of sight, or at the edge of the screen, the label was drawn beside the link above it (tasks.md P85-T36).
- **Fixed:** in every web library, Enter or Space on a disabled menu item (`aria-disabled="true"`) ran its action, in `DropdownMenu` (Svelte and React were already fixed), `ContextMenu`, `Menu`, `MenuBar` and trees. `DropdownMenu` and `ContextMenu` now share one key handler, `popupMenuKeydown` in `shared/menu-keys.ts`: disabled, hidden and inert items are skipped, Tab closes the menu and goes on from what opened it, and a letter finds an item (tasks.md P87-T16).
- **Fixed:** React: Enter on a disabled `DropdownMenu` item no longer runs its action. **Added**, as Svelte has: `closeOnBackdrop`, `AlertDialog` `headingLevel`, `TagInputDiv` `parse` (P85-T9, T16, T17).
- **Fixed:** React: thirteen components, `CheckboxInput`, `SwitchButton` and `DropdownMenu` among them, show a changed prop at once, not one render late (P96-T60).
- **Added:** docs: [what a theme changes on your own plain elements](docs/patterns/css-layers/index.md), the same short list in all 74 themes, kept by a browser test (P85-T11).
- **Added:** example: the `RecordTable` composition takes row actions and details; an open row stays open, and focus stays on the same button, as the table becomes cards (P85-T12).
- **Added:** recipes: a [toast that goes by itself only when nobody is reading it](recipes/toast/dismissible-with-a-timer.html) and a [folded rail that scrolls](recipes/rail-nav/scrolling-sidebar.html); and how to use the Svelte record editor in a dialog of your own (P85-T12).
- **Added:** docs: [a Lily theme's colours in your own variables](docs/patterns/palette/index.md), for an app that switches light and dark with its own class (P85-T18).
- **Fixed:** in Svelte, closing a confirmation and the form beneath it at once gives focus back to the button that opened the form (P85-T18). **Added:** recipes for a long form in a dialog with a confirmation, for settling conflicts one by one, and for stopping the page behind a modal from scrolling.
- **Fixed:** the same focus fix in Vue, Angular, Web Components and Blazor (P85-T34). React and Solid never had the fault, and have the test.
- **Accessibility:** the React, Vue, HTML, Alpine and Nunjucks booking examples say which steps are completed, not by colour alone (P96-T70).
- **Docs:** a tested recipe for a dialog that leaves with motion and stays modal until the motion ends, so a double click cannot reach the page behind (P85-T21).
- **Accessibility:** `Field` in React, Vue, Solid, Angular, Blazor and Web Components follows Svelte: the error is no longer an alert that interrupts the screen reader, and `required` adds no asterisk but your own `requiredText` (P86-T3, P86-T10). In Blazor, the read-only `DescribedBy` is now `DescribedByIds`, and `DescribedBy` is a parameter for more ids.
- **Clinical safety:** `TimeoutDialog` in React, Vue, Solid and Blazor tells the app when Escape closes a session warning, so the next one opens; before, it never showed again. In Svelte, a warning shown again at once is no longer shut by the last one's late `close` event. `dismissible` is in all six (P86-T3).
- React: `Drawer`, `Sheet`, `SlideOutDrawer` and `LightboxDialog` apply a changed `open` in the same render, as `Dialog` does (P96-T60). Themes: the NHS Wales patients and practitioners exceptional button is DHCW's current `#f5bb6b` (P96-T29).
- Label packs: words for `DateField`, `Combobox`, `FileUpload`, the password toggle and pagination in 64 languages (63 unreviewed drafts), with five helpers to spread onto the components (P86-T11).
- **Security (development only):** Vite 8.3.8 in the 58 packages and the Solid recipe that still resolved 8.3.5, for GHSA-p4f5-76q4-ffq7 (code execution through a development server exposed to the network with `--host`). No published package contains Vite.
- **Added:** plural forms in the label packs (tasks.md P87-T13): "Copied 1 row", not "1 rows", and Welsh mutations (drafts). Each pack carries its language's plural rules (`pluralCategories`, held to CLDR by `bin/check-label-packs`), so Blazor, the Nunjucks macros, Kotlin and Swift (`plural(count, …)`) choose the right form too. **Fixed:** for Scots and Wu Chinese, `labelsFor` chose the form by the machine's own language. Update the packs and the Blazor or Nunjucks helpers together.
- Tests: the React, Vue, Solid, Angular and Web Components record editors now run Svelte's browser tests, in Chromium, Firefox and WebKit (`pnpm run test:e2e:ports` in the Svelte record editor; tasks.md P86-T12). **Fixed**, both found by them: Solid wiped half a number when its error was shown, and in Safari React did not read a date's function attributes (a `max` of today) again on focus.
- **Fixed (clinical safety), Blazor:** in a static server render, `InternationalPatientSummarySection` said none were known above a record list that held an entry, because the list told it only in `OnAfterRender`, which a static render never runs. The list tells it while rendering now. Added `EntryCount` to the seven record lists and the section, for entries written as plain `<li>` elements, which a list cannot see (HC-C17, tasks.md P86-T8).
- Tests: the clinical state transitions table (HC-T1 to HC-T10) now runs in Angular too, `lily-design-system-angular-headless/components/clinical-transitions.spec.ts`, each step applied with `setInput` (a record list through a host whose signal holds the step and its entries); the four planted defects fail it as in the other five runtimes (tasks.md P50-T6).
- Docs: three adoption patterns from the Roadmaps trackers (P96-T27). [Incremental adoption with CSS layers](docs/patterns/css-layers/index.md): where `lily-theme-default`, `lily-theme-selected` and `lily` sit, importing a theme into one layer of the application's (needed while P90-T1 leaves about 170 rules per theme unlayered), mapping selected DTCG JSON tokens to local variables, and keeping an application's dark palette, navy header and button colours while switches and checkboxes take Lily's primary. [Self-hosted fonts](docs/patterns/self-hosted-fonts/index.md): Roboto from the application's origin with `font-display: swap`, both Latin subsets for Welsh, and no preload in shared components. [Speech separators](docs/patterns/speech-separators/index.md): a no-break space between visible text and visually hidden text, since Chromium drops a plain one, inside or before the hidden span, from the text Orca reads. New recipe `screen-reader-span/speech-separators` and SvelteKit example `/speech-separators` (English and Welsh, an English-only title inside a Welsh heading), whose e2e test reads Chromium's exposed text and fails with plain spaces.
- Ported (P96-T35, P96-T31): `DropdownMenu` focuses its trigger when Escape or a chosen item closes it with focus inside, and leaves focus an item's action moved elsewhere (React, Vue, Solid, Angular, Web Components, Blazor, HTML, Alpine, Nunjucks; WebKit left focus on the closed menu). `Button` `disabledFocusable` (React, Vue, Solid, Angular, Web Components `disabled-focusable`, Blazor `DisabledFocusable`, Nunjucks with `widget-init.js`). Without `showModal()`, a modal makes the page behind it inert and `aria-hidden` until the last such modal closes, in any order, and modals beneath the top one are inert (React, Vue, Solid, Angular, Web Components, Blazor, Alpine; one set of globals shared with Svelte). Open: HTML's drawer, sheet and slide-out-drawer fallback, and `disabledFocusable` in HTML and Alpine (markup-only buttons).
- Examples: `/multilingual-preview` in the SvelteKit app, a page in one language that previews a message in another, or in both (the Roadmaps tracker's invitation sharing panel; P93-T7). Each language's catalogue is its own module, loaded on demand; the preview loads its own language explicitly, never a global locale, so it works with a cold cache, and carries its own `lang`. Its e2e checks both directions in a fresh browser. The Welsh is an unreviewed draft.
- Fixed (themes): the skip link sat at the left in right-to-left pages too; it is placed at the inline start, the right in right-to-left (all 67 themes). New recipe `skip-link/to-main-content`, a skip link that works with no script; a browser test in every theme checks it is off screen until focused, fully shown when focused, moves focus to `<main>` on Enter, and is outlined under forced colours (P93-T7).
- Themes: a search input marked `data-lily-own-clear` hides the browser's own clear icon, so a consumer's clear button, in the page's language, is the only one (all 67 themes; P93-T6). New SvelteKit example `/search-clear`: a SearchInput in a dialog with one clear button shown while there is text, focus back in the field after clearing, ticks kept while a search hides them, English and Welsh (an unreviewed draft), and a disabled field.
- Fixed (Svelte): closing a modal returns focus to the button that opened it even when the click did not focus the button, as in Safari (P87-T14). The opener is found from the click being dispatched, with no listener kept. Also in this release: a modal beneath another modal is `inert` in every engine, WebKit included (P85-T22); `TimeoutDialog` and `RecordEditorDialog` join the shared modal stack; initial focus skips content hidden by CSS; and `isTopModal(dialog)` is exported.
- Fixed: with several themes loaded, the one `data-theme` names now wins whatever order the stylesheets load in (P85-T1). Each theme's tokens matched plain `:root`, so the last theme loaded won for every `data-theme`, against what the theme-picker documents. The tokens are now in two cascade layers, `lily-theme-default` and `lily-theme-selected`, in all 67 themes; unlayered consumer CSS still wins, and a single-stylesheet switch keeps the old theme until the new one loads. The theme-picker troubleshooting pages, which recommended the old block, are corrected.
- New helper: `@lilydesignsystem/web-components-record-editor` (P84-T2), the Web Components port of `svelte-record-editor`: `<lily-record-editor>` and `<lily-record-editor-dialog>` in light DOM, with `recordconfirm`, `recordinvalid`, `recordcancel` and `requestclose` events and the same `shared/` draft.
- New helper: `@lilydesignsystem/angular-record-editor` (P84-T2), the Angular port of `svelte-record-editor`: `lily-record-editor` and `lily-record-editor-dialog`, with outputs, templates and the same `shared/` draft.
- New helper: `@lilydesignsystem/solid-record-editor` (P84-T2), the Solid 2 port of `svelte-record-editor`, with the React port's prop names and the same `shared/` draft.
- New helper: `@lilydesignsystem/vue-record-editor` (P84-T2), the Vue 3 port of `svelte-record-editor`: events, `v-model:open` and scoped slots, the same `shared/` draft.
- New helper: `@lilydesignsystem/react-record-editor` (P84-T2), the React port of `svelte-record-editor`. `record-draft.ts` and its test moved to `shared/`, so both packages carry the same draft (`bin/sync-shared-modules`).
- Breaking rename (P84-T4): `editable-form` is now `inline-edit-form` in all ten catalogs, with no alias (rename the old name in your code) and redirects from the old site pages. Escape that a nested widget already handled no longer cancels the form.
- New helper: `@lilydesignsystem/svelte-record-editor` (P84-T1), the form and surface the Roadmaps staff editor specification proposes for Lily: `createRecordDraft`, a framework-free draft whose Done returns only what changed; `RecordEditor`, the form; `RecordEditorDialog`, a modal or side-panel dialog that requests closing and returns focus. Never reads or writes a data source. Svelte only for now.
- Site: the /components/ search finds the helper packages too (P83-T2), so "editor" lists the Markdown and Org editors; new /org-editor/ page.
- Components: `live` and `atomic` on every component with a live region (`alert`, `banner`, `beach-ball`, `file-upload`, `loading`, `medical-banner`, `newsletter-signup`, `notification`, `progress-spinner`, `scroller`, `sonner`, `streaming-text`, `super-banner`, `timer-button`, `toast` and `validation-list`), in every catalog that renders one: `live` sets `aria-live` and `atomic` sets `aria-atomic`, with unchanged defaults. `banner` takes `label`, so its region is a named landmark. `collection-list-item` takes `wholeItemLink` (`whole-item-link` in Web Components, `WholeItemLink` in Blazor) for the whole-item link (P83-T1).
- Themes: a whole-item link pattern. A link marked `data-lily-item-link` in a list item makes the whole `<li>` its target, with other links in the item keeping theirs and the focus ring drawn round the item: DHCW's session row as a pattern, beside the whole-card link. A shared "Whole-item link" section in all 67 themes, `recipes/collection-list/whole-item-link.html`, and an example page with e2e in the HTML examples app (P83-T1).
- Tests: one table of clinical state transitions, `shared/clinical-transitions.ts` (HC-T1 to HC-T10: a result masked, withdrawn, corrected or replaced, words gone blank, a list told none known beside an entry, an override reason after a new card), run through each framework's own update in Svelte, React, Vue, Solid and Web Components, and published per runtime and package version in `spec/healthcare-ui/transitions.md` by `bin/generate-clinical-transitions` (tasks.md P50-T6).
- Tests: the Web Components healthcare components are rendered with a synthetic value planted in every attribute they read, through a record switch, masking and an error, and checked against `phi-attributes.tsv` and `PHI.md` (tasks.md P50-T9).
- Docs: help for adopters. The FAQ has nine troubleshooting answers and a search box; two new pages, `/best-practices/` and `/accessibility-recipes/` (eleven recipes, each with markup, a check and its WCAG criterion), are rendered from `docs/best-practices/` and `docs/accessibility-recipes/` (tasks.md P50-T16).
- Docs: a gallery, `/gallery/` on the docs site, with a thumbnail of each of the HTML example app's 35 composed pages and the components it uses, linked from the site map. `bin/generate-gallery` writes the thumbnails; its `--check`, in `bin/test`, fails when they drift from the app's page list (tasks.md P50-T14).
- License: `CECILL-B` (the CeCILL-B Free Software License Agreement) is an eighth option in the license choice, in `LICENSE.md`, every package manifest, `CITATION.cff` and the docs, with its text in `LICENSES/cecill-b/`. The NuGet and Kotlin Maven metadata keep their OSI-approved subset.
- `page-feedback`: "Is this page useful?" with yes and no buttons; an answer shows and focuses its response, a thank-you or a follow-up, and is reported to the consumer, which records it (P71-T5).
- `sortable-list` and `sortable-list-item`: an ordered list reordered with named move-up and move-down buttons, no dragging; the ends are `aria-disabled` and focus stays on the pressed button (P71-T4).
- `lightbox-dialog`: a modal dialog that shows one picture at full size, with the close button first and optional previous and next buttons; the arrows mirror in right-to-left (P71-T3).
- `cookie-banner`: a labelled region asking for consent to non-essential cookies, with accept and reject as equal buttons and a confirmation that takes focus. Stores nothing and sets no cookie (P71-T2).
- Added: `quick-exit-link`, a link that leaves a sensitive page at once for a safe one, replacing the history entry so Back does not return; Shift pressed three times anywhere on the page does the same (GOV.UK "Exit this page"). In the ten web catalogs, with `shared/quick-exit.ts` and a "Quick exit" section in the 65 themes; 669 components (tasks.md P71-T1).
- Changed: the Svelte kanban board's layout and move rules are a tested pure module, `shared/kanban-board-layout.ts`, which the other catalogs can adopt (tasks.md P12-T11); no change in behaviour.
- Fixed: the overflow `navigation-menu` keeps keyboard focus when narrowing moves the focused link into the closed More list (it goes to the More button, not the page body), and re-measures when its items grow inside a list of the same width; `update()` always re-measures, and the observer's re-measure waits a frame so WebKit reports no ResizeObserver loop.
- Fixed: the data grid's multi-key sort lets the next key decide when both values are missing (`null` and `undefined`) or are equal dates held in different `Date` objects, instead of reordering them.
- Fixed: XLSX export writes dates from 1 January to 28 February 1900 one serial lower, so Excel shows 1900-01-01 as 1 January, not 2 January (TypeScript helpers and the Blazor data grid).
- Changed: `drawer`, `sheet` and `slide-out-drawer` open and hand back focus through the same helper as each library's dialogs (React, Solid, Vue, Angular, Web Components, Blazor), so one copy per catalog; where `showModal` is missing they now focus the first focusable element, else the panel, and an Angular dialog removed while open now returns focus too (tasks.md P50-T31).
- Tools: `bin/check-package-sizes` measures the Angular packages from `dist/`, the tarball that is published, not their source folder; `package-sizes.tsv` re-recorded for all 22 (tasks.md P50-T35).
- Tools: `bin/publish-helpers` and `bin/publish-headless` ask the registry first and skip a version it already has, so a package published without trusted publishing (npm answers ENEEDAUTH, not "cannot publish over") no longer aborts a release; it stopped the P48-T14b npm run before anything was published.
- Examples: the eight web example apps with header pickers name them from the English label pack (Themes, Locales, Text Sizes) through `pickerBarLabels` and `LocaleTranslations.PickerLabels`, instead of hand-written words; the static HTML pages are checked against the pack. The docs site's health-care, EMR and Svelte demo shells do the same (tasks.md P41-T9).
- Examples: the SvelteKit app's `/rail-navigation` is now `/rail-nav`, beside `/nest-nav`, and a new `/tree-nav` shows a handbook as a tree with one Tab stop (tasks.md P70-T1).
- Release (next): the text-size, locale, motion and time-zone pickers in the eight npm catalogs (32 packages, each a minor) and the four Blazor ones on NuGet, which store nothing on a first visit until the person chooses (tasks.md P48-T14b). The React, Solid, Vue, Angular, HTML and Web Components ones also take their headless library as a peer dependency (P50-T34). The picker-bars accept both the old and the new minors until the pickers are on npm, then follow in their own release; `bin/check-package-metadata` now reads a `||` range.
- Mobile: the chat components in Swift and Kotlin, `ChatList`, `ChatListItem`, `ChatMessage`, `StreamingText`, `ToolCall` with `ToolCallName`, `ToolCallStatus`, `ToolCallInput`, `ToolCallOutput` and `ToolCallError`, and `ChatComposer`, on the web contract: a streamed reply is announced once when it settles, a tool call's error is an alert, and the composer's one button sends or stops, disabled not hidden. Each is in the example catalogs, and a chat screen in both example apps runs the web `/chat-interface` page's scripted conversation (tasks.md P22-T29).
- Examples: `/chat-interface` in the Solid examples app, on `solid-headless` 0.7.0, whose `ChatComposer` Stop works when a reply starts after the first render (tasks.md P22-T29).
- Changed: `dial` follows right-to-left in every library: ArrowLeft and ArrowRight swap where its computed direction is `rtl`, as the Nunjucks dial and the other components already did; ArrowUp and ArrowDown do not (tasks.md P68-T2).
- Mobile: nest navigation in Swift, Kotlin and MAUI: `NestNav`, `NestList`, `NestListItem`, `NestButton` and `NestBackButton`, with the web contract (only the deepest open level shown, focus moving only after a press); unreleased (tasks.md P66-T4).
- Examples: `/rail-nav` and `/tree-nav` in the React, Vue, Angular, HTML, Nunjucks, Alpine and Blazor apps, with the same browser tests as SvelteKit; the Solid app moves to solid-headless 0.7.0 and gains `/rail-nav`, `/nest-nav` and `/tree-nav` (tasks.md P70-T2).
- Renamed: drill navigation is now nest navigation: `nest-nav`, `nest-list`, `nest-list-item`, `nest-button` and `nest-back-button`, with the `/nest-nav` example pages, `--lily-nest-*` theme variables and `data-nest-hidden` (tasks.md P66-T9). The entries below keep the old names.
- Fixed: `timeout-dialog` now says it is modal (`aria-modal`) in every catalog, as do the Nunjucks dialogs with `modal`; in Angular an app can now tell that Escape closed the warning (`openChange`). The shared dialog contract runs on them (tasks.md P50-T31).
- Example: `/rail-navigation` in the SvelteKit examples shows one destination list as a sidebar, a folded rail and a mobile drawer, with a search button that expands the rail into its field (tasks.md P67-T5).
- Tools: `bin/new-component` now writes the Svelte, React, Vue and Angular barrels too, and `bin/check-barrels` (in `bin/test`) fails when a library does not export one of its components (tasks.md P67-T6).
- New: `rail-nav` and `rail-link`, a navigation rail that folds to icons, in every web catalog; all 65 themes style it. Declare each destination once: label, accessible name, revealed label and focus are the components' (tasks.md P67-T2 to T4, T6).
- `tooltip`: give it its trigger's id (`triggerId`) and it shows on hover and keyboard focus, stays under the pointer and closes on Escape without closing a surrounding drawer, in every web catalog (tasks.md P67-T1).
- Tools: a push from a git worktree no longer lets a test write to the repository's git config (tasks.md P66-T8).
- Tools: `bin/new-component` now scaffolds the Solid, Web Components and Alpine components too (tasks.md P66-T6).
- Assurance: the worked hazard log now covers the four safety faults fixed in the 2026-11-27 release, with affected and fixed versions; the conformance report and Core say their browsers are configured, not run (tasks.md P55-T7, P50-T7).
- Tools: `bin/check-documented-props` stops a component contract documenting a prop the component lacks; 39 existing gaps are listed for a decision (tasks.md P65-T30).
- Component contracts: 51 components now state under Props whether wrapping, closing and delays are fixed or set by a prop, and `bin/generate-api-docs` requires it (tasks.md P22-T25).
- Swift, Kotlin and MAUI themes: `lightHighContrast` and `darkHighContrast`, every colour pair and the link at 7:1 or better (tasks.md P43-T5).
- Swift and Kotlin: time zone offsets, daylight time and offset text (`offsetMinutes`, `isDaylightTime`, `formatOffset`), proved equal to the TypeScript by shared vectors (tasks.md P43-T3).
- Tools: `bin/new-component` takes a required `--purpose` and runs to the end again, and `--revert` restores everything the run changed (tasks.md P66-T6).
- Vue: the password show/hide button displayed code instead of its label (tasks.md P65-T29).
- Vue docs: the 361 Svelte usage blocks are now Vue, and `bin/check-vue-docs` type-checks every block against its component; the prose describes Vue too (tasks.md P65-T28).
- Examples: the Vue app no longer shows Svelte code as a component's usage (182 pages show the demo markup instead); the Vue `Button` doc no longer lists an `onclick` prop it does not have (tasks.md P65-T27; the Vue docs themselves are P65-T28).
- Examples: the React, Vue, Angular, HTML, Nunjucks, Alpine and Blazor apps have a `/drill-nav` page, a drawer with levels, as the SvelteKit app does (tasks.md P66-T3).
- Themes: all 65 style drill navigation: rows, arrows, link colour, and a level that slides in (mirrored for right-to-left, immediate with reduced motion) (tasks.md P66-T3).
- Fixed: the drill navigation demonstration pages were stale (a placeholder usage example); `bin/test` now checks the generated example and docs-site pages (tasks.md P66-T7).
- **Fixed (example apps):** content passed to a component that renders none was dropped: the Vue file upload page listed no file, the Vue task page showed no priority, and two character counts lost their text. New `bin/check-dropped-children` (tasks.md P65-T25).
- **Fixed:** years below 100 were read as 19xx by the date pickers' and Gantt charts' day arithmetic (tasks.md P65-T22).
- **Fixed:** `currency-input`'s `min` and `max` constrained nothing. An amount beyond one now sets `data-amount-out-of-range`, and with the new `minError` / `maxError` the form does not submit; the value is kept, never clamped (tasks.md P65-T18).
- New: drill navigation, `drill-nav`, `drill-list`, `drill-list-item`, `drill-button` and `drill-back-button`: one level of a hierarchy shown at a time, with a way back and focus following the level (experimental; tasks.md Phase 66).
- **Fixed (spreadsheet export in the data grid, kanban, Gantt and calendar packages, P65-T17):** a quotation mark in a sheet
  name made the `.xlsx` workbook malformed.

- **Fixed (filter, all nine packages, P65-T16):** SQL, MongoDB and OData output now keeps the same rows with missing values as
  the local predicate, for negative conditions and negated groups. The generated text changes.

- **Fixed (filter, eight TypeScript packages and the HTML example app, P65-T15):** a "not contains" rule was lost from the copied
  MongoDB query (`{ "$not": {} }`). It is now written as `$regex` and `$options` inside `$not`, as the Blazor package already did.

- **Fixed (data grid, all nine packages, P65-T14):** a `time-zone` value near a clock change was ordered, and exported as UTC,
  an hour out. The offset is now the one in force at that instant, and a time the clocks showed twice is the first of the two.

- **Fixed (session timeout examples, eight web apps, Swift and Kotlin, P65-T11):** an answer to "Stay signed in" that arrived
  after the session's deadline, but before the next one-second tick, extended the expired session. The answer now compares
  the time with the deadline and ends the session.

- **Fixed (patient summary examples in HTML, Nunjucks and Alpine, P65-T10):** the contents list kept saying "unavailable" after
  the results loaded. In HTML and Nunjucks a second press of "Try again" also started a second request, whose answer threw an
  error. One request now runs at a time, and the contents list says what the section says.

- **Fixed (`gantt-chart` helpers, P65-T9):** `criticalPath()` in the TypeScript catalogs read an impossible date as another day
  (30 February finished on 2 March) and a year below 100 as 19xx. Such a date is now unscheduled, with no date put in its
  place, and early years are kept. Blazor already did this and has a test now.

- **Fixed (`gantt-chart` helpers, all ten, P65-T8):** a task that depends on itself was not reported as a cycle: the dependency
  was dropped and the task scheduled as critical. It is now in `cycle`, with whatever follows it.

- **Fixed (`quantity-input-div` in eight catalogs, P65-T7):** a disabled quantity with a single unit still submitted
  `{name}-unit`, so a form sent a unit with no number. The hidden field is now disabled with the rest.

- **Fixed (`currency-input` in React, Vue, Solid and Blazor, P65-T5):** after an edit, a parent that set the value back to what it
  was before (an undo or a reset) was ignored, and the field kept the typed amount. Svelte was already right; it has a test now.

- **Fixed (booking examples, eight web apps, P65-T12):** the booking page took "today" from the date in UTC (Blazor: the server's
  date), so around midnight it could refuse today or accept yesterday. It now uses the date where the person is. The Angular
  example's date field also has that minimum now. The booking tests derive their date from the clock instead of naming 15 January
  2027 (P65-T13).

- **Fixed (patient summary examples, ten apps, P65-T2):** every allergy was shown as severe, high risk, confirmed and updated 3
  November 2026, and every medicine as an oral tablet, whatever the record held. Each fact is now on the demo record, and one that
  is missing is not shown. The records differ on purpose: one allergy is unconfirmed, one has no severity or date, one medicine has
  no route.

- **Fixed (`currency-input` in seven catalogs, P65-T1 and T6):** with a `locale`, a separator in the wrong place was removed, so
  "12,50" in `en-GB` was read as 1250. Grouping is now read only where the locale puts it; the locale's own digits and direction
  marks are read; and a prefilled value is written the way the locale writes it (behaviour change), except in Angular, whose
  `value` is the text.

- **Fixed (Gantt chart helpers, P65-T3):** `criticalPath()` (and Blazor's `CriticalPath`) with working-day lag and no working
  weekday in the week looped for ever. It now refuses the calendar (`RangeError`; `ArgumentException` in Blazor). Dated closures
  are unchanged: they end, and the walk goes past them.

- **Fixed (`bin/commit-if-green`, P65-T4 and T20):** it committed everything staged, not only the paths named. It now commits those
  paths alone and leaves other staged changes staged. Its test no longer needs the developer's signing key.

- **Fixed (all 65 themes and seven example apps):** a header picker's list on a phone. A long list (52 languages on a 390 px
  phone, reported from electronic-patient-record.github.io) covered its own button and ran past the bottom of the screen. With
  anchor positioning, a list now opens on the side with more room (`position-try-order: most-block-size`) and is never taller
  than the room there (`max-height: min(60vh, calc(100% - 2 * var(--lily-space-xs)))`, border-box). The example apps' fallback
  rules for these lists, plain class rules that beat every theme's, are now in the `lily.app-fallback` sublayer, so a theme's
  rules always win. `e2e/picker-placement.spec.ts` in the SvelteKit app checks the theme and language lists at four heights.

- **Added (Swift, P44-T4):** `LilyIdentifiers`, the national identifier inputs and views as their own product, starting with
  England's NHS number: `EnglandNationalHealthServiceNumberInput` (number pad; autocorrection, capitalisation and autofill off;
  privacy sensitive) and `EnglandNationalHealthServiceNumberView` (spoken a character at a time). Neither validates; the app calls
  `validateNhsNumber` from `LilyCore`, ported the same day with the shared `national-identifiers` vectors.

- **Added (Swift and Kotlin, P43-T6):** the 64 label packs ship inside `LilyCore` and `lily-core`, kept by `bin/sync-shared-modules`,
  with a loader in each: `LabelPack.load("cy-001")` gives the pack or nothing, and `string("data-grid", "sortAscending")` gives the
  word or nothing. A pack is never filled from another language, and a malformed locale name throws.

- **Behaviour change (helpers in all nine catalogs, P48-T14b):** the text-size, locale, motion and time-zone pickers no longer write their starting
  value to `localStorage` on a first visit: with `storageKey`, nothing is stored until the person chooses, as the theme picker
  already does (decided by the maintainer 2026-11-29). A stored choice is still restored. Every catalog the same day, Blazor last.

- **Fixed (Blazor headless):** `Meter` and `Progress` take `Max` (and `Meter` `Min`), defaulting to 100 as in Svelte; without it the
  browser's default maximum is 1, so a Blazor meter of 50 read as full. `RangeInput` takes `Min`, `Max` and `Step`,
  `PasswordInput` `Autocomplete` (`current-password` by default) and `ImageFileInput` `Accept` (`image/*`), as Svelte.
  `SubmitInput` and `ResetInput` take `Value`, their visible text, with no default, so the browser shows its own word rather
  than Lily's English. Numbers are written in the invariant culture. Ten of the Blazor prop gaps closed (P49-T15).
- **Added (Blazor headless):** `EmailLink` `Email`, `TelLink` `Phone` and `DigitalObjectIdentifierLink` `Doi` build the link and its text,
  as Svelte (`Href` is kept and wins, so existing callers are unchanged); `DownloadButton` `Download`; `AiLabel` `Text`; `Emoji`
  `EmojiText`; `Blockquote` `CitationText`; `ClampText` `Lines` (`data-lines` and `--clamp-text-lines`). Eight more gaps.
- **Fixed (themes):** `clamp-text`'s `lines` prop now works with the reference themes. Every catalog writes it as `--clamp-text-lines`, but
  all 65 themes clamped on `--lily-clamp-lines` alone (default 3), so `lines` did nothing; they now read `--clamp-text-lines` first.
  `bin/check-theme` rule 20 keeps it so.
- **Fixed (Blazor headless):** `FlexStack` writes the flex layout Svelte writes (it set no `display: flex` at all), with `Gap`, `Align` and
  `Justify`; `Masonry` its columns and `Gap`; `ContainerWithFixedWidth` `MaxWidth` (1200px). `Statistic` takes `Title`, `Value`, `Prefix`
  and `Suffix`, named `"{Title}: {Value}"` without a `Label`, as Svelte; `ChildContent` still works. Nine more gaps.
- **Fixed (Blazor headless):** the grid cells take Svelte's roving tabindex: `DataTableTD`, `GanttTableTD` and `KanbanTableTD` `Active`,
  `CalendarTableTD` `Selected` (with `aria-selected`) and `Today` (`aria-current="date"`); before, no cell was focusable from its own
  props. `Resizable` is focusable (`tabindex="0"`) with `Direction`; `AspectRatioContainer` takes `Ratio`; `Byline` `Published` and
  `Updated`; `SectionHeading` `Heading`, `Level`, `Eyebrow` and `Subtitle`; `TimelineListItem` `Datetime` and `Heading`; `InputGroup`
  `Prefix` and `Suffix`. The Blazor data grid's table mode removes the cell tabindex explicitly. Seventeen more gaps.
- **Added (Blazor headless):** `Card` takes `Heading`, `HeadingLevel`, `Href` and `WholeCardLink` (the whole-card link pattern);
  `CareCard` and `SummaryBox` a `Heading` that also names them; `Headline` `Level`, `Subtitle` and `Byline`; `InfoState` `Title`,
  `Description`, `Illustration` and `Action`. Where Svelte wraps the children, Blazor does so only when the new parameter is set, so
  existing callers render as before. Thirteen more gaps.
- **Added (Blazor headless):** the parts of `FeatureCard` (`Heading`, image, `Description`), `ProductCard` (`Name`, `Price`, image),
  `CollectionListItem` (`Heading`, `Href`, `Meta`, `Description`, image), `Pictogram` (`Icon`, `Layout`, `Heading`, `Description`),
  `GraphicBlock` (`Title`, `Description`, `Notes`) and `GovernmentIdentifier` (`AgencyName`, `AgencyHref`, logo, `Description`), each
  rendered only when its main parameter is set, as before otherwise. Twenty-six more gaps.
- **Added (Blazor headless):** the value views (`IbanView`, the three measurement views, `NetPromoterScoreView`,
  `RedOrangeYellowGreenBlueView`, `ThemeView`) take `Value` and `PostalCodeView` `Text`, shown in text only with children winning;
  `Input` `Type`; `FeaturePhoto` `Src`, `Alt`, `Loading`, `Width`, `Height`, `Caption` and `Credit`; `IconListItem` `Icon`; `HeroHeadline`
  `Media`. Eighteen more gaps.
- **Fixed (Blazor headless):** `MentionsInput` raises `OnQuery` with the text after the trigger, which its docs promised and no
  callback delivered, so a Blazor app could not filter its suggestions; the shared keys (`shared/widget-keys.ts`) now pass `onQuery`
  to Blazor. `ThemeProvider` takes `Theme`, flattened to `--theme-*` custom properties, and `Base` (`data-theme`), as Svelte; it
  rendered neither. `ContentBlock` takes `Width` (`data-width`). The split view, action group and split button callbacks are
  recorded as Blazor's binding events.
- **Added (Blazor headless):** `Scroller` composes Svelte's background region and `ScrollerBase` foreground when given a
  `Background`, with `Offset`, `OnIndexChange` and `OnProgressChange`; `Combobox` waits `StatusDelay` (500 ms) before announcing
  the count, as Svelte, so a screen reader is not interrupted on every keystroke; `ImageCropper` takes a starting `Crop`;
  `CheckListItem` renders its checkbox when `Checked` is set. Six more props are recorded as ported under Blazor names.
- **Added (Blazor headless):** `TransferList` takes `Source`, `Target`, `Actions`, `SourceLabel` and `TargetLabel`;
  `RepeatableFieldset` raises `OnAdd` and `OnRemove` with the item's index. Every Svelte prop is now a Blazor parameter or has a
  recorded reason (P49-T15).

- **Changed (Alpine helpers):** the six Alpine helpers move to TypeScript 7. Its native compiler has no JavaScript API, so tsup's
  `--dts` cannot run: each `build.js` now bundles the JavaScript with tsup and the declarations with rollup-plugin-dts, which uses
  the TypeScript 6 API package `@typescript/typescript6`; `npm run check` type-checks with TypeScript 7. Each package's
  `dist/index.d.ts` is the same file it was.

- **Released:** the Swift package 0.2.0 (2026-11-27), with `DateField`, `QuantityInput`, `RepeatableFieldset` and `StepList` in
  LilyUI and `FormParts` in LilyCore, from a clean, green `bin/ci --full` receipt; SwiftPM resolves it from the export
  repository.

- **Added (mobile):** the rules of the date field, quantity input, repeatable fieldset and step list for Swift, Kotlin and
  .NET MAUI, stated once in `shared/form-parts.ts` and proved alike on every platform by `shared/vectors/form-parts.json`, with
  a calendar check the web date field leaves to the app (P62-T3, part). The SwiftUI views: `DateField`, `QuantityInput`,
  `RepeatableFieldset` and `StepList` in LilyUI. The Compose ones in lily-compose, where `LilyDecoration` gains a `field()` hook
  with a default, so existing decorations keep working. The .NET MAUI ones in LilyDesignSystem.Maui, `RepeatableFieldset<T>` generic
  over the app's items.

- **Added (docs):** `/tutorials/public-health-information-page/`: a public health service's medicine page for paracetamol in
  SvelteKit, with placeholder text and a fictional service, checked by `bin/check-tutorials` from a fresh scaffold (P62-T8).

- **Added (docs):** `/tutorials/patient-app/` and its Swift page: a national health service's patient app for iPhone and iPad,
  seven screens (start, home, messages, profile, appointments, requested medicines, test results) in Lily's NHS England patient
  theme under a fictional name, with no NHS marks, each screen shown on a phone and a tablet from a real build (P62-T7). And
  its Kotlin page, the same app in Jetpack Compose for Android phones and tablets, and its .NET MAUI page, the same app in C#.

- **Added (docs):** `/tutorials/pre-operative-assessment-by-patient/swift/`, the patient's pre-operative questionnaire as an
  iPhone app with SwiftUI and Lily: the web tutorial's rules, with Swift Testing tests, a draft saved on the phone, and a
  screenshot from the iPhone 17 simulator (P62-T4, part). It asks for the Swift package 0.2.0, tagged the same day. And
  `…/kotlin/`, the same app in Jetpack Compose, with the rules tested on the JVM and the first section driven in the emulator
  under the Accessibility Test Framework. And `…/maui/`, the same app in C# with .NET MAUI for iOS and Android, its rules tested on
  plain .NET.

- **Added (docs):** the book-an-appointment tutorials for phones, `/tutorials/book-appointment/` in Swift, Kotlin and .NET MAUI:
  one booking screen with a top bar, a heading, inset text, four labelled choices and a tab bar, each page the whole app with a
  screenshot from a real build in a simulator or emulator (P62-T6).

- **Added (docs):** the pre-operative assessment by patient tutorial, `/tutorials/pre-operative-assessment-by-patient/`: a short
  questionnaire a patient answers before an operation, with questions answered yes, no or not sure, a follow-up only after "Yes",
  medicines and allergies asked before their lists, a saved draft, and what the clinic looks at first. It never shows the patient
  a grade. It leads to Form Examples, and `bin/check-tutorials` builds and drives it (P62-T2). Two recipes, a conditional
  question and a restored draft, came from the same review (P62-T1).

- **Fixed (Web Components):** fifteen elements that built once now show a change to their attributes: `iban-view`, `statistic`,
  `badge`, `status-tag`, `status-light`, `meter`, `progress`, `alert`, `care-card`, `info-state`, `tag`, `error-message`,
  `screen-reader-span`, `warning-text`, `split-view`, `review-date`, `theme-view`, `postal-code-view`, `record-provenance-view`, the measurement views and the rating
  and status views (P50-T28, part). Their `value` and `text` properties still update the element at once.
  62 more that take only a label (the landmarks, lists, groups and charts) follow a change to it and to class, and 14 native
  inputs follow their label, `required`, `disabled`, class and default value; a value the person has typed is never overwritten. The date inputs follow `min` and `max`, six links their `href`, and
  seven radios their name, value and default checked state, never unticking what the person ticked. 54 that are their own root (the toolbars, groups, banners, mockups and
  layout parts) follow their label and class. `progress-bar` and `progress-circle` move their `aria-valuenow` with `value`;
  `notification`, `toast`, `error-summary`, `phase-banner`, `checkbox-input`, `select` (its value is the default option),
  `skip-link`, the `go-to-*` links, `medical-banner` and `banner` (a later `dismissible` adds the close button), `draft`,
  `headline` (a new `level` is a new heading), `menu-group`, `accordion-list`, `address-input`, `citation`, `file-tree`, `flair`
  (named, an image; unnamed, hidden), `kbd`, the five-colour radio group, the task-bar and tool-bar buttons, the images,
  `label`, `option`, `emoji`, `fieldset`, `email-link`, `tel-link`, `section-link`, and twelve more (the layout containers,
  `avatar-group`'s overflow count, the tab, action-bar and button inputs, the DOI link), and twelve more (the timeline's
  coverage line, a blockquote's citation, decorative icons and characters, `super-banner`'s close button), and twelve more
  (the remaining inputs and text area, a contents link's count, `call-to-action`, which becomes a link or a button as `href`
  comes and goes) follow their attributes too.
  `bin/check-web-components-live` (in `bin/test`) fails on an element that observes no attribute unless it is listed with a reason.

- **Fixed (healthcare):** `international-patient-summary-section` no longer prints "none known" above a record list that holds an
  entry, in every catalog; the list's own conflict words speak (HC-C17, P50-T29). `watchConflict` in `shared/record-list-state.ts`
  serves the TypeScript catalogs; Nunjucks looks in the rendered entries; Blazor's record lists report to their section through a
  cascaded value; the HTML snippet documents the rule.

- **Fixed:** `government-banner` opens and closes itself in every catalog (P54-T1). Angular, Blazor, HTML, Web Components and
  Alpine already did; Svelte (`expanded` is now bindable), React and Solid (uncontrolled unless `expanded` is given, with
  `defaultExpanded`; `onToggle` gets the new state), Vue (`v-model:expanded`) and Nunjucks (`government-banner.js`, `autoInit()`)
  now do. Before, their documented usage gave a button that did nothing. A test in each fails on the old code.
- **Fixed:** with no `day` snippet, the Svelte, React, Solid and Vue calendars draw each event as a button in its day, as the
  other five calendars do (P51-T7).

- **Added: .NET MAUI** (`lily-design-system-maui`, [spec/dotnet-maui](spec/dotnet-maui/index.md), tasks.md Phase 56). Native controls
  for Android, iOS, macOS and Windows on `Microsoft.Maui.Controls` only: `LilyAlert`, `LilyBadge`, `Tag`, `InsetText`, `WarningText`,
  `ErrorSummary`, `Field`, `SummaryList` / `SummaryListItem`, `LilyCard`, with `StyleClass` hooks named after the web's classes,
  spoken names through `SemanticProperties` and announcements through `ILilyAnnouncer`. `LilyDesignSystem.Maui.Core` holds the pure
  logic, copied from Blazor by the new `bin/sync-maui-core` (`--check` in `bin/test`) and checked against `shared/vectors/`. Both
  target plain net11.0, so they build and test without the MAUI workload. The full catalog reaches MAUI through Blazor Hybrid.
  Unreleased.

- **Fixed (SvelteKit example, safety):** a result on `/find-patient` opened another patient's summary: the two pages kept separate
  synthetic patients, and the summary ignored the link (two search patients even had the summary patients' NHS numbers). They now share
  one list (`src/lib/demo-patients.ts`); the link carries an opaque demo key, not an NHS number; the summary resolves it before any
  banner, shows no patient for an unknown key, and keeps the address in step when the patient is switched. Each result link names the
  NHS number, so the two Mary Joneses born the same day have different link names. A test follows every row through reload and Back
  (P53-T1, from the worldwide healthcare audit).
- **Fixed (docs):** `LICENSE.md` no longer says CC BY-SA 4.0 is non-commercial; `INSTALL.md` says Node 26, as every package's
  `engines` does; the Help page says the headless libraries are on npm (P53-T6 to T8).
- **Fixed (examples):** the seven web example apps' appointment confirmation no longer says a confirmation was sent; the example sends
  nothing, and now says so (P54-T3, from the government and civil-society audit).
- **Fixed (docs):** `currency-input` no longer promises formatting, symbols, separators or locale parsing it does not do, and says a
  decimal comma reads as no value (P54-T2). `government-banner`'s usage shows the `expanded` state and `ontoggle` handler without
  which its button does nothing (P54-T1).
- **Fixed (tutorial, safety):** the IPS tutorial's reader matched codes by position, so "no known food allergies" became "none known" for
  every allergy and a local coding first hid the section; it now matches a system and a code in any coding, and keeps a narrower
  negative as an entry. It also showed an allergy belonging to another person in the bundle under the patient's banner; an entry whose
  subject is not the document's patient is now counted and never shown. `bin/check-tutorials` proves each new test fails on the old
  code (P55-T2, T3).
- **Fixed (healthcare):** `medication-view` with an empty `nameSegments` showed the strength with no medicine name in Svelte, React,
  Solid and Vue; it falls back to `name` (P55-T6). The SvelteKit patient summary treats an old `?nhs=` address as unknown (P55-T1).
- **Fixed (types):** `LabelPack.direction` is `string`, so `labelsFor(helper, pack)` type-checks with a pack imported from JSON
  (P51-T6).

## Release: the headless libraries and themes 0.12.0 under `next`, Blazor headless 0.14.0, and the helper fixes (2026-12-10)

- **Headless, under `next`:** Svelte, React and Vue 0.16.0, Angular and Web Components 0.18.0, HTML 0.17.0, Nunjucks 0.14.0, Alpine
  0.7.0 and Solid 0.7.1; Blazor 0.14.0 on NuGet. Nest navigation and the other components listed under Unreleased above,
  `currency-input` reading grouping only where the locale puts it, `timeout-dialog` saying it is modal, and `sortable-list-item`
  keeping focus through a repeated key press (P77-T1). Each package's changelog has its own list.
- **Themes 0.12.0, under `next`:** a field's border reaches 3:1 in every theme (P76-T1), and styles for the new components.
- **Helpers, patch releases:** calendar, data grid, date-time picker, gantt chart and kanban board (dates in a year below 100, a
  quotation mark in a sheet name, a form reset), and the picker bar. **Minor:** the filter (its generated SQL, MongoDB and OData
  text changes for negative conditions, P65-T16) and the locale-translations packages (two new filter labels in 64 packs).
- Waiting from before: the locale, motion, text-size and time-zone pickers at the versions already in the tree.

## Release: themes 0.11.0, under `next` (2026-11-25)

- **Changed (layout):** from 48rem, a table data cell keeps whole words and numbers, so a price is not split across lines. Links and code
  in a cell still wrap anywhere, and so does every cell on a narrower screen, where the full rule made ordinary tables scroll the page
  sideways. A test checks it in all 65 themes.

## Release: the headless libraries under `next`, Blazor headless 0.12.0 and the Web Components identifiers 0.6.0 (2026-11-27)

Published 2026-11-27 under the npm dist-tag `next` (svelte, react and vue 0.14.0; html 0.15.0; nunjucks 0.13.0; angular and
web-components 0.16.0; alpine and solid 0.5.0; web-components-headless-identifiers 0.6.0); `latest` is unchanged until it is
promoted. Blazor headless 0.12.0 on NuGet. Built from 3f110f567, after a green `bin/ci --full` and GitHub CI. They also carry
the `medication-view` fix listed under Unreleased (P55-T6). The other identifier packages were unchanged, so not republished. From a second audit of 2026-11-25 (tasks.md Phase 50), fixed here.
"Since" is the first version with the fault, from the published packages: React 0.13.1 and Web Components 0.15.1 were run, the others
read; Blazor and Alpine were not checked.

- **Behaviour change:** a record list never says none are known beside an entry (HC-C17): the entry stays, and `conflictLabel`, your words
  for the conflict, replaces the status words as the item and the name; without it the status words go. `data-status` is then
  `conflict`. A refuted entry, or one entered in error, does not count. Swift and Kotlin hid the entry, and show it now. Server HTML
  shows the status as given until the script runs in Svelte, React, Solid, Vue and Angular. Since Svelte, React, Vue and Nunjucks 0.9.0,
  Angular and Web Components 0.10.0, Solid 0.1.0. Not yet: a patient summary section above such a list (P50-T29).
- **Fixed:** `decision-support-card` never submits the reason chosen for another alert (HC-C15); `cardId` names the alert. Since the same
  versions, Nunjucks apart.
- **Fixed:** a label with no letter or number is not words (HC-C14): a blank `statusLabel` showed a preliminary result with no warning.
  Since the same versions.
- **Fixed:** `formatPartialDate` keeps the Gregorian calendar, and names the era, for a year or a month that falls in two of the locale's
  (Persian, Hebrew, Islamic and others; HC-F9). Since Svelte, React and Vue 0.11.0, Angular 0.12.0, Solid 0.1.0.
- **Fixed:** Web Components: the sixteen clinical display elements follow their attributes after mounting (HC-C16), so a result masked
  later leaves nothing on screen. Since 0.10.0.

npm, under the `next` tag: Svelte, React and Vue 0.14.0, Angular and Web Components 0.16.0, HTML 0.15.0, Nunjucks 0.13.0, Alpine and Solid
0.5.0, `web-components-headless-identifiers` 0.6.0. NuGet: `LilyDesignSystem.Blazor.Headless` 0.12.0. Invalid input to the patient
summary's sections, `middle-truncation` and `wheel-picker` throws instead of being clamped or defaulted.

From an audit of 2026-11-25. In these packages, and in the Swift and Kotlin libraries, which are not released yet:

- **Behaviour change:** `observation-view` shows only the words of an `entered-in-error` result; `showWithdrawn`, for an authorised
  history view, adds its former value struck through. A result that is not final and has no `statusLabel` shows no value. A
  withheld or withdrawn result renders no flag, range, meter or `data-interpretation`. `registered` and `unknown` are new.
- **Behaviour change:** `ageParts` refuses a year, a year and month, a time with no offset and an impossible date, and gives whole
  days or longer for a date with no time.
- **Fixed:** a value finer than 20 decimal places is refused, not shown as 0; `formatProportion` no longer adds digits to a percent
  (1.1 was 1.1000000000000001%); no formatter error holds text it was given.
- Web Components: the identifier inputs keep their value out of every attribute, and `age-view`, `duration-view` and
  `date-time-view` no longer leave what they were given on the element.
- **Fixed:** Blazor `DateTimeView` takes `Value` and `Format` and writes `datetime`; it had neither, and wrote an empty `aria-label`.
- **Type change:** in Svelte, React, Solid and Vue, `observation-view` requires `statusLabel` for any `status` but `final`.
  `ObservationViewProps` (React, Solid) is now a type, so an `interface` can no longer extend it; intersect it instead.
- **Fixed:** Blazor lacked Svelte props that matter to assistive technology: `Fieldset` `Legend`; `Caption` on the calendar, data,
  Gantt and kanban tables; `Scope` on the five header cells (`col` by default); `Pressed` on `Button` and `IconButton`; `Urgent` on
  `Notification` and `Toast`; `Heading`, `Role` and `Live` on `Alert`; `Decorative` on `Icon` and `Character`; `Status` on
  `StepListItem` and `ValidationListItem`. The other 134 gaps are listed (tasks.md P49-T15).

## Release: themes 0.10.0 and the label packs 0.7.0 (2026-11-25)

`@lilydesignsystem/themes` 0.10.0; the `locale-translations` packages 0.7.0 (Solid 0.3.0, Blazor 0.5.0).

- **Fixed:** in all 65 themes, a `summary-list` without actions showed values beside the wrong labels; each item now starts its own
  row, and a test checks the pairing in every theme.
- **Fixed:** the 65 themes no longer split a time or a clinical value across lines in a table cell; six SvelteKit clinical pages put their
  wide tables in a labelled scroller (five of them scrolled sideways at 320px).
- The text-size names in ten label packs ([spec/label-packs](spec/label-packs/index.md#text-size-names)), still unreviewed.
- The label packs hold the filter's summary and remove-all strings in all 64 languages (63 unreviewed drafts), for the filters 0.2.0.

## Release: the filters 0.2.0 and the Web Components identifiers 0.5.0 (2026-11-24)

- The eight npm filter packages 0.2.0 and `LilyDesignSystem.Blazor.Filter` 0.3.0: a summary line and a remove-all button
  (`labels.summary`, `clearAll`, `allRemoved`; tasks.md P40-T10), and the `partial-date` field type, three-valued in every
  output (P47-T5).
- `@lilydesignsystem/web-components-headless-identifiers` 0.5.0: the identifier views remove the `value` attribute once read,
  so the identifier is kept in text only (HC-I2). `getAttribute("value")` on a connected view is now `null`; read `value`.

## Release: the Blazor packages, built for .NET 11 (2026-11-24)

- All 23 NuGet packages are rebuilt for `net11.0` (the retarget landed 2026-11-18; the published builds were `net10.0`): `LilyDesignSystem.Blazor.Headless` 0.11.1, `LilyDesignSystem.Blazor.Headless.Identifiers` 0.2.1, and the 21 helpers, each a patch bump, except `Filter` 0.2.0 (`ToFilterLabels()`) and `PickerBar` 0.7.0 (the theme order and `DefaultThemeLabels`).

## Release: themes 0.9.0, picker-bars and the headless identifiers add-ons (2026-11-23)

- `@lilydesignsystem/themes` 0.9.0: Light High-Contrast and Dark High-Contrast (WCAG 2.2 AAA), 65 themes.
- The picker-bars (Svelte, React, Vue, Angular, HTML, Web Components, Solid, Nunjucks) list the 65 themes by default.
- The nine npm `-headless-identifiers` packages ship `validateNationalIdentifier` and the check-digit validators.

## Faster local CI (2026-11-23)

- `bin/ci --full` runs the jobs in parallel lanes (3 at a time, each tool limited to its share of the cores) and does not rerun
  a passed job while what it reads is unchanged (`pass (cached)` in the receipt); the full run went from about 42 minutes to
  about 20. `--serial` and `--no-cache` keep the old behaviour. Unchanged helper builds are skipped, the fast tier is not repeated
  for a passed tree, `bin/security-audit` audits 200 lockfiles side by side, and ESLint and Prettier keep caches. No test removed.
- The Swift and Kotlin tutorials are on the `/tutorials/` index, in all 63 languages.

## Release: themes 0.8.0, locale-translations 0.6.0, theme-pickers 0.5.0 and the headless libraries (2026-11-22)

- `@lilydesignsystem/themes` 0.8.0 (link colour, hero content, 320px sweep), `locale-translations` 0.6.0 in every catalog (the `pickers` section of the 64 label packs and the `pickerLabels`, `pickerBarLabels` and `shareLabels` loaders; Solid 0.2.0), theme-pickers 0.5.0 (themes sorted by the name shown; Solid 0.2.0) in Svelte, React, Vue, Angular, HTML and Web Components, and the headless libraries (Svelte, React, Vue, Web Components 0.13 to 0.15; Angular 0.15.0; HTML 0.14.0; Nunjucks 0.12.0; Solid 0.4.0; Alpine 0.4.0) with the IPS section's `level`, `meta` and `warning` and `statusPlacement`, print-open `Details`, `meterScale` and per-component development warnings. The picker-bars follow once the theme-pickers are on the registry. Blazor packages are unchanged: NuGet publishes through the `nuget_only` workflow.

## IPS section: `level`, `meta` and `warning` (2026-11-22, P42-T6b)

- `international-patient-summary-section` renders `data-level` (`required`, `recommended` or `optional`, from the IPS registry, or the new `level` prop), and takes optional `meta` and `warning` slots between the heading and status and the entries, so a viewer's section markup needs no extra wrapper. Nothing is rendered when they are omitted. Svelte, React, Solid, Vue, Angular (projected `meta` / `warning` elements, no wrapper), Web Components (`slot="meta"`), Nunjucks, Blazor and the HTML and Alpine snippets; `ipsSectionLevel` in `shared/ips-sections.ts` and `IpsSections.Level` in Blazor.

## The home page's newer tiles in 51 languages (2026-11-22, P41-T8a)

- The Styles, Compare and Accessibility tiles have words in 51 of the site's 59 languages (unreviewed drafts: the headings of Compare and Accessibility are the
  titles of each language's own translated page, the rest are machine drafts for a native speaker to check). Twelve languages show the English words until
  someone supplies them. Also fixed: four type errors in the style-guide and Welsh portal example pages (`svelte-check` is at 0 errors).

## The docs site reflows at the largest text size (2026-11-22, P41-T8b)

- At 320px and the largest text size no home page scrolls sideways, in any of its 117 routes (`tests/home-tiles.spec.ts`). The causes were the header's
  picker bar (`flex-shrink: 0`, six pickers that could not wrap), a long word in a heading or the hero's tagline (Welsh, Finnish, Tamil), the English home's
  `minmax(16rem, 1fr)` grids and component list, and the framework icon row, which needed 904px for ten icons (a link is now 4.5rem). The icon-row spec still
  expected nine icons (Solid joined 2026-11-18); it expects ten.

## One owner for a section's status words (2026-11-22, P42-T6; eight catalogs)

- `international-patient-summary-section` takes `statusPlacement`: `"heading"` (the default, as before) prints the status label under the heading;
  `"list"` leaves the words to the record list inside, whose own status item already says them, so they appear once, and no `statusLabel` is
  needed (no development warning). `data-status` stays on the section. Before, a consumer using both showed "Information unavailable" twice and could
  not avoid it, since omitting `statusLabel` raised a warning. In Svelte, React, Solid, Vue, Angular, Web Components (`status-placement`), Nunjucks and
  Blazor (`StatusPlacement`); in the HTML and Alpine snippets leave the `p` out.

## A `next` dist-tag for risky releases (2026-11-22, P42-T10)

- `bin/publish-helpers` and `bin/publish-headless` take `--tag <name>`, publishing every npm package under that dist-tag instead of `latest`
  (`latest` itself is refused; NuGet has no dist-tags). `docs/releasing.md` says which releases go to `next` first (breaking ones, and ones that
  change many components at once) and which go straight to `latest` (fixes, patches, additive releases). Holding `latest` two days behind, which one
  consumer asked for, was not adopted: it would delay every fix for every consumer. `bin/test-publish-tag` checks the option with a fake `npm`.

## The docs site's picker names come from the label packs (2026-11-23, P41-T9)

- The site header's picker bar is named from the language's `pickers` section of the label packs (`@lilydesignsystem/svelte-locale-translations` 0.6.0), and the share picker's copy words too, so 59 languages say what the pack says (unreviewed drafts) and a regional route such as `de-at` uses its language's pack. The site's picker-bar is now 0.9.0. English changes from Theme / Language / Text size to the pack's Themes / Locales / Text Sizes.

## Light and Dark High-Contrast themes (2026-11-23)

- Two new reference themes, `light-high-contrast` and `dark-high-contrast`, bring the set to 65: black on white and white on black, every text pair at least 7:1 (WCAG 2.2 AAA, 1.4.6), links at least 7:1 on every surface, 2px borders and no depth. Added to the default theme lists and labels of all nine picker-bars and the docs site; they reach consumers with the next themes and picker-bar releases. `tests/high-contrast-themes.spec.ts` measures them through the real picker.

## Kotlin publishing setup (2026-11-23, P45-T6)

- The four Kotlin library modules have Maven publications (POM metadata, the seven licences at the recipient's option, a javadoc jar, optional signing), and `bin/publish-kotlin --dry-run` builds them into `lily-design-system-kotlin/build/repo` and checks every POM. A real publish needs a verified `io.github.lilydesignsystem` namespace, a Central Portal token and a signing key, none of which exist yet.

## Swift package published as 0.1.0 (2026-11-23, P44-T6)

- `bin/publish-swift` and `make publish-swift TAG=0.1.0` split `lily-design-system-swift/` (`git subtree split`) and push it, with a never-moved semantic-version tag, to the read-only export repository `LilyDesignSystem/lily-design-system-swift`, because SwiftPM resolves a package from a repository root. A real run needs a green `bin/ci --full` receipt. A fresh SwiftPM project resolved the 0.1.0 tag and built. `bin/test` allows links to this one export besides the docs site.

## National identifier validation, sixth slice (2026-11-22, P63-T3)

- Four more validators, TypeScript and C#: the Spanish tax number as documented (eight digits and the mod-23 letter), and the Danish CPR, Malaysian MyKad and Indonesian NIK as date and structure rules, because their published rules have no usable check digit. Sri Lanka's identity card is recorded as having no usable check (its algorithm is not published). 58 of the 94 types are validated, 2 have no usable check.

## National identifier validation, fifth slice (2026-11-22, P63-T3)

- Eight more validators, TypeScript and C#: the Australian IHI (prefix 800360, Luhn), the German KVNR, the Polish NIP, the Kazakhstan IIN, the Ukrainian RNOKPP and the Saudi ID, and, for two schemes with no check digit, the format rules only: the UK National Insurance number (letters, suffix, prefixes never issued) and the US Social Security number (area, group and serial never issued). 54 of the 94 types are now validated.

## National identifier validation, fourth slice (2026-11-22, P63-T3)

- Ten more validators in `shared/national-identifiers.ts` and the C# `NationalIdentifiers`: Croatia OIB (ISO 7064 MOD 11,10), Slovenia EMSO, Romania CNP, Austria social security number, Iceland kennitala (a company's day has 40 added), Israel teudat zehut (nine digits, not padded), Iran kod-e melli, the UAE Emirates ID, the Hong Kong identity card (one or two letters, brackets ignored) and the Thai national ID. 46 of the 94 types are now validated (`shared/national-identifiers.tsv`).

## Swift and Kotlin tutorials (2026-11-22)

- `/tutorials/swift/` and `/tutorials/kotlin/` (with `static/tutorials/swift.md` and `kotlin.md`): a contact form built with `Field`, `ErrorSummary` and `WarningText`, then themed with `LilyThemes` and `LilyTheme`, then the example catalog. Both say plainly that the packages are early and unreleased and are used from a copy of the monorepo; the code was compiled against the Swift package (`swift build`) and the Kotlin modules (`compileDebugKotlin`). Listed in the site map; `tests/mobile-tutorials.spec.ts` checks both.

## National identifier validation, third slice (2026-11-22, P63-T3)

- Thirteen more validators in `shared/national-identifiers.ts` and the C# `NationalIdentifiers`: Portugal NIF, Chile RUT, Uruguay cedula, Ecuador cedula, Argentina CUIL and CUIT, Mexico CURP, South Africa ID, Singapore NRIC and FIN, Taiwan ID, Japan My Number, China resident ID, Latvia personal code (a code beginning 32 carries no check) and Lithuania asmens kodas. South Korea's resident registration number is not here: numbers issued since October 2020 have no valid check digit.

## National identifier validation, second slice (2026-11-22, P63-T3)

- Eight more validators in `shared/national-identifiers.ts` and the C# `NationalIdentifiers`: Bulgaria EGN, Norway fodselsnummer, Estonia isikukood, the Czech and Slovak rodne cislo, Hungary TAJ, Russia SNILS, Finland henkilotunnus and Italy codice fiscale (the last two take upper case only and do not re-case). Same result type and rules as the first slice.

## National identifier validation, first slice (2026-11-22, P63-T1)

- `shared/national-identifiers.ts`: pure validators with check-digit logic for the NHS number, Canada SIN, Netherlands BSN, Belgium NRN, Sweden personnummer, Poland PESEL, Australia TFN, India Aadhaar (Verhoeff), Switzerland AHV, France NIR and Turkey TC Kimlik, plus `luhnValid`, `verhoeffValid` and `isCalendarDate`. A result is `{ valid: true }` or `{ valid: false, reason }`; nothing is repaired. Exported from the six TypeScript `-headless-identifiers` packages (`export *` in each barrel) and, as `NationalIdentifiers`, from the Blazor one (P43-T2). Phase 43 in `tasks.md` lists the rest.

## `meterScale` throws on malformed input (2026-11-22, checked arithmetic)

- A declaration must not name a fallback for input that is out of range or malformed, so `meterScale` no longer returns `undefined` for it. A value or an end that is not a finite number, a reversed or zero-width range, a one-sided bound not above zero, and two different units now throw a `MeterScaleError` (a `RangeError` with a `reason`: `value`, `range`, `reversed`, `bound` or `units`); C# throws `MeterScaleException`, an `ArgumentOutOfRangeException`. `undefined` stays for "nothing to draw": no value or no range. `meterScale`, `MeterScaleError`, `formatRange` and their types are now exported from the headless packages' root, which had left them out. Callers that relied on `undefined` for bad data must catch the error or check their data first.

## `meterScale` for the observation meter (2026-11-21, P42-T8)

- `meterScale(value, low?, high?, units?)` in the `clinical-format` module (C# `ClinicalFormat.MeterScale`) returns the `observation-view` meter's
  `min`, `max`, `low` and `high` from a value and its reference range, so consumers stop writing their own and writing it differently: half a
  range beyond each end of a two-sided range, zero to half as far again for a one-sided one, always wide enough to hold the value, and
  `undefined` (no meter) only when there is no value or no range.

## Print opens closed disclosures (2026-11-21, P42-T9; Svelte, React, Solid, Vue, Angular, Web Components and Blazor)

- A printed page cannot open a closed `<details>`, so clinical text inside one was lost on paper. `details` now opens on `beforeprint` and
  closes again on `afterprint` (`printOpen`, default true; a disclosure the reader had opened stays open, and the listeners are removed on
  unmount). `shared/print-open.ts` also exports `keepAllOpenForPrint(root)` for a page's own disclosures. Web Components opts out with
  `print-open="false"`, Blazor with `PrintOpen="false"`. HTML, Alpine and Nunjucks ship markup only: the component's docs give the page a
  five-line script.

## Silence one component's development warning (2026-11-21, P42-T7)

- `globalThis.lilyWarnings` accepts a map by component name as well as `false`: `{ InternationalPatientSummarySection: false }` silences
  that component's development warnings and leaves every other one. Before, a consumer that used a component in a way its author did not
  foresee had to choose between noise and losing every warning. The change is in `shared/dev-warning.ts` and its 14 copies.

## Links in `.hero`, a link colour, and real package changelogs (2026-11-21, P42-T1 to P42-T4; themes, unreleased)

- A link or heading inside `.hero` takes the banner's text colour (links stay underlined); before, a global `a { color: var(--color-primary) }`
  drew the link in the banner's own fill, so a language list in a hero could not be read. A direct child with a `max-inline-size` is
  centred with the text. Two shared sections, "Link colour" and "Hero content", identical in all 63 themes.
- `--lily-link`: the colour for a link in your own CSS, the primary mixed 20 percent into the body text colour. `--color-primary` is a fill
  (a yellow or pink theme makes an unreadable link). Every theme reaches 4.5:1 on both surfaces (lowest 4.69:1);
  `bin/check-theme --contrast` reports both pairs and the gate holds light and dark.
- `@lilydesignsystem/themes` and `@lilydesignsystem/svelte-picker-bar` ship a real `CHANGELOG.md` (it was a stub outside `files`). Found by
  two consumers upgrading to themes 0.7.0, whose page grew 47px past a 320px screen: the cause is the table-header change below.

## Table headers no longer split mid-word (2026-11-21; themes 0.7.0)

- The 63 themes gave every table cell `overflow-wrap: anywhere`, which also shrinks a cell's minimum width to one letter,
  so a table that sizes its own columns split one-word headers ("Patie/nt"). Header cells, and links and code in them,
  now use `break-word`, which keeps each column at least as wide as its header's longest word. Data cells keep
  `anywhere`, so a long identifier or address still wraps at 320px (WCAG 1.4.10). Switching every cell to `break-word`
  was tried first and failed 36 of the reflow tests.
- The dashboards in the HTML, SvelteKit, Next.js, Nuxt, Nunjucks and Blazor example apps put their four-column table in
  a `horizontal-scroller`, the labelled region the reflow rule asks for, because its whole-word headers are wider than a
  320px screen once text is 30 percent longer. So do the Nunjucks app's `data-table` demo page and its
  `/search-and-filter/` results, which the full CI run's fresh build caught.
- `e2e/table-word-break.spec.ts` in the HTML examples app, in three browsers: one-word headers stay on one line in three
  themes (it fails with `anywhere`: "Patient wraps onto 3 lines"), and a long value still wraps without widening the page.

## A form-validation pattern (2026-11-21, P23-T9)

- `docs/patterns/form-validation/`: when an error appears (not on load; `:user-invalid` after a field is left; on input
  only to clear an error; everything on submit, with focus moved to the error summary), the summary's links, the field
  in error (`aria-invalid`, the message linked from `aria-describedby` and `aria-errormessage`), and a warning that does
  not block, as hint text. `e2e/form-validation.spec.ts` in the HTML examples app tests it in three browsers. The
  screen-reader comparison of the summary's focus and `role="alert"` is still to be done.

## `wholeCardLink` on `card` (2026-11-21; svelte, react and vue-headless 0.12.0, solid-headless 0.3.0, angular and web-components-headless 0.14.0)

- In Svelte, React, Vue, Solid and Angular, `card` takes `wholeCardLink` (`whole-card-link` in Web Components): with
  `href`, its heading link carries `data-lily-card-link`, so the themes' shared "Whole-card link" section makes the whole
  card its target. HTML, Nunjucks, Alpine and Blazor cards have no heading of their own; there the consumer marks their
  own link, as the recipe shows.

## The site's brand link is named by its visible text (2026-11-21)

- The docs site header's brand link had `aria-label="Lily Design System home"` (and a translation in 64 locales), which
  did not contain its visible text, "Lily Design System™": a WCAG 2.5.3 (label in name) failure on every page. The label
  is gone, so the visible text names the link, and `tests/site-header.spec.ts` runs axe over the header on three routes,
  one of them translated. No site test had run axe over the header before.
- The header's main navigation was named with a hard-coded English "Main" on every route. It now takes `nav.label`,
  drafted in all 64 locales ("Principal", "Hauptnavigation"), and the header test checks it on a translated route.
- `tests/site-axe.spec.ts` runs axe over whole pages, header and footer included, on 11 of the site's main routes, one
  of them translated; all pass.

## A whole-card link (2026-11-21, P22-T11; themes 0.7.0)

- One link in a card's heading, marked `data-lily-card-link`, makes the whole card its target. A new section shared by
  all 63 themes stretches the link over the card, keeps other controls above it, and draws the focus ring round the
  card. Recipe `recipes/card/whole-card-link.html`; example page and e2e in the HTML examples app, in three browsers.

## A recipes layer (2026-11-21, P22-T27)

- `recipes/{slug}/{name}.html`: small copy-paste compositions of catalog components with front matter (title,
  components, tags). The first 16 are the "Field with X" patterns, from required and with-error to a complete form with
  an error summary. `bin/check-recipes` (in `bin/test`) checks that each lists real slugs it uses, parses, gives every
  control an accessible name, refers only to ids that exist, and never describes a control with a hidden element.
- Each component's site page lists the recipes that use it, in its canonical-contract section, and its
  `/r/{slug}.json` manifest gains a `recipes` array (only where a recipe uses the component).
- The site has a `/recipes/` index and its `/recipes.md` twin, generated from `recipes/` and drift-checked by
  `bin/generate-api-docs --check`.

## Theme order and names in `picker-bar` (2026-11-20; picker-bar 0.8.0, solid 0.2.0, nunjucks-theme-picker 0.5.0; the Nunjucks picker bar follows)

- In all nine catalogs the picker bar's default themes list the 36 generic themes first, then the 27 company and
  public-sector themes alphabetically by label. `DEFAULT_THEME_LABELS` fixes the names title-casing got wrong ("Ibm
  Carbon" is now "IBM Carbon"; also "SAP Fiori", "CMYK", "GitHub Primer", "GOV.UK Design System", the six "NHS …" themes
  and others); a consumer's own labels win. The Nunjucks theme picker gains `fallbackLabels` to make that possible in a
  template. The docs site lists the themes in the same order with the same labels.
- The theme-picker examples' "all 63 themes" lists were wrong in places: six listed valentine, winter and wireframe twice,
  and the Nunjucks one left out the six NHS themes. Each is now the 63 in the new order.

## Option groups in `listbox` (2026-11-20, P40-T4)

- `listbox` documents the APG grouped listbox: each group is a `role="group"` labelled by a presentational heading. No prop is
  needed; every catalog already finds options through the groups in document order, so the arrows cross from one group to the
  next and type-ahead searches every group. Key tests with two groups in all ten catalogs prove it.
- The `listbox` Testing section's malformed bullets are rewritten.

## A meter in `observation-view` (2026-11-20, P40-T2; svelte, react and vue-headless 0.12.0, solid-headless 0.3.0, angular and web-components-headless 0.14.0)

- In all nine catalogs `observation-view` takes `meterValue`, `meterMin` and `meterMax` (with optional `meterLow`, `meterHigh`
  and `meterOptimum`) and draws an `aria-hidden` native `<meter>` of where the value sits. The value, range and flag stay
  words; the meter is their picture, for a theme to style.

## A change and an "as of" on `statistic` (2026-11-20, P40-T1; svelte, react and vue-headless 0.12.0, solid-headless 0.3.0, angular and web-components-headless 0.14.0)

- In all nine catalogs `statistic` takes `change` (words that name the comparison), `trend` (`data-trend` on the change, for
  the theme; no arrow is rendered) and `asOf` with `asOfLabel` (a `<time>`, shown only with its words).
- `formatRange` no longer fails the type check in packages whose TypeScript lib settings predate ES2023.

## `formatRange` for clinical ranges (2026-11-20, P40-T3; the TypeScript headless releases of 2026-11-21; Blazor unreleased)

- `formatRange(low, high, unit, locale)` in `shared/clinical-format.ts`, copied into every package that has
  `formatQuantity`, and `ClinicalFormat.FormatRange` in Blazor: low to high with the unit after ("3.5–5.5 mmol/L"), a range
  given backwards refused rather than written, and equal ends as one number.

## Svelte `range-fieldset` resets with its form (2026-11-20, P39-T8; svelte-headless 0.12.0)

- After a form reset the Svelte `range-fieldset` went back to the moved values on the next task, so the thumbs and the
  next clamp were wrong. It now restores its first values. React and Vue gain the same test and already passed.

## `tool-bar` keys follow right-to-left and skip disabled buttons (2026-11-20, P39-T7; svelte, react and vue-headless 0.12.0, solid-headless 0.3.0, angular and web-components-headless 0.14.0; HTML, Nunjucks, Alpine and Blazor unreleased)

- In every catalog `tool-bar` now uses the shared toolbar keys that `action-bar` and `task-bar` already had: one tab
  stop that follows focus, arrows that skip a disabled control and swap in right-to-left, ArrowDown and ArrowUp with
  `aria-orientation="vertical"`, and a text field that keeps its own arrows. Before, each catalog hand-rolled the
  arrows, and the toolbar contract never ran on `tool-bar`; now it does in all ten.
- Blazor: `ToolBar` inherits `KeyedComponentBase`, and `ToolBar.razor.js` is removed; its keys are in
  `ActionBar.razor.js`. `ToolBar.ModulePath` still resolves, to that module.

## Shared test coverage at 99 percent (2026-11-20, P39-T6, unreleased)

- `shared/menu-keys.ts` has its own test, covering all its lines. A new suite gives every pattern-tester runner broken
  markup and sabotaged widgets and checks it rejects each one, so a passing contract is known to fail a broken widget.
- `menu-keys.ts`, `command-keys.ts`, `widget-keys.ts`, `export-data.ts`, `colors.ts`, `critical-path.ts` and `zones.ts`
  now cover every line. A table test runs every filter comparison operator through the predicate, MongoDB, OData and
  inline SQL. `shared/` covers 99.0 percent of lines and 99.3 percent of functions; `pnpm coverage` enforces 98.

## One per-component Markdown URL (2026-11-20, P13-T3, unreleased)

- `/components/{slug}.md` is now the one public Markdown URL for a component; there is no per-component `llms.txt`.
- Every component manifest and manifest-index row gives its absolute `markdown` URL, and the API-docs drift check covers
  all 661 Markdown copies.

## Async-button pending contract (2026-11-20, P13-T9, unreleased)

- All nine catalogs now test that an asynchronous action keeps its native button focusable with `aria-busy` and `aria-disabled`, while a consumer-owned guard prevents repeat work.
- Angular's button exposes the two pending-state ARIA inputs. A dedicated `status-button` remains declined in favour of composing the action, progress, success status and actionable-failure alert as separate semantic regions.

## Generated Web Components helpers (2026-11-20, P12-T9, unreleased)

- A new package-scoped generator derives Web Components helper source and tests from the corresponding HTML custom elements, transforming package names and public tags and supporting reviewed patches for genuine differences.
- All 20 code-bearing pairs cover 258 managed files and 1,588 passing focused tests, and their drift check runs in
  `bin/test`. Where Web Components really differs (the icon button, child pickers, preference lists, the Gantt and
  Kanban tables), a reviewed patch keeps the difference and fails when the HTML it applies to changes.

## Package-manager install tabs (2026-11-20, P13-T10, unreleased)

- Documentation package-install blocks now share pnpm, npm, yarn and bun tabs built from the headless tab and clipboard components, with exact command copying and polite confirmation.
- Focus movement, manual activation, clipboard output and a component-scoped WCAG 2.2 A/AA axe scan are covered by Playwright. Static translated pages retain their npm fallback, and no package-manager detector ships to readers.

## Group fieldset theme reset (2026-11-19, P10-T14, unreleased)

- All 63 reference themes reset the browser border, margin, padding and
  intrinsic minimum width on `radio-group` and `checkbox-group` fieldsets.
  The dedicated `fieldset` component remains the visible bordered grouping
  treatment, avoiding nested double boxes and narrow-layout overflow.

## Task-shaped agent skills (2026-11-19, P22-T7, unreleased)

- Four cross-framework playbooks now cover installing Lily, adding a canonical
  component, application and reference-theme work, and Bootstrap migration.
- They remain local skill packages. Public registry listing and a `skills add`
  route remain a separate maintainer decision.

## Bootstrap migration guide (2026-11-19, P22-T8, unreleased)

- A generated, slug-checked mapping covers 29 common Bootstrap 5 components and class families, with the semantic and
  styling differences that matter when moving to Lily. The root guide and docs-site page include a worked conversion.
- The canonical TSV cannot name a missing Lily component: its generator validates every target against the catalog and
  its drift check runs in `bin/test`.

## Chanhdai lesson decisions (2026-11-19, P13-T11 and P13-T16, unreleased)

- The five `ui/` gaps now have explicit outcomes: semantic collection items stay specific, frame/highlight/annotation
  remain recipes, and the light switch stays part of the fuller theme picker.
- React shadcn output is adopted; a project MCP config is deferred until a real server exists; a second stats contract
  is declined in favour of deriving counts from canonical repository data.

## Component AI and source links (2026-11-19, P22-T17, unreleased)

- Every component page now offers Copy Markdown, Open in ChatGPT, Open in Claude, and View source. The assistant links
  are ordinary anchors and carry only the component's public Markdown URL, with no page content or tracking parameter.

## Localized Markdown documentation (2026-11-19, P13-T2, unreleased)

- The docs site now publishes about 2,600 generated Markdown twins (2,965 on 2026-11-20) across English and localized text-page routes. Links in a
  translated twin stay in its locale just as they do in the rendered page.
- The drift check audits the whole SvelteKit route tree. A page without a Markdown twin must match one of five explicit,
  reasoned interactive exceptions, and stale exceptions fail.

## Optimize guide (2026-11-19, P22-T12 partial, unreleased)

- The docs site now explains the zero-runtime copy path, named imports and tree-shaking, the different catalog package
  formats, one-theme loading, exact pre-1.0 pins, and a reproducible production-bundle measurement workflow.
- Its package-size table is explicitly the dated installed-footprint data from `BENCHMARKS.md`, not a claim about bytes
  sent to users. Buildable framework starters remain open.

## Repository-wide lint and formatting gates (2026-11-19, P12-T3, unreleased)

- Angular source and templates now run through `angular-eslint`; React and Solid JSX run through
  `eslint-plugin-jsx-a11y`. Definite structural failures are errors, while rules that cannot follow runtime headless
  focus and conditional ARIA contracts are reported as warnings.
- Prettier checks every configured JavaScript, TypeScript, component and Markdown source. `bin/dotnet-format` checks
  all Blazor solutions and helper projects with .NET 11. Both gates run in the lint CI job.

## Component root tags agree with their contracts (2026-11-19, P10-T12, unreleased)

- The root-tag audit now covers 661 components in each of nine rendered catalogs. Every statically resolved root agrees
  with its component contract except three reviewed listbox choices in Angular, Blazor and Nunjucks; those differences
  are explicit and the allow-list may only shrink.

## Component-scoped theme variables (2026-11-19, P22-T1, unreleased)

- Buttons, alerts, cards, tables and dialogs now expose small token-backed customization surfaces in all 63 reference
  themes. An adopter can restyle one component instance with inline custom properties without copying the theme rule;
  regional density and component-family variants keep their existing defaults.
- `bin/check-theme` requires every theme to declare and consume the complete pilot contract, and a browser test proves
  an inline button background and text override reaches computed style.

## Explicit component limitations and disabled-control guidance (2026-11-19, P22-T5 and P22-T21, unreleased)

- Every canonical component `AGENTS.md` and `index.md` now has a Known limitations section. A new repository gate checks
  all 1,322 documents and rejects a missing, duplicate or empty section.
- Button, all 17 anchor-root components, and the choice-chip composition now document native disabled behavior,
  `aria-disabled`, tab-order and semantic look-alike pitfalls. The gate pins each required case.

## Unicode initials in keyboard type-ahead (2026-11-19, P39-T1 and P39-T2, unreleased)

- Typing a supplementary character such as `𠮷` or a Hangul syllable such as `가` advances through matching options
  in controls that use the shared type-ahead module. Repeating the initial wraps through the matches. A mounted Svelte
  listbox property test checks the active option after each key.
- The generated React shadcn registry now includes the type-ahead and search helpers imported by the listbox machine.
- Menus, tree widgets and wheel pickers also cycle through labels starting with supplementary characters. Wheel pickers
  skip disabled options and cycle repeated Hangul syllables and canonically equivalent accents.

## Shared test coverage above 95 percent (2026-11-19, P39-T5, unreleased)

- The shared suite now directly covers cell types, production pattern handlers and fixtures, and wheel scrolling. Its
  949 tests cover 95.43 percent of lines and 95.25 percent of functions.
- `pnpm coverage` in `shared/` enforces 95 percent minimums for line and function coverage. `bin/coverage-report`
  publishes the shared, Svelte and Blazor measurements in `docs/coverage.md`; together they cover 96.1 percent of lines.

## Cross-engine visual regression (2026-11-19, P38-T6, unreleased)

- The SvelteKit example's 210 visual comparisons now run in Chromium, Firefox and WebKit. The repository contains 630
  macOS baselines covering three themes, keyboard focus, 320-pixel layouts, right-to-left layouts and composed pages.

## Accessibility automation for every example app (2026-11-19, P38-T7, unreleased)

- CI now runs the axe accessibility suites for React, Vue, Angular, HTML, Blazor and Solid in Chromium, Firefox and
  WebKit. SvelteKit, Nunjucks and Alpine remain covered by their existing jobs. Without Blazor, the matrix passed 423
  checks locally.

## Reproducible render benchmarks (2026-11-19, P38-T8, unreleased)

- `bin/render-benchmark` compares representative Svelte headless components with equivalent hand-written markup,
  reports mean and p95 render-and-unmount latency, and checks eight cases against a machine-labelled baseline.
- `bin/benchmark --suite render` times the Svelte data grid itself: 1,000 rows drawn in full take about 890 ms to
  mount, 10,000 virtualized about 18 ms.

## Dependency security checks (2026-11-19, P38-T10, unreleased)

- `bin/security-audit` checks every pnpm lockfile and published .NET project against known advisories, weekly in
  `security-audit.yml`, and fails on a high or critical advisory in what users install.
- GitHub's dependency-review action now rejects pull requests that introduce known high or critical vulnerabilities
  in runtime, development or unknown scopes, and reports patched versions when the advisory provides one.

## Package-scoped catalog counts (2026-11-19, P37-T5, unreleased)

- Headless package descriptions and skills now state their current package scope: 473 core components in full
  catalogs and Alpine, 438 in Web Components, and separate national-identifier add-ons. Stale global counts are gone.

## Picker storage validation (2026-11-19, P35-T6, unreleased)

- Theme, locale, text-size and motion pickers now ignore persisted values that are absent from their configured option
  list. This prevents stale or tampered storage from selecting an impossible option or constructing an unintended theme
  stylesheet URL. All eight catalogs and Solid have the check.

## Synchronized site component documents (2026-11-19, P35-T7, unreleased)

- The docs site's 637 component route directories now carry current copies of each canonical `index.md`, `AGENTS.md`
  and `spec/index.md`. `bin/sync-site-component-docs --check` prevents them drifting again and is part of `bin/test`.

## Angular helper direction tests enabled (2026-11-19, P35-T8, unreleased)

- Calendar, data grid, Gantt chart and kanban board now receive the shared direction tests as `direction.spec.ts`, so
  Angular's Vitest configuration discovers them. All four focused suites pass their eight direction cases.

## Browser and assistive-technology baseline (2026-11-19, P23-T5, unreleased)

- The testing specification now defines the rolling browser window and six screen-reader pairings. Every audited native
  primitive records a fallback or exception for newly available browser features, enforced by
  `bin/check-native-primitives`.

## Complete headless and helper typechecking (2026-11-19, P12-T1, unreleased)

- All 22 Nunjucks helper packages now run strict TypeScript checks over their tests and inferred JavaScript APIs. The
  new checks corrected stale public controller declarations and test types; their 2,182 tests pass. CI now requires a
  `check` script from every headless and helper package instead of silently skipping packages without one.

## `field` labels the input inside a Web Components or Angular input (2026-11-18, P38-T3)

- Web Components: an `id` on an input component moves to its inner labelable control instead of being copied, so there is
  one element with the id; `lily-field` gives its id to that control. Angular: every input component gains an `id` input
  bound to the inner `<input>`, the host carrying none, so `lily-field`'s `inputId` reaches it. Before, in both, the
  visible label pointed at the custom element, which cannot be labelled.
- `@lilydesignsystem/web-components-headless` 0.13.0 and `-identifiers` 0.3.0, `@lilydesignsystem/angular-headless` 0.13.0
  and `-identifiers` 0.3.0, published 2026-11-19 with the docs site. Found by checking the getting-started guide against the published
  packages.

## Blazor on .NET 11 (2026-11-18, breaking for NuGet consumers)

- Every Blazor project, the headless library, its identifiers add-on, the 21 helper packages, their tests and the
  example app, targets `net11.0` (was `net10.0`), with `Microsoft.AspNetCore.Components.Web` 11.0.0; CI and the
  publish workflow install .NET 11. Maintainer-directed, after the machine moved to the .NET 11.0.100 SDK.
- **Breaking** for an app still on .NET 10: a `net11.0` package cannot be referenced from it. The next NuGet release of
  each Blazor package needs a version bump; until then the published packages stay on `net10.0`.
- Tests pass on .NET 11: Blazor headless 2,291, identifiers 804, every helper package; the example app builds. The
  docs and tutorials say .NET 11 (the tutorials had said .NET SDK 8).

## Twelve more national identifier types (2026-11-18, catalog 661)

- 24 components, an `-input` and a `-view` for each of twelve types chosen for the gaps the coverage table named:
  Peru (Documento Nacional de Identidad), the Dominican Republic (Cédula de Identidad y Electoral), Costa Rica (Cédula
  de Identidad), Guatemala (Código Único de Identificación), Mauritius (National Identity Card number), Ghana (Ghana
  Card PIN), Ethiopia (Fayda Identification Number), Sri Lanka and Bangladesh (National Identity Card numbers),
  Kazakhstan (Individual Identification Number), Uzbekistan (JShShIR) and the United Arab Emirates (Emirates ID).
  Catalog 661: 473 core and 188 identifiers, 94 types in 77 countries; Europe is now 52 percent of the types.
- In all ten `-headless-identifiers` packages, each now 0.2.0 (published 2026-11-18: nine on npm, one on NuGet), with docs, demos, theme hooks, site pages
  and tests. Where a country publishes no check-digit algorithm the docs say so; Guatemala's and the Emirates' are
  documented by third parties only, and the docs say that too. Kenya is left out: sources disagree on its number's
  length.
- `bin/generate-examples` reads an identifier's per-framework doc from its `-headless-identifiers` package; since the
  move it had fallen back to the catalog doc. `bin/check-worldwide` places the six new countries in their regions.

## National identifiers in their own packages (2026-11-18, P37, breaking)

- The 164 national personal identifier components leave the ten headless libraries for one add-on package per
  catalog, `lily-design-system-{framework}-headless-identifiers` (`@lilydesignsystem/{framework}-headless-identifiers`
  0.1.0; Blazor `LilyDesignSystem.Blazor.Headless.Identifiers` 0.1.0). They are removed from the headless packages, not
  re-exported: svelte, react and vue-headless 0.11.0, angular and web-components-headless 0.12.0, html-headless 0.13.0,
  nunjucks-headless 0.11.0, alpine-headless 0.3.0, solid-headless 0.2.0 and Blazor 0.11.0, each with a migration note.
  **Migration:** install the identifiers package and change the import; the components are unchanged. The catalog keeps
  all 637 rows (473 core and 164 identifiers). See [spec/headless-identifiers](spec/headless-identifiers/index.md).
- The Blazor identifiers package depends on the headless one, for the `ValueInputBase` its inputs extend; the others
  depend on nothing.
- Root tools follow a moved identifier: the checks, `bin/test`, `bin/sync-example-components`,
  `bin/generate-registries`, `bin/generate-api-docs`, `bin/generate-core` (which had briefly lost React's test evidence),
  the Alpine snippet generator and example. `bin/list-helper-packages` and `bin/sync-special-files` know the new kind.
  Published 2026-11-18 (P37-T4): all twenty versions are on npm and NuGet.

## Lily for Solid 2.0: helpers and solid-headless 0.1.1 (2026-11-18, P36-T3, P36-T7)

- The 21 Solid helper packages, `lily-design-system-solid-*` (`@lilydesignsystem/solid-*` 0.1.0): the eleven pickers,
  `picker-bar`, `color-picker`, the Markdown and Org editors, `filter`, `data-grid`, `kanban-board`, `calendar`,
  `gantt-chart` and `locale-translations`, with every React test ported (2,062). The rules the ports needed are in each
  helper's `AGENTS/conventions.md`.
- `@lilydesignsystem/solid-headless` 0.1.1: a form reset no longer empties bound fields (Solid writes a bound value as the
  DOM property, never the attribute). `bin/check-solid-form-reset` (in `bin/test`) keeps every Solid field bound to a
  default; `convert-react-to-solid.py` adds them.
- `bin/publish-helpers` and `bin/verify-published` include Solid; the docs site's home page has a Solid icon.

## Unreleased: tutorials, training and an example (P35-T5)

- Docs site: tutorials for Alpine.js and Web Components, an accessible forms tutorial (an error summary that takes focus) and
  a worldwide forms tutorial; a self-paced training course at `/training` with eight modules,
  exercises and self-checks. English only for now, and not yet linked from the translated `/tutorials` index (tasks.md P35-T9).
- SvelteKit examples: `/search-and-filter` gains a waiting-time filter built with `range-fieldset`, tested by keyboard and axe.

## Unreleased: performance benchmarks (P35-T4)

- `bin/benchmark`: ten timed cases over the shared pure modules at helper sizes (10,000-row search, filter and export; a
  1,000-task critical path; 5,000-option type-ahead), each held to `shared/benchmark-baseline.json` within twice its time. See
  [spec/testing](spec/testing/index.md#performance-benchmarks).

## Unreleased: mutation testing (P35-T3)

- `bin/mutation-test`: StrykerJS over the shared pure modules, each module's score held to `shared/mutation-baseline.json`.
  The shared tests now run in place (`shared/package.json`). First run 76.1%; new tests raised `combobox-keys`, `direction`,
  `theme-choice` and `view-transition`. See [spec/testing](spec/testing/index.md#mutation-testing).

## Unreleased: formal security policy (P35-T2)

- `SECURITY.md`: CVSS v4.0 severity with fix targets, the disclosure process (private fork, release, advisory with a
  CVE, sibling search), a 90-day embargo default and a threat model. The docs site serves an RFC 9116
  `/.well-known/security.txt`. Writing the threat model found that four pickers apply a stored preference without
  checking it against their list (tasks.md P35-T6).

## Unreleased: `range-fieldset` (P34-T1)

- `range-fieldset` (catalog 637): a two-thumb range, a `<fieldset>` with a `<legend>` and two native `<input type="range">` on
  one scale, for a minimum and a maximum that cannot cross. Each value is its own form field and a form reset puts both back.
  In all nine catalogs; Web Components 602 of 637. The name is the maintainer's. See
  [spec/lessons/retool](spec/lessons/retool/index.md).

## Unreleased: wider visual regression (P35-T1)

- The SvelteKit app's visual regression suite grows from 90 to 210 screenshots: 30 more components in three themes, and in
  the default theme the keyboard focus ring, 320px reflow, right to left and six composed pages. Nine baselines were
  re-recorded for intended changes (the dark theme's link colour, auto-sized summary columns). See
  [spec/testing](spec/testing/index.md#visual-regression).

## Unreleased: lessons from openEHR (Phase 29)

- `shared/clinical-format.ts` and the C# `ClinicalFormat`: `formatPartialDate` and `partialDatePrecision` (a year, a month
  and year, or a full date, with nothing invented and the month always a word), `formatProportion` (openEHR's five
  proportion kinds), and `~` as a quantity comparator, written `≈` (P29-T1, T3, T5).
- `date-field` `precision` (`day`, `month`, `year`) in all nine catalogs: "onset: March 2019" is entered and stored as
  `2019-03`, never padded with an invented day; `date-time-view` documents partial `datetime` values (P29-T1).
- `not-applicable` on the seven record lists and `observation-view`, and `subjectLabel` on the seven record items ("Mother",
  shown first), in all nine catalogs (P29-T2, P29-T4).
- `duration-view` (catalog 633): a length of time in a `<time datetime>`, in the consumer's words, in all nine catalogs;
  `durationParts()` and `htmlDuration()` in `clinical-format` (P29-T6).
- `observation-view` in all nine catalogs: named reference ranges (`ranges`), a superseded value kept in a `<del>` with
  the consumer's words (`previousValue`, `previousLabel`), and a test that no interpretation is ever inferred (P29-T7,
  P31-T3, P33-T1).
- `quantity-input-div` (catalog 634): a number and its unit, each unit with its own limits, converting nothing, in all
  nine catalogs (P29-T8).
- `record-provenance-view` (catalog 635): who recorded a record, its source and times, and whether it is signed or sent,
  states first, in all nine catalogs (P29-T9).
- `repeatable-fieldset` (catalog 636): the "add another" pattern, with focus moved on add and remove, in all nine
  catalogs; HTML and Nunjucks as a server round trip (P29-T10).
- The SvelteKit app gains `/flow-board`, `/find-patient` and `/review-of-systems`, from the OpenEMR review, with e2e and axe
  tests (P30-T2, P30-T3, P30-T4).
- The SvelteKit app gains `/patient-dashboard`: never-blank cards with provenance and a workspace panel that keeps the
  draft and focus (P30-T5, P33-T4).
- Fixed in the `data-grid` helper, all eight catalogs: the roving focus followed a row's position, so a sort, a filter or new
  rows left it on another record; it now follows the row's `rowId`. New `rowCountUnknown` sets `aria-rowcount="-1"`
  (P31-T1).
- `avatar-group` `overflowLabel` (P32-T1); `combobox` `resultCount` with `resultsLabel` and `noResultsLabel` (P34-T2); `file-upload`
  `dropZone` (P34-T3); `entryState`, withheld or entered in error, on `record-list-item` and `timeline-list-item` (P31-T4); `subjectLabel` on `context-menu` and `dropdown-menu` (P31-T6); `sparkline` `minimumPoints` with `insufficientLabel`, and `breaks` in the Nunjucks macro (P31-T7); the motion recipes, `docs/patterns/motion` with the `/motion-recipes` example page and `/patterns/motion` on the site, and the hover and focus parity rule (P32-T2, P32-T3); `theme-picker` `viewTransition`, opt in, in all eight catalogs (P32-T4); the `calendar` clinic scheduling audit, with two tests (P30-T6); `coverageLabel` on `record-list`, `timeline-list` and the `data-grid` helper (P31-T2); `signature-pad` becomes a named group with an attestation, a typed-name alternative and outcomes in words (P31-T5); a `/patient-summary` section that cannot load, with a retry (P33-T3). The healthcare guide takes the rules from the five reviews (P29-T11 and others).

## Release: headless with the radio groups and the patient summary — 2026-11-16

- svelte, react, vue, nunjucks and Blazor headless 0.10.0, angular 0.11.0, html 0.12.0, web-components 0.11.0, alpine
  0.2.0 (breaking): the radio groups that replace the pickers (catalog 630, then 632 with `international-patient-summary`
  and its `-section`). The colour pickers 0.1.0 in all eight catalogs; Blazor theme-picker 0.5.0.
- **Published 2026-11-16** from `7fb29d48b` (a clean `bin/ci --full` receipt): the eight npm headless libraries and the
  seven npm colour pickers; Blazor headless 0.10.0, colour picker 0.1.0 and theme-picker 0.5.0 on NuGet, through the
  publish workflow. `bin/verify-published`: all 171 helper versions are on their registries. The docs site is deployed.

## Theme picker: follow this device, kept in a cookie — 2026-11-16

- **Published 2026-11-16:** `@lilydesignsystem/{svelte,react,vue,angular,html,web-components,nunjucks}-theme-picker@0.4.0`
  on npm, from `f69de8d7b` (a clean `bin/ci --full` receipt). Blazor 0.5.0 (NuGet) is not published.
- **Published 2026-11-16:** `@lilydesignsystem/{svelte,react,vue,angular,html,web-components,nunjucks}-picker-bar@0.7.0`, on
  theme-picker ^0.4.0, from `a6cb8fe87`. The example apps and the docs site now use theme-picker 0.4.0; the docs site's
  Lily packages are on their latest releases (svelte-headless 0.9.0).
- `@lilydesignsystem/svelte-theme-picker` 0.4.0: `systemLabel` adds a "Follow this device" option first, then Light and Dark;
  it follows `prefers-color-scheme` live. `cookieName` keeps the choice in a first-party cookie a server can read
  (`readThemeCookie`), for a first paint in the right theme. See [spec/theme-picker](spec/theme-picker/index.md).
- The same in React, Vue, Angular, HTML, Web Components and Nunjucks (0.4.0) and Blazor (0.5.0), on one shared module,
  `shared/theme-choice.ts` (Blazor in C#). The change callback also receives the choice where the framework allows it.
- The choice is kept in both `localStorage` and the cookie by default, under `lily-{name}`, written only when it changes
  (all eight catalogs; Blazor in 0.5.0).
- All 63 themes draw the line under `.theme-picker-option-system`.
- The SvelteKit examples app has a `/color-picker` page, with `e2e/color-picker.spec.ts` and an axe check.

## Colour picker in all eight catalogs — 2026-11-15

- **Added:** the colour-picker helper ported from Svelte to the other seven catalogs, version 0.1.0 each:
  `@lilydesignsystem/{react,vue,angular,html,web-components,nunjucks}-color-picker` and `LilyDesignSystem.Blazor.ColorPicker`.
  Same markup and rules as the Svelte package; each port's `spec/index.md` lists its idiom differences (React controlled or
  uncontrolled, Vue `v-model` and `v-model:recent`, Angular `[(value)]` and `[(recent)]`, the `<color-picker>` and
  `<lily-color-picker>` elements with `valuechange` and `recentchange`, a Nunjucks macro and client script, Blazor `@bind-Value`
  and `@bind-Recent`).
- The colour model moved to `shared/colors.ts`, copied into each TypeScript package and, types stripped, into Nunjucks by
  `bin/sync-shared-modules`. Blazor has a C# port, `Colors`, checked against 220 colours the TypeScript module computes.
- Blazor deviations: one small key listener installed through `IJSRuntime` `"eval"` (Blazor cannot prevent the browser's own
  ArrowUp, ArrowDown and Enter per key), and no form-reset handling.
- 175 helper packages, 192 subprojects.

## International Patient Summary, catalog 632 — 2026-11-15

- **Added:** `international-patient-summary` and `international-patient-summary-section` in all nine catalogs (Web Components 597),
  from research into the IPS viewer ([spec/healthcare-ui](spec/healthcare-ui/index.md), item 21). The root is an `<article>`
  with a `banner` slot, a contents `<nav>`, the sections and a `details` slot; a section is a `<section>` named by its heading,
  with `data-section`, `data-code` (LOINC), `data-status`, `data-required`, its status words and the author's narrative in a
  `<details>`.
- Structure only: Lily parses no FHIR. The root takes its sections as plain data, and for each required section the list lacks
  (medication summary, allergies, problem list) adds that section with the consumer's heading and `omittedLabel`, after the given
  sections, with a contents link, so a missing required section is never silently absent.
- `idPrefix` on both components (and `ipsSectionId`, `ipsContents`), default `international-patient-summary`: section ids are
  `{idPrefix}-{key}`, so two summaries on one page do not share ids.
- `shared/ips-sections.ts`: the sixteen IPS 2.0.1 sections with their LOINC codes and levels, and `ipsContents()`; exported by the
  TypeScript catalogs, ported to Blazor (`IpsSections`) and Nunjucks.

## Light and dark must pass — 2026-11-15

- **Changed:** the theme contrast gate in `bin/test` (`bin/check-theme --contrast --gate`) now holds only the `light` and `dark`
  themes to AA text contrast and a 3:1 focus ring. Every other theme is one a person chooses for themselves, so its pairs below AA
  are reported, never gated ([spec/theme](spec/theme/index.md)). Today all 63 themes pass.

## Svelte colour picker — 2026-11-15

- **Added:** `@lilydesignsystem/svelte-color-picker` 0.1.0, a new helper package (Svelte only so far): recent colours, a
  separator, a palette of 8 rows of 10 swatches with a Transparent button, a separator, and entry by hex, CSS (X11) colour name,
  and HSL, HSB, RGB and CMYK groups. Swatches are native radios (Up and Down move a palette row); every word is in `labels`; no CSS.
  168 helper packages, 185 subprojects.

## Radio groups replace the pickers, catalog 630 — 2026-11-15

- **Added:** fourteen components in all nine catalogs: `red-amber-green-`, `red-orange-yellow-green-blue-`, `five-face-rating-`,
  `five-star-rating-`, `net-promoter-score-`, `color-` and `emoji-character-radio-group`, each with its `-radio-input`. A group is a
  `<fieldset role="radiogroup">` holding the consumer's radios; an input is a native `<input type="radio">` named by `aria-label`.
- Each value input exposes `data-value`; `color-radio-input` takes a required `color`, exposed as `data-color` and the
  `--color-radio-input-color` custom property, and submits the colour unless given a `value`.
- **Removed (breaking):** the thirteen components the radio groups replace: `color-picker`, `color-picker-button`,
  `emoji-character-picker`, and `five-face-rating-`, `five-star-rating-`, `net-promoter-score-`, `red-amber-green-` and
  `red-orange-yellow-green-blue-picker`, each with its `-button`. Use the matching `-radio-group` and `-radio-input`. Catalog 630
  (Web Components 595).
- **Changed:** the 63 themes style the new groups where they styled the pickers, and draw `color-radio-input` as a swatch from its
  custom property, with a ring when checked. The composed rating pages in every example app use the radio groups.

## Release — 2026-11-14

tasks.md P28-T1. The healthcare components (Phase 27) and the record lists (Phase 28) on npm and NuGet.

- `svelte-headless`, `react-headless`, `vue-headless`, `nunjucks-headless` and `LilyDesignSystem.Blazor.Headless` 0.9.0;
  `angular-headless` 0.10.0; `html-headless` 0.11.0; `web-components-headless` 0.10.0.
- `alpine-headless` 0.1.0, its first release: `bin/publish-headless` now publishes it.
- `picker-bar` 0.6.0 in all eight catalogs (search optional).
- **Fixed before release:** the generated package indexes of the four TypeScript libraries now export `clinical-format`; a
  hand edit in Phase 27 would have been dropped by the publish build.

## Result statuses and quantity comparators — 2026-11-14

- **Added:** `observation-view` takes FHIR's `amended`, `corrected`, `cancelled` and `entered-in-error`, and `masked` (withheld for
  privacy). A cancelled or masked result shows its words instead of a value; an amended, corrected or entered-in-error one shows the
  value with its words beside it (tasks.md P28-T5).
- **Added:** the healthcare guide maps FHIR to Lily (IPS sections to components, FHIR codes to Lily values) and documents coded values; `/patient-summary` shows codes on request (P28-T8, P28-T9).
- **Changed:** `picker-bar` in all eight catalogs renders search only when `labels.search` is given, so a client-side app can leave it out (P28-T7).
- **Added:** `medication-view` takes `dosageText`, the dose as free text (FHIR `Dosage.text`), as a `-dosage` part (P28-T6).
- **Added:** `formatQuantity(value, unit, locale, comparator?)` keeps FHIR's `Quantity.comparator`: "<5 mmol/L", never "5 mmol/L"
  (P28-T4); the same in the C# port.

## Record lists, catalog 629 — 2026-11-14

tasks.md P28-T2 and P28-T3, from the International Patient Summary review in [spec/healthcare-ui](spec/healthcare-ui/index.md).

- **Added:** `record-list`, `medication-record-list`, `problem-record-list`, `immunization-record-list`, `procedure-record-list` and
  `device-record-list`, each with its `-item`, in all nine catalogs (Web Components 594). Every list shares one status contract:
  `known`, `none-known`, `not-recorded`, `unavailable` and the new `omitted`, a required section the document leaves out; for any but
  `known`, the consumer's words are the list's one item, so it is never blank.
- **Added:** each item carries its FHIR statuses as `data-*` with the consumer's words (a problem's clinical and verification status, a
  medicine's statement status, an immunization's dose and lot), and dates as `<time datetime>`.
- **Changed:** `allergy-record-list` gains `omitted`; `allergy-record-list-item` gains `criticality` (apart from a reaction's
  `severity`), `clinicalStatus`, `verificationStatus`, `typeLabel` and `categoryLabel`.
- **Changed:** `/patient-summary` in the SvelteKit app uses the medication, allergy and problem record lists.

## Allergy list renamed — 2026-11-14

- **Changed:** `allergy-list` and `allergy-list-item` are now `allergy-record-list` and `allergy-record-list-item` (`AllergyRecordList`,
  `AllergyRecordListItem`) in all nine catalogs, with their class hooks (`allergy-record-list-status`, `allergy-record-list-item-substance`, …),
  the first of the record lists planned in tasks.md P28-T3. Neither was published under the old name.

## Healthcare guide on the website, in 64 languages — 2026-11-14

- **Added:** the healthcare adopter guide as a site page, `/patterns/healthcare/`, from `docs/patterns/healthcare/index.md`, with
  translations into the site's 63 other languages. Every translation is an **unreviewed machine draft** and says so at the top,
  linking the English page as the authoritative version; clinical wording needs a fluent clinician's review before anyone relies
  on it. The seven healthcare component pages link to it.
- **Added:** Phase 28 in `tasks.md`, lessons from the International Patient Summary viewer specification.

## Body map and numeric rating scale, catalog 617 — 2026-11-14

tasks.md P27-T11 and P27-T12, on the maintainer's approval, from [spec/healthcare-ui](spec/healthcare-ui/index.md).

- **Added:** `body-map` in all nine catalogs: a fieldset with the consumer's drawing (`aria-hidden`) and a checkbox per region,
  submitted with the form; a click on a `data-region` shape toggles it where script runs.
- **Added:** `numeric-rating-scale-picker` in all nine catalogs: native radios from `min` to `max` (0 to 10), the consumer's
  anchor words linked to the end radios.
- **Added:** five clinical example pages in the SvelteKit app (P27-T9) and `docs/patterns/healthcare/index.md` (P27-T10).
- **Changed:** `five-face-rating-picker` says it is not a pain scale.

## Healthcare display components, catalog 615 — 2026-11-14

tasks.md P27-T1 to P27-T8, from [spec/healthcare-ui](spec/healthcare-ui/index.md).

- **Added:** seven components in all nine headless catalogs (Web Components now 580 of 615): `observation-view` (a result with
  unit, FHIR interpretation flag in words, reference range, and distinct not-recorded and unavailable states), `allergy-list`
  and `allergy-list-item` (a status that is never blank), `medication-view` (consumer-marked tall man letters, nothing truncated),
  `decision-support-card` (the CDS Hooks card; dismissing asks for a reason when reasons are offered), `early-warning-score-view`
  (display only) and `age-view`.
- **Added:** `shared/clinical-format.ts` — `formatQuantity` (no trailing zero, a leading zero, grouping, a no-break space before
  the unit), `ageParts` (the NHS Common User Interface age bands) and `toIsoDuration` — exported by the Svelte, React, Vue,
  Angular and Web Components libraries and Alpine, with a C# port (`ClinicalFormat`) in Blazor.
- **Added:** `warnMissingProp` development warning; the patient banner rules (two identifiers, a deceased state in words, words
  for missing values, nothing truncated) and the SvelteKit `/patient-banner` page with `e2e/patient-banner.spec.ts` at 320px.
- **Changed:** `bin/check-port-logic` ignores a Svelte effect that only raises development warnings; the Angular prerender test
  reads the catalog count from `components.tsv`.

## A receipt gate on local publishes — 2026-11-10

tasks.md P24-T5, the maintainer's choice. **Added:** `bin/ci --full` writes `.ci/receipt.json` (git-ignored), and
`bin/ci --verify-receipt` checks it. **Changed:** a real `bin/publish-helpers` or `bin/publish-headless` run outside CI refuses
unless the receipt is for HEAD, from a clean tree that is still clean, with every job passing (`consumer-smoke` may be
skipped). `LILY_PUBLISH_WITHOUT_RECEIPT=1` overrides with a warning; `--dry-run` and `publish.yml` are not gated.

## A pre-push hook — 2026-11-10

tasks.md P24-T3. **Added:** `.githooks/pre-push`, which runs `bin/ci --fast` before every push, and `bin/setup-hooks` to opt in
(`--undo` to opt out). `git push --no-verify` skips it once.

## `bin/ci`: the CI gate on the maintainer's machine — 2026-11-10

tasks.md P24-T2, from [spec/local-ci](spec/local-ci/index.md).

- **Added:** `bin/ci --list | --job <name> [matrix value] | --fast | --full`, one function per job in `.github/workflows/ci.yml`,
  ending with a table of step, result and seconds.
- **Changed:** `ci.yml` calls `bin/ci --job <name>` for every job and keeps only the setup, so the local and GitHub runs cannot
  drift.

## `editable` is a `<div>` holding a native button — 2026-11-10

tasks.md P25-T30, the maintainer's decision.

- **Changed (breaking):** `editable` renders a stable `<div class="editable">` root in all nine catalogs. In display mode it holds
  a native `<button type="button" class="editable-button">` named "value, label", and in edit mode an
  `<input type="text" class="editable-input">`. Before, the root was a `<span role="button">` or the `<input>`, so the class and
  passed-through attributes moved between two elements; the `role`, `tabindex` and custom Enter and Space keys are gone, and
  `disabled` disables the button. Nunjucks, which rendered a `contenteditable` `<span role="textbox">`, follows the contract now.
- **Fixed:** focus moves to the field on edit and back to the button on confirm or cancel in every catalog; Svelte, React, Vue
  and Angular left it on the removed element. `bin/check-html-tags.allow.json` loses its seven `editable` entries.

## Timers and counters stop chattering; Blazor's wheel picker gets a module — 2026-11-10

tasks.md P26-T8 to P26-T10, from the animated-text rule in `AGENTS/accessibility.md`. Done at the maintainer's request.

- **Changed (breaking):** `timer` is no longer `aria-live="polite"` in any catalog. `role="timer"` is `aria-live="off"` by
  default because a value that changes every second floods a screen reader; announce milestones in a separate `role="status"`.
- **Changed (breaking):** `character-counter` and `text-area-input-with-character-counter` no longer announce every keystroke.
  The visible count is `aria-hidden`, and a visually hidden `role="status"` takes the same text once typing pauses
  (`announceDelay`, default 1000 ms), as GOV.UK's character count does. The counter's root loses `role` and `aria-live`; its
  `label` names the status. In Nunjucks the composite's `<output>` is a `<span>`, `for` renders as `data-for`, and
  `widget-init.js` now keeps both counters up to date.
- **Fixed:** the HTML composite's script did not parse, so its counter never moved; the canonical demos for both counters are fixed.
- **Added:** Blazor's `WheelPicker` loads `WheelPicker.razor.js` once interactive: the handled keys no longer scroll the page, the
  chosen option is re-centred, a horizontal wheel's arrows swap right-to-left, scrolling chooses, and a form reset restores it.

## Scrolling a wheel picker chooses — 2026-11-10

tasks.md P26-T1, the main finding of [spec/detent-lessons](spec/detent-lessons/index.md).

- **Changed:** turning a `wheel-picker` with a mouse wheel, a touch or the scroll bar, and letting it settle, now chooses the
  enabled option nearest the middle, and reports it once; before, scrolling only moved the view, so the centred option was not
  the value. A scroll with no gesture before it chooses nothing. In every catalog with script; not Blazor.
- **Added:** `wheelIndexNearest` and `watchWheelScroll` in `shared/wheel-picker.ts`.
- **Fixed:** the `/time-wheels` demo's readout froze in WebKit after a form reset, because a reset also resets an `<output>` in
  the form; it now sits outside the form.

## Wheel picker lessons from detent — 2026-11-10

From [spec/detent-lessons](spec/detent-lessons/index.md), tasks.md P26-T2 to P26-T7, done at the maintainer's request.

- **Fixed:** in the 63 themes the first and last options of a `wheel-picker` can rest in the centre (two rows of block padding,
  five rows of at least 44px), and the list is `position: relative`, so the centring that measured an option's `offsetTop` from the
  wrong element now measures from the list. Centring now scrolls by the distance between the two middles in every catalog.
- **Fixed:** a disabled `wheel-picker`'s hidden input was submitted; it is disabled with the picker in all nine catalogs. Form reset
  puts the picker back to its first value in every catalog but Blazor (it was handled only in Angular and the HTML script). Alpine's
  snippet gains the hidden input it lacked.
- **Added:** `orientation` (`"vertical"` by default, or `"horizontal"`: ArrowLeft and ArrowRight, swapped right-to-left except in
  Blazor) and `form` on `wheel-picker`, with `wheelMoveKey` and `isWheelRtl` in `shared/wheel-picker.ts` and a horizontal layout in
  the themes.
- **Added:** an opt-in drum, `.wheel-picker-drum`, in the 63 themes: CSS scroll-driven animation, `transform` only, nothing under
  reduced motion.
- **Added:** the several-wheels pattern in `AGENTS/components.md`, with `/time-wheels` in the SvelteKit app; the animated-text rule in
  `AGENTS/accessibility.md`. `date-time-picker` keeps native `<select>` time controls, with the reason in its spec.

## `date-field` asks for a date in three parts — 2026-11-09

The maintainer took the recommendation. Its catalog description, "a structured field for entering date components", and its own "When to Use" asked for separate day, month and year fields; Svelte, React, Vue, Angular, Blazor, HTML and Web Components rendered one `<input type="date">`, which is `date-input`. Breaking in every catalog.

- **Changed (breaking):** `date-field` is a `<fieldset>` named by its `<legend>` (`label`), holding three labelled text fields (`inputmode="numeric"`) for the day, month and year, with the description and the error linked from the fieldset by `aria-describedby` and `aria-invalid` on each part while an error shows. All nine catalogs.
- **Added:** `dayLabel`, `monthLabel` and `yearLabel` (required, no default: the words are the consumer's), `order` (`"ymd"`, the ISO 8601 order, by default; `"dmy"`, `"mdy"`), `name` (the parts are `{name}-day`, `-month`, `-year`, so a server-rendered form submits without script) and `autocomplete: "bday"` (WCAG 1.3.5). `value` stays two-way: `YYYY-MM-DD` once all three parts are filled, `""` before; a new `value` fills the parts, and a form reset puts the first one back.
- **Changed (breaking):** Nunjucks, which already rendered three parts, takes `label` (or `legend`), `value`, `order`, `description` and `error`, and drops its wrapper `<div>`s and `-part` classes for the `date-field-day`, `-month` and `-year` classes the other catalogs use. `bin/check-html-tags.allow.json` loses its last Nunjucks root entry (11 → 10).

## Nunjucks follows Svelte on fifteen more components — 2026-11-09

The maintainer took the recommendations. Breaking for Nunjucks callers: several macros change their params.

- **Changed (breaking):** `menu` and `context-menu` are a `<div role="menu">`, and their items a `<div role="none">` holding the `<button role="menuitem">`, not `<ul>` and `<li>`.
- **Changed (breaking):** `currency-input`, `measurement-instance-input`, `measurement-system-input` and `measurement-unit-input` are a bare `<input type="text">`, as Svelte renders them: `currencySymbol`, `units`, `systems`, `unit`, `inputLabel`, `selectLabel`, `min`, `max` and `step` are gone (the consumer puts a symbol or unit beside the field).
- **Changed (breaking):** `dial` is a `<div role="slider">` with `aria-valuenow`, not a native range: `widget-init.js` gives it the arrows (Shift ten), Home and End, and a hidden input carries the value when `name` is given.
- **Changed (breaking):** `expander` is a `<div>` with a `<button aria-expanded>` and a labelled region, not `<details>`, and takes `label` and `expanded` for `summary` and `open`. Its English "More" default is gone. `widget-init.js` toggles it.
- **Changed (breaking):** `qr-code-image` is a `<div role="img">` named by `label` (its `<img>` presentational), `sparkline` a `<span role="img">` around an `aria-hidden` SVG, `select-with-extras` a `<div>` holding the `<select>` (with `before` and `after`), `tag-group` a `<div role="group">` of tags (no `<li>`), and `tile` a `<div>` whose heading is the link when `href` is given, not an `<a>` around the whole tile.
- **Fixed:** the `expander` usage in its docs passed `summary`, a prop no catalog has; it is `label`. `bin/check-html-tags.allow.json` loses 15 entries (26 → 11), and the Nunjucks ARIA baseline 9.

## `caption` is a `<figcaption>`, `tree-menu` a `<ul>` — 2026-11-09

The maintainer took the recommendations.

- **Changed (breaking):** `caption` is a `<figcaption>`, as Svelte, React, Vue and Angular rendered it, in Blazor, HTML, Web Components, Nunjucks and Alpine too (they rendered a table `<caption>`). It names its `<figure>`; a table's caption is the table's own `<caption>` (the Nunjucks table macro's `caption` param). Blazor and Nunjucks lose `label`, and Nunjucks loses `as`. Its catalog description is now "a caption for a figure element".
- **Changed (breaking):** `tree-menu` is a `<ul role="tree">`, as Alpine rendered it, in Svelte, React, Vue, Angular, Blazor, HTML and Nunjucks: its own usage puts `<li role="treeitem">` items in it, which a `<div>` cannot hold. Web Components keeps the element itself as the tree, its documented limit for list roots.
- **Fixed:** `bin/check-html-tags.allow.json` loses 6 entries (32 → 26).

## Ports follow Svelte on nineteen roots — 2026-11-09

Svelte is canonical, and these sixteen macros rendered the same role on a different element. Breaking for consumer CSS that selects the element; selectors on the class keep working.

- **Changed (breaking):** `carousel`, `file-manager` (`<div role="region">`, not `<section>`), `tour` (`<div role="dialog" tabindex="-1">`, not a `<section>` with no role), the eight `mockup-*` (`<div role="img">`, not `<figure>`), `character-counter` (`<span role="status">`, not `<output>`), `tooltip` (`<div role="tooltip">`), `tree-list` (`<ol role="tree">`), `place` (`<article>`, not `<address>`) and `separator` (always `<hr role="separator">`, with `aria-orientation="vertical"` when vertical, not a `<div>`).
- **Fixed:** the Nunjucks stories show the markup the macros render, including the twelve components changed earlier today. `bin/check-html-tags.allow.json` loses 16 entries (51 → 35).
- **Changed (breaking):** `avatar-text` is a `<span>` in HTML and Alpine, and Blazor `signature-pad` a `<div>` around the consumer's drawing surface rather than a `<canvas>` itself, as Svelte renders them. The allow-list loses 3 more (35 → 32); `tree-menu` in Alpine now says why it stays.

## Twelve more components agree on their root element — 2026-11-09

The maintainer's decision, as in the earlier round: where Svelte and the contract disagreed, follow the element that carries the meaning. Breaking for consumer CSS that selects the element (`ol.document-list`, `span.hint`, `section.care-card`); selectors on the class keep working.

- **Changed (breaking):** `care-card` is a `<div role="group">` named by its heading, not a `<section>` region, so a page of cards does not flood the landmark list (all nine catalogs).
- **Changed (breaking):** `image` is always a bare `<img>`; its `caption` prop is gone. For a caption, wrap it in `figure` with a `caption` (Svelte, React, Vue, Angular, Web Components).
- **Changed (breaking):** `footnote` is a `<span role="note">`, not an `<aside>` landmark, and is no longer named by its id (`aria-label="fn-1"` named nothing); Angular and Blazor lose `label`. The Nunjucks macro, which rendered the `<sup>` reference instead, now renders the note itself and takes `id`, `text` or `html`.
- **Changed (breaking):** Angular, Blazor, HTML, Nunjucks and Alpine follow Svelte where they differed: `avatar` and `measurement-unit-view` are `<span>` (the Nunjucks unit is an `<abbr title>` inside it), `document-list` and `section-list` `<ul>`, `error-message` and `hint` `<p>`, `timer` `<time role="timer">`, and the two callouts `<aside>`.
- **Fixed:** the twelve contracts' "HTML tag" lines say what ships. `bin/check-html-tags.allow.json` loses 53 entries (104 → 51), and the Nunjucks ARIA baseline one. The docs-site pages for the twelve are rendered from their docs.

## `bin/check-html-tags` reads a `baseClass` prop — 2026-11-09

- **Fixed:** `bin/check-html-tags` found no root for `icon-button` and `listbox`, whose base class is a prop (`baseClass`, Angular's `input<string>(…)`, Blazor's `BaseCssClass`) so the pickers can replace it, and the allow-list held eight "unreviewed" entries for them. It now follows the prop to the root, and treats Vue's `<component :is>` as dynamic: the eight entries are gone, and the three left for `listbox` (Angular's `as="ul"` branch, Blazor's and Nunjucks' fixed `<ul>`) say why.
- **Fixed:** the `listbox` contract lists the eleven props it lacked (`as`, `baseClass`, `navigation`, `activeIndex`, `clamp`, `typeahead`, `pageSize`, `onActivate`, `onEscape`, `onTabOut`, `ref`).

## `mutually-exclusive` is removed — 2026-11-09

- **Removed (breaking):** `mutually-exclusive`, from all nine catalogs (published in 0.8.0), the eight example apps, the docs site, the 63 themes and the CSS template. Its contract promised a group of checkboxes where checking one unchecks the others, with `value` and `onChange`; no catalog implemented it, and every one rendered a labelled `<fieldset>`. That behaviour is not a WAI-ARIA APG pattern, and a screen reader does not announce the box that was unchecked. Use `radio-group` with a "None" option for one choice or none, a single `checkbox-input` for yes or no, or `fieldset` for a labelled group. The catalog is now 608 components, and Web Components 573 (tasks.md P25-T28).

## Cheaper, quieter CI runs — 2026-11-09

- **Changed:** a newer push to a branch or pull request cancels the CI run it supersedes, every job has a `timeout-minutes` (about three times its usual duration), and a push that changes only Markdown skips the ten test jobs. `verify`, `eslint` with `format:check`, and spell check still run on every push (tasks.md P24-T4).

## Seven components agree on their root element — 2026-11-09

The maintainer's decision: where a component's contract and Svelte disagreed on the root, follow the element that carries the meaning. Every catalog now renders the same root. Breaking for consumer CSS that selects the element itself (`article.card`, `section.panel`, `div.call-to-action`); selectors on the class keep working.

- **Changed (breaking):** `card` is a `<div>`, with `role="group"` when a `label` names it, not an `<article>` (Svelte, React, Vue, Web Components; HTML and Nunjucks had `role="region"` or a `<section>`). Pass `role="article"` for a card that stands alone.
- **Changed (breaking):** `panel` is a `<div role="group">` named by its label, not a `<section>` region (Svelte, React, Vue, Web Components, HTML, Nunjucks), so a page of panels no longer floods the landmark list.
- **Changed (breaking):** `accordion-list` is an `<ol>` and `accordion-list-item` an `<li>` holding the `<details>` (Svelte, React, Vue; Web Components and HTML for the list), as Angular, Blazor and Nunjucks already rendered. Screen readers announce how many sections there are. `open` stays two-way; Vue's now updates when the user toggles. The Nunjucks list takes `label`.
- **Changed (breaking):** `address-input` is a `<div role="group">` named by `label`, holding the consumer's labelled fields, in Angular, Blazor and Web Components, as the other catalogs already were. Those three lose `value`, `required`, `disabled` and `autocomplete`: each field inside carries its own. The contract records it as the one `-input` whose root is not an `<input>`.
- **Changed (breaking):** `call-to-action` is the `<a>` (with `href`) or `<button type="button">` itself in Angular, Blazor, HTML and Nunjucks, with no wrapper `<div>`. The Nunjucks macro takes `href`, `label`, `disabled` and `text`, not `heading` and a region.
- **Changed:** `mutually-exclusive` is a `<fieldset>` in Angular and Blazor, and `video-player` a `<figure>` with its caption as `<figcaption>` in Angular, Blazor and HTML, as the other catalogs were.
- **Fixed:** the seven contracts' "HTML tag" lines and prose now match what ships. `bin/check-html-tags.allow.json` loses 35 entries, `bin/check-aria-baseline.allow.json` 8, and the Angular, Nunjucks and Web Components ARIA baselines 7, 3 and 1. The docs-site pages for the eight components are rendered from their docs.

## List items carry no `label` — 2026-11-09

- **Fixed:** `document-list-item` and `section-list-item` no longer render an `aria-label` on their `<li>` in React, Vue, Blazor, HTML, Web Components, Nunjucks and Alpine. A name on the list item replaced the link text a screen reader announces. Svelte, which is canonical, already rendered none; its `label` prop on these and `description-list-item`, which did nothing, is gone, as are the three `bin/check-port-logic.allow.json` entries for it.
- **Added:** Vue and Web Components `section-list-item` take `current`, rendered as `data-current`, as the other catalogs do.
- **Fixed:** the `description-list-item` and `document-list-item` contracts described props no catalog has (`term`/`description`; `title`, `href`, `type`, `size`, `modified`); they now describe the children every catalog takes. The docs site's `status-tag` page is rendered from its docs again, not from the old `tone` prose.

## `toggle-button` is a toggle button, not a switch — 2026-11-09

- **Changed (breaking):** `toggle-button` renders a native `<button>` with `aria-pressed` and no `role`, the WAI-ARIA toggle button pattern, in Svelte, React, Vue, Angular, Blazor, HTML and Web Components, as Nunjucks and Alpine already did. It had `role="switch"` and `aria-checked`, the same as `switch-button`. Screen readers now announce "toggle button, pressed" instead of "switch, on"; consumer CSS or tests that select `.toggle-button[aria-checked]` or `[role="switch"]` must move to `[aria-pressed]`. The `pressed` prop is unchanged.
- **Fixed:** the themes' unpressed look for `toggle-button`, which reads `aria-pressed`, now applies in every catalog.
- **Removed:** the themes' `.switch-button[aria-pressed="true"]` selector, which matched nothing: `switch-button` keeps `role="switch"` and `aria-checked`, for on/off settings.

## Status tags take `type`, and the themes colour them — 2026-11-09

- **Fixed:** the 63 themes coloured `.status-tag[data-status]`, which no catalog rendered, so status tags were never coloured. They now colour `.status-tag[data-type]`, as on `alert`, `badge` and `banner`.
- **Added:** `status-tag` takes `type` (`"default"`, `"info"`, `"success"`, `"warning"`, `"error"`, default `"default"`), rendered as `data-type`, in React, Vue, Blazor, HTML, Nunjucks and Alpine, as Svelte and Angular already did.
- **Changed:** the Web Components `<lily-status-tag>` takes `type` and renders `data-type`, not `data-tone`. It still reads the older `tone` attribute, mapping `neutral` to `default` and `danger` to `error`; consumer CSS written for `[data-tone]` must move to `[data-type]`.
- **Fixed:** the `status-tag` contract described `tone` and a required visible `label`; it now describes `type`, and `label` as the optional hidden text every catalog implements.

## Checks read code after a `/*` in a comment — 2026-11-08

- **Fixed:** `bin/check-class-names`, `bin/check-html-tags`, `bin/check-port-parity`, `bin/check-port-logic` and `bin/check-worldwide` no longer treat code as a comment when a line comment contains `/*` (such as `accept="image/*"`). `bin/check-port-logic` now compares 10 more Svelte props.
- **Fixed:** Angular `file-input` takes `accept` and `multiple`, as Svelte does; the check had not seen them.

## Components build no English around a value — 2026-11-08

- **Fixed:** `tour-list-item` in Svelte, React, Vue and Web Components no longer names a step `"{label} (Step N of M)"` in English. Pass `stepTemplate` (`step-template`), such as `"{label} (Step {step} of {total})"` in the page's language, as Angular and Blazor already did; without it the name is `label`.
- **Fixed:** `text-area-input-with-character-counter` no longer defaults to English (`"{count} of {max} characters"`) in Svelte, React, Vue, Web Components, HTML and Nunjucks: the default is `"{count} / {max}"`, and Nunjucks takes `counterTemplate`. Pass your own words as `counterTemplate`.
- **Added:** `bin/check-built-english`, in `bin/test`, fails when a headless component builds English around a value.
- **Fixed:** `file-upload` in Svelte, React, Vue and Web Components no longer announces `"N file(s) selected"` in English. Pass `selectedLabel(count)`, with plural forms in the consumer's language, as Angular and Blazor already did; without it the live region stays empty. Consumers that relied on the English text must now pass these props.

## Ports render Svelte's data-* state — 2026-11-08

- **Fixed:** 70 `data-*` attributes Svelte renders were missing from a port, so a theme or consumer CSS reading them saw nothing: the fixed ones on `do-list-item`, `dont-list-item` and the `medical-banner-box` family, the HTML and Alpine snippets' state attributes, and Nunjucks and Blazor props.
- **Added:** Nunjucks `badge`, `banner` and `medical-banner` take `type`; `beach-ball` `active`; `field` `required`; `file-upload` `fileCount`; `task-list-item` `checked` and `disabled`. Blazor gains `Badge.Type`, `BeachBall.Active`, `Current` on the breadcrumb, section and step list items, `StepList.Current`, `FeatureCard.ImagePosition`, `FlexStack.Direction`, `InfoState.Level`, `Masonry.Columns`, `DownloadButton.FileFormat` and `FileSize`, and `Affix.OffsetTop` and `OffsetBottom`.
- **Fixed:** the Nunjucks `character-counter` no longer writes English ("12 of 200 characters"): it shows `12 / 200`, as Svelte does, or the consumer's `text`, and renders the count, limit and over-limit state.
- **Fixed:** Blazor `CharacterCounter`, `FiveStarRatingView`, `FiveFaceRatingView`, `Watermark` and `ContainerWithFluidWidth` were stubs that rendered only their content; they now take Svelte's parameters (`Count` and `Max`, `Value`, `Labels`, `Text`, `ImageUrl`, `Gap`, `Rotate`, `PaddingInline`) and render what Svelte renders. Content passed to them still wins.
- **Added:** `bin/check-port-data-attributes`, in `bin/test`, fails when a port lacks a `data-*` attribute Svelte renders, unless listed with a reason.

## Theme colours that reach their components — 2026-11-08

- **Fixed:** the themes coloured `alert`, `care-card`, `status-light`, `red-amber-green-view` and `red-amber-green-picker-button` through `data-*` attributes no catalog rendered (`data-severity`, `data-urgency`, `data-status`), so none of those colours applied. All 63 themes now use what the components render: `data-type`, `data-variant` and `data-value`.
- **Added:** Blazor `alert` and `care-card` take `Type`, `status-light` takes `Variant`, `red-amber-green-view` takes `Value`; Nunjucks `alert` and `care-card` take `type`; `red-amber-green-view` renders `data-value` in every catalog.
- **Changed:** Nunjucks `care-card` renders `data-type` (`immediate`, not `emergency`) and the Nunjucks RAG macros render `data-value`; `urgency` and `status` still work as params.
- **Added:** `bin/check-theme` rule 17 fails a theme selector on an attribute no component or helper renders.

## Every focus ring reaches 3:1 — 2026-11-08

- **Changed:** in `acid`, `black`, `bumblebee`, `business`, `cmyk`, `cupcake`, `cyberpunk`, `emerald`, `garden`, `pastel`, `retro` and `wireframe`, the focus ring is the primary mixed toward the text colour, because the primary alone was too close to the page to see (as low as 1.25:1). Every ring now reaches 3:1 on both page surfaces (WCAG 1.4.11).
- **Changed:** the two NHS Wales themes keep DHCW's yellow ring and draw a 2px dark line inside it, as GOV.UK draws a focused input: the yellow alone was 1.2:1 on white. Buttons and links keep the yellow block.
- **Added:** `bin/test` fails when a theme's focus ring is below 3:1 (`bin/check-theme --contrast --gate`), or when an `outline` is given a colour alone (rule 16).

## Focus rings that draw — 2026-11-07

- **Fixed:** in all 63 themes a focused file-tree item and a picker's keyboard cursor had no ring: `outline: var(--lily-focus-ring)` names a colour alone, which resets the outline style to `none`. Both are `2px solid` now.
- **Added:** the focus-ring contract in `AGENTS/theme.md` and spec/theme: width, offset, colour, the forced-colours fallback, and the WCAG criterion each meets. `bin/check-theme --contrast` reports the ring against the page at 3:1 (report only: 14 themes miss it).

## Identifiers and passwords stay out of spellcheckers — 2026-11-07

- **Fixed:** `password-input-or-text-input-div` set no `spellcheck`, so a revealed password (`type="text"`) reached an enhanced spellchecker, which can send it to a cloud service. It is `spellcheck="false"` in every catalog.
- **Fixed:** the 82 national identifier inputs set `spellcheck="false"` in every catalog (only Nunjucks did), and six Blazor ones gain `autocomplete="off"`. `bin/check-identifier-inputs`, in `bin/test`, keeps both.
- **Added:** a Security and privacy section in the docs of the 164 identifier components, `password-input`, `password-input-or-text-input-div`, `one-time-password-input` and `chat-composer`: logging, autocomplete, storage, masking.

## The theme contrast table is published — 2026-11-07

- **Added:** `docs/theme-contrast.md` and the docs site's `/theme-contrast` page: every text pair in each of the 63 reference themes, with its WCAG 2 ratio and whether it meets AA and AAA. All 756 pairs meet AA; 487 meet AAA. `bin/generate-theme-contrast` writes them, and `bin/test` fails when they are stale.

## Ports catch up with Svelte's roots — 2026-11-07

- **Fixed:** 53 root roles and ARIA attributes in Nunjucks, HTML and Blazor now match what Svelte renders and the contract says, among them `care-card`, `resizable`, `floating-panel` and `medical-banner-box-for-danger` as regions, `warning-callout` as an alert, `timeout-dialog` as an alertdialog, `timer` as a timer, HTML `notification` and `progress-spinner` as status, and HTML `time-picker-input` without its stray `role="radiogroup"`.
- **Changed (breaking):** Nunjucks `organization` and `person` are `<article>`s, HTML `slider` is an `<input type="range">`, Nunjucks `tour-list-item` takes a `label` and hides a step that is not current, and Nunjucks `text-input-with-search` takes `inputLabel` for its input, `label` now naming the search landmark too.
- **Changed (breaking):** `tour-list-item` drops `role="group"` and `aria-roledescription="step"` in every catalog and the contract: an `<li>` with a group role is no longer a list item, so its tour list failed axe's `list` rule. Each step stays a list item, named by its `aria-label`.
- **Added:** Blazor `*-picker-button`s take `Value`, `Selected` and `Disabled`; Blazor `progress-circle` takes `Value`, `Min` and `Max`; Blazor `overlay-container` takes `Open`.

## emoji-character-picker is a group — 2026-11-07

- **Changed (breaking):** `emoji-character-picker` is a `<div role="group">` named by `label` in every catalog, holding the consumer's emoji buttons. It was `role="grid"` with no keys, which promised arrow-key cell navigation, and in Nunjucks a `role="dialog"` hidden by default; the Nunjucks `open` param is gone. Give each emoji button its own `aria-label`.

## The rating pickers are native radios everywhere — 2026-11-07

- **Changed (breaking):** in Nunjucks and Web Components, `five-star-rating-picker`, `five-face-rating-picker` and `net-promoter-score-picker` render a `<fieldset role="radiogroup">` of native radios, as the other seven catalogs do, instead of taking `*-picker-button` children. Nunjucks takes `starLabels` / `labels`, `value`, `name` and `disabled`; Web Components the same as attributes (`label-1` …), or the `starLabel` and `labels` properties.
- **Changed:** `net-promoter-score-picker` is a `<fieldset>` in Angular, Blazor and HTML too, and its contract says so. HTML's had no radios at all.

## The status pickers are radio groups — 2026-11-07

- **Changed (breaking):** `red-amber-green-picker` and `red-orange-yellow-green-blue-picker` are a `<fieldset role="radiogroup">` of native radios in every catalog, as `five-star-rating-picker` is. Svelte, React, Vue, Angular, Blazor and Alpine rendered a `<select>`; HTML, Nunjucks and Web Components a `role="radiogroup"` of buttons, HTML's with no keys. The radios give the keys, form submission and form reset.
- **Changed (breaking):** each option's text comes from a required `statusLabel(status)` (Blazor `StatusLabel`, Nunjucks `statusLabels`, Web Components `{status}-label` attributes or a `statusLabel` property). Svelte, React and Vue hardcoded "Red", "Amber" and "Green"; Angular's and Blazor's `redLabel`/`RedLabel` and the rest are gone. Without a label an option shows its value.
- **Changed:** the Nunjucks `*-picker-button` macros no longer default their text to English.

## The table grids have their keys — 2026-11-07

- **Added:** `data-table`, `calendar-table`, `gantt-table`, `calendar-year-table`, `calendar-month-table`, `calendar-week-table` and `calendar-day-table` are interactive: arrows, Home, End, Ctrl+Home, Ctrl+End, PageUp, PageDown, Enter, F2 and Escape, with one tab stop, in all nine catalogs, from `attachGrid` in `shared/widget-keys.ts`, as `kanban-table` is. `role="grid"` promised these keys and the contracts called the tables passive.
- **Changed:** the `data-grid`, `calendar` and `gantt-chart` helpers set `data-consumer-keys` on the table they compose, since they run their own keys.
- **Changed:** the cells of these tables get `tabindex`: one is `0`, the rest `-1`. A consumer that set its own needs `data-consumer-keys`.

## Nunjucks macros own their keys — 2026-11-07

- **Added:** `autoInit()` from `components/widget-init.js` now wires the keys of `tool-bar`, `dial`, `slider-button`, `pin-input-div`, `tree-menu`, `scroll-bar`, `tile-map`, `wheel-picker`, `horizontal-scroller`, `editable`, `editable-form`, `tour`, `listbox`, `file-tree`, `navigation-menu` overflow, and `color-picker`, `five-star-rating-picker`, `five-face-rating-picker`, `net-promoter-score-picker`, `red-amber-green-picker` and `red-orange-yellow-green-blue-picker` as radio groups. It also runs `chat-composer` (Enter to send, the button following the text, growing rows, a bubbling `stop`) and `show-more`. A consumer that wrote its own keys for these and also calls `autoInit()` should drop one.
- **Added:** `modal` on `dialog`, `alert-dialog`, `file-dialog` and `timeout-dialog`, opened with `showModal()`; `open` on `timeout-dialog`; `active` on `tour`; `editing` on `editable-form`; `step` and `pageStep` on `scroll-bar`.
- **Changed (breaking):** the Web Components `five-star-rating-picker-button`, `five-face-rating-picker-button`, `net-promoter-score-picker-button`, `red-amber-green-picker-button` and `red-orange-yellow-green-blue-picker-button` are `role="radio"` with `aria-checked`, not `aria-pressed`, and their pickers have radio-group keys: one tab stop, and the arrows move, check and wrap.
- **Changed (breaking):** Nunjucks `file-dialog` renders a `<dialog>`, not a `<div role="dialog">`, and `open` sets the `open` attribute, not `hidden`.
- **Changed:** `bin/check-coverage` covers keys in Nunjucks and Web Components, and `docs/aria-assessment.md` counts tested, reasoned and open cells.

## Angular grid cells keep what a consumer sets — 2026-11-07

- **Fixed:** the host bindings added to Angular `kanban-table-td`, `calendar-table-td`, `data-table-td` and `gantt-table-td` on 2026-11-06 ran after a consumer's `[attr.tabindex]`, `[attr.aria-selected]` and `[attr.aria-current]` and erased them, so the Angular `kanban-board`, `calendar` and `gantt-chart` lost their tab stop. An attribute is now written only when its input is given, through `attrWhenSet`.

## kanban-table has grid keys — 2026-11-07

- **Added:** `kanban-table` is interactive: arrows, Home, End, Ctrl+Home, Ctrl+End, PageUp, PageDown, Enter, F2 and Escape, with one tab stop, in all nine catalogs, from `attachGrid` in `shared/widget-keys.ts`. `role="grid"` promised these keys and nothing supplied them.
- **Added:** `data-consumer-keys` on the root turns them off for a consumer running its own. The `kanban-board` helpers that compose `kanban-table` set it.

## Names on elements that cannot take one — 2026-11-07

- **Changed:** `citation` and `review-date` render `label` as hidden text in a `screen-reader-span`, read before the content, as the `-view` components do. `aria-label` on `<cite>` and `<time>` is not reliably read.
- **Changed:** `kbd` and `kbd-shortcut` render `label` as hidden text and hide the visible keys from screen readers, because there the label replaces what is spoken. `kbd` gains a `.kbd-text` wrapper, and Angular and Web Components `kbd` gain `label`.
- **Changed:** `code-block` is `role="region"` when labelled in every catalog, as its contract says. Blazor set the role with no label.
- **Removed:** `label` on `code`. It was never in the contract, and hidden text would land in copied code.

## calendar-range-picker is a group — 2026-11-07

- **Changed:** `calendar-range-picker` is `role="group"`, not `role="application"`, in every catalog. It has no keys of its own, and `application` switches off a screen reader's reading keys, so a static calendar inside it could not be read. Nunjucks was already `group`. A consumer who adds arrow keys puts `role="grid"` on the calendar itself.

## The assessment cannot go stale — 2026-11-06

- **Added:** the axe sweep forces each page's popovers, dialogs, details and hidden panels open, and finds nothing.
- **Changed:** `bin/generate-core` writes `docs/aria-assessment.tsv` and the tables in `docs/aria-assessment.md`, and `--check` fails on drift. Band 1 reads the sweep's allow-list, so the band of unconfirmed contrast is gone.

## Ports are checked against what Svelte renders — 2026-11-06

- **Added:** `shared/aria-baseline.json` records each Svelte root's role and `aria-*` names, and the render sweeps in React, Vue, Angular, Nunjucks and Web Components compare with it, with allow-lists that may only shrink.
- **Fixed:** the eight `mockup-*` components in React and Vue are `role="img"` and take `label`, and `loading` has `aria-live`. Angular gets back `role="list"` on `check-list`, `do-list`, `dont-list` and `task-list`, `role="img"` on `figure`, `role="search"` on `data-filter-form`, `aria-roledescription` on `carousel`, `aria-hidden` on `skeleton` and `avatar-text`, and `aria-live` on `validation-list`, and `calendar-range-picker` and `emoji-character-picker` take the roles Svelte has.
- **Added:** `bin/check-aria-baseline` (in `bin/test`) compares HTML and Blazor roots the same way. The tables, lists and status components in both gain what Svelte has, in Alpine too.
- **Fixed:** the 41 `-view` contracts no longer claim `role="text"`.
- **Fixed:** 35 Nunjucks macros gain what Svelte has on the root: `role="grid"` and `gridcell` on the tables, `role="list"`, `aria-live` on `alert`, `banner`, `notification`, `toast` and `super-banner`, and `role="img"` with `label` on the mockups. `alert` is polite when its role is `status`.

## The key check reads pattern tests — 2026-11-06

- **Fixed:** `bin/check-coverage` did not count a `runPattern` test as sending keys, so 65 allow-list entries were false, and said components such as `splitter` handled no keys. The list falls from 359 to 294.

## Native keys are shown in a browser — 2026-11-06

- **Added:** `e2e/native-keys.spec.ts` in the Nunjucks app sends the keys the contracts say the browser handles, on eight components. jsdom and bUnit do not run them, so these claims had never been tested.

## Colour contrast is settled — 2026-11-06

- **Fixed:** all 609 Nunjucks pages pass axe's contrast rule in the default and dark themes, from 27 and 255 failures, and the sweep now gates both. The app's `--nhsuk-*` tokens follow the theme under `[data-theme]`, and its link rule moved into the `reset` layer so themes win.
- **Fixed in the 63 themes:** `.watermark` styled the wrapper as the overlay, so a watermark's content rendered at 8% opacity; `.split-button-primary` and `.government-banner-toggle` were unstyled; links on government chrome were dark on dark; `.sticky-promo-banner` had no background; and `*-link` components could miss 4.5:1, except in the six themes that set their own link colour (`bumblebee`, `caramellatte`, `fluent`, `wireframe` and the two Wales themes).

## Two links get a target — 2026-11-06

- **Fixed:** Nunjucks and HTML `section-link` and `go-to-top` were `<a>`s with no `href`, so not links. They take `href`, default `#top`, as in Svelte.
- **Changed:** the last 14 placeholder demos in the Nunjucks app hold real content.

## Every component page passes axe — 2026-11-06

- **Added:** `e2e/axe-sweep.spec.ts` in the Nunjucks app runs axe's WCAG 2.2 A and AA rules on all 609 component pages, with an allow-list that may only shrink and is empty. Colour contrast is left out until P25-T9, and popups are not opened yet.
- **Fixed:** 13 demo pages, among them `command`, whose demo put a second search field inside the listbox, and `menu-bar`, whose buttons pointed at menus that did not exist. `tree-link` in the example app has a 24-pixel target.

## Popups and fields are named — 2026-11-06

- **Fixed:** the `contextual-help` panel is named by `label` in all nine catalogs. Nunjucks `date-time-now-input` puts `dateLabel` and `timeLabel` on its inputs, and Nunjucks `cascader` and `tree-select` render `aria-controls` and a panel `id`, so a popup rendered open is valid before any script runs. Pass `id` when a page has more than one.
- **Fixed:** seven Nunjucks demo pages named their fields and popups.

## The tree combobox is its trigger — 2026-11-06

- **Fixed:** `cascader` and `tree-select` put `role="combobox"` on an unfocusable `<div>`. The role, `aria-haspopup`, `aria-expanded`, `aria-label` and a new `aria-controls` are on the trigger button in all nine catalogs.
- **Fixed:** Nunjucks `slider-button` is a `<button role="slider">`, and Nunjucks `chat-list` no longer has `role="log"`, which removed its list semantics; `live` is opt-in and it takes `label`.
- **Breaking:** the two tree comboboxes' `aria-label` and `aria-expanded` move from the root to the trigger, for anything selecting on them.

## No catalog names a generic root — 2026-11-06

- **Added:** `bin/check-generic-names` covers HTML and Blazor, the two catalogs without a rendered `generic-name` test. Its allow-list is empty.
- **Fixed:** the HTML catalog's `table`, `table-head`, `table-body`, `table-foot`, `table-row` and `table-td` were `<div>`s, and so were `currency-input`, the three `measurement-*-input`s, `avatar-image`, `sparkline` and `timer`. Each now has its contract's element, in Alpine too.
- **Fixed:** 25 HTML components have the role Svelte has, or lose a name it does not have. Blazor `card` and `panel` are `role="group"` when labelled, and `theme-provider` loses `Label`.

## status-tag is a static label — 2026-11-06

- **Changed:** `status-tag` has no `role="status"` in any catalog, as its contract and the live-region rule say, and `label` is hidden text in a `screen-reader-span`. To announce a change, wrap it in a live region.
- **Fixed:** `address-input` is `role="group"` in React, Vue, Nunjucks and HTML, and Nunjucks `character` is `role="img"` or `presentation`. The `generic-name` allow-lists are empty in all six catalogs that have the test.

## Angular components take their real props — 2026-11-06

- **Added:** `bin/check-port-logic` compares every Svelte prop with its Angular port. 221 are ported; 14 are listed with a reason.
- **Fixed:** `checkbox-input` had no `checked`; `calendar-table`, `data-table`, `gantt-table` and `kanban-table` lost `role="grid"` and their cells `gridcell`; `five-face-rating-view` and `five-star-rating-view` had the invalid `role="text"`; `image-file-input` bound a value, which a file input rejects; `password-input` forced `autocomplete="off"`.
- **Fixed:** `image`, `hint`, `footnote`, `error-message` and `timer` render their contract's root element, and `caption` a `<figcaption>`. Angular's `generic-name` allow-list is empty.
- **Changed:** `summary-list` is `<dl>` and `summary-list-item` a `<div>` holding `<dt>` and `<dd>`, in the contract and every catalog. Angular, Blazor, HTML and Alpine had `<ol>`/`<li>`.
- **Breaking:** the Angular selector is `div[lily-summary-list-item]` with `term`, and Blazor's `SummaryListItem` takes `Term` for `Label`.
- **Breaking:** Angular `avatar` takes `alt` for `label`, `postal-code-view` takes `text` for `value`, and `image`, `caption`, `section-heading` and `theme-provider` lose `label`.

## Angular buttons can submit — 2026-11-06

- **Fixed:** Angular `button` was hard-coded to `type="button"` with no `disabled`. It now takes `type`, `disabled` and `pressed`.
- **Fixed:** Angular `fieldset` could not render a `legend`. It now takes `legend` and `disabled`, and `form` emits `resetted`.
- **Changed:** the docs no longer call Angular complete: at least 74 of its components are stubs (P25-T15).

## 18 more components stop naming a generic root — 2026-11-06

- **Fixed:** the eight mockups that lacked it are `role="img"`, as their contracts say. `super-banner` is `role="alert"` with `aria-live="assertive"`, and `loading` is `role="status"` with `aria-live="polite"`, so both are announced.
- **Changed:** `avatar-group`, `dial-group` and `diff` are `role="group"`. `tile` and `phase-banner` are `role="group"` with a `label`. `ai-label` is `role="img"`, and so is `flair` with a `label`.
- **Breaking:** `screen-reader-span` loses `label` everywhere: it is hidden text, so its content is the accessible text.

## A test stops new generic names — 2026-11-06

- **Added:** a `generic-name` test in Svelte, React, Vue, Angular, Web Components and Nunjucks renders every component with a `label` and fails on a named `<div>` or `<span>` with no role. Its allow-list holds the 37 known components and may only shrink.
- **Added:** a 10-minute timeout on CI's Playwright install steps, after one hung for 51 minutes.
- `docs/aria-assessment.tsv` is refreshed from a new axe sweep and the current tests.

## 11 more components lose a label their ports added — 2026-11-06

- **Breaking:** `aspect-ratio-container`, `avatar-text`, `byline`, `container`, `content-block`, `description-list-item`, `grail-layout`, `headline`, `hint`, `skeleton` and `watermark` lose `label` wherever a port had added it, matching their contract and Svelte.

## Angular announces alerts — 2026-11-06

- **Fixed:** Angular `alert`, `notification` and `toast` rendered a plain `<div>`, so a screen reader announced nothing. They now match Svelte: `alert` takes `type`, `heading`, `role` and `live`, and `notification` and `toast` take `urgent`.
- **Fixed:** Angular `progress-bar` and `progress-circle` are `role="progressbar"` and take `value`, `min` and `max`.

## 24 Angular components get back a dropped role — 2026-11-06

- **Fixed:** 24 Angular components render the fixed role Svelte has, among them `warning-callout`, `timer`, `progress-spinner` and `status-light`.
- **Known gap:** 100 components were open before this fix, 71 of them in Angular. At least 81 Angular components are stubs with no input beyond `label` and `className` (P25-T15).

## Nine more components become a named group — 2026-11-06

- **Changed:** `addressograph-box`, `answer`, `banner-box`, `clamp-text`, `comment`, `draft`, `medical-banner-box`, `question` and `split-view` render `role="group"` with a `label`, so the name is valid. Without one they have no role. A consumer who sets `aria-label` directly also passes `role`.
- 68 of the 91 components that name a generic root are left (P25-T14).

## Seven more components lose a label their ports added — 2026-11-06

- **Breaking:** `affix`, `container-with-fixed-width`, `container-with-fluid-width`, `flex-stack`, `grid`, `masonry` and `postal-code-view` lose `label` in Angular, Blazor and Nunjucks, and `aria-label` in the HTML `postal-code-view`, matching their contract and the Svelte, React, Vue and Web Components versions.
- **Fixed:** Angular `postal-code-view` loses the invalid `role="text"`, and its contract no longer tells consumers to add `aria-label` to a `<span>`.
- 77 of the 91 components that name a generic root are left (P25-T14).

## Seven ports get back the role they dropped — 2026-11-06

- **Fixed:** `announcement-banner`, `badge`, `inset-text`, `medical-banner-box-for-advice`, `scroll-area`, `share-page` and `success-panel` render the role their Svelte component has in every catalog. Angular had dropped it on all seven, Nunjucks too, and HTML, React and Vue on some.
- **Changed:** `success-panel` is `role="status"` in Blazor and its contract, as in Svelte. `role="alert"` with `aria-live="polite"` contradicted itself.
- 91 components named a generic root in the catalogs checked so far; 84 are left (P25-T14).

## Seven containers stop naming a plain `<div>` — 2026-11-06

- **Breaking:** `body-text` and `padding-reset` lose `label` in Angular, Blazor and Nunjucks, and `aria-label` in HTML and Alpine, matching their contract and the Svelte, React and Vue versions.
- **Changed:** `framer`, `hero-headline`, `scroller`, `scroller-base` and `scroller-video` render `role="group"` with a `label`, so the name is valid. Without one they have no role. A consumer who sets `aria-label` directly also passes `role`.
- **Fixed:** the `scroller-video` Nunjucks demo passes `alt`.
- axe's `aria-prohibited-attr` is now 0 pages, and pages failing a WCAG rule fall from 31 to 24.
- **Known gap:** 30 Nunjucks components still render a named generic root when given a `label`; their demos pass none, so axe missed them (P25-T14).

## `-view` components stop using `aria-label` — 2026-11-06

- **Breaking (all eight catalogs and Alpine, 90 components): `-view` components no longer put `aria-label` on a plain `<span>`.** ARIA prohibits it. In published tests most screen readers dropped the label, and TalkBack with Chrome read the label instead of the content. `label` is now optional: leave it out when a visible caption, such as a `dt` or a `SummaryListItem` term, names the value. Passed, it renders as hidden text in a `.screen-reader-span` before the value, so an adopter without the themes needs that class hidden, and `textContent` of the root now includes it. Web Components `value` still returns the value alone.
- **Removed (Angular, Web Components): `role="text"` on those components.** It is not an ARIA role; the working group closed the request to add it in 2023.
- **Result:** axe's `aria-prohibited-attr` fell from 43 pages to 7, and pages failing a WCAG rule from 67 to 31 of 609. See [docs/aria-assessment.md](docs/aria-assessment.md).

## End-to-end evidence in three browsers, and closed popovers — 2026-11-06

- **Fixed (all 63 themes): a closed `dropdown-menu` or `context-menu` was on the page.** Author `display` beats the browser's own rule for a closed popover, and the shared menu rule set `display: block`. Every theme now has `:where([popover]:not(:popover-open)) { display: none; }`.
- **Corrected: `bin/generate-core` overstated criterion (b).** It counted any spec in an app that had a Firefox or WebKit project, though those projects run only their `testMatch` specs. The honest figure was 6 of 40, not the 38 of 40 reported on 2026-11-05. It now reads each project's `testMatch`.
- **Added: `e2e/core-candidates.spec.ts` in the Nunjucks app,** 37 keyboard and ARIA tests on the real macros, covering the 35 catalog candidates and the share and date-time pickers, in Chromium, Firefox and WebKit. `site-preferences.spec.ts` joins the cross-engine set, which covers the locale and text-size pickers. Criterion (b) is 40 of 40. Demo pages now load the catalog's tab, menu, menu-bar and tree scripts, and a new `/pickers/` page mounts the share and date-time pickers.
- **Fixed (Nunjucks demos):** `error-summary` had links with no text, from the 2026-11-02 removal of English defaults; `data-table` used `<td>` for its column headers; `dropdown-menu` had `<li>` directly in a `<div role="menu">` and no button to open it; five demos put `class="form"` on an input.
- **Docs:** the screen-reader matrix and session script have a row for every candidate, 37 rows and 222 cells. All are still empty. The matrix section is now "The candidates".

## Versions — 2026-11-06

`html-headless` 0.10.0, `svelte-headless` 0.8.0, `react-headless` 0.8.0, `vue-headless` 0.8.0, `angular-headless` 0.9.0, `nunjucks-headless` 0.8.0, `web-components-headless` 0.9.0, `LilyDesignSystem.Blazor.Headless` 0.8.0: minor bumps for the sections below. `TabPanel` in Angular and Blazor is the breaking change: one with no `selected` is now hidden. All seven npm catalogs are published. Blazor 0.8.0 is not yet on NuGet. 83 helpers take the new headless ranges, a patch version and a re-lock; all 83 build and pass their tests against the published packages, and they are not published yet. `themes` 0.6.2 carries the closed-popover fix and is not published yet.

## Three port gaps closed — 2026-11-05

- **Changed (Blazor): `cascader`, `mentions-input` and `tree-select` panels are `popover="manual"`,** in the top layer like every other catalog, with `hidden` only where the Popover API is missing.
- **Fixed (Blazor): `ChatComposer` sends on plain Enter,** through `ChatComposer.razor.js`. Shift+Enter is a line break, and Enter during an IME composition does nothing. Ctrl/Cmd+Enter still sends.
- **Fixed (Svelte, React, Vue, Angular, HTML, Web Components, Blazor): `horizontal-scroller` End in right-to-left** scrolled to the start. It now goes to the far edge. Web Components gains Home and End, which it never had.

## Keyboard and ARIA tests for all 40 Core candidates — 2026-11-05

Criterion (a) of `bin/generate-core` is 40 of 40, up from 10. Screen-reader evidence is still 0 of 40, so Lily Core still has no members.

- **Fixed (Angular): `ErrorSummary` and `TabPanel` were shells.** `ErrorSummary` gains `title`, `role="alert"`, `tabindex="-1"` and `aria-labelledby`. `TabPanel` gains `labelledBy`, `selected`, `role="tabpanel"`, `tabindex="0"` and `hidden`. **A `TabPanel` with no `selected` is now hidden, as in every other catalog.**
- **Fixed (Blazor):** `TabBarButton` gains `Selected`, `Controls`, `aria-selected` and a roving `tabindex`. `TabPanel` gains `Selected`, `LabelledBy`, `tabindex` and `hidden`, so **one with no `Selected` is now hidden.** `ErrorSummary` gains `Title`, `tabindex` and `aria-labelledby`. `TreeNav` and `AccordionNav` no longer replace their `<nav>` landmark with a role.
- **Fixed (Angular, Nunjucks, HTML, Alpine): `error-message` has `role="alert"`.** HTML and Alpine `error-summary` gain `role="alert"` and `tabindex="-1"`.
- **Fixed (Nunjucks): `dropdown-menu` and `context-menu` had no arrow keys.** `menu/menu.js` now wires them.
- **Contract:** `accordion-nav` is a native `<nav>` landmark, not `role="region"`, which would have removed the landmark.
- **Tests:** new `*.keyboard.*` tests send real keys, and `alert-dialog` runs the `dialog` pattern contract. `bin/generate-core` counts `role` as ARIA, waives the ARIA half where a contract needs none, and waives the key half in Blazor where a component has no key handler, because bUnit runs no browser, and for the bare native dialogs in Nunjucks.

## Versions — 2026-11-05

Published 2026-11-05: `html-headless` 0.9.0, `svelte-headless` 0.7.0, `react-headless` 0.7.0, `vue-headless` 0.7.0, `angular-headless` 0.8.0, `nunjucks-headless` 0.7.0, `web-components-headless` 0.8.0, `LilyDesignSystem.Blazor.Headless` 0.7.0: minor bumps, for the breaking changes below. `alpine-headless` stays 0.1.0, which has never been published.

83 helper packages move to these ranges with a patch version each. The four `time-zone-picker` packages catch up from one release further back. `nunjucks-date-time-picker` 0.2.1 carries the `dayLabel` fix and `themes` 0.6.1 the `hamburger-menu` selector. Each helper's `pnpm-workspace.yaml` gains a `minimumReleaseAgeExclude` entry, because the new versions are younger than pnpm's minimum release age. Remove them once they have aged.

## `hamburger-menu` and `collapsible` match their contracts — 2026-11-05

**Breaking for HTML, Nunjucks, Web Components and Alpine markup.**

- **Changed (HTML, Nunjucks, Web Components): `hamburger-menu` is a `<div>`** holding `.hamburger-menu-button` and `.hamburger-menu-nav`. The navigation now belongs to the component and is `hidden` while closed, so `aria-controls` is no longer yours to set.
- **Changed (Nunjucks):** `hamburger-menu` takes `open` and `navId` instead of `expanded` and `controls`, and its content through `html`, `text` or `caller()`. `hamburger-menu.js` toggles it; before, nothing did.
- **Changed (Web Components):** the element's children go into the navigation, not the button.
- **Changed (HTML, Alpine): `collapsible` is a native `<details>`** with `.collapsible-summary` and `.collapsible-body`, and needs no script. `data-trigger`, `data-content` and `data-expanded` are gone.
- **Fixed (themes): all 63 drew the `hamburger-menu` wrapper as the button,** so a border sat around the open navigation in every catalog with a wrapper. The rule is now `.hamburger-menu > button`.

## CI failures, and four bugs behind them — 2026-11-05

- **Fixed (Svelte): the package failed on import.** `build.mjs` left out `dev-warning` and `widget-keys`, which 171 components import. The published 0.6.2 is not affected; the next release would have been.
- **Fixed (Nunjucks): `date-time-picker` day cells were named by their ISO date,** not "Sunday 1 March 2026". `dayLabel` threw inside a `try`.
- **Fixed (Web Components): `tree-list`.** A key with no job could collapse an expanded branch, or move focus to the parent.
- **Fixed (HTML, Web Components): `drawer`, `sheet`, `slide-out-drawer`.** Reopening before the queued `close` event fired closed the dialog again.
- **CI:** the `verify` job installs the docs site, the helper job installs the root, `@types/node` is a root dev dependency, and the Solid recipe is out of its parent's Vitest. Typecheck and lint pass in every catalog. The Alpine example's test reads the catalog size rather than a stale count.

## `tag-input` is now `tag-input-div` — 2026-11-05

**Breaking, in every catalog.** The component held five different shapes under one name, and its name promised an `<input>` that could not hold its tags. It is now `tag-input-div` / `TagInputDiv` (`<lily-tag-input-div>`, `tagInputDiv()`, `lilyTagInputDiv`), the same shape everywhere: a `<div role="group">` holding the consumer's tags and a field.

- **Renamed.** Imports, selectors, the docs route (`/components/tag-input-div`) and the classes: `.tag-input` is `.tag-input-div`. Alpine's `.tag-input-tag`, `.tag-input-remove` and `.tag-input-control` are `.tag-input-div-list-item`, `.tag-input-div-list-item-remove` and `.tag-input-div-field`, as in Nunjucks.
- **Changed (Svelte, React, Vue, Angular, Web Components).** The root was the `<input>`; it is now the `<div>`. `.tag-input-div` styles the wrapper, so move input styles to `.tag-input-div-field`. Rest props and `class` go on the root. `placeholder`, `name` and `required` are real props, on the field. The tags go in the default slot.
- **Tests.** The label names both the group and the field, so `getByLabelText` finds two elements: use `getByRole("textbox", { name })`.
- **Fixed (Angular): it could not add a tag.** It had no Enter handling and no event. Enter now emits `added`.
- **Fixed (HTML):** was an empty stub, now a working field that fires `tag-input-div-add`.
- **Fixed (Nunjucks):** the macro set `data-module` with no script behind it. `tag-input-div.js` handles Enter and the remove buttons. `removeLabel`, a function from tag to name, replaces the hard-coded English `Remove tag`; without it there is no remove button.
- **Fixed (all):** Enter during an IME composition confirms the composition, and adds nothing. Only Blazor did this before.
- **Added (Blazor):** `Placeholder`, `Name`, `Required`.

## Two contracts match what is built — 2026-11-05

- **Changed: the `hamburger-menu` contract is `<div>`,** not `<button>`: a button cannot hold the navigation it opens. Svelte, React, Vue, Angular, Blazor and Alpine already render it. HTML and Nunjucks still render a single `<button>`, as does Web Components, and the first two are listed in `bin/check-html-tags.allow.json` with that reason.
- **Changed: the `collapsible` contract is `<details>`,** not `<div>`: native, as its Key Behaviors said. Svelte, React, Vue, Angular, Blazor, Nunjucks and Web Components already render it. HTML and Alpine still render a `<div>`, and are listed with that reason.
- No component's markup changed. `collapsible` moves from the content category to navigation, because `bin/generate-component-categories` derives the category from the tag.

## Prerendering and hydration in Angular — 2026-11-05

- **Fixed (Angular): modals broke prerendering.** `dialog`, `alert-dialog`, `file-dialog`, `timeout-dialog`, `drawer`, `sheet` and `slide-out-drawer` threw `document is not defined` when open on first render. They now open in the browser.
- **Fixed (Angular): popovers never opened in a hydrating app.** `cascader`, `coachmark`, `combobox`, `hover-card`, `mentions-input`, `popconfirm-dialog`, `tooltip` and `tree-select` lost `popover` and gained `hidden` while prerendering, so with `provideClientHydration` they stayed closed. They now keep `popover` and sync in the browser.
- **Added (Angular): `prerender/prerender.spec.ts`.** A real server render of all 609 components, closed, open and populated, with `document` undefined as it is while prerendering. A Vitest project, so CI runs it; `bin/test` runs it too when the package is installed.
- **Changed (Angular example): the app hydrates,** with event replay, as a consumer's would. `/demos/modals` and `/demos/modals-open` show all seven modals.
- **Fixed (Angular):** `pnpm run check` passes. It failed on four dataset reads in the shared key modules, fixed at the source, so every catalog's copy changes, and on `import.meta.glob` in a spec.
- **Fixed (Angular example):** the two rating-picker specs load; `@testing-library/user-event` was missing.
- **Tests:** `e2e/modals.spec.ts` and `e2e/hydration.spec.ts`, Chromium and WebKit.

## A gate against port stubs — 2026-11-05

- **Added: `bin/check-port-logic`, in `bin/test`.** An Angular or Blazor port with no logic, where Svelte has behaviour, fails unless `bin/check-port-logic.allow.json` lists it with a reason, and that list can only shrink. It finds a stub, not an incomplete port.
- **Fixed (Angular, Blazor): `floating-panel` was a stub.** It had no `open`, so it could never show. It is now a `popover="manual"` region shown from `open`. Angular also gains the `role="region"` it lacked, and its `label` is required.
- **Tests:** `e2e/disclosures.spec.ts` in the Angular and Blazor examples, Chromium and WebKit.

## Accordion checkbox and prerendering in Angular — 2026-11-05

- **Fixed (Angular): `accordion-checkbox` was a stub.** It renders a checkbox, its label and a panel, with `[(checked)]`, and a form reset restores it. The `aria-label` on its plain `div` root is gone.
- **Fixed (Angular): `middle-truncation` broke prerendering.** Its effect threw `document is not defined`, and the page came out without its `<nav>` or the text. It now measures only in the browser, so a prerendered page shows the full text until hydration.
- **Added (Angular):** `tree-list-item` takes `label`, the `aria-label` on the `<li>`, as in Svelte.
- **Tests:** `e2e/tree-and-overflow.spec.ts` on `/demos/tree-and-overflow` in the Angular example, Chromium and WebKit, on the prerendered page.

## Actions and media in Angular and Blazor — 2026-11-05

- **Fixed (Angular, Blazor): 8 components were stubs.** `clipboard-copy-button` copies, with `data-copied` for two seconds. `timer-button` counts down and acts once. `float-button` is fixed to a corner. `call-to-action` holds a link or a button. `video-player` renders its `<video>` and plays in view. `scroller-base` reports its step and progress, and `scroller-video` moves its video with the scroll. `visible` says whether it is on screen.
- **Changed (Angular, Blazor), breaking:** `clipboard-copy-button` requires `text`, `timer-button` `duration`, `video-player` `src`, and `scroller-video` `src` and `alt`. Blazor's `Visible` content is `RenderFragment<bool>`.
- **Fixed (Blazor): `ScrollerVideo` had `role="img"` on the root**, which hid the steps from assistive technology. The role is on the video's background now, as in Svelte.
- **Tests:** `e2e/actions.spec.ts` on `/demos/actions` in the Angular and Blazor examples, Chromium and WebKit, with the clipboard and `<video>` stubbed.

## Composed inputs in Angular and Blazor — 2026-11-05

- **Fixed (Angular, Blazor): 13 composed inputs were stubs that rendered no input.** `text-input-with-search`, `password-input-or-text-input-div`, `text-area-input-with-character-counter`, `input-with-mask`, `select-with-extras`, `date-field`, `net-promoter-score-picker`, `red-amber-green-picker`, `red-orange-yellow-green-blue-picker` and `task-list-item` now have their controls and two-way state. `file-upload` opens a real chooser. `tour-list-item` shows only the current step. `field` draws its label, description and error.
- **Fixed (Blazor): `field` and `date-field` had `role="alert"` on the root**, so a whole field was announced as an alert. `file-upload` had `role="region"`. The file upload example could not add a file.
- **Changed (Angular, Blazor), breaking:** the new required inputs are in each component's `.md`. The status pickers take their option names, `file-upload` takes `selectedLabel`, `text-area-input-with-character-counter` requires `counterTemplate`, and `tour-list-item` takes `stepTemplate`, because the Svelte reference's English is not ported. Blazor's `Field` draws the label, so remove any `<Label>` inside it and pass `InputId`.
- **Tests:** `e2e/composed-inputs.spec.ts` on `/demos/composed-inputs` in the Angular and Blazor examples, Chromium and WebKit.

## Disclosures and dismissal in Angular and Blazor — 2026-11-05

- **Fixed (Angular, Blazor): 10 components were stubs.** `expander`, `collapsible`, `accordion-list-item` and `government-banner` now open and close, with two-way state. `banner` and `medical-banner` dismiss. `sticky-promo-banner` is fixed to the viewport with a dismiss button. `coachmark`, `hover-card` and `tooltip` are manual popovers shown from their state. In Blazor the example dashboard's `Dismissible` and `CloseLabel` had been rendered as plain attributes and did nothing.
- **Changed (Angular, Blazor), breaking:** `collapsible` takes `summary`, and its root is `<details>`. `coachmark` takes `title` and `dismissLabel`, not `label` and content. `government-banner` requires `headerText` and `expandLabel`; `sticky-promo-banner` requires `dismissLabel`. `tooltip`'s text is `label`, not content. Each stays hidden until its state says otherwise, where before it was always on the page.
- **Tests:** `e2e/disclosures.spec.ts` on `/demos/disclosures` in the Angular and Blazor examples, Chromium and WebKit.

## Popups with no anchor — 2026-11-05

- **Fixed (themes): a bottom `sticky-promo-banner` covered the whole viewport and blocked every click**, in every port: the themes pinned its top edge while the component pinned its bottom. Only a `data-position="bottom"` banner changes.
- **Fixed (themes): `tooltip`, `hover-card`, `floating-panel`, `coachmark` and `popconfirm-dialog` with no `position-anchor` could open off screen.** In WebKit one opened at its place in the page, which is outside the viewport once scrolled; in Chromium, at the top left. All 63 themes now place the five with `anchor()` and a 25% fallback, in the viewport in both engines. With an anchor they open under it, as before. `e2e/controls.spec.ts` checks both in Chromium and WebKit. Firefox was not run.

## Blazor controls — 2026-11-05

- **Fixed (Blazor): 13 components were stubs that rendered a class and a name and did nothing.** `ToggleButton` toggles, with `aria-checked` and `@bind-Pressed`. `Slider` and `TimePickerInput` were a `div` and are now the contract's `<input>`. `Select` and `ThemeSelect` take `@bind-Value`. `Form` and `DataFilterForm` take `OnSubmit` and `OnReset` and prevent the default submit. `Details` renders its `Summary` and binds `Open`. `TagInput` has a field, with Enter adding a tag and an empty Enter still submitting the form. `PopconfirmDialog`, `NewsletterSignup` and `HorizontalScroller` have their real markup and keys (`NewsletterSignup` had `role="status"` on the form itself). `ContentsNav` tells C# the section in view through `@bind-Active`.
- **Fixed (Blazor): `TimeInput`, `TimePickerInput` and `DateTimeLocalInput` reported `10:15:00` for `10:15`**, because Blazor's event code adds the seconds. Seconds of zero are removed; real ones stay.
- **Fixed (Blazor): the Blazor example's file upload form never ran its handler**: `OnSubmit` was not a parameter, so it was rendered as a text attribute.
- **Fixed (Blazor): `AngleSliderRangeInput` wrote its limits with the server's culture**, so `0,5` in a comma locale.
- **Changed (Blazor), breaking:** `Details` takes `Summary` and no `Label`; do not also put a `<summary>` in its content. `PopconfirmDialog` takes `Title`, `ConfirmLabel` and `CancelLabel`, not `Label` and child content. `NewsletterSignup` requires `EmailLabel` and `SubmitLabel`, not child content. `Slider` and `TimePickerInput` have no child content. Lowercase `@onchange` on `Select` replaces the component's own handler: use `@bind-Value`. `Email` on `NewsletterSignup` is Blazor only, because a submit event has no form data in C#.
- **Tests:** `e2e/controls.spec.ts` on `/demos/controls` drives all 13 with real input in Chromium and WebKit.

## Blazor value binding — 2026-11-05

- **Fixed (Blazor): 107 inputs had no value parameters, so `@bind-Value` could not compile**, every national identifier input among them. 102 text-style inputs now bind `Value`, on a new `ValueInputBase`; `NumberInput` and `CurrencyInput` bind `double?`, `RangeInput` and `AngleSliderRangeInput` `double`; `CheckboxInput` binds `Checked`. All use `@bind:get` and `@bind:set`, so a re-render cannot overwrite what was typed. `ValueBindingTests` fails on any new input that does not bind, unless it is listed with a reason.
- **Fixed (Blazor):** `AngleSliderRangeInput` was `type="text"`, and `ImageFileInput` too: they are `range` and `file` now, and the angle slider takes `Min`, `Max`, `Step` and `ValueTextSuffix`.
- **Behaviour change:** lowercase `value` and `checked` still work, and now set the parameters. `TextAreaInput` takes `Value` in place of child content. A `value` on `NumberInput`, `RangeInput` or `CurrencyInput` must be a number.

## Hamburger menu and skip link — 2026-11-05

- **Fixed (Angular, Blazor): `hamburger-menu` was a stub.** Angular had a `div` with no button; Blazor had a `<button role="navigation">` that wiped out its button role, and neither opened anything. Both now render the wrapper, a toggle with `aria-expanded` and `aria-controls`, and a `nav` that is in the DOM only while open, with two-way `open` (`Open` in Blazor). **Behaviour change:** content is hidden until the button is pressed, and Blazor's `AdditionalAttributes` and root are now on the `div`.
- **Fixed (Angular): `skip-link` rendered an empty link from `label`.** The label is now the link's text, and `href` defaults to `#content`, as in the other catalogs. **Behaviour change:** content passed with a `label` is no longer shown; pass one or the other.

## Blazor keys in a real browser — 2026-11-05

- **Fixed (Blazor): every callback from the keys of `splitter`, `split-view`, `cascader`, `tree-select`, `mentions-input` and `image-cropper` failed in a real browser.** The keys moved the DOM, but `@bind-Value`, `OnSelect`, `OnCropChange` and the rest never fired: `[JSInvokable]` is not inherited, so JS could not reach an override. bUnit and `tests/js` each pass without crossing that boundary. `KeyedComponentBase` now has non-virtual entry points, `JSInvokableTests` guards the rule by reflection, and `e2e/widget-keys.spec.ts` on `/demos/widget-keys` proves the path.
- **Fixed (Blazor): typed characters could vanish** in `combobox`, `autosuggest`, `command`, `chat-composer`, `mentions-input` and `one-time-password-input`, when a re-render from the server overwrote what had been typed since (seen in WebKit). They use `@bind:get` and `@bind:set` now.
- **Fixed (Blazor, Nunjucks): `combobox`** lost its highlight when a late close arrived after the list had been opened again, so a quick ArrowDown landed on the first option.
- The keyboard specs now run in WebKit as well as Chromium. Firefox has not run: the installed Playwright build does not start here.

## No English defaults — 2026-11-05

- **No component supplies English words any more.** About 50 Nunjucks macros, and `hamburger-menu`, `skip-link`, `do-list`, `dont-list`, `end-notes`, `ai-label`, `text-input-with-search`, `password-input-or-text-input-div` and `super-banner` in Svelte, React, Vue and Web Components, fell back to words such as "Menu" or "Skip to content". Angular and Blazor never did. `submit-input` and `reset-input` now leave the word to the browser, in the reader's language.
- **Fixed (Nunjucks):** `date-field` had "Day", "Month" and "Year" written into its markup: it takes `dayLabel`, `monthLabel` and `yearLabel`. `net-promoter-score-view`, `red-amber-green-view` and `red-orange-yellow-green-blue-view` printed English status words: pass `text`.
- **New gate:** `bin/check-worldwide` fails on an English text default, and `hamburger-menu` and `skip-link` warn in development when unnamed.
- **Behaviour change:** a consumer that relied on a default now gets an unnamed control, or none: pass the words. In Nunjucks, `signature-pad` shows its clear button only with `clearLabel`, and `error-summary` its title only with `title`. In TypeScript these props are now required, except `ai-label`'s `label` and `super-banner`'s `dismissLabel`, so a call without them stops compiling.

## Combobox, dialog and grid contracts — 2026-11-04

- **`combobox` owns its keys in every catalog.** ArrowDown and ArrowUp open and move, Home and End jump, Enter chooses, Escape closes, Alt+ArrowDown opens, Alt+ArrowUp closes; typing opens, blur closes, a click chooses, and a key during IME composition is the IME's. `shared/combobox-keys.ts`, `shared/combobox-client.js`. Filtering stays the consumer's. New: `onSelect` (`selected` in Angular, `select` in Vue, `OnSelect` in Blazor, `combobox-select` in HTML and Nunjucks). **Behaviour change:** a consumer that wired its own arrow keys should remove them, and React consumers must pass `onOpenChange` and `onChange`; Web Components no longer highlights a match as you type, and its arrows now wrap, as `autosuggest` does.
- **Fixed (Angular):** `npm run build` failed, because the barrel generator choked on the internal `dev-warning.ts`, and would have stopped the next publish. It now skips internal modules.
- **`image-cropper`:** a crop rectangle in percent, with keys, in every catalog: the arrows move it, Alt+arrows resize it, Shift for ten steps, Home and End along the row. New: `crop`, `onCropChange`, `data-crop-*` and `--crop-*`. Nunjucks no longer falls back to an English name.
- **`cascader` and `tree-select`:** the keys in every catalog: ArrowDown or a click opens the panel, the tree's arrows, Home, End and type-ahead, Enter or Space to toggle a branch or choose a leaf, Escape to close. `onSelect` reports the value, path and selection, and `expanded` is bindable. **Fixed:** Angular's `cascader` had no trigger or panel, and Blazor's two were stubs.
- **`mentions-input`:** the trigger character, arrows, Enter and Escape in every catalog, writing the mention at the caret. An email address no longer opens the list; text written without spaces, such as Chinese or Japanese, does. New: `onQuery`, `onSelect`. **Fixed:** Blazor's was a stub.
- **`splitter` and `split-view`:** the APG window splitter's keys in every catalog: the arrows for the orientation, Shift for ten steps, Home, End, Enter to collapse and restore. New props: `value`, `min`, `max` and `onChange`; `splitPercent` is bindable. **Fixed:** Angular's and HTML's `splitter` had no separator, Nunjucks's had no name or values, and Blazor's `SplitView` put `role="separator"` on the container. **Corrected:** the docs said Left and Right move a horizontal separator; a vertical one moves them, as ARIA says.
- **Toolbars:** `action-bar`, `action-group` and `task-bar` have the APG toolbar keys in every catalog, from `shared/widget-keys.ts`: one tab stop, arrows, Home, End, and in `action-bar` Escape pressing the clear button. **Fixed:** Angular's `action-bar` and Alpine's `task-bar` had no role, and Blazor's `action-bar` had no count or clear button.
- **`segment-group`:** the arrows move and check in every catalog. **Fixed:** Angular's had no role, and HTML's said `role="group"`.
- **Nunjucks:** `menu`, `menu-bar` and `task-bar` no longer fall back to an English name; a page with none is reported by `page-check.js`.
- **`command`:** the keys in every catalog, from `shared/command-keys.ts`. **Fixed:** Angular, HTML and Blazor rendered an empty shell with no input or listbox, and Nunjucks a `role="dialog"`, against the component's own contract; each now renders it. **Breaking for those four:** a consumer's own input and list inside the component should move to `role="option"` children. Nunjucks's `open` param is gone.
- **Fixed (`data-grid`):** sorting or selecting by key lost focus to the page in HTML, Web Components and Nunjucks, because rebuilding the table dropped the focused cell. The new `grid-actions` contract, in all eight catalogs and Alpine, covers sorting, editing and selecting by key.
- **`menu` and `menu-bar`:** submenus, as the consumer's markup: `aria-controls` naming a `role="menu"`, keyboard and click. Type-ahead, one tab stop, activation, and right-to-left arrows, in every catalog, from `shared/menu-keys.ts`. **Behaviour change:** the items are one tab stop now, not several, and a `Menu` item that is not a button activates on Enter.
- **`tree-list`:** type-ahead, and Enter and Space activate the item with a click, in every catalog.
- **Fixed (Blazor):** an Escape a widget inside a modal overlay handled no longer closes the overlay too, in `dialog`, `alert-dialog`, `file-dialog`, `timeout-dialog`, `drawer`, `sheet` and `slide-out-drawer`. `/demos/keyboard` and `e2e/keyboard.spec.ts` run this, `Combobox` and `TreeList` end to end in a browser, which nothing did before.
- **`autosuggest`:** Alt+ArrowDown opens without a highlight and Alt+ArrowUp closes, in every catalog, and a key during IME composition is the IME's (not yet in Blazor).
- **Nunjucks keyboard:** optional client modules for `tab-bar`, `menu`, `menu-bar` and `autosuggest`, over `components/roving.js`, with right-to-left arrows and, in menus, type-ahead. Every pattern contract but `dialog` now runs in Nunjucks.
- **Nunjucks:** `components/combobox/combobox.js` and `components/tree-list/tree.js`, optional client modules, so a tree there has keys and one tab stop. `combobox` gained `aria-label` on its listbox, which it lacked. The `combobox` contract is the whole pattern now, and `combobox`, `tree` and `tree-expand` run there.
- **Breaking for TypeScript users:** `label` is now required on `address-input`, `chat-nav`, `go-to-top`, `mutually-exclusive`, `pagination-list`, `share-page` and `tree-menu`, as their contracts always said, in the Svelte, React and Vue types; those ports warn when it is missing. Svelte's `go-to-top` now renders it as `aria-label`, and that component's contract says so.
- **Content Security Policy:** `docs/content-security-policy.md`, for adopters: a starting policy, the ten components that write a `style` attribute by catalog, and `style-src-attr 'unsafe-inline'`, checked in Chromium.
- **Development warnings:** `shared/page-check.js`, a page-level accessible-name check for the HTML, Nunjucks and Alpine catalogs, which have no component code to hook. `e2e/page-check.spec.ts` runs it over the HTML app's 626 pages; the 11 demos it found with no name now have one.
- **Tree keys:** ArrowRight and ArrowLeft expand, collapse and move in Web Components `tree-list` and Blazor, where the contract promised them and nothing handled them. Blazor's `TreeListItem` gained `Expanded` and `ExpandedChanged`.
- **Pattern testers:** `autosuggest`, `tree-expand` and page keys in `grid`. `autosuggest` covers the APG keys for suggestions passed as data.
- **Pattern testers package:** `@lilydesignsystem/pattern-testers` 0.1.0, so adopters can run the same contracts against their own components; built, not yet published.
- **Pattern testers:** `combobox`, `dialog` (on `dialog`, `drawer`, `file-dialog`, `sheet`, `slide-out-drawer`) and `grid` (on the `data-grid` helper) contracts, in `shared/pattern-contracts.json`, both drivers and every catalog that has the behaviour.
- **Fixed:** an open combobox inside a dialog no longer closes both on Escape. A closed combobox leaves Escape alone in Svelte, React, Vue and Angular, an open one prevents its default in Alpine, and the overlays ignore an Escape already handled inside them, in every catalog except Blazor, where a .NET handler cannot read `defaultPrevented` (see [spec/testing](spec/testing/index.md#pattern-testers)).
- **Fixed:** the HTML `mentions-input` suggestions panel never opened in a browser: it had no `popover` attribute, so `showPopover()` threw and the error was swallowed, while `aria-expanded` said true. Three specs that still read `hidden` (`combobox`, `popconfirm-dialog`, `coachmark`) now read `:popover-open`, and the full HTML browser suite passes.
- **Fixed:** `file-dialog` has `aria-modal="true"` in Svelte, React, Vue, Angular and Blazor, as it already had in HTML and Web Components.

## Pattern testers, CSP, lifecycle, IBAN, calendar systems — 2026-11-03

From the [survey of 18 design systems](spec/lessons/design-system-survey/index.md), tasks.md Phase 23.

- **Catalog 609:** `iban-input` and `iban-view` in every headless library and example app, `experimental`.
- **Calendar systems:** a `calendar` prop on `date-time-picker` in all eight catalogs, with no new dependency (`shared/calendar-system.ts` over `Intl`; `CalendarSystem.cs` and a `CalendarId` parameter in Blazor). The value stays ISO Gregorian, and so does the typed field.
- **Pattern testers:** `shared/pattern-contracts.json`, run by a DOM driver and a bUnit driver: 48 runs across eight catalogs, plus `tabs`, `menu`, `menubar` and `tree` in seven catalogs and Alpine (Nunjucks has no client behaviour for them). Lily Core criterion (a) went from 3 to 7 of 40, in part from a regex that missed `new window.KeyboardEvent`.
- **Lifecycle:** `deprecated` and `discouraged` statuses, `bin/check-lifecycle` in `bin/test`, `docs/adopters.md`. `carousel` is `discouraged`, with `card` in a `grid` as its alternative.
- **Development warnings:** `shared/dev-warning.ts`; every interactive component with a required `label` warns on a missing name in Svelte, React, Vue and Angular, and `bin/check-dev-warnings` enforces it.
- **Content Security Policy:** `e2e/csp.spec.ts` runs the HTML example app's 16 composed pages, the catalog and all 609 component pages under a strict policy; their inline scripts moved to `assets/js/pages/`, which the generators now write.
- **Fixed:** no theme defines `.visually-hidden`, so hidden text such as the `warning-text` prefix showed on screen. Lily's demos, macros and docs now use `.screen-reader-span`. A consumer of the Nunjucks `error-message`, `care-card`, `inset-text`, `pagination-link` or `summary-list-item` macros targeting `.visually-hidden` must update its CSS.
- `docs/screen-reader-session.md`: a script for filling the screen-reader matrix, which remains empty.

## Contrast gate, `:user-invalid`, no-flash theme, dependency updates — 2026-11-02

- `bin/check-theme --contrast --gate` (in `bin/test`) fails any theme colour pair below 4.5:1 or unparsed. Valentine's `base-content` went from 0.52 to 0.48 lightness, so no AA failure remains (P10-T10 closed, P22-T20).
- All 63 themes style an invalid input with `:user-invalid` as well as `aria-invalid` (P22-T9); a required empty field is no longer red on load.
- The no-flash head snippet is specified (`spec/theme-picker`) and covered by a first-paint e2e in the HTML examples app (P22-T2).
- Phase 22 in `tasks.md` triages the Bootstrap, daisyUI, ShardsUI and coss-ui lessons into tasks P22-T1 to T30.
- ESLint and `@eslint/js` 9 to 10. TypeScript 7 stays blocked by `typescript-eslint` (P22-T30).
- In-range patch and minor updates across 164 packages (Angular 22.2.4, Svelte 5.57.3, SvelteKit 3.1.1, Storybook 10.6.5, Nuxt 4.6.3); Vitest 5 in the 15 Web Components packages; transitive `minimatch` 10 and `glob` overrides for Dependabot alerts.

## Text colours on 40 low-contrast fills — 2026-11-01

Forty `-content` tokens in 20 general-purpose themes (pastel, corporate, retro, valentine, bumblebee, aqua, autumn and others) are now
black or white, whichever reaches AA, with every fill unchanged. `bin/check-theme --contrast --suggest` prints the swap for a pair.
Six pairs stay below 4.5:1 pending a decision (three public-sector themes and one valentine pair). P10-T10, in part.

## Forced-colours e2e — 2026-11-01

`e2e/forced-colors.spec.ts` in the HTML examples app runs under Chromium's `forcedColors: 'active'`: focus ring, control border and the
`SelectedItem` selected option. Closes P12-T13.

## theme-picker `themeColor` — 2026-11-01

The theme-picker, in all eight catalogs, can also set `<meta name="theme-color">` from the theme's `--lily-brand` once its stylesheet
has loaded (`themeColor`, `theme-color`, `ThemeColor`; off by default, idempotent). One shared module, `shared/theme-color.ts`.
P21-T7.

## Logo slot — 2026-11-01

A pinned "Logo slot" section in all 63 themes: a home link marked `data-lily-logo` takes padding from `--lily-logo-clear-space` and a
minimum inline size from `--lily-logo-min-size` (both unset by default). The pattern is in `AGENTS/components.md`; the HTML examples
app has `pages/logo-slot.html` and an e2e spec. P21-T4.

## Identity change log — 2026-11-01

`themes/identity-changes.tsv`: dated created / re-baselined entries for the 14 public-sector themes, validated and reported by
`bin/check-theme-references` (its `--offline` run is in `bin/test`). P21-T8.

## Picker icon contract check — 2026-11-01

`bin/check-picker-icons` (in `bin/test`): all 80 bundled picker icons share one `viewBox`, a `currentColor` stroke of 1.6 with round
caps and joins, a `rem` size and `aria-hidden`. P21-T6.

## Typeface licence audit — 2026-11-01

`themes/fonts.tsv`: one row per theme with its first font family, whether it is a system font, and the licence with its
verification status (Rawline unknown). `bin/check-theme` fails a missing or mismatched row and a font stack that does not end in
a generic family. P21-T5.

## Brand overlays — 2026-11-01

`brand-overlays/` holds overlays that re-colour a base theme through `:root[data-brand="name"]` with a short, documented token
set; `bin/check-theme --overlay` (in `bin/test`) checks the token list, the declaration limit, that colour pairs are set together
at 4.5:1 or more, and the font stack. `brand-overlays/example.css` is a fictional worked example. P21-T2.

## Brand colour tokens and the identity policy — 2026-11-01

`AGENTS/visual-identity.md` (loaded by `AGENTS.md`, required by `bin/test`) and a pinned "Brand colour" section in all 63
themes: `--lily-brand` and `--lily-on-brand`, defaulting to the primary pair, decorative only. `bin/check-theme` rule 15 fails
either token used as a text, border or outline colour. P21-T1 and P21-T3.

## Visual identity principles, planned — 2026-11-01

New topic `spec/visual-identity`: a review of visual identity practice, an assessment against the 63 themes, and eight proposals
(identity policy, brand overlay, brand colour split from content colour, logo slot, typeface licence audit, icon contract,
`theme-color`, identity change log). Plan Phase 21 and tasks P21-T1 to P21-T8; nothing is built yet.

## SolidJS recipe for the Web Components catalog — 2026-11-01

`@lilydesignsystem/web-components-headless/solid` types every `lily-*` element in Solid's JSX. The catalog's `index.md` gains
"Using the catalog from SolidJS" (`attr:`, `prop:`, `on:`), and `recipes/solid/` holds a tested form with a tooltip and a
dialog (typechecks, one test). Attribute names per element are not checked. Closes P20-T2.

## Coarse pointer targets — 2026-11-01

- **P10-T3:** all 63 themes gain a shared "Coarse pointer targets" section (WCAG 2.2 SC 2.5.5): under `(pointer: coarse)` interactive hooks are at least 44 by 44 CSS pixels; inline links are exempt. `bin/check-theme` pins the section.

## SolidJS investigation — 2026-10-31

- **P20-T1:** a spike of five components ported from the React library, with the measurements and a recommendation (decline a full port for now; Solid apps use the Web Components catalog) in `spec/frameworks`. Follow-up P20-T2.

## Nine popups on the Popover API, native-platform audit complete — 2026-10-31

- **P16-T4:** `cascader`, `coachmark`, `combobox`, `floating-panel`, `hover-card`, `mentions-input`, `popconfirm-dialog`, `tooltip` and `tree-select` render `popover="manual"` and are shown from their state, with the `hidden` attribute where the Popover API is missing. Svelte, React, Vue, HTML, Alpine and Web Components convert all nine; Angular converts the four with state and Blazor the one; Nunjucks keeps `hidden` because its macros render state on the server.
- **Behaviour change:** `tooltip`, `floating-panel`, `hover-card` and the `combobox` listbox are no longer removed from the DOM while closed; they are `display: none`. The combobox listbox is now always a valid `aria-controls` target.
- All 63 themes gained an "Anchored popups" section: the popups are `display: none` closed, and open under their trigger with CSS anchor positioning.

## Twelve more national identifier types, catalog 607 — 2026-10-31

- **P17-T7:** 12 non-European identifier types, each an `-input` and a `-view` (24 components, catalog 583 to 607), in all eight headless catalogs and the example apps: Taiwan, Hong Kong, Iran (Kod-e Melli), Saudi Arabia, Malaysia (MyKad), Viet Nam (CCCD), Pakistan (CNIC), Uruguay, Ecuador, Colombia, Australia (TFN) and Nigeria (NIN). Europe's share of identifier types falls from 70 to 60 percent; `spec/national-identifiers` has the region table.
- Check digits are documented only where the algorithm is published. Taiwan, Hong Kong, Iran, Saudi Arabia, Uruguay, Ecuador and Australia have one, and their sample values were generated by implementing it.
- Web Components now covers 572 of 607. `bin/check-worldwide` counts Taiwan and Hong Kong as Asia.
- P17-T9a: six public-sector themes (Canada GC, Singapore SGDS, Japan Digital Agency, Brazil gov.br, EU ECL, Australia AgDS), 63 themes in all, built from the systems' published tokens; ECL colours only, because EUPL is copyleft. Added to the picker-bar and theme-picker lists in every catalog and the example apps.
- P17-T8: `spec/label-packs` gains the regional-variant policy and the missing-language priority list.

## End-to-end run after the upgrades, Gantt bar text, site translations — 2026-10-30

- Every example app's full e2e suite ran in Chromium and WebKit after the dependency bumps: HTML 1056, Nunjucks 1600, SvelteKit 2752, React 1482, Vue 1482, Angular 1737, Blazor 1510 and Alpine 598 tests pass. 37 tests (HTML and Blazor) timed out under load in the first run and pass on a rerun on their own. Firefox does not launch in this environment and was not run.
- The 57 themes give text inside a Gantt bar `--color-primary-content`; the Alpine Gantt chart's milestone label was dark text on the primary fill, 2:1 (axe `color-contrast`).
- The Alpine example's component-index test reads the catalog size from the page instead of pinning 571.
- The site's help page and helpers tutorial are retranslated in all 63 languages (eleven pickers, a bar of up to seven, Web Components in the framework list). Machine translations, unreviewed like the rest.
- The time zone picker's default list grows from 55 to 63 zones in all eight frameworks: West Africa (GMT all year), Morocco, Central Africa, Indonesia's three zones, the Philippines and Malaysia. `bin/sync-shared-modules` now also checks the six TypeScript copies of `zones.ts` and the seven of its test.
- Component docs show more than the US and UK: postal codes from Brazil, Japan and India, phone numbers from France and Australia (fiction-reserved ranges), an Australian medical banner, and notes on national address and postal-code shapes. The medical-banner examples' NHS numbers were invalid and are now valid. The share-picker docs name networks used outside the West.
- Every theme gains a "Writing systems" section: `--lily-font-body` puts the system fonts of the element's language in front of the theme's Latin stack (now `--lily-font-body-latin`) for Chinese, Japanese, Korean, Arabic script, Hebrew, seven Indic scripts, Thai, Lao and Khmer, and right for nested languages; `--lily-line-height-body` is 1.75 for scripts with tall marks. A theme that overrode `--lily-font-body` should set `--lily-font-body-latin` instead. `spec/theme` records which non-UK/US public-sector design systems to adopt as themes, with their licences.
- Keyboard tests: 19 more components send the keys their contracts name (the allow-list of gaps falls from 289 to 270), each checked by breaking the behaviour. The Angular `Combobox` was a stub and is now a real combobox (input, listbox, Escape, form reset). The `alert-dialog` docs no longer tell consumers to handle Escape and the focus trap, which the browser has done since the dialogs moved to `showModal()`.
- `tree-menu` moves focus with the arrow keys, Home and End in Svelte, React, Vue, Angular, HTML and Blazor; it was a labelled container until now. CI runs the Blazor library's JavaScript module tests (`tests/js`), which no job ran before.
- `scroll-bar` has a value and its keys in all eight headless catalogs except Nunjucks (markup only). It is focusable, takes `value` (bindable), `min`, `max`, `step`, `pageStep` and `controls`, and the arrows, Page Up/Page Down, Home and End move the value; until now it showed a fixed 0 of 100 and ignored keys. The Nunjucks macro gains `label`, so the scrollbar has an accessible name, and `min` and `max`.
- `autosuggest` is a real autosuggest in every catalog: a text input (`role="combobox"`) and a list of suggestions you compute as the user types (`suggestions` with `onInput`; HTML, Alpine and Web Components take the options as children). The arrows, Home and End move the highlight, Enter chooses, Escape and blur close, and a form reset restores the starting text. Until now it was a labelled container in all but Web Components, whose version had the role on the wrong element and an unnamed input; both are fixed. Blazor adds `AutosuggestSuggestion` and a small JavaScript module so Enter does not submit the form.
- The five-star and five-face rating pickers are real radio groups in Angular, HTML and Blazor, as they already were in Svelte, React and Vue: five native radios sharing a `name`, with `value`, the option text and `disabled`. Until now they were empty containers there. Blazor's pickers now take `@bind-Value`, `Name`, `StarLabel` or `Labels`, instead of child radios.
- The HTML `listbox`, `combobox` and `navigation-menu` snippets do what their contracts say. The listbox moves focus between its options with the arrows (wrapping), Home and End; its script was empty. The combobox is an input with `role="combobox"` and a hidden listbox, and Escape closes an open list; it was a labelled container. The navigation menu's overflow mode moves the links that do not fit into its More list, and Escape and a click outside close it; it was markup only.
- Alpine's `tool-bar`, `tree-list`, `tour-list` and `tile-map` take their keys: the arrows, Home and End move through a toolbar's buttons and a tree's items, Escape closes a tour list (`lily:close`), and a tile map's arrows move between tiles, Enter and Space activate one (`tile-activate`) and Escape deselects it. New behaviours: `lilyToolBar`, `lilyTourList`, `lilyTileMap`; `tree-list` uses `lilyTree`.
- Blazor's `ToolBar`, `TabBar`, `Menu`, `MenuBar` and `TreeList` move focus with the arrow keys, Home and End, through a small JavaScript module each loads after its first interactive render. `TourList` takes `Active` (`@bind-Active`) and renders only while it is true, as in the other catalogs, and Escape closes it. Code that used `TourList` without `Active` must now set it.
- Blazor's `Dial`, `ColorPicker`, `Editable`, `EditableForm`, `Tour`, `PinInputDiv` and `TileMap` are real components, as in the other catalogs; they were labelled containers. The dial and colour picker take bindable values and the arrow keys, Home and End; `Editable` switches between its text and an input (Enter keeps, Escape discards); `EditableForm` and `Tour` render while `Editing` / `Active` and close on Escape; `PinInputDiv` renders its own digit inputs (`Length`, `DigitLabel`, `@bind-Value`) and moves between them; `TileMap` moves between its tiles. Callers that passed child content to `PinInputDiv`, or used `EditableForm` or `Tour` without `Editing` / `Active`, must change. Every keyboard contract in every catalog now has a key test or a recorded reason.
- 56 Angular headless components that were one generic `<div>` stub now render the element their contract names (tasks.md P10-T12). The changes callers may notice: `Form`, `DataFilterForm` and `NewsletterSignup` are `<form>`s that prevent the native submission and emit `submitted`; `Details` takes `summary` and `[(open)]` (it had only `label`); `Label` takes `for`; `Slider` is a range input with `[(value)]`, `min`, `max`, `step` and `disabled`; `AvatarImage` takes `src` and `alt`; the go-to links take `href`. `DescriptionList` is a `<dl>` and `DescriptionListItem` now attaches to a `<div>` (`<div lily-description-list-item>`, not `<li>`); `DownloadButton` is an `<a>` with `href`, `download`, `fileSize` and `fileFormat`; `DateTimeView` a `<time datetime>` with `format`; `TextAreaInput` a `<textarea>` with `rows`; `NavigationMenu` a `<nav>`; three lists are `<ul>`. The HTML-tag allow-list falls from 280 to 224 entries.
- Six Angular headless components that were placeholders are real ports of the Svelte ones: `PopconfirmDialog` (a non-modal alert dialog with title, description, `cancelled` and `confirmed`), `SplitView` (two panels around a window-splitter separator), `DateTimeNowInput` (date and time inputs and a Now button, `[(dateValue)]` / `[(timeValue)]`), `MentionsInput` (a combobox input and its suggestions panel), `TransferList` (source, actions and target) and `TreeSelect` (a trigger and a tree panel, `triggerClick`). Callers that used `[(value)]` on `DateTimeNowInput` or `TreeSelect` must change: the first takes `dateValue` and `timeValue`, and the second's `value` is now display text set from outside. `label` is now required on the other five; `PopconfirmDialog` drops `label` (its required `title` names it) and also requires `confirmLabel` and `cancelLabel`.
- `date-time-now-input` no longer defaults its three control names to English ("Date", "Time", "Now") in any catalog. `dateLabel`, `timeLabel` and `nowLabel` are required, and the 64 label packs gain a `date-time-now-input` section (`date`, `time`, `now`; English reviewed, the other 63 unreviewed machine drafts) with a loader in every `*-locale-translations` package: `dateTimeNowInputLabels(pack)` returns `{ dateLabel, timeLabel, nowLabel }` to spread onto the component, and Blazor has `LocaleTranslations.DateTimeNowInputLabels(locale)`. A name a pack lacks leaves its control unnamed rather than in another language. Callers that relied on the defaults must now pass the names. The Nunjucks macro also takes `dateLabel` and `timeLabel` (its date and time names were hardcoded) and renders the contract's `role="group"` named by `label`; Blazor's `DateTimeNowInput`, which was a placeholder container, is now the real component (`DateLabel`, `TimeLabel`, `NowLabel`, `@bind-DateValue`, `@bind-TimeValue`). The HTML and Web Components versions leave a control unnamed when its `data-*-label` / `*-label` attribute is missing.
- The Alpine snippets are fully generated: `generate-components.mjs` formats its output and has `--check`, which `bin/test` and CI run, so a hand edit or an unrun generator change fails. The menu items' snippets gain `tabindex="-1"`, the `convert-*` snippets drop English demo text, and the HTML `hidden-input` and `image` snippets are valid HTML (`type="hidden"`; `alt`, not `aria-label`).
- `bin/test` runs in under a minute (it took nearly five) with the same checks. `bin/list-implementations` no longer walks every `node_modules` (38 s to 1 s), and `bin/check-theme` drops from 9.7 s to 0.7 s.
- `bin/check-coverage` reads keyboard contracts that name keys in words ("arrow keys", "Up Arrow"), not only by key name; 16 more contracts come under its key-test check, each with a recorded reason.
- `bin/check-html-tags` (in `bin/test`) checks every headless library's root element against its contract's HTML tag. 17 contracts that every library disagreed with are corrected (`do-list` and `dont-list` are `<ul>`, the rating pickers `<fieldset>`, eleven `-view` components `<span>`, `signature-pad` a `<div>`, `time-picker-input` an `<input>`), and Blazor's views and lists now match. 298 differences are listed for review.
- Svelte: five link components render a real `<a>` (`accordion-link`, `breadcrumb-link`, `pagination-link`, `tree-link` take `href`; `digital-object-identifier-link` takes `doi` and links through doi.org); eleven more render their contract's element instead of a `<div>` (`chat-message`, `event`, `organization`, `person`, `place`, `chat-nav`, `citation`, `code`, `code-block`, `hero`, `screen-reader-span`); `slider-button` and `timer-button` work, with keys and a countdown, as in React and Vue.
- `slider-button` works in HTML, Alpine, Angular and Blazor too: the arrow keys move the slider, Home resets it, End, Enter or Space complete it, and completing it fires a confirm event (`OnConfirm` in Blazor). `chat-nav`'s contract no longer promises arrow keys: a nav of links moves with Tab.
- 13 spec topics gain Acceptance criteria and Related topics; CI and publish set up Node 26, as every package's `engines` requires.

## Builds after the dependency bumps, type checks, and chat list fixes — 2026-10-30

- Builds: 69 of the 75 bumped packages with a `build` script built cleanly. The six Alpine helpers could not build with TypeScript 7 (`tsup` needs the TypeScript compiler API, which 7 does not ship), so they are back on TypeScript 5.9 and Dependabot skips TypeScript majors for them.
- Type checks: `svelte-data-grid` and the SvelteKit example now pass `svelte-check` with no errors or warnings. The example's last four errors were real page defects (an alert dialog with no title; a review date, footnote and timer without their required labels).
- `chat-list-item` gains the `current` prop its contract documents (`aria-current="true"`), in every library that takes props. The Svelte `ChatList` and `ChatListItem` now render `<ol>` and `<li>`, as the contract and the other libraries do; they rendered `<div>`s, which also put a `<div>` inside a list.

## Maintenance sweep: dependencies, Dependabot, docs and agent files — 2026-10-30

- Dependencies: the 14 open Dependabot PRs (#334 to #347) were applied in the working tree: 92 bumps in 78 directories, including the headless libraries' new releases in every helper package, the example apps' picker versions, and TypeScript 7, `@types/node` 26, jsdom 30 and vitest 5 in some packages. Lockfiles pass a frozen install and every touched package's tests pass; five alpine-headless TreeSelect tests now open the panel before focusing an item (jsdom 30, like a browser, will not focus inside a hidden subtree). The PRs are closed; the 25 low `deepmerge` alerts (GHSA-gcqx-w48m-w2h4, no patched release, build tooling only) are dismissed as tolerable risk.
- New check: `bin/check-worldwide` (in `bin/test`) fails on a single-region default in shipped code; it found and fixed the locale picker naming languages in English where there is no `navigator` (six libraries now use each language's own name).
- `bin/check-coverage` gains a keys column (components whose keyboard contract has no key test), with a shrink-only allow-list; `bin/test` now runs it.
- Documentation brought up to date with the repository: `AGENTS/`, the root `llms.txt`/`llms.json`, the 27 skills, `spec/` (tooling, testing, helpers, architecture, competitive position, accessibility, the worldwide audit's resolution table), `tasks.md`, `index.md`, `docs/`, subproject docs (the theme-picker `variant="select"` and form reset documented where shipped), the docs site's pages and its llms files, `LICENSE.md`/`AI_STATEMENT.md` scope wording and `CITATION.cff` (0.9.0). Follow-ups are tasks.md Phase 19.

## Form reset for the editors and the filter — 2026-10-30

Inside a `<form>`, a reset now puts the Svelte Markdown and Org editors back to the text they started with, and the `filter` helper back to the filter it started with, in every catalog that can hear the reset (Svelte, React, Vue, Angular, HTML, Web Components, Nunjucks). Before, the visible fields and the component's value disagreed after a reset. Blazor documents why it does not (no JavaScript module; Blazor forms reset through their model).

## Real modal dialogs in every catalog — 2026-10-30

`dialog`, `alert-dialog`, `file-dialog` and `timeout-dialog` now open with `showModal()` in React, Vue, Angular, Web Components and Blazor, as they already did in Svelte and Alpine: the page behind is inert, Tab stays inside, Escape closes, and focus returns to the opener. The HTML snippets document opening with `showModal()`. Several framework versions were stubs (the Angular and Blazor alert, file and timeout dialogs, the Blazor dialog, the React and Vue timeout dialogs) and now follow the contract.

## The theme-picker's native select variant in every catalog — 2026-10-30

`variant="select"` (the RFC 3 prototype: a native `<select>` instead of the icon button and listbox, keyboard and mobile picker the platform's) is ported from Svelte to the React, Vue, Angular, HTML, Web Components, Nunjucks and Blazor theme-pickers. Opt-in; the default is unchanged. The HTML example has a `/demos/theme-select.html` page and an e2e spec for it, with and without `appearance: base-select`.

## The menu group on the Popover API — 2026-10-30

`dropdown-menu`, `split-button`, `action-group` and `context-menu` render their menu as `popover="auto"` in all nine libraries: the trigger opens it with `command="toggle-popover"` `commandfor` (and `popovertarget`), the browser closes it on Escape and on a click outside and puts it in the top layer, with no script in the HTML and Nunjucks catalogs. The arrow-key focus movement over the items is unchanged. `split-button`'s `menuOpen` and `action-group`'s `overflowOpen` are now bindable, since the browser can close the menu itself. The Angular `SplitButton` and `ActionGroup` and all four Blazor components were stubs and are now real implementations. The Nunjucks `dropdownMenu` and `contextMenu` macros no longer default `aria-label` to English.

## One listbox machine in six libraries — 2026-10-29

Vue, Angular, HTML (`ListboxController`) and Web Components `Listbox` now run on `shared/listbox-machine.ts`, as Svelte and React already did; `bin/sync-shared-modules` keeps the copies current, and inlines the modules into the HTML controller as generated regions so it stays one dependency-free file. Angular's default roving-focus mode, which had no keyboard handling, now moves focus with the arrows, Home and End. Typeahead folds diacritics in all four. Blazor and Nunjucks are unchanged.

## `warning-text`, catalog 582 → 583 — 2026-10-29

The GOV.UK and DHCW warning-text pattern, headless: `<div class="warning-text">` with an optional consumer-supplied icon in an `aria-hidden` `.warning-text-icon` span and the text in `<strong class="warning-text-text">`. The visually hidden prefix such as "Warning" is the consumer's content, in their own language, as in `warning-callout`; Lily ships no default and no prop for it. No role or live region. All eight headless libraries and the Alpine snippet; a Warning Text row in `compare/compare.tsv` (GOV.UK, ONS's warning panel, DHCW). Web Components 547 → 548 of 583; Alpine 583/583.

## `picture`, catalog 581 → 582 — 2026-10-28

A headless wrapper around the native `<picture class="picture">`, from the Stephcraft responsive-CSS review: the consumer supplies the `<source>` children and the `<img>` (with its `alt`, `width` and `height`), the browser chooses. No ARIA, state or strings. All eight headless libraries and the Alpine snippet; `picture` joins the suffix→element table. `image` gains documented guidance (`display: block`, `max-inline-size: 100%`, `block-size: auto`, explicit `width` and `height` so the page does not shift as images load). Web Components 546 → 547 of 582; Alpine 582/582.

## Dependency sweep and `picker-bar` 0.5.1 — 2026-10-25

All 165 `pnpm-lock.yaml` files were re-locked (minor and patch only), clearing the 30 open Dependabot alerts (`@vitest/mocker`, `fast-uri`,
`vite`, `serialize-javascript`, and others). `vite` is overridden to 8.3.5 in the 21 Angular workspaces, because `@angular/build` pins 8.3.0
exactly; drop the override once it ships a patched vite. The `serialize-javascript` override is now 7.1.3.

`@lilydesignsystem/{svelte,react,vue,angular,html,web-components,nunjucks}-picker-bar` 0.5.1: their `@lilydesignsystem/*` ranges were stale
(`^0.2.0` cannot reach 0.3.0 on a `0.x` caret), so each pulled older pickers; now `link ^0.2.0`, `locale ^0.3.1`, `search ^0.2.0`, `share`, `text-size`
and `theme ^0.3.0`. `svelte-picker-bar` also declares the `@lilydesignsystem/svelte-headless` peer its `locale-picker` and `time-zone-picker` already needed.
`angular-headless` 0.7.1 exports the seven `Convert*Div` components. `bin/sync-example-components` now also mirrors a component's companion
module (`middle-truncation.ts`, `wheel-picker.ts`), which the Angular, React Next and Vue Nuxt examples were missing; `bin/publish-headless` no
longer aborts on the first already-published package.

## Markdown editor, Org editor and time-zone picker — 2026-10-24

Three new helper packages, written in Svelte first and ported the same day to React, Vue, Angular, HTML, Web Components, Nunjucks and
Blazor (the editors also to Alpine.js):

- `markdown-editor`: a `<textarea>` with a toolbar of buttons that write Markdown into it, so the value stays plain text that submits with a
  form, validates and works without JavaScript; every button name is consumer-supplied.
- `org-editor`: the same shape for Emacs Org markup (text effects, tasks, priorities, planning, properties, drawers, contacts).
- `time-zone-picker`: an icon button listing IANA time zones by UTC offset, west to east; it sets `data-time-zone` and leaves formatting to
  `Intl`. Zone names come from the Unicode CLDR, one pack per label-pack locale (64) in `shared/zone-names/`, generated by
  `bin/generate-zone-names` and shipped in the `locale-translations` packages under the Unicode License v3; `picker-bar` 0.5.0 shows it
  after the locale picker when given `labels.timeZone`.

Published: `@lilydesignsystem/*-markdown-editor` and `*-org-editor` 0.1.0 (npm, seven frameworks) and `LilyDesignSystem.Blazor.MarkdownEditor`,
`.OrgEditor` 0.1.0 (NuGet); `*-time-zone-picker` 0.1.0 (`svelte-time-zone-picker` 0.2.0, which adds a `names` prop) and
`LilyDesignSystem.Blazor.TimeZonePicker` 0.1.0. The Alpine editors are not published.

## HeatmapChartWithYearOfDays, MiddleTruncation, WheelPicker — 2026-10-23

- Three components in all nine headless catalogs (catalog 574): `heatmap-chart-with-year-of-days` (a year of days in week columns), `middle-truncation` (full text kept in the accessibility tree), `wheel-picker` (a single-select listbox, selection follows the cursor). Pure logic in `shared/` (`year-of-days-layout.ts`, `middle-truncation.ts`, `wheel-picker.ts`), written into component folders by `bin/sync-shared-modules`.
- Released svelte/react/vue-headless 0.6.0, angular-headless 0.7.0, html-headless 0.8.0, nunjucks-headless 0.6.0, web-components-headless 0.7.0 and Blazor headless 0.6.0.
- Docs: the pending-action contract on `button` (never `disabled`), the APG carousel controls, "Reduced motion" sections on seven components, `slider`'s contract fixed (`<input>`, not `<div>`).
- Tooling: a Generated files table in `AGENTS/lily.md` checked by `bin/check-generated-files`; `--dry-run` on the three scaffolders; `spec/chanhdai-lessons` and Phase 13 of tasks.md.

## Alpine.js example app and four helpers — 2026-10-21

- New `lily-design-system-alpine-examples`: a static site (`node build.mjs`, 578 pages, no framework runtime) with `/`, `/components/` (searchable), `/components/{slug}/` for all 571 components (a live demo, the shipped markup, links) and a page per helper; the reference themes are copied in and chosen from a header selector. vitest mounts every demo under real Alpine in jsdom (no Alpine error, base class kept, no empty `aria-label`); Playwright + axe visits every page in Chromium at WCAG 2.2 AA (586 tests), with one named reference-theme finding (the filled-star colour of `five-star-rating-view`, 1.49:1). CI job `alpine-examples`.
- New helpers, each an Alpine plugin plus a `snippet.html`, TypeScript built with tsup, a subset of its Svelte reference with a `spec/index.md` that lists what is built and what is not: `alpine-data-grid` (25 tests: multi-column sort, filter, selection, pagination, column visibility, APG grid keys, CSV / TSV / clipboard export), `alpine-kanban-board` (18: drag, keyboard move menu, Alt+Arrow, WIP limits), `alpine-calendar` (21: month and week, picked and disabled days, events, bounds, date-grid keys), `alpine-gantt-chart` (19: day timeline, hierarchy, milestones, dependencies, critical path). They reuse the shared pure modules and are in the CI `helper-packages` matrix and Dependabot (now 33 entries); none is published, and `bin/publish-helpers` does not list them.
- The sweep found and fixed four defects in the Alpine catalog: six `role="radio"` picker buttons lacked `aria-checked`; the tab-panel sample had unnamed tabs; the tour's `<li role="group">` is invalid inside an `<ol>` (steps are now plain list items with `aria-roledescription="step"`); the hidden file input of `file-upload` was still reachable. Static snippets no longer keep a second leading header comment.
- Lesson recorded in the skill and the helper specs: an Alpine expression that evaluates to a function is _called_, so snippets test `!!labels.x` in `x-if`, never `labels.x`.
- Counts: 150 implementation subprojects (9 headless, 8 example apps, 133 helper packages); `spec/architecture` corrected (its summary still said 129, 26 skills and git subtrees).

## Alpine.js headless catalog — 2026-10-21

- New `lily-design-system-alpine-headless` (`@lilydesignsystem/alpine-headless` 0.1.0, not yet published): a ninth framework family. Annotated semantic-HTML snippets with Alpine directives plus one Alpine plugin (`lily-alpine.js`) that owns state and keyboard behaviour. All 571 components (488 static, generated from the html-headless markup, and 83 with hand-written Alpine behaviour), each with a vitest + jsdom test (1,313 tests, spot-checked by mutation) and a Storybook story.
- Behaviour batches by family (generator: `families/*.mjs`): disclosure and dismissal (details, expander, government-banner, contextual-help, medical-banner, sticky-promo-banner, hover-card, accordion-checkbox, accordion-nav). Overlays (drawer, slide-out-drawer, sheet, popup, overlay-container, alert-dialog, file-dialog, popconfirm-dialog; toast, sonner and timer are non-interactive live regions). Menus (menu, menu-bar, dropdown-menu, context-menu, hamburger-menu, split-button, action-group; float-button has no behaviour). Selection (lilyListbox, lilySegmentGroup, lilyCombobox, lilyCommand; the five rating and status pickers are native radios and `<select>` with `x-model`): listbox, segment-group, combobox, command, five-star/five-face/net-promoter-score/red-amber-green/red-orange-yellow-green-blue pickers (537 of 571, 1,157 tests). Trees (lilyTree, lilyTreeSelect, lilyCascader on one APG tree-view core: roving tabindex, arrows, `*`, typeahead): tree-nav, tree-menu, tree-select, cascader, file-tree, file-manager (543 of 571, 1,200 tests). Text and form inputs: character-counter, text-area-input-with-character-counter, password-input-or-text-input-div, pin-input-div, tag-input, currency-input, text-input-with-search, mentions-input, editable, editable-form, data-filter-form, newsletter-signup, date-time-now-input, time-picker-input (557 of 571, 1,264 tests). Value controls and guided widgets, completing the catalog: slider, dial, color-picker, splitter, resizable, scroll-area, carousel, tour, coachmark, file-upload and the four container-only components calendar-range-picker, emoji-character-picker, image-cropper, signature-pad (571 of 571, 1,313 tests). Carousel and tour go beyond the html-headless contract (which leaves slide and step state to the consumer) by managing it. The html-headless `time-picker-input` snippet puts `role="radiogroup"` on a `type="time"` input; the Alpine one omits it. The test setup now empties the page after each test so Alpine tears down while jsdom is alive.
- Registered in `bin/sync-special-files`, CI (`headless` matrix) and Dependabot (now 32 entries). Not yet in `bin/check-coverage`, `bin/check-class-names`, `bin/publish-headless`; no Alpine example app, helpers or skills yet. See its `spec/index.md`.

## Label packs for 15 more languages — 2026-10-20

- Released `@lilydesignsystem/{svelte,react,vue,angular,html,nunjucks,web-components}-locale-translations` and `@lilydesignsystem/locale-translations` 0.2.0 (and `LilyDesignSystem.Blazor.LocaleTranslations` 0.2.0, version bumped; NuGet push via the workflow).
- Added `gd`, `is`, `uk`, `ms`, `he`, `pcm`, `yue`, `tl`, `wuu`, `kn`, `nb`, `lo`, `km`, `sco` and `kw` label packs (64 locales in all; `eu-001` already had one). All 63 non-English packs are unreviewed machine drafts. Hebrew is `direction: rtl`.

## Docs site: 16 more languages, 14 extra pages for every language — 2026-10-20

- The nine per-framework tutorials, Lily + Figma, Lily + Claude Design, News, Roadmap and Locales pages are translated into all 46 non-Chinese languages that already had the eight main pages.
- Added the languages Scottish Gaelic (`gd`), Icelandic (`is`), Basque (`eu`), Ukrainian (`uk`), Malay (`ms`), Hebrew (`he`, right-to-left), Nigerian Pidgin (`pcm`), Cantonese (`yue`), Tagalog (`tl`), Wu Chinese (`wuu`), Kannada (`kn`), Norwegian Bokmål (`nb`), Lao (`lo`), Khmer (`km`), Scots (`sco`) and Cornish (`kw`), plus the `-001` aliases `bg cs el ga lb lt lv mt pl ro sk sl` and the regional pairs `is-is`, `eu-es`, `nb-no`, `km-kh`, `lo-la`, `gd-gb`, `kw-gb`, `sco-gb`.
- All of it is machine-drafted and unreviewed. Wu Chinese was derived from the Simplified Chinese pages by Shanghainese function-word substitution; Cornish is the lowest-confidence draft.
- Not added: `cy-cy` (ambiguous — Welsh is `cy-gb`/`cy-001`); label packs for the new languages.

## Label packs for Swahili, Thai and Luxembourgish — 2026-10-20

- Three new unreviewed machine-draft packs, `sw-001`, `th-001` and `lb-001`, so there are now 49 label packs (English plus 48 drafts), matching the docs site's new page translations. Each holds `endonym` and its own `exonyms` entry only; the other 46 packs do not yet name these three languages. Synced into every `locale-translations` package by `bin/sync-shared-modules`.

## Locale translations packages — 2026-10-18

- New `@lilydesignsystem/locale-translations` 0.1.0 (npm) and `LilyDesignSystem.Blazor.LocaleTranslations` 0.1.0 (NuGet): the 46 label packs as flat per-locale exports (Blazor: embedded resources) with `labelsFor` / `nunjucksLabelsFor`. Not yet published.
- Per-framework copies so the choice is obvious: `@lilydesignsystem/{svelte,react,vue,angular,html,web-components,nunjucks}-locale-translations` 0.1.0 (the Blazor NuGet package already is one). Same packs; the Nunjucks one also exports `nunjucksLabelsFor`. Not yet published.
- Every pack gains `direction`, `endonym` and `exonyms` (the language named in each pack language, from `locales.tsv`; Bhojpuri has none yet); `bin/check-label-packs` checks them.
- Published packages now declare `engines.node` `>=26` instead of the `=26` pin (P11-T12).

## Editable accessible name — 2026-10-18

- **`Editable` (headless, WCAG 2.5.3 label in name)**, released as svelte/react/vue-headless 0.5.1, web-components-headless 0.6.1 and Blazor headless 0.5.1: the display-mode button is named `"value, label"` (the label alone when empty) in Svelte, React, Vue and Web Components; Blazor gains an optional `Value` parameter. Found by `@axe-core/playwright` 4.14, which is un-pinned again.

## Label packs, critical path, data grid and kanban follow-ups — 2026-10-17

- **Label packs** (`shared/label-packs/`, `shared/label-pack.ts`): about 185 strings per locale for the data grid, kanban board, calendar, Gantt chart and filter `labels` objects, built into ready `labels` by `labelsFor(helper, pack)`. English plus 45 drafts covering 46 locales (ar, bg, bh, bn, cs, cy, da, de, el, es, et, eu, fa, fi, fr, ga, gu, ha, hi, hr, hu, id, it, ja, jv, ko, lt, lv, mr, mt, nl, pa, pl, pt, ro, ru, sk, sl, sv, ta, te, tr, ur, vi, zh). All 45 are `"reviewed": false` machine drafts awaiting native-speaker review, Welsh included. `bin/check-label-packs` (in `bin/test`) enforces key and placeholder parity. Not yet a published package.
- **Gantt**: optional `criticalPath()` (lag in calendar or working days) / `applyCriticalPath()` (`shared/critical-path.ts`; all four dependency kinds with lags), `labels.criticalLabel`.
- **Calendar**: `labels.periodTitle` receives `anchorDate`; docs say `eventProps` needs a focusable element for Alt+arrow.
- **Data grid**: footer totals over all filtered rows (`allRows`, `aggregate`), `--data-grid-pinned-offset` for pinned columns, `storageKey` remembers the column order.
- **Docs**: the Svelte grid helpers' non-goals now list only what has not shipped.
- **Label packs for every catalog**: `nunjucksLabelsFor()` for the Nunjucks macros and clients; `LabelPack` and `ToXLabels()` for Blazor. The Gantt `criticalLabel` and the kanban title editing now exist in all eight catalogs.
- **Documentation sweep (2026-10-18)**: counts corrected everywhere (129 helper packages, 144 implementation subprojects, 172 subprojects); the four stale non-goal rows in `spec/helpers` rewritten; new topic `spec/label-packs/`; `AGENTS/helpers.md`, `AGENTS/internationalization.md`, `AGENTS/nunjucks.md` and `AGENTS/lily.md` brought up to date (every `AGENTS/*.md` is under 40 KB; `spec/index.md` is 39,998 bytes, so older §14.1 highlights moved to `spec/history`); `llms.txt` / `llms.json` (root and docs site); the eight `*-helpers-skill` files (they covered six pickers) and the maintainer and general skills; the root `index.md` per-framework helper lists regenerated from `bin/list-helper-packages`; `plan.md` "Current state" re-verified; `tasks.md` Phase 11; a Label packs page on the docs site.
- **Dependencies**: the Svelte widgets take `svelte-headless` as a peer dependency (`>=0.4.0 <1.0.0`).

## Simplified Chinese (zh-cn): the remaining site pages — 2026-10-17

- `zh-cn` now has the nine per-framework tutorials, Lily + Figma, Lily + Claude Design, and the news, roadmap and languages pages (14 more pages, on top of the eight main pages already translated). The routes are generated; the checker verifies markup structure, byte-identical code samples and that the text is not English. News and roadmap translate their intro only (the rendered NEWS.md and plan.md stay English).
- A language can now translate the extra pages one at a time (`src/lib/extra-pages.json`); the eight main pages stay all-or-nothing. `LocaleList.svelte` is shared by the English and translated languages pages.
- The component docs (571 pages) are still English-only.

## Gantt chart: weekend shading and dependency arrows — 2026-10-17

- **`gantt-chart` 0.6.0** in all eight frameworks: **`weekends`** (weekdays 0–6, never defaulted — the weekend is the consumer's locale) marks day
  columns `data-weekend` on the header and every cell, and **`dependencyArrows`** draws an `aria-hidden` SVG arrow per dependency by its type
  (`e2s`, `s2s`, `s2e`, `e2e`), measured from the rendered cells; the text description stays the accessible one. The 57 reference themes tint
  `[data-weekend]` cells. In Nunjucks both are client options (like `markers`); in Blazor the arrows are measured with one JS call per change and
  the paths computed in C#. The pure path function is the same in every framework and tested against the same strings.

## Kanban, gantt and calendar get the data grid's typed fields, editing and export — 2026-10-17

- **`kanban-board` 0.6.0, `gantt-chart` 0.5.0 and `calendar` 0.5.0**, in all eight frameworks, take three things from the
  data grid (0.9.0): **typed fields** (a record's `values`, shown with the data grid's cell types — text, number, link, date,
  time, select, radio — as text under a card, as columns in the Gantt, after an event's title in the calendar's agenda),
  **inline editing** (click a value or press F2; Enter commits, Escape cancels, an input method's composing keys never do; a
  value that does not fit its type is refused and announced) and **export** to CSV, TSV and Excel (dependency-free, formula text
  defused, real dates in Excel; a label gates each button and `exportHeaders` names the columns — no English).
- **`gantt-chart` virtualization**: `virtualize` renders only the task rows in view, with spacer rows, `aria-rowcount` and
  `aria-rowindex`; the calendar deliberately has none (a period is at most 42 cells).
- **Hot paths**: selection, marker, range and task lookups are built once per change instead of once per cell.
- Idioms per framework: Svelte is canonical; React and Vue/Angular/HTML/Web Components follow its callbacks, events and
  outputs; **Nunjucks** passes `fields` and label templates through the macro and keeps functions in client options
  (`fieldHooks`); **Blazor** takes fields as the data grid's own `DataGridColumn`s (`Editable` opts a field in) and now
  depends on `LilyDesignSystem.Blazor.DataGrid` — which is why the data grid is built first. Tab does not move to the next field
  editor in Blazor (a keydown handler cannot decide `preventDefault` per event); blur commits.

## Twelve new themes, a spec page for every theme — 2026-10-16

- **12 new reference themes** (45 → 57): eleven design-system references — `ant-design`, `atlassian`, `excel`, `fluent`,
  `github-primer`, `ibm-carbon`, `linear` (dark), `notion`, `salesforce`, `sap-fiori`, `vercel` — and `cappuccino`, a Lily original
  in the coffee family. Hex tokens, the shared component body, DTCG token files under `themes/tokens/`, and `bin/check-theme`
  clean; every text pair reaches at least AA (4.5:1), and where a brand colour could not carry text at that ratio its fill was moved
  along lightness (recorded in that theme's spec). `picker-bar` now defaults to all 57 slugs (49 general and design-system themes,
  then the 8 UK/US government themes) in all eight catalogs; the example apps and the docs site carry the new stylesheets.
- **`lily-design-system-themes/spec/themes/{slug}/index.md`** — every one of the 57 themes now has its own page: summary, upstream
  and provenance, the full palette (token value and sRGB), shape and depth, a computed contrast table, behaviour beyond the tokens
  (the NHS practitioner density, the DHCW focus and button treatment), and usage. `@lilydesignsystem/themes` 0.5.0 ships the 57
  stylesheets.

## Calendar in every framework; kanban, gantt and `ContentsNav` scrollspy — 2026-10-14

- **`calendar`** (renamed from `calendar-view`) is now in all eight frameworks (new packages for React, Vue, Angular, HTML,
  Web Components, Nunjucks, Blazor), with a picked day, disabled days, a `t` shortcut and `onEventClick`.
- **`kanban-board`** and **`gantt-chart`** gain `readonly`; kanban adds `canMove` and Alt+Arrow reorder; gantt adds `markers`,
  `isNonWorking` and task `type`/`critical`/`slack`. Ported to all eight frameworks from the Svelte 0.2.0.
- **`ContentsNav` scrollspy** (`spy`, added to the existing component rather than a new one; research in
  [spec/components/scrollspy.md](spec/components/scrollspy.md)): the link of the section in view gets `aria-current` and
  `data-active`. All eight headless libraries; the HTML one is proved in real Chrome.
- Counts: 114 helper packages, 129 implementation subprojects.

## HTML headless on WebDriverIO 10; usage comments no longer leak markup — 2026-10-12

- **WebDriverIO 10** (Dependabot #183). Its `$()` is strict: a selector that matches more than one element throws
  rather than quietly returning the first. Five spec files failed, and they had two different causes.
- **19 HTML components rendered part of their usage example.** Their header comment nested a `<!-- … -->`
  placeholder, so the inner `-->` closed it early: the rest of the example rendered as live markup, followed by a
  stray `-->` as text. `split-view.html` and `transfer-list.html` therefore held two components, which is what the strict
  selectors caught; the other 17 (`float-button.html` among them, with its example's inline `style`) leaked the same
  way. Consumers copying these files got the duplicate too. The placeholders are now plain `… text …`, and no HTML file
  in the repository nests a comment.
- **Three fixtures hold two instances on purpose** (`chat-composer`, `streaming-text`, `tool-call`: a default state and
  a busy, done or error state). Their structural tests now check every instance; their state tests name the one they
  mean.
- **`bin/sync-example-components` re-roots the Angular example's doc links.** The Angular copy sits two directories
  deeper than the library, so the 9 docs with repository links pointed nowhere and `bin/check-links` had failed main's
  CI since 2026-10-11.

## One source for every component: the Svelte mirror is gone, and example copies are generated — 2026-10-11

From tasks.md P10-T13.

- **`lily-design-system-svelte-headless` had two full copies of its 571 components**: `components/`, which `build.mjs`
  publishes, and `src/lib/components/`, which `bin/check-coverage`, `bin/check-class-names` and the spec treated as
  canonical. They had drifted in 253 files, always the same way: `components/` was current and the mirror stale (48
  national-identifier components were still scaffold placeholders in the mirror; `IconButton` and `Listbox` lacked the
  September composition features). No consumer could import the mirror — the package ships only `dist/` — so it was
  removed, after confirming every differing file was either identical or older there. The tools, `bin/test`,
  `bin/new-component`, the package spec, `docs/developing.md` and the maintainer skill now name `components/` alone.
  The package's test run drops from 5,917 to 3,075 tests: the removed half re-ran the same tests on stale copies.
- **The example apps' copies are now generated.** The SvelteKit, Next.js, Nuxt and Angular examples keep their own copy
  of every component, and nothing kept them in step: 2,496 files differed from their libraries, the Next.js, Nuxt and
  Angular copies were missing 80 components, and the copies still had the bugs the libraries had fixed (the table cells
  announcing the keyboard cursor as selected, the old chart markup, the Nuxt star picker printing `:star="star"`). The
  new `bin/sync-example-components` mirrors each library into its example's copy (Nuxt's copied tests included, with
  their import path rewritten); `bin/test` runs it with `--check` and fails on any drift, and `bin/new-component` runs
  it after scaffolding. All four examples' unit tests and production builds pass, and the SvelteKit CI browser suite
  (accessibility, responsive, components index, RTL, book-an-appointment) plus two composed pages — 96 tests — passes.

## No English defaults in the rating pickers or PIN field; Tag stops being a live region — 2026-10-11

From tasks.md P10-T8 and P10-T11.

- **English defaults removed.** `PinInputDiv` named each box "Digit N of M"; it takes an optional `digitLabel(position,
length)` (Nunjucks: a `digitLabel` template with `{position}` and `{length}`) and otherwise names each box by the
  group's `label`. `FiveStarRatingPicker` printed "star" / "stars"; it takes an optional `starLabel(star)` and otherwise
  shows the number. `FiveFaceRatingPicker` and `FiveFaceRatingView` defaulted to "Very bad" … "Very good"; they default
  to "1" … "5". Nunjucks had more: its star and face picker buttons, star and face views, Net Promoter Score button and
  star picker group built English labels ("Rate 4 stars", "Rating: 4 out of 5 stars", "Very unhappy" …) when none was
  passed; each now falls back to the number (or "4/5"), and the star picker group to no `aria-label`. The Eleventy
  example passes its English labels explicitly.
- **Tag is no longer a live region by default.** Every library rendered `role="status"`, so a page of tags was a page
  of live regions. Decided 2026-10-11: by default a tag is a plain `<span>`; because `aria-label` is not allowed on one,
  the `label` becomes screen-reader text (`.screen-reader-span`, which the 45 themes hide) appended after the content.
  The content is never hidden: a first version wrapped it in `aria-hidden`, and the SvelteKit example's axe test caught
  that it hid a tag's remove button from assistive technology. A new `live` prop restores `role="status"` with `aria-label` for a tag whose text changes in place. The
  libraries had also drifted: Angular rendered a `<div>` with no role, HTML a `<span>` with an empty `aria-label`, and
  Nunjucks a `<strong>`; all eight now render the same markup.
- **`radio-group` and `checkbox-group` are `<fieldset>`s everywhere.** Their contract said `<div>` while its own
  behaviour text, and the Svelte, React, Vue and Web Components libraries, said `<fieldset>`. Angular, Blazor, HTML and
  Nunjucks now render a `<fieldset>` too (Angular also gained the missing `role="radiogroup"` / `role="group"`), and the
  contract says `<fieldset>`. The themes do not reset a fieldset's default border, which these four libraries' examples
  now show as the other four already did.
- **`segment-group-item` is a `<button role="radio">`.** The contract said `<div>`, "Interactive: no". Angular rendered a
  plain `<div>` with no role and Blazor a `<div role="radio">` that could not take focus; both now render a
  `<button type="button" role="radio">` with `checked` (`aria-checked`, roving `tabindex`), `value` and `disabled`.
- **Copies kept in step.** `lily-design-system-svelte-headless` holds two full copies of its components
  (`components/`, which the build publishes, and `src/lib/components/`, which `bin/check-coverage` reads); the earlier
  form-reset fixes had landed only in `src/lib`, so they had not reached the published package. Every changed file is
  now identical in both, and in the SvelteKit, Next.js, Nuxt and Angular example apps' own copies — which also replaced
  four Nuxt copies that predated fixes the Vue library had already made.

## `bin/check-theme --contrast` reports every theme's text contrast — 2026-10-11

From the bref-ui survey (tasks.md P10-T4): report contrast failures, never silently repair them. The new report-only
pass computes the WCAG 2 contrast ratio of 12 text/background token pairs in each of the 45 themes and lists every pair
below AAA (7:1), marking those below AA (4.5:1). It parses hex and `oklch()`, evaluates `color-mix(in oklch, …)` (as
`--lily-error-text` uses), clips colours outside sRGB and marks those pairs approximate, changes nothing and exits 0,
so it is not part of `bin/test`. First run: 198 of 540 pairs below AAA, 50 below AA across 27 themes — `error`,
`success` and `secondary` fills most often. The NHS England and Scotland themes' success green (`oklch(56% 0.16 145)`,
4.37:1 with white) has drifted from NHS's own `#007f3b` (5.12:1). Which colours to change is a design decision per
theme, left to tasks.md P10-T10.

## Form reset restores what the user started with — 2026-10-11

From the bref-ui survey (tasks.md P10-T1). A control that shows its value through a one-way binding, or keeps it in its
own state, never heard about a form's `reset` event: the browser reset the DOM and the component did not follow, so what
the field showed, what the component held and what the form submitted disagreed. Each fix restores the value the
control was first rendered with, one tick after `reset` and not when a listener cancelled it, with a test that fails on
the old code:

- **`date-time-picker`** in Svelte, Vue, Angular, HTML and Web Components: a reset blanked the visible field while the
  hidden input still submitted the typed date. In Nunjucks the opposite: the server-rendered field went back to the
  initial date while the hidden input (which has no separate default) and the controller kept the typed one. In React
  the reset changed nothing, because React keeps a controlled field's default in step with its value; it now restores
  the initial date through `onChange`. Blazor is a documented deviation: no JS interop module, and Blazor forms reset
  through their model (`spec/index.md` §5.10 in each package).
- **`FiveStarRatingPicker`, `FiveFaceRatingPicker`, `NetPromoterScorePicker`** in Svelte, React and Vue: a reset changed
  the checked radio without updating the component's value or telling the consumer. In React and Vue the restored value
  now reaches the consumer through `onChange` / `update:modelValue`. The Angular, Blazor and Web Components pickers are
  containers for consumer-supplied radios, and the HTML and Nunjucks ones are static markup, so the browser's own reset
  already covers them.
- **`PinInputDiv`** in Svelte, React and Vue: besides the reset, it ignored its initial `value` — Svelte and Vue
  overwrote a bound starting value with an empty string on mount. The Web Components `pin-input-div` now sets its
  initial digits as the inputs' default values, so a reset restores them instead of emptying every field.

Svelte already re-syncs `bind:value`, `bind:checked` and `bind:group` after a reset, so components that bind native
inputs needed nothing. Found along the way, not fixed here: hardcoded English in `PinInputDiv` (the digit labels),
`FiveStarRatingPicker` ("star" / "stars") and `FiveFaceRatingPicker` (its default face labels) — tasks.md P10-T8.

## Kanban board and gantt chart: focus, tab stop and unnamed controls fixed in all eight frameworks — 2026-10-11

A review of the Svelte kanban board and gantt chart against their own specs found defects that every port shared, each now
fixed in all eight frameworks with a test that fails on the old code:

- **Kanban board.** Keys pressed in an open move menu also reached the grid, so an arrow moved the grid cursor and pulled
  focus out of the menu (Svelte, React, Vue, Angular, HTML, Nunjucks). After a move, focus went to the last-rendered card's
  button (Svelte) or fell to the page (HTML and Web Components, which rebuild on the consumer's update); it now follows
  the moved card to its new column. Clicking a cell did not move the roving cursor, and a move that shrank the board
  could leave no cell tabbable. Choosing a card's own column, or dropping it there, counted as a move. Without
  `labels.moveButton` the move button rendered with an empty name; it is now not rendered, and the menu opens from the cell,
  named by the card. React also took focus on mount.
- **Gantt chart.** Row indentation was an inline `style`, which the headless rules forbid; it is now `data-depth`. A task
  whose `parentId` named no task disappeared, and a `parentId` cycle overflowed the stack. Opening the edit region did not
  move focus into it, and closing it did not return focus to the grid; Escape now cancels (not in Blazor, where the event
  cannot tell whether a date picker used it). A range entered end-first was saved as given, and Save accepted an empty date.
  Collapse, Save and Cancel rendered with empty names when their labels were missing. Parent ranges are now derived in one
  pass instead of once per row per render, and Nunjucks re-derives them when a child changes on the client.
- **Specs.** Both specs said a column "at or over" its WIP limit is flagged; all eight implementations flag only "over",
  which the attribute's name says too, so the specs now match. `labels.taskColumnHeader` names the gantt chart's leading
  header cell, which was empty.

## Angular link, menu, settings and share pickers focus their list on open — 2026-10-11

Opening one of these four pickers set `open` and then moved focus in a `queueMicrotask`, on the assumption that Angular had removed
the list's `hidden` attribute by then. It had not: the microtask runs before Angular renders the change, so `focus()` landed on a
still-hidden element and focus went nowhere. jsdom 30.1.1 let that focus succeed anyway, which kept the tests green; jsdom 30.1.2
refuses focus inside a hidden subtree, as browsers do, and Dependabot's upgrade (#197) failed eight tests. Each picker now moves focus
in `afterNextRender`, after the list is visible; all 123 tests in the four packages pass under both jsdom versions.

## React helpers resolve React's types themselves — 2026-10-11

CI's consumer-smoke job had failed on every `main` run: `react-link-picker`'s type build stopped on an implicitly-`any` event. Each
React helper maps `@lilydesignsystem/react-headless` to the sibling's `dist/index.d.ts`, which imports `react`; the job deletes the
headless `node_modules` after building it, so those types could not find React's, `IconButton`'s props degraded to `any`, and every
React helper's published types were silently weakened — the link picker was only the one whose handler relied on inference. All 13
React helper tsconfigs now map `react` to the helper's own `@types/react`, and the whole consumer-smoke job passes in a clean copy.

## The Eleventy example is tested in CI, against the whole catalog — 2026-10-11

The npm-scope rename that broke the Eleventy example's build had also emptied `/components`: its data file read the same broken
headless path and silently rendered "No components are implemented yet", and two GitHub links pointed at
`tree/main/@lilydesignsystem/…`. Its 304 per-component Playwright files had drifted too — 285 catalog components had none, and 18
tested slugs that had left the catalog. One `e2e/component-pages.spec.ts` now reads `components.tsv` and checks every component page,
so a catalog change needs no spec edit. The build fails rather than shipping a broken site when the headless components directory or a
vendored picker script is missing, and a new CI job, `eleventy-example`, builds the locale picker and the site and runs the whole
Playwright suite (1,293 tests).

## Dependabot alerts; the Eleventy example builds again — 2026-10-10

The Nuxt example overrides `@nuxt/devtools` to 4.0.0-beta.4: devtools 3.x imports `simple-git`'s default export, which the patched
`simple-git` 4.x line dropped, and devtools 4 no longer uses `simple-git` (four alerts, two critical). The Eleventy and Angular
examples drop `argparse` from `js-yaml` 3, which needs it only for its own CLI, so `sprintf-js` (no patched release) leaves both
trees. The two `braces` alerts, also unpatched, are dismissed: it arrives through chokidar 3 and fast-glob in build tooling fed only
the project's own glob patterns. Verifying the Eleventy change found the example had not built since 2026-09-16: the npm-scope rename
had turned its headless template path into `../@lilydesignsystem/nunjucks-headless`, and the picker scripts import the shared listbox
module by package name, which a browser cannot resolve — the layout now maps it with an import map.

## Guards against dead mirror links and stale registries — 2026-10-10

Deleting the subtree mirrors would have left the docs site full of 404s: its skills, examples, help and tutorial pages (in all 12
languages) linked to the mirror repositories, cloned them in their code samples, and the seven example apps' `package.json`
`repository` named them. Every such link now points into the monorepo — `…/lily-design-system/tree/main/<name>` for a subproject,
`…/blob/main/<name>/<path>` for a file in one, and `git clone …/lily-design-system` then `cd lily-design-system/<name>` for a clone —
and the example apps' `repository` names the monorepo with `directory`. `bin/test` now fails on any link to a mirror on GitHub, GitLab
or Codeberg (dated plans under `docs/superpowers` excepted) and on any tracked `.git-subtree-push` file or `bin/git-subtree-push`.
`bin/generate-registries --check` reports drift without writing, and `bin/test` runs it: the 2026-10-06 `DateRange`/`ReviewDate`/
`ChatComposer` tag changes had reached `components-categories.tsv` but not the seven example registries, which only CI's git-diff step
noticed. The spell-check word list gains the five words CI flagged. The help and "why" pages' prose, in all 12 languages, no
longer describes "separate Git repos per framework" or sends readers to "the relevant repo": it says to clone the monorepo and open the
library's directory, and issues go to the monorepo itself. The HTML headless WebDriverIO config fails a run unless every spec file
finished (any number with `--spec`): a local run interrupted before its first worker started had reported success having tested
nothing.

## Subtree mirrors removed: every subproject lives only in the monorepo — 2026-10-10

With packages publishing from the monorepo, the per-subproject `git subtree` mirror repositories had no remaining job, so they are
being deleted: 157 GitHub repositories (149 subprojects plus the 8 old `*-helpers` catalogs). The docs site,
`lilydesignsystem.github.io`, is the one exception: GitHub Pages serves the site from its own repository, so it stays a subtree,
pushed by `make github-pages` (`bin/make-github-pages`, the `github-pages` remote). In this repository: `bin/git-subtree-push` and all
151 `.git-subtree-push` files are removed; `bin/test` no longer requires one per subproject; `bin/sync-special-files` points each
subproject's generated `CITATION.cff`, `INSTALL.md` and changelog stub at its directory in the monorepo (the site keeps its own
repository URL) and labels its count "subprojects"; the special files themselves stay, because every published package still ships its
subproject's LICENSE. The architecture, tooling, special-files, GitHub Pages, helpers, frameworks, agent-skills, Dependabot and
trusted-publishing specs, `spec/index.md`, `AGENTS/lily.md`, `AGENTS/helpers.md`, `MAINTAINERS.md`, `docs/developing.md`,
`docs/releasing.md`, `plan.md` and the skills (including the maintainer skill's workflow) describe the monorepo as the only source
repository; dated history is kept as history. The GitHub deletions and the local git-remote cleanup are run by the maintainer (they
need the `delete_repo` token scope); the GitLab and Codeberg copies of the original 22 mirrors are deleted by hand on those forges.

## Monorepo publishing for npm and NuGet — 2026-10-10

Packages are built and published only from this monorepo, never from the per-subproject git subtree repositories, which stay as
read-only source mirrors. All 102 published `package.json` files (94 helper packages, 7 headless libraries, `@lilydesignsystem/themes`)
now have `repository` = `git+https://github.com/LilyDesignSystem/lily-design-system.git` with `directory` set to their own subproject,
and all 14 packable `.csproj` files have `<RepositoryUrl>` = the monorepo; every one previously named its own subtree repository
(the helper packages since the catalog moves earlier today). This was not cosmetic: npm `--provenance` rejects a publish whose
`repository.url` differs from the repository the workflow runs in, so the `publish` workflow's provenance publishing could not have
succeeded for any package, and indeed no release so far carries a provenance attestation (all were published locally). `ng-packagr`
carries the field into Angular's `dist/package.json`, and `dotnet pack` now writes the monorepo URL plus the exact commit into each
`.nuspec`. New `bin/check-package-metadata` enforces both rules, in `bin/test`, in CI's `verify` job, and as the first step of
`publish.yml`, before any registry is touched. `docs/releasing.md` gains a "Monorepo publishing" section and the release procedure
says to publish from a monorepo checkout (preferably via `publish.yml`, the only path that attests provenance);
`spec/trusted-publishing` records the change and the still-open item of a first provenance-attested release. No package versions
changed: the scripts never edit versions, and the new metadata ships with each package's next release.

## Blazor helpers: one top-level subproject per package; every catalog is now gone — 2026-10-10

The 13 packages in `lily-design-system-blazor-helpers` moved to the repository root, and the last catalog was deleted. The shared
test project became one per package (`tests/LilyDesignSystem.Blazor.{Package}.Tests.csproj`, compiling the package's own
`*Tests.cs`; each package's `.csproj` excludes `tests/` and names its own test assembly in `InternalsVisibleTo`). The headless
`ProjectReference` lost a `..\`; sibling references were already one level up. All 13 pass (456 tests: the catalog's 454 plus the two
new kanban-board and gantt-chart tests) and `dotnet pack` cleanly, with the right NuGet dependencies and each package's own
repository URL. `bin/list-helper-packages` reads `.csproj` sibling `ProjectReference`s for Blazor; `bin/publish-helpers` packs and pushes
per package; CI has a `dotnet-helper-packages` job; Dependabot's NuGet entries point at the new directories; generated
`INSTALL.md` files say `dotnet add package`. The Blazor example app's `ProjectReference`s were updated and it builds.

All eight frameworks' helpers are now 107 top-level subprojects; the specs, AGENTS files, `llms` files, `NEWS.md`, `plan.md` and the
docs site's help page (translated sentence in all 12 languages) describe that state. 150 published repositories.

## Nunjucks helpers: one top-level subproject per package; the catalog is deleted — 2026-10-10

The 14 packages in `lily-design-system-nunjucks-helpers` (the 13 helpers plus the shared `listbox-behavior`, which gains its own
`AGENTS.md` and a numbered `spec/index.md`) moved to the repository root the same way, and the catalog was deleted. Each builds with
its own `build.sh` (tsup on its `.client.js`, plus its `.njk` template copied into `dist/`). The tests' Nunjucks search paths, which
pointed at the catalog root and the repository root, now both point at the repository root, where every sibling and the headless
library sit. Lockfiles are seeded from the catalog's. All 14 build and pass (663 tests, as before). The Eleventy example app now
resolves helper templates and client scripts from the top-level packages. With no npm catalog left, CI's per-catalog `helpers`
job is gone. 138 published repositories.

Found while verifying, not caused by this move and not fixed here: the Eleventy app's `.eleventy.js` points its headless template
root at `../@lilydesignsystem/nunjucks-headless`, which does not exist, so `eleventy` fails with `template not found:
components/button/macro.njk` before and after this change; pointing it at `../lily-design-system-nunjucks-headless` builds all 588
pages.

## Web Components helpers: one top-level subproject per package; the catalog is deleted — 2026-10-10

The 13 packages in `lily-design-system-web-components-helpers` moved to the repository root the same way as the HTML packages they
were copied from, and the catalog was deleted. They import the headless library as a whole package, resolved in tests and types
from its built `dist/`. Lockfiles are seeded from the catalog's. All 13 build and pass (591 tests: the catalog's 589 plus the two
new kanban-board and gantt-chart tests). CI's `helper-packages` job now tests them, which CI never did for the catalog; Dependabot
still does not cover them, as before. 125 published repositories.

## HTML helpers: one top-level subproject per package; the catalog is deleted — 2026-10-10

The 13 packages in `lily-design-system-html-helpers` moved to the repository root the same way, and the catalog was deleted. Each
builds with its own `tsup` run (`dependencies` external, including the headless library's
`components/listbox-controller.js` subpath) and resolves that subpath in tests and types straight from the headless source,
which needs no build. Lockfiles are seeded from the catalog's. All 13 build and pass (593 tests: the catalog's 591 plus the two
new kanban-board and gantt-chart tests). `bin/sync` vendors the three pickers into the HTML example app from the new paths; CI's
helper-packages job builds a headless library only if it has a `build` script. 113 published repositories.

## Angular helpers: one top-level subproject per package; the catalog is deleted — 2026-10-10

The 13 packages in `lily-design-system-angular-helpers` moved to the repository root the same way, and the catalog was deleted.
Each builds with its own `ng-packagr` run into `dist/` and is published from there; its source `package.json` now has a
`prepublishOnly` that refuses a publish from the source directory (the 2026-10-08 failure mode: a package with no compiled code).
`tsconfig.json` pins `@angular/*` and `rxjs` to the package's own copy, since a sibling's `.d.ts` otherwise resolves a second copy
from its own `node_modules` and breaks signal-input type checks. Each lockfile is seeded from the catalog's, keeping the exact
dependency versions: a fresh resolve picks up jsdom 30.1.2, which breaks eight Angular focus tests (link-, menu-, settings-,
share-picker) that pass on 30.1.1 — a real regression to handle when Dependabot proposes it, not part of this move. All 13 build and
pass. CI's per-catalog "build sibling headless" step is gone (no remaining catalog needs it). 101 published repositories.

## Vue helpers: one top-level subproject per package; the catalog is deleted — 2026-10-10

The 13 packages in `lily-design-system-vue-helpers` moved to the repository root the same way, and the catalog was deleted. Each
builds with Vite library mode (every `dependencies`/`peerDependencies` entry external, so `picker-bar` keeps bare sibling imports)
plus `vue-tsc` declarations from its own `shims.d.ts`, and its test config dedupes `vue`. All 13 build and pass (529 tests: the
catalog's 527 plus the two new kanban-board and gantt-chart tests). 89 published repositories.

## React helpers: one top-level subproject per package; the catalog is deleted — 2026-10-10

The 13 packages in `lily-design-system-react-helpers` moved to the repository root the same way as Svelte's (below), and the
catalog was deleted. Each builds with its own `tsup` run from its own directory, so every `dependencies`/`peerDependencies` entry
stays external (`picker-bar`'s build keeps bare imports of its six sibling pickers), and its Vite config dedupes `react`/`react-dom`
because a sibling's built `dist/` resolves React from its own `node_modules`. Each package aliases its transitive Lily dependencies
to their local builds. All 13 build and pass (530 tests: the catalog's 528 plus the two new kanban-board and gantt-chart tests).
CI's `helper-packages` job, `bin/publish-helpers`, `bin/smoke-packages` and Dependabot cover them; a "React helper packages"
section in `spec/helpers` replaces the catalog; 77 published repositories.

## Svelte helpers: one top-level subproject per package; the catalog is deleted — 2026-10-10

The 14 packages left in `lily-design-system-svelte-helpers` moved to the repository root, joining
`lily-design-system-svelte-data-grid`, and the catalog was deleted (its history stays in git). Each package has its own toolchain
(`package.json` scripts and devDependencies, `pnpm-lock.yaml`, vite/vitest config, `tsconfig.json`, `build.js`), the helper
`AGENTS/` set the catalog carried, the 15 special files and a `.git-subtree-push`. A package that depends on a sibling (`picker-bar`
on six pickers, `gantt-chart` and `calendar` on `date-time-picker`) resolves it in local dev/test from the sibling's built
`dist/`; the new `bin/list-helper-packages <framework>` prints them in that build order. All 15 build, pass their tests (498 + the
data grid's 36), and pass `svelte-check` (examples and stories excluded from it; Node types for the three tests that read source
files). Tooling: CI has a `helper-packages` job, `bin/publish-helpers` and `bin/smoke-packages` use the new paths, Dependabot lists
the 15 directories, `bin/test`'s full-library Svelte check names its two subprojects outright, `bin/sync` leaves helper packages'
own `AGENTS/` alone, and `bin/sync-special-files` describes every helper package (65 published repositories). Docs: a "Svelte helper
packages" section in `spec/helpers` replaces the catalog as the index every other catalog's "canonical reference" now links to;
`spec/architecture` (37 implementation subprojects), `spec/index.md`, `AGENTS/lily.md`, `AGENTS/helpers.md`, `llms.txt`/`llms.json`,
the docs site's help and helpers-tutorial clone samples, and the Svelte helpers and Svelte umbrella skills are updated. The other
seven frameworks' catalogs follow the same way.

## Focus is not selection: table cells stop announcing the keyboard cursor as "selected" — 2026-10-10

The `active` prop on `DataTableTD`, `GanttTableTD` and `KanbanTableTD` set `aria-selected="true"` as well as the roving
`tabindex="0"`, so a screen reader announced every focused cell as "selected" — misleading in any grid, and wrong in one with real
selection. `active` now sets only `tabindex`; a grid with real selection sets `aria-selected` itself. Fixed in the three
libraries that have the prop (Svelte, both copies; React; Vue; the other five libraries' cells have no `active` prop) and in the
kanban-board and gantt-chart helpers that hand-rolled the same cursor (Angular, HTML, Web Components, Blazor). The Svelte, React and
Vue kanban-board and gantt-chart helpers are fixed through the headless cells. Every changed test (the three cells' "active"
tests, and a new "no cell carries aria-selected" test in all 14 kanban-board and gantt-chart helpers) failed against the old code.
The cell contracts in `components/{data,gantt,kanban}-table-td/AGENTS.md` now say so; the helper specs that described
`aria-selected` as the roving cursor are updated. No theme styled these cells by `aria-selected`; `calendar-table-td`'s
`aria-selected` is a real date selection and is unchanged. Also in the data grid 0.3.0 (not yet released): focus follows clicks,
the tab stop survives shrinking rows/columns, `aria-rowcount`/`aria-rowindex` when paginated, page announcements, column `compare`.

## `lily-design-system-svelte-data-grid` becomes its own subproject; data grid 0.2.0 — 2026-10-09

The Svelte data grid moved out of `lily-design-system-svelte-helpers` to a top-level subproject with its own toolchain
(`package.json` devDependencies and scripts, `pnpm-lock.yaml`, vite/vitest config, `build.js`), `.git-subtree-push`, `AGENTS/` and
synced special files. It is the only `*-data-grid` in any helpers catalog, so it is the only one moved. Tooling follows it: `bin/test`
keeps it out of the full-catalog Svelte check, `bin/publish-helpers` publishes it, the CI helpers job builds and tests it, and
`bin/sync-special-files` gains a `package` kind so it is not described as an example app. Version 0.2.0 also fixes page-relative
default row ids (page 2's first row reused page 1's id) and Shift-range selection on later pages, removes three hot-path multipliers
(sort accessor calls, per-keystroke filter reformatting, per-row `selected.includes`), and adds a typed `cell` snippet per column —
prompted by an external practitioner write-up on profiling a large Svelte 5 data grid (source redacted; see the package spec §11).

## `menu-picker` and `settings-picker`, two more pickers, in all eight catalogs — 2026-10-08

Two new free-standing helpers: an icon button (a hamburger, a cog — bundled SVGs on the shared 16x16 grid) that opens a dropdown of
**whatever the app provides**. A disclosure, not an ARIA menu: the panel is a named `role="group"`; it closes on select, Escape, Tab,
outside click and focus-out (Blazor: button, Escape and the content's `Close()`), the content receives a `close()`, `open` is
bindable, and the picker tooltip applies. No default content, no English; not part of `picker-bar`. 80 `*-picker` packages now
(8 catalogs x 10). Contracts: `spec/menu-picker`, `spec/settings-picker`; the 45 `themes/` style them (popup placement
included); `bin/smoke-packages`, `bin/check-theme` and the install tables know them. Suites green: Svelte 518, React 528, Vue 527,
Angular 561, HTML 591, Web Components 589, Nunjucks 663, Blazor 454. A real-browser check against the built HTML packages found
and fixed one bug the jsdom suite could not see: an element upgraded in place (markup parsed before the element was defined)
rendered from `attributeChangedCallback` before capturing its children, nesting a second picker inside the panel (test 7.5b).
Published 2026-10-08 as 0.1.0 (npm, and NuGet through `publish.yml`). The three Angular packages that went out from the source directory instead of `dist/` (`angular-menu-picker` and `angular-settings-picker` 0.1.0, `angular-link-picker` 0.1.1) carry no compiled code and are deprecated on npm; `0.1.1`, `0.1.1` and `0.1.2` replace them. Angular helpers publish from `dist/`.

## Docs site: no smooth scrolling — 2026-10-07

Removed `html { scroll-behavior: smooth }` from the site stylesheet: SvelteKit scrolls to the top after every navigation, and smooth
scrolling turned that into a visible animation. A new page now appears at the top at once.

## Docs site: link picker renamed "Places" and not underlined; locale home pages gain the framework icons — 2026-10-07

The header link picker's name is now "Places" (translated in all 12 languages), its menu entries are no longer underlined (the site's bare
`a` rule outranked the themes' zero-specificity `text-decoration: none`), and every locale home page (`/en-gb/`, `/fr-001/`, …) shows the
same framework icon row as the English home page.

## Locale routes drop the `/locales/` prefix — 2026-10-07

`/locales/en-us/` is now `/en-us/`, `/locales/cy-gb/help/` is `/cy-gb/help/`, for all 15 locales; only the locale list stays at `/locales/`.
The old `/locales/<code>/` URLs are gone (404) by decision, not redirected. `bin/test` now forbids bare-language route directories and
anything under `src/routes/locales/` except the index.

## Docs-site main pages translated into 11 languages — 2026-10-07

About, Why Lily, Accessibility, Help, Comparisons, Tutorials, Examples and Skills now exist at `/locales/<code>/<page>/` for all
non-English locales (Arabic, Bengali, Welsh (`cy-001` and `cy-gb`), Spanish, French, Hindi, Indonesian, Portuguese, Russian, Urdu,
Chinese): 96 pages. English remains the source (`bin/extract-site-pages`); `bin/check-site-page-translations` and
`bin/generate-locale-pages --check` run in `bin/test`. The header nav, footer, locale home cards and the link picker follow the
visitor's locale. `tests/locale-pages.spec.ts` (101 specs) and an axe sweep of all 96 pages are clean. Welsh follows TermCymru; the
other ten languages are machine translations that need native-speaker review. Fixed stale facts on the English pages on the way (Next.js
16, Nuxt 4, Angular 22, `lily-design-system-skill`).

## `bin/check-class-names`: the CSS class-name audit, automated — 2026-10-06

Every implementation of every component in all eight headless libraries must carry its slug as the base class,
first in a class list (the styling contract of `AGENTS/headless.md`). Result: 571/571 in Svelte, React, Vue,
Angular, HTML, Blazor and Nunjucks and 536/536 in Web Components (35 permanently excluded) — no gaps, so no
component changed. Comments are stripped before matching, and two deliberate mutations (a renamed hook; a hook moved
behind another class) are each caught. Wired into `bin/test` and CI. It verifies presence and order in the source,
not that the class sits on the root element.

## Docs-site header gains the link picker; home-page locale redirect and locale-directory rule go live — 2026-10-07

The header's `picker-bar` is now 0.3.0 and renders `link-picker` (a home icon, "Pages" / "Tudalennau" / … in all 15 locales) as its
leftmost icon, listing pages the site really has — Home (the locale's own home), About, Help, Why — with the current page marked and
client-side navigation. The site has no Contact Us or Privacy Policy page, so those two are not listed. The same deploy ships the
browser-language redirect with its `*-001` fallback (`en-AU` → `/locales/en-001/`), the `cy-gb` locale, and the rule that locale
directories are `<language>-<region>`. Verified: docs-site suite 2,880 passed, 0 failed (new `tests/header-links.spec.ts`; the popup
test now covers the link picker); axe over 575 pages, 0 violations.

## 0.9.0 — `link-picker`, an eighth picker, and a leftmost link picker in `picker-bar` — 2026-10-07

A new helper in all eight catalogs: a **home icon** opening a dropdown of **page links the app defines** (Home → `/`, About Us,
Contact Us, Privacy Policy, …). A disclosure of real `<a>` links like `share-picker`, not a menu; no default links and no English;
the picker tooltip; keyboard per the disclosure pattern; `aria-current="page"` and `newTab` per link. Client-side routing is the
app's — a `navigate` hook (Svelte, React, Vue, Angular), a cancelable `navigate` event (HTML, Web Components), client-runtime hooks
(Nunjucks), or nothing (Blazor's router intercepts the links). Packages: `@lilydesignsystem/{svelte,react,vue,angular,html,
nunjucks,web-components}-link-picker` and `LilyDesignSystem.Blazor.LinkPicker`, all 0.1.0, each with a spec, 24–26 tests (one per
clause) and examples for Home, About Us, Contact Us and Privacy Policy. `picker-bar` 0.3.0 (additive) renders it as the
**leftmost** icon when given `links` (and `labels.link`); without them nothing changes. All 45 themes style it (popup anchored and
flipped at the window edge; `bin/check-theme` knows the new hooks); a new `spec/link-picker` topic; `bin/smoke-packages` renders it
in each consumer; `bin/sync-special-files`'s install tables list it (and the previously missing search-picker). Picker count 56 → 64.
Published with `@lilydesignsystem/themes` 0.4.0 (the new class hooks). Not yet wired into the docs site's header.

## 0.8.0 — `DateRange` and `ReviewDate` contracts, theme error contrast, class-name audit — 2026-10-06

Rolls up the four entries below (all breaking for some consumers, hence the minor bump) and publishes them:
`DateRange` is a `<fieldset>` of two date inputs in all eight libraries; `ReviewDate` is a `<time>` everywhere;
every theme's error text now meets WCAG contrast; `bin/check-class-names` is part of `bin/test` and CI; the docs
site's axe sweep (575 pages) is clean. Packages published with it: angular-headless 0.5.0, web-components-headless
0.5.0, html-headless 0.6.0, nunjucks-headless 0.4.0, Blazor headless 0.4.0, `@lilydesignsystem/themes` 0.3.0.
svelte/react/vue headless and every helper package are unchanged and stay at their versions.

## Docs-site home page redirects by browser language — 2026-10-07

On the first visit of a session, `/` now sends a visitor whose browser language has a matching `/locales/<code>/` route
there (`cy-GB`/`cy_GB` → `/locales/cy-gb/`, `fr-CA` → `/locales/fr-001/`, `zh-Hans-CN` → `/locales/zh-cn/`). Region first,
then the language's international `-001` route (`en-AU` → `/locales/en-001/`, `fr-CA` → `/locales/fr-001/`); no other fallbacks.
(crawlers and the prerendered page are unchanged), once per session, `replaceState`. `src/lib/locale-redirect.ts` holds
the pure matcher. `en-US` and `en-GB` browsers are redirected to the site's English variants, and `en`/`en-AU` to `/locales/en-001/`, which all carry
the same English text. Deployed 2026-10-07 (the first version, which kept `en`/`en-AU` on `/`; the `-001` fallback for them was added after).

## Picker popups no longer slide the page — 2026-10-06

Reported on lilydesignsystem.com: clicking the theme picker made the page slide sideways. The theme list (508px:
long theme names on one line) opened left-aligned under a button on the right of the header, ran 236px past the
window, and focusing it scrolled the document 231px. All 45 themes now place the popups with CSS anchor positioning:
`position: fixed` (so the viewport is the containing block), `position-area: block-end span-inline-end`, flip
fallbacks (`flip-inline`, `flip-block`), `width: max-content` capped at `100vw - 1rem`. Verified in Chromium, Firefox
and WebKit at 1280 px and 390 px, left-to-right and right-to-left, for the theme, locale, text-size, share and search
popups: no sideways scroll, every popup inside the viewport. (WebKit's `share-picker` opens the native share sheet
instead of the list, so it is not testable there.) `.motion-picker-list` / `-option` had no theme rules at all in any
of the 45 themes and now share the same ones. New regression test `tests/header-popups.spec.ts` (10 cases): fails on the
old CSS (6 failures), passes now; docs-site suite 2,865 passed, 0 failed. Browsers without anchor positioning keep the
old absolute placement. Released as `@lilydesignsystem/themes` 0.3.1 (CSS-only patch).

## Docs-site Playwright suite repaired; header search goes live — 2026-10-06

The 1,873-passed figure recorded for the docs site on 2026-10-06 was wrong: runs were piped through `tail`, which hid
the failure count and the exit status. A JSON-reported run showed **295 failing** of 2,855 — the 166 specs that
`bin/generate-site-pages` had written that day: their title pattern lost its backslashes (`\s+` became `s+`), and
their H1 check expected the PascalCase name while rebuilt pages carry the docs' spaced title. The generator now
normalises spaces and case for both checks, marks the specs it writes (`// Generated by bin/generate-site-pages`) and
overwrites only marked files, never the hand-written ones. Result: **2,855 passed, 0 failed**. The same sweep found that
the docs-site deploy had been failing since 2026-10-05: `pnpm-lock.yaml` still pinned `svelte-picker-bar` ^0.1.0 while
`package.json` required ^0.2.0 (`ERR_PNPM_OUTDATED_LOCKFILE`). Fixing it meant adopting picker-bar 0.2.0 properly: the
header's search picker now exists (labels in all 15 locales; it navigates to `/components/?<text>`, which filters the
catalog), `cy-gb` was added, and the Welsh strings were improved against TermCymru. Axe over 575 pages: 0 violations.

## Error text contrast in all 45 themes; docs-site axe sweep clean — 2026-10-06

26 of the 45 reference themes failed WCAG contrast for `.error-message` (2.35–4.4:1): they coloured error text
with `--color-error`, which is a fill colour, on a callout tinted with the same colour. Themes now define
`--lily-error-text` (the error colour mixed 22% into the theme's own `--color-base-content`, so a host page that
overrides `--lily-text` cannot break it) and use it for the three text uses: `.error-message`, a failed
`.validation-list-item` and the `.dont-list-item` marker. Error text is a little darker/less saturated than before.
Verified by switching all 45 themes on `/components/error-message/` under axe: 0 failures (was 26). Also on the docs
site: every hand-written `<pre>` is now keyboard-focusable, and a full axe sweep of 575 pages (home, catalog,
tutorials, accessibility and all 571 component pages, WCAG 2.0–2.2 A/AA tags) reports 0 violations. The
`@lilydesignsystem/themes` package copy is not yet republished.

## `DateRange` is a fieldset everywhere; `ReviewDate` is a `<time>` in Angular — 2026-10-06

Closes the long-open angular-headless item. The catalog's `AGENTS.md` said `<span>` for `date-range`
while its own prose, Svelte, React and Vue used a `<fieldset>` with two `<input type="date">`;
angular-headless rendered a bare `<div>`, Blazor and Web Components a `<span role="group">`, HTML and
Nunjucks a display `<span>` of `<time>`s. Maintainer decision: fieldset. All eight libraries now render
`<fieldset class="date-range" aria-label>` holding two `<input class="date-input" type="date" aria-label>`;
Angular (`start`/`end` models), Blazor (`@bind-Start`/`@bind-End`) and Web Components are two-way; the
Nunjucks macro's params changed (`label`, `startLabel`, `endLabel`, `start`, `end`, `startName`, `endName`)
— **breaking** for HTML, Nunjucks, Blazor, Angular and Web Components consumers. `ReviewDate` in
angular-headless is now a `<time datetime>`. The canonical demo and the Angular example workaround were
replaced. Verified: angular-headless 1,517, Nunjucks 3,448, Web Components 3,180, Blazor 2,108, HTML
WebdriverIO `date-range` in Chrome 154; Angular examples 994 unit tests, build and the timeline/date-range
Playwright+axe specs; SvelteKit examples date-range axe. Not yet published. `ReviewDate` in Blazor, HTML and
Nunjucks still differs (tasks P9-T15).

## `ReviewDate` is a `<time>` in Blazor, HTML and Nunjucks; `date-range` description corrected — 2026-10-06

Finishes the alignment started in the entry below. `ReviewDate` rendered `<span aria-label>` in Blazor and HTML
and a `<p>` of two `<span><time>` blocks in Nunjucks; all three now render `<time class="review-date"
aria-label datetime>` like every other library, and `components/review-date/AGENTS.md` says `<time>`.
**Breaking**: the Nunjucks macro's params are now `datetime`, `text`, `label` (the built-in "next review due"
line is gone — call it twice); Blazor gains `Datetime`. The catalog description of `date-range` ("a display of a
start and end date range") became "paired start and end date inputs" in `components.tsv`, the CSS template, every
registry and doc, and the docs-site pages. Verified: Nunjucks 3,449, Blazor 2,110, HTML WebdriverIO
`review-date` in Chrome 154, `bin/test`, `bin/check-coverage`, `bin/check-links`, the docs-site build and
date-range/review-date Playwright (10 passed), SvelteKit and Nunjucks examples date-range/review-date (8 and 4
passed). Not yet published.

## 0.7.0 — October 2026: 571 components, demonstration pages, documentation sweep — 2026-10-06

The monorepo's first tag since 0.6.0 (2026-08-26). It rolls up the October work, all of it already
recorded in the dated entries below and published as package releases (headless 0.4.0, html 0.5.0,
nunjucks 0.3.0, Blazor 0.3.0, themes 0.2.0, every helper package):

- **Catalog 491 → 571**: 48 national-identifier components (2026-09-22) and 32 components from the Baby UI
  survey and maintainer requests (charts, `tool-call` + five parts, `streaming-text`, `mark`,
  `chat-composer`, `one-time-password-input`, `multi-select`, the calendar views, …).
- **Pickers**: `search-picker` and `picker-bar` gain search; every picker has a hoverable, dismissable tooltip.
- **Demonstration pages** in every example app and the docs site render the live demo, rendered variants and a
  real usage example (`bin/generate-examples`, `bin/generate-site-pages`, `component-variants.json`).
- **Documentation sweep**: counts, versions and contracts brought up to date across `spec/`, `AGENTS/`, the
  26 Claude Skills, `llms.txt`/`llms.json`, the generated per-repository files and the docs site;
  `spec/index.md` cut from 68 KB to under 40 KB (history moved to `spec/history/`); `plan.md`/`tasks.md`
  rewritten to current state; `angular-headless` spec and index brought up to date.
- **New tool**: `bin/generate-sitemap` writes the docs site's `sitemap.xml` (610 URLs, was a hand-kept 15) from
  the route tree; `--check` reports drift.
- **Fixes**: `bin/sync` now keeps the site's copy of the 45 themes in step (it had drifted); raw HTML in component
  descriptions no longer renders as live form controls on the docs site; 166 missing site Playwright specs written.
- **Verified**: `bin/test`, `bin/check-links`, `bin/check-coverage`, `bin/smoke-packages` (all packages OK), docs
  site `npm run check` and build, docs-site Playwright — _corrected_: this figure was originally recorded as 1,873 passed, but that run hid 295 failures (166 newly generated specs with a broken title regex, 129 H1 checks); see "Docs-site Playwright suite repaired" below the 0.8.0 entry.

## `chat-composer`, catalog 570 → 571 — 2026-10-05

Baby UI's `composer` built narrowly (maintainer decision; Baby UI's
`chat-composer`, a whole chat panel, is composition and was not built): a
`<form>` with a growing `<textarea>` and ONE button that is send normally
and stop while `busy`, so it keeps focus across the swap. Enter sends,
Shift+Enter inserts a line break, Enter during IME composition (a Japanese
conversion, say) does nothing — the part chat inputs most often get wrong. The
send button is disabled, never hidden, when empty. `rows` follows the line
count between `minRows` and `maxRows`. It never clears the text, animates or
carries strings (textarea name, send word and stop word are required props);
models, attachments and menus are consumer composition in the default slot.
All eight headless libraries. Documented deviations: **Blazor** has no JS
interop, so plain Enter inserts a line break there (send by the button or
Ctrl/Cmd+Enter); **Nunjucks and HTML** are markup-only (correct initial
state, no live behaviour; the Web Components element has it). Verified:
Svelte 30 (two trees; +15 examples), React 16, Vue 16, Angular 15, Blazor
14, Nunjucks 11, Web Components 16, HTML 1 spec in real Chrome. Not yet
published.

## `mark`, catalog 569 → 570 — 2026-10-05

A small semantic component, maintainer-requested after the Baby UI survey
(Baby UI's own `marker` is an animated hand-drawn effect, which Lily does not
do): a headless wrapper around the native `<mark class="mark">` — text
highlighted for reference or relevance, such as a search match — alongside
`kbd` and `code`. No ARIA, state or strings; consumers can pass
`aria-label`/`aria-roledescription` through rest props. `mark` joins the
suffix→element table. All eight headless libraries; the 45 themes restyle it
from their own surface/text tokens. Verified: Svelte 8 (+4 examples), React
4, Vue 3, Angular 3, Blazor 10, Nunjucks 5, Web Components 5, HTML 1 spec in
real Chrome. Not yet published.

## `tool-call` and five inner parts, catalog 563 → 569 — 2026-10-05

From the Baby UI triage: `tool-call` (a native `<details>`, closed by default,
`status` pending | running | done | error → `data-status`, `aria-busy` only
while running, `open` bindable) with `tool-call-name`, `tool-call-status`
(the visible status word, so state is never colour alone), `tool-call-input`
and `tool-call-output` (named groups when `label` is given) and
`tool-call-error` (`role="alert"`; the docs say to open the call on error,
since an alert inside a closed `<details>` is not announced). The summary
slot is per framework (snippet / prop / named slot / projected
`toolCallSummary` element / `Summary` fragment / `params.summary` /
`slot="summary"`). All eight headless libraries. `tool-chips`, the other
Baby UI tool component, is deferred (maintainer decision). Verified: Svelte
64 (+32 examples), React 32, Vue 26, Angular 25, Blazor 33, Nunjucks 38,
Web Components 38, HTML 6 specs in real Chrome. Not yet published.

## `streaming-text`, catalog 562 → 563 — 2026-10-05

From the Baby UI triage, kept deliberately narrow (maintainer decision): a
`<div role="status" aria-live="polite" aria-atomic="true">` that goes busy
(`aria-busy="true"`, `data-streaming="true"`) while `streaming` is true so
assistive technology holds announcements, then announces the finished text
once when it clears. No timing, word splitting, animation, caret, sources,
citations, actions or follow-ups — those stay consumer concerns or separate
components. Same `streaming` convention as `thinking`. All eight headless
libraries (Web Components reacts to the `streaming`/`label` attributes
changing). Verified: Svelte 18 (+9 examples), React 9, Vue 8, Angular 7,
Blazor 9, Nunjucks 9, Web Components 10, HTML 1 spec in real Chrome. Not yet
published.

## 7 more charts, catalog 555 → 562 — 2026-10-05

From the deferred part of the Baby UI triage: `pie-chart`, `ring-chart`,
`funnel-chart`, `candlestick-chart`, `composed-chart`, `choropleth-chart`
and `sunburst-chart`, all with the graphic + optional data-table structure
(`<figure>` > `.{chart}-graphic[role=img]` + sibling `.{chart}-data-table`),
`label` optional, in all eight headless libraries. Also: `-graphic` and
`-data-table` hooks added to `css-style-sheet-template.css` for all 16
charts, theme rules for the new containers and every data-table wrapper
in all 45 themes, real demos, and the Nunjucks Eleventy pages for all 12
non-gauge/heatmap/radar/sankey charts now show an svg plus a data table.
Verified: Svelte 140 (+70 in the examples app), React 70, Vue 63, Angular
70, Blazor 70, Nunjucks 77, Web Components 63, HTML 16 chart specs in real
Chrome; `bin/check-coverage` (0 drift), `bin/check-theme`, Chromium axe on
the seven demo pages. Not yet published.

## Existing charts migrated to graphic + data-table — 2026-10-05 (breaking)

`area-chart`, `bar-chart`, `column-chart`, `line-chart` and `scatter-chart`
now share the structure the four new charts introduced: `<figure
class="{chart}">` holding a `<div class="{chart}-graphic" role="img"
aria-label>` and, when supplied, a sibling `<div
class="{chart}-data-table">` (a `dataTable` snippet/prop/slot/fragment per
framework, a `[dataTable]` projected element in Angular, `slot="data-table"`
in Web Components). `role="img"` therefore moved off the `<figure>`; a table
inside a `role="img"` element is presentational and was unreachable to
assistive technology — `bar-chart`'s docs already promised a `dataTable` slot
that no library but Web Components implemented, and Web Components put it
inside the image. Angular's `BarChart` had no `role="img"` at all and now
matches the rest. `label` stays optional on these five. `aria-describedby`
(rest props) still lands on the `<figure>` except in Angular and Nunjucks
(`describedBy` → the image wrapper). **Breaking** markup change in all eight
headless libraries — minor bump while 0.x. Verified: Svelte 100 (+50 in the
examples app), React 50, Vue 45, Angular 50, Blazor 50, Nunjucks 55, Web
Components 40, HTML 9 specs (all nine charts) in real Chrome. The five
example-app demos are unchanged placeholders.

## 16 new components, catalog 539 → 555 — 2026-10-05

Maintainer-selected from a triage of Baby UI's 239 components against the
catalog (ideas only; no code copied). New: `one-time-password-input`
(one native input with `autocomplete="one-time-code"`, not segmented
boxes), `multi-select`, `multi-select-with-extras`, `empty-state`,
`show-more`, `kbd-shortcut`, `calendar-year-table`,
`calendar-month-table`, `calendar-week-table`, `calendar-day-table`
(structural `role="grid"` wrappers reusing the `calendar-table-*`
sub-elements), `thinking` (a native `<details>` for an AI agent's
reasoning, with `streaming`), `gauge-chart`, `heatmap-chart`,
`radar-chart`, `sankey-chart` (mirroring `bar-chart`) and `file-tree`
(an APG tree root owning roving tabindex, arrows, Home/End, `*` and
typeahead). All eight headless libraries, with tests per documented
behaviour: React 555 files / 3,094 tests, Vue 3,082, Angular 1,345,
Blazor 1,932, Nunjucks 3,263, Web Components 521 files / 3,048, HTML 16
new specs in real Chrome; Svelte canonical. The 45 themes style them;
`bin/test`, `bin/check-coverage` (0 drift) and a Chromium axe sweep of
the 16 demo pages pass. The four charts also take an optional data table (a `dataTable` snippet/prop/slot/fragment per framework, a `[dataTable]` projected element in Angular, `slot="data-table"` in Web Components): it renders in `.{chart}-data-table`, a sibling of a new `.{chart}-graphic` `role="img"` wrapper, because a table inside a `role="img"` element would be invisible to assistive technology — so `role="img"` moved off the `<figure>` for these four (unlike `bar-chart` and the other existing charts, which a follow-up could migrate the same way). Not yet published. Deferred from the same
triage: the rest of Baby UI's primitives, blocks, animated/text/
background effects, OG images and emails; most agent-UI components and
the remaining chart types.

## Tooltips on every picker — 2026-10-04

Maintainer-directed: all seven pickers in all eight catalogs (56 packages)
render a `<div class="{helper}-tooltip" role="tooltip" hidden>` after their
icon button, holding the button's own `label` (no new prop, no new English
text). Shown on pointer hover over the button or the tooltip itself
(hoverable) and on keyboard focus (`:focus-visible`); `Escape` dismisses it wherever focus is (a real-browser run found a button-only handler left a hover-shown tooltip undismissable);
never shown while the popup is open (WCAG 1.4.13). Deliberately **not**
linked by `aria-describedby`: it duplicates the `aria-label`, so linking
would announce the name twice. The 45 reference themes style it (inverse
page colours, a `::before` strip bridging the gap to the button). Blazor
tells pointer focus from keyboard focus by a preceding `mousedown`, since
`:focus-visible` needs JS interop. Additive: new class hook, minor bump
for the affected packages. `picker-bar` bumped 0.1.0 → 0.2.0 for the
earlier breaking `labels` change. Full suites green in every catalog; not
verified in real Chromium and WebKit (HTML catalog), and not published.

## New helper: `search-picker`, first in `picker-bar` — 2026-10-02

**`search-picker`** (maintainer-directed) ships in all eight `*-helpers`
catalogs as `@lilydesignsystem/{framework}-search-picker` (Blazor:
`LilyDesignSystem.Blazor.SearchPicker`), version 0.1.0, not yet
published. A magnifying-glass icon button opens a dropdown holding a real
`<form role="search">`: a `type="search"` field and, at its right, a
submit button labelled `⏎` (U+23CE). Return in the field, or the `⏎`
button, navigates to `/?<text>` — a search for `foo` goes to `/?foo`.

- The query is trimmed and URI-encoded (`foo bar` → `/?foo%20bar`,
  `a&b` → `/?a%26b`); an empty query goes nowhere. A native GET form
  would send `/?name=value`, so the component cancels the native
  submission and navigates itself; the form keeps `action`/`method="get"`
  so its semantics stay truthful.
- `action` (default `/`) changes the path; `navigate` (default
  `location.assign`, a real GET) swaps in a client-side router;
  `onSearch` observes the query.
- `⏎` is the visible label only (`aria-hidden`); the accessible names
  come from three required props — `label`, `inputLabel`,
  `submitLabel` — with no English defaults. `RETURN_SYMBOL` is exported
  as a bare literal, and `bin/test`'s glyph check now covers it.
- Svelte is canonical; the other seven are idiom ports (Vue `@search`,
  Angular's `searched` output — a `(search)` binding would also catch the
  field's native `search` event — custom elements with a bubbling
  `search` event, a Nunjucks macro plus client script, Blazor with
  `NavigationManager.NavigateTo(href, forceLoad: true)`). Tests, one per
  spec clause, each shown to fail when the implementation is broken:
  Svelte 24, React 25, Vue 24, Angular 24, HTML 32, Web Components 32,
  Nunjucks 35, Blazor 26.

**A real Safari bug, caught before release.** Every first draft closed the
panel when focus left the root with no `relatedTarget`. Safari does not
focus a `<button>` on click, so pressing `⏎` blurred the field with no new
focus target, the panel closed before the click landed, and the search
never ran — reproduced in real WebKit (Chromium was fine), as was the
icon button re-opening instead of toggling closed. Now a focusout with no
`relatedTarget` never closes the panel (Blazor, which cannot read
`relatedTarget`, waits for the causing click instead). Confirmed in real
WebKit and Chromium for the Svelte, React, Vue, HTML, Web Components and
Nunjucks ports; Angular and Blazor by unit test.

**`picker-bar`** now renders `search-picker` first, before theme, locale,
text size and share, in all eight catalogs. **Breaking:** `labels` gains
three required names — `search`, `searchInput`, `searchSubmit` — recorded
as Unreleased in each `picker-bar` CHANGELOG, for a minor bump. A
`searchProps` bag (Angular: flattened `search*` inputs; Blazor:
`SearchAttributes`) forwards the rest.

The 45 root `themes/` style the new hooks: the panel is positioned like
the other pickers' popups, and the field and `⏎` button sit in one row
(`bin/check-theme` now covers `search-picker`). Synced to the seven
example apps, the docs site and the subprojects' `AGENTS/`. Also fixed:
five Web Components pickers' `AGENTS.md` claimed "no runtime
dependencies" while depending on `web-components-headless`.

## SvelteKit 3, and every open Dependabot alert resolved — 2026-10-02

**SvelteKit 2 → 3** in the four Svelte subprojects that depend on it
(svelte-sveltekit-examples, the docs site, svelte-headless, and
svelte-theme-picker's example), started with `sv migrate sveltekit-3`
and finished by hand. Config moves from `svelte.config.js` into the
`sveltekit()` Vite plugin, `$lib` becomes a `#lib` subpath import, and
tsconfig extends `$app/tsconfig`. The tool's output needed four
corrections:

- It pinned prerelease ranges (`^3.0.0-next.0`), and its lockfiles
  resolved `@sveltejs/kit@3.0.0-next.31`; now stable `^3.0.0` /
  adapter-auto `^8.0.0` / adapter-static `^4.0.0`.
- SvelteKit 3 needs `cookie@^2.0.1`, but four `pnpm-workspace.yaml`
  files still forced `cookie@0.7.2` (a GHSA-pxg6-pf52-xh8x workaround
  for SvelteKit 2's hard `^0.6.0` pin). The overrides are removed; 2.x
  is past that fix anyway.
- svelte-headless is a plain Svelte library, not a SvelteKit app: the
  tool deleted the `svelte.config.js` its `@sveltejs/package` build
  still reads, and added a `sveltekit()` plugin beside the existing
  `svelte()` one. Both reverted; svelte raised to `^5.57.1`.
- `#lib` import maps were added to svelte-headless and
  svelte-theme-picker, which have no `src/lib/index.js`; removed.

One real behaviour change surfaced only in a browser: LocalePicker fires
`onChange` once on mount with the page's own locale, and the docs site's
handler called `goto('/locales/<code>/')` unconditionally. SvelteKit 2
silently dropped a `goto` made before its router was initialised;
SvelteKit 3 performs it, so every non-locale page redirected to
`/locales/en-001/` on load (about 280 of the site's 2,025 Playwright
tests failed). `SitePreferences.svelte` now navigates only when the
chosen locale differs from the page's.

**Dependabot.** All 104 open alerts across 20 lockfiles are resolved and
the 30 open PRs are superseded: their version floors were applied
directly and every lockfile refreshed within its ranges (the non-Svelte
half landed separately in `a9d840d96`). Two needed overrides because no
in-range fix exists: `serialize-javascript` 7.1.2 (mocha still asks for
^6), and `webpack-dev-middleware` ^7.4.6 under
`@storybook/builder-webpack5`, whose latest release still requires the
never-patched 6.x line.

Verified: svelte-headless 5,233 tests + build; svelte-helpers 359;
svelte-sveltekit-examples 2,505 unit + build + 36 Playwright (pickers,
theme switching, accessibility); docs site `svelte-check` 0 errors and
2,025/2,025 Playwright. svelte-sveltekit-examples' type-check reports 679
errors, but they predate the migration (678 at HEAD; the +1 is the
existing `GanttTableTR.svelte` / `GanttTableTr.svelte` casing clash now
reported from both files).

## React/Vue/Angular helpers: `*-headless` range widened to `^0.2.0` — 2026-10-01

The same defect the Svelte catalog fixed in its pickers' 0.1.2,
never ported: 22 published React, Vue and Angular helpers (every
`*-picker` plus react/angular `gantt-chart` and `kanban-board`)
compose the headless `IconButton`/`Listbox` with props that only
exist in `*-headless` 0.2.0, but declared `^0.1.0`, which never
resolves to 0.2.x. A fresh install therefore got headless 0.1.0, the
props were dropped (React logged `does not recognize the baseClass
prop`), and the pickers broke: Escape left `aria-expanded="true"` and
selecting an option never applied it. Found when the React, Vue and
Angular example apps' picker e2e tests failed after moving off their
exact `0.1.0` pins; confirmed by forcing headless 0.2.0 in the React
and Angular apps, which made every test pass. Fixed by widening the
range to `^0.2.0` and patch-releasing all 22; no source change.
`bin/smoke-packages` is now free of those React prop warnings.

Also fixed: the HTML example app's three pickers had not rendered
since 2026-09-25 (`d054e7ba3`). Their vendored builds import
`@lilydesignsystem/html-headless/components/listbox-controller.js` by
bare specifier, which a static page with no import map cannot
resolve. `bin/sync` now vendors `listbox-controller.js` beside the
pickers and rewrites that import to `./listbox-controller.js`.

## `html-headless` 0.3.0 and the HTML pickers' dependency widened — 2026-10-01

Every `@lilydesignsystem/html-*-picker` (theme, locale, text-size,
motion) and `html-kanban-board` imports
`@lilydesignsystem/html-headless/components/listbox-controller.js`, but no
published html-headless delivered it: 0.1.x predates the module, and
0.2.0 both left it out of `files` and blocked it with a legacy
folder-mapping `exports` entry. So every published version of those five
packages failed to import from a real npm install
(`ERR_PACKAGE_PATH_NOT_EXPORTED`). The fix (`61931772d`, 2026-09-25)
was committed but never released, and `bin/smoke-packages`' html-helpers
section had been failing against the registry ever since. It surfaced
while releasing the locale-picker icon, below. Released now as
html-headless **0.3.0** (minor, not patch, because it also carries 48
new national-identifier components), with the five dependents widened to
`^0.3.0`: theme/text-size/motion/locale-picker 0.1.2, kanban-board
0.1.1. No source change in any dependent.

## `locale-picker` globe icon redrawn — 2026-10-01

The default `locale-picker` icon now follows
[Wikimedia Commons' Globe_icon.svg](https://commons.wikimedia.org/wiki/File:Globe_icon.svg):
the single-ellipse meridian plus equator becomes a full graticule
(equator, central meridian, two curved meridians, two curved parallels)
on the same `viewBox="0 0 16 16"`, `r="6"` circle as the other
page-header icons. The graticule path carries `stroke-width="1.1"`
under the circle's inherited `1.6`, keeping the source's 26:18
outline-to-interior weight ratio — at 1.6 throughout, six interior
lines fill in at 1.05rem. A deliberate, recorded exception to the
"all five icons share stroke-width 1.6" family rule in
`AGENTS/helpers.md`. No API, class-hook, keyboard, or ARIA change, so
a patch release in every catalog: svelte 0.1.3; react, vue, angular,
html, nunjucks, web-components 0.1.2; Blazor 0.2.2.

The four npm-consuming example apps (angular, react-next,
svelte-sveltekit, vue-nuxt) moved from their exact `0.1.0` pins to
the current theme/locale/text-size-picker releases. pnpm 12's
`minimumReleaseAge` cooldown blocks a same-day release, so each app's
`pnpm-workspace.yaml` carries a `minimumReleaseAgeExclude` entry
pinned to that one locale-picker version. The Blazor and Nunjucks apps
reference the helper source directly, and the HTML app vendors the
built dist, so all three were already current.

## New package: `@lilydesignsystem/themes` — 2026-09-28

A 24th subproject, `lily-design-system-themes`, packages the canonical
45 reference theme stylesheets (`themes/` at the monorepo root) as an
installable npm package, so a consumer can `npm install
@lilydesignsystem/themes` instead of cloning the monorepo or
hand-copying CSS files. CSS only — no JavaScript, no build step for
consumers. `build.js` copies `../themes/*.css` into `dist/` unmodified
at publish time; the root `themes/` directory remains the single
canonical source (`AGENTS/theme.md`), unaffected by this package's
existence. `bin/sync-special-files` gained a `"themes"` kind (it would
otherwise have inherited the generic "examples app" `npm run dev`
install instructions, which are wrong for a CSS-only package) so its
generated `INSTALL.md`/`CITATION.cff` describe it correctly. Verified:
`bin/test` and `bin/check-links` clean with the new subproject present,
a real `npm pack` + install into a scratch consumer resolving both a
short slug (`light.css`) and the longest slug
(`united-kingdom-national-health-service-wales-for-practitioners.css`).
First release, `0.1.0`, per `docs/releasing.md`'s numbering rule.

## SharePicker status paragraph no longer misaligns the button row — 2026-09-28

`SharePicker`'s always-rendered `<p class="share-picker-status"
aria-live="polite">` (required so the live region exists before the
first announcement — removing it would silence the first copy/share
outcome for screen-reader users) still generated a line box and
carried its caption's margin-top even when empty, making
`.share-picker` taller than its sibling pickers and knocking its
button out of vertical alignment in a flex row like `picker-bar`. Two
downstream consumers (this project's own docs site, and an external
adopter) had already independently discovered and locally patched
around this with consumer CSS. Fixed at the source instead: all 45
`themes/*.css` gained a zero-specificity
`:where(.share-picker-status:empty)` rule (`margin: 0; line-height:
0;`) that collapses the paragraph only while there is nothing to
announce — `:empty` matches Svelte's rendered `{status}` of `""` since
a zero-length text node doesn't count as a child per the CSS spec.
Propagated to the 7 example apps' static theme copies via `bin/sync`.
Verified: `bin/check-theme` clean, 45/45.

Incidentally, `bin/sync` also caught up 41 subproject copies of
`AGENTS/national-person-identifiers.tsv` that had been 12 rows behind
the canonical root file since `6af923880` (2026-09-25), which had
propagated only 12 of that commit's 24 new rows. Committed separately
since it's unrelated; verified byte-for-byte against the canonical
source across all 41 copies before committing.

## `web-components-headless` `IconButton` gains `base-class` — 2026-09-21

Additive extension, no default-behaviour change: `<lily-icon-button>`
now accepts a `base-class` attribute (default `"icon-button"`,
unchanged) that replaces the rendered `<button>`'s base class token
outright rather than appending to it — needed so `*-helpers` picker
components (whose spec requires an exact class like
`theme-picker-button`, no extra `icon-button` token) can compose this
component instead of hand-rolling their own trigger button, mirroring
the same `IconButton`/`Listbox` extension already done in the Svelte
catalog. Zero other consumers of `IconButton` existed in the
491-component headless catalog before this change (confirmed by
search), so nothing else could regress; full suite (2671 tests, +2 new)
stays green. `Listbox` was audited for the same treatment but not
extended: it is a native custom element with a fixed tag
(`lily-listbox`), and this catalog's own documented architecture
decision rules out customized built-ins (WebKit never implemented
them), so `Listbox` cannot stand in for the pickers' literal `<ul>`
the way it could in Svelte via `<svelte:element as="ul">` — composing
it would silently change the pickers' documented markup tag, not just
add a class token, so the pickers' listboxes stay self-built.

## `angular-headless` stale endonym-rename exports fixed — 2026-09-16

Closed the `angular-headless` publish blocker the rescope's dry-run
surfaced (previous entry): not missing components after all. Three
national-identifier types (Cyprus, Ireland, Northern Ireland) had been
renamed to their endonym-first canonical names at some earlier point
(`kypros-national-passport-number`, `eire-individual-health-identifier`,
`tuaisceart-eireann-health-and-care-number` in
`AGENTS/national-person-identifiers.tsv`) and the real, fully-
implemented component files (`.ts`/`.spec.ts`/`.stories.ts`/`.md`,
present in `components/` the whole time) were renamed to match — but
`index.ts` was never updated: it still exported the old English names
(`CyprusNationalPassportNumberInput`/`View`,
`IrelandIndividualHealthIdentifierInput`/`View`,
`NorthernIrelandHealthAndCareNumberInput`/`View`) pointing at files
that no longer existed, while the real endonym-named files were never
exported under any name. Every sibling catalog (confirmed against
svelte and react) already exported the correct endonym names in the
right alphabetical position — only angular-headless's barrel drifted.
Fixed by removing the 6 dead exports and adding the 6 correct ones at
their alphabetically-correct positions (matching the sibling
catalogs' ordering). Verified: `ng-packagr` build clean, 491/491 test
files (1011/1011 tests, unchanged from the documented count — the fix
only touched export wiring, not behaviour), `bin/check-coverage`
reports 0/491 drift across every check (impl/test/story/demo/css-hook)
for the first time with angular included in a real compile pass, root
`bin/test` and `bin/check-links` clean.
`@lilydesignsystem/angular-headless@0.1.0` published for real
immediately after.

## All npm packages move to the `@lilydesignsystem` scope — 2026-09-16

Maintainer-directed: all 56 npm helper packages (7 catalogs × 7
`*-picker` helpers minus Blazor's 7, which stay NuGet-named) and all 7
npm headless libraries rename from unscoped (`lily-design-system-*`) to
the `@lilydesignsystem/*` scope (e.g. `lily-design-system-svelte-theme-
picker` → `@lilydesignsystem/svelte-theme-picker`). Directory names,
git-subtree repo names, and GitHub/GitLab/Codeberg URLs are unchanged —
only the npm package identity moves. Blazor/NuGet packages are
unaffected; NuGet has no scope concept and they already carry the
`LilyDesignSystem.Blazor.*` namespace.

**Why now.** Publishing the 2026-09-16 SVG-icon + `preventScroll`
release (previous entry) hit a real npm 2FA/token wall; while resolving
it the maintainer decided to move the whole npm surface to a proper
scope rather than keep publishing 56+ unscoped names under a personal
account.

**Versioning.** Scoped packages are registry-distinct from their
unscoped counterparts — npm has no publish history for
`@lilydesignsystem/*` regardless of what the unscoped name reached.
Every renamed package resets to `0.1.0` per this project's settled
rename precedent (the July 2026 `*-select` → `*-picker` rename).
`motion-picker` (7 catalogs) and the Web Components catalog's 5
pickers were never published under the old scheme, so they simply
ship their first-ever `0.1.0` release already scoped. The old unscoped
names are deprecated on the registry (`npm deprecate`), never
unpublished, pointing consumers at the new scope.

**Mechanical scope.** package.json/`.csproj` name + version fields (56
npm packages); every internal cross-package `dependencies` /
`peerDependencies` declaration (picker-bar's four wrapped pickers, each
catalog's own devDependency ranges); the 4 example apps and the docs
site (`lilydesignsystem.github.io`) that depend on these packages as
real npm dependencies; and — per explicit maintainer scope decision —
every documentation reference across the monorepo (component `AGENTS.md`
"Public surface" sections, README/index.md catalogs, `spec/*.md`,
install/import snippets in `docs/`) via a context-aware repo-wide
rename (matched only as a bare npm specifier/JSON value, never inside a
relative path or markdown link href, so the ~2,000 repo-relative
directory links this monorepo's docs depend on were not touched).

**Real defects found and fixed along the way**, all pre-existing latent
bugs the rescope's stress-test surfaced, none specific to the rename
itself:

- The blind rename pass initially over-matched two path-shaped
  package.json fields whose value happens to equal the bare package
  name but means something else — `repository.directory` (the git-
  subtree subdirectory, unrelated to npm identity) in 49 files, and
  each headless catalog's `.git-subtree-push` (the subtree remote name)
  in 7 files. Both reverted to the literal directory name.
- Two catalogs' `package.json`/`vitest.config.ts` carried a **guessed**
  build-output path for a sibling picker's compiled types/bundle
  (`dist/fesm2022/@lilydesignsystem/angular-theme-picker.mjs`, a nested-
  directory shape) that turned out not to match ng-packagr's real
  convention for scoped entry points — confirmed by an actual build:
  `dist/fesm2022/lilydesignsystem-angular-theme-picker.mjs` (scope's
  `@` stripped, hyphen-joined, no nested directory). Fixed in
  `angular-helpers/vitest.config.ts` (4 aliases) and the root
  `tsconfig.json` `paths` map (used by `angular-picker-bar`'s real
  `ng-packagr` build, not just tests) — this second one would have
  broken the real `bin/publish-helpers` build, not just local dev.
- `react-helpers/build.js` derived its `tsup --external` flags from
  each sibling's **directory name**, not its `package.json#name` — a
  latent bug that only bit once a catalog's directory names and npm
  names diverged for the first time (2026-09-16). Fixed to read each
  sibling's actual package name; `html-helpers` and the two other
  catalogs already keyed off `package.json#dependencies` correctly and
  needed no change. Without this fix, `@lilydesignsystem/react-picker-
bar`'s build would have failed outright (confirmed: it did, before
  the fix).
- Found, not fixed (**out of scope, pre-existing, unrelated to the
  rescope**): `angular-headless/index.ts` exports 6 national-identifier
  components (Cyprus, Ireland, Northern Ireland — 3 identifiers ×
  Input/View) whose `./components/*.ts` files do not exist in the repo.
  This has apparently been true since 2026-07-07 and was invisible to
  `bin/test` (which doesn't compile); only surfaced now because this
  release's `bin/publish-headless --dry-run` was the first real
  `ng-packagr` compile attempted against current `main`. Blocks
  `angular-headless`'s own publish specifically — the other 6 headless
  catalogs and all 8 helper catalogs (including `angular-helpers`,
  a separate, working subproject) are unaffected. Filed for a
  follow-up; not fixed here to avoid authoring un-vetted national-
  identifier components as a side effect of an unrelated release.

**Verified**: `bin/test` and `bin/check-links` clean (12,013 markdown
files); full unit suites green in all 8 helper catalogs at their
original counts (svelte 269, react 333, vue 333, angular 367, html
368, nunjucks 403, web-components 367, blazor 261); every catalog's
real build (`ng-packagr` / `tsup` / `svelte-package` / Vite lib mode)
succeeds and each `picker-bar`'s built `dist/` keeps its sibling
imports as bare specifiers rather than bundling them;
`bin/publish-helpers --dry-run` clean (49 npm + 7 NuGet packages);
`bin/publish-headless --dry-run` clean for 6 of 7 catalogs (angular
blocked on the pre-existing defect above).

## `theme-picker`/`locale-picker`/`text-size-picker`/`share-picker` released at their SVG-icon + preventScroll versions — 2026-09-16

Real npm/NuGet publish of the two changes landed in-tree earlier the
same day but never released: the bundled-SVG icon reversal and the
`preventScroll` page-jump fix (both below). Every catalog's
`theme-picker`, `locale-picker`, `text-size-picker`, and `share-picker`
bump minor (breaking, since the exported glyph constant is removed):
html/nunjucks/react/svelte/vue/blazor 0.1.1 → 0.2.0 (Blazor was still
at its first-published 0.1.0, one line behind the five JS catalogs
that had already shipped a 0.1.1 metadata patch, so its jump reads the
same but starts one step lower), angular 0.2.0 → 0.3.0 (it was already
a version line ahead from an earlier, unrelated bump).
`motion-picker` and the Web Components catalog's five pickers are
unaffected — none of them has published yet, so they ship at their
existing first-release 0.1.0, already containing both fixes from
birth. `svelte-picker-bar` (the only `picker-bar` package published so
far, at 0.1.0) bumps to 0.1.1 to widen its four dependency ranges to
the new versions; it carries no source change of its own. Every other
catalog's `picker-bar` remains an unpublished first release at 0.1.0,
now correctly depending on the bumped versions from its first publish
rather than needing a second release immediately after.

Each bumped package's own `CHANGELOG.md` carries the full entry.
Verified per `docs/releasing.md`: `bin/test` and `bin/check-links`
clean, `bin/publish-helpers --dry-run` clean, `bin/smoke-packages`
imported every packed npm tarball successfully. Published for real via
`bin/publish-helpers` (npm) under the standing
[GOVERNANCE.md](GOVERNANCE.md) § AI agent publish authority. The four
Blazor packages' NuGet publish could not run locally — no
`NUGET_API_KEY`/OIDC context outside the `publish.yml` workflow — so
their release is prepared (version bumped, changelog written) but not
yet pushed to nuget.org; dispatching `publish.yml` with `real: true`,
`target: helpers`, `nuget_only: true` is the remaining step.

## `picker-bar` helper lands in all eight catalogs — 2026-09-15

A seventh `*-picker` helper, maintainer-directed: composes
`theme-picker`, `locale-picker`, `text-size-picker`, and `share-picker`
into one page-header row (`motion-picker` has no natural spot in the
row; `date-time-picker` is a form control, not a header control). Two
catalog-wide defaults pre-wired and overridable: all 45 root `themes/`
slugs (alphabetical, the 8 UK/US government themes grouped at the
bottom) and the seven-step text-size scale (`largest` … `smallest`,
starting `normal`). Built first as the Svelte canonical reference, then
ported to react, vue, angular, html, nunjucks, web-components, and
blazor the same day — each wrapped picker depended on as a real
package (npm `dependencies`, or for Blazor a `ProjectReference` that
`dotnet pack` turns into a real NuGet dependency), never vendored or
duplicated source.

Angular and Blazor diverge from the other six catalogs' spread/
`Object.assign` prop-bag pass-through pattern: Angular has no generic
spread-onto-inputs mechanism, so it flattens the wrapped pickers' props
onto named inputs and exposes three values as `model()` signals;
Blazor uses `@attributes` splatting. Both documented as real,
non-cosmetic framework-idiom deviations in their own package spec.

Porting surfaced one real, generic build-pipeline defect: four of the
seven JS catalogs' `tsup`-based builds bundle by default (unlike
Svelte's `svelte-package`, which only copies source), so each silently
inlined the four wrapped packages' compiled source into `picker-bar`'s
own `dist/` instead of depending on them at runtime — a latent defect
any future composed package in those catalogs would also have hit.
Fixed generically in each catalog's build script (derive `--external`
flags from the new package's own `package.json#dependencies`), verified
by confirming each built `dist/` still imports its siblings by bare
specifier rather than containing their compiled source.

Verified per catalog against a numbered spec with one test per
acceptance clause (16 tests in six catalogs, 15 in Angular and
web-components, matching each catalog's own idiom); full-catalog suites
green in all eight; root `bin/test` and `bin/check-links` clean
throughout. Helper package count: 48 → 56 (8 catalogs × 7 helpers).

## Docs site gains a live theme/text-size/share picker — 2026-09-06

`lilydesignsystem.github.io`'s header now renders
`@lilydesignsystem/svelte-theme-picker`, `-text-size-picker`, and
`-share-picker` — real, published npm dependencies, not copied source —
on every page, via a new `src/lib/components/SitePreferences.svelte`
mounted from `+layout.svelte`. The theme picker ships with all 45
reference themes copied into `static/assets/themes/` (documented as a
manual, unautomated copy step in that directory's own `README.md`);
since the component-detail pages' live demos render real Lily class
hooks, switching themes visibly reskins those demos too. Full Playwright
suite re-verified clean (2025/2025) before committing.

## Docs site domain rename, lilydesignsystem.github.io → .com — 2026-09-06

Every live-site link across the monorepo, the 21 subprojects, and the
Claude Skills that carried one was updated to the deployed custom
domain (239 files changed) — bare references to the literal GitHub
Pages repository name (which must stay `lilydesignsystem.github.io`,
GitHub requires it for the repo itself) were left alone. Also fixed
`bin/sync-special-files`'s own `DOCS` constant, which generates every
subproject's `INSTALL.md`/`CITATION.cff` and would otherwise have
reverted the rename on its next run — a lesson from earlier drift where
hand-editing a generated file was silently undone by the next sync.

## National-identifier documentation completed — 2026-09-06

All 92 national-identifier component docs were missing a "Where to find
it" pointer, and 21 of 46 `-input` docs described only the identifier's
format, not whether or how it's validated. Filled in from the
already-vetted `AGENTS/national-person-identifiers.tsv` columns; for 3
identifiers with a real, well-documented check-digit algorithm (Spain's
NIF/CIF Modulo-23 control letter, France's NIR/INSEE Modulo-97 check
key, Northern Ireland's H&C Number sharing the UK NHS number's
Modulus-11 scheme) the actual algorithm was independently verified
against public sources and added; the remaining 18 got an explicit
"no published algorithm" statement rather than silence.

## Web Components headless catalog reaches its full achievable scope — 2026-09-06

Grew from the 33-component pilot slice (2026-09-03) to 456 of 491 in
one day, across three waves of parallel-agent batches: all 92 national
personal identifier components; a 136-component wave (lists, forms,
pickers, links, and a mixed overlays/tables/media/data-viz/buttons
batch); and a final 195-component wave (navigation, content — the two
largest, most heterogeneous categories, including a faithful
`ThemeProvider` port of the Svelte canonical's token-flattening
algorithm, real WAI-ARIA widgets for combobox/listbox/menu/tree/
slider/tooltip, and the Reuters-Graphics-inspired scrollytelling
family). The remaining 35 (30 table sub-elements, 5 interactive
`*ListItem` families) are permanently excluded by a real architectural
limitation — no wrapper-host-safe registration mechanism exists for
autonomous custom elements, and the one alternative (customized
built-in elements) is permanently unsupported in Safari/WebKit — not
backlog.

Real, independently-verified findings along the way: a real HTML5-
parsing constraint that makes the five table-root components
unpopulatable via static HTML strings (documented in each component's
header comment and in the subproject's own `spec/index.md` §4.2); 14 of
46 national-identifier `-view` components missing a documented
`role="text"`; and 3 components (`Affix`, `AspectRatioContainer`,
`StickyPromoBanner`) that had drifted into unsanctioned inline styles,
resolved to CSS custom properties rather than growing the two-item
named-exception list (`FloatButton`, `ThemeProvider`).

Verified: `tsc --noEmit` clean, 2669/2669 vitest tests, a clean
production build and Storybook build (456/456 stories), a dist-level
smoke test, and all root `bin/test`/`bin/check-links`/`bin/check-coverage`
checks passing with the subproject at its new scope. Not yet done:
subtree push and npm publish.

## Eight framework-umbrella agent skills — 2026-09-05

Extends the previous day's framework-specific skills with a third tier:
one `lily-design-system-{framework}-skill` per framework family
(angular, blazor, html, nunjucks, react, svelte, vue, web-components).
Where the existing `{framework}-headless-skill`/`{framework}-helpers-skill`
pair each cover exactly one real subproject in depth, the umbrella skill
maps all of that framework's real subprojects — headless, helpers, and,
uniquely, the example app, since neither sibling skill covers it — and
points down into the pair for the deep contracts rather than restating
them. `lily-design-system-web-components-skill` is the one exception
with only two subprojects to map, not three: it states plainly that no
Web Components example application exists yet rather than implying one.
Each was authored by a dedicated agent reading that framework's own
headless/helpers/example-app `AGENTS.md`/`index.md`/`spec/index.md`, plus
its two sibling skills (to avoid duplicating them). Same full-subproject
treatment as every other skill (`SKILL.md`, `index.md`, `README.md`
symlink, `AGENTS.md`, `CLAUDE.md`, `spec/index.md`, `.git-subtree-push`,
the 14 special files). Found and fixed one more small
`bin/sync-special-files` gap along the way: a bare `{framework}-skill`
name (no `headless`/`helpers` suffix) fell through to the generic,
framework-less "Claude Skill packaging Lily Design System documentation"
description; added a branch that names the framework. `bin/test` and
`bin/check-links` re-verified clean with all 26 skills in place. Full
record: [spec/agent-skills/index.md](spec/agent-skills/index.md).

The eighteen skills from the previous day (the two general/maintainer
ones plus the sixteen framework-specific ones) also got real
`git@github.com:LilyDesignSystem/...` remotes and their first
`bin/git-subtree-push`, GitHub-only (no GitLab/Codeberg tokens in this
environment — the same gap already logged against
`@lilydesignsystem/web-components-headless` in `tasks.md` P8-T6). The
eight framework-umbrella skills added today do not have a remote
configured yet.

## Helpers catalogs' own `spec/index.md` files fixed — 2026-09-05

Follow-up to the skills work below: authoring the framework-specific
skills had turned up, in five different subagents' own investigations,
that every one of the eight `*-helpers` catalogs' own `spec/index.md`
(the "single source of truth for the catalog" per its own header) was
stale — most listed only `theme-picker` and `locale-picker` in their §3
catalog table, §6 acceptance criteria, and §7 status, predating
`text-size-picker`, `motion-picker`, `share-picker`, and
`date-time-picker` entirely; `html-helpers` and `web-components-helpers`
were less stale (four of six, missing only `motion-picker` and
`date-time-picker`). Each catalog's own `AGENTS.md` and `index.md` had
already been kept current — the skills work grounded on those instead —
so this was pure spec-doc drift, not a real gap in the six helpers
themselves. Fixed all eight: `svelte-helpers`, `html-helpers`,
`react-helpers`, `vue-helpers`, `angular-helpers`, `blazor-helpers`,
`nunjucks-helpers`, `web-components-helpers` now each list all six
helpers in their catalog table, acceptance criteria, and status section,
with `share-picker`'s disclosure and `date-time-picker`'s form-control
exceptions called out the same way `html-helpers` already did for
`share-picker`. `bin/test` and `bin/check-links` re-verified clean.

## Sixteen framework-specific agent skills — 2026-09-04

Maintainer-directed reversal of `spec/agent-skills/index.md`'s original
"two skills only" decision (which had listed a third, framework-specific
skill as explicitly out of scope). Sixteen new top-level Claude Skill
subprojects land — one `lily-design-system-{framework}-headless-skill`
and one `lily-design-system-{framework}-helpers-skill` per framework
family (angular, blazor, html, nunjucks, react, svelte, vue,
web-components) — each scoped to exactly the real subproject it covers,
grounded by reading that subproject's own `AGENTS.md`/`spec/index.md`
rather than restating them. All eighteen skills (the sixteen new plus
the two pre-existing general/maintainer skills) now carry the same
full-subproject treatment: `SKILL.md`, `index.md`, `README.md` symlink,
`AGENTS.md`, `CLAUDE.md`, `spec/index.md`, the 14 special files, and
`.git-subtree-push`.

Authoring the sixteen surfaced and fixed a real, pre-existing
classification bug in `bin/sync-special-files`'s `parts()` function: a
name like `lily-design-system-angular-headless-skill` matched the
`angular` framework prefix before the `-skill` suffix check ran, so its
tail (`headless-skill`) matched neither `"headless"` nor `"helpers"` and
fell through to the `"examples"` default — generating a wrong
`INSTALL.md` ("Run this example application", `npm run dev`) for every
framework-specific skill. Fixed by checking the `-skill` suffix first.
The same investigation found two adjacent, genuinely pre-existing bugs
in the same function and fixed them too: `"web-components"` was never in
the `FRAMEWORK` label map, so the already-existing
`@lilydesignsystem/web-components-headless` and
`-web-components-helpers` subprojects (not skills) were themselves
misclassified the same way — the headless library's own `INSTALL.md`
was telling readers to `npm install && npm run dev` it; and the
generated helpers `INSTALL.md` text said "five helper packages" and
omitted `motion-picker` (added 2026-09-03, live in all eight catalogs)
from its package table, corrected to six everywhere including the
Blazor NuGet table. `bin/list-implementations`'s stale "exactly the 21
… subprojects" comment was also corrected. Full record:
[spec/agent-skills/index.md](spec/agent-skills/index.md).

Not yet done: `.git-subtree-push` remotes for any of the eighteen
skills are configured names only — no real standalone repository has
been pushed to for any of them.

## `date-time-picker`: week/day step buttons and a time-zone select — 2026-09-04

**P8-T12 closed.** All eight catalogs' `date-time-picker` helper gained
four new header step buttons (previous/next **week**, previous/next
**day** — moving the pending day by ±7 / ±1 civil days and paging the
grid only when the day leaves the shown month, distinct from the
existing year/month pair which moves the grid itself) and an opt-in
time-zone `<select>` gated on a new `labels.timeZone`, populated from
`Intl.supportedValuesOf("timeZone")` (418 zones on Node 26) — never a
bundled table. The four new header-button labels are **required**
(breaking): `previousWeek`, `previousDay`, `nextDay`, `nextWeek`. The
zone rides its own hidden `{name}-time-zone` input and `data-time-zone`
on the root; the picker's civil-ISO value contract is unchanged, since
a zone is metadata about where the value applies, not part of it.

Landed Svelte canonical first
(`@lilydesignsystem/svelte-date-time-picker` 0.2.0, 71 tests, six new
acceptance clauses §7.56–§7.61), then ported clause-for-clause to
React, Vue, Angular, HTML, Nunjucks, Blazor, and Web Components — each
catalog's own `date-time-picker` package landed the same six tests,
green in that catalog's full suite (each §7.59 mutation-tested: proven
to fail when its range guard is removed). Angular's port (0.3.0) found
and fixed a real, unrelated-to-the-feature defect along the way: a
`<select>`'s own `[value]` binding races its `@for`-generated
`<option>` children — Angular's update pass could apply the select's
value before the dynamically created options had their own `[value]`
applied, so the browser matched nothing — fixed by moving to a
`[selected]` binding on each `<option>` instead. `bin/smoke-packages`'s
six `dtLabels` fixtures and all 45 reference themes' `.date-time-picker-*`
CSS hooks were extended to match; `bin/check-theme` stays clean.

Full per-catalog detail: each package's own `CHANGELOG.md`; the
contract: [spec/date-time-picker/index.md](spec/date-time-picker/index.md).

## Web Components helpers catalog; Phase 8 follow-ups closed — 2026-09-03

**New catalog: `lily-design-system-web-components-helpers`** — the six
`*-picker` helpers as `<lily-theme-picker>`, `<lily-locale-picker>`,
`<lily-text-size-picker>`, `<lily-motion-picker>`, `<lily-share-picker>`,
`<lily-date-time-picker>`, packaged like the other helper catalogs (one
npm package per helper, catalog-level vitest + tsup). Stated plainly,
because it matters for maintenance: this is a maintainer-directed
**independent copy** of `lily-design-system-html-helpers`, which was
already six vanilla custom elements registered as `<theme-picker>`
etc. The copy differs only in tag prefix (matching the Web Components
headless catalog's `lily-` naming) and package naming; the
alternatives — aliasing `lily-*` tags onto the HTML catalog, or thin
re-export packages — were put to the maintainer and declined in favour
of the literal request. Nothing ports between the two automatically;
each catalog's docs carry a provenance note saying so. Tag rewrites
were scoped to tag-shaped contexts only (`customElements.define/get`,
`createElement`, markup), never to the `.x-picker` class hooks the 45
themes target nor the `data-lily-*` attributes. Verified: the copied
suite passes at exactly the HTML catalog's count (6 files / 346 tests)
under the new tags; all six packages build; wired into
`bin/publish-helpers`, `AGENTS/helpers.md`, `AGENTS/lily.md`,
`spec/helpers`, and the root spec (7 → 8 helper catalogs, 42 → 48
packages). Not yet: a standalone remote. **npm publish attempted the
same day and blocked** — the first `publish.yml` run went green while
publishing nothing, which exposed two real defects in
`bin/publish-helpers`: `status=$?` captured after an `if` (always 0, so
every failure was tolerated — P7-T19's "every other failure still
aborts" had never been true) and no catalog devDependencies installed
anywhere (`sh: 1: tsup: not found`). Both fixed and proven (injected
`exit 7` aborts; a cold run installs from the frozen lockfile and
reaches all six). The second run then failed _loudly_ with
`ENEEDAUTH`: the repository has one Actions secret, `NUGET_USER`, and
**`NPM_TOKEN` was never configured**. Blocked on the maintainer
creating an npm automation token for the `lily-design-system-*` names
and adding it as `NPM_TOKEN`; then re-dispatch `publish.yml` with
`real=true target=helpers only=lily-design-system-web-components-helpers`.
`bin/publish-headless`, built from the same P7-T19 template, carried the
same two defects (its dry-run branch tolerated every failure; nothing
installed devDependencies) and got the same fix and proofs
(`012a49320`); the two scripts' `publish_npm_package` are now
byte-identical.

**Phase 8 (`tasks.md`) closed the same day, each verified as its task
specifies:** P8-T1 `bin/test`'s glyph check now covers `PAUSE_SIGN`;
P8-T2 all six root `spec/*-picker/` topics exist and are in the Topics
table; P8-T3 the root spec frames the catalog as 7 full-catalog
headless + 1 partial; P8-T4 `bin/test` fails on any `package.json`
`pnpm.overrides` (a silent no-op under pnpm 10+); P8-T7 the Web
Components headless gained the breadcrumb `*Nav/*List/*ListItem`
family (30 → 33) via an "upgrade in place" `<li>` that replaces its own
host, gated by an axe `list`/`listitem` run; P8-T8 `motion-picker`'s
icon scale measured (1.72) by the recovered real-browser method, which
also exposed that `share-picker`'s factor sat on a different baseline;
P8-T10 (maintainer decision) `share-picker` re-baselined to 1 and all
five icon comments now cite one baseline; P8-T9 ten half-glyph icon
snippets fixed. Open: P8-T5 (two `extract-zip` alerts with no upstream
fix; re-check monthly) and P8-T6's remotes/publish, now moot for the
headless catalog by maintainer decision (it stays monorepo-internal).

## Dependabot remediation, second wave: 117 → 18 open — 2026-09-03

Follow-up to the same-day 18-subproject `pnpm update` pass: after GitHub
rescanned the pushed lockfiles, the open count dropped from 117 to 18,
confirming that pass's fixes landed. The 18 remaining were genuinely
different failure shapes than a plain `pnpm update` catches:

- **`cookie` in `lily-design-system-svelte-helpers`** — not a live
  vulnerability at all: `pnpm install` (not just `update`) pruned it
  as an orphaned lockfile entry no longer reachable from the actual
  dependency graph.
- **`cookie` in the nested `@lilydesignsystem/svelte-theme-picker`
  sub-package** — a genuinely stale lockfile: this subdirectory sits
  under a parent `pnpm-workspace.yaml` with no `packages:` glob, so
  pnpm silently treats the whole tree as one workspace and never
  installs from or regenerates this nested `pnpm-lock.yaml` at all.
  Hand-patched the file directly (version + integrity hash) since nothing
  in current tooling does so automatically, and added the same
  `cookie` override to the parent's `pnpm-workspace.yaml` for when it
  does get read.
- **`vite` in `@lilydesignsystem/vue-headless`** (4 alerts, stuck at
  6.4.1) — `vite` was never a direct dependency here, only pulled in
  transitively; unlike sibling catalogs it hadn't naturally advanced
  past 6.4.1 despite `@storybook/vue3-vite`/`@vitejs/plugin-vue` both
  allowing up to `^8.0.0`. Added an explicit `"vite": "^8.2.2"`
  devDependency, matching the pattern every sibling catalog already
  uses, which immediately resolved it to 8.2.2.
- **`esbuild`** (react-helpers, react-headless, nunjucks-helpers,
  html-helpers, angular-examples) — the same dual-resolution shape
  already fixed in `web-components-headless` (vite's optional esbuild
  peer resolving to the unpatched 0.27.7 alongside an already-patched
  0.28.2 pulled in elsewhere). Same `pnpm-workspace.yaml` override
  (`esbuild: "0.28.2"`) applied to all 5.
- **`serialize-javascript`** (html-headless, html-css-js-examples) —
  mocha (via `@wdio/mocha-framework`) pins the unpatched `6.0.2`
  outright; overrode to `7.1.1`, the current release.
- **`uuid` in `@lilydesignsystem/angular-headless`** — `sockjs` (via
  `webpack-dev-server`, an Angular CLI dev-server dependency) pins the
  unpatched `8.3.2`; overrode straight to the patched major `11.1.1`
  since `v4()` — the only export sockjs uses — is stable across that
  range.
- **`extract-zip`** (html-headless, html-css-js-examples) — genuinely
  left open: its GHSA (unvalidated symlink path traversal) has **no
  patched version at all** upstream. Comes from `@wdio/utils` →
  `@puppeteer/browsers`, a WebdriverIO dev-only test-toolchain
  dependency never shipped to consumers. Not fixable by a version bump;
  documented rather than silently left unexplained.

Verified per fix: `pnpm why <package>` against the resulting lockfile,
plus a full test/build re-run for every touched subproject (all green:
491/1011 angular-headless, 491/2665 react-headless, 491/2655
vue-headless, 492/990 angular-examples, plus the smaller helper
catalogs and two Storybook builds). Root `bin/test` and
`bin/check-links` pass clean.

## Picker glyph convention reversed: bare literals, not escapes — 2026-09-03

Maintainer-directed reversal of the July/August 2026 "glyphs never
appear as bare characters" rule (`AGENTS/helpers.md`): the five picker
glyphs — theme-picker's ◑, locale-picker's 🌐︎, motion-picker's ⏸︎,
share-picker's ➤, and date-time-picker's 📅︎ — now appear as bare
literal characters directly in source, in both code contexts (the
exported constant) and markup contexts (the Nunjucks macro / Blazor
`.razor` icon span), never as a `\u` escape or an HTML numeric entity.
Rationale given: the glyph is visual, so a bare character is easy to
type and easy to proofread by eye, where an escape has to be mentally
decoded to confirm which character it even is.

Reversed everywhere the escaped/entity form previously appeared: the
`AGENTS/helpers.md` rule text and its 24 synced copies (`bin/sync`),
`bin/test`'s enforcement (`test_helper_glyphs_are_escaped` →
`test_helper_glyphs_are_bare`, now flagging an escape/entity as the
violation instead of a bare character), the glyph constant and its
consuming markup in all 7 catalogs' theme-picker, locale-picker,
motion-picker, share-picker, and date-time-picker (35 packages), their
test files and examples, the two `html-css-js-examples` copies, and
~90 documentation files (`spec/index.md`, `AGENTS.md`, `docs/*.md`)
whose illustrative HTML/code snippets quoted the old escaped form.
`CHANGELOG.md` entries from before this date are left untouched as an
accurate record of what the rule was at the time.

Also fixed, found incidentally while sweeping: two Blazor
`LocalePickerTests.cs` assertions and two `spec/index.md` mentions
(canonical Svelte) that already held a half-escaped, half-bare form
(`"\U0001F310︎"`) predating this reversal — normalised to fully bare
(`"🌐︎"`). Left open, also found incidentally and out of scope for
today: roughly a dozen older documentation snippets across
angular/blazor/vue's locale-picker packages show `&#127760;` alone (no
paired `&#65038;`) as if it were the complete glyph — an incomplete
illustrative entity that predates this session and is a separate
documentation-accuracy defect, not something this reversal introduced
or was asked to fix.

Verified: `bin/test` and `bin/check-links` both pass clean. Full unit
suites re-run and green in all 7 catalogs for the 5 affected pickers
(213 svelte, 263 react, 259 vue, 292 angular, 300 html, 323 nunjucks,
204 blazor xUnit facts) — string equality is unaffected by escaped vs.
bare source representation, so this is a pure source-readability
change with no behavioural difference, confirmed by the full green
re-run rather than assumed. `npm run build` re-verified for the Svelte
helper catalog; built `dist/` output carries the bare glyphs correctly.

## P7-T19 closed: publish scripts' dry-run no longer aborts on an already-published package — 2026-09-03

`bin/publish-helpers --dry-run` and `bin/publish-headless --dry-run`
were silently broken since the first package was actually published
(2026-08-26): `npm publish --dry-run` still contacts the real npm
registry, and refuses outright ("You cannot publish over the
previously published versions: X.Y.Z") when the local version already
exists there. Because both scripts loop with `set -eu`, hitting that
refusal on the FIRST already-published package aborted the whole dry
run before any later package — including a brand-new, never-published
one — was ever reached. Found 2026-09-03 verifying P7-T7's
motion-picker helper, whose dry-run check had to be worked around by
running `npm publish --dry-run` directly inside its own package
directory.

Fixed: both scripts gained a `publish_npm_package()` helper that runs
the publish, captures its output, and treats that specific "already
published" refusal as non-fatal and expected in dry-run mode only —
every other failure (bad manifest, network error, missing dist, …)
still aborts the script for real, and real (non-dry-run) publishing is
untouched.

Verified end-to-end for real against the live npm registry: a full
`bin/publish-helpers --dry-run` run now exits 0, correctly tolerates
30 already-published npm packages across all 6 catalogs' 5
pre-existing `*-picker` helpers, and the 6 new `motion-picker`
packages dry-run-succeed normally — then continues through packing all
6 Blazor `.nupkg`s. `bin/publish-headless --dry-run` likewise exits 0,
tolerating 5 already-published headless packages. Root `bin/test` and
`bin/check-links` both still pass.

## P7-T6 closed: Web Components headless subproject (partial, 30/491) — 2026-09-03

An 8th headless catalog, `@lilydesignsystem/web-components-headless`,
ships native custom elements with no framework runtime — scoped by
explicit choice to a representative subset (30 of the 491 canonical
components spanning buttons/links, forms, overlays, media/data, and
content) rather than full catalog parity with the other seven.

Two architecture decisions, recorded in the subproject's own
`spec/index.md`: **autonomous custom elements**, not customized
built-ins (`<button is="...">`) — WebKit has never implemented the
latter and has said it will not, so that path is permanently
incompatible with Safari; and **light DOM only**, no shadow root, so
consumer CSS reaches every element the same way it does in the other
seven catalogs. Every component follows one of two structural
patterns: wrap a real native element (26 of the 30) or, only where the
canonical root is itself `<div>` with nothing native to defer to,
self-is-the-wrapper (`Alert`, `Banner`, `ContextualHelp`, `Coachmark`).

Deliberately excluded, documented as a real unsolved gap rather than
an oversight: every `*ListItem` and table sub-element family (needs a
tag+attribute selector — `li[lily-x-list-item]` — that only customized
built-in elements support, so autonomous elements have no equivalent;
this is the same wrapper-host defect class angular-headless's 0.3.0
fixed), and the 92 national personal identifier components.

A real defect was found and fixed via the slice's own test run:
`bar-chart.ts`'s first draft destructured `NamedNodeMap` `Attr` nodes
as `[key, value]` pairs (they aren't iterable that way), throwing on
every render with any attribute present — fixed by using the same
`passThroughAttributes` helper every sibling component already used.

Verification: 163 tests across 30 `.test.ts` files
(`pnpm exec vitest run`), `tsc --noEmit` clean, `pnpm build` produces a
non-empty `dist/index.js` + `.d.ts`, a 31st `index.test.ts` imports the
**built** dist bundle and confirms all 30 `lily-{slug}` tags
self-register (165 tests total), `pnpm build-storybook` succeeds for
all 30 stories, and root `bin/test` + `bin/check-links` both pass
clean with the subproject present. Not yet done: git-subtree push to a
standalone remote and npm publish — out of scope for this task.

## P7-T7 closed: motion-picker helper lands in all 7 catalogs — 2026-09-03

A sixth `*-picker` helper, `motion-picker` (`data-motion`), built in
all 7 catalogs (Svelte canonical, then React, Vue, Angular, HTML,
Nunjucks, Blazor ports), each following its own catalog's existing
text-size-picker idiom exactly (closest sibling — no OS-detection
precedent to adapt). One deliberate behaviour difference from its
three preference siblings: the initial value defers to
`(prefers-reduced-motion: reduce)` **unconditionally**, not behind an
opt-in flag like theme-picker's `detectFromSystem` — motion has a real
accessibility signal (WCAG 2.3.3) the canonical contract treats as the
default to honour. Glyph: pause sign (U+23F8 + U+FE0E), chosen for the
"stop the moving parts" reading, real monochrome coverage in ordinary
system fonts, and no collision with any sibling glyph. Nunjucks has
one documented deviation: `matchMedia` doesn't exist at template-render
time, so the macro marks `motions[0]` selected server-side and the
client corrects it on init — the same "server marks something honest,
client refines it" pattern theme-picker's own `detectFromSystem`
already uses.

Cross-cutting updates in the same change: the 45 `themes/*.css` files
gained a `.motion-picker-icon` selector (scale factor documented as a
reasoned placeholder at the reference value, not a fabricated measured
number — the original four factors' measurement methodology could not
be reproduced); `bin/check-theme`'s `HELPER_PREFIXES` and
`bin/smoke-packages` were extended to recognise the new helper;
`AGENTS/helpers.md`, `spec/helpers/index.md`, and every catalog's own
`index.md`/`AGENTS.md` were updated and re-synced via `bin/sync`.

Verified: per-catalog unit suites pass (Svelte 242, React 310, Vue
309, HTML 346, Nunjucks 381, Angular 345, Blazor 234 — all fresh runs,
not restamps); `bin/smoke-packages` (itself extended to cover
motion-picker) run for real end-to-end against all 6 npm catalogs'
built tarballs, "all packages OK"; `npm publish --dry-run` verified
directly against the built svelte package (never-published 0.1.0,
packs and validates cleanly, no registry conflict). Full record:
`tasks.md` P7-T7 — which also records a new backlog item, P7-T19, a
real pre-existing defect in `bin/publish-helpers --dry-run` this
verification pass surfaced (unrelated to motion-picker itself).

## P7-T5 closed: visual regression baseline — 2026-09-03

New `e2e/visual-regression.spec.ts` in `svelte-sveltekit-examples`: 30
component slugs spanning all 11 categories in
`components-categories.tsv` (content, national, forms, navigation,
lists, tables, links, pickers, overlays, media, buttons, data-viz) ×
3 themes — the app's default (NHS England for patients), GOV.UK GDS,
and `dark` (chosen for light/dark coverage, since each of the 45
reference themes is a single fixed palette rather than a light/dark
pair of one theme) — 90 screenshots total, scoped to the
`/components/{slug}` demo region (`main .card`) rather than the full
page so header/footer chrome changes don't produce spurious diffs.
Snapshot filenames carry an explicit platform suffix on top of
Playwright's own, since baselines are inherently OS-dependent (font
rendering) — a future Linux CI run adds its own baseline alongside
this `-darwin` one rather than conflicting with it. Baseline committed
(90 PNGs, 584K); a plain re-run without `--update-snapshots` confirmed
90/90 zero-diff, stable across two consecutive runs. Full record:
`tasks.md` P7-T5.

## P7-T18 closed: vue-nuxt-examples storybook build fixed — 2026-09-03

The `TimelineListItem.vue` "out-of-range parser error" recorded
2026-08-30 was never a Rolldown/`@vitejs/plugin-vue` interop bug, and
never that file: this checkout's `node_modules` had drifted out of
sync with the committed lockfile (`storybook@9.1.20` /
`@vitejs/plugin-vue@5.2.4` actually installed against a lockfile that
correctly pinned `10.5.10` / `^6.0.8`). Storybook 9.1.20's
`@storybook/vue3-vite` only supports `vite@^5||^6||^7`, but this app's
Nuxt 4 tree resolves `vite@8.2.2` unconditionally — an unsupported
pairing that produced the misattributed error. `pnpm install
--frozen-lockfile` alone fixed it, no code change required; confirmed
by reproducing the exact error on the stale install first, then
re-testing clean at 491/491 stories after sync. Also confirmed the
`viteFinal` `@vitejs/plugin-vue` re-add is still genuinely needed
(removing it breaks every component) and isn't itself duplicated.
Incidental find while verifying: `ProgressCircle.test.ts` in both
`vue-nuxt-examples` and `svelte-sveltekit-examples` asserted
`getByRole("Progress")` (not a real ARIA role) in 4 of 6 tests — a
copy-paste defect versus the canonical `vue-headless`/`react-headless`
copies, which correctly assert `"progressbar"`; the components
themselves were always correct. Fixed both test files; full suites
green (1377/1377 and 2457/2457). Full record: `tasks.md` P7-T18.

## P2-T2 closed: all 6 Blazor packages published to NuGet — 2026-09-02

The real publish this session's Trusted Publishing work was blocked on
(see below) ran successfully: `publish.yml` run 33672811301, OIDC login
confirmed ("Successfully exchanged OIDC token for NuGet API key"), and
every one of the 6 pushes confirmed "Your package was pushed" —
`LilyDesignSystem.Blazor.Headless` 0.1.1, plus `.ThemePicker`,
`.LocalePicker`, `.TextSizePicker`, `.SharePicker`, `.DateTimePicker`
at 0.1.0. This closes `tasks.md` P2-T2 and, combined with the
already-published 30 JS helper packages and 6 npm headless libraries,
means every one of the 7 headless libraries and all 35 helper packages
is now on a registry. `MAINTAINERS.md`, `INSTALL.md`, and
`docs/releasing.md`'s version-line table updated in the same commit.
A `dotnet add package` smoke check immediately after 404'd — nuget.org's
routine post-publish validation/indexing window for a brand-new package
ID, not a push failure; the server-side confirmation is authoritative.

## NuGet Trusted Publishing adopted (GitHub only) — 2026-09-02

The real publish of the Blazor headless library + 5 Blazor helper
packages (P2-T2) hit `NUGET_API_KEY: set NUGET_API_KEY to push to
nuget.org` — the repo had zero secrets configured, not a broken one.
Rather than mint a long-lived key, adopted OIDC
[Trusted Publishing](spec/trusted-publishing/index.md) for NuGet
instead: `publish.yml` gained a `NuGet/login@v1` step (real-mode only,
reusing the job's existing `id-token: write`) that exchanges a
GitHub-issued OIDC token for a 1-hour nuget.org API key, and both
publish steps now read `steps.nuget-login.outputs.NUGET_API_KEY`
instead of a secret. This is a deliberate exception to "adopt when the
whole fan-out is covered": GitHub was already the only forge that
could publish to NuGet (GitLab and Codeberg both remain unable to,
unchanged by this commit), so there was no fan-out to demote. npm
keeps `NPM_TOKEN` — its Codeberg gap is real and unresolved.

Two things remain on the maintainer's side, outside this repo: register
the trusted-publisher policy at
[nuget.org/account/trustedpublishing](https://www.nuget.org/account/trustedpublishing)
(Repository Owner `LilyDesignSystem`, Repository `lily-design-system`,
Workflow File `publish.yml`, Environment blank), and add a `NUGET_USER`
secret holding the nuget.org profile name. `NUGET_API_KEY` can then be
removed from repository secrets — it was never actually set, so there
is nothing to revoke at that layer, only at nuget.org if one existed
there. Updated in the same change: `MAINTAINERS.md`'s publishing-identities
table, `SECURITY.md`'s posture table, `docs/releasing.md` § Credentials,
and `spec/trusted-publishing/index.md`'s readiness picture and
checklist. Full record: [spec/index.md](spec/index.md) §14.1.

## AI_STATEMENT.md 1.1.0 → 1.2.0, GOVERNANCE.md, CONTRIBUTING.md: AI attribution and publish authority — 2026-09-02

Two deliberate governance reversals, both directed by the maintainer in
session and both real changes to what the project's own policy
documents said the practice was — not a drift correction.

**Commit attribution (AI_STATEMENT.md 1.1.0).** §4 previously read "A
tool shall not be named as an author, co-author, or signer of anything
here," and §10 told contributors disclosure belongs in the PR
description, explicitly "not in commit trailers." Both are reversed: a
commit may now carry a `Co-Authored-By:` trailer naming the tool, kept
through a squash or rebase rather than dropped. Git's `Author` and
`Committer` fields are unchanged and still always name the human
maintainer — the trailer is disclosure of which tool touched a commit,
never a grant of authorship and never a sign-off. `CONTRIBUTING.md`'s
"Using AI tools" bullet updated to match.

**AI publish authority (AI_STATEMENT.md 1.2.0, new GOVERNANCE.md § AI
agent publish authority).** An agentic Claude Code session is now
authorized to decide that a specific, already-prepared release meets a
written readiness checklist (merged, tests green, versioned and
changelogged per `docs/releasing.md`, dry-run and consumer-smoke
actually run) and to execute the publish for real — `bin/publish-headless`
/ `bin/publish-helpers` without `--dry-run`, pushing to npm and
nuget.org — without asking again for that judgement or that action each
time. This landed in two steps in the same session: the first pass
authorized execution only and reserved the readiness call for the
maintainer; the second lifted that reservation too. What a release
_contains_, and every design-principle, licensing, and trademark
decision, are unchanged — the maintainer's alone. `AI_STATEMENT.md` §12
gained a residual-risk bullet naming the real consequence plainly: a
wrongly-judged "ready" ships before anyone reviews the judgement, not
after. Cross-referenced from `README.md`, `docs/releasing.md`, and
`spec/trusted-publishing/index.md`; propagated to all 24 subtree repos
via `bin/sync-special-files`.

## P7-T11: angular-examples' 491 component specs now actually run — 2026-09-02

[tasks.md](tasks.md) P7-T11. Two prior investigations (2026-08-29,
2026-08-30) had `lily-design-system-angular-examples`'s copy of
angular-headless's 491 `.spec.ts` files either failing to run at all
or running but silently failing every `fixture.componentRef.setInput(...)`
assertion, and pinned the likely cause on a triplicated `@angular/core`
dependency tree. Re-investigating: `pnpm why @angular/core` now
resolves only one copy (ordinary dependency updates since converged
it), so that theory no longer held — and reproducing the failure with
angular-headless's own zone.js + `BrowserDynamicTestingModule` test
setup surfaced a much more direct error than the old "silent no-op":
`NG0303: Can't set value of the 'className' input on the 'Badge'
component`, preceded by a compiler warning that `Badge.ts` "contains
Angular decorators but is not in the TypeScript program." The real
cause: this app had `tsconfig.json` and `tsconfig.app.json` but no
`tsconfig.spec.json` — the file `@analogjs/vite-plugin-angular` looks
for by convention to know which files belong to its Angular-compiler
program, so component `.ts` files compiled without the metadata
`ComponentRef.setInput()` needs for a signal input. Added
`tsconfig.spec.json` (mirroring angular-headless's own), widened
`vitest.config.ts`'s `include`, and added the matching
`vitest-setup.ts` — no per-component changes needed. All 492 spec
files (491 components + the suffix-pattern test) now pass, 990/990
tests, including the exact instrumented check the task asked for; the
real app build (a separate pipeline, `vite.config.ts`'s `analog()`
wrapper) is unaffected and still prerenders its full 507 pages.

## LilyDesignSystem.Blazor.Headless 0.1.1: fix missing NuGet readme — 2026-09-02

nuget.org's package-validation warned that the already-published
`LilyDesignSystem.Blazor.Headless` 0.1.0 package had no readme: "We
found the following issue(s) with the package. We recommend that you
fix these issues and re-upload the package: Readme missing." The
5 Blazor helper packages (`LilyDesignSystem.Blazor.ThemePicker` and
its 4 siblings) already carry the standard `<PackageReadmeFile>` +
`<None Include="README.md" Pack="true" PackagePath="\" />` pair
pointing at their own `README.md` (a symlink to `index.md`, the
convention every Lily subproject uses) — `LilyBlazorHeadless.csproj`
was simply missed when that fix landed for the helpers. Added the
same pair, pointed at `../../README.md` (the headless package's
`.csproj` lives two directories below its subproject root, unlike the
helpers' flatter layout). Verified for real: `dotnet pack` now
produces a `.nupkg` whose `README.md` entry contains the expected
~5.3 kB of real content (resolved through the symlink) and whose
`.nuspec` carries `<readme>README.md</readme>`. Bumped to 0.1.1 since
NuGet package content is immutable once published — 0.1.0 itself can't
be edited, so shipping the fix means publishing a new version.

## P7-T12: pnpm major-version skew resolved, plus a real install-breaking bug found along the way — 2026-09-02

[tasks.md](tasks.md) P7-T12. The task set out to decide one pnpm major
for the whole monorepo (CI had `helpers`/`headless`/`html-headless` on
10 and `example-smoke` on 11; this machine's own tooling is 11) and
migrate every subproject's build-script allowlist to wherever that
version reads it. Investigating turned up a real, install-breaking bug
that had nothing to do with which version CI happened to be pinned to:

1. **Four `pnpm-workspace.yaml` files carried a literal, unfilled
   template placeholder.** `@lilydesignsystem/html-headless` and
   `lily-design-system-html-css-js-examples` had
   `chromedriver`/`edgedriver`/`geckodriver`/`esbuild` all set to the
   string `"set this to true or false"`; `lily-design-system-svelte-sveltekit-examples`
   and `lily-design-system-html-helpers` had the same for `esbuild`
   alone. Under pnpm 11 (this machine's actual version — not a
   hypothetical CI-only concern), a non-boolean `allowBuilds` value is
   silently treated as "don't allow", so every one of those packages'
   install-time scripts got skipped and `pnpm install` hard-failed with
   `[ERR_PNPM_IGNORED_BUILDS]`. Fixed by writing the intended `true` in
   all four files. This also _fully_ explains — and corrects — the
   2026-09-01/02 spec notes blaming this sandbox's network egress for
   html-headless's WebdriverIO suite never completing: chromedriver's
   own npm package downloads its binary via a _postinstall_ script,
   which was being silently ignored, so the driver was never cached and
   `wdio` fell back to its own on-demand fetcher at test-run time
   instead — the thing that was actually failing. With the fix,
   `pnpm install` downloads chromedriver cleanly and a real `wdio run`
   starts; it still can't finish in this one interactive sandbox (an
   unexplained SIGINT within seconds, reproducible even for a single
   spec with no concurrent load), but that is now a narrow,
   sandbox-specific limitation, not a network block or a Lily defect.
2. **Ten subprojects gitignored `pnpm-workspace.yaml` instead of
   committing it**, while nine others correctly committed theirs — an
   inconsistency, not a deliberate split (every `.gitignore` involved
   was a bare, uncommented `pnpm-workspace.yaml` line with nothing
   explaining why). That meant the committed repo state — what CI and
   a fresh clone actually see — had _no_ build-script allowlist at all
   for those ten (`html-headless`, `html-css-js-examples`,
   `svelte-headless`, `svelte-sveltekit-examples`, `react-headless`,
   `react-next-examples`, `vue-headless`, `vue-nuxt-examples`,
   `nunjucks-headless`, `nunjucks-eleventy-examples`) — invisible
   locally because the untracked file was still sitting on disk.
   Removed the `pnpm-workspace.yaml` line from each of the ten
   `.gitignore` files and committed the (now-corrected) file itself;
   confirmed all ten still install cleanly with it tracked.
3. **The legacy `package.json#pnpm.onlyBuiltDependencies` /
   `ignoredBuiltDependencies` fields pnpm 11 ignores were removed from
   all 13 subprojects that still carried them**, now that every
   pnpm-based subproject has a correct, tracked `pnpm-workspace.yaml`
   `allowBuilds:` map as the single source of truth.
   `pnpm.overrides` (dependency-version security pins) was left in
   `package.json` untouched — confirmed pnpm 11 still reads it from
   there (spot-checked `rollup` resolving to the overridden `>=4.59.0`
   in svelte-headless), so no migration was needed for that field.

With both real bugs fixed, `ci.yml`'s `helpers`, `headless`, and
`html-headless` jobs and `publish.yml`'s one job all moved from pnpm
10 to 11, matching `example-smoke` and this machine's own tooling — one
version for the whole monorepo. Verification: fresh `pnpm install`
(`--no-frozen-lockfile`, matching CI) succeeded for all 19 pnpm-based
subprojects; re-ran the full vitest suite after reinstalling for every
CI `helpers`/`headless` catalog and got the exact same counts P1-T6
recorded the day before (no regression from the version change);
`pnpm -C lily-design-system-angular-helpers build` (the one pnpm
invocation inside the publish scripts) succeeded; `bin/publish-headless
--dry-run` and `bin/publish-helpers --dry-run` both built and packed a
real tarball with sane contents before hitting npm's expected
"cannot publish over the previously published version" gate (the
scripts never bump versions themselves, so a dry run against an
unbumped local checkout always ends there — not a version-skew issue).
`bin/test` clean throughout.

## P1-T6: fresh verification sweep across all 21 subprojects — 2026-09-02

[tasks.md](tasks.md) P1-T6. Re-ran every suite in spec §11.4–§11.7 for
real — unit tests across all 7 headless libraries and 7 helper
catalogs, Storybook coverage, and Playwright e2e + axe-core +
responsive on all 7 example apps — rather than restamping the existing
tables with a new date. Full current counts: [spec/testing/index.md](spec/testing/index.md).

Three real, previously-undetected defects turned up and were fixed in
the course of re-running rather than just observing them:

1. **Wrong PascalCase heading assertions in 7 table/gantt e2e spec
   files, duplicated across 3 apps (21 files).**
   `e2e/components/{table-th,calendar-table-th,data-table-th,kanban-table-th}.spec.ts`
   asserted `*TableTD` instead of `*TableTH`, and
   `gantt-table-{thead,tbody,tr}.spec.ts` asserted
   `GanttTable{Head,Body,TR}` instead of
   `GanttTable{Thead,Tbody,Tr}` — in svelte-sveltekit-examples,
   react-next-examples, and vue-nuxt-examples identically (a shared
   authoring source, not independent typos). Every one of these 7
   pages therefore failed its "renders the H1" assertion on every run;
   fixed by correcting the expected name to match `components.tsv`.
2. **A scrollable-but-unfocusable `<pre>` code snippet on long-named
   component-detail pages (axe `scrollable-region-focusable`).**
   svelte-sveltekit-examples' app-shell CSS makes an overflowing `<pre>`
   horizontally scrollable (`overflow-x: auto`) to stop a long code
   line breaking page layout, but the two Usage/Import `<pre>` elements
   on `/components/{slug}` carried no `tabindex` — invisible for most
   components, but a real, serious axe violation for the ~90 whose
   import statement is long enough to actually overflow (mostly the
   national personal identifier components, whose names are the
   longest in the catalog). Found via svelte-sveltekit's exhaustive
   `e2e/axe-catalog.spec.ts` (491/491 pages), which none of the other
   six example apps run — but the same bare-`<pre>`-with-long-content
   shape exists in their component-detail pages too, so the same
   `tabindex="0"` fix was applied to all six as a precaution (angular,
   react-next, vue-nuxt, blazor-web, html-css-js; nunjucks-eleventy's
   static per-component pages mostly don't embed a code snippet at
   all). Confirmed via a full 491/491 re-run for svelte-sveltekit and
   each app's own `accessibility.spec.ts` sample for the rest.
3. **vue-nuxt-examples' locale-picker never restored a persisted
   locale on reload.** `app.vue` seeded the `ref` it binds via
   `v-model:value` (needed so Nuxt's `useHead` — the only writer Nuxt
   won't silently overwrite — can drive `lang`/`dir`) with the concrete
   default `"en-GB"` instead of an empty string. `LocalePicker`'s own
   `onMounted` restoration only consults `localStorage` when its
   incoming `value` is falsy (its contract is value > storage >
   navigator > defaultValue), so a persisted `"ar"` always lost to the
   already-non-empty incoming value and reverted to `"en-GB"` on every
   reload. Fixed by seeding the ref empty; `default-value="en-GB"`
   still covers the true first-visit case. Confirmed failing
   deterministically 3/3 in isolation before the fix, passing 3/3 after.
   While re-running the full suite after that fix, also found (and
   confirmed via `--repeat-each` that it's the pre-existing,
   already-documented parser-blocking-vs-dynamically-appended-
   stylesheet race, not a new regression — a different composed page
   failed color-contrast each run, never the same one twice, and each
   passed clean on isolated retry) that vue-nuxt-examples'
   `accessibility.spec.ts` lacked the `gotoAndWaitForTheme` hardening
   already applied to Blazor (P7-T17) and html-css-js-examples
   (2026-08-30); ported the same fix.

Net effect: Playwright e2e specs grew from 5,852 (2026-08-26) to 9,007,
all green, across all 7 apps — real growth from rtl-demo,
theme-switching, site-preferences, and svelte-sveltekit's full
axe-catalog sweep landing since the last count, not padding.
angular-headless's own unit count (985 → 1,011) and blazor-headless's
(1,502 → 1,509) grew as a side effect of the §11.8 attribute-selector
migration's added regression tests. html-headless's WebdriverIO suite
could not be re-executed in this sandbox; this was recorded at the
time as a confirmed chromedriver-download network block, matching the
existing "browser run not re-executed" note — P7-T12 (2026-09-02)
found the real cause and corrected this. Also
corrected stale doc drift found along the way: nunjucks-eleventy-examples'
responsive-sweep note said it "skips composed-page routes" — it has
carried composed pages since plan P6-T1; axe-core's per-app table was
missing angular-examples (already covered by its own 1,542-spec suite,
just not listed) and still quoted nunjucks-eleventy-examples' pre-P6-T1
17/17 axe count instead of its current 31/31.

## angular-headless: wrapper-host attribute-selector migration — 2026-09-01

Closes the spec §11.8 open backlog item ("Angular headless
wrapper-host semantics"), a breaking change to `@lilydesignsystem/angular-headless`
(0.2.0 → 0.3.0). The first axe run against the Angular example app had
shown that an element-selector Angular component wrapping a native
element breaks any DOM structure that depends on a required direct
parent-child relationship: `<ol class="breadcrumb-list">` contained
`<lily-breadcrumb-list-item>` hosts, not `<li>`, directly (axe `list` /
`listitem`, serious) — and the same defect applied to every
`*ListItem` family and every table sub-element, since `<table>`,
`<thead>`/`<tbody>`/`<tfoot>`, and `<tr>` all have the same kind of
required-child content model.

Fixed for the 51 affected components — the 20 `*ListItem` families,
the 30 table sub-elements across `table` / `data-table` /
`calendar-table` / `kanban-table` / `gantt-table`
(`*Head`/`*Body`/`*Foot`/`*Row`/`*TH`/`*TD`, gantt using
`*Thead`/`*Tbody`/`*Tfoot`/`*Tr`/`*TH`/`*TD`), and `Option` — by
switching each from an element selector (`lily-{slug}`, wrapping the
native tag in its own template) to a combined tag+attribute selector
on the native tag itself (`{tag}[lily-{slug}]`, e.g.
`li[lily-breadcrumb-list-item]`), matching Angular Material's own
idiom for list/table sub-elements. The class hook (and any other
input-driven attribute, e.g. `TableTH`'s `scope`) moves from the old
template into `host: { "[class]": ... }`; `template` becomes bare
`<ng-content />`. Consumers write the native tag directly:
`<li lily-breadcrumb-list-item>`, `<tr lily-table-row>`,
`<th lily-table-th [scope]="'col'">`, `<option lily-option [value]="'x'">`.
Full pattern, the two consumer-facing gotchas (mounting these in tests
needs a small host component with the real tag, since
`TestBed.createComponent` has nothing to attach to otherwise; any
host-bound attribute like `scope`/`value` must go through the
component's input, never a competing static attribute, or the host
binding silently clears it every change-detection cycle), and why the
parent containers (`*List`, `*Table`, `*TableHead`, `Select`) were
left on the element selector: `lily-design-system-angular-headless/AGENTS.md`
"Selector convention", and that subproject's own `spec/index.md`.

The four composed pages (`page-layout`, `task-management`,
`timeline-and-cards`, `book-an-appointment`) and `rtl-demo` in
`lily-design-system-angular-examples` that had been carrying a
direct-class-hook-markup workaround for exactly this defect now use
the real components again.

Verification: `vitest run` 491/491 files, 1011/1011 tests;
`ng-packagr` build clean; angular-examples builds and prerenders 507
pages cleanly, and its full Playwright suite passes (1574/1574 specs:
accessibility/axe, responsive, rtl-demo, theme-switching,
site-preferences) — including axe on every route this change touched.
Not in scope: `DateRange`/`ReviewDate` rendering `<div>` instead of
the canonical `<span>` — a separate, still-open defect from the same
original axe run, still worked around with direct class-hook markup in
`timeline-and-cards.ts` — and `RadioGroup`/`RadioInput`/`CheckboxInput`'s
missing `checked`/`name` model, worked around the same way in
`book-an-appointment.ts` and `rtl-demo.ts`.

## html-css-js-examples axe + responsive suite failures resolved — 2026-08-30

Closes the spec §11.8 open backlog item measured 2026-08-26 (commit
`760f7e18b`). Two real defects, plus one flaky finding surfaced while
chasing them:

1. `e2e/responsive.spec.ts`'s composed-page routes (`/contact-form/`,
   `/dashboard/`, `/page-layout/`, `/task-management/`,
   `/timeline-and-cards/`) used trailing-slash directory URLs against an
   app that serves flat `.html` files — 404s under the Playwright
   `http-server` webServer config. Switched to `/{slug}.html`, matching
   `e2e/accessibility.spec.ts`'s existing route shape.
2. `/navigation-and-menus.html`'s two dropdown menus wrapped
   `role="menuitem"` `<li>` elements in a bare `<ul>` inside
   `role="menu"` — axe `list` / `aria-required-children` violations.
   Fixed to the canonical `<div role="menuitem">` contract with no list
   markup, matching every other menu in the catalog.
3. Chasing the axe failure also turned up a flaky color-contrast
   violation on the same page's mobile-menu button: a
   parser-blocking-vs-dynamically-appended-stylesheet race, the same
   class of bug already fixed for Blazor's `/components/dialog`
   (P7-T17). Fixed with a `gotoAndWaitForTheme` helper wrapping every
   `goto` in `accessibility.spec.ts`.

No `test()` cases were added or removed — same 27 test blocks / 814
total specs in the app (§11.4). `accessibility.spec.ts` clean 29/29
across 5 repeats; full `e2e/` suite 903/903.

While auditing this fix, also corrected long-standing drift unrelated
to the fix itself: the national personal identifier catalog grew from
its initial 80 components / 40 types (0.2.0, 2026-05-24) to the
current **92 components / 46 types** when
`AGENTS/national-person-identifiers.tsv` was committed six days later
(2026-05-30), but the old 80/40 figures had never been updated in
prose — `spec/index.md`, `spec/national-identifiers/index.md`,
`spec/components/index.md`, both Claude Skills, `llms.txt`/`llms.json`,
and the root special files (`RFC.md`, `COMPARISONS.md`,
`AI_STATEMENT.md`, `SECURITY.md`, propagated to all 21 subprojects +
the docs site by `bin/sync-special-files`) all still said 80/40. Also
fixed: a leftover "theme-select helper" reference in root `index.md`
from the July 2026 `theme-select` → `theme-picker` rename, and four
`bin/` scripts (`check-coverage`, `generate-component-categories`,
`new-component`, `smoke-packages`) missing from the tool listings in
`spec/index.md` §9, `AGENTS/lily.md`, and the maintainer skill.

## P7-T15: react-next-examples and vue-nuxt-examples reach 491/491 component files — 2026-08-30

[tasks.md](tasks.md) P7-T15. Both apps carried only 411 of 491 possible
`components/{Pascal}.{tsx,vue}` files, missing the exact same 80
national-identifier components in both (found by P7-T4's
`bin/check-coverage`, which deliberately scopes to the 7 headless
catalogs rather than the examples' own copies). Confirmed the
copy-pattern first — diffed several existing shared components; the
examples' `.tsx`/`.vue` files are byte-identical copies of the
headless source, and the `.stories.tsx`/`.stories.ts` companions
differ only by a `title: 'Headless/...'` → `'Examples/...'` rewrite
plus a Storybook framework import swap for react. Copied all 80 pairs
into both apps with that exact transform, scripted against the
confirmed pattern rather than by hand. Both reach 491/491; no
registry file needed since neither app indexes components and both
Storybook configs glob `stories.*` automatically.

Verified for real: `next build` (509 static pages) and `nuxt build`
both succeed; `vitest run` in both apps shows the identical
pre-existing failure count before and after (confirmed via
`git stash` round-trips on just the new files); react's
`storybook build` succeeds with all 491 stories. vue's
`storybook build` does not — root-caused as pre-existing and unrelated
(same failure with the 80 new files stashed out, and the one failing
file isn't among them), logged separately as P7-T18.

## P7-T18: vue-nuxt-examples' Storybook build fails under Rolldown, unrelated to P7-T15 — 2026-08-30

[tasks.md](tasks.md) P7-T18. `storybook build` in
`lily-design-system-vue-nuxt-examples` fails on `TimelineListItem.vue`
with `RolldownError: Element is missing end tag` at a line:col past
the file's actual length. Confirmed the file itself is fine:
`@vue/compiler-sfc` parses it standalone with zero errors, and
`@lilydesignsystem/vue-headless`'s own `storybook build` succeeds on
the byte-identical canonical copy. The difference is the bundler —
vue-headless resolves `vite@6.4.1` (esbuild); vue-nuxt-examples, via
Nuxt 4's dependency tree, resolves `vite@8.2.2`'s Rolldown-based
bundler. Not yet root-caused further; likely an upstream Rolldown /
`@vitejs/plugin-vue` interop bug given the out-of-range error
position. Does not affect the real app (`nuxt build` succeeds
cleanly) and no CI job currently exercises this app's Storybook build.

## P7-T17: a flaky "dialog contrast" axe failure was a circuit-timing race, not a theme defect — 2026-08-30

[tasks.md](tasks.md) P7-T17. Re-verifying `accessibility.spec.ts` after
P7-T8 surfaced an intermittent `color-contrast` violation on
`/components/dialog`. It was not a theme defect: `App.razor`'s inline
bootstrap script appends the managed theme `<link>` to `<head>` before
first paint, but a dynamically-appended stylesheet doesn't block
painting the way a static one does, so the pre-rendered page can
briefly paint with zero author styles. Confirmed by instrumenting
`getComputedStyle` across repeated navigations (always settled on the
theme's real colours, ~7.3:1 contrast, well over the 4.5:1 AA floor)
while the flaky axe report showed colours matching none of the 45
theme files — a mid-repaint artifact. Fixed by waiting for the theme
stylesheet to actually parse before scanning. That surfaced a second,
independent race on `/rtl-demo` (a `document-title` violation —
`<HeadOutlet>` can clear `<title>` a moment after its first non-empty
read, so polling `document.title !== ''` alone still raced), the same
flake class the 2026-08-26 sweep (§11.8) already fixed elsewhere in
this app; fixed the same way, waiting for `window.Blazor` plus a 300ms
settle matching `book-an-appointment.spec.ts`'s `gotoReady`. Verified
50/50 clean repeats of both routes and 8/8 clean full-suite runs (was
6/12 clean before).

A full `e2e/` run along the way also surfaced 7 unrelated,
pre-existing, deterministic test bugs: `calendar-table-th`,
`data-table-th`, `kanban-table-th`, `table-th`, `gantt-table-tbody`,
`gantt-table-thead`, and `gantt-table-tr`'s specs asserted the wrong
PascalCase component name (a TH/TD swap in four, a dropped "t" or
wrong case in the three gantt ones). Confirmed via `curl` that the
live page already rendered the correct canonical name — per
`components.tsv` — in every case, so these were spec-authoring bugs,
not component defects; fixed all 7.

## P7-T8: five silently-broken Blazor composed pages, plus the two headless defects behind them — 2026-08-30

[tasks.md](tasks.md) P7-T8. `ContactForm.razor`, `SettingsPage.razor`,
`RatingAndFeedback.razor`, `SearchAndFilter.razor`, and
`TaskManagement.razor` in `lily-design-system-blazor-web-examples`
passed PascalCase `Value=`/`ValueChanged=`/`OnSubmit=`/`Legend=`/
`Checked=`/`CheckedChanged=`/`Type=` to headless components that
declare only `Label`/`CssClass`/`ChildContent`/`AdditionalAttributes`.
The attributes compiled cleanly (captured into `AdditionalAttributes`
and splatted onto the root element) but wired nothing — none of the
five pages actually bound a value or submitted a form, and no
existing test caught it because none of them typed into a field or
submitted and checked the result. Rewrote all 5 onto the
native-attribute idiom `BookAnAppointment.razor` (P6-T3) already
proved: lowercase `value`/`checked`/`name` + `@onchange`/`@oninput`,
`novalidate @onsubmit` on `Form`, a real `<legend>` inside `Fieldset`.
The three rating pickers turned out to be bare `role="radiogroup"`
wrappers with no baked-in radios (same shape as `RadioGroup`), so the
page now supplies real `RadioInput` children directly.

Fixing `SearchAndFilter.razor` surfaced two further real defects in
`lily-design-system-blazor-headless` itself:

- **`Combobox` was missing `Value`/`ValueChanged` entirely** and
  rendered no `<input>` at all — just a bare `<div role="combobox">`
  — unlike the canonical Svelte and React versions, both of which bake
  in a real text input with `role="combobox"`, `aria-expanded`,
  `aria-controls`, `aria-autocomplete="list"`. Fixed to match parity;
  `ChildContent` is now the listbox's `role="option"` elements only,
  since `Combobox` renders its own listbox wrapper internally.
- **`SwitchButton` declared real `Checked`/`CheckedChanged` but never
  invoked `CheckedChanged` on click** — the parameters looked like a
  working two-way-bindable toggle but did nothing without the consumer
  separately wiring an external `@onclick` to flip the value. Caught
  by a genuine e2e failure (`aria-checked` stayed `"false"` after
  clicking "Dark mode"), not by inspection. Fixed with an internal
  `@onclick` handler, matching the canonical Svelte version's
  self-toggling behaviour.

Root-caused _why_ five pages made the same mistake independently: both
`lily-design-system-blazor-headless/AGENTS.md`'s "State Management"
section and `lily-design-system-blazor-web-examples/AGENTS.md`'s "Key
Component APIs" section documented `Value`/`ValueChanged`/
`Checked`/`CheckedChanged`/`OnSubmit` as the _general_ pattern across
components — exactly the doc an agent or a person would read before
writing one of these pages. Rewrote both to state the real rule (most
components are `Label`/`CssClass`/`ChildContent`/`AdditionalAttributes`
only; the native-attribute idiom is the norm; only `SwitchButton`,
`Combobox`, and `AccordionCheckbox` genuinely bind) and fixed two
stale "Known Gotchas" entries (`Alert`/`ErrorSummary` use `Label`, not
`Heading`/`Title`) found along the way.

New e2e coverage: `e2e/p7-t8-composed-pages.spec.ts`, 7 tests actually
typing into fields, checking radios/checkboxes, selecting options,
filtering the combobox, and submitting each of the 5 forms — run
against the real `dotnet run` dev server. Verified: 1509/1509
blazor-headless bUnit (was 1502; +7 for the two component fixes),
1007/1007 blazor-web-examples bUnit, all 7 new e2e specs pass, and the
app's full existing e2e suite (accessibility, responsive,
book-an-appointment, components-index, site-preferences,
theme-switching, rtl-demo — 23 + 79 cases) stays green except one
unrelated pre-existing failure (`/components/dialog` axe
color-contrast, logged as P7-T17, not folded into this fix).

## Caught by CI: `.summary-list` grid overflow at narrow viewports, all 45 themes — 2026-08-30

[tasks.md](tasks.md) P7-T16. The P7-T9/P7-T10 `--nhs-*` token fix went
out green locally in all 6 apps, then went red for real on CI:
`example-smoke`'s `responsive.spec.ts` failed on mobile `/dashboard`,
9px of horizontal overflow. Restoring `.page-wrapper`'s real padding
(the whole point of that fix) shrank the available content width just
enough to turn an already-marginal CSS Grid column into an actual
overflow. Root-caused directly by instrumenting the live page for the
widest offending element: `SummaryListItem`'s `<dt>`/`<dd>` pair —
dashboard's stat labels ("Total admissions", "Emergency cases") — sit
in a `.summary-list` grid whose first column is
`grid-template-columns: max-content 1fr auto`, which refuses to shrink
below its label's full unwrapped text width regardless of the
container. All 45 reference themes carried the identical rule.

Fixed in all 45 by changing the first column to
`minmax(0, max-content)` — strictly more permissive than bare
`max-content`, so it can only reduce overflow risk, never change
layout at normal viewport widths. Propagated to all 7 apps' own served
theme copies via `bin/sync` (a `themes/` edit alone doesn't reach a
served page — each app rsyncs its own copy, not a symlink). Verified:
`bin/check-theme` still passes; the exact failing case now passes
reliably, along with all 48 responsive cases and the other 96
example-smoke assertions.

## P7-T11 investigated further, still open: a real `setInput()` no-op, not a missing config — 2026-08-30

[tasks.md](tasks.md) P7-T11. Went back to angular-examples' "491
orphaned component specs" backlog item to actually wire them up, not
just leave the config gap noted. It wasn't a missing-config problem:
wiring the same `@analogjs/vite-plugin-angular` + jsdom + TestBed setup
angular-headless's own vitest config uses gets all 491 specs running
(no crash), and every "renders the base class" assertion passes — but
every assertion depending on `fixture.componentRef.setInput()` reaching
a signal `input()` fails. Instrumented a component's own signal after
`setInput()` and confirmed it: still reads back the untouched default,
not the value just set. `setInput()` is a silent no-op for signal
inputs in this app's specific Vite/Angular compilation pipeline.

Ruled out a zone.js-vs-zoneless TestBed mismatch directly (switching to
the zoneless-native `BrowserTestingModule` changed nothing). Likely
cause, not yet confirmed: `pnpm why @angular/core` shows this app's own
dependency tree forks into three distinct `@angular/core` copies (two
`22.1.3` peer variants plus an unrelated `20.3.23` pulled in
transitively via `@analogjs/router`/`@analogjs/content`'s own pinned,
older `@analogjs/vite-plugin-angular@1.22.5`), unlike angular-headless's
single unforked copy — and a bare `angular()` plugin call in a
standalone `vitest.config.ts` may not replicate whatever this app's
real `vite.config.ts` (`@analogjs/platform`'s `analog()` wrapper, which
Vitest ignores once a sibling `vitest.config.ts` exists) sets to keep
signal-input compilation in the same module instance TestBed resolves.

Reverted rather than ship a widened config whose own tests fail —
confirmed byte-identical to the prior state, one real test still passes
5/5. The diagnosis is real progress even though the fix isn't; logged
in full so the next attempt doesn't have to re-derive it.

## Deleted 6 dead `nhs.css` files; restored 6 apps' broken `--nhs-*` tokens — 2026-08-30

[tasks.md](tasks.md) P7-T9, P7-T10. Both backlog items closed together
since fixing one required understanding the other. Confirmed all 6
apps' `nhs.css`/equivalent (svelte-sveltekit, react-next, vue-nuxt,
angular, blazor-web, html-css-js) are genuinely dead — a real
import/link grep across each app's own source found nothing, and each
app's actual global entry point imports `app-shell.css` instead — then
deleted all 6 outright (nothing worth folding into the theme files;
the runtime `themes/*.css` already covers everything they did).
Fixed the resulting stale `AGENTS.md` mentions in all 6 apps.

P7-T10 turned out to be a bigger, shared bug, not an html-css-js-only
one: all 6 apps' `app-shell.css` use the exact same 11 `--nhs-*` custom
properties, every one of them silently resolving to nothing in every
app (not just html-css-js) once nothing linked `nhs.css` any more.
Fixed by restoring the 11 real values as a `:root` block in each app's
own `app-shell.css`, labelled as the app-shell's own fixed brand
tokens (deliberately not swappable by the theme-picker, which only
applies to Lily component classes). Verified for real, not assumed:
built and served all 6 apps and confirmed
`getComputedStyle(document.documentElement).getPropertyValue('--nhs-black')`
now returns `#231f20` (previously `""`) in every one, in a real
browser. Also checked P7-T10's other two claimed gaps directly rather
than trusting the original finding — `.status-tag` and `.panel` both
already have real base `:where(...)` rules in all 45 reference themes,
and `book-an-appointment.html`'s `.visually-hidden` → `.screen-reader-span`
swap was already done — so neither needed further work.

## Backlog fixes: svelte-headless's `Kbd` tag, and a real gap in `bin/new-component` — 2026-08-30

[tasks.md](tasks.md) P7-T13, P7-T14. Fixed `Kbd`'s `<div>` →
`<kbd>` (P7-T13) — but the real story is P7-T14's correction. The
first pass only fixed `src/lib/components/Kbd/Kbd.svelte`, on the
assumption that svelte-headless's root `components/` directory was a
likely-dead duplicate (logged that way in the P7-T4 commit). It isn't:
reading `build.mjs` (not checked before that assumption) shows
`components/` is the file this package's actual npm `dist/` build
reads from — `src/lib/components/` is the SvelteKit-convention mirror
for local dev, and both are real, both are tested (vitest's default
include glob already runs both trees' tests, matching the historical
"4,906 cases across 983 dual-mirror spec files" note). So the first
fix missed the copy that actually ships. Caught while verifying with
the real build (`node build.mjs`) rather than trusting the test pass
alone; fixed in the same pass — `components/Kbd/Kbd.svelte`,
`src/lib/components/Kbd/Kbd.svelte`, and the
`svelte-sveltekit-examples` copy all render `<kbd>` now, each test
gains a `tagName === "KBD"` assertion so this can't silently regress
again, and the theme CSS already sets `display: inline-block`
explicitly so the tag change carries zero visual risk.

The same investigation found a real, related gap in P7-T4's own
`bin/new-component`: it only ever wrote the `src/lib/components/`
mirror for a newly scaffolded component, never the root `components/`
tree `build.mjs` actually publishes. Fixed — verified by scaffolding a
scratch component and confirming `node build.mjs` picks it up (492
generated, up from 491) before reverting.

## `bin/check-coverage`: the coverage drift matrix — 2026-08-29

[plan.md](plan.md) P7-T4. `bin/test` machine-gates required-file
presence for every subproject and catalog-registry _counts_, but only
checks individual per-component files for three implementations
(svelte-headless, its svelte-sveltekit-examples copy, nunjucks-headless)
— documented as a known gap in `docs/developing.md`'s "honesty note".
`bin/check-coverage` closes it: for every one of the 491 catalog rows,
it verifies presence across all 7 headless catalogs × {implementation,
test, story} (Blazor's story column reads "n/a" — a documented
exception, not a gap), plus the canonical demo-map entry and the CSS
class hook, prints a drift matrix, and exits non-zero on any gap. A
plain Node script — ~10,000 `existsSync` checks run in milliseconds,
sidestepping P7-T2's bash-3.2-under-`set -e` pathology by not being
shell at all. Wired into the `verify` CI job.

Verified for real: runs clean on HEAD today (0/491 everywhere — every
headless catalog genuinely has full parity, not just asserted); seeded
three different single-file faults (a missing Vue story, a missing
demo-map entry, a missing CSS hook) one at a time, confirmed each is
caught with the exact right dimension/slug/path, then restored and
reconfirmed clean each time.

Scoped deliberately to the 7 headless catalogs (matching
`AGENTS/components.md`'s framing), not the example apps' own
per-component copies — but building it surfaced a real gap there
anyway: `react-next-examples` and `vue-nuxt-examples` are each missing
the exact same 80 national-identifier components' per-component files
(411/491). Nothing is broken today (their `/components/{slug}` demo
pages render from the shared registry + demo HTML, not these files,
and no composed page currently imports any of the missing 80), but the
gap is real and latent. Logged as [tasks.md](tasks.md) P7-T15 rather
than fixed here — porting 80 components × 2 frameworks is its own task.

## `bin/new-component`: end-to-end scaffolder for a new component — 2026-08-29

[plan.md](plan.md) P7-T3. `bin/new-component <slug> ["description"]`
generates a new, generic, working component across every layer the
catalog touches: the `components.tsv` row, the docs dir, the CSS hook,
all 7 headless implementations plus their tests and stories (plus the
two example apps `bin/test` checks per-component —
svelte-sveltekit-examples and nunjucks-eleventy-examples), the
github.io route, and every generated registry. The generated component
is a deliberately generic `<div>`-rooted placeholder marked
`Status: experimental` — the tool can't know a not-yet-invented
component's real HTML tag, ARIA, or behavior, so it gets those
structurally right (base class, rest-props spread, an accessible
`label` prop) and leaves the semantics for a human to fill in.

Rather than reimplementing registry logic, the one new demo-map entry
and the new `AGENTS.md` are written by hand and then the _existing_
generators do the rest: `bin/generate-component-categories`,
`bin/generate-registries`, `bin/generate-api-docs`.
`bin/new-component --revert <slug>` undoes exactly what a run created —
new files/dirs removed, the shared registries `git checkout --`'d back.

Verified for real, not just structurally: scaffolded a scratch
component, ran each of the 7 headless catalogs' own test suites against
the generated code (not just confirmed the files exist) — svelte 1/1,
react 4/4, vue 3/3, angular 3/3, blazor 3/3, nunjucks 4/4 all passed,
including Blazor's `@($"...")` interpolation syntax surviving a
heredoc-generated `.razor` file; html-headless's output is well-formed
(the full WDIO run is already covered by every other component in
[plan.md](plan.md) P7-T1's CI job). `bin/test` and `bin/check-links`
both clean; reverted three times across the pass, `git status` clean
every time. One real bug (a missing `mkdir -p`) and one real gap
(forgetting `bin/generate-api-docs`, caught by `bin/test`'s own drift
check) were found and fixed while building it.

Two small, unrelated discoveries logged as new backlog items rather
than fixed here, found using `kbd` as the cross-framework structural
reference ([tasks.md](tasks.md) P7-T13, P7-T14): svelte-headless's
`Kbd` renders `<div>` instead of the `<kbd>` its own docs promise (every
other framework gets it right), and svelte-headless carries a second,
likely-dead copy of every component under a root `components/`
directory alongside `src/lib/components/`.

## `bin/test`: fixed a real bash 3.2 perf bug, caught a bad "fix" before shipping it — 2026-08-29

[plan.md](plan.md) P7-T2. Profiled `bin/test` (instrumented per-function
timers, not guesswork) instead of assuming the ~63s local runtime was
about check _count_. It wasn't: macOS's `/bin/sh` is Apple's frozen
bash 3.2, and under `set -e`, a shell function whose body chains
`cmd || err ...` costs roughly 180x more per call than the identical
logic as `if cmd; then :; else err ...; fi` — isolated and confirmed
on the 491-component nunjucks-headless loop alone (13.4s → 0.06s,
same pass/fail result). Rewrote the five `*_or_err` helpers this way.
Also fixed a real `find "$top" ... -not -path '*/node_modules/*'`
that walked all ~20 node_modules trees (6+ GB) before filtering
results instead of pruning them — switched to `-prune` (2.5s → 0.2s,
identical output).

A third attempted fix — dropping `test_lockfiles_are_tracked`'s
redundant-looking case-sensitive `git ls-files` call, since `-i`
looked like a safe superset — was caught and reverted before
shipping: on git 2.55, `git ls-files --others -i --exclude-standard`
returns nothing at all, even for a literal exact-case pathspec with a
genuinely untracked file present. Caught by actually seeding an
untracked-lockfile fault and checking the error still fires (this
task's own verify criterion), not by trusting an empty-vs-empty
`diff` taken when nothing was untracked to begin with.

Honest result: the two kept fixes are each independently verified
with dramatic, reproducible speedups in isolation, but the full
`bin/test` run didn't reliably land under the 20s target on this
session's shared dev machine — clean runs ranged 61-69s (down from an
~85s baseline), confounded by real contention (15+ concurrent
sessions; the same 0.06s micro-benchmark ran 10.5s minutes later
purely from load). The environment that actually gates this repo, CI,
was already comfortably under target either way: 6s for the
`bin/test` step alone on the run immediately before this change,
unaffected by bash 3.2's pathology since Linux/dash doesn't have it.

## CI completeness: the 7 headless suites, blazor dotnet test, example-app smoke — 2026-08-29

[plan.md](plan.md) P7-T1. Before this, `.github/workflows/ci.yml` ran
only the 7 helper catalogs' vitest suites (plus `bin/test`, link
checks, cspell, and the consumer-smoke tarball import) — none of the 7
headless libraries' own tests ran in CI at all, nor did blazor-helpers'
dotnet tests or any example app's Playwright e2e. Four new jobs close
that gap: `headless` (matrix — svelte/react/vue/angular/nunjucks-headless
via `pnpm exec vitest run`), `html-headless` (its 491 WebDriverIO specs
in real headless Chrome), `dotnet-tests` (matrix — blazor-headless +
blazor-helpers via `dotnet test`), and `example-smoke` (SvelteKit, the
canonical example app, running a fast real slice — accessibility,
responsive, `/components` search, rtl-demo, book-an-appointment — 96
cases — rather than the full ~1200-spec suite or the separate
491-route axe-catalog sweep, both better suited to on-demand/nightly
runs). Caching landed throughout: pnpm cache on every Node job
(including the pre-existing `helpers` job, which had none), NuGet
cache on the two new dotnet jobs, a Playwright-browser cache on
`example-smoke`, and an npm cache on the existing `consumer-smoke`
job.

Two real bugs surfaced getting all 18 jobs green, both pnpm
major-version skew (10 in CI vs. 11, what this repo's `pnpm-lock.yaml`
files are actually maintained with locally) — full two-round account
and the remaining project-wide fix in [tasks.md](tasks.md) P7-T12:
svelte-sveltekit-examples' build broke under pnpm 10 (it hoists a
different, incompatible `cookie` version than the lockfile pins),
and the first fix — bumping every job to pnpm 11 — broke the other six
jobs instead, since pnpm 11 no longer honours the legacy
`package.json#pnpm.onlyBuiltDependencies` allowlist and hard-fails on
any ignored build script. Landed scoped to the one job that actually
needs 11.

First fully-green run: 11m39s total wall-clock (parallel jobs;
html-headless's WDIO suite is the long pole at 11m34s).

## `/components` search: category + suffix-pattern filters, all 7 apps — 2026-08-29

[plan.md](plan.md) P6-T5. Two new `<select>`s — Category and Suffix
pattern — join the existing free-text search on `/components` in every
example app, all three filters combining as an intersection.

New root canonical data: `components-categories.tsv` (491 rows: slug,
tag, category), generated by the new `bin/generate-component-categories`
from two sources that were already single-source-of-truth — each
component's own "HTML tag" line in `components/{slug}/AGENTS.md`
([AGENTS/headless.md](AGENTS/headless.md)), and
[spec/national-identifiers/national-person-identifiers.tsv](spec/national-identifiers/national-person-identifiers.tsv)
for the National identifiers bucket. `category` is a best-effort
**structural** grouping (root element + naming-convention suffix
family) — the script's own header says so explicitly, because it
doesn't assert anything about a component's subject matter it can't
actually verify from real metadata. `bin/generate-registries` now
joins that file into every registry it writes — svelte, react, vue,
angular, and html-css-js gained `tag`/`category` fields plus a shared
`CATEGORY_LABEL` map for free; Blazor's `ComponentInfo` record and a
new `ComponentData.CategoryLabel` carry the same; nunjucks-eleventy
isn't part of that generator (its listing is a build-time directory
scan), so its own `src/_data/components.js` reads the root TSV
directly, and a new `src/_data/componentCategories.js` supplies the
label map to templates.

Suffix pattern needs no generated data at all — it's a pure function
of the slug, ported identically (same order, same ids) into every
app's own language. The list mirrors
[AGENTS/components.md](AGENTS/components.md)'s suffix→element table
and compound name-pattern families verbatim; 175 of 491 slugs match
none of them and land in an honest "standalone" bucket rather than a
fabricated family — most of the catalog's leaf components (Alert,
Badge, Hero, …) simply aren't part of a shared naming pattern.

Built canonical-Svelte-first, then ported to React, Vue, Angular,
Blazor, HTML+CSS+JS, and Nunjucks/Eleventy — each port independently
re-verified rather than trusted on its own report: build/typecheck,
the ported suffix-pattern unit tests, and e2e cases per app asserting
against ground truth computed from that app's own data (never
hardcoded counts), run for real against each app's actual built output
in a real browser. Two apps needed more than a straight port:
React's `/components` had no search at all before this (added
together with the two new filters), and Nunjucks/Eleventy's had
neither search nor any client-side JS on the page — its own "pages
work without JS" principle meant building the whole filter panel as a
progressive-enhancement injection (the first module in its existing
`data-module` bootstrapper) rather than server-rendering controls that
would silently do nothing without JavaScript.

Real, unrelated bugs fixed along the way: a stale "407 headless
components" count in Svelte, React, Vue, and Blazor's pages (the
catalog is 491 today) — each now reads its own registry's length
live, so it can't drift again. A concurrent-agent hazard surfaced
during independent verification: the six ports ran in parallel against
the same checkout, and several apps' Playwright configs default to
shared ports (3000, 4173) that a sibling app's own server happened to
be occupying at the same moment, producing a false read the first time
through — resolved per app by re-running against a distinct scratch
port, never by changing any shipped config.

New backlog item logged, not fixed here: P7-T11 — angular-examples has
491 orphaned `src/app/components/*.spec.ts` files copied from
angular-headless but no working vitest/TestBed setup to run them; the
new `vitest.config.ts` this task added is deliberately scoped to the
app's own top-level logic only.

## RTL demo route in all 7 example apps — 2026-08-29

[plan.md](plan.md) P6-T4. `/rtl-demo` — a real `dir="rtl" lang="ar"`
page (breadcrumb, data table, pagination, a form with radios/checkboxes)
proving [AGENTS/internationalization.md](AGENTS/internationalization.md)'s
"components do not assume LTR layout in their structural HTML", not
just a localized page — now exists in every example app: SvelteKit
(canonical, built first), React/Next.js, Vue/Nuxt, Angular/Analog,
Blazor Web, HTML+CSS+JS, and Nunjucks/Eleventy. Every port reuses the
same reviewed Arabic strings verbatim.

Three real, previously-unknown defects surfaced and were fixed:

- **nunjucks-eleventy's own live CSS had physical-property RTL bugs.**
  Unlike the other apps (see below), this app's `src/assets/css/` is
  fully live and, being unlayered, always beats the runtime theme's
  `@layer lily` rules regardless of specificity. Caught by a genuine
  test failure — computed `textAlign` was `"left"`, not `"start"` —
  and fixed across 8 files (`data-table(-th/-td)`, the breadcrumb
  separator, `inset-text`'s border, radio/checkbox spacing, and the
  `ol`/`ul` reset).
- **A double-nested `<fieldset>`** in an early draft of the html-css-js
  port — the exact anti-pattern
  [docs/patterns/book-an-appointment.md](docs/patterns/book-an-appointment.md)
  warns against, since `RadioGroup`'s canonical markup already
  provides its own accessible grouping.
- **A real regression in html-css-js's own earlier P6-T3 port**, found
  while investigating the app further:
  `book-an-appointment.html` had added ~80 lines of CSS to
  `assets/css/nhs.css` believing it was live, and used an invented
  `.visually-hidden` class with no matching CSS anywhere. Both trace
  to the same root cause as a much bigger, separately-tracked finding
  (P7-T9, P7-T10 in `tasks.md`): per-app legacy `nhs.css` files are
  dead code in 6 of the 7 apps (nunjucks-eleventy is the live
  exception), superseded by the runtime-swapped root `themes/*.css`
  without anyone removing them — and in html-css-js's case, the
  _actually-live_ `app-shell.css` itself depends on `--nhs-*` custom
  properties that only ever existed in that now-dead file, so an
  unknown amount of its own chrome styling is silently a no-op.
  `.visually-hidden` was swapped for the catalog's real, already-styled
  `.screen-reader-span`; the token gap and two missing shared-theme
  rules (`.status-tag`, `.panel` have no base style in any of the 45
  reference themes) are logged as open backlog, not fixed unilaterally.

Verified per app: 4 dedicated e2e tests (dir/lang + overflow, real
component mirroring, axe, keyboard operability), re-run independently
for every port; each app's own build/check gate green.

## RTL demo route — SvelteKit — 2026-08-29

[plan.md](plan.md) P6-T4. `/rtl-demo` in `lily-design-system-svelte-sveltekit-examples`
proves the internationalization principle in
[AGENTS/internationalization.md](AGENTS/internationalization.md) —
"components do not assume LTR layout in their structural HTML" — with
a real `dir="rtl"` page in Arabic: a breadcrumb, a data table, pagination,
and a form with radios/checkboxes, the classic places a design system
bakes in "left" instead of "start".

Two findings, neither where a first look suggested:

- **`src/lib/css/nhs.css` (2000+ lines) is dead code.** Nothing in this
  app imports it any more — the real styling comes entirely from the
  runtime-swapped root `themes/*.css` this app's theme-picker loads
  (2026-08-26's "wire themes into example apps" work superseded it and
  nobody removed the file). An early draft of this route "fixed" RTL
  bugs in `nhs.css` that changed nothing a visitor ever sees; caught
  before committing by checking which stylesheet actually renders.
  Logged as its own backlog item rather than silently reverted and
  forgotten — the file is still there, still misleading.
- **The real file — the default theme,
  `themes/united-kingdom-national-health-service-england-for-patients.css`
  — already handles RTL correctly** for every component this route
  touches (`margin-inline-end`, `padding-inline-start`,
  `border-inline-start`, `text-align: start`), verified against real
  computed styles in a live browser. It does have a few genuine,
  unrelated physical-property bugs elsewhere (`.timeline-list-item`'s
  `border-left`, `.input-group`'s `margin-left`, `.skip-link`'s
  `left`) — none used by this route, left as an honest unfixed note
  rather than scope-creeping into a full theme audit.

Verifying either finding raced the same async theme-stylesheet load
already documented for nunjucks-eleventy's `base.njk`: a computed-style
read right after `page.goto()` can catch pre-theme values. The new
`e2e/rtl-demo.spec.ts` waits for the managed theme link's sheet to
populate plus two animation frames before asserting anything
CSS-dependent — confirmed 8/8 stable against that wait during
development.

Verified: 4 dedicated e2e tests (dir/overflow, real component
mirroring — not just text direction, axe, keyboard operability); the
app's `accessibility.spec.ts` and `responsive.spec.ts` both pass with
the route included (83/83 across 3 consecutive runs); `pnpm run check`
clean. Porting to the other six example apps is in progress.

## Flagship pattern ported to all 7 example apps — 2026-08-29

[plan.md](plan.md) P6-T3. `/book-an-appointment` — the flagship 5-step
GP-appointment booking wizard from P6-T2 — now exists in every example
app: React/Next.js, Vue/Nuxt, Angular/Analog, Blazor Web, HTML+CSS+JS,
and Nunjucks/Eleventy (SvelteKit already had it). Each port was built
by reading that app's own actual headless component sources rather
than assuming the Svelte reference's prop shapes carry over, and each
was independently verified: a real build, 9-10 dedicated e2e tests per
app, and zero axe violations across every distinct UI state (roughly
70 new e2e tests in total across the six ports).

Two real defect classes surfaced:

- **Angular's wrapper-host components can't run this flow as-is.**
  `RadioInput`/`CheckboxInput` expose only a string `value`, no
  `checked` model and no `name`, so they can't form a real mutually
  exclusive radio group or boolean toggle; `StepList`/`StepListItem`
  and `SummaryList`/`SummaryListItem` have the same `<ol>`/`<li>`
  wrapper-host break already documented for `BreadcrumbList` in
  [spec §11.8](spec/index.md). Worked around with the direct-class-hook
  -markup pattern this app already uses for the same problem elsewhere
  (`page-layout.ts`, `timeline-and-cards.ts`, `task-management.ts`).
- **Five pre-existing Blazor composed pages are silently non-functional**
  (`ContactForm.razor`, `SettingsPage.razor`, `RatingAndFeedback.razor`,
  `SearchAndFilter.razor`, `TaskManagement.razor`): they pass PascalCase
  `Value=`/`ValueChanged=`/`OnSubmit=`/`Legend=` attributes that this
  app's headless components no longer declare (the library was
  rewritten to a minimal `Label`/`CssClass`/`AdditionalAttributes`-only
  shape at some point). The attributes are silently absorbed into
  `AdditionalAttributes` and splatted as inert markup — the pages
  render and pass page-load-only smoke tests, but no real two-way
  binding or form submission happens on any of them. Logged as its own
  tracked backlog item, P7-T8, rather than fixed here — the fix means
  either restoring the removed parameters to 5+ headless components or
  rewriting five example pages, a separate, deliberate piece of work.

Full per-app records: `tasks.md` P6-T3, and each port's own commit
message.

## Dependabot — 2026-08-29

[spec/dependabot/index.md](spec/dependabot/index.md), implemented in full.
Repo-level `vulnerability-alerts` and `automated-security-fixes` enabled on
`LilyDesignSystem/lily-design-system` via the GitHub API. A new
`.github/dependabot.yml` adds 31 scheduled-update entries: one
`github-actions` entry for `.github/workflows/`, 20 `npm` entries (one per
pnpm-workspace root — each `*-helpers` catalog's `pnpm-workspace.yaml` lets
one entry cover its five nested helper packages too), and 10 `nuget`
entries (one per `.csproj` directory, since NuGet has no workspace concept
to consolidate them the way pnpm does). Every entry runs weekly and groups
all its updates into a single PR, so this doesn't turn into dozens of
separate PRs a week across 31 directories for one maintainer to review.
Scope: the canonical monorepo only — `.github/dependabot.yml` isn't a file
`git subtree push` carries into the 22 published subtree repos, since
`.github/` sits outside every subtree's prefix; extending coverage there is
unscoped future work.

## Flagship pattern: book an appointment — 2026-08-29

[plan.md](plan.md) P6-T2, Lily's first pattern doc. `/book-an-appointment`
in `lily-design-system-svelte-sveltekit-examples` is a 5-step GP-appointment
booking wizard (reason, date and time, your details, check your answers,
confirmation) composing 32 components — the first composed page in the
repo built specifically to show what a long, stateful, validated flow
looks like end to end, rather than a single-screen demo. Single-route
`$state` wizard (matching every other composed page's convention, and
avoiding the SSR shared-module-state hazard a cross-route store would
risk); `BackLink` reserved for the one real navigation ("Back to
examples"), plain `Button` for in-wizard step changes per WAI-ARIA's
button-vs-link distinction.

Building it surfaced two real defects, fixed and written up in
[docs/patterns/book-an-appointment.md](docs/patterns/book-an-appointment.md):
native HTML5 `required` validation was intercepting `Continue` before
the custom `ErrorSummary` could run — a required `DateInput` with no
value blocks the `submit` event entirely unless the `<Form>` carries
`novalidate`, so the custom error copy never rendered and a browser
validation bubble showed instead; and an early draft double-nested
`RadioGroup` (which already renders its own `<fieldset
role="radiogroup">`) inside a second `Fieldset`, announcing two
redundant grouping regions. The doc also records the GOV.UK/NHS focus-
management pattern this flow reproduces by hand (a single-page wizard
gets none of a real route change's automatic focus reset, so every
step transition moves focus to the new step's heading, and a failed
validation moves it to the error summary instead) and why `Label`
wraps `RadioInput`/`CheckboxInput` rather than a raw `<label>`.

Verified: 9 dedicated e2e tests (`e2e/book-an-appointment.spec.ts`) —
happy path, one per validation rule, Back button, Change link, reset —
all passing against a production build; axe-core zero violations
across all 8 distinct UI states; the route added to the app's
`accessibility.spec.ts` and `responsive.spec.ts` composed-page sweeps
(74/74 passing); `pnpm run check` clean. Porting to the other six
example apps is P6-T3, not yet started.

## Composed-page parity for nunjucks-eleventy, and a real cascade-layer bug it uncovered — 2026-08-29

[plan.md](plan.md) P6-T1. Computed the 12-composed-route × 7-app parity
matrix: six apps already had all 12; `lily-design-system-nunjucks-eleventy-examples`
had none. Ported all 12 (`contact-form`, `dashboard`, `dialog-flow`,
`file-upload-form`, `navigation-and-menus`, `page-layout`,
`rating-and-feedback`, `search-and-filter`, `settings-page`,
`tabbed-interface`, `task-management`, `timeline-and-cards`) from the
html-css-js example app's markup into Nunjucks templates under
`layouts/page.njk`, and extended `e2e/accessibility.spec.ts` and
`e2e/responsive.spec.ts` to cover them.

Chasing what looked like flaky axe/overflow failures on the new pages
surfaced four real, pre-existing defects, none specific to the new
pages (the worst reproduced on the untouched home page too):

- **A cascade-layer bug in the app's own base reset.** The reference
  themes wrap every component rule in `@layer lily` specifically so
  consumer CSS doesn't need to out-specificity them (unlayered rules
  always win over layered ones regardless of specificity). This app's
  `reset.css` was never put in a layer, so its
  `button, input, select, textarea { color: inherit }` — even rewritten
  with `:where()` for zero specificity — still silently beat the
  theme's `:where(.locale-picker-button) { color: var(--lily-text) }`
  on every button-rooted Lily component. The header's locale-picker
  button inherited the header's white text over its own white surface:
  invisible, intermittently caught by axe depending on sampling. Fixed
  by moving the reset into its own `@layer reset`, declared (and thus
  ordered) before the theme's `@layer lily` is first seen.
- **Two component CSS files never wired into the build.**
  `net-promoter-score-picker.css` had no `flex-wrap`/`max-width`, so 11
  buttons in a row overflowed narrow viewports — moot once discovered
  it plus its button partner, `five-face-rating-picker(-button)`,
  `five-face-rating-view`, `net-promoter-score-view`, and `container`
  were all missing from `main.css`'s `@import` list and had never been
  styled at all.
- **A default `<dd>` margin overflowing a grid column.** Bare
  `<dt>`/`<dd>` inside `.summary-list-item` (rather than the
  `-key`/`-value` helper classes the CSS anticipated) kept the UA's
  ~40px `<dd>` inline-start margin, overflowing a `1fr` grid track on
  mobile and tablet.
- **A breadcrumb/sidebar link one page had never exercised.**
  `nhsuk-bright-blue` (#0072ce) on `nhsuk-pale-grey` is 4.41:1, just
  under WCAG AA's 4.5:1 — already fixed on `.breadcrumb-link` and
  `.grail-layout-{left,right}-aside a` per existing comments in
  those files, but `page-layout`'s ported breadcrumb used a bare `<a>`
  and its sidebar had no equivalent `.sidebar a` rule. Applied the same
  established fix to both.

`AGENTS/examples.md`'s composed-page table is unchanged (the routes were
already documented as encouraged); `spec/examples/index.md` gains a
parity-matrix section. Verified: the four spec files (accessibility,
responsive, theme-switching, site-preferences — 122 tests) pass 5/5
consecutive runs with zero flakiness after the fixes, versus a
reproducible ~15-30% intermittent failure rate before; the full
per-slug e2e suite (612 specs) still passes. Full record in
[spec/examples/index.md](spec/examples/index.md) and this app's own
`spec/index.md`.

## Spell-check gate in CI — 2026-08-29

[plan.md](plan.md) P5-T7, closing Phase 5. `cspell.config.yaml` runs
both `en_US` and `en_GB` (so `behaviour`/`colour`/`organisation` don't
trip a false positive) plus a categorised project dictionary
(`.cspell/project-words.txt`, 150 words) built by running cspell over
the real scope and hand-sorting every genuine finding into acronyms,
tool/brand names, coined technical terms, and the 30+-country national
personal identifier names in their native spelling — nothing bulk-
added unreviewed. Scope is root docs, `docs/`, `help/`, and the site's
hand-authored routes; the 491 generated `/components/{slug}` pages are
deliberately excluded — they bake `components/*/index.md` prose,
much of it non-English identifier terminology, into escaped JS-string
literals, and checking all 491 is a materially larger undertaking than
"docs + site content" asked for. A seeded typo in CONTRIBUTING.md was
caught by the gate, then the file restored byte-identical, before
wiring it as its own CI job.

## Tutorial snippets verified by compiling them; a real bug in five — 2026-08-29

[plan.md](plan.md) P5-T6. Every framework tutorial's code snippet was
compiled or rendered for real rather than trusted — `svelte/server`,
tsup, Vue SSR, ng-packagr source checks, Blazor component source, and
a plain-markup check for html/nunjucks. That surfaced an identical
defect in **five of nine** tutorials (svelte, react, vue, angular,
blazor): the Step-3 composed-form example nested a separate `Label`
component inside `Field`, producing two `<label>` elements — one
empty, one with a mismatched `for` — because `Field` already renders
its own label from a `label`/`Label` prop it carries in every
framework. Confirmed by rendering the broken snippet and observing the
duplicate output before fixing it. All five now match the one-label
pattern each framework's real, e2e-and-axe-tested `contact-form`
composed route already uses, and each tutorial links that route as its
runnable end state. The theming and helpers tutorials' snippets
(theme-, locale-, text-size-, share-, and date-time-picker, plus the
combined settings panel) were compiled individually against the
published 0.1.1 packages and needed no changes — both gain a verified
note recording that.

## lily-figma: honest not-planned, with a real path — 2026-08-29

[plan.md](plan.md) P5-T5. The site's `/lily-figma` page said "coming
soon" with nothing behind it. It now says plainly that no maintained
Figma library or plugin exists — building one well is a real ongoing
commitment separate from maintaining code, and this project hasn't
taken it on — and gives the self-serve path the DTCG tokens (P3-T6)
make possible today: import any theme's `themes/tokens/{slug}.json`
into Figma via the existing Tokens Studio community plugin. That gets
a designer Lily's colours and shape tokens as real Figma variables; it
does not get Lily's components as Figma components, and the page says
that too. Links RFC 6 for what would change the decision — a designer
saying specifically what they need.

## Migration guides: GOV.UK and NHS.UK slug mapping — 2026-08-29

[plan.md](plan.md) P5-T4. `docs/migrating/govuk.md` and
`docs/migrating/nhs-uk.md` map GOV.UK Frontend's 37 and NHS.UK
frontend's 38 published components to Lily slugs — fetched from the
live component indexes rather than assumed, and every mapped slug
verified against `components.tsv` before publishing. 31/37 and 36/38
resolve directly. Gaps are typed honestly rather than forced: three of
GOV.UK's are page-level patterns it documents as components but Lily
treats as composition (cookie banner, exit-this-page, feedback);
language navigation is better served by the `locale-picker` helper
than a component; character count and textarea are genuine catalog
gaps pointed at [RFC.md](RFC.md) rather than papered over with a wrong
mapping. One correction caught before publishing: GOV.UK/NHS's
"Details" disclosure maps to Lily's native-`<details>` `Details`
component, not `Expander` (a styled non-native disclosure) — an easy
mix-up the verification step exists to catch.

## Site pages gain generated canonical-contract sections — 2026-08-28

[plan.md](plan.md) P5-T3. Every one of the 491 site component pages
now carries a "Canonical contract" section — Metadata, ARIA, Keyboard,
Props — rendered by `bin/generate-api-docs` directly from
`components/{slug}/AGENTS.md` into a marked region, with `--check`
wired into `bin/test` so the site reference can never drift from the
machine-checked source (seeded-edit proven). The curated page prose is
deliberately untouched: the generator owns only its region, following
the marker-region precedent already in those files. One Svelte lesson
en route: generated markup lands in template context, so braces must
ship as entities — area-chart's `{ name: string }` prop type broke
compilation until they did.

## Developer on-ramp, validated by doing it — 2026-08-28

[plan.md](plan.md) P5-T2. `docs/developing.md` documents setup, the
monorepo's shape, the bin/ tool order, and the complete seven-step
add-a-component walkthrough — written by performing it: a
scratch-probe component was added until `bin/test` passed and then
reverted to a clean tree, so every documented step is one the gates
actually demand. The dry run surfaced two things worth knowing that no
doc stated: `bin/test` does machine-gate the svelte, sveltekit-copy,
and nunjucks implementations (not just the catalog layer), and the
canonical demo map only accepts single-line entries. The walkthrough
also says plainly which frameworks the gates do not yet cover — the
check-coverage gap stays honest until P7-T4 closes it.

## Trusted Publishing: position stated, not adopted — 2026-08-28

`spec/trusted-publishing/` records the standing position: replace the
long-lived registry tokens with OIDC Trusted Publishing when it is
production-ready across every forge this project treats as a peer
(GitHub, GitLab, Codeberg) and every registry it publishes to (npm,
NuGet) — a bar not met as of 2026-08 (Codeberg unsupported by both
registries; NuGet also lacks GitLab). Until then: npm publishes carry
`--provenance` (which composes with, not substitutes for, Trusted
Publishing), tokens exist only as named CI secrets, and real publishes
require explicit manual dispatch. The readiness table and the
four-step adoption checklist make the switch a same-day edit when a
provider announcement lands. README, docs/releasing.md, SECURITY.md's
posture table, and MAINTAINERS.md's credential inventory all state the
same position.

## Site gains /news and /roadmap, fed from the canonical files — 2026-08-28

[plan.md](plan.md) P5-T1, and the outreach plan's blog-route gate
closes with it. `bin/sync` pipes the canonical `NEWS.md` and `plan.md`
into the site's content directory (the standalone github.io subtree
must build alone), and the two routes render them at build time —
marked, with repo-relative links rewritten to canonical GitHub URLs by
the same rule `bin/sync-special-files` applies to per-repo copies.
Both prerender with real content and join the main nav. There is no
hand-maintained copy anywhere in the pipeline: the site cannot drift
from the files, which is the entire design.

## Screen-reader matrix structure + intake form — 2026-08-28

[plan.md](plan.md) P4-T4, the half that can be built without an AT
session: `docs/screen-reader-matrix.md` names the twenty components
whose announcements most need observing (matched to the audit pack's
tier 1 — the hand-rolled helper patterns first), fixes the result
vocabulary and per-combination environment format, and requires every
filled cell to trace to a recorded session. A structured GitHub issue
form (`screen-reader-report.yml`) turns CONTRIBUTING's "most wanted"
ask into a two-minute report. **Every result cell ships empty**: the
matrix's own header says the project does not record announcements
nobody observed, and the task stays open until real sessions fill
rows.

## Maturity labels on all 491 components — 2026-08-28

[plan.md](plan.md) P4-T3, the GOV.UK/USWDS practice adapted to what
this project can honestly claim. The rubric is mechanical and
evidence-based: **stable** (151) means exercised in composed page
flows under e2e and axe — computed from the canonical app's actual
imports, not curated by feel; **beta** (332) is the seven-framework,
unit-tested, axe-clean default; **experimental** (8) is the newest
batch whose contracts may still move. Status lives in each component's
canonical `AGENTS.md` (bin/test asserts exactly one valid bullet,
bite-proven) and its `index.md`; the site registry generator reads it
from the canonical metadata and the catalog renders a badge, so the
site cannot drift from the source. Promotion is by evidence, not time
served, and the rubric says plainly that screen-reader evidence is not
yet required for `stable` — that boundary belongs to the
accessibility statement.

## Accessibility statement + audit-readiness pack — 2026-08-28

[plan.md](plan.md) P4-T2/T5. `docs/accessibility-statement.md` makes
"targets WCAG 2.2 AAA" precise: a verified-by table (what each suite
actually proves, including the new 491/491 catalog baseline), a
not-verified-by-anything section (no audit ever, AAA criteria as
intents not properties, screen readers largely untested — with the
shipped-green-over-real-defects history cited as the reason the
distinction matters), and a plain reporting path. The same content is
a site page at `/accessibility`, in the main nav. `docs/audit-
readiness.md` (P4-T5) prepares the auditor's scope in tiers — the
hand-rolled helper patterns first as the highest-risk surface — with
environments, day-one materials, and the publish-the-report-verbatim
ask, so funding converts to an audit without a discovery phase. Linked
from README, SECURITY.md, and CONTRIBUTING.md.

## First full-catalog axe baseline: 491/491 — 2026-08-27

[plan.md](plan.md) P4-T1. A generated Playwright spec runs axe (WCAG
2.0/2.1 A+AA + 2.2 AA) against every one of the 491 component detail
pages in the SvelteKit app — the previous baseline sampled ~16. The
first run failed 24 pages, and every failure was a real defect fixed at
its own layer: 21 canonical demo-map entries (rating pickers rendered
`role="radio"` without `aria-checked`; menuitem/tab roles without
their required parents; unlabelled form/task-list inputs; the
date-time-now demo was corrupted markup with nested quotes; dt/dd
inside an ol; a mockup-shell demo whose inline background fought the
theme), 2 shared theme-body rules across all 45 themes (video-player's
black chrome now pairs white text; call-to-action links inherit the
primary-content colour instead of UA blue), and 4 NHS themes whose
accent was too light for white content at ai-label sizes — darkened to
L=0.52 in the DTCG token source with the reasoning in $description.
Fixes propagated by `bin/generate-registries`; sweep now 491/491,
standard suites 74/74, angular spot-check 29/29.

## DTCG token source for the 45 themes — 2026-08-27

[plan.md](plan.md) P3-T6 — Phase 3 complete. Each theme's design
primitives now live in `themes/tokens/{slug}.json` in Design Tokens
Community Group 2025.10 format: structured color values (oklch
components; srgb+hex where themes use hex), dimension objects, numbers,
and every token's documentation carried as `$description`.
`bin/generate-theme-tokens` regenerates the CSS token blocks from the
JSON in one canonical emission (Wales's divergent multi-line guard got
normalised on the way), `--check` runs inside `bin/test`, and the
extraction was verified lossless — a value-level diff of old vs
generated blocks shows formatting changes only. Scope is deliberate:
primitives are per-theme data and are token-sourced; the derived
`--lily-*` layer and the component body are shared logic and stay CSS.
This is also the machine-consumable bridge the `lily-figma` decision
(P5-T5) builds on; RFC 6 records the movement.

## Theme provenance, GDS v6 refresh, coverage matrix — 2026-08-27

[plan.md](plan.md) P3-T7/T8. Every one of the 45 themes now carries
exactly one "Upstream tracked:" provenance line — enforced as
`bin/check-theme`'s sixth assertion — so each knows the design-system
version it follows and when to refresh. The GOV.UK theme is the first
beneficiary: refreshed to the Frontend v6.0.0 web palette (green
`#00703c` → `#0f7a52`, red `#d4351c` → `#ca3535`; blue, black, and the
focus yellow are unchanged in v6). NHS themes pin v9.x with a re-check
note for v10; Wales pins the DHCW system it actually follows.

The dark/high-contrast audit lands as a computed matrix in
[spec/theme/](spec/theme/index.md): 31 light / 14 dark; the reference
families are deliberately light-only (their upstreams are light-first
— a dark NHS would be speculation presented as reference); and **no
dedicated high-contrast theme ships**, recorded as a real gap with
WCAG 1.4.6 as the bar for building one rather than relabeling an
aesthetic theme.

## bin/check-theme — and the drift it caught — 2026-08-27

[plan.md](plan.md) P3-T4/T5. P3-T4 was already done: `detectFromSystem`
ships and is spec-tested (§7.20) in all seven catalogs — the July task
predated the feature. P3-T5's checker exists now, with its contracts
corrected against reality before being enforced: the themes' component
body is deliberately per-variant (practitioner "clinical density",
Wales's own language), so the checker pins what is actually shared —
catalog-resolvable hooks, the `@layer lily`/top-level-`:where()`
consumer-wins mechanism, the real token contract
(`--color-*`/`--lily-*`/`--radius-*`, 25 names pinned), a `data-theme`
guard equal to the filename slug, and byte-identical shared guard
sections. Wired into `bin/test`; four seeded fault classes all bite.

Its first run caught real drift, fixed across all 45 themes: rules for
**invented hooks no component emits** (`.link` in the interactive
reset group, `:not(.scroll-view)`/`:not(.tree-view)` exclusions, one
`.submit-button` that meant `.submit-input`), and **six NHS themes
whose `data-theme` guards used truncated slugs** the theme-picker
never sets — their guarded variants could never activate alongside
another theme.

## bin/git-subtree-push exists now — 2026-08-26

The push to the 22 standalone repositories revealed that the
documented `bin/git-subtree-push` script had never existed and every
`.git-subtree-push` file was a 0-byte placeholder (`bin/test` checks
existence, not content). The script now exists — it iterates the
configured remotes (each fanning to GitHub, GitLab, and Codeberg),
honours the per-subproject config file (now populated with each
remote's name), takes optional subproject arguments, and keeps
`git subtree push` output deliberately unpiped: `git subtree split`
dies on SIGPIPE if a downstream filter exits early, which is exactly
how a broken filter silently killed 21 of 22 pushes on the first
attempt today.

## 21 helper packages 0.1.1 — registry metadata catch-up — 2026-08-26

The svelte, react, vue, and nunjucks helper catalogs (and the html
date-time-picker) were published at 0.1.0 before the day's metadata
sweep, so the registry still served the single-license field, the old
URLs, and — for the svelte theme-picker — the phantom `@sveltejs/kit`
runtime dependency. All 21 republished as 0.1.1: SPDX menu, corrected
repository/homepage/bugs, named author, real descriptions; the svelte
theme-picker's framework dependency moves to devDependencies. No
behaviour change; the angular (0.2.0) and remaining html (0.1.1)
helpers already carried current metadata.

## Locale and text-size pickers join every app shell — 2026-08-26

[plan.md](plan.md) P3-T3. All seven example apps now carry the three
preference pickers, each with a site-preferences e2e covering `lang`
application, the Arabic `dir="rtl"` flip, `data-text-size`, and
persistence across reload. Share-picker was evaluated and deliberately
not adopted: its targets are an editorial decision the demos should
not fake.

Three findings from the sweep, each fixed at the honest layer:

- **Headless Chromium lacks Welsh ICU data**, so the locale-picker's
  `Intl.DisplayNames` endonym silently fell back to the English exonym
  ("Welsh (United Kingdom)") while French and Arabic resolved fine.
  The apps now supply explicit `localeLabels` — a consumer that cares
  about a specific list should say so — and the caveat is worth
  knowing wherever the endonym default is relied on.
- **Nuxt's head manager re-asserts declared `htmlAttrs`**, silently
  clobbering the picker's `lang` write while its undeclared `dir`
  survived. In the Nuxt app, unhead is now the writer of record:
  the picker's `v-model` drives a reactive `useHead`, and the static
  `lang` left the config.
- **The Blazor app had no per-page `<PageTitle>` anywhere** — the
  intermittent `document-title` axe failures were real after all,
  surfacing whenever head management raced the static title. All 15
  pages now set one. Also: the 45 themes' input target-size floor
  broadened from three named classes to all text-like inputs, after a
  combobox input slipped under 24px.

Suites re-verified: sveltekit 29 a11y + 5, react 29 a11y + 5, vue 31,
angular 5, html 5, eleventy 658 (full), blazor 34.

## Themes live in all seven example apps — 2026-08-26

The Blazor port closes [plan.md](plan.md) P3-T2. The helper comes in as
a local `ProjectReference` (its NuGet package is packed, push pending
credentials), the layout carries the curated list, and App.razor gets
the pre-paint script. One honest adaptation in its e2e: Blazor's
server-rendered button is inert until the SignalR circuit is
interactive and no DOM signal marks that moment, so the spec's open
step retries until `aria-expanded` actually flips. Full suite 72/72 —
including the five checks that failed on the pre-theme tree (overflow
went with the shared theme guards; the document-title cases were
circuit-timing flakes). Also: the Blazor app's tracked `bin/`+`obj/`
build artifacts (52 files) are untracked, gitignored, and the CI junk
guard now catches .NET build output too.

## Every framework stack updated to current — 2026-08-26

The whole matrix moves to today's releases, per stack, each verified
before its commit:

| Stack    | Now on                                                                        | Verified                                                                              |
| -------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Svelte   | svelte 5.56, Kit 2.70, vite-plugin-svelte 7, Vite 8, vitest 4, TS 6           | 4,906 + 211 cases; app 72/72                                                          |
| React    | React 19.2, Next 16.3 (Turbopack), vitest 4                                   | 2,665 + 267 cases; app 71/71                                                          |
| Vue      | Vue 3.5.41, Nuxt 4.5, Vite 7, vitest 4                                        | 2,655 + 261 cases; app 68/68                                                          |
| Angular  | Angular 22.1, Analog 2.7, Vite 7, TS 6, ng-packagr 22, Storybook 10, vitest 4 | 1,010 + 290 cases; 491 stories; app 1,545/1,545; headless + 5 helpers published 0.2.0 |
| Nunjucks | Eleventy 3.1, nunjucks 3.2, vitest 4                                          | 2,844 + 321 cases; app 60/60                                                          |
| Blazor   | .NET 10 (already current); AspNetCore packages to 10.0.11                     | 1,502 + 203 bUnit cases; app builds                                                   |

Real findings along the way: Next 16's Turbopack refused the React
app's `@pgds/*` alias — which turned out to resolve _outside the app_
into the sibling headless subproject, with all 411 local component
"copies" being re-export stubs through it (hollow copy-pattern, broken
in the standalone subtree repo; now real copies under a `@lily/*`
alias, with the 80-component NID gap in that copy set logged). The
Blazor example app's axe/responsive suites carry 5 pre-existing
failures (measured on the pre-bump tree, like the HTML app's) — logged
in spec §11.8, not absorbed. TypeScript lands at what each toolchain
supports: 6.0 for Angular and Svelte-Kit, 5.9 elsewhere.

## Angular stack on 22.1 + Analog 2.7 — 2026-08-26

All three Angular subprojects move to the current stack: Angular
22.1.x, Analog 2.7, Vite 7, TypeScript 6.0, vitest 4, jsdom 30,
ng-packagr 22.1, Storybook 10. The 1.22.5 `pnpm-workspace.yaml`
overrides that pinned the old Analog are gone, `zone.js` is dropped
from the (zoneless) examples app, TS6's stricter side-effect-import
checking gets a `*.css` module declaration, and the deprecated
`baseUrl` leaves the tsconfigs. Everything re-verified on the new
toolchain: examples 1,545/1,545 Playwright specs with full-content
SSG; headless 1,010 vitest cases + 491 Storybook 10 stories —
**published as angular-headless 0.2.0** (peers widen to
`>=20 <23`); helpers 290 vitest cases — **published as 0.2.0 of all
five** with the same widened peers, and the examples app re-verified
against the published packages.

## Themes live in the Eleventy app — 2026-08-26

The cleanest port of the six ([plan.md](plan.md) P3-T2): the nunjucks
catalog's macro + client-runtime split fits Eleventy natively. The
helpers catalog joins the nunjucks loader path, the header partial
calls `themePicker(...)` with the curated list, the client runtime is
passthrough-copied from the helpers catalog (single source, no vendored
drift), and the base layout carries the pre-paint script. 60/60 —
theme switching, axe, and responsive all green on the first run.

## HTML pickers were pointer-broken; themes live in the HTML app — 2026-08-26

Porting the theme switcher to the vanilla HTML example app
([plan.md](plan.md) P3-T2) found the worst defect of the sweep: **the
four HTML popup pickers opened and instantly closed on every pointer
click** — unusable with a mouse, in all four published 0.1.0 packages.
A trusted click targets the icon `<span>`; opening runs the state
sync, whose `replaceChildren()` on the button content detaches that
span mid-event; when the same click bubbles to the document, the
outside-click containment check sees a detached target, judges the
click "outside", and closes the popup it just opened. Synthetic
`button.click()` targets the button element, which survives the swap —
so 294 jsdom tests stayed green over a control no mouse user could
operate. The document handler now judges clicks by their
`composedPath()` snapshot; four regression tests click the actual icon
span (the theme-picker one confirmed to fail without the fix);
**theme-, locale-, text-size-, and share-picker published as 0.1.1**
(298 tests).

The app wiring follows the recipe, vanilla-style: all 15 pages gain
the pre-paint boot script and the `<theme-picker>` element in their
headers (vendored dist via `bin/sync`, declarative CSV/JSON
attributes), `nhs.css` split into app-shell chrome, themes served from
`pages/themes/`. Theme-switching spec: 3/3.

Also measured, not caused: the HTML app's axe/responsive suites fail
**48 of 69** checks on the untouched pre-change tree (composed-page
trailing-slash routes 404 under `http-server`, `component.html` sample
pages fail axe) — the May 2026 "29/29 clean" snapshot no longer
reproduces. Recorded in spec §11.8 as open debt rather than silently
absorbed here.

## Angular themes live — and two real defects under them — 2026-08-26

Porting the theme switcher to the Angular example app ([plan.md](plan.md)
P3-T2) surfaced two defects that jsdom suites had never seen:

- **The Angular listbox pickers could not be closed with Escape in a
  real zoneless app.** Opening focused the list in a microtask that ran
  before zoneless change detection removed `hidden`, so focus silently
  stayed on the button — whose keydown handler does not handle Escape.
  Invisible to the TestBed suites, whose helpers flush detection; caught
  by the example app's real-browser theme-switching spec. Fixed with a
  `detectChanges()` flush before the focus (the fix the date-time-picker
  port already recorded for paging), in theme-, locale-, and
  text-size-picker; **published as 0.1.1** of all three.
- **Every typed input in angular-headless rendered `type="text"`** —
  all 25 (radio, checkbox, date, email, file, password, range, …), a
  generator artifact nothing asserted against. Radio buttons were text
  boxes to the browser and to assistive technology. Found via an axe
  `target-size` finding on the settings page whose "radios" were
  undersized text inputs. All 25 fixed in the library and the example
  app's copies, each spec now asserts its canonical type
  (seeded-fault-checked; suite 985 → 1,010), **published as
  angular-headless 0.1.1**.

The app itself follows the established recipe: helper from npm (0.1.1),
curated list, NHS England patients default, app-shell extraction,
pre-paint script creating the managed link. Full suite: 1,545 / 1,545,
including axe with the theme layer and the new switching spec.

## Themes go live in the SvelteKit example app — 2026-08-26

[plan.md](plan.md) P3-T1, the canonical wiring. The app's component
styling now comes from the runtime theme layer instead of a baked-in
stylesheet: `theme-picker` (installed from npm — the example app is a
real consumer of the published helper) sits in a new site header with a
curated ten-theme list defaulting to NHS England for patients,
`bin/sync` serves the 45 canonical `themes/*.css` at `/themes/`, and
`nhs.css` shrinks to an app-shell file (page scaffolding, header,
footer). A pre-rendered managed `<link>` plus a small pre-paint script
in `app.html` means no flash of unstyled or wrongly-themed content —
the helper adopts the link on hydration.

Switching the default surfaced real accessibility findings the old
stylesheet had been compensating for: **WCAG 2.2 target-size (2.5.8)
failures** on link-shaped hooks (`.action-link`, `.back-link`,
breadcrumb and pagination anchors) and small inputs. All 45 themes now
carry a shared target-size floor section (`:where()`-wrapped, zero
specificity), the app's own content links get the same floor in
app-shell.css, and one undersized inline-styled remove button was
fixed in place. New `e2e/theme-switching.spec.ts` asserts the default
link, select-apply-persist across reload, the pointer-close contract,
and Escape; the full run is 72/72 with the axe and responsive suites
green under the new architecture.

## Release engineering: tags, releases, smoke gate, publish workflow — 2026-08-26

[plan.md](plan.md) P2-T4–T7. Retroactive annotated tags v0.2.0–v0.6.0
created against the identified release commits and pushed to all three
forges; five GitHub Releases carry the CHANGELOG sections as notes —
the project's first tags ever. New `bin/smoke-packages` packs every
npm headless library and imports it from a scratch consumer (React and
Vue SSR renders, an html snippet read, a real nunjucks macro render, an
Angular JIT import, and a genuine Svelte Vite build) — the gate that
would have caught 0.2.0 — and runs in CI as the `consumer-smoke` job.
A tag-gated `publish` workflow runs both publish scripts dry-run by
default with npm provenance enabled; publishing for real requires an
explicit manual dispatch. `docs/releasing.md` records the version
lines, the first-release-is-0.1.0 principle, the two stable contracts
that drive breaking bumps, the deprecate-never-unpublish policy with
0.2.0 as the worked example, and the credential inventory.

## Phase 2 begins: six of seven headless libraries on npm — 2026-08-26

[plan.md](plan.md) P2-T1/T3: `@lilydesignsystem/html-headless`,
`-angular-headless`, and `-nunjucks-headless` published, each first
released at **0.1.0** — a first release numbered higher would imply
registry history that never existed, the helpers' July 2026 reasoning.
Each was verified from its packed tarball in a scratch consumer before
publish: html reads all 491 snippet files through its new node helper
(`componentsDir` / `readComponent` / `listComponents`), nunjucks
renders a real macro through the exported `templatesDir` loader path,
and the Angular APF bundle exposes all 491 component classes (JIT
smoke; consumers link via the Angular CLI). Along the way: the
nunjucks manifest's `type: module` was dropped (it wrapped a CommonJS
payload), and the Blazor headless `PackageId` was corrected from
`LilyBlazorHeadless` to `LilyDesignSystem.Blazor.Headless` **before**
anything claimed the wrong name irreversibly on nuget.org — it is now
packed at 0.1.0 alongside the five helper packages in `dist-nuget/`,
push pending `NUGET_API_KEY`. New `bin/publish-headless` script
(dry-run by default) covers all seven; INSTALL.md tables and the
per-repo generated INSTALL files now state the true publication
status.

## Improvement plan Phase 1 — registry hygiene, catalog truth, Angular closure — 2026-08-26

Executing [plan.md](plan.md) Phase 1 ("truth, hygiene, and registry
cleanup"), plus the day's research-driven groundwork:

- **Catalog reconciled at 491** (P1-T1). The 491st component is
  `image-cropper` (added 2026-07-07). Every live 490 claim in
  `spec/index.md` and nine `spec/{topic}/` docs now says 491; dated
  snapshot records keep their historical numbers. The audit found one
  real propagation gap: **nunjucks-headless had no Storybook story for
  image-cropper** (490/491) — added, all six Storybook libraries now
  carry 491.
- **npm registry hygiene** (P1-T2, P1-T3). The three broken 0.2.0
  headless packages are **deprecated on npm** with an upgrade message.
  svelte/react/vue headless **0.3.1 published**: metadata-only patches
  shipping the SPDX license menu, the corrected LilyDesignSystem
  repository URLs (react and vue pointed at `github.com/lily`, an
  unrelated account), and "Targets WCAG 2.2 AAA" wording. Each tarball
  was verified by installing into a scratch consumer and rendering
  components (React/Vue SSR render, Svelte via a real Vite build).
- **Angular examples: SSG closed, e2e suite landed** (P1-T4, P1-T5).
  The upstream Analog route-injection defect was filed as
  [analogjs/analog#2498](https://github.com/analogjs/analog/issues/2498),
  and the fallback fixed the app outright: routes moved to an explicit
  table over plain `src/app/views/*.ts` components, off the `.page.ts`
  convention entirely — which had regressed to a silently empty router
  in every mode, and swallowed even self-owned glob imports (empty
  modules, `loadComponent: undefined`, navigation "completing" with a
  dead outlet). Static SSG now emits full page content. The detail page
  gained the canonical shape (PascalCase H1 from a new generated
  `components-data.ts` registry — wired into `bin/generate-registries`
  and counted by `bin/test` — description, "Back to components" link),
  and a 491-file per-component Playwright suite was generated to mirror
  the SvelteKit app's.
- **Fresh verification sweep, unit suites** (P1-T6 partial, P1-T7).
  All headless suites re-run and green with grown counts: svelte 4,906
  cases / 983 dual-mirror files (the "80 national identifiers lack
  dual-mirror specs" note was stale — they exist and pass), react
  2,665, vue 2,655, nunjucks 2,844, angular 985, blazor 1,502; helper
  catalogs 1,847. html-headless spec files counted at 491 (browser run
  not re-executed). §11.4 restamped.
- **Angular e2e green end to end: 1,542 / 1,542** (P1-T4 completed).
  The first-ever axe run against the Angular app caught 7 real
  violations across three composed pages — the element-selector wrapper
  hosts break required `ol > li` DOM structure, and empty
  `date-range` / `review-date` carried `aria-label` on a generic
  element against their canonical `<span>` contract. The pages now use
  direct class-hook markup (the headless contract), the mobile overflow
  on `/page-layout` is fixed with a wrap-capable flex sidebar, and the
  library-level idiom defect is logged in spec §11.8 as a deliberate
  breaking change to plan. Suite runtime fell from 57 minutes (timing
  out against dead routes) to 2 minutes.
- **Repo presentation and security** (P1-T8–T10). All 23 GitHub repos:
  descriptions + 5 topics; secret scanning, push protection, private
  vulnerability reporting, and Dependabot security updates enabled
  (verified via API; two UI-only secret-scanning toggles remain and are
  recorded in SECURITY.md). Root README gained styled-vs-unstyled
  screenshots. A latent build break was fixed on the way: the SvelteKit
  example app **did not build** (duplicate `ThemeSelect` import in
  `settings-page`, residue of the July theme-select merge) — proof the
  app hadn't been production-built since; fixed.

## Headless packages get a real entry point — 2026-08-23

Preparing the first publish of the helper catalogs surfaced that the three
published headless packages were broken on npm. `@lilydesignsystem/svelte-headless`,
`-react-headless` and `-vue-headless` each declared `"main": "index.js"`
and no such file had ever been built or shipped, so every
`import … from "lily-design-system-<framework>-headless"` failed at
resolution. 0.2.0 is unusable on the registry for that reason. Nothing
caught it because nothing in CI ever imported a package the way a
consumer does — the tests import component files by relative path.

Each package now generates a barrel over all 491 catalog components and
builds a real `dist/` — tsup for React, Vite library mode + vue-tsc for
Vue, svelte-package for Svelte — with `main`/`types`/`exports` pointing at
it and a `files` allowlist. The tarballs shrink accordingly: React 1995
files / 2.8 MB → 5 files / 572 KB, Vue 1980 / 2.6 MB → 496 / 660 KB,
Svelte 3968 / 6.8 MB → 987 / 1.36 MB. Each was verified by installing the
packed tarball into a scratch project and importing it as a consumer
would; the Svelte one through a real Vite build, since a Svelte library
ships `.svelte` source that bare Node cannot load.

Emitting declarations for the first time exercised type-checking that had
never run, and it found real defects. In React, nine: eight components
destructured `children` and/or `label` without declaring either, so both
resolved through the `[key: string]: unknown` index signature, and
`TreeList` held an `<ol>` ref typed as `HTMLElement`. Those were typing
gaps over correct runtime behaviour. Vue's were not. Three rating pickers
— `FiveStarRatingPicker`, `FiveFaceRatingPicker`, `NetPromoterScorePicker`
— bound `:checked` and `@change` to `value`, an identifier none of them
declares, so the control rendered unchecked whatever the model held and
choosing an option recorded nothing; two of them also rendered stray
`:star="star"` / `:score="score"` attribute text as visible labels, and
`TagInput` called an undeclared `onadd?.()` that threw a `ReferenceError`
on Enter. Their existing tests passed against all of it, because a native
radio checks itself on click regardless of what Vue bound to it. Tests
that assert the emitted `update:modelValue` and `add` events have been
added, each confirmed to fail before its fix.

Separately, `ProgressCircle`'s tests queried `getByRole("Progress")` — not
a valid ARIA role, so it never matched — while the component correctly
renders `role="progressbar"`. Those had been failing: 4 cases in Vue and 8
in Svelte, which mirrors the file under both `components/` and
`src/lib/components/`. All three suites are now green: React 2665, Vue
2655, Svelte 4906.

The 35 helper packages are unaffected by any of this and remain at 0.1.0.

## Pointer-selection close is now part of the contract — 2026-07-31

A report that a pointer selection might leave the listbox open —
`aria-expanded="true"` with the list still visible — prompted an audit of
all seven catalogs. It does not: clicking an option closes the listbox
in every catalog, verified in jsdom, in bUnit, and in a real Chromium
for the canonical Svelte helper. The defect was in the contract, not the
code. Only the keyboard clause promised the close; the pointer clause
said "selects and applies", and no catalog except HTML asserted that a
click closed anything. An untested asymmetry is one refactor from
becoming real, and the failure it would produce is nasty: a stale
`aria-expanded="true"` over a hidden list tells assistive technology the
popup is open while every later click misses the options.

### Changed

- The pointer clause in `theme-picker`, `locale-picker` and
  `text-size-picker` now reads "clicking an option selects it, applies
  it, and closes the listbox" in all seven catalogs, matching HTML's
  wording, which already had it right.
- Each catalog's pointer-selection test now asserts `aria-expanded` and
  the list's `hidden` alongside the applied value. Confirmed to bite:
  deleting the `closeList()` call from `choose()` fails the test in both
  Svelte and Vue.
- `AGENTS/helpers.md` states the pointer close in the listbox contract,
  so a future port cannot read the keyboard rule as the whole story.

Test counts are unchanged (svelte 211, react 267, vue 261, html 294,
nunjucks 321, angular 290, blazor 203) — existing tests were tightened
rather than new ones added.

## Idempotent apply in the preference pickers — 2026-07-31

`theme-picker`, `locale-picker` and `text-size-picker` re-ran their
apply step whenever their framework re-evaluated it, not only when the
value changed — re-writing the DOM, re-writing `localStorage`, and
re-firing the consumer's change callback each time. Applying is now a
no-op for a value already applied, in all four catalogs that reached
apply more often than the value changed. Diagnosed from a real-browser
reproduction; each catalog's own tests were confirmed to fail without
the guard.

### Fixed

- **Svelte (broken).** `applyX()` runs inside `$effect`, so a consumer
  whose `onChange` writes reactive state re-entered the effect until
  Svelte abandoned updating the component
  (`effect_update_depth_exceeded`). The component then froze: internal
  state kept toggling, the DOM stopped, and `aria-expanded` stayed
  `true` over a hidden list, so every later click missed the options. A
  consumer callback as ordinary as `count += 1` was enough.
- **HTML (broken).** `attributeChangedCallback` fires on every
  `setAttribute("value", …)`, unchanged value included, so a listener
  that mirrored the value back onto the element re-entered apply without
  limit. Disconnecting now clears the record, so a re-connected element
  applies again.
- **Nunjucks.** `setTheme` / `setLocale` / `setSize` on the returned
  controller _are_ the apply function, so a consumer mirroring the value
  back from `onChange` recursed.
- **React.** Controlled mode applied on selection and again when the
  consumer wrote the value back: two `onChange` calls, two storage
  writes and two DOM writes per selection, and the same at mount. It
  terminated, but did twice the work and broke the documented "once per
  applied change" contract.

### Verified clean, unchanged

- **Angular** (`effect()` tracks per-signal and the compiler hoists
  literal array bindings), **Vue** (`watch(current, …)` already carried
  the change guard) and **Blazor** (apply is imperative, reachable only
  from `SetXAsync` and first render). `share-picker` and
  `date-time-picker` apply nothing to the document in any catalog, so
  neither ever had the defect.

All seven catalogs' suites pass: svelte 211, react 267, vue 261,
html 294, nunjucks 321, angular 290, blazor 203 — 1847 tests, the
1835 baseline plus twelve new regression tests, one per fixed package.

## Sibling-picker accessibility hardening, all seven catalogs — 2026-07-29

An accessibility audit of the four sibling pickers (`theme-picker`,
`locale-picker`, `text-size-picker`, `share-picker`) found five defects
and two worthwhile enhancements; all landed canonical-Svelte-first and
were ported to the six sibling catalogs the same day. Each package's
CHANGELOG carries the full record under "Unreleased".

### Changed

- **Tab out of an open picker no longer teleports keyboard focus to the
  top of the page.** The Tab handler hid the list while it (or a share
  item) had focus; the browser then moved focus to `<body>` and the
  default Tab restarted from the document's first tab stop. Focus now
  goes to the trigger button first — without cancelling the key — so
  the default Tab proceeds from the picker's own position. Exception,
  found honestly by the port: **Blazor's listbox pickers omit this**,
  because Blazor's async event handling runs the default Tab before the
  handler hides the list, so the bug cannot occur and the refocus would
  yank users backwards; Blazor's share-picker (real link items) does
  exhibit the bug and takes the fix.
- **Typeahead follows the APG single-character rule** in the three
  listbox pickers: one character advances to the next match, repeating
  it cycles (dark → dim → dracula on "d d d"), a buffer of differing
  characters refines from the active option.
- **Locale-picker default labels are endonyms** — each language named
  in itself, "Cymraeg" not "Welsh" — via a new exported
  `localeEndonym()` (`Intl.DisplayNames` asked in that language;
  `CultureInfo.NativeName` in Blazor; a client-side upgrade over a
  derive-marked fallback in Nunjucks, whose macros cannot reach ICU).
  The English table becomes a fallback. And an option's `lang` is now
  set **only** when its label is the derived endonym: previously every
  option carried `lang` while showing an English label, sending
  screen-reader speech engines to the wrong voice — the English word
  "Arabic" read out by an Arabic synthesizer.

### Added

- **`PageUp` / `PageDown`** move the listbox cursor by ten, clamped —
  an APG-optional key that earns its place in the 45-theme list.
- **`share-picker`'s list carries the picker's accessible name.**

### Fixed

- Opening an empty listbox no longer points `aria-activedescendant` at
  a nonexistent id (and the HTML and Blazor ports, whose `openList`
  refused to open on an empty list, now match canonical behaviour).
- Long-stale docs: the canonical and Blazor text-size packages still
  described the pre-0.2.0 native-`<select>` era; the canonical picker
  docs' Tab rows and the locale docs' "always-on `lang` is a known
  limitation" caveat described behaviour the fixes removed.

### Notes

- 1835 tests pass across the seven catalogs: svelte 208, react 264,
  vue 261, html 291, nunjucks 318, angular 290, blazor 203.
- Port-spec clause numbering follows each port's own §7 sequence where
  the canonical numbers were already taken; every hardening test cites
  its canonical clause.

## date-time-picker accessibility hardening, all seven catalogs — 2026-07-29

Seven changes to the `date-time-picker` helper, each fixing something a
screen-reader or keyboard user would actually hit, landed first in the
canonical Svelte package and then ported to the six sibling catalogs the
same day. Each package's own CHANGELOG carries the full record under
"Unreleased"; the canonical contract is spec §7.49–§7.55.

### Changed

- **Vetoed days render `aria-disabled="true"` + `data-disabled`, never
  the `disabled` attribute.** A `disabled` button refuses focus, so
  arrowing the roving cursor across a blocked week went _silent_ for a
  screen reader while the visible focus stayed behind — and the "exactly
  one tabbable day" invariant broke whenever the cursor sat on a vetoed
  day. Days now stay focusable and announce as unavailable; activation is
  still refused in the handler. The 45 `themes/*.css` day-state rules
  moved from `:disabled` to `[data-disabled]` to match — consumer CSS
  needs the same migration.
- **Closing the dialog returns focus to the element that opened it** —
  the text field after `Alt`+`ArrowDown`, the trigger button after a
  click — per the APG dialog rule. Previously always the button.
- **Header month/year paging no longer steals focus into the grid.**
  Focus follows the carried cursor only when it was already inside the
  grid (where the focused cell is about to be unrendered); a user on
  "next month" stays on "next month" and can page repeatedly.
- **Clicking anything outside the dialog closes it — including the
  component's own text field.** The dialog claims `aria-modal="true"`;
  staying open while the user edits behind it told assistive technology
  one thing and did another. (In the HTML port this was a genuine hole:
  its old handler exempted the whole custom element.)

### Added

- **`labels.invalid`** (optional): a `role="status"` live region —
  present-but-empty while valid, so it actually announces — that fills
  when typed text is refused, wired via `aria-errormessage` and appended
  to `aria-describedby`. Previously `aria-invalid` flipped with no
  announcement at all.
- **`labels.instructions`** (optional): keyboard help rendered inside the
  dialog and referenced by its `aria-describedby`, spoken once on open —
  the affordance the APG date-picker example ships.
- **`Escape` in the text field discards a pending typed edit**, restoring
  the committed display and clearing the invalid state, mirroring the
  dialog's Escape contract.

### Fixed

- **Blazor: grid-paging focus silently targeted nothing** outside the
  opening month — the day-button `ElementReference` map was keyed by ISO
  date, but Blazor re-runs `@ref` captures only on element creation and
  the un-keyed grid reuses its 42 buttons. Now keyed by grid position.

### Notes

- 1717 tests pass across the seven catalogs: svelte 192, react 247,
  vue 248, html 274, nunjucks 297, angular 272, blazor 187 (+50 over
  2026-07-28, one test per new spec clause per catalog, plus one
  Nunjucks-only test for its init-time label path).
- Two documented Blazor divergences (spec §9 there): the opener is
  tracked by code path because Blazor cannot read
  `document.activeElement` without interop, and field Escape cannot
  conditionally stop propagation (`@onkeydown:stopPropagation` is
  static). One Angular divergence: focus into freshly-paged cells needs
  a synchronous `detectChanges()` first, because Angular renders after
  the microtask queue drains — Svelte's synchronous flush is what let
  the canonical `queueMicrotask` idiom work.

## date-time-picker, and `*-chooser` renamed back to `*-picker` — 2026-07-28

### Added

- **`date-time-picker`, the fifth helper**, in all seven catalogs (35
  helper packages now, up from 28). A headless date / time / datetime
  control: a typeable text field plus an icon button (📅 U+1F4C5 + U+FE0E)
  opening a WAI-ARIA APG **Date Picker Dialog**. Value contract is ISO —
  `YYYY-MM-DD`, `HH:MM`, `YYYY-MM-DDTHH:MM` — the same shape
  `<input type="date">` posts. Constraints via `min` / `max` / an arbitrary
  `isDateDisabled` predicate; consumer-labelled `shortcuts`; optional
  ISO-8601 week numbers; `minuteStep`; typed input that reads ISO,
  locale-ordered numerics and written month names.

  It exists because **Digital Health and Care Wales now publishes a design
  system** (the NHSW component library) containing a date picker, and Lily
  had no equivalent. Everything DHCW's does is implemented; twelve of its
  defects are not. The four that matter most:

  - **No hardcoded English.** DHCW bakes in `MONTHS`, `SHORT_MONTHS`,
    `"Today"`, `"Cancel"`, `"OK"`, `"Previous year"`. Here month and
    weekday names come from `Intl` and every other string is a prop. For a
    _Welsh_ design system that is the difference between a bilingual
    service and an English one with a Welsh veneer.
  - **Monday is not assumed.** First day of week comes from
    `Intl.Locale.getWeekInfo`, overridable by prop.
  - **The focus trap exists.** DHCW declares `aria-modal="true"` and traps
    nothing — worse than not declaring it, because the user is told the
    rest of the page is inert while Tab walks into it.
  - **Civil dates, not local-midnight `Date`.** `new Date(y, m, d)` is an
    _instant_ at local midnight and resolves to the previous day in zones
    whose DST transition falls at midnight. All arithmetic goes through
    UTC epoch days.

  Two documented divergences from the sibling helpers, both deliberate: it
  is a **form control**, so it has a text field alongside its trigger and
  the "one shape: icon button opening a popup" rule applies only to that
  trigger; and its ten user-facing strings arrive as **one `labels`
  object** rather than ten flat `*Label` props. Six of those keys are
  required with no English default.

- **The 45 `themes/*.css` style it**: root positioning, the trigger joining
  the shared icon-button rule, dialog, header, calendar grid, day states
  (`data-today` / `data-outside` / `data-selected` / `:disabled`), time
  selects, shortcuts and footer — all from theme tokens.

### Changed

- **Every helper renamed `*-chooser` → `*-picker`**, reversing the
  2026-07-21 rename. Full depth: directories, npm / NuGet package ids,
  source filenames, exported symbols (`ThemeChooser` → `ThemePicker`,
  `nextShareChooserId` → `nextSharePickerId`), CSS class hooks,
  `data-lily-theme-picker`, `--lily-picker-icon-scale` across the 45
  themes, and the glyph-escaping check in `bin/test`.

  All packages stay at **0.1.0**: nothing had been published under either
  name, so the reset costs nothing, and numbering a first release higher
  would imply releases that never existed.

- `--lily-picker-icon-scale` for the calendar glyph is **0.845 — the same
  factor as the globe**, and that is an identity rather than a
  coincidence: a colour-emoji font paints every one of its glyphs into one
  identical em square. Measured on the reference stack, globe, calendar,
  rocket and heart all give an ink box of 1.015 × 1.015 with an advance of
  1.000. Any future emoji helper icon takes the same factor without
  re-measuring. (The same measurement confirms U+FE0E is ignored on that
  platform — the bare and VS-15 forms are metrically identical. It stays
  in the source as a hint to the platforms that do honour it.)

### Fixed

- **`bin/test`'s glyph check did not know about the new constant.** It
  greps a hardcoded list of glyph-constant names, so `CALENDAR` and 📅
  would have escaped enforcement silently. Both added.

### Notes

- 1667 tests pass across the seven catalogs: svelte 185, react 240,
  vue 241, html 267, nunjucks 289, angular 265, blazor 180.
- **A rename hazard worth recording**: `perl -pi` over a file list
  _follows symlinks_ and replaces them with regular files. The sweep
  silently destroyed 70 `README.md` → `index.md` symlinks; only
  `bin/test`'s symlink check caught it. This is the fourth instance of
  this repo's recurring failure shape — an operation that reports success
  while quietly doing the wrong thing.
- Stale `dist-nuget/*Chooser*.nupkg` artefacts were deleted. Left in
  place, `bin/publish-helpers` would have pushed them to nuget.org under
  package names that no longer exist, claiming those names irreversibly —
  the exact hazard that script's own comments warn about.

## Picker glyphs escaped in source — 2026-07-21

### Changed

- The four picker glyphs no longer appear as bare characters in the
  source that renders them. **Code contexts use an escape** —
  `"\u25D1"`, `"\u{1F310}\uFE0E"`, `"\u27A4"` — and **markup contexts
  use an HTML entity**: `&#9681;`, `&#127760;&#65038;`, `&#10148;`.
  A bare glyph is near-invisible in an editor, and U+FE0E has no visual
  form at all; one was nearly lost to a careless edit earlier in this
  work.
- ASCII `"A"` (U+0041) is deliberately left literal — it cannot be
  mangled, and escaping it would only make it harder to read.
- Two constants were already carrying a **bare U+FE0E** appended to an
  escaped globe (`"\U0001F310︎"` in Blazor, `"\u{1F310}︎"` in
  Nunjucks) — exactly the invisible-character hazard this closes.

### Added

- `bin/test` now enforces it, checking the glyph constants and the icon
  markup in every picker package. Verified by planting a regression of
  each kind and confirming both fail.
- Prose is deliberately **not** checked: a changelog explaining that the
  glyph moved from one character to another has to show them, and tests
  asserting rendered output legitimately contain the character.

### Note

- The first version of this check silently passed everything. `bin/test`
  runs under `set -euf`, and `-f` disables globbing, so its file globs
  never expanded — which is why every other check in that script uses
  `find`. Worth knowing before adding another one.

## share-picker glyph — 2026-07-21

### Changed

- The `share-picker` button glyph moves from **↪ U+21AA RIGHTWARDS
  ARROW WITH HOOK** to **➤ U+27A4 BLACK RIGHTWARDS ARROWHEAD**, and the
  exported constant renames with it: `RIGHTWARDS_ARROW_WITH_HOOK` →
  `BLACK_RIGHTWARDS_ARROWHEAD` (`RightwardsArrowWithHook` →
  `BlackRightwardsArrowhead` in Blazor). ➤ reads as _send_ rather than
  _go back_, and is likewise an in-font monochrome character rather than
  a pictograph.
- Optical scale retuned: ➤ inks 0.613 of its em box against ◑'s 0.777,
  so `--lily-picker-icon-scale` for the share icon goes 1.331 → 1.268
  across the 45 `themes/*.css`. Verified in a browser against the real
  components: all four glyphs now render within 0.52px of each other in
  identical 40×40 buttons.

### Notes

- Two assertions could not be caught by a text substitution and had to
  be found by running the suites: the HTML and Nunjucks catalogs assert
  the codepoint numerically (`0x21aa`), and the Nunjucks macro emits the
  glyph as an HTML entity (`&#8618;`). Both are now `0x27a4` /
  `&#10148;`. Worth remembering if the glyph ever changes again — a
  grep for the character alone will miss them.

## Helpers renamed to `*-picker` — 2026-07-21

### Changed (BREAKING — all helper packages)

- Every helper in all seven catalogs is renamed:

  | Was                                        | Now                                        |
  | ------------------------------------------ | ------------------------------------------ |
  | `lily-design-system-{fw}-theme-select`     | `lily-design-system-{fw}-theme-picker`     |
  | `lily-design-system-{fw}-locale-select`    | `lily-design-system-{fw}-locale-picker`    |
  | `lily-design-system-{fw}-text-size-select` | `lily-design-system-{fw}-text-size-picker` |
  | `lily-design-system-{fw}-share-button`     | `lily-design-system-{fw}-share-picker`     |

- Full depth: directories, npm / NuGet package ids, exported symbols
  (`ThemeSelect` → `ThemePicker`, `nextShareButtonId` →
  `nextSharePickerId`, …), CSS class hooks and every derivative,
  `data-lily-*-select` → `data-lily-*-picker`, Angular selectors, HTML
  custom-element tags, and the `--lily-select-icon-scale` custom
  property → `--lily-picker-icon-scale`.
- `themeName` / `localeName` / `sizeName` and the DOM events
  (`themechange`, `share`, `copy`, …) are unchanged — none said "select".
- **`share-picker` loses its naming exception.** Its trigger hook was
  `share-button-trigger` because `.share-button-button` read badly; the
  new name removes the problem, so it is plain `.share-picker-button`.

### NOT renamed

- The **catalog components** `theme-select` and `theme-select-option` —
  two of the 490 in `components.tsv` — keep their names, along with
  their `components/` docs, headless implementations, example demos and
  github.io routes. They are a different thing from the helpers and are
  cross-checked by `bin/test`.

### Changed (themes)

- The 45 `themes/*.css` rename the helper hooks and **delete the
  `:has(> .{helper}-button)` guard**. That guard existed only because the
  helper and the catalog `theme-select` component shared the
  `.theme-select` hook and had to be told apart; distinct names remove
  the collision outright. The catalog component keeps its
  `select.theme-select` form-field rule.

### Changed (versions)

- Every helper package resets to **0.1.0**. A renamed package has no
  history under its new name, so numbering a first release 0.4.0 would
  imply releases that never existed. Nothing had been published, so the
  reset costs nothing. Each CHANGELOG preserves its pre-rename history
  below a provenance heading.

### Fixed

- **`el?.scrollIntoView(...)` guarded the element but not the method.**
  jsdom implements no `scrollIntoView`, so the call threw inside the
  keydown handler of the canonical theme-picker and locale-picker —
  _after_ `activeIndex` was assigned, so 45 unhandled exceptions went by
  with the suite still green and that code path never running. Now
  `el?.scrollIntoView?.(...)`. Same shape as the earlier `CSS.escape`
  bug; the other six catalogs had each independently added the guard.
- Several catalog build scripts hardcoded package names and would have
  silently built nothing after the rename. The nunjucks, html, vue and
  angular scripts now discover packages and **fail loudly** when they
  find none, closing the "published a package with no code in it"
  failure mode for good.

### Verification

- 1231 tests pass with **unchanged counts** in every catalog (127
  svelte, 182 react, 181 vue, 205 angular, 193 html, 221 nunjucks, 122
  blazor). A rename must not move a test count; where one moved it was a
  test asserting the retired `share-button-trigger` exception, rewritten
  rather than deleted.

## Helpers — text-size-select 0.2.0, share-button 0.1.0 — 2026-07-21

### Changed (BREAKING — text-size-select)

- **`text-size-select` is no longer a native `<select>`.** It is now an
  icon button opening a WAI-ARIA APG listbox, matching `theme-select`
  and `locale-select` — it was the last native `<select>` among the
  helpers, so all three now share one shape. Button glyph is `"A"`
  (U+0041): the obvious candidate U+1F5DB has no real glyph in common
  font stacks and falls back to a crude bitmap shape, and it means
  _decrease_ rather than _size_.
- `sizeName` exported to mirror `themeName` / `localeName`. No
  first-visit detection prop — unlike `prefers-color-scheme` and
  `navigator.languages`, the platform exposes no preferred text size.
- Released at **0.2.0** in all seven catalogs.

### Added — `share-button` 0.1.0

- A new helper, and the first that owns an **action** rather than a user
  preference: it applies nothing to the document and persists nothing.
  `AGENTS/helpers.md`'s definition of a helper is widened accordingly.
- A single-glyph button (➤, U+27A4) opens the **native share sheet**
  where the browser provides one, and otherwise a **disclosure list** of
  consumer-supplied destinations plus **copy the page URL**.
- **No social-network endpoints ship with it.** Which networks belong in
  a product is an editorial and privacy decision, share URLs change, and
  networks die. Consumers pass `targets`, each with its own
  `href(url, title, text)`.
- **Destinations are real `<a>` elements, not `role="menuitem"`.** A
  menuitem role strips middle-click, open-in-new-tab and
  copy-link-address — affordances users reach for on exactly this kind
  of list — and the APG suggests a disclosure when items are links. Copy
  is a real `<button>`.
- The copy item renders only when `copyLabel` is supplied; a default
  would be a hardcoded English string. `copiedLabel` /
  `copyFailedLabel` are announced in a polite live region, since copying
  is otherwise silent.
- A dismissed (rejected) native sheet ends the interaction rather than
  falling through to the list, which would resurrect UI the user just
  dismissed.

### Fixed

- **`CSS.escape` threw under jsdom in all three `*-select` helpers.**
  jsdom has no `CSS` object at all, so the call raised inside the keydown
  handler — _after_ `activeIndex` had been assigned, so every suite
  stayed green while that code path never ran. Replaced with
  `document.getElementById`, which needs no escaping for these generated
  ids.
- **`bin/publish-helpers` globbed `lily-design-system-*-select`**, so a
  `share-button` package would have been silently skipped at release.
  The globs are now broad and lean on the existing package.json / dist /
  `*.csproj` guards.
- `text-size-select` had no `CHANGELOG.md` in the svelte, angular, or
  html catalogs; added, so the release record is complete across all
  seven.

### Changed (themes)

- The 45 `themes/*.css` style the `share-button` hooks and carry each
  glyph's optical correction. The four glyphs ink materially different
  fractions of their em box — ◑ 0.842, 🌐 0.996, `"A"` 0.673, ➤ 0.613 —
  so each has its own `--lily-select-icon-scale` (1, 0.845, 1.25,
  1.331). Measured against each icon's _computed_ `font-family` and
  verified in a browser: 0.02px spread across all four.

## Helpers 0.4.0 — 2026-07-20

### Changed (BREAKING — helpers)

- **`theme-select` and `locale-select` are no longer native `<select>`
  elements.** Each is now a single-glyph **icon button that opens a
  listbox** — ◑ (U+25D1) for theme-select, 🌐 (U+1F310 + U+FE0E) for
  locale-select. A single character is the smallest footprint a header
  control can have; it also removes the reason the short-lived 0.3.0
  placeholder-pinning existed, so the `placeholder` prop is **removed**
  from both.
- New DOM: `<div class="{helper}">` wrapping a hidden input (form
  participation, carries `name`), a `<button class="{helper}-button">`
  whose only content is an `aria-hidden` glyph span, and a
  `<ul class="{helper}-list" role="listbox" hidden>` of
  `<li class="{helper}-option" role="option" aria-selected>`. The
  consumer's `children` slot now overrides the **glyph**, not the
  options.
- Keyboard follows the WAI-ARIA APG **listbox** pattern, hand-built
  because the native semantics are gone: ArrowDown / ArrowUp / Enter /
  Space open (ArrowUp starts on the last option), focus moves to the
  list, the cursor is `aria-activedescendant` (mirrored to `data-active`
  for CSS), arrows clamp rather than wrap, Home / End jump, printable
  characters typeahead over labels, Enter / Space select and return
  focus to the button, Escape closes without changing the value, Tab
  closes and moves on.
- `text-size-select` is untouched and remains a native `<select>` at
  0.1.0.
- **`AGENTS/helpers.md` amended.** Its "Native `<select>` only" rule —
  written when the June 2026 migration removed the radio-group picker —
  now describes two deliberate shapes, and records the full keyboard
  contract. The radio-group markup remains forbidden.

### Changed (harmonisation)

- The two helpers are now symmetric, which they had quietly stopped
  being:
  - **Glyph presentation.** The globe gains U+FE0E VARIATION
    SELECTOR-15 so it renders monochrome rather than as a colour emoji,
    matching ◑. Verified in Chromium.
  - **Exported label resolver.** theme-select exports `themeName` to
    mirror locale-select's `localeName`; the internal `labelFor`
    delegates to it, removing the hand-duplicated title-casing rule that
    had spread into examples across every catalog. (Nunjucks cannot
    delegate — its macro title-cases in template syntax — so agreement
    is enforced by a test instead.)
  - **First-visit detection.** theme-select gains `detectFromSystem`
    and the exported `matchSystemTheme`, mirroring
    `detectFromNavigator` / `matchNavigatorLanguage`, at the same
    position in the resolution order:
    `value > storage > detection > defaultValue > fallback > first`.
  - **File shape.** locale-select gains the shared docs it lacked
    (props/attributes reference, styling, custom-rendering, recipes,
    troubleshooting), and its examples are renamed off the stale
    radio-group names (`01-radios`, `02-select`, `03-buttons` — none of
    which had rendered radios, a select, or buttons since June).

### Fixed

- **nunjucks theme-select resolution order.** It resolved
  `storage > value` while every other package resolved `value > storage`;
  Svelte is canonical, so it is flipped. A consumer passing a
  server-resolved `opts.value` from a cookie — precisely what the
  nunjucks catalog exists for — previously had it silently overridden by
  stale `localStorage`. BREAKING for consumers setting both `value` and
  `storageKey`.
- **The `lily-themes` example listed 41 theme slugs and was missing four
  themes** (`adobe-spectrum`, `mozilla-protocol`,
  `united-kingdom-government-digital-service`,
  `united-states-web-design-system`) in every catalog. The prose also
  called them "Lily / DaisyUI themes", wrong on both count and
  attribution — only 35 of the 45 are DaisyUI-derived.

### Changed (themes)

- The 45 `themes/*.css` stylesheets now style the button and popup
  (`{helper}-button`, `{helper}-icon`, `{helper}-list`, plus
  `[data-active]` for the keyboard cursor and `[aria-selected]` for the
  applied value, which are deliberately distinct). Scoped by
  `:has(> .{helper}-button)`, and the native-select rules narrowed to
  `select.theme-select`, so the catalog `theme-select` component — a
  real `<select>` sharing the class hook — keeps its form-field styling.

### Accessibility

- The 0.3.0 placeholder tradeoff is gone; three new ones are documented
  honestly in every package's `docs/accessibility.md` rather than
  glossed: an icon-only control's accessible name rests **entirely** on
  `aria-label`; a hand-rolled listbox has weaker assistive-tech support
  than a native `<select>`, and a native select remains the better
  choice for some audiences; and the glyph is a font-dependent character
  that may substitute or fail to render. The nunjucks packages
  additionally state that **without JavaScript the control cannot be
  operated at all**, which the native `<select>` could.

## Helpers 0.3.0 — 2026-07-20

### Changed (BREAKING — helpers)

- **`theme-select` and `locale-select` are now placeholder-pinned in all
  seven `*-helpers` catalogs.** The closed `<select>` always displays a
  short placeholder word ("Theme", "Locale") instead of the name of the
  active theme or locale, so the control is only ever as wide as that
  word rather than as wide as the longest option. Each renders a leading
  `<option class="{helper}-option {helper}-placeholder" value="">`
  carrying a new optional `placeholder` prop (defaults to the existing
  `label`, so nothing is hardcoded), and pins the element's own selection
  to it — snapping back after every change.
- DOM contract changes accordingly: option count is `choices.length + 1`,
  the first option's value is `""`, and `selectEl.value` no longer tracks
  the selection. The bindable `value` prop remains the single source of
  truth, and every downstream behaviour — managed `<link>` swapping,
  `data-theme`, `lang` / `dir`, persistence, navigator detection,
  `onChange`, initial-value resolution, SSR safety — is unchanged.
- Accessibility tradeoff, documented in each package's
  `docs/accessibility.md`: the active theme/locale is no longer announced
  as the combobox value. Consumers who need it surface it separately via
  visible text or a polite live region driven from `value` / `onChange`.
- `text-size-select` is untouched and keeps ordinary bound-select
  behaviour.

### Changed (themes)

- The 45 `themes/*.css` stylesheets size the two placeholder-pinned
  helpers to the placeholder word — `field-sizing: content` for Chromium
  with a `max-width: 12ch` fallback elsewhere. The rule is scoped with
  `:has(> .{helper}-select-placeholder)` so it targets the helper
  packages only; the catalog `theme-select` component shares the class
  hook but displays its real value and keeps its full-width form-field
  sizing.
- `.locale-select-option` now inherits the select's surface and text
  colours, matching `.theme-select-option`.

The helper packages still ship zero CSS.

### Added (helpers)

- The compensating status region is the default pattern in every helper's
  examples and quick-start: a visible `aria-live="polite"` element
  reporting the active theme/locale, with a `{helper}-status` class hook.
  Placeholder-pinning means the control no longer announces its value to
  a screen reader, and against the WCAG 2.2 AAA target a documented
  suggestion was not enough — the pattern adopters copy now has the
  compensation in it. Each `docs/accessibility.md` keeps an explicit
  "what this does and does not fix" note.

### Fixed (helpers)

- nunjucks: pre-hydration flash when `opts.value` was set. The initial
  value now travels as a `data-lily-*-select-value` attribute instead of
  a server-rendered `selected` on the real option, so the placeholder is
  the only selected option in the server HTML and nothing flashes before
  hydration. Resolution order unchanged.

### Released

- theme-select and locale-select at **0.3.0** in all seven catalogs
  (12 npm `package.json`, 2 NuGet `.csproj`); text-size-select stays at
  0.1.0. Publish with `bin/publish-helpers`.

## 0.6.0 — 2026-07-03

### Added

- **`bin/generate-registries`** — regenerates every example-app catalog
  registry (three `components.ts` files, `ComponentData.cs`, the two
  embedded HTML arrays, the github.io registry, the four
  `component-demos.ts` copies, and the root `index.md` listing) from
  `components.tsv` plus the canonical SvelteKit demo map, so hand-copied
  registries can no longer drift.
- **`bin/check-links`** — verifies every relative markdown link in
  tracked `*.md` files resolves (rsync-synced AGENTS copies excluded);
  exits non-zero on breakage.
- **CI** (`.github/workflows/ci.yml`) — runs `bin/test`,
  `bin/check-links`, a tracked-`node_modules`/`dist` guard, a
  registries-are-freshly-generated check, and the six JS-framework
  helpers test suites.
- **Upstream issue draft** for the Analog SSG route-injection bug
  (`lily-design-system-angular-examples/docs/analog-ssg-issue.md`), with
  the full engineering log relocated from the spec to
  `docs/analog-ssg-notes.md`.

### Changed

- **`bin/test` now fails.** Errors previously printed to stderr while
  the script exited 0; failures now set a flag and the script exits
  non-zero. New consistency checks: duplicate slugs / PascalCase names
  in `components.tsv`, `components/` directory ↔ catalog parity, exactly
  one CSS hook per slug in `css-style-sheet-template.css`, and
  entry-count parity for all twelve example-app registries.
- **Helpers released as 0.2.0** (`theme-select`, `locale-select` — the
  breaking radio-group → native-`<select>` migration, with CHANGELOG
  entries per package and per catalog); `text-size-select` stays 0.1.0
  (born select-based). 14 manifests bumped.
- **`spec/index.md` slimmed from 76 KB to under 40 KB** — the category
  table, naming tables, Reuters detail, demo-strategy table, and
  completed-work history now defer to topic docs and `CHANGELOG.md`;
  §11.4–§11.7 test counts are labelled as dated verification snapshots.

### Fixed

- The new `bin/test` checks immediately caught and led to fixing: a
  duplicate `.date-time-local-input` hook in the CSS template, and
  duplicate single-line `input` / `menu-item` entries in the three
  JS-framework registries.
- `bin/check-links` caught and led to fixing 89 genuinely broken
  markdown links: 75 wrong-depth `components/{slug}` links in Svelte
  component copies, wrong-depth `themes/` and `AGENTS/` links in helper
  docs, a `locales.tsv` link from the relocated locale-select spec, and
  a malformed Mozilla link in `comparisons/index.md`.
- `.claude/settings.local.json` untracked and ignored.
- Verified this release: `bin/test` and `bin/check-links` green; 372 JS
  helper tests, 1,497 Blazor headless bUnit tests, and 51 Blazor helpers
  tests pass.

## 0.5.0 — 2026-07-03

### Added

- **Helpers layer.** Seven `*-helpers` subprojects (Svelte canonical +
  React, Vue, Angular, HTML, Nunjucks, Blazor ports). Each catalog ships
  three native-`<select>` helpers — `theme-select`, `locale-select`,
  `text-size-select` — at v0.1.0 with npm/NuGet manifests, per-catalog
  `build.js` dist pipelines, and per-catalog CHANGELOGs. The helpers were
  first written as radio-group "pickers" (2026-06-05) and converted to
  native `<select>` controls (2026-06-17).
- **Reference themes.** A root `themes/` directory with 45 standalone
  theme stylesheets targeting the Lily™ class hooks: NHS England, NHS
  Scotland, and NHS Wales (patient + practitioner variants), GOV.UK GDS,
  USWDS, Adobe Spectrum, Mozilla Protocol, and general-purpose themes.
- **`bin/publish-helpers`** release script for the 21 helper packages.
- **Root `CHANGELOG.md`** (this file).
- **`AGENTS/helpers.md`** modular reference doc, loaded by `AGENTS.md`
  and synced to the implementation subprojects.

### Changed

- **Spec-driven development moves from `spec.md` files to `spec/`
  directories.** Every unit's specification now lives in a `spec/`
  directory entered via `spec/index.md`: the repo root (the former
  monolithic `spec.md` merged with the topic hub into `spec/index.md`,
  alongside the existing `spec/{topic}/index.md` deep-dives), all 21
  implementation subprojects, all 490 component directories, all 490
  `lilydesignsystem.github.io` route directories, and the 21 helper
  packages (two of which pioneered the layout). 1,022 files moved,
  relative links depth-adjusted, and every `spec.md` reference across
  the repo updated. `bin/test` now verifies `spec/index.md`, and the
  scaffolders create `spec/` directories.
- **Catalog: 492 → 490 components.** The June migration of `theme-picker`
  → `theme-select` had collided with the pre-existing `theme-select`
  (duplicate slug in `components.tsv`, duplicate CSS hooks, duplicated
  registry/demo entries, orphaned `ThemePicker*` implementation files
  whose contents defined a second `ThemeSelect`). Resolved by merging
  onto the native-`<select>` `theme-select` and dropping the radio-group
  picker and its `theme-select-button` companion. Stale files, barrel
  exports, demo-registry entries, e2e specs, and stylesheet rules removed
  across all 14 implementation subprojects and
  `lilydesignsystem.github.io`.
- **Scaffolders match the verification gate.** `bin/create-component-directory`
  and `bin/create-implementation-directory` scaffolded the retired
  `plan.md` / `tasks.md` pair, which `bin/test` rejects; they now scaffold
  the spec layout `bin/test` verifies (`spec/index.md`, per the refactor
  above).
- **`bin/sync` skips helpers catalogs**, which keep their own `AGENTS/`
  conventions rather than the canonical root set.
- Docs harmonised: helpers + themes in the spec architecture (§3),
  `bin/publish-helpers` in tooling (§9), `spec/helpers/` rewritten for the
  `<select>` contracts and the third helper, `spec/theme/` +
  `AGENTS/theme.md` document `themes/`, counts updated everywhere.

### Fixed

- **Example-app catalog registries backfilled to the full 490.** The
  SvelteKit, Next.js, Nuxt, and HTML+CSS+JS apps' components-index
  registries were missing the 80 national personal identifier entries
  (they listed 410); the `lilydesignsystem.github.io` registry was
  missing the five 0.4.0 additions (485). All now match `components.tsv`
  exactly.
- `@lilydesignsystem/nunjucks-headless` no longer tracks its
  `node_modules/` in git (2,553 files untracked); root `.gitignore` gains
  `dist/` and `node_modules/`.
- Six example apps' `nhs.css` dropped a conflicting leftover
  `.theme-select { display: flex }` rule (renamed from the old
  `.theme-picker`); all 45 `themes/*.css` dropped stale `.theme-select` /
  `.theme-select-button` selectors from the picker selector lists;
  the Nunjucks Eleventy app dropped a broken
  `theme-select-button.css` import.
- **Helper docs de-"picker"ed.** ~290 files across the 7 helpers
  catalogs swept from the pre-migration "picker" / radio-group prose to
  the shipped native-`<select>` terminology. The svelte-helpers catalog
  `AGENTS/accessibility.md` and `AGENTS/testing.md` were rewritten from
  the obsolete fieldset+radiogroup contract to the `<select>` contract.
  Intentional usages kept: "OS-native picker" (the mobile select UI),
  consumer-subclass examples (`SwatchPicker extends ThemeSelect`), and
  backlog items proposing future radio-group sibling variants. Stale
  `multiple-pickers` example links fixed (the Svelte example file is
  renamed `multiple-selects.svelte` to match the other six catalogs);
  angular-helpers CHANGELOG package names corrected to the `-select`
  names. All 372 helper tests across the six JS-framework catalogs pass.

## 0.4.0 — 2026-05-30

- Catalog grows from 487 to 492 components: adds `question`, `answer`,
  `addressograph-box`, `barcode-image`, `draft`; rewrites `comment` as a
  generic discourse element; renames `qr-code` → `qr-code-image`.
  All changes propagated across the 14 implementation subprojects and
  `lilydesignsystem.github.io`.
- `AGENTS/components.md` trimmed from 55 KB to 7 KB by pointing at the
  canonical `components.tsv` instead of duplicating the catalog.

## 0.3.0 — 2026-05-30

- Seventh framework pair lands: Angular 20 headless library (verified
  974/974 vitest, ng-packagr APF build, Storybook 492/492) and Angular +
  Analog.js example app (SSG initially blocked upstream; build fixed
  2026-06-15 via Analog 1.22.5 + Vite 6).
- Canonical national-identifier reference files committed at root and
  propagated to all subprojects.

## 0.2.0 — 2026-05-24

- 80 national personal identifier components added across 30+ countries
  (catalog 407 → 492 over Phases 1–2).
- axe-core baseline reaches full pass on every example app; responsive
  viewport sweep ported to all 6 example apps.
- `spec/index.md` replaces the older split `plan.md` / `tasks.md`.

---

Lily™ and Lily Design System™ are trademarks.
