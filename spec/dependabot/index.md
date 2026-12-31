# Dependabot

Enable GitHub Dependabot dependabot_security_updates at the repo level.

Enable GitHub Dependabot .github/dependabot.yml for scheduled update PRs.

## Status: implemented 2026-08-29

- **Repo-level security updates**: `vulnerability-alerts` and
  `automated-security-fixes` enabled on `LilyDesignSystem/lily-design-system`
  via `gh api -X PUT repos/LilyDesignSystem/lily-design-system/{vulnerability-alerts,automated-security-fixes}`.
  Verified: `GET .../vulnerability-alerts` returns 204 (enabled);
  `GET .../automated-security-fixes` returns `{"enabled":true,"paused":false}`.
- **[.github/dependabot.yml](../../.github/dependabot.yml)**: 56 `updates`
  entries (checked 2026-12-20) — one `github-actions` entry for `.github/workflows/`, 36 `npm`
  entries (including `lily-design-system-web-components-headless/recipes/solid`), and 19 `nuget` entries (including the 4 `.NET MAUI` `.csproj` directories added 2026-12-20). Every entry runs weekly and groups all its updates into a
  single PR (`groups: lily: patterns: ["*"]`), because one PR per outdated
  package would be dozens of PRs a week for a single maintainer.
- **Scope note**: this covers the canonical monorepo, which since 2026-10-10
  is the only source repository (the per-subproject subtree mirrors were
  deleted). The docs site's own repository (`lilydesignsystem.github.io`,
  pushed by `make publish-github-pages`) gets no `.github/dependabot.yml` of its
  own; its dependencies are covered by this file's entry for its directory.

## Ignore rules and how a round is closed (2026-10-18)

`.github/dependabot.yml` carries `ignore` entries only where an update is known to break something, each with the reason in a comment:
`typescript` major versions (Angular and Vue tooling) in the example and catalog entries, (and, until 2026-10-18, `@axe-core/playwright` 4.14 in the Angular, Next and
SvelteKit examples: it found a real WCAG 2.5.3 defect in the headless `Editable`, fixed under `tasks.md` P11-T14, so the ignore is gone). `@11ty/eleventy` 3.1.8 had one from 2026-11-17 to 2026-12-24; an override replaced it (below).

To close a round of grouped PRs without merging them one by one: apply every bump to the manifests in one pass (the same dependency across
all packages together, so a partial bump cannot fail restore, as the separate NuGet PRs did with NU1605), regenerate each lockfile, build and
test every changed package, run `bin/test`, push, and wait for CI on `main`. Dependabot then closes the superseded PRs itself; close any that
remain with a comment naming the commit.

### Coverage audit (2026-10-25)

A comparison of every `package.json` and `.csproj` directory with the entries found 29 npm and 15 NuGet
directories with no entry: the Web Components library and its helpers, the nine `locale-translations` /
`themes` packages, and twelve Blazor helper packages plus three Blazor test projects. Four entries were added
(25 `npm`, 15 `nuget` in all); every manifest directory is now covered. When adding a package, add its
directory to the entry for its catalog.

### The round of 2026-12-24 (tasks.md P98-T18, P99-T13)

All 213 lockfiles updated in one batch: every package to its newest minor or patch version, and Rollup 5, `chromedriver` 159,
`@sveltejs/adapter-auto` 10, `@sveltejs/package` 3 and fast-check 5 as majors. What the versions changed, for the next round:

- **Overrides for `domutils` (fixed in 4.1.0).** Angular's build pulls it in through `css-select` 4 and 5, which cannot use
  `domutils` 4, so `pnpm-workspace.yaml` there raises both (`css-select` 7). In the HTML packages it comes from WebdriverIO's
  `cheerio`, which only `getHTML()` loads and no spec calls: the override `webdriverio>cheerio: "-"` leaves it out. Remove each
  override when its parent asks for `domutils` 4 itself. In the 23 Solid packages, `parse5` 7 (from `@solidjs/babel-plugin`) goes to 8.1.1 the same way.
- **jsdom 31.3** has `matchMedia`, and its `setPointerCapture` throws for a pointer that is not down, as a browser's does. A test
  that makes up pointer events stubs `setPointerCapture`; a test of a missing `matchMedia` takes it away itself.
- **fast-check 5** has no default export: `import * as fc from "fast-check"`.
- **Svelte 5.62** warns that `use:` and `{@const}` are deprecated. Both still work, so `check` in Svelte headless ignores those two
  codes until tasks.md P99-T14; every other warning still fails it.
- **Eleventy 3.2** (P74-T2) needs the override `"@11ty/eleventy>nunjucks": "npm:@11ty/nunjucks@^3.3.0"`: its own Nunjucks escapes
  every macro call. Dependabot never applied the old `ignore` rule with `versions: ["3.1.8"]` (its job log shows no conditions), so
  do not rely on one; `update-types` rules do reach it.
- **An exact override hides an update.** The 24 Angular packages pinned `vite: "8.3.8"`, so a new `vite` in `package.json` changed
  nothing and Dependabot proposed it again. They now say `^8.4.5`.
- Held back still: Prettier 3.10 (P74-T1).

### The round of 2026-12-31 (tasks.md P102-T3)

Twenty PRs (#636 to #655), applied in one batch:

- **`@sveltejs/package` 4** (#636, #641) writes `dist/src` and `dist/types`. Each Svelte build moves both back into `dist/`, renaming
  `Name.d.svelte.ts` to `Name.svelte.d.ts`, so the published paths are unchanged. It prints that an export "does not exist" because
  it checks before the move. It asks for Node 26.9 to build; 26.8.1 builds the same files. Using a package needs neither.
- **`glob` 14.0.9**, **`ws` 8.23.4**, **`js-yaml`** and the **time zone pickers** (#637 to #640, #642) are lockfile updates, applied to every lockfile
  that had the old version, not only the directories Dependabot had reached.

## Vulnerability audit (2026-11-19, tasks.md P38-T10)

The weekly [security audit](../../.github/workflows/security-audit.yml) runs `bin/ci --job security-audit` and writes
its findings to the job summary. `bin/security-audit` checks pnpm lockfiles with `pnpm audit --json` and published .NET
projects with `dotnet list package --vulnerable --include-transitive --format json`. Directory arguments select the
lockfile in each directory and the published projects below it.

A missing tool, failed scan, unusable report or unmatched directory fails the job regardless of severity (P101-T1).
The summary names incomplete targets separately from advisories. High and critical production npm advisories fail
by default. The checker reports development, app and tooling advisories separately. Any NuGet vulnerability in a
published project fails the job. The offline CLI tests run through `bin/test`.

The first run (2026-11-19): nothing that users install is affected. 39 findings, 9 distinct, all in development
dependencies or apps: `glob` (moderate, through Storybook, 28 packages), `basic-ftp` (one high, two moderate, 2
packages), `qs` (four moderate, 1 package) and `minimatch` (moderate, 1 package).

## Acceptance criteria

- [x] Repo-level security updates enabled: `vulnerability-alerts` returns 204 and `automated-security-fixes` returns
      `{"enabled":true,"paused":false}` (checked 2026-10-30).
- [x] Every manifest directory has an entry: all 166 npm (`package.json`) and 44 NuGet (`.csproj`) directories are listed in
      `.github/dependabot.yml`'s 40 entries (checked 2026-10-30).
- [x] Each entry groups its updates into one weekly PR (`groups: lily`).
- [x] Every `ignore` carries its reason in a comment: TypeScript majors for the Angular and Vue tooling and, since 2026-10-30, the
      Alpine helpers (`tsup --dts` needs the TypeScript compiler API, which TypeScript 7 does not ship).
- [x] The 2026-10-30 round is closed: the 14 PRs (#334 to #347) applied locally and closed with a comment; the 25 low `deepmerge`
      alerts dismissed as tolerable risk (no patched release; build tooling only).

## Related topics

[node-current-version](../node-current-version/index.md) · [trusted-publishing](../trusted-publishing/index.md) ·
[tooling](../tooling/index.md)
