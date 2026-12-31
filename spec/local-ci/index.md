# Local CI/CD (planned work)

## Summary

An assessment, written 2026-11-04, of how much of Lily's verification and release can run on the maintainer's own machine
instead of on GitHub Actions, with ten proposals. The finding is narrower than the question. Lily's repository is public, so
GitHub-hosted runners are free for it; the cost worry does not apply today. The reliability worry does, but the evidence read
so far points at the repository's own workflow and tests, not at GitHub. Local CI is still worth building, for three other
reasons: pushes are fast and CI-red is caught before them, the work does not depend on one forge, and publishing is already
a local act. Tasks: [tasks.md Phase 24](../../tasks.md#phase-24--local-cicd-2026-11-04). Plan:
[plan.md § Phase 24](../../plan.md#phase-24--local-cicd-2026-11-04).

## Scope

### In scope

What runs where today, what it costs, what is red and why, the realistic options, and a recommended order.

### Explicitly out of scope

- Moving the repository off GitHub. Source hosting stays on GitHub, GitLab and CodeFloe ([architecture](../architecture/index.md)).
- Replacing OIDC trusted publishing ([trusted-publishing](../trusted-publishing/index.md)); that needs a CI identity.
- Any paid service. Every option below is free or self-hosted.

## What runs where today (measured 2026-11-04)

| Fact                                                                                                                                                                                                                                           | Source                               |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| The repository is public.                                                                                                                                                                                                                      | `gh repo view`                       |
| One workflow file, `.github/workflows/ci.yml` (589 lines, 13 jobs, four of them matrices), and a tag-gated `publish.yml`. No GitLab or CodeFloe pipeline exists.                                                                               | the files                            |
| The 13 jobs: `verify`, `lint`, `helper-packages`, `headless`, `html-headless`, `dotnet-tests`, `dotnet-helper-packages`, `example-smoke`, `eleventy-example`, `alpine-examples`, `consumer-smoke`, `shadcn-registry`, `spell-check`.           | `ci.yml`                             |
| Triggers: every push to `main` and every pull request to `main`. A `concurrency` group cancels a superseded run, every job has a `timeout-minutes`, and a push runs only the jobs its change needs (`bin/affected-jobs`, P85-T28, 2026-12-31). | `ci.yml`                             |
| Wall time of a run: 14 to 23 minutes (the 13 job definitions expand through four matrices).                                                                                                                                                    | `gh run list`, last 7 runs           |
| Of the last 200 `CI` runs (since 2026-10-18), 188 failed and 10 passed. The last green run was `cff2dbc9b` on 2026-10-18; the first failure after it (`6a27fce73`) was the spell check alone. Red has been the normal state for 17 days.       | `gh run list`, 2026-11-04            |
| No git hooks are installed in the working copy, and `core.hooksPath` is unset. Nothing runs before a push.                                                                                                                                     | `.git/hooks`, `git config`           |
| Docker is installed locally; `act`, `gitlab-ci-local` and `lefthook` are not.                                                                                                                                                                  | `which`                              |
| Publishing is already local: `bin/publish-helpers` and `bin/publish-headless` run on the maintainer's machine (no `NPM_TOKEN` in CI); CI's `publish.yml` is a dry run unless dispatched with `real`.                                           | [releasing](../../docs/releasing.md) |

### Why CI is red (one run read in detail, 2026-11-04)

Run on `9c7b13299`: 17 jobs failed. The logs of the next run, on `49e29d7be`, were read; three causes account for what was read there:

- **Playwright browsers not installed.** Two example-app jobs fail with `browserType.launch: Executable doesn't exist` for
  Firefox and WebKit. The workflow installs only Chromium (`playwright install --with-deps chromium`), while the Playwright
  configs now also run a cross-engine set in Firefox and WebKit ([tasks.md P18-T1](../../tasks.md)). The log holds 975 such launch errors.
- **A type error in one helper's test config:** `vitest.config.ts(1,36): Cannot find module 'node:url'` in the Web Components The cause: on a laptop the repo-root `node_modules` supplies `@types/node` to every package, so the check passes there; CI installs per package, so it fails. A clean-room run (proposal 6) would have caught it; 47 packages now exclude the config files from `tsc --noEmit`.
  helper packages job.
- **`cspell`** failed in the spell check job (reason not read).

The other failed jobs were not read.

The history matters more than the causes. The first failure after the last green run was one job, `cspell`, caused by names such as Forgejo, Rawline and CNIC missing from `.cspell/project-words.txt`. A red `CI` stayed red for 17 days, so each later breakage (the browsers, the `node:url` typing) landed unseen under a status that already said failed. A gate that is allowed to stay red teaches everyone to ignore it, which is the argument for a local gate that is checked before the push, and for making CI red a stop-the-line event. These are repository defects, found by CI doing its job, not GitHub outages. A local
gate would have caught the first two before they were pushed.

## What GitHub costs today (verified from GitHub's own page, 2026-11-04)

- GitHub states Actions "will remain free for public repositories" ([GitHub, 2026 pricing changes](https://github.com/resources/insights/2026-pricing-changes-for-github-actions)). Lily's CI cost is therefore zero minutes billed.
- Hosted-runner prices were cut by up to 39 percent on 2026-01-01, with a $0.002 per minute platform charge built in. That affects private repositories and larger runners.
- A $0.002 per minute charge on **self-hosted** runners, planned for 2026-03-01, was postponed on 2025-12-15 "to take time to re-evaluate our approach", with no new date. Secondary sources disagree on whether it is dead; it is not scheduled. A plan that depends on free self-hosted runners should record that risk.
- Not verified: Dependabot update runs also appear in `gh run list`; for a public repository they should be free too.

## Options assessed

Scored for Lily: three forges receive every push, only GitHub has a pipeline, the maintainer has one Apple Silicon Mac with
Docker, and the stack is pnpm, .NET, Playwright and Node.

| Option                                       | What it is                                                                                                                                                                                  | Verdict                                                                                                                                                                                                                                                                                                                                     |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A. A tiered local gate script (`bin/ci`)** | Plain shell. Tier 1 (seconds) is the parts of `bin/test` that need no install; tier 2 (minutes) adds the headless suites; tier 3 is everything CI does. Each CI job maps to one named step. | **Do first.** No new dependency, works the same on every forge, and CI can call the same script so there is one definition.                                                                                                                                                                                                                 |
| **B. Committed git hooks**                   | `.githooks/pre-push` running tier 1, enabled by `git config core.hooksPath .githooks` (set up by a `bin/` script).                                                                          | **Do with A.** No dependency. A hook is advisory (`--no-verify` skips it), so CI stays the backstop.                                                                                                                                                                                                                                        |
| **C. `act`**                                 | Runs the existing workflow YAML in Docker on the laptop.                                                                                                                                    | **Trial for debugging single jobs, not as the gate.** Secondary sources report gaps (concurrency, parts of the `github` context, `workflow_dispatch` inputs, service containers) and workflows that pass in `act` and fail on GitHub. On Apple Silicon Linux jobs run as arm64 unless forced to amd64. Not verified against its repository. |
| **D. Self-hosted GitHub runner on the Mac**  | The maintainer's machine registers as a runner; the same YAML runs there.                                                                                                                   | **Defer.** Free today, but the postponed fee is a live risk, the machine must be on, and GitHub warns against self-hosted runners on **public** repositories because a pull request from a fork can run code on the host. Only safe if limited to `push` on `main`.                                                                         |
| **E. Woodpecker CI on Codeberg**             | Codeberg's hosted CI, by request form, reviewed by a volunteer.                                                                                                                             | **Ask, but do not depend on it.** Codeberg says it is "provided as-is and might break at any time", `linux/amd64` only, usage must be reasonable. Needs a new `.woodpecker/` pipeline. Free of GitHub, not free of fragility.                                                                                                               |
| **F. Forgejo Actions on Codeberg**           | The same workflow syntax, on a runner you provide (Codeberg's own hosted runners are "limited" and in open alpha).                                                                          | **Interesting.** The YAML is largely portable, so one definition could serve both forges. Needs hardware, which is the maintainer's machine or a cheap VM. Compatibility with Lily's 13 jobs is untested.                                                                                                                                   |
| **G. GitLab CI**                             | A `.gitlab-ci.yml` on the mirror. GitLab for Open Source reportedly gives Ultimate and 50,000 minutes a month, at a 0.5 cost factor for public projects.                                    | **Not worth a second dialect.** Reported figures are older secondary sources, unverified for 2026, and the benefit applies to a whole namespace. `gitlab-ci-local` runs these pipelines locally but only helps if the pipeline exists.                                                                                                      |
| **H. Dagger, Earthly, Nix**                  | A new pipeline language or build system, portable across runners.                                                                                                                           | **Reject for now.** Rewrites 13 jobs into a new model for no problem Lily has. (Earthly's current status was not found; do not assume.)                                                                                                                                                                                                     |
| **I. A macOS VM (Tart)**                     | Apple Silicon macOS and Linux VMs for CI.                                                                                                                                                   | **Not needed.** Nothing in Lily is macOS-specific.                                                                                                                                                                                                                                                                                          |

## Proposals

### 1. Make CI green before anything else

Local CI cannot replace a red one. Install Firefox and WebKit where the Playwright configs need them, fix the
`node:url` typing in the Web Components helper `vitest.config.ts`, and read the remaining failures. Until the last green
commit is known, no gate can say what "passing" means. Check: a push to `main` produces a green `CI` run.

### 2. One gate script with tiers: `bin/ci`

`bin/ci --fast | --full | --job <name> | --list`. Each CI job becomes one function with the same commands the YAML runs;
`ci.yml` then calls `bin/ci --job <name>`, so the YAML shrinks to setup (checkout, Node, pnpm, .NET, Playwright) plus one
line. The local run and the GitHub run cannot drift. The script prints a table of step, result and seconds. Check: the
`--list` output names all 13 jobs, and `ci.yml` contains no command that `bin/ci` lacks.

_Built 2026-11-10 (tasks.md P24-T2)._ The YAML keeps checkout, the Node, pnpm and .NET setup, the caches, the Playwright
browser installs (with the app install they need first) and `consumer-smoke`'s runner clean-up; every other command is in
`bin/ci`. Each step runs in a fresh `bash -e`, because a step called as `step ... || failed=1` would otherwise ignore
`set -e` and fail only on its last command. `--fast` is the install-free part of `verify` plus the Alpine generator check;
it is not split out of `bin/test`, which stays one script. Locally, `consumer-smoke` refuses to run unless `CI` or
`LILY_CI_ALLOW_CONSUMER_SMOKE=1` is set, because it runs `npm install` inside pnpm projects and then deletes their
`node_modules`; run it in a fresh worktree (`bin/ci --clean`, proposal 6).

### What sets the length of a run (measured 2026-12-28)

A full run has about 60 jobs and 4 hours of job time, on at most 20 runners at once. Once started, it lasts as long as its
longest job; a push made meanwhile waits for it first (`main` never cancels a started run). The longest were the Nunjucks
example app's two Playwright shards (13 and 22 minutes) and `consumer-smoke` (18 to 20 minutes), so (tasks.md P85-T29):

- `eleventy-example` runs in four parts split by browser, because `--shard` alone filled shards in project order and gave
  one every Firefox and WebKit test. `bin/ci.test` fails when a Playwright project has no part.
- `consumer-smoke` installs and builds its 187 packages with `bin/build-packages`, several at once, a package only after
  the siblings it needs, instead of one at a time (15 of its 18 minutes).

The first run after those two changes: `consumer-smoke` took 10 minutes and the slowest Nunjucks part 14. The longest job
was then lint, at 22 minutes on a slow runner (10 to 13 usually), 4 to 11 of them Prettier, so its cache file is now kept
between runs (on the maintainer's machine, 157 seconds without it and 30 with it). With those, the SvelteKit smoke was the
longest, at about 15 minutes, so its two Playwright commands, the cross-browser specs and axe on every component page, run
on two runners.

Playwright's browsers are cached in the example-app jobs, and NuGet packages in the two `dotnet test` jobs. The lint,
coverage-floor and Blazor axe jobs restore NuGet packages uncached; none of them is near the longest.

### 3. A pre-push hook for tier 1

`.githooks/pre-push` runs `bin/ci --fast`: the parts of `bin/test` that need no install (required files, generated-file
drift checks, links, spell check), to be split out of `bin/test` as a flag. Enabled by `bin/setup-hooks`. A hook can be skipped, so it prevents mistakes, not misconduct. Check: a
deliberately stale generated file stops a push.

_Built 2026-11-10 (tasks.md P24-T3)._ `.githooks/pre-push` and `bin/setup-hooks` (opt-in: it sets `core.hooksPath`, `--undo`
removes it). The hook skips a push that only deletes branches. It runs `bin/ci --fast`, about a minute and a half, not a
separate flag of `bin/test`.

_Extended 2026-12-31 (tasks.md P85-T27)._ The hook then runs `bin/check-push`: Prettier on the files the push changes, the root `lint` script (about ten seconds with its cache) when it covers one of them, and the server-render
and browser tests of a catalog whose components change. Both used to fail only on GitHub.

### 4. Cheaper GitHub runs, whatever else happens

Add `concurrency: { group: ci-${{ github.ref }}, cancel-in-progress: true }`, `timeout-minutes` on every job, and `paths`
filters so a Markdown-only commit skips the matrices. This does not need any local tooling and removes the stacked runs seen
2026-11-04 (six within an hour). Check: two quick pushes leave one run.

_Done 2026-11-09 (P24-T4)._ Not with `paths` filters: a workflow-level filter skips `verify` too, and a skipped workflow
leaves a required check pending. Instead a `changes` job diffs the push (or the pull request against its base) and the
test jobs run only when a file other than `*.md` changed; skipped jobs report "skipped". `verify`, `eslint` (its
`format:check` reads Markdown) and `spell-check` always run. The timeouts are about three times each job's duration in
the last green run on `main` (Nunjucks Playwright 31 minutes, so 60; spell check 1, so 10).

### 5. A receipt for the local run

`bin/ci --full` writes `.ci/receipt.json`: the commit SHA, the tree state (clean or not), each job's result and duration,
tool versions and the date. It is not committed. `bin/publish-helpers` and `bin/publish-headless` refuse a real publish
unless a receipt for the same SHA exists, clean and all green. This makes the existing local publish step safer without
needing CI. A receipt is self-asserted, so it proves discipline, not integrity. Check: a publish on a dirty tree or a
different SHA refuses.

_2026-12-24 (P98-T1):_ the receipt also holds `units`, every job the run was meant to finish with its exit status (`missing` when it
left none or recorded no step), the two installs, and `exit`, the run's own exit status. `clean` holds only when the tree was clean
and at the same commit from start to finish. `--full` deletes the old receipt when it starts and writes the new one whole. The gate
refuses a receipt it cannot read, one in the older format, and one with no `consumer-smoke` result.

_2026-11-30 (P1-1):_ `LILY_PUBLISH_WITHOUT_RECEIPT` was removed so `bin/ci --verify-receipt` has no bypass, and real npm/NuGet publishes now run exclusively via `.github/workflows/publish.yml` inside the human-approved `production` environment with OIDC Trusted Publishing and `--provenance` (`bin/publish-headless`, `bin/publish-helpers`, and `bin/release --publish` refuse real pushes outside GitHub Actions; local use is `--dry-run` and `--plan`).
_2026-11-25 (P48-T6):_ a `--full` run skips `consumer-smoke`, so the gate also needs its pass for the same commit: a local run of
`LILY_CI_ALLOW_CONSUMER_SMOKE=1 bin/ci --job consumer-smoke` from a clean tree, recorded in the git directory all worktrees share,
or GitHub's job succeeding (a skipped one does not count). It says which. A Markdown-only push skips the test matrices on GitHub
only when CI passed on the commit before it.
_2026-12-31 (P85-T28):_ `bin/affected-jobs` replaced that rule. GitHub's first job asks it which jobs the change needs: those of each
changed subproject and of every subproject that uses it, by manifest (`subprojects.tsv`) or by a path in its code. The change is
measured from the last commit on `main` whose CI passed, so a failed or replaced run leaves nothing untested. Whatever it does not
recognise needs everything, and so do a changed package version, a run by hand and the weekly run on Sunday. A publish still
needs a run that skipped nothing (`bin/check-ci-green`).

### 6. A clean-room mode

The most common local-versus-CI difference is state on the maintainer's machine. `bin/ci --clean` runs the full gate in a
fresh `git worktree` of `HEAD` with no `node_modules` carried over, in a container for the Linux jobs
(`--platform linux/amd64`, since Codeberg's runner and GitHub's are amd64). This session showed why: a worktree without the
dependencies fails `bin/test` in `bin/generate-site-pages`, which a laptop checkout hides. Check: the clean run fails on a
missing lockfile entry that a normal run does not notice.

Built, the worktree half (2026-11-21). `bin/ci --clean [mode]` runs `--full` by default, or any mode (`--clean --job verify`,
`--clean --fast`) in a fresh worktree of `HEAD`, and removes the worktree on any exit, Ctrl-C included; the first version left
a stale worktree registered after an interrupted run. The first clean runs found:

- **No lockfile gap.** Installed from the root and docs-site lockfiles alone (`pnpm install --frozen-lockfile`, as the
  `verify` job does), `bin/test` passes in the bare tree, so the 2026-11-04 `MODULE_NOT_FOUND` was a missing install, not a
  missing dependency.
- **Misleading messages.** With no install, `bin/test` said `docs/framework-comparison.md` and the Bootstrap migration were
  stale and the generator goldens differed, when the checks could not run (they use the root Prettier and the site's
  `marked`). They now fail saying which install is missing.
- **`--fast` was not install-free.** Its Alpine generator step needs the root Prettier; it now skips, as `bin/test` does, when
  the root is not installed, and the lint job still runs it. `bin/test` inside `--fast` needs the root and docs-site installs.

Built, the container half (2026-12-26). `bin/ci --clean --container` (alias `bin/ci --container`) builds the root
[`Containerfile`](../../Containerfile) (`ci` and `ci-browsers` targets) with rootless Podman on `--platform linux/amd64` by
default, mounts the repository's `.git` directory read-only at `/host-git`, clones `HEAD` onto native Linux `/work`, and runs
`./bin/ci` with no host `node_modules` or dirty working-tree files carried over. Full design, target matrix, multi-session
host safety rules, and the missing-lockfile bite test: [containerization-with-podman](../containerization-with-podman/index.md).

### 7. A decision on a second forge's CI

**The mirror moved (2026-12-23).** Lily's Forgejo mirror is now on CodeFloe, not Codeberg. Proposals E and F above, and
their sources, describe Codeberg's own service; what CI CodeFloe offers has not been checked. Read the step below with that
in mind.

Ask Codeberg for Woodpecker access (proposal E) and try a Forgejo runner on the Mac (F) with `ci.yml` unchanged. If the
workflow runs unmodified, the repository has two independent pipelines from one file. Maintainer decision: whether any
second pipeline is worth the upkeep. Check: one job runs green on a Forgejo runner.

### 8. A trial of `act`

For one job at a time when debugging workflow YAML. Record what does not work. Do not make it a gate. Check: the notes list
the failures found, with the job.

### 9. Measure before optimising

Record each job's duration and its cache hit rate from `gh run list` for a month. The 13 jobs install the same dependencies
many times; a shared cache or a combined install may save more than any local tool.

### 10. Say what CI is for

Once `bin/ci` exists, CI's job is to prove the **clean-room** result for an outside observer and to hold the OIDC identity
for publishing. Everything else is the maintainer's gate. State this in [tooling](../tooling/index.md) and
[releasing](../../docs/releasing.md).

## Troubleshooting: Firefox exits at startup on macOS (2026-11-14, fixed 2026-11-15)

Symptom: every `[firefox]` Playwright test fails in 0 ms with `browserType.launch: Failed to launch the browser process`, the
process exiting with code 1, so `bin/ci --full` cannot write a green receipt. Run the binary by hand and it prints
`Could not find profile folder.`

Cause: [microsoft/playwright#42768](https://github.com/microsoft/playwright/issues/42768). Playwright's Firefox was branded plain
"Firefox" by "Mozilla", so it shared the installed Firefox's `~/Library/Application Support/Firefox` and read it at startup, even
when given a profile of its own. macOS 27 protects that folder from other apps, and judges the request by the app that started the
tests (terminal or coding assistant), so it is refused (`Operation not permitted`). Setting `HOME`, `XRE_PROFILE_PATH` or
`XRE_PROFILE_LOCAL_PATH` does not help.

Fix: Playwright 1.65 or later, whose Firefox (159, build 1572) carries Mozilla's fix from Firefox 158. Every package that depends on
`@playwright/test` is on `^1.65.1`; run `pnpm exec playwright install firefox` in an app after pulling. Not needed any more: Full
Disk Access for the terminal (a broad grant that lets everything run from it read other apps' data), or `CFFIXED_USER_HOME` set to
an empty folder per run (the stop-gap other projects used on 1.64). GitHub's runners were never affected.

## A free port for every Playwright run (2026-11-15)

The 12 Playwright configs used fixed ports (4173 for three of them, 3000 for both React and Nuxt) with `reuseExistingServer`
outside CI. Playwright reuses whatever answers on the URL, so on 2026-11-15 a run tested another project's server: that project
held `127.0.0.1:4173`, Vite's preview quietly took `[::1]:4173`, and Firefox, which reaches `localhost` at `127.0.0.1`, got the
other page (only `[firefox]` failed, with layout errors from a missing theme).

Each config now takes its port from `e2ePort()` in `e2e-port.ts`, a copy of `shared/e2e-port.ts` kept current by
`bin/sync-shared-modules`. It asks the operating system for a free port on `127.0.0.1` once, in the first Playwright process,
and hands it to the workers and the server in `LILY_E2E_PORT`; `baseURL` and the server both use `127.0.0.1`, never
`localhost`. To test a server you started yourself, set `LILY_E2E_PORT` to its port. The manual `pnpm preview` and
`pnpm serve` commands keep their usual ports.

## A faster full run (2026-11-23)

A serial `bin/ci --full` took about 42 minutes (2,525 s of steps). `--full` now runs the jobs as units in lanes and
caches what has not changed:

- **Lanes.** A framework's headless library, helpers and example app share directories, so they run in one lane, one
  after another; lanes (the nine frameworks, the root checks, .NET, the SvelteKit smoke, each accessibility app, the audit)
  run side by side, `LILY_CI_JOBS` at a time (default 3). The root and docs-site installs run once, first. `--serial` keeps
  the old order.
- **A budget per lane.** Four lanes at once drove the load average to 345 on 16 cores and made tests time out, because every tool
  already defaults to about half the cores. Each lane now gets `cores / jobs` workers through `LILY_CI_WORKERS` (Playwright,
  WebDriverIO) and `VITEST_MAX_WORKERS` (Vitest). With three lanes the full run took 1,175 s, 19.6 minutes.
- **A result cache.** A unit that passed is not run again while a hash of the tracked files it reads (its directories,
  `shared/`, the themes, the catalog, `bin/ci`) and the tool versions is unchanged; the receipt says `pass (cached)`. The
  security audit is cached 24 hours and runs its 200 audits side by side. `--no-cache` runs everything.
- **Builds are skipped, tests never are.** A helper or headless build that is unchanged since its last build (and so is
  everything built before it) is not rebuilt; its check and tests always run.
- **The fast tier** (`bin/ci --fast`, the pre-push hook) is not repeated for a tree that already passed it.
- **Lint caches.** `pnpm lint` and `pnpm format:check` keep ESLint and Prettier caches.

Coverage is the same: no test, browser or sweep was removed, and a cached unit is replayed only when nothing it reads changed.

## Smoke-first, changed-only, and remote-deferred testing (2026-12-18)

A baseline `bin/test` run on a 16-core Mac reached **764.6 s (12m 44s)** and load average **43.3**. Five local bottlenecks caused most of that cost: unpruned `find` and `git grep --untracked` walks traversing agent worktrees under `.claude/worktrees/`, per-component shell subshells and thousands of small process forks, serial execution of independent checks, uncached `prettier.resolveConfig` calls in the Alpine generator (`generate-components.mjs`), and serial Vite builds inside `bin/check-theme-entries.test`.

Local verification now uses four tiers, leaving full uncached cross-framework and cross-browser sweeps to free public GitHub Actions runners:

- **Smoke-first (`bin/test --smoke`, `bin/ci --smoke`, `make test-smoke`).** Runs the fast structural and catalog checks (`test_structure_fast()` in Node) so broken files, missing docs, or catalog drift fail in seconds before heavier tools start.
- **Changed-only (`bin/test --changed`, `bin/ci --changed [--base R] [--with-e2e]`, `make test-changed`).** Fails fast on smoke and path-scoped lint, runs only the checks relevant to modified paths, and scopes framework suites to `vitest related`, WebdriverIO `--spec`, `dotnet test --filter`, and optional Chromium-only browser smoke (`LILY_BROWSER_SMOKE=1`).
- **Cached parallel full gate (`bin/test`, `bin/test --no-cache`).** Runs `bin/test` checks in bounded parallel waves (`LILY_TEST_JOBS`) backed by content-addressed cache entries in `.ci/test-cache/` keyed over tracked file hashes and dirty working-tree OIDs. Both `CI=true` runners and `--no-cache` bypass the cache so CI always runs every check from scratch.
- **Remote deferral (`bin/ci --remote [--watch] [--dispatch]`, `make test-remote`).** `.github/workflows/ci.yml` includes `workflow_dispatch`, letting maintainers check, watch, or manually trigger full remote CI without burning local CPU. `bin/ci --verify-receipt` rejects empty `steps: []` receipts and accepts either a complete local `.ci/receipt.json` + `consumer-smoke` pass or a clean `HEAD` verified by `bin/check-ci-green`.
- **Load-aware local worker throttling and fast commits.** `e2eWorkers()` in `shared/e2e-port.ts` (Playwright), `maxWorkers: "25%"` in local Vitest configs, `LILY_BROWSER_SMOKE=1`, WebdriverIO `maxInstances` caps, and `bin/coverage-report --only` bound local CPU saturation while leaving `CI` runs unchanged. `bin/commit-if-green` runs Prettier `--check`, targeted `vitest related` smoke when `shared/` or Svelte headless files are committed, and `bin/test` by default, deferring full `coverage-floor` runs to CI unless `--coverage` is passed.

## Swift and Kotlin (2026-12-28)

`.github/workflows/mobile.yml` runs `bin/ci --job swift` (on macOS: every product's tests, and `LilyCore` at 100% of lines and
regions) and `bin/ci --job kotlin` (on Linux: `./gradlew build koverVerify`, 100% of lines). It is a workflow of its own,
filtered by path, so that a web change starts no macOS runner. Neither job is in `bin/ci --full`: they need Xcode, or a JDK and
the Android SDK. `bin/ci` needs bash 4 or later, so the macOS job installs Homebrew's. A third job, `swift-linux`, tests
`LilyCore` in the official Swift container; on Linux the package's manifest leaves out the SwiftUI products.

## What is not adopted

- **A paid CI service or larger runners.** No problem measured needs them.
- **Making a local hook mandatory.** Hooks are skippable; the receipt and CI are the controls.
- **A self-hosted runner on a public repository for pull requests.** Fork-PR code execution on the maintainer's machine is the main risk.
- **A new pipeline language (Dagger, Earthly, Nix).** See option H.

## Limits of this review

- The web sources were search results and two fetched pages (GitHub's pricing page, Codeberg's CI page) on 2026-11-04. The `act`, GitLab and Dagger notes come from secondary sources and are marked as such; check the project pages before relying on them.
- Only one failed run's logs were read, and only three of its causes.
- Job durations are wall time from the run list, not per-job billing minutes.

## Acceptance criteria

- [ ] `CI` is green on `main` (proposal 1). _(2026-11-24: not once that day; causes in [quality-review](../quality-review/index.md).)_
- [ ] `bin/ci --list` names every CI job and `ci.yml` calls it (proposal 2).
- [ ] A pre-push hook runs tier 1, enabled by one script (proposal 3).
- [ ] CI cancels superseded runs and skips docs-only changes (proposal 4).
- [ ] A real publish refuses without a green receipt for the same SHA (proposal 5).

## Related topics

- [tooling](../tooling/index.md) — the `bin/` scripts and `bin/test`
- [containerization-with-podman](../containerization-with-podman/index.md) — rootless Podman clean-room Linux CI container
- [trusted-publishing](../trusted-publishing/index.md) — why publishing needs a CI identity
- [testing](../testing/index.md) — the suites CI runs
- [dependabot](../dependabot/index.md) — the other source of workflow runs

## Sources

- [GitHub: 2026 pricing changes for GitHub Actions](https://github.com/resources/insights/2026-pricing-changes-for-github-actions)
- [GitHub changelog, 2025-12-16](https://github.blog/changelog/2025-12-16-coming-soon-simpler-pricing-and-a-better-experience-for-github-actions/)
- [The Register: GitHub walks back plan to charge for self-hosted runners](https://www.theregister.com/2025/12/17/github_charge_dev_own_hardware/)
- [Codeberg: CI](https://docs.codeberg.org/ci/), [Using Forgejo Actions (self-hosted)](https://docs.codeberg.org/ci/actions/)
- [nektos/act](https://github.com/nektos/act) (limits from secondary write-ups), [gitlab-ci-local](https://github.com/firecow/gitlab-ci-local), [Tart](https://github.com/cirruslabs/tart)
- [GitLab for Open Source compute minutes](https://sources.debian.org/src/gitlab/17.6.5-19/doc/ci/pipelines/compute_minutes.md) (older documentation)
- Lily: [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml), [`publish.yml`](../../.github/workflows/publish.yml), [`bin/test`](../../bin/test)

---

Lily™ and Lily Design System™ are trademarks.
