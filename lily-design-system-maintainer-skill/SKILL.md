---
name: lily-design-system-maintainer-skill
description: Technical workflow for maintainers of the Lily Design System monorepo — the required-files layout for subprojects and components, the AGENTS.md sync model, the bin/ tooling (test, sync, sync-special-files, generate-registries, publish-headless, publish-helpers, check-package-metadata), the per-framework implementation conventions, and the spec-driven development workflow. Use when adding, changing, or auditing a component, subproject, or helper in this repository, or when running its verification, sync, or publish tooling.
license: MIT OR Apache-2.0 OR GPL-2.0-only OR GPL-3.0-only OR BSD-3-Clause OR OGL-UK-3.0 OR CC-BY-SA-4.0 OR CECILL-B
---

# Lily Design System™ — maintainer workflow

Technical reference for working inside the `lily-design-system` monorepo
itself — not for consumers of a published package (see
[`lily-design-system-skill`](../lily-design-system-skill/) for that). Everything here assumes a clone of
the canonical monorepo with `spec/index.md` as the living specification and
`AGENTS.md` → `AGENTS/*.md` as the binding design-principle rules.

## Repository shape

- **275 `lily-design-system-*` subprojects** (re-check with `bin/list-implementations` and `bin/list-helper-packages <framework>`):
  8 full-catalog headless libraries (HTML, Svelte, React, Vue, Angular, Blazor, Nunjucks, Solid), Web Components
  at 639/674, Alpine.js at 674/674 as snippets, a `-headless-identifiers` add-on for each (the 188 national identifiers are
  separate from the 486 core components), 9 web + 2 native example apps and 202 helper packages (one top-level subproject
  each), plus `swift`, `kotlin`, `maui`, 3 framework-neutral packages, and 36 Claude Skills. Packages publish from this monorepo; the per-subproject subtree mirrors were deleted
  2026-10-10 and only the docs site (`lilydesignsystem.github.io`) is still pushed to its own repository (`make publish-github-pages`).
  Directory names start with `lily-design-system-`, which is what `bin/list-implementations` and `bin/sync-special-files` scope on.
- **Skills live at the repo root** as `lily-design-system-*-skill` directories (see `spec/agent-skills/index.md`), plus five task playbooks
  (`-install`, `-add-component`, `-theme`, `-migrate-from-bootstrap`, `-compose-journey`; 36 total). Each is a subproject, so `bin/sync-special-files` copies the 14 special
  files into it; only its `SKILL.md` carries skill content.
- **674 catalog entries** in `components.tsv` (one row per component, no header); one directory each under `components/{slug}/`.
- **Root canon**: `components.tsv`, `components-categories.tsv`, `components-purposes.tsv`, `css-style-sheet-template.css`
  (one class hook per component), `AGENTS/*.md` (design-principle rules loaded into every subproject's `AGENTS.md`),
  `themes/` (74 reference stylesheets, DTCG tokens under `themes/tokens/`), `shared/` (single source for modules ports copy), `spec/`
  (entered via `spec/index.md`), `docs/` (releasing, accessibility, FAQ, audits), `plan.md`, `tasks.md`, `GOVERNANCE.md`, `CHANGELOG.md`.

## Required files, and how to get them right the first time

Don't hand-write these — scaffold, then fill in content.

**Per subproject** (`bin/create-implementation-directory {name}`):
`index.md`, `README.md` (symlink → `index.md`), `AGENTS.md`, `spec/index.md`.
(`CLAUDE.md` was retired 2026-09-19; `AGENTS.md` is the single AI-instruction file.) Then the 14 "special
files" a public project needs — 12 copied (LICENSE.md, NEWS.md, COMPARE.md, BENCHMARKS.md,
CONTRIBUTING.md, CODEOWNERS, MAINTAINERS.md, AI_STATEMENT.md, GOVERNANCE.md, SECURITY.md,
CODE_OF_CONDUCT.md, RFC.md) and 2 generated per subproject (CITATION.cff, INSTALL.md) — propagated by `bin/sync-special-files`, which
auto-discovers any dir matching `lily-design-system-*`. Run it after
scaffolding a new subproject; it's idempotent, so running it again later is
always safe. Each subproject keeps its own CHANGELOG.md. Full contract: [spec/special-files-for-public-repos/index.md](../spec/special-files-for-public-repos/index.md).

**Per component** (`bin/create-component-directory {slug}`): `index.md`
(title and description, then Implementation Notes, Props, Usage, Keyboard Interactions, ARIA,
When to Use, When Not to Use, Headless, Styles, Testing, Advice, Related components, References —
the order in `spec/index.md §8`), `README.md` (symlink),
`AGENTS.md` (canonical machine-readable metadata: HTML tag, ARIA, keyboard,
props — the single source of truth the headless implementations conform
to), `spec/index.md`.

`bin/test` verifies every one of the above, across the whole repo, in one
pass — run it before every commit that touches a subproject or component
directory.

## Adding a component to the catalog

The fast path is `bin/new-component {slug} "description"`: it adds the `components.tsv` row, the
docs directory, the CSS hook, a **placeholder** in the full-catalog headless libraries (plus
tests and stories), the two example apps `bin/test` verifies, and the docs-site route, then runs
`bin/generate-component-categories`, `bin/generate-registries`, `bin/generate-examples`,
`bin/generate-site-pages` and `bin/generate-api-docs`. Then replace the placeholders:

1. Write `components/{slug}/index.md` and `AGENTS.md` per `spec/components/index.md`'s quality
   standards (framework-agnostic guidance, a named Lily alternative in "When Not to Use",
   semantic-HTML + ARIA in the usage example, no hardcoded strings). `index.md`'s `## Usage` block
   is what the demonstration pages show, so make it a real example.
2. Implement in every headless library (Alpine is a snippet in `lily-design-system-alpine-headless/components/{slug}.html`), following [`AGENTS/headless.md`](../AGENTS/headless.md):
   most-specific semantic element first, kebab-case base class + consumer class hook as the first
   root attribute, rest-props spread on the root, zero CSS, ARIA/keyboard baked in per the
   component's `AGENTS.md` contract. Svelte is canonical (`components/` in the headless library, plus the SvelteKit examples
   copy). **Web Components has no scaffolded
   placeholder**: add `components/{slug}.ts` + test + story and the barrel entry, and bump the
   registered-element count pinned in its `index.test.ts`.
3. Barrel exports (`index.ts`) in the Svelte, React, Vue, Angular and Web Components libraries.
4. Replace the generic demo in the canonical SvelteKit `component-demos.ts` map; add extra states to
   `component-variants.json` where the component has meaningful ones (avoid element ids); re-run
   `bin/generate-registries`, `bin/generate-examples`, `bin/generate-site-pages`,
   `bin/generate-api-docs`.
5. Style it in the reference themes (one block before the tooltip marker, `:where(...)` selectors) if the
   component needs more than the browser default; `bin/check-theme` must stay green.
6. Update the pinned counts that a new component moves: `bin/smoke-packages` (three), `spec/index.md`
   §5, the Web Components `index.test.ts`, and add a CHANGELOG entry.
7. Write real tests in every framework (vitest / bUnit / WebDriverIO), prove a few fail when the
   implementation is broken, and run the **whole** suite of each library you touched, not just the
   new files (a pinned count in one suite was missed this way on 2026-10-06).
8. `bin/test`, `bin/check-coverage`, `bin/check-links`, then `bin/sync`.

## The `bin/` tools

| Script                                                                                                                                        | Purpose                                                                                                                                                                                                                      |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `list-components-as-kebab-case` / `-as-pascal-case`                                                                                           | Enumerate the catalog.                                                                                                                                                                                                       |
| `list-implementations`                                                                                                                        | Enumerate the implementation subprojects.                                                                                                                                                                                    |
| `create-component-directory` / `create-implementation-directory`                                                                              | Scaffold the required-files skeleton.                                                                                                                                                                                        |
| `test`                                                                                                                                        | Verify required files + catalog consistency + per-framework coverage across the repo (`--smoke`, `--changed`, default cached parallel waves, or `--no-cache`). Exits non-zero on failure.                                    |
| `sync`                                                                                                                                        | rsync shared root files (`AGENTS.md`, `AGENTS/*.md`, …) into every subproject — not symlinks, because a copy stays correct when a subproject is packaged or copied out on its own                                            |
| `sync-special-files`                                                                                                                          | Propagate the 12 copied + 2 generated (`CITATION.cff`, `INSTALL.md`) special files into every `lily-design-system-*` subproject. Idempotent.                                                                                 |
| `update`                                                                                                                                      | Start Claude Code with a standing "update, upgrade, fix, harmonize, audit, test" prompt over every subproject.                                                                                                               |
| `generate-registries`                                                                                                                         | Regenerate every example app's component registry from `components.tsv` + the canonical demo map.                                                                                                                            |
| `generate-storybook-stories.mjs`                                                                                                              | Generate Storybook stories for a headless library.                                                                                                                                                                           |
| `check-links`                                                                                                                                 | Verify relative markdown links resolve.                                                                                                                                                                                      |
| `check-theme`                                                                                                                                 | Conformance checks for the reference themes (class hooks, zero specificity, tokens, data-theme guard, shared sections, provenance, no filled current-day cell).                                                              |
| `check-class-names`                                                                                                                           | Audit that every implementation in all 8 headless libraries carries its slug as the base class (first token of a class list); part of `bin/test`.                                                                            |
| `check-helper-docs`                                                                                                                           | The Svelte grid-like helpers document every prop and list no shipped feature as a non-goal; part of `bin/test`.                                                                                                              |
| `check-label-packs`                                                                                                                           | The 64 label packs in `shared/label-packs/` match the English pack, and the Svelte and TypeScript-port helpers still have every key they hold; part of `bin/test`.                                                           |
| `sync-shared-modules`                                                                                                                         | One source (`shared/`) for the pure modules the grid-like helpers copy; `--check` fails on drift. Edit `shared/`, never a package's copy.                                                                                    |
| `verify-published`                                                                                                                            | After `publish-helpers`: is every helper package's local version on npm / nuget.org? `--wait 900` polls through registry lag.                                                                                                |
| `check-coverage`                                                                                                                              | Coverage drift matrix across the 7 full-catalog headless libraries, plus a keys column (an APG-key contract needs a key test, or a reason in `check-coverage.keys-allow.json`); part of `bin/test`.                          |
| `generate-theme-tokens`                                                                                                                       | DTCG token source under `themes/tokens/` — extract, generate, drift-check.                                                                                                                                                   |
| `generate-component-categories`                                                                                                               | Regenerate `components-categories.tsv` (per-component HTML tag + category) from `components.tsv`.                                                                                                                            |
| `generate-api-docs`                                                                                                                           | Regenerate the site's canonical-contract sections from `components/*/AGENTS.md`; drift-checked.                                                                                                                              |
| `new-component`                                                                                                                               | End-to-end scaffolder: one new placeholder component across every layer `bin/test` verifies, then runs the generators below.                                                                                                 |
| `generate-examples`                                                                                                                           | Per-component usage examples (from the docs) and rendered variants (`component-variants.json`) for every demonstration page.                                                                                                 |
| `generate-sitemap`                                                                                                                            | Regenerate the docs site's `sitemap.xml` from its route tree; `--check` fails on drift.                                                                                                                                      |
| `generate-site-pages`                                                                                                                         | Docs-site component pages: rebuild placeholders from `index.md`, refresh every Example section, write missing Playwright specs.                                                                                              |
| `smoke-packages`                                                                                                                              | Pack + install each published headless tarball into a scratch consumer and render it — catches `main`-never-built breakage.                                                                                                  |
| `publish-headless`                                                                                                                            | Build + publish the npm headless libraries (Svelte, React, Vue, HTML, Nunjucks, Web Components, Angular from `dist/`) and pack the Blazor one (NuGet publishes only through the `publish.yml` OIDC workflow). Not Alpine.    |
| `publish-helpers`                                                                                                                             | Build + publish every helper package (npm / NuGet).                                                                                                                                                                          |
| `check-worldwide`                                                                                                                             | No single-region default (currency, weekend, English locale) in shipped package code; part of `bin/test`.                                                                                                                    |
| `check-native-primitives` / `check-dtcg-tokens` / `generate-core --check` / `check-port-parity` / `test-generators` / `check-generated-files` | Further `bin/test` gates: native-platform decisions, strict DTCG tokens, the Lily Core tier, port drift, generator goldens, the Generated files table. Full list with one line each: `AGENTS/lily.md` § Tools.               |
| `check-theme-references`                                                                                                                      | Report only: public-sector themes whose upstream has a newer major release.                                                                                                                                                  |
| `publish-github-pages`                                                                                                                        | Push the docs site to its own repository (the one remaining subtree; `make publish-github-pages`). Every other subproject lives only in the monorepo, and packages publish from it (`check-package-metadata` enforces that). |

## Design-principle rules to check before writing headless code

Load the specific `AGENTS/*.md` file for the area you're touching — don't
rely on memory, the rules are the binding source:

- [`headless.md`](../AGENTS/headless.md) — markup, ARIA, behaviour
  boundaries, zero-CSS.
- [`accessibility.md`](../AGENTS/accessibility.md) — WCAG 2.2 AAA, WAI-ARIA
  APG patterns, the ARIA reference table.
- [`internationalization.md`](../AGENTS/internationalization.md) — no
  hardcoded strings, stable text-prop names.
- [`theme.md`](../AGENTS/theme.md) — the headless forbidden-literal list
  (no hex colours, no `font-*`, no spacing literals, no breakpoints).
- [`responsive.md`](../AGENTS/responsive.md) — mobile first, intrinsic sizing,
  `rem` breakpoints from the published table (`bin/check-theme` enforces it),
  logical properties, reflow at 320px and 400% zoom; none of it in headless code.
- [`helpers.md`](../AGENTS/helpers.md) — the `*-picker` catalog contract,
  if the change touches a helper rather than a plain catalog component.
- [`components.md`](../AGENTS/components.md) — suffix→element mapping and
  compound name-family patterns.

## Verify

Run `bin/test --smoke` (~2–3 s) for quick structure feedback, `bin/test --changed` (smoke + checks relevant to modified paths) during iteration, `bin/test` (content-cached parallel full gate), or `bin/test --no-cache` for an uncached CI-equivalent run from the repo root. Any non-zero exit names the exact file or check that failed.

## Landing, releasing, governance

- `bin/ci` is the maintainer's local gate (`bin/ci --list`, `--smoke`, `--changed [--base R] [--with-e2e]`, `--fast`, `--job <name>`, `--full`, `--remote [--watch] [--dispatch]`). `bin/commit-if-green -m "msg" [--push] [--coverage] -- path ...` runs Prettier check, targeted `vitest related` unit smoke on committed `shared/` or Svelte headless code (`--no-unit-smoke` skips), `bin/test` (plus targeted `--coverage` via `bin/coverage-report --floor-only --only` when requested, deferring the full `coverage-floor` suite to GitHub Actions CI by default), and spell check, and only then stages exactly the named paths and commits, so a shared working tree
  with another session's edits is safe; `bin/setup-hooks`
  installs hooks; `bin/check-ci-green` confirms CI is green for a commit before a real publish. CI workflows live in `.github/workflows/`
  (`ci.yml`, `publish.yml`, `security-audit.yml`, `dependency-review.yml`, `example-browser-suites.yml`).
- Releasing: `docs/releasing.md` is the procedure (semver, first release is 0.1.0, CHANGELOG entry per package, dry-run and consumer-smoke gates).
  `bin/release --plan` lists unpublished npm packages in dependency order; `bin/release` dry-runs each; `bin/release --publish` publishes for real and
  waits for npm; `bin/verify-published` checks the registries. NuGet publishes only through `publish.yml` (tag-gated; dry-run unless a manual dispatch sets
  `real: true`). `GOVERNANCE.md` § AI agent publish authority says what an agentic session may decide and do (readiness criteria 1 to 4, then the publish);
  it does not cover anything beyond that section.
- Work is tracked in `plan.md` and `tasks.md` (task ids `P{phase}-T{n}`: do the task's Verify step before ticking it; `bin/test` must exit 0 at the end of a session).
  `CHANGELOG.md` has an Unreleased section; each helper package keeps its own changelog.
- Per-subproject copies of `AGENTS.md`, `AGENTS/*.md` and the special files are generated by `bin/sync` and `bin/sync-special-files`: edit the root canon, then sync, never the copies.

## Pitfalls

- The monorepo is large (hundreds of subprojects, thousands of files); several sessions may share the checkout and leave uncommitted work. Check `git status` first; use a worktree for real changes.
- Pinned counts move when a component is added (see "Adding a component" step 6); stale counts in prose are common (`spec/index.md`, `spec/frameworks`, older skill text still cite 608, 632 or 636). Trust `components.tsv` and run `bin/check-counts`.
- Svelte is the canonical implementation; other frameworks must match its props, ARIA and keyboard contract (`bin/check-port-parity`, `bin/check-port-logic`).
- No CSS, hex colours, `font-*`, breakpoints or hardcoded user-facing strings in headless code; `bin/test` enforces much of it.
- Run each library's whole test suite after touching it, not only the new files.
