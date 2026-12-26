# Containerization with Podman

> Lily Design System™ specification — topic doc. All topics: [spec index](../index.md).

## Summary

Clean-room Linux CI execution for Lily Design System using rootless Podman and a multi-stage root [`Containerfile`](../../Containerfile) (`--platform linux/amd64` by default). It completes the container half of [local-ci](../local-ci/index.md#6-a-clean-room-mode) (`tasks.md` `P24-T6`), giving maintainers reproducible Linux/amd64 verification that isolates `HEAD` from host `node_modules`, dirty working-tree files, and macOS differences.

## Scope

### In scope

- The root [`Containerfile`](../../Containerfile) with two non-root targets: `ci` (Node 26, pnpm 11, .NET SDK 11.0, and core CLI utilities) and `ci-browsers` (the same toolchain layered over Playwright 1.66 and Ubuntu Noble browser OS libraries).
- The root [`.containerignore`](../../.containerignore) keeping manual build contexts free of `.git`, caches, `node_modules`, and build artifacts.
- `bin/ci --clean --container` (and its `bin/ci --container` shorthand) in [`bin/ci`](../../bin/ci), including target auto-selection, content-hashed image caching, read-only `.git` ingestion, optional persistent package stores, and cleanup traps.
- Regression coverage in [`bin/ci.test`](../../bin/ci.test) and live `linux/amd64` Podman verification.

### Explicitly out of scope

- Replacing GitHub Actions CI or OIDC trusted publishing ([trusted-publishing](../trusted-publishing/index.md)).
- Hosting or serving the docs site or web example apps in production containers.
- Modifying, pruning, or binding host ports alongside unrelated Podman containers on a shared machine.
- Committing a `.ci/receipt.json` from a clean-room container run (the publish gate still requires a receipt from the checkout or green GitHub CI).

## Principles and rules

1. **Podman-first OCI layout.** The root manifest is named `Containerfile` with `.containerignore` and fully qualified registry references (`docker.io/library/...`, `mcr.microsoft.com/...`) so rootless Podman builds cleanly without short-name ambiguity.
2. **Non-root execution.** Both final targets run as unprivileged users (`node` in `ci`, `pwuser` in `ci-browsers`) with writable `/work` and `/var/cache/lily-ci` directories.
3. **`linux/amd64` default parity.** Clean-room container runs default to `--platform linux/amd64` to match GitHub Actions runners (running under AppleHV Rosetta on Apple Silicon). Pass `--platform linux/arm64` or set `LILY_CI_PLATFORM` when native arm64 runs are explicitly wanted.
4. **Hermetic read-only git ingestion.** Host `git worktree` metadata points to absolute host paths and VirtioFS installs are slow. Instead, `bin/ci --clean --container` mounts only the repository's `.git` common directory read-only at `/host-git:ro`, clones it onto native Linux `/work` inside the container, and checks out `HEAD` detached (`LILY_CI_HEAD_SHA`). Zero host `node_modules`, dirty files, or untracked artifacts enter `/work`, and `/host-git` cannot be modified.
5. **Zero-context content-hashed image builds.** `bin/ci` builds images from an empty temporary context directory (`mktemp -d`), tagging each image as `localhost/lily-design-system-ci:<target>-<platform>-<hash>` (first 12 hex characters of the `Containerfile` SHA-1, plus a moving `:<target>-<platform>` alias). Subsequent runs skip `podman build` until `Containerfile` changes or `--rebuild` is passed.
6. **Multi-session host safety.** On a shared developer machine with other Podman workloads running:
   - Never bind host ports (`-p`).
   - Give every run a unique container name (`lily-ci-clean-<pid>-<epoch>`), run with `--rm`, and remove on `EXIT`/`INT`/`TERM` traps.
   - Bound concurrency via `LILY_CI_WORKERS`, `VITEST_MAX_WORKERS`, and `LILY_TEST_JOBS` (default `4` inside containers).
   - Never run `podman system prune`, `podman image prune`, or stop containers owned by other sessions.
7. **Two-target split for speed.** Jobs that never launch a browser use the smaller Debian Bookworm `ci` target; jobs that need Chromium, Firefox, or WebKit use `ci-browsers` (Ubuntu 24.04 Noble). Because `node:26-bookworm-slim` links against Debian 12 `GLIBC_2.36`, copying `/usr/local/bin/node` into Ubuntu Noble (`GLIBC_2.39`) keeps binary compatibility without a second Node install.
8. **Explicit opt-in package-store caching.** By default every container run starts with empty package stores. Passing `--cache-stores` (or `LILY_CI_CONTAINER_CACHE=1`) attaches named Podman volumes `lily-ci-pnpm-store` and `lily-ci-nuget-cache` and sets `pnpm_config_store_dir=/var/cache/lily-ci/pnpm` (the env var pnpm 11 honours for its store path) alongside `NUGET_PACKAGES=/var/cache/lily-ci/nuget`.
9. **Discarded receipts.** `.ci/receipt.json` written inside `/work` vanishes when the ephemeral container exits, preserving the same rule as host `--clean` worktrees.

## Toolchain and stage matrix

| Stage / Target | Base image                                   | User     | Role                                                                                                                                                                                       |
| -------------- | -------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `dotnet-sdk`   | `mcr.microsoft.com/dotnet/sdk:11.0`          | build    | Supplies portable `/usr/share/dotnet` (.NET SDK 11.0)                                                                                                                                      |
| `node-runtime` | `docker.io/library/node:26-bookworm-slim`    | build    | Supplies GLIBC 2.36-compatible Node 26 binary and npm modules for `ci-browsers`                                                                                                            |
| `ci` (default) | `docker.io/library/node:26-bookworm-slim`    | `node`   | Non-browser jobs; includes `bash`, `ca-certificates`, `curl`, `git`, `libicu-dev`, `openssl`, `perl` (`shasum`), `procps`, `python3`, `rsync`, `unzip`, `xz-utils`, pnpm 11, .NET SDK 11.0 |
| `ci-browsers`  | `mcr.microsoft.com/playwright:v1.66.0-noble` | `pwuser` | Browser jobs; adds Node 26, pnpm 11, .NET SDK 11.0, and the same CLI utilities over Playwright 1.66 + OS libs                                                                              |

These versions align with [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) and [node-current-version](../node-current-version/index.md) (`node-version: 26`, `pnpm 11`, `dotnet-version: "11.0.x"`).

## Target selection by `bin/ci` mode

| Invocation                                                                                                                                                                                                                                   | Selected target |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| `--smoke`, `--fast`, `--list`                                                                                                                                                                                                                | `ci`            |
| `--changed` (without `--with-e2e`)                                                                                                                                                                                                           | `ci`            |
| `--changed --with-e2e`                                                                                                                                                                                                                       | `ci-browsers`   |
| `--job verify`, `lint`, `helper-packages`, `shared-tests`, `dotnet-tests`, `dotnet-helper-packages`, `example-unit-tests`, `coverage-floor`, `site-build`, `spell-check`, `consumer-smoke`, `shadcn-registry`, `security-audit`, `tutorials` | `ci`            |
| `--job headless <catalog>` (other than `svelte-headless` or `react-headless`)                                                                                                                                                                | `ci`            |
| `--job headless` (all catalogs, or `svelte-headless` / `react-headless`)                                                                                                                                                                     | `ci-browsers`   |
| `--job html-headless`, `example-smoke`, `accessibility-examples`, `eleventy-example`, `alpine-examples`, `example-browser-suites`, `site-browser-suite`, `lighthouse`                                                                        | `ci-browsers`   |
| `--full` (default when no mode is passed)                                                                                                                                                                                                    | `ci-browsers`   |

Override the auto-selected target with `--target ci` or `--target ci-browsers`.

## Usage

```sh
# Fast structural smoke check in a clean-room linux/amd64 Podman container
bin/ci --clean --container --smoke

# Equivalent shorthand alias
bin/ci --container --smoke

# Run a single CI job with optional persistent pnpm/NuGet volumes
bin/ci --clean --container --cache-stores --job shared-tests
bin/ci --clean --container --cache-stores --job verify
bin/ci --clean --container --cache-stores --job dotnet-tests

# Force native arm64 or force a Containerfile rebuild
bin/ci --container --platform linux/arm64 --job shared-tests
bin/ci --container --rebuild --smoke
```

## Clean-room verification (P24-T6)

Verified on 2026-12-26 against `podman-machine-default` (Podman 6.2.1, rootless, AppleHV with Rosetta, 8 CPUs, 32 GiB RAM):

- **`bin/ci.test`**: passed (`ci.test: OK`), covering host worktree clean-room isolation, Podman flag/target auto-selection, read-only `/host-git:ro` mount, image reuse vs `--rebuild`, `--platform` / `--target` / `--cache-stores`, invalid flag rejection (exit `2`), and warm `node_modules` leak refusal.
- **Image build & toolchain (`localhost/lily-design-system-ci:ci-linux-amd64-1ced0163a644`)**: built cleanly from `Containerfile` with zero-context build. Inside the container: `x86_64`, non-root `node`, Node `v26.15.1`, pnpm `11.29.1`, .NET `11.0.101`, Python `3.11.2`, with `shasum`, `rsync`, `git`, `curl`, and `openssl` present and zero leftover `lily-ci-clean-*` containers after exit.
- **Clean-room `--smoke` (`HEAD` `9fc2561e8b`)**: passed both steps inside `linux/amd64` (`smoke: bin/test --smoke` in 3 s).
- **Clean-room `--job shared-tests` (`HEAD` `9fc2561e8b`)**: `pnpm install --frozen-lockfile` installed 246 packages with lockfile supply-chain verification in 9.5 s; Vitest passed 130/130 test files (3,105 passed, 2 skipped) in 44.34 s (58 s total).
- **Missing-dependency bite test**: in a scratch repository with a warm outer `node_modules/ghost-dep/index.mjs` absent from `package.json`/`pnpm-lock.yaml`, running `./bin/test --smoke` directly exited `0` (warm checkout hid the missing dependency), while `./bin/ci --clean --container --smoke` inside `linux/amd64` Podman failed with `ERR_MODULE_NOT_FOUND` (exit `1`).
- **pnpm 11 store path check**: confirmed `pnpm_config_store_dir=/var/cache/lily-ci/pnpm` routes `pnpm store path` to `/var/cache/lily-ci/pnpm/v11` (whereas `PNPM_STORE_DIR` and `npm_config_store_dir` fall back to `/home/node/.local/share/pnpm/store/v11`). `bin/ci` sets `pnpm_config_store_dir` whenever `--cache-stores` or `LILY_CI_CONTAINER_CACHE=1` is enabled.

## Acceptance criteria

- [x] Root [`Containerfile`](../../Containerfile) and [`.containerignore`](../../.containerignore) define non-root `ci` and `ci-browsers` targets with Node 26, pnpm 11, .NET SDK 11.0, and fully qualified registries.
- [x] `bin/ci --clean --container` (and `bin/ci --container`) clones `HEAD` from a read-only `/host-git:ro` mount onto `/work` with `--platform linux/amd64` default and automatic cleanup traps.
- [x] `bin/ci.test` covers clean-room worktree isolation, container target selection, caching/rebuild flags, invalid combinations, and missing-dependency refusal.
- [x] Live `linux/amd64` Podman build passes `--smoke`, `--job shared-tests`, and the toolchain check with zero leftover containers.
- [x] Missing-dependency bite test passes in the outer warm checkout and fails in the clean-room `linux/amd64` container.
- [ ] On-demand follow-up: build and smoke-test the `ci-browsers` target against a Playwright job (such as `--job example-smoke`) when browser parity debugging is needed locally.

## Related topics

- [local-ci](../local-ci/index.md) — tiered `bin/ci`, pre-push hooks, receipts, and clean-room worktree mode.
- [tooling](../tooling/index.md) — `bin/` scripts and `bin/test`.
- [testing](../testing/index.md) — framework test suites and browser matrices.
- [node-current-version](../node-current-version/index.md) — Node 26 runtime requirement.
- [trusted-publishing](../trusted-publishing/index.md) — why publishing remains in GitHub Actions with OIDC.

## Sources

- [`Containerfile`](../../Containerfile) and [`.containerignore`](../../.containerignore)
- [`bin/ci`](../../bin/ci) and [`bin/ci.test`](../../bin/ci.test)
- [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml)
- [`tasks.md`](../../tasks.md) (`P24-T6`)

---

Lily™ and Lily Design System™ are trademarks.
