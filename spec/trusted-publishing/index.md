# Trusted Publishing

> Lily Design System™ specification — topic doc. All topics: [spec index](../index.md).

**Summary.** Trusted Publishing lets a CI workflow authenticate to a
package registry with a short-lived OpenID Connect (OIDC) token that
cryptographically proves _which repository, workflow, and environment_ is
publishing — instead of a long-lived API token stored as a secret that can
leak, be exfiltrated, or outlive its purpose. **Adopted for both NuGet
(2026-09) and npm (2026-11-30)**: on 2026-11-30 the project revised its earlier
"whole fan-out" hold on npm because GitHub Actions (`publish.yml`) is the sole
publishing pipeline for npm as well as NuGet (GitLab and CodeFloe never ran a
publish workflow). Both registries now authenticate via OIDC inside the
human-approved `production` GitHub Environment, and `NPM_TOKEN` is removed from
`publish.yml`.

## Selecting a package

Both dispatch modes use `bin/publish-options` before registry login. With the default target, a single
directory selects its owning publisher. A conflicting target or registry filter stops the dispatch.
The release plan, MAUI publisher and overdue-version report use `bin/release-holds.json` for explicit
holds. A changelog exception only changes documentation checks.

## Scope

This topic covers the adoption position, the current credential posture
it will replace, the per-registry/per-forge readiness picture, and the
adoption checklist. The publish pipelines themselves are
[docs/releasing.md](../../docs/releasing.md) and
[`.github/workflows/publish.yml`](../../.github/workflows/publish.yml);
the credential inventory and its single-holder honesty is
[MAINTAINERS.md](../../MAINTAINERS.md).

## Principles and rules

- **Zero long-lived registry tokens in CI (revised 2026-11-30).** Lily still
  pushes source to three forges (GitHub, GitLab, CodeFloe) for source
  continuity, while real npm and NuGet publishing runs exclusively from
  GitHub Actions (`.github/workflows/publish.yml`) inside the protected
  `production` environment. Eliminating `NPM_TOKEN` and unattested local
  publishes outweighs waiting for Forgejo Actions OIDC support on the Forgejo mirror,
  which never ran a publish workflow.
- **OIDC Trusted Publishing plus provenance.** `publish.yml` grants
  `id-token: write` only in the `publish` job (`environment: production`),
  sets `NPM_CONFIG_PROVENANCE=true`, and uses native npm 11.5+ OIDC and
  `NuGet/login@v1` with zero long-lived registry API keys.
- **Human approval is mandatory at publish time.** Real publishes are no longer
  delegated to AI agent sessions — see
  [GOVERNANCE.md](../../GOVERNANCE.md) § AI agent publish authority and
  [AI_STATEMENT.md](../../AI_STATEMENT.md) §5. Agents may prepare releases and
  run `--dry-run`; only the maintainer approves the `production` environment
  deployment in `publish.yml`.

## Monorepo publishing

Every package is published from this monorepo and names it as its source
(2026-10-10; before that, each `package.json` and `.csproj` named its own
per-subproject subtree repository). This is a precondition for both halves
of this topic, not a separate choice:

- **npm provenance** binds a package to the repository the publishing
  workflow ran in, and npm rejects a publish whose `repository.url` names a
  different one. Publishing runs in `LilyDesignSystem/lily-design-system`, so
  every published `package.json` names it, with `repository.directory` set
  to its subproject path. With the earlier subtree URLs, a `--provenance`
  publish from `publish.yml` could not have succeeded; no release up to
  2026-10-10 carries a provenance attestation (all were published locally).
- **Trusted publishers** (nuget.org's policy now, npm's when adopted) are
  bound to one repository and workflow. One monorepo workflow means one
  policy binding per registry, instead of one per subtree repository.

The per-subproject subtree repositories were deleted the same day (only the
docs site keeps a repository of its own), so there is no other publishing
source to confuse with this one. [`bin/check-package-metadata`](../../bin/check-package-metadata)
enforces the metadata in `bin/test`, in CI, and as the first step of
`publish.yml`; [docs/releasing.md](../../docs/releasing.md) § Monorepo
publishing is the procedure.

## Releasing to `latest` (2026-12-29)

`publish.yml` can publish under `next`, but it cannot move a tag afterwards without a further permission, and moving tags by
hand asks the maintainer to sign in once per package. So:

- A release meant for `latest` is published with `dist_tag` left blank.
- Versions already on `next` that should be `latest` get a **new patch version**, published straight to `latest` through
  `publish.yml`: each gets a changelog line saying the code is unchanged. On 2026-12-29 that is 85 packages (0.13.0).
- No npm token that bypasses two-factor authentication is created for this: npm ends direct publishing for such tokens on
  2027-02-28 ([changelog](https://github.blog/changelog/2026-12-14-npm-ending-bypass-2fa-direct-publishing-feb-28-2027-whats-next-ga/)).

## Readiness picture (updated 2026-11-30)

| Registry    | Trusted Publishing state                                                                                                  | Status                                                                                                                                                                                                                                                               |
| ----------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| npm         | OIDC trusted publishing available for GitHub Actions and GitLab CI/CD                                                     | GitHub ✔ — **adopted in `publish.yml` 2026-11-30** (`environment: production`, `id-token: write`, `NPM_CONFIG_PROVENANCE=true`, `NPM_TOKEN` removed from workflow); requires one-time maintainer policy setup on npmjs.com and revocation of any retired `NPM_TOKEN` |
| NuGet       | Trusted Publishing available for GitHub Actions                                                                           | GitHub ✔ — **adopted 2026-09** via [`NuGet/login@v1`](https://github.com/NuGet/login) in `publish.yml`, `NUGET_API_KEY` retired as a secret; update policy environment to `production` to match `publish.yml`                                                        |
| (crates.io) | Supported for GitHub Actions — noted because this position is shared across the maintainer's projects; Lily ships no Rust | n/a                                                                                                                                                                                                                                                                  |

On 2026-12-22, 39 of the 202 npm packages were at the repository's version: 152 were behind and 11 had never been published. The
publish run of 2026-12-20 failed with `ENEEDAUTH` for packages with no trusted publisher
(`git show 936f449115:docs/audits/2026-12-22.md`, tasks.md P99-T1). A package needs one publish before npm lets it have a
trusted publisher, so each new package needs a first publish by the maintainer.

On 2026-12-23 all 202 npm packages were at the repository's version. The maintainer added every missing trusted publisher and made the
11 first publishes by hand (version 0.1.0, so those 11 versions carry no provenance); publish run 51431604739 then published the
other 152 through OIDC, each with a provenance attestation.

## Adoption checklist

Completed in repository (2026-09 NuGet; 2026-11-30 npm & `production` environment):

1. ~~Add `environment: production` to the real `publish` job in `publish.yml`, separating dry-runs from human-approved real publishes.~~ Done (2026-11-30).
2. ~~Remove `NPM_TOKEN` / `NODE_AUTH_TOKEN` from `publish.yml`, relying on native npm 11.5+ OIDC Trusted Publishing (`id-token: write`, `NPM_CONFIG_PROVENANCE=true`).~~ Done (2026-11-30).
3. ~~Retire local real publishes (`bin/publish-headless`, `bin/publish-helpers`, `bin/release --publish` refuse outside GitHub Actions) and remove `LILY_PUBLISH_WITHOUT_RECEIPT=1`.~~ Done (2026-11-30).
4. ~~Update `docs/releasing.md`, `SECURITY.md`, `GOVERNANCE.md`, `AI_STATEMENT.md`, and `MAINTAINERS.md` in the same change.~~ Done (2026-11-30).

One-time maintainer setup outside this repository:

1. Create the **`production` GitHub Environment** on `LilyDesignSystem/lily-design-system` with Required Reviewers set to the maintainer.
2. Configure npmjs.com Trusted Publisher policies for `@lilydesignsystem/*` bound to `LilyDesignSystem/lily-design-system`, workflow `publish.yml`, environment `production`.
3. Update the nuget.org Trusted Publishing policy to bind to environment `production` (matching `publish.yml`).
4. Remove `NPM_TOKEN` from GitHub repository secrets and revoke the token on npmjs.com.

## Acceptance criteria

- [x] Peer-forge position revised (2026-11-30): GitHub Actions `publish.yml` (`environment: production`) is the sole real publishing pipeline for npm and NuGet; GitLab and CodeFloe remain peer source mirrors.
- [x] NuGet Trusted Publishing adopted for GitHub; `NUGET_API_KEY` retired from `publish.yml` in favour of `NuGet/login@v1` + `NUGET_USER`.
- [x] npm Trusted Publishing wired in `publish.yml` (`NPM_TOKEN` removed from workflow, `NPM_CONFIG_PROVENANCE=true`, `environment: production`), and docs updated in the same commit.
- [ ] One-time external setup complete: `production` GitHub Environment configured, npmjs.com & nuget.org Trusted Publisher policies bound to `production`, and retired `NPM_TOKEN` deleted/revoked.
- [x] Monorepo publishing: every published `package.json` names `LilyDesignSystem/lily-design-system` as `repository.url` with its own `repository.directory`, every packable `.csproj` names it as `<RepositoryUrl>`, and `bin/check-package-metadata` enforces both (2026-10-10).
- [x] Every public package is on its registry at the repository's version after a release, checked by `bin/verify-published` (P99-T1, 2026-12-23).
- [x] First real release published through `publish.yml` (`environment: production`) with OIDC Trusted Publishing and npm provenance attestation.

## Related topics

- [free-open-source-funding](../free-open-source-funding/index.md) — the same
  pattern of a staged capability with an explicit go-live edit.
- [special-files-for-public-repos](../special-files-for-public-repos/index.md) —
  SECURITY.md and MAINTAINERS.md, which must change in the adoption commit,
  are synced files.

## Sources

- [docs/releasing.md](../../docs/releasing.md) § Credentials
- [.github/workflows/publish.yml](../../.github/workflows/publish.yml)
- [MAINTAINERS.md](../../MAINTAINERS.md) § Publishing identities
- [SECURITY.md](../../SECURITY.md) § Repository security settings

---

Lily™ and Lily Design System™ are trademarks.
