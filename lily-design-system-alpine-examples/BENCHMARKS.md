<!-- Synced from the canonical repository by bin/sync-special-files.
     Do not edit here; edit the root copy and re-run the script.
     Canonical: https://github.com/LilyDesignSystem/lily-design-system/blob/main/BENCHMARKS.md -->

# Benchmarks

Lily Design System™ has reproducible benchmarks of its pure logic and of Svelte rendering, each compared with a
recorded baseline. They are regression measurements for the machine that recorded them, not promises about a
consumer's performance.

## Why render benchmarks need a control

A headless component renders semantic HTML with ARIA attributes and attaches keyboard handlers. Lily has no virtual DOM
diffing of its own, no layout engine, no animation loop, no data layer and no CSS, so what a Lily component costs at
runtime is almost entirely what the host framework costs to render an element. Timed alone, that is a benchmark of
Svelte, React or Vue rather than of Lily.

So every render case is timed twice in the same Svelte process and jsdom environment: once as the Lily component and
once as equivalent hand-written markup. The ratio between the two is Lily's overhead.

## What is measured

### Render and unmount cost

`bin/render-benchmark` measures a button, labelled text input, 100-option listbox
and 100-row data table. Each Lily component is paired with equivalent hand-written
Svelte markup. Tinybench records a distribution and the runner reports mean,
nearest-rank p95 and maximum latency, the Lily/native mean ratio and a comparison with
`lily-design-system-svelte-headless/render-benchmark-baseline.json`.

The 2026-11-19 baseline on an Apple M4 Max with Node 26.13.1 records means of
0.05 ms for the Lily button and input, 1.04 ms for the listbox and 1.33 ms for the
table: 1.29, 1.30, 1.28 and 1.04 times the hand-written markup.

`bin/benchmark` also measures helper-scale pure logic and the Svelte data grid: search, filter and export over 10,000
rows, the critical path of 1,000 tasks, type-ahead over 5,000 options, and data-grid mounting/sorting/replacement at
1,000 full rows or 10,000 virtualized rows. Baselines live in `shared/benchmark-baseline.json` and beside the Svelte
data-grid render benchmark. On the 2026-12-26 Apple M4 Max baseline, virtualizing 10,000 rows took about 19 ms while
drawing 1,000 rows in full took about 1,000 ms. These machine-local comparisons do not run in CI.

Each case runs three times. The slowest and fastest run are shown beside the mean, and a case whose runs differ by more than
twice is marked `UNEVEN`: do not quote its mean. The grid checks row counts, the order after each sort and the values after replacement.
A virtual scroll must advance the visible rows. A missing case blocks a baseline update (`bin/benchmark-controls.mjs`).

### Scrolling the data grid

`bin/benchmark --suite scroll` scrolls the Svelte data grid in Chromium, 40 pixels per animation frame for 150 frames on each of three fresh page loads,
and times the frames: drawn in full from 1,000 to 32,000 rows, and virtualized (`virtualize`) at 10,000 and 100,000
rows, each at full speed and with the CPU slowed four times (Chromium's throttling, nearer a mid-range phone). A frame
longer than 25 ms counts as dropped. The baseline, `lily-design-system-svelte-data-grid/scroll-benchmark-baseline.json`,
holds the mean frame interval.

On the 2026-12-13 baseline (Apple M4 Max, headless Chromium, four runs) no frame was dropped at full speed up to 32,000
rows, bar one run's 0.7% at 24,000. With the CPU slowed four times, scrolling starts to drop frames at about **16,000 to
24,000 rows drawn in full**: under 1% at 16,000 in one run of four, 2 to 4% at 24,000 and about 7% at 32,000. Virtualized,
no frame was dropped at 100,000 rows. So virtualize a grid past about 10,000 rows. This measures a programmatic scroll of
a plain grid; cells with rich content, a slower device or another browser will drop frames sooner.

### What a component costs a page

[import-sizes.tsv](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/import-sizes.tsv) has what importing one Svelte component alone adds to an
application, minified and gzipped, without the Svelte runtime. The grid-like helpers are in it too. On 2026-12-26 the data grid
cost 31.4 kB gzipped, the Gantt chart 36.3, the kanban board 28.7, the calendar 23.5 and the filter 8.6.

The data grid is not split into parts (decided 2026-12-26, tasks.md P100-T8). Its template uses every module, so splitting the files
would save nothing. Only the export code, about 5 kB, could load later, and a copy to the clipboard that has to wait for a download can
lose the click that permits it.

### Package size

For current packed and unpacked byte counts across all published npm packages, see the
checked-in table in [package-sizes.tsv](https://github.com/LilyDesignSystem/lily-design-system/blob/main/package-sizes.tsv) (enforced by
`bin/check-package-sizes`). The historical snapshot below was measured from the
npm registry on 2026-08-26 (`0.3.0`, 571-component catalog, before the
`-headless-identifiers` split). `unpackedSize` is the installed
footprint before any bundling; `sideEffects: false` means a bundler drops what you
do not import, so the number that matters to your users is your bundle, not this
table.

| Package                                     | Version | Unpacked | Files |
| ------------------------------------------- | ------- | -------- | ----- |
| `@lilydesignsystem/svelte-headless`         | 0.3.0   | 1364 KB  | 987   |
| `@lilydesignsystem/vue-headless`            | 0.3.0   | 660 KB   | 496   |
| `@lilydesignsystem/react-headless`          | 0.3.0   | 572 KB   | 5     |
| `@lilydesignsystem/react-theme-picker`      | 0.1.0   | 38 KB    | 4     |
| `@lilydesignsystem/svelte-date-time-picker` | 0.1.0   | 82 KB    | 6     |

All figures cover the full 571-component catalog. The file-count spread is a
packaging-format artifact: React bundles to a single ESM file through tsup, Vue
emits per-component chunks from Vite library mode, and Svelte ships compiled
component files because `svelte-package` must, so the Svelte consumer's compiler
can do its own work.

The 0.3.0 release was itself a size exercise, and the before/after is the clearest
optimisation record the project has:

| Package | 0.2.0               | 0.3.0               | Change |
| ------- | ------------------- | ------------------- | ------ |
| React   | 1995 files / 2.8 MB | 5 files / 572 KB    | −80%   |
| Vue     | 1980 files / 2.6 MB | 496 files / 660 KB  | −75%   |
| Svelte  | 3968 files / 6.8 MB | 987 files / 1.36 MB | −80%   |

Cause: 0.2.0 shipped the entire source tree with a `main` pointing at a file that
was never built, so the packages were both oversized and unimportable. 0.3.0 added
a real `dist/`, a `files` allowlist, and an entry point verified by installing the
packed tarball into a scratch project and importing it as a consumer would. Full
record in [CHANGELOG.md](CHANGELOG.md).

### Runtime cost of the zero-install path

Zero. Path 1 in [INSTALL.md](INSTALL.md) — copying the markup — adds no
JavaScript, no dependency, and no bytes beyond the HTML itself. For the many
components that are pure structure, this is the whole story, and it is the reason
the website leads with it.

### Theme stylesheet size

The 65 stylesheets in [`themes/`](https://github.com/LilyDesignSystem/lily-design-system/tree/main/themes) are plain CSS, loaded one at a time.
`theme-picker` swaps the `href` on a single managed `<link>`, so exactly one theme
is ever fetched — switching costs one stylesheet request, not 65.

### Test suite scale

Point-in-time snapshots. Re-run the suites for current numbers; these are recorded
so a regression in _coverage_ is visible.

| Suite                                            | Cases           | Snapshot   |
| ------------------------------------------------ | --------------- | ---------- |
| svelte-headless (vitest)                         | 4,016           | 2026-05-30 |
| nunjucks-headless (vitest)                       | 2,393           | 2026-05-30 |
| react-headless (vitest)                          | 2,205           | 2026-05-30 |
| vue-headless (vitest)                            | 2,187           | 2026-05-30 |
| blazor-headless (bUnit)                          | 1,245           | 2026-05-30 |
| angular-headless (vitest)                        | 974             | 2026-05-30 |
| html-headless (WebDriverIO)                      | 407 spec files  | 2026-05-30 |
| All seven helper catalogs                        | 1,847           | 2026-07-31 |
| Playwright e2e, per browser-runnable example app | 612–1,221 specs | 2026-05-30 |

### Accessibility baselines

axe-core via Playwright, on the WCAG 2.0 A+AA, 2.1 A+AA, and 2.2 AA rule sets:
29/29 routes clean on five example apps, 17/17 on the Nunjucks Eleventy app
(2026-05-30 snapshot).

Read [AI_STATEMENT.md](AI_STATEMENT.md) §12 before treating this as an
accessibility result. Automated tooling covers a minority of WCAG success criteria,
and Lily has shipped fully green suites over real defects.

### Responsive sweep

Four viewports (375×667, 768×1024, 1280×800, 2560×1440) × ~10 routes per app,
asserting skip-link presence, visible `<main>` and H1, and no horizontal page
overflow.

## Methodology

If runtime benchmarks are added, they should answer questions a consumer actually
has, and each must state its baseline — a number without one is not a benchmark.

| Question worth answering                 | Measure                                                                                   | Baseline to compare against                    |
| ---------------------------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Does importing Lily bloat my bundle?     | Bundled + minified + gzipped size of a realistic app importing 10, 50, and 200 components | The same app with hand-written equivalents     |
| Does tree-shaking actually work?         | Bundle size for one imported component vs. the whole barrel                               | Should be within noise of hand-written         |
| Do the helpers cost anything meaningful? | Time to interactive with 3 pickers in a page header                                       | The same page without them                     |
| Is a large catalog page usable?          | Render and interaction timing on `/components` at 571 entries                             | Framework baseline for a list of the same size |
| Does theme switching stall?              | Time from click to repaint on a `theme-picker` selection                                  | A hardcoded `<link>` swap                      |

Rules for any such suite:

- **State the hardware, the browser, the versions, and the date.** An unlabelled
  number rots.
- **Report a distribution, not one run.** Median and p95 across at least 10 runs.
- **Publish the harness in the repository.** A benchmark nobody can re-run is a
  claim, not a measurement.
- **Compare against a real alternative**, not against nothing.
- **Never publish a number the project would not publish if it were bad.**

## Contributing a benchmark

If you have measured Lily against something in production, that is more valuable
than anything the project can generate for itself, and it is wanted here — good or
bad. Open an issue at
<https://github.com/LilyDesignSystem/lily-design-system/> or email
<joel@joelparkerhenderson.com>.

---

Lily™ and Lily Design System™ are trademarks.
