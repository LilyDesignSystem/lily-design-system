# Local Testing Speed, Efficiency, and CI Deferral

How Lily Design System™ cuts local CPU usage and wall-clock verification time through fail-fast smoke checks, changed-only local test execution, content-addressed caching, load-aware worker throttling, and deferral of exhaustive cross-framework and cross-browser matrices to free public GitHub Actions runners.

---

## Overview and Problem Statement

Before these improvements, running [`bin/test`](../../../bin/test) on a 16-core Apple Silicon Mac took **764.6 s (12m 44s)** and drove the 1-minute OS load average to **43.3**. Committing a small edit through [`bin/commit-if-green`](../../../bin/commit-if-green) triggered that full `bin/test` sweep plus three full test suites for coverage-floor verification (`shared/`, Svelte headless, and .NET Blazor headless), while Vitest, Playwright, and WebDriverIO (`WDIO`) each spawned roughly half the machine's CPU cores independently. When multiple agent or maintainer runs overlapped, local CPU saturation caused timeouts and slow iteration.

Because the repository is public, GitHub-hosted Actions runners incur zero billing minutes ([`spec/local-ci/index.md`](../../../spec/local-ci/index.md)). Instead of duplicating exhaustive clean-room matrices locally on every edit, local verification now operates in **four progressive tiers** while keeping 100% of CI coverage intact when `CI` is set on GitHub Actions:

1. **Smoke-first (`--smoke`)** — fail fast on structural, catalog, and contract invariants in ~2–3.5 seconds, plus path-scoped formatting and lint in ~13–14 seconds.
2. **Changed-only (`--changed`)** — verify only the checks and package test files affected by uncommitted work or a git base diff.
3. **Bounded-parallel content-cached full gate (`bin/test`)** — run all repository gates in parallel waves locally with per-check content fingerprints stored under `.ci/test-cache/` (`CI` and `--no-cache` always run uncached).
4. **Remote free GitHub Actions CI (`bin/ci --remote`)** — inspect, watch, or manually dispatch [`.github/workflows/ci.yml`](../../../.github/workflows/ci.yml) (`workflow_dispatch`) for exhaustive cross-browser, cross-framework, `coverage-floor`, and `consumer-smoke` verification.

---

## Measured Before-and-After Benchmarks

All measurements below were recorded with `/usr/bin/time -p` on a 16-core Apple Silicon Mac:

| Check or Command                                                                  | Baseline (Before)            | Measured After (Wall)               | Measured CPU (`user` + `sys`) | Notes                                                          |
| --------------------------------------------------------------------------------- | ---------------------------- | ----------------------------------- | ----------------------------- | -------------------------------------------------------------- |
| `bin/test --smoke`                                                                | —                            | **3.47 s** (2.18 s earlier run)     | 0.53 s + 1.19 s               | Single-process Node structural gate (`test_structure_fast`)    |
| `bin/ci --smoke`                                                                  | —                            | **14.27 s** (13.35 s earlier run)   | 7.78 s + 3.77 s               | Structural smoke + changed-only Prettier and ESLint            |
| `bin/test` (warm cache)                                                           | 764.6 s (12m 44s, load 43.3) | **16.81 s**                         | 8.95 s + 6.25 s               | **45.5x faster** via content-addressed `.ci/test-cache/`       |
| `bin/test --changed`                                                              | —                            | **16.59 s**                         | 9.15 s + 7.35 s               | Smoke + checks matching modified paths (cached when clean)     |
| `bin/test` (cold parallel)                                                        | 764.6 s                      | **118.67 s** (1m 59s)               | 193.34 s + 57.72 s            | **6.4x faster**; runs full parallel waves and populates cache  |
| `bin/test --no-cache`                                                             | 764.6 s                      | **183.01 s** (138.28 s earlier run) | 199.78 s + 65.78 s            | **4.2x–5.5x faster** uncached CI-equivalent gate               |
| [`bin/check-theme-entries.test`](../../../bin/check-theme-entries.test)           | 133.3 s                      | **16.20 s**                         | —                             | **8.2x faster** via 4-way parallel `refuses` cases             |
| [`bin/sync-site-component-docs`](../../../bin/sync-site-component-docs) `--check` | 12.31 s                      | **1.12 s**                          | —                             | **11.0x faster** by replacing 4,044 `cmp -s` forks with Python |

> Note: When running `bin/ci --changed --base HEAD` against our own cross-framework runner configuration update (which modified Vitest/Vite configs, Playwright configs, and `shared/`), all 35 steps across 31 affected Vitest package suites ran and passed in `3155.43 s` because `vitest related` treats a runner config edit as affecting every test in that package. Routine component edits affecting one component or helper package run only that package's related test files.

---

## Root Causes Eliminated

Profiling the baseline `bin/test` run and maintainer scripts exposed six systemic bottlenecks:

1. **Unpruned traversal of `.claude/worktrees/` (505+ s wasted).** The checkout held 42 agent worktrees under `.claude/worktrees/`, which is excluded from version control manually rather than ignored universally during filesystem traversal. Two shell checks inside `bin/test` — `test_helper_glyphs_are_bare` (**324.1 s**) and `test_no_package_json_pnpm_overrides` (**181.1 s**) — ran unbounded `find "$top"` walks across all 42 worktrees, while `git grep --untracked` and `git status` scanned untracked worktree trees too. Excluding `.claude` (`':(exclude).claude'`) and scanning via `git ls-files` plus bounded non-worktree directory traversal eliminated this cost immediately.
2. **Thousands of tiny shell forks and subshells.** Each `bin/test` invocation forked roughly 4,000 shell subprocesses iterating component directories and subprojects. Replacing those per-file shell loops with a single Node pass (`test_structure_fast`), replacing 4,044 `cmp -s` spawns in [`bin/sync-site-component-docs`](../../../bin/sync-site-component-docs) with a single Python file comparison pass, and updating [`bin/list-helper-packages`](../../../bin/list-helper-packages) to accept multiple frameworks in one invocation (used by [`bin/publish-helpers`](../../../bin/publish-helpers), [`bin/sync`](../../../bin/sync), [`bin/check-counts`](../../../bin/check-counts), and [`bin/release`](../../../bin/release)) removed seconds of pure fork overhead.
3. **Uncached Prettier config lookup in the Alpine generator.** Running [`generate-components.mjs`](../../../lily-design-system-alpine-headless/generate-components.mjs) `--check` called `prettier.resolveConfig` once per generated file (**2,016 filesystem lookups** across 672 components). Caching resolved Prettier configuration per file extension (`.html`, `.ts`, `.js` — **3 lookups total** via a `configByExt` map) preserves `.prettierrc.json`'s `tabWidth: 2` override for HTML versus `tabWidth: 4` for TypeScript/JavaScript with zero drift.
4. **Serial refusal builds and tight zlib tolerance in theme-entry checks.** [`bin/check-theme-entries.test`](../../../bin/check-theme-entries.test) ran its 9 `refuses` failure-injection cases one after another (**133.3 s**). Running them in bounded 4-way parallel subshells inside isolated scratch directories cut self-test runtime to **16.20 s**. Separately, [`bin/check-theme-entries`](../../../bin/check-theme-entries) relaxed its compressed gzip tolerance (`near`) from `1%` (`Math.max(16, b * 0.01)`) to `3%` (`Math.max(32, b * 0.03)`) so Node zlib version differences across machines do not cause false failures while uncompressed raw byte counts remain exact.
5. **Serial execution of independent checks without caching.** Over 70 independent script gates ran sequentially in `bin/test`, re-checking unchanged themes, docs, metadata, and generated files from scratch on every run.
6. **Uncapped local test workers and mandatory commit-time coverage suites.** Vitest, 14 Playwright configs, and 2 WDIO configs defaulted to high local worker counts, while `bin/commit-if-green` blocked routine commits behind full three-suite coverage-floor checks even for targeted edits.

---

## The Four Verification Tiers

### Tier 1 — Smoke-First (`bin/test --smoke`, `bin/ci --smoke`, `make test-smoke`)

Fail fast in **2–3.5 s** on cheap structural checks before launching any compiler, bundler, or browser:

- **Single-pass Node structural verification (`test_structure_fast()` in [`bin/test`](../../../bin/test)):**
  - Repository root required files (`CITATION.cff`, `CODE_OF_CONDUCT.md`, `LICENSE.md`, `index.md`, `README.md`, `AGENTS.md`, `spec/index.md`, `AGENTS/responsive.md`, `spec/responsive/index.md`, and `@...AGENTS/responsive.md` import check).
  - Catalog consistency (`components.tsv` duplicate/slug validation, bidirectional parity with `components/` directories, CSS style sheet hooks in `css-style-sheet-template.css`, example app registries, valid `Status:` bullets).
  - Component file completeness (`index.md`, `README.md` symlink to `index.md`, non-empty `AGENTS.md` and `spec/index.md` without `"Not yet implemented."`) and `lilydesignsystem.github.io/src/routes/components/{slug}/+page.svelte` coverage.
  - Subproject required files (`lily-design-system-*` special files, Vite/Vitest config and setup files for example apps, Svelte `.svelte`/`.stories.svelte`/`.test.ts` sets, and Nunjucks `macro.njk`/`macro.test.js`/`{slug}.njk` files).
  - Repository hygiene checks: bare Unicode glyphs in picker helpers (`date-time-picker`, `search-picker`, `*-picker-icon`, `*-picker-submit-symbol`), valid `<language>-<region>` locale route directory names, no `pnpm.overrides` inside individual `package.json` files (workspace overrides belong in `pnpm-workspace.yaml`), and verification that every `pnpm-lock.yaml` on disk (outside `.claude/`, `node_modules/`, and build artifacts) is tracked in git.
  - Scaffolder `--dry-run` clean-tree probes when running in `--all` mode (`bin/new-component`, `bin/create-component-directory`, `bin/create-implementation-directory`).
- **`bin/ci --smoke`:** Runs `no tracked node_modules or dist`, `bin/test --smoke`, path-scoped Prettier `--check` (`--no-error-on-unmatched-pattern`), path-scoped ESLint `--quiet` on changed JavaScript, TypeScript, and `.mjs` files, and offline-aware spell check (`npx --offline --no -- cspell --version >/dev/null 2>&1`, skipping locally with a clear notice when `cspell` is not cached locally and deferring spell check to GitHub CI).

### Tier 2 — Changed-Only Testing (`bin/test --changed`, `bin/ci --changed`, `make test-changed`)

Use `bin/test --changed` to check repository rules while editing. Use `bin/ci --changed` to add lint and package tests.

| To check                                   | Run                                              |
| ------------------------------------------ | ------------------------------------------------ |
| Staged, unstaged and untracked files only  | `bin/ci --changed --base HEAD`                   |
| Branch changes plus local edits            | `bin/ci --changed --base origin/main`            |
| The same changes with Chromium smoke tests | `bin/ci --changed --base origin/main --with-e2e` |

Both commands use [the same Git comparison](../../../bin/changed-files.mjs). An explicit base includes changes since its common ancestor with `HEAD` and any local edits. A missing ref or failed comparison stops the run. Without `--base`, local edits take precedence. On a clean tree the commands try the upstream branch, then the previous commit. Both sides of a rename count, and `.claude/` worktrees are excluded.

`bin/test --changed` always runs the structural checks. It selects external checks by the files each check watches. Changes to `bin/test`, `components.tsv` or `components-categories.tsv` select every runnable check. Use `--no-cache` to rerun selected checks even when their inputs match a previous pass.

`bin/ci --changed` exits early if there are no changes. Otherwise it checks for tracked build artifacts, runs path-scoped formatting, lint and offline spelling checks where available, then runs `bin/test --changed`. A failure here stops the run before package tests start.

| Changed files                                                     | Package tests                                                                                                                                                  |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| JavaScript, TypeScript and framework sources, including `shared/` | Vitest runs related tests in each changed package. Edits to `package.json`, `tsconfig.json` or the main Vite or Vitest config select the package's unit suite. |
| HTML headless components and identifiers                          | WebdriverIO runs matching component specs for up to 15 changed slugs. Larger sweeps run in CI.                                                                 |
| Blazor components or tests                                        | The .NET runner filters by test class when possible. Changed JavaScript tests under `tests/js/` run with Node when the scratch jsdom install is available.     |

Some tests read JSON from disk, so Vitest cannot infer the dependency from imports. A change under `label-packs/` also selects the package’s label pack and zone name tests. A change under `zone-names/` selects the zone name tests.

Add `--with-e2e` to run Vitest browser tests and Playwright in Chromium. Edited specs run directly. If no edited spec remains, React and Svelte headless run the Chromium browser suite, and Playwright runs one smoke spec per changed package. Playwright prefers the accessibility spec, then the component index, then the first top-level spec in filename order. HTML headless WebdriverIO tests run independently of this flag. Full cross-browser and cross-framework runs remain available through `bin/ci --remote`.

### Tier 3 — Bounded-Parallel Content-Cached Full Gate (`bin/test`, `bin/test --no-cache`)

When running the full repository gate locally:

- **Execution waves:** Wave 1 runs `check-crypto-inventory.test` and `check-crypto-inventory` before wave 2 starts, preventing race conditions with temporary `.docs-check/` directories created by `check-vue-docs`, `check-solid-docs`, and `check-react-docs` in wave 2.
- **Load-aware concurrency:** Wave worker pool size `LILY_TEST_JOBS` defaults to `Math.min(2, cpus)` when 1-minute load exceeds `cpus / 2`, or `Math.max(2, Math.min(4, cpus))` otherwise. `VITEST_MAX_WORKERS` is automatically passed down to child checks locally. Node executable resolution maps bare `"node"` to `process.execPath` inside a `try/catch` spawn wrapper so sandboxed `PATH` environments never hit `EPERM` spawning child Node processes.
- **In-memory snapshot and non-cryptographic cache keys:** `bin/test` runs `git ls-files -s -z` and `git status --porcelain=v1 -z` once in memory, hashing dirty working files via `git hash-object` and reading symlink targets via `fs.readlinkSync`. Each check computes a composite key over its watched files using a 128-bit `FNV-1a` pair plus `zlib.crc32` and matched file count, stamped with `process.version`, `python3 --version`, and `bin/test`'s git `OID`, stored in `.ci/test-cache/<check-id>.key`. Using `FNV-1a` and `CRC32` keeps cache keying fast without introducing cryptographic APIs tracked in [`spec/post-quantum-cryptography/inventory.tsv`](../../../spec/post-quantum-cryptography/inventory.tsv), which [`bin/check-crypto-inventory`](../../../bin/check-crypto-inventory) enforces across all `bin/` scripts.
- **Zero drift on CI:** Whenever `CI`, `GITHUB_ACTIONS`, or `--no-cache` (`--full`) is set, `.ci/test-cache/` is bypassed completely so GitHub Actions and explicit uncached local checks always execute every check live.

### Tier 4 — Remote Free GitHub Actions CI (`bin/ci --remote`, `make test-remote`, `--verify-receipt`)

Offload heavy cross-framework, cross-browser, coverage, and clean-room `consumer-smoke` verification to public GitHub Actions runners:

- **Manual workflow dispatch in [`.github/workflows/ci.yml`](../../../.github/workflows/ci.yml):** Added `workflow_dispatch:` alongside `push` and `pull_request`. The `changes` job sets `code=true` on `github.event_name == 'workflow_dispatch'`, guaranteeing that manual dispatches run all code matrices even if the latest commit touched only Markdown files.
- **Remote CLI subcommands in [`bin/ci`](../../../bin/ci):**
  - `bin/ci --remote` — inspect the latest `ci.yml` status for the current branch and `HEAD` SHA via `gh run list`.
  - `bin/ci --remote --watch` — stream live logs and exit with the remote workflow status (`gh run watch --exit-status`).
  - `bin/ci --remote --dispatch` (combinable with `--watch`) — trigger `gh workflow run ci.yml --ref <branch>` from the terminal.
- **Hardened release receipt verification (`bin/ci --verify-receipt`):**
  - Fixed an audit defect where an empty `steps: []` array in `.ci/receipt.json` could pass validation; `--verify-receipt` now requires a non-empty `steps` list where every recorded step passed.
  - Before accepting a release outside CI, `--verify-receipt` accepts **either** a valid clean `.ci/receipt.json` + matching `consumer-smoke` pass **or** a clean working tree whose `HEAD` has a completed passing full (unskipped) GitHub Actions `ci.yml` run verified via [`bin/check-ci-green`](../../../bin/check-ci-green). Verified programmatically in [`bin/ci.test`](../../../bin/ci.test).

---

## Load-Aware Worker Throttling and Environment Controls

Local worker caps apply **only** when `CI` is unset, keeping remote GitHub runners at full speed while keeping local developer laptops responsive:

- **Playwright (`e2eWorkers()` in [`shared/e2e-port.ts`](../../../shared/e2e-port.ts)):** Synced via `bin/sync-shared-modules` across all 14 `playwright.config.ts` configurations (`alpine-examples`, `angular-examples`, `blazor-web-examples`, `html-css-js-examples`, `nunjucks-eleventy-examples`, `react-next-examples`, `solid-examples`, `svelte-sveltekit-examples`, `vue-nuxt-examples`, `svelte-data-grid`, `svelte-markdown-editor`, `svelte-org-editor`, `svelte-record-editor`, and `lilydesignsystem.github.io`):
  - Respects explicit positive integer `LILY_CI_WORKERS` if set (throws on invalid values; tested at **100% statement, branch, function, and line coverage** in [`shared/e2e-port.test.ts`](../../../shared/e2e-port.test.ts)).
  - Returns `undefined` when `process.env.CI` is set (Playwright default on GitHub runners).
  - Locally computes `base = Math.max(2, Math.min(4, Math.floor(parallelism / 4)))` (`4` on a 16-core machine) and halves to `Math.max(1, Math.floor(base / 2))` whenever `os.loadavg()[0] > parallelism / 2`.
- **Vitest unit suites:** Added `maxWorkers: process.env.CI ? undefined : "25%"` across [`shared/vitest.config.ts`](../../../shared/vitest.config.ts) and 21 headless, `-headless-identifiers`, and example-app `vitest.config.*` / `vite.config.*` files.
- **Vitest browser smoke:** Added `LILY_BROWSER_SMOKE=1` support and `"test:browser:smoke"` npm scripts to [`lily-design-system-svelte-headless/vitest.browser.config.ts`](../../../lily-design-system-svelte-headless/vitest.browser.config.ts) and [`lily-design-system-react-headless/vitest.browser.config.ts`](../../../lily-design-system-react-headless/vitest.browser.config.ts) (plus their `package.json` manifests), running a single Chromium instance locally instead of launching Chromium, Firefox, and WebKit simultaneously.
- **WebDriverIO (`WDIO`):** Updated [`lily-design-system-html-headless/wdio.conf.js`](../../../lily-design-system-html-headless/wdio.conf.js) and [`lily-design-system-html-headless-identifiers/wdio.conf.js`](../../../lily-design-system-html-headless-identifiers/wdio.conf.js) to cap local `maxInstances` at `Math.max(2, Math.min(4, Math.floor(availableParallelism() / 4)))` (halved under high load) while keeping `8` when `CI` is set.
- **`bin/ci` lane throttling (`configure_local_workers()`):** Auto-caps `LILY_CI_JOBS`, `LILY_CI_WORKERS`, `VITEST_MAX_WORKERS`, and `LILY_CI_FIREFOX_WORKERS` locally based on core count and 1-minute load average.
- **Selective coverage measurement ([`bin/coverage-report`](../../../bin/coverage-report)):** Added `--only <key>[,<key>...]` (requires `--floor-only`; rejects unknown keys or use without `--floor-only`) so callers can check a single coverage floor suite (`shared`, `svelte-headless`, or `blazor-headless`) instead of all three, with local `VITEST_MAX_WORKERS` capped unless overridden.

### Environment Variables Reference

| Variable                       | Effect                                                      | Default Locally (16-core, idle / busy)            | Effect on `CI`                        |
| ------------------------------ | ----------------------------------------------------------- | ------------------------------------------------- | ------------------------------------- |
| `LILY_TEST_JOBS`               | Max parallel checks in `bin/test` wave 2                    | `4` / `2`                                         | Uncapped defaults to load-based `2–4` |
| `LILY_CI_JOBS`                 | Parallel job lanes in `bin/ci --full`                       | `3` / `1`                                         | Lane runner setting                   |
| `LILY_CI_WORKERS`              | Explicit worker count for Playwright & WDIO                 | `4` / `2` via `e2eWorkers()`                      | Overrides CI default if set           |
| `LILY_CI_FIREFOX_WORKERS`      | Explicit Firefox Playwright worker override                 | `1` when busy in `bin/ci`                         | Unset                                 |
| `VITEST_MAX_WORKERS`           | Max workers forwarded to Vitest runs                        | `"25%"` in config; `2–4` in `bin/test` / `bin/ci` | Ignored when `CI` is set              |
| `LILY_BROWSER_SMOKE`           | Set `1` to run Chromium-only in browser Vitest              | Off (unless `--with-e2e` / `test:browser:smoke`)  | Full multi-browser matrix             |
| `LILY_E2E_PORT`                | Fixed port for manual E2E dev server                        | Ephemeral OS port on `127.0.0.1`                  | Ephemeral OS port                     |
| `LILY_CI_ALLOW_CONSUMER_SMOKE` | Allow `consumer-smoke` outside CI (replaces `node_modules`) | Refused locally unless set                        | Always allowed on `CI`                |

---

## Streamlined Safe Commits (`bin/commit-if-green`)

[`bin/commit-if-green`](../../../bin/commit-if-green) lets maintainers commit safely in a shared working tree without re-running minutes-long multi-suite coverage builds on every commit:

1. **Prettier `--check`** on only the named commit paths (`--`, matching CI's lint scope).
2. **Targeted unit smoke (`--no-unit-smoke` skips):** If committed paths touch `shared/` (`shared/*.ts` outside `.test.ts`) or `lily-design-system-svelte-headless/` JS/TS/Svelte code, runs `vitest related --run` directly on those files before gating.
3. **Offline-aware `cspell` check** on changed Markdown files when `cspell` is cached locally.
4. **Repository gate:** Runs `bin/test` (cached locally in ~17 s when unchanged, failing fast on structure or contract drift).
5. **Deferred full coverage by default (`coverage=no`):** Defers the three-suite `coverage-floor` job to GitHub Actions CI by default. Pass `--coverage` when touching `shared/`, `lily-design-system-svelte-headless/`, or `lily-design-system-blazor-headless/` to run only the touched suites via `bin/coverage-report --floor-only --only <keys>` (`--no-coverage` remains accepted as a no-op).
6. **Isolated staging & commit:** Stages only the paths named after `--` (`-m` / `-F` / `--push`), leaving other sessions' working-tree files untouched if any check fails. Regression behavior is verified by [`bin/commit-if-green.test`](../../../bin/commit-if-green.test).

---

## Maintainer Workflow Recipes

| Task                                             | Recommended Command                                                                  | Why                                                                                |
| ------------------------------------------------ | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Quick structural / catalog sanity check          | `bin/test --smoke` or `make test-smoke`                                              | ~2–3.5 s, zero compiler/browser startup                                            |
| Smoke + formatting + lint on edits               | `bin/ci --smoke`                                                                     | ~13–14 s fail-fast local check                                                     |
| Verification while editing components or helpers | `bin/test --changed` or `make test-changed`                                          | Runs only gates watching modified paths                                            |
| Changed-only unit tests + gate before pushing    | `bin/ci --changed` (`--with-e2e` for Chromium smoke)                                 | Runs `vitest related` / WDIO `--spec` / `dotnet test --filter` on changed packages |
| Full local repository verification gate          | `bin/test` (`bin/test --no-cache` for uncached parity)                               | Content-cached ~17 s warm, ~2–3 min cold/uncached                                  |
| Safe commit in a shared working tree             | `bin/commit-if-green -m "feat: ..." -- <paths>`                                      | Scoped Prettier + targeted unit smoke + `bin/test`; full coverage deferred to CI   |
| Inspect, watch, or trigger GitHub CI             | `bin/ci --remote` / `--remote --watch` / `--remote --dispatch` or `make test-remote` | Uses free GitHub Actions runners for cross-browser, coverage, and `consumer-smoke` |
| Force cache refresh locally                      | `rm -rf .ci/test-cache && bin/test` (or `bin/test --no-cache`)                       | Clears or bypasses local cache entries                                             |

---

## Modified Files and Further Reading

- **Core CLI scripts & `Makefile`:** [`bin/test`](../../../bin/test), [`bin/ci`](../../../bin/ci), [`bin/ci.test`](../../../bin/ci.test), [`bin/commit-if-green`](../../../bin/commit-if-green), [`bin/commit-if-green.test`](../../../bin/commit-if-green.test), [`bin/coverage-report`](../../../bin/coverage-report), [`bin/check-theme-entries`](../../../bin/check-theme-entries), [`bin/check-theme-entries.test`](../../../bin/check-theme-entries.test), [`bin/sync-site-component-docs`](../../../bin/sync-site-component-docs), [`bin/list-helper-packages`](../../../bin/list-helper-packages), [`bin/publish-helpers`](../../../bin/publish-helpers), [`bin/sync`](../../../bin/sync), [`bin/check-counts`](../../../bin/check-counts), [`bin/release`](../../../bin/release), [`bin/check-generated-files`](../../../bin/check-generated-files), [`Makefile`](../../../Makefile).
- **Shared utilities, generator & CI workflow:** [`shared/e2e-port.ts`](../../../shared/e2e-port.ts), [`shared/e2e-port.test.ts`](../../../shared/e2e-port.test.ts), [`shared/vitest.config.ts`](../../../shared/vitest.config.ts), [`lily-design-system-alpine-headless/generate-components.mjs`](../../../lily-design-system-alpine-headless/generate-components.mjs), [`.github/workflows/ci.yml`](../../../.github/workflows/ci.yml).
- **Test runner configurations:** All 14 `playwright.config.ts` files, 21 headless / identifiers / example-app Vitest & Vite configs, Svelte & React `vitest.browser.config.ts` and `package.json` manifests, and both HTML headless `wdio.conf.js` files.
- **Related documentation:** [`AGENTS/tools.md`](../../../AGENTS/tools.md), [`spec/local-ci/index.md`](../../../spec/local-ci/index.md), [`spec/tooling/index.md`](../../../spec/tooling/index.md), [`spec/testing/index.md`](../../../spec/testing/index.md), [`docs/ci-job-durations.md`](../../ci-job-durations.md), [`docs/releasing.md`](../../releasing.md), [`CHANGELOG.md`](../../../CHANGELOG.md).

---

Lily™ and Lily Design System™ are trademarks.
