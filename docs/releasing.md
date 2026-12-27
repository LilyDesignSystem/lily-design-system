# Releasing Lily Design System™

How versions, tags, changelogs, and the publish pipelines work. The
spec context is [spec/tooling/](../spec/tooling/index.md); the scripts
are [`bin/publish-headless`](../bin/publish-headless) and
[`bin/publish-helpers`](../bin/publish-helpers).

**CI's job** is to prove the **clean-room** result for an outside observer and to hold the OIDC identity for publishing; the maintainer's gate is `bin/ci` (tasks.md P24-T10).

Who may decide a release is ready and trigger a real publish — the maintainer
alone, via the human-approved `production` GitHub Environment in
[`.github/workflows/publish.yml`](../.github/workflows/publish.yml), per
[GOVERNANCE.md](../GOVERNANCE.md) § AI agent publish authority — is a separate
question from what the procedure is. AI agents may prepare releases and run
`--dry-run` checks, never push real packages.

## Releasing in dependency order

`bin/release --plan` lists the npm packages whose local version is not yet on npm, in the order they must go: a package after
every new package it depends on (`svelte-headless`, then `svelte-theme-picker`, then `svelte-picker-bar`), with the script
that publishes each. `bin/release` runs each one's script with `--only` and `--dry-run`, in that order. Real npm and NuGet
publishes run exclusively through [`.github/workflows/publish.yml`](../.github/workflows/publish.yml) (manual
`workflow_dispatch` with `real: true` and human approval in the `production` environment, using OIDC Trusted Publishing and
`--provenance`); `bin/release --publish`, `bin/publish-headless`, and `bin/publish-helpers` refuse real publishes outside
GitHub Actions. After a batch lands on npm, refresh any dependant lockfiles (`pnpm install --lockfile-only`) and run
`bin/check-lockfiles`. A package listed in `bin/release-holds.json` is held
back with its reason.

## Version lines

There is no lockstep version. Each published package owns its line, and
the monorepo has its own (spec §14, currently 0.9.0, tagged `vX.Y.Z`).

| Line                                                                            | Packages                                          | Current in tree (2026-12-10; run `bin/verify-published` for live registry)                                                                         |
| ------------------------------------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Monorepo                                                                        | the canonical catalog + docs, tagged on this repo | 0.9.0                                                                                                                                              |
| svelte / react / vue headless                                                   | npm                                               | 0.16.0 (`-headless-identifiers`: 0.3.0); see [INSTALL.md](../INSTALL.md) for latest vs `next`                                                      |
| angular / web-components headless                                               | npm                                               | 0.18.0 (`-headless-identifiers`: angular 0.4.0, web-components 0.6.0)                                                                              |
| html headless                                                                   | npm                                               | 0.17.0 (`-headless-identifiers`: 0.3.0)                                                                                                            |
| nunjucks headless                                                               | npm                                               | 0.14.0 (`-headless-identifiers`: 0.3.0)                                                                                                            |
| alpine / solid headless                                                         | npm                                               | alpine 0.7.0, solid 0.7.1 (`-headless-identifiers`: 0.3.0)                                                                                         |
| Blazor headless                                                                 | NuGet (`LilyDesignSystem.Blazor.Headless`)        | 0.14.0 (`LilyDesignSystem.Blazor.Headless.Identifiers`: 0.2.0)                                                                                     |
| Helper packages (196 packages across 10 frameworks; `bin/list-helper-packages`) | npm / NuGet, one line each                        | each package's own `CHANGELOG.md` is the record; `bin/verify-published` compares local vs registries; the six Alpine helpers are not yet published |
| `@lilydesignsystem/themes` (added 2026-09-28)                                   | npm                                               | 0.12.0                                                                                                                                             |

**First releases are numbered 0.1.0**, whatever version number the tree
carried internally. A first release numbered higher implies registry
history that never existed. This is settled precedent: the helpers
recorded it at their July 2026 rename reset, and html/angular/nunjucks
headless followed it at their first publish (2026-08-26) even though
their manifests had read 0.2.0/0.1.0 in-tree for months.

## Semver, pre-1.0

Everything is `0.x`: minor versions may break. Two contracts are treated
as breaking whenever they move, and drive the minor bump:

1. **The kebab-case class hooks**, including inner sub-classes
   (`breadcrumb-list-item`). Consumer CSS depends on them.
2. **Each component's keyboard and ARIA contract**, as documented in
   `components/{slug}/AGENTS.md`.

Metadata-only corrections are patch releases with a changelog entry that
says so — 0.3.1 (license expression, repository URLs, description
wording) is the worked example.

## Stability from 1.0 (decided 2026-12-15, tasks.md Phase 87)

A package reaches 1.0.0 only when it can keep this promise; until then it stays 0.x. Svelte goes first: `svelte-headless`,
`svelte-headless-identifiers`, `svelte-record-editor` and the Svelte helpers. Each keeps its own version line.

**The public contract.** From 1.0, a change to any of these needs a major version:

1. The kebab-case class hooks and inner sub-classes (`breadcrumb-list-item`), and the `data-*` attributes a component
   documents.
2. Each component's keyboard and ARIA contract in `components/{slug}/AGENTS.md`: roles, states, names and keys.
3. Props: names, types, defaults and whether one is required. Making a required prop optional, or accepting more types,
   is not breaking; the reverse is.
4. Snippets and slots: names and parameters (`Field`'s `children({ id, describedBy, invalid })`).
5. Events and callbacks: names, arguments and when they fire (`onCommit` once per drag).
6. The package's export paths and exported names, including types.
7. Supported versions: a peer such as Svelte, and the browsers the spec names. Dropping one is breaking.

**Not the contract.** The rendered markup beyond the above (an extra wrapper, attribute order, whitespace outside `<pre>`),
internal modules not exported, test helpers, the docs, and the reference themes, which version on their own line.

**A fix that breaks.** Where the contract is itself an accessibility or clinical-safety defect (a wrong role, an
announcement storm, a conflict hidden before hydration), the fix ships in a minor release, named under **Breaking (safety
fix)** in the changelog, rather than waiting for a major. Every other break waits.

**Deprecation.** Deprecate in a minor release: the old name keeps working, is marked `@deprecated` with its replacement,
and warns once in development. Remove it only in the next major. A deprecated name lives at least 90 days.

**Peers.** A helper's `peerDependencies` range on its headless package names the majors it is tested with
(`^1.0.0`), never an open-ended range: `>=0.4.0 <1.0.0` would refuse 1.0.0.

**Release candidates.** A 1.0.0 is preceded by `1.0.0-rc.N` under `next`, used by at least one real application for
four weeks with no breaking change, before it moves to `latest`.

## Changelogs

- The root [CHANGELOG.md](../CHANGELOG.md) is the canonical record for
  everything, written to explain reasoning, not just list changes.
- A subproject with its own release line keeps its own
  `CHANGELOG.md`; subprojects without one carry a generated stub
  pointing at the root (see
  [spec/special-files-for-public-repos/](../spec/special-files-for-public-repos/index.md)).
- Helper CHANGELOGs preserve pre-rename history under a provenance
  heading rather than deleting it.
- Every published version has a section in its subproject's
  `CHANGELOG.md` (a heading such as `## 0.7.0 — 2026-11-25`), npm and
  NuGet alike: bump the version and write the section in the same commit.
  `bin/check-package-metadata` (in `bin/test`) fails otherwise. A package
  not yet published is listed with a reason in
  `bin/check-package-metadata.changelog-allow.json`, and leaves the list
  with its first release (tasks.md P48-T16). This exception only affects documentation.
  Remove a separate hold in `bin/release-holds.json` when automated publishing and overdue alerts should start.

## Two ways to consume, one source

- **Package consumption**: npm / NuGet, via the version lines above.
  Every package is built and published **from this monorepo** (see
  "Monorepo publishing" below), and names it as its source.
- **Source consumption**: clone the monorepo and use a subproject's
  directory, and the zero-install path — copying markup — needs no artifact
  at all. (Until 2026-10-10 every subproject was also pushed to its own
  public `git subtree` repository; those mirrors were deleted.)

## Monorepo publishing

Since 2026-10-10, publishing to npm and NuGet happens only from this
repository, `LilyDesignSystem/lily-design-system`: the `publish` workflow,
or `bin/publish-headless` / `bin/publish-helpers` run from a checkout of
it. The package
metadata says so:

- every published `package.json` has
  `"repository": { "type": "git", "url": "git+https://github.com/LilyDesignSystem/lily-design-system.git", "directory": "<its subproject directory>" }`,
  so npm's package page links to the right folder of the monorepo, and
  `npm publish --provenance` from `publish.yml` can verify that the
  package came from the repository it names (npm rejects a mismatch with
  E422 — which is why the earlier per-subtree URLs made provenance
  publishing from this workflow impossible);
- every packable `.csproj` has
  `<RepositoryUrl>https://github.com/LilyDesignSystem/lily-design-system</RepositoryUrl>`;
  `dotnet pack` adds the exact commit to the package's `repository`
  element.

[`bin/check-package-metadata`](../bin/check-package-metadata) enforces both;
it runs in `bin/test`, in CI, and as the first step of `publish.yml`.
The npm and NuGet trusted-publisher policies are bound to this
repository and `publish.yml` for the same reason.

Registries get releases; the monorepo's `main` tracks development. A consumer who
needs reproducibility should use packages (whose lockfile-tested
dependency graphs ship with them — lockfiles are always committed,
spec/tooling) or pin a commit.

## Release procedure (monorepo)

1. Land the work; `bin/test` and `bin/check-links` green; CHANGELOG
   section written with the reasoning.
2. Bump spec §14's version and date in the same commit.
3. Annotated tag on that commit: `git tag -a vX.Y.Z <sha> -m "<one-line>"`,
   then `git push origin vX.Y.Z` (origin fans out to GitHub, GitLab,
   and CodeFloe).
4. GitHub Release from the CHANGELOG section:
   `gh release create vX.Y.Z --title "X.Y.Z — <name>" --notes-file <notes> --verify-tag`.
5. `make publish-github-pages` if the docs site changed (the site is the one
   subproject still pushed to a repository of its own).

Retroactive tags v0.2.0–v0.6.0 were created 2026-08-26 against the
identified release commits; earlier history has no tags.

## Release procedure (packages)

1. Bump the package's `package.json` / `.csproj` version and write its
   CHANGELOG entry. The scripts never edit versions.
2. **Dry-run first, always**: `bin/publish-headless --dry-run` /
   `bin/publish-helpers --dry-run`, from a checkout of this monorepo —
   `bin/check-package-metadata` must pass.
3. **Consumer smoke**: `bin/smoke-packages` — packs every npm headless
   library and imports it from a scratch project the way a consumer
   would. This is the gate that would have caught 0.2.0; it also runs
   in CI. Never publish a package whose packed tarball you have not
   imported.
4. **Full CI green**: push the commit to `main` and wait for a complete, unskipped
   `CI` run to succeed. `publish.yml` enforces this via `bin/check-ci-green`,
   which rejects failed, incomplete, or partial/skipped-job runs. Locally,
   `bin/ci --verify-receipt` verifies `.ci/receipt.json` with no environment-variable
   override (`LILY_PUBLISH_WITHOUT_RECEIPT` was removed on 2026-11-30).
5. **Publish via `publish.yml` only**: trigger a manual `workflow_dispatch` of
   [`.github/workflows/publish.yml`](../.github/workflows/publish.yml) with
   `real: true` (and optional `target`, `nuget_only`, `only`, or `dist_tag`), then
   approve the deployment in the protected **`production` GitHub Environment**.
   Both npm and NuGet authenticate through OIDC
   [Trusted Publishing](../spec/trusted-publishing/index.md) with
   `NPM_CONFIG_PROVENANCE=true` and zero long-lived registry API keys. Local
   `bin/publish-headless`, `bin/publish-helpers`, and `bin/release --publish`
   refuse real pushes outside GitHub Actions so no unattested package can ship.

## Which releases go to `next`

Added 2026-11-22 (tasks.md P42-T10), after two consumers reported that Lily published `svelte-headless` four times in a week, two of
them breaking, while they refuse any version younger than two days. They are always one to three releases behind, and each catch-up
needs a person to name versions. Holding `latest` two days behind was considered and **not adopted**: it would delay every fix for
every consumer to suit one rule. Instead, a risky release is published under the `next` dist-tag first and promoted once it has
settled, so `latest` only ever moves to a version that has already been out for a while.

- **Goes to `next` first:** a breaking release (a removed or renamed component or prop, a package split such as 0.11.0's identifiers
  move), and a release that changes many components at once (a theme rule shared by all 63 themes, a change to a shared module copied
  into every catalog).
- **Goes straight to `latest`:** a fix a consumer is waiting for, a patch, and an additive release (a new component or prop that
  changes nothing that exists).
- **Fewer, larger releases.** Group breaking changes into one release and say so in its changelog, as 0.11.0 did.

```sh
bin/publish-helpers --tag next        # every npm helper package under `next` (NuGet has no dist-tags)
bin/publish-headless --tag next       # the headless libraries under `next`
npm dist-tag add @lilydesignsystem/svelte-headless@0.13.0 latest   # promote one package once it has settled
```

`--tag` takes a lowercase name (`next`, `beta`); `latest` is refused, since it is the default. `bin/test-publish-tag` (in `bin/test`)
checks the option with a fake `npm`, so nothing is published. Consumers who follow `latest` are current without exemptions;
consumers who want the newest ask for `@next`.

## Deprecation policy

A broken published version is **deprecated, never unpublished**: the
registry record stays, and the deprecation message names the defect and
the fixed version. Worked example — the three 0.2.0 headless packages
declared a `main` that was never built; each now carries:

> 0.2.0 is unusable: it declared a main entry (index.js) that was never
> built, so every import fails to resolve. Upgrade to >=0.3.0 …

Deprecations, like releases, get a CHANGELOG entry.

## Kotlin (Maven Central)

The four Kotlin modules (`lily-core`, `lily-compose`, `lily-compose-themes`, `lily-compose-examples`) publish from this monorepo
under the namespace `com.lilydesignsystem` (the Kotlin packages keep their `io.github.lilydesignsystem.*` names); there is no export repository (unlike Swift). One-time setup, by the maintainer:

1. Sign in to the [Central Portal](https://central.sonatype.com) and verify the namespace `com.lilydesignsystem` (a DNS TXT record on `lilydesignsystem.com` holding the verification key the Portal shows).
2. Generate a Portal user token (a username and password pair) for uploads.
3. Create a GPG signing key, publish its public half to a key server, and keep the armoured private key and its passphrase.

Each release:

1. Set the version in `lily-design-system-kotlin/gradle.properties` (`lilyVersion`).
2. `bin/publish-kotlin --dry-run` builds every publication into `lily-design-system-kotlin/build/repo` and checks each POM; it needs no credentials.
3. `bin/ci --full` on the commit to release (outside CI the script refuses without a green receipt for HEAD).
4. Export `CENTRAL_USERNAME`, `CENTRAL_PASSWORD`, `SIGNING_KEY` and `SIGNING_PASSWORD`, then run `bin/publish-kotlin`.
5. The upload lands in a staging deployment; check it in the Portal and release it there. A released version cannot be changed or deleted.

## Credentials

| Registry | Credential                                                                                                                                                                                                                                                                                                                   | Where                                                                                                                                                             |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| npm      | OIDC [Trusted Publishing](../spec/trusted-publishing/index.md) (adopted 2026-11-30) — bound on npmjs.com to `LilyDesignSystem/lily-design-system`, workflow `publish.yml`, environment `production`; `NPM_CONFIG_PROVENANCE=true` enforced; no long-lived `NPM_TOKEN` secret in CI                                           | [`publish.yml`](../.github/workflows/publish.yml) `publish` job (`environment: production`, `id-token: write`); see [MAINTAINERS.md](../MAINTAINERS.md)           |
| NuGet    | OIDC [Trusted Publishing](../spec/trusted-publishing/index.md) (adopted 2026-09) — a `NUGET_USER` secret (the nuget.org username of whoever _created_ the policy — not the organization that owns it, and not an email) plus a policy, owned by the `lilydesignsystem` organization, bound to `publish.yml` and `production` | the `NuGet/login@v1` step in [`publish.yml`](../.github/workflows/publish.yml) `publish` job (`environment: production`); see [MAINTAINERS.md](../MAINTAINERS.md) |

Maven Central (Kotlin) uses a Central Portal user token and a GPG signing key, held by the maintainer and passed as environment variables to `bin/publish-kotlin`; nothing is stored in CI.

Both npm and NuGet now publish exclusively via OIDC Trusted Publishing inside `publish.yml`'s human-approved `production` environment ([spec/trusted-publishing/](../spec/trusted-publishing/index.md)). One-time maintainer setup outside this repository: create the `production` GitHub Environment with Required Reviewers, configure npmjs.com Trusted Publisher policies for `@lilydesignsystem/*` bound to `publish.yml` / `production`, update the nuget.org Trusted Publishing policy to bind to environment `production`, and remove/revoke any retired `NPM_TOKEN`.

A new npm package needs that setup once more: trusted publishing cannot create a package, and a package first published by hand has no trusted publisher until one is added on npmjs.com. Until then npm answers this workflow with ENEEDAUTH (or E404 for a package that does not exist); `bin/publish-helpers` and `bin/publish-headless` skip such a package, publish the rest, and fail at the end with the list (2026-12-16, run 49747234549). To set one up: publish its first version by hand (`npm publish --access public` in its directory, signed in as a maintainer), then on npmjs.com add a trusted publisher for `LilyDesignSystem/lily-design-system`, workflow `publish.yml`, environment `production`.

## A new version can be "not found" for a while

npm's registry and install CDN, and NuGet's index, are eventually consistent. A version that `npm publish` (or the publish workflow) reported as done can answer `404 Not Found` — or `ETARGET: No matching version` from `npm install` — for ten minutes or more, and NuGet's search can lag longer than its direct package URL. This is registry lag, not a failed publish, and not an approval queue:

- Check the publish log first (`+ @lilydesignsystem/svelte-data-grid@0.10.0` for npm, `Your package was pushed.` for NuGet). If that line is there, wait and retry.
- `npm view @lilydesignsystem/<package>@<version> version` is the cheapest check; `npm view <package> versions --json` shows what the registry lists.
- A `409 Conflict` ("already exists") on a retried NuGet push means the first push landed.
- Do not republish the same version; if a publish really failed, bump the patch version.
- A package that depends on a sibling released in the same batch (the Blazor kanban, Gantt and calendar on the data grid; every picker-bar on its pickers) should be installed only after the sibling is visible.

---

Lily™ and Lily Design System™ are trademarks.
