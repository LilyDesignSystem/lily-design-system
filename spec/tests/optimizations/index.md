# Testing Optimizations

> Lily Design System™ specification — topic doc. All topics: [spec index](../../index.md).

**Summary.** Normative specification for Lily Design System's tiered local and remote verification architecture: smoke-first fast failure (`--smoke`), changed-only execution (`--changed`), bounded-parallel content-cached full gates (`bin/test`), load-aware local worker throttling across test runners, and deferral of exhaustive cross-framework, cross-browser, `coverage-floor`, and `consumer-smoke` matrices to free public GitHub Actions runners (`bin/ci --remote`).

---

## Scope

### In scope

- Verification execution tiers, CLI flags, exit codes, and cache contracts for [`bin/test`](../../../bin/test), [`bin/ci`](../../../bin/ci), [`bin/commit-if-green`](../../../bin/commit-if-green), [`bin/coverage-report`](../../../bin/coverage-report), and [`Makefile`](../../../Makefile) targets (`test-smoke`, `test-changed`, `test-remote`).
- Worktree pruning, batch file verification, generator caching, and gzip comparison contracts in support scripts ([`bin/check-theme-entries`](../../../bin/check-theme-entries), [`bin/check-theme-entries.test`](../../../bin/check-theme-entries.test), [`bin/sync-site-component-docs`](../../../bin/sync-site-component-docs), [`bin/list-helper-packages`](../../../bin/list-helper-packages), [`generate-components.mjs`](../../../lily-design-system-alpine-headless/generate-components.mjs)).
- Load-aware local worker limits and Chromium smoke modes in [`shared/e2e-port.ts`](../../../shared/e2e-port.ts), Playwright configs, Vitest/Vite configs, and WebDriverIO (`WDIO`) configs.
- Remote workflow dispatch triggers in [`.github/workflows/ci.yml`](../../../.github/workflows/ci.yml) and release receipt hardening in `bin/ci --verify-receipt`.

### Explicitly out of scope

- Disabling, removing, or caching verification gates when `CI` or `GITHUB_ACTIONS` is set.
- Using paid CI runners, paid cloud caching services, or self-hosted runners on public pull requests ([`spec/local-ci`](../../local-ci/index.md)).
- Weakening real publish prerequisites (`bin/ci --verify-receipt` retains strict non-empty clean verification with no bypass).
- Introducing unlisted cryptographic hash APIs into `bin/` tooling outside [`spec/post-quantum-cryptography/inventory.tsv`](../../post-quantum-cryptography/inventory.tsv).

---

## Principles and Invariants (`I1`–`I7`)

Every testing optimization implemented across the repository MUST preserve all seven invariants below:

| ID   | Invariant                              | Normative Requirement                                                                                                                                                                                                                                                                                                                  |
| ---- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `I1` | **Zero CI coverage regression**        | When `CI` or `GITHUB_ACTIONS` is set, `.ci/test-cache/` MUST be bypassed and runner concurrency (`e2eWorkers()`, Vitest `maxWorkers`, `WDIO` `maxInstances`) MUST resolve to CI defaults so full cross-framework and cross-browser sweeps run completely uncached.                                                                     |
| `I2` | **Fail-fast stage ordering**           | Tracked build-artifact checks, `--smoke` structure gates, path-scoped formatting/lint, and `bin/test --changed` MUST execute and pass before any package test suite or browser instance boots.                                                                                                                                         |
| `I3` | **Worktree and artifact isolation**    | Every repository-wide search, status check, and lockfile scan MUST exclude `.claude/` worktrees (`:(exclude).claude`), `node_modules/`, and build artifacts so agent worktrees never multiply scan time or pollute changed-file sets.                                                                                                  |
| `I4` | **Sound content-addressed caching**    | A locally cached check MAY skip execution only when its recorded `.ci/test-cache/<id>.key` matches the exact fingerprint of all tracked files matching its `watch` predicate, dirty working-tree file object IDs (`git hash-object`), symlink targets, active runtime tool versions, and the check command itself.                     |
| `I5` | **Load-aware local worker budgets**    | Local runners MUST cap worker concurrency to a bounded fraction of `os.availableParallelism()` and MUST halve parallelism when 1-minute OS load average exceeds `parallelism / 2`, while honoring explicit maintainer environment overrides.                                                                                           |
| `I6` | **Batch processing over shell forks**  | Per-component and per-package loops MUST execute inside a single Node or Python process (and cache extension-level config lookups such as `prettier.resolveConfig`) rather than spawning one subprocess per component or file.                                                                                                         |
| `I7` | **Repository invariant compatibility** | All modifications to `bin/`, Playwright configs, `shared/`, and `spec/` MUST keep `bin/check-generated-files`, `bin/check-crypto-inventory`, single-line Playwright project regex parsing (`bin/generate-browser-support`, `bin/generate-core`), `bin/sync-shared-modules --check`, and `bin/sync --check` passing with exit code `0`. |

---

## Tiered Verification Contracts

### 4.1 `bin/test` Contract

[`bin/test`](../../../bin/test) MUST support the following CLI interface:

| Invocation                             | Mode                                                                                         | Cache Behaviour                                                                  | Exit Codes                                   |
| -------------------------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------- |
| `bin/test`                             | Full gate (structure + dry-runs + parallel Wave 1/2 external checks)                         | Reads and writes `.ci/test-cache/` when neither `CI` nor `GITHUB_ACTIONS` is set | `0` pass, `1` fail                           |
| `bin/test --smoke` (alias `--fast`)    | Fast gate (`test_structure_fast()` only; no Wave 1/2 external checks or scaffolder dry-runs) | No cache needed (~2–3.5 s uncached)                                              | `0` pass, `1` fail                           |
| `bin/test --changed [--base <ref>]`    | Fast gate plus external checks whose `watch` patterns match changed files                    | Reads and writes `.ci/test-cache/` locally unless `--no-cache` is passed         | `0` pass, `1` fail, `2` missing `--base` arg |
| `bin/test --no-cache` (alias `--full`) | Full uncached CI-equivalent gate                                                             | Cache completely bypassed (neither read nor written)                             | `0` pass, `1` fail                           |
| `bin/test -h` / `--help`               | Usage help                                                                                   | None                                                                             | `0` (unknown options exit `2`)               |

1. **Single-pass structural gate (`test_structure_fast()`):**
   - Runs before all external scripts in every mode (`--smoke`, `--changed`, and full).
   - Verifies root required files (`CITATION.cff`, `CODE_OF_CONDUCT.md`, `LICENSE.md`, `index.md`, `README.md`, `AGENTS.md`, `spec/index.md`, `AGENTS/responsive.md`, `spec/responsive/index.md`, and `@...AGENTS/responsive.md` import), `components.tsv` slug uniqueness and bidirectional `components/` directory parity, single CSS hook presence per slug in `css-style-sheet-template.css`, example app registry synchronization, valid component `Status:` bullets, component directory required files (`index.md`, `README.md` symlink to `index.md`, non-empty `AGENTS.md` and `spec/index.md`), absence of the unimplemented stub marker via `git grep --untracked` excluding `.claude`, `lilydesignsystem.github.io/src/routes/components/{slug}/+page.svelte` coverage, subproject required/special files (`lily-design-system-*`), Vite/Vitest config and setup files, Svelte/Nunjucks component file sets, bare Unicode picker glyphs, `<language>-<region>` locale route names, absence of `package.json` `pnpm.overrides`, tracked `pnpm-lock.yaml` enforcement across disk excluding `.claude/`, and absence of deleted subtree mirror links (`test_no_subtree_mirrors`).
2. **Change detection and `watch` matching (`--changed`):**
   - [`bin/changed-files.mjs`](../../../bin/changed-files.mjs) supplies both gates with repository-relative paths from Git status, including untracked files and excluding `.claude/`. Both status and diff use NUL delimiters and disable rename detection so both the old and new paths reach the checks. Paths containing tabs or line breaks fail with a diagnostic because the package plan uses those separators.
   - An explicit `--base <ref>` adds the diff from the merge base of that commit and `HEAD`. An empty argument exits with status 2. An unresolved ref or failed comparison exits with status 1. An empty explicit diff never triggers a fallback.
   - Without a base, use local changes when present. Otherwise try `@{upstream}...HEAD`, then `HEAD~1...HEAD` if the upstream is absent or the diff is empty. A single commit without an upstream has no implicit comparison.
   - Each external check defines a `watch` matcher via `matchAny(...)` accepting path prefixes (trailing `/`), exact repo-relative paths, predicate functions (`isPkgOrShared`, `isHeadless`, `isExample`, `isSite`, `isTheme`, `isCatalog`, `isCompDocs`, `isHelperPkg`), and `RegExp` objects.
   - If `bin/test`, `components.tsv`, or `components-categories.tsv` appears in `changedFiles`, all runnable external checks MUST run (`runAllInChanged = true`). Otherwise only checks whose `watch(file)` matches at least one changed file execute.
3. **Execution waves, spawning, and caching (`runCheck`, `runBatch`, `fingerprint`):**
   - **Wave isolation:** Wave 1 executes `check-crypto-inventory-test` and `check-crypto-inventory` to completion before Wave 2 begins, preventing transient `.docs-check/` fixtures created by `check-vue-docs`, `check-solid-docs`, and `check-react-docs` in Wave 2 from racing with repository-wide crypto scanning.
   - **Bounded parallelism:** Pool width `maxJobs` equals `Math.max(1, Number(process.env.LILY_TEST_JOBS || defaultJobs))`, where `defaultJobs` is `Math.min(2, cpus)` when `os.loadavg()[0] > cpus / 2` and `Math.max(2, Math.min(4, cpus))` otherwise. `VITEST_MAX_WORKERS` defaults locally to `Math.max(2, Math.min(4, Math.floor(cpus / 4)))`.
   - **Node spawn resolution:** Entries starting with `"node"` MUST resolve to `process.execPath`, and `spawn(...)` MUST be guarded in `try / catch` so sandboxed `PATH` environments never fail with synchronous `EPERM`.
   - **Snapshot and fingerprint:** `bin/test` snapshots tracked files once via `git ls-files -s -z`, overlays `git status --porcelain=v1 -z --no-renames -uall -- . ':(exclude).claude'` using `fs.readlinkSync` for symlinks and `git hash-object` for modified regular files, and removes deleted paths from the in-memory `trackedOids` map. Each cache key under `.ci/test-cache/<id>.key` joins two 64-bit `FNV-1a` accumulators (`h1`, `h2`), `zlib.crc32`, matched file count, and `${process.version}|${pythonVersion}|${binTestOid}|${c.cmd.join(" ")}` without introducing tracked cryptographic APIs.

### 4.2 `bin/ci` Contract

[`bin/ci`](../../../bin/ci) extends its existing `--list`, `--job`, `--fast`, `--full`, `--clean`, and `--verify-receipt` surface with three optimization subcommands and stricter receipt verification:

1. **`bin/ci --smoke`:**
   - Runs four fast fail-fast steps and prints the standard duration summary table:
     1. `smoke: no tracked node_modules or dist` (rejects tracked `node_modules/` or `dist/` artifacts).
     2. `smoke: bin/test --smoke`.
     3. `lint: prettier (changed)` (`prettier --check --no-error-on-unmatched-pattern` scoped to changed files; fails if root Prettier is missing).
     4. `lint: eslint (changed)` (`eslint --quiet` scoped to changed JS/TS/`.mjs` files inside `shared/` and `lily-design-system-*`).
     5. Offline spell check via `npx --offline --no -- cspell --version >/dev/null 2>&1`; if `cspell` is not cached locally, logs an explicit notice deferring spell-check verification to GitHub Actions CI rather than failing offline runs.
2. **`bin/ci --changed [--base <ref>] [--with-e2e]`:**
   - Resolve changes with the same rules as `bin/test`. Exit successfully when no files changed.
   - **Stage 1** checks tracked build artifacts, runs path-scoped Prettier, ESLint and offline spelling checks where available, and runs `bin/test --changed`. A failed gate must prevent package tests from starting.
   - Tests that read locale data from disk must be selected explicitly. For `label-packs/`, include the package’s `label-pack*.test.ts` files and `zone-names.test.ts` when present. For `zone-names/`, include `zone-names.test.ts`.
   - **Stage 2** groups changes by package. A failed plan or runner must return a nonzero status. Missing local runner installations are reported and deferred to CI.

| Changed package or path                                                          | Default action                                                                                                                                                                       | With `--with-e2e`                                                                                                                                                                                                                        |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vitest package, including `shared/`                                              | Run `vitest related --run` on unit inputs. Changes to `package.json`, `tsconfig.json` or the main Vite or Vitest config select `vitest run`. Angular headless uses `--project unit`. | Same unit selection                                                                                                                                                                                                                      |
| HTML headless and identifiers                                                    | Run matching WebdriverIO specs for up to 15 changed slugs. Defer larger suites.                                                                                                      | Same                                                                                                                                                                                                                                     |
| Blazor                                                                           | Filter .NET tests by class when possible. Run existing changed JavaScript tests under `tests/js/` with `node --test` and the scratch `JSDOM_PATH` when installed.                    | Same, plus Playwright for the example app                                                                                                                                                                                                |
| React and Svelte headless browser tests                                          | Defer Vitest browser mode                                                                                                                                                            | Set `LILY_BROWSER_SMOKE=1` only for the browser runner. Run changed browser specs or the Chromium suite if none remain.                                                                                                                  |
| Packages with `playwright.config.ts`                                             | Defer Playwright                                                                                                                                                                     | Run existing changed specs in `e2e/` (`tests/` for the docs site) with `--project=chromium`. Otherwise choose one top-level spec, preferring `accessibility.spec.ts`, then `components-index.spec.ts`, then the first in filename order. |
| Full cross-framework matrices, Firefox/WebKit, coverage floor and consumer smoke | Defer to GitHub Actions                                                                                                                                                              | Same                                                                                                                                                                                                                                     |

3. **`bin/ci --remote [--watch] [--dispatch]`:**
   - Requires `gh` authentication / remote access (clear diagnostic exit if unavailable).
   - Default `--remote`: queries `gh run list` for `ci.yml` on the current branch and `HEAD` SHA and reports status cleanly.
   - `--dispatch`: invokes `gh workflow run ci.yml --ref <branch>` and prints run lookup instructions.
   - `--watch`: watches the latest or newly dispatched workflow run via `gh run watch --exit-status`.
4. **`configure_local_workers()`:**
   - When `CI` is unset, computes core-and-load-bounded defaults for `LILY_CI_JOBS`, `LILY_CI_WORKERS`, `VITEST_MAX_WORKERS`, and `LILY_CI_FIREFOX_WORKERS` (`1` under high load) without mutating caller-supplied overrides.
5. **Hardened `--verify-receipt` (`check_receipt`):**
   - MUST reject any `.ci/receipt.json` whose `steps` array is missing or empty (`steps.length === 0`) or contains any failed step.
   - Outside `CI`, accepts **either**:
     1. A valid, clean `.ci/receipt.json` matching `HEAD` with non-empty passing `steps` plus a recorded clean `consumer-smoke` pass for `HEAD`, **or**
     2. A completely clean git working tree whose `HEAD` has a completed, successful, non-skipped `ci.yml` run confirmed by [`bin/check-ci-green`](../../../bin/check-ci-green).

### 4.3 `bin/coverage-report` and `bin/commit-if-green` Contracts

1. **[`bin/coverage-report`](../../../bin/coverage-report) `--only` flag:**
   - Accepts `--only <key>[,<key>...]` where valid suite keys are `shared`, `svelte-headless`, and `blazor-headless`.
   - `--only` MUST be paired with `--floor-only`; invoking `--only` without `--floor-only` or passing an unknown suite key MUST exit `2`.
   - When `CI` and `VITEST_MAX_WORKERS` are unset, caps Vitest workers locally using the core/load formula before spawning Vitest coverage runs.
2. **[`bin/commit-if-green`](../../../bin/commit-if-green) fast commit pipeline:**
   - Defaults to `coverage=no` and `unit_smoke=yes`.
   - Before staging `-- <path>...`:
     1. Validates named commit paths exist and rejects committing without paths.
     2. Runs Prettier `--check` strictly on the named paths.
     3. When `--no-unit-smoke` is not set and committed paths include `shared/*.ts` (non-test) or `lily-design-system-svelte-headless/` source/test files, runs `./node_modules/.bin/vitest related --run` directly on those files.
     4. Runs offline-checked `cspell` on named `.md` files if `cspell` is cached locally.
     5. Runs `bin/test`.
     6. Only when `--coverage` is passed (and named paths touch `shared/`, `lily-design-system-svelte-headless/`, or `lily-design-system-blazor-headless/`), runs `bin/coverage-report --floor-only --only <touched-keys>`. `--no-coverage` remains accepted as a compatible no-op.
   - Only stages and commits the explicitly named paths (`-m` or `-F`, optional `--push`) if every check passes; any failure leaves no commit and nothing newly staged in a shared working tree.

### 4.4 `Makefile` and `.github/workflows/ci.yml` Contracts

- [`Makefile`](../../../Makefile) provides top-level convenience targets:
  - `test-smoke` -> `bin/test --smoke`
  - `test-changed` -> `bin/test --changed`
  - `test-remote` -> `bin/ci --remote`
- [`.github/workflows/ci.yml`](../../../.github/workflows/ci.yml) declares `workflow_dispatch:` and evaluates `code=true` inside the `changes` job whenever `github.event_name == 'workflow_dispatch'`, ensuring on-demand remote dispatches always exercise all code and browser test matrices.

---

## Runner Concurrency and Script Optimization Specifications

### 5.1 Browser and Unit Worker Formulas

| Surface                | Module / File Count                                                                                                       | Local Formula (`CI` unset)                                                                                                                                                            | CI Behaviour (`CI` set)                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Playwright E2E         | `e2eWorkers()` in [`shared/e2e-port.ts`](../../../shared/e2e-port.ts), synced to 14 `playwright.config.ts` files          | If `LILY_CI_WORKERS` is set, validate positive integer (>= 1); else `base = clamp(floor(parallelism / 4), 2, 4)`, halved to `max(1, floor(base / 2))` when `load1m > parallelism / 2` | Returns `undefined` (full Playwright runner parallelism) unless `LILY_CI_WORKERS` is explicitly set |
| Vitest unit configs    | [`shared/vitest.config.ts`](../../../shared/vitest.config.ts) + 21 headless / identifiers / example Vitest & Vite configs | `maxWorkers: "25%"` (overridable via `VITEST_MAX_WORKERS`)                                                                                                                            | `undefined` (Vitest default)                                                                        |
| Vitest browser configs | `vitest.browser.config.ts` + `package.json` (`test:browser:smoke`) in Svelte & React headless                             | `LILY_BROWSER_SMOKE=1` selects single Chromium project; default full command runs all configured browsers                                                                             | Runs full multi-browser matrix                                                                      |
| WebDriverIO (`WDIO`)   | `wdio.conf.js` in HTML headless & identifiers                                                                             | `maxInstances` capped at `clamp(floor(parallelism / 4), 2, 4)` (halved under load; respects `LILY_CI_WORKERS`)                                                                        | `8` (`maxInstances: 8`)                                                                             |

Playwright project lines MUST keep each `{ name: ..., use: { ...devices[...] } }` entry single-line (applied via `.map(...)` where needed) so line-oriented parsers in [`bin/generate-browser-support`](../../../bin/generate-browser-support) and [`bin/generate-core`](../../../bin/generate-core) continue extracting engine support tables cleanly (`17 configurations: OK`).

### 5.2 Support Script Optimizations

- **[`bin/list-helper-packages`](../../../bin/list-helper-packages):** Accepts one or more `<framework>` positional arguments in a single Python invocation and emits top-level helper directories in build order (`publish-helpers`, `sync`, `check-counts`, and `release` consolidated to 1 call across frameworks instead of 10 serial forks).
- **[`bin/sync-site-component-docs`](../../../bin/sync-site-component-docs):** Computes byte-for-byte parity between `components/{slug}/` and `lilydesignsystem.github.io/src/routes/components/{slug}/` inside one Python pass (4,044 comparisons in **1.12 s** vs **12.31 s** in shell).
- **[`generate-components.mjs`](../../../lily-design-system-alpine-headless/generate-components.mjs):** Caches `prettier.resolveConfig` by file extension in `configByExt` (3 config resolutions instead of 2,016 for `.html`, `.ts`, and `.js`, honoring `.prettierrc.json` per-extension `tabWidth` overrides).
- **[`bin/check-theme-entries`](../../../bin/check-theme-entries) & [`bin/check-theme-entries.test`](../../../bin/check-theme-entries.test):** Retains exact uncompressed byte comparison in `entry-sizes.tsv` and `combined-sizes.tsv` while setting gzip byte tolerance `near` to `Math.max(32, b * 0.03)` (`3%` tolerance for cross-version Node zlib output variance); `check-theme-entries.test` runs its 9 `refuses` cases in up to 4 isolated parallel subshells (**16.20 s** vs **133.3 s**).

### 5.3 Environment Variables

| Variable                       | Consumer(s)                                                  | Normative Contract                                                       |
| ------------------------------ | ------------------------------------------------------------ | ------------------------------------------------------------------------ |
| `LILY_TEST_JOBS`               | `bin/test`                                                   | Positive integer >= `1`; overrides Wave 2 check worker count             |
| `LILY_CI_JOBS`                 | `bin/ci`                                                     | Parallel lane count for `--full`; locally throttled when unset           |
| `LILY_CI_WORKERS`              | `shared/e2e-port.ts`, `wdio.conf.js`, `bin/ci`               | Positive integer >= `1`; non-integer or `< 1` throws an explicit `Error` |
| `LILY_CI_FIREFOX_WORKERS`      | `playwright.config.ts`, `bin/ci`                             | Positive integer passed to Firefox Playwright project when set           |
| `VITEST_MAX_WORKERS`           | `bin/test`, `bin/ci`, `bin/coverage-report`, Vitest          | Forwarded to child Vitest invocations locally when unset                 |
| `LILY_BROWSER_SMOKE`           | Svelte/React `vitest.browser.config.ts`, `bin/ci --with-e2e` | When `"1"`, filters browser smoke tests to Chromium only                 |
| `LILY_E2E_PORT`                | `shared/e2e-port.ts`                                         | Port in `1..65535`; inherited across Playwright workers                  |
| `LILY_CI_ALLOW_CONSUMER_SMOKE` | `bin/ci`                                                     | Must equal `"1"` to permit destructive `consumer-smoke` outside `CI`     |

---

## Measured Baselines and Maintenance Guardrails (2026-12-18)

Measured on a 16-core Apple Silicon Mac using `/usr/bin/time -p`:

- `bin/test` baseline (prior): **764.6 s (12m 44s)**, load average **43.3**
- `bin/test --smoke`: **3.47 s** (`0.53 s` user, `1.19 s` sys); also **2.18 s** minimal run
- `bin/ci --smoke`: **14.27 s** (`7.78 s` user, `3.77 s` sys); also **13.35 s** minimal run
- `bin/test` (warm `.ci/test-cache/`): **16.81 s** (`8.95 s` user, `6.25 s` sys) — **45.5x faster**
- `bin/test --changed`: **16.59 s** (`9.15 s` user, `7.35 s` sys)
- `bin/test` (cold parallel, populating cache): **118.67 s** (`193.34 s` user, `57.72 s` sys) — **6.4x faster**
- `bin/test --no-cache`: **183.01 s** (`199.78 s` user, `65.78 s` sys); also **138.28 s** run — **4.2x–5.5x faster**
- `bin/check-theme-entries.test`: **16.20 s** (down from **133.3 s**)
- `bin/sync-site-component-docs --check`: **1.12 s** (down from **12.31 s**)

**Guardrails when adding new verification scripts:**

1. Every new check registered in `bin/test` MUST declare an accurate `watch` matcher covering both the script itself and all repository inputs it reads.
2. Any new script creating temporary source files inside package directories (`.docs-check/`, etc.) MUST clean them up reliably on any exit and run in isolated waves (`wave: 1` vs `wave: 2`) away from repository-wide scanners (`bin/check-crypto-inventory`).
3. New scripts MUST NOT invoke unpruned `find` or unexcluded `git grep --untracked` without excluding `.claude/`, `node_modules/`, and build output folders.

---

## Self-Tests and Verification Suites

Four automated regression test suites guard these contracts directly:

1. [`bin/ci.test`](../../../bin/ci.test) exercises Git comparisons, stage ordering, targeted unit tests, optional Chromium dispatch, runner failures and receipt checks in a scratch repository. It also checks the helper package listing and coverage CLI.
2. [`bin/commit-if-green.test`](../../../bin/commit-if-green.test) — proves Prettier failure blocking, `bin/test` failure blocking, staged-path isolation in a dirty tree, `--no-coverage` / default fast commit pass without invoking slow `coverage-floor`, and clean commit behavior. Registered inside `bin/test`.
3. [`bin/check-theme-entries.test`](../../../bin/check-theme-entries.test) — exercises clean pass plus all 9 failure modes (`cases 1..9`) in parallel isolated scratch directories.
4. [`shared/e2e-port.test.ts`](../../../shared/e2e-port.test.ts) — exercises `e2ePort`, `e2eURL`, and `e2eWorkers` (including CI passthrough, `LILY_CI_WORKERS` validation, core-fraction clamping, and high-load halving) with **100% Stmts / Branch / Funcs / Lines** V8 coverage.

---

## Acceptance Criteria

- [x] `bin/test --smoke` and `bin/ci --smoke` fail fast on structural, catalog, and lint regressions in seconds without booting compilers or browsers.
- [x] `bin/test --changed` and `bin/ci --changed` scope both verification gates and unit/WDIO/Blazor tests to modified files and packages, with optional `--with-e2e` Chromium-only smoke.
- [x] Default `bin/test` executes checks in bounded parallel waves backed by `.ci/test-cache/` locally while `CI`, `GITHUB_ACTIONS`, and `--no-cache` bypass cache completely.
- [x] All `find` and `git grep --untracked` / `git status` paths exclude `.claude/` worktrees (`:(exclude).claude`).
- [x] Playwright (`e2eWorkers()`), Vitest (`maxWorkers: "25%"`), Vitest browser smoke (`LILY_BROWSER_SMOKE=1`), `WDIO` (`maxInstances`), `bin/ci`, and `bin/coverage-report` enforce load-aware local concurrency caps while leaving `CI` unchanged.
- [x] `bin/ci --remote [--watch] [--dispatch]` and `workflow_dispatch` in `.github/workflows/ci.yml` defer full cross-framework and cross-browser runs to free public GitHub Actions runners.
- [x] `bin/ci --verify-receipt` rejects empty `steps: []` receipts and accepts clean `HEAD` commits verified passing by `bin/check-ci-green`.
- [x] `bin/commit-if-green` runs targeted `vitest related` unit smoke on `shared/` and Svelte headless changes while deferring multi-suite `coverage-floor` checks to CI unless `--coverage` is passed.
- [x] All self-tests (`bin/ci.test`, `bin/commit-if-green.test`, `bin/check-theme-entries.test`, `shared/e2e-port.test.ts`) and repository invariants (`check-counts`, `check-generated-files`, `check-crypto-inventory`, `generate-browser-support --check`, `generate-core --check`, `check-links`, `sync --check`, `sync-shared-modules --check`) pass.

---

## Related Topics

- [Testing (`spec/testing`)](../../testing/index.md) — unit, browser, accessibility, responsive, and e2e test suites across frameworks.
- [Local CI/CD (`spec/local-ci`)](../../local-ci/index.md) — local gate architecture, free GitHub Actions baseline, and receipt design.
- [Tooling (`spec/tooling`)](../../tooling/index.md) — `bin/` verification, generator, sync, and release scripts.
- [Documentation: Testing Improvements (`docs/tests/improvements`)](../../../docs/tests/improvements/index.md) — contributor-facing explanation, recipes, and benchmark walkthrough.

## Sources

- [`bin/test`](../../../bin/test), [`bin/ci`](../../../bin/ci), [`bin/ci.test`](../../../bin/ci.test), [`bin/commit-if-green`](../../../bin/commit-if-green), [`bin/commit-if-green.test`](../../../bin/commit-if-green.test), [`bin/coverage-report`](../../../bin/coverage-report)
- [`shared/e2e-port.ts`](../../../shared/e2e-port.ts), [`shared/e2e-port.test.ts`](../../../shared/e2e-port.test.ts), [`shared/vitest.config.ts`](../../../shared/vitest.config.ts)
- [`.github/workflows/ci.yml`](../../../.github/workflows/ci.yml), [`Makefile`](../../../Makefile), [`AGENTS/tools.md`](../../../AGENTS/tools.md)
- [`docs/ci-job-durations.md`](../../../docs/ci-job-durations.md), [`docs/releasing.md`](../../../docs/releasing.md), [`CHANGELOG.md`](../../../CHANGELOG.md)

---

Lily™ and Lily Design System™ are trademarks.
