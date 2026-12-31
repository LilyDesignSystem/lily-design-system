# Developing Lily Design System™

The contributor's working guide: how the monorepo is put together, how
to set up, and the complete add-a-component walkthrough. The rules that
get a change rejected are in [CONTRIBUTING.md](../CONTRIBUTING.md);
this document is the how.

_The walkthrough below was validated end to end on 2026-08-28 by
performing it with a scratch component until `bin/test` passed, then
reverting — every step listed is one the gates actually demand._

## Setup

```sh
git clone https://github.com/LilyDesignSystem/lily-design-system.git
cd lily-design-system
bin/test          # required files, catalog/registry consistency, themes
bin/check-links   # every relative markdown link resolves
```

On Windows, first allow symbolic links (Developer Mode, then `git config --global core.symlinks true`): each example app's
themes directory is a link to the root `themes/`.

Node 26+ with pnpm for the JavaScript subprojects (`pnpm install`
per subproject — each is standalone; see
[spec/node-current-version](../spec/node-current-version/index.md)); .NET 11 for the Blazor pair.
There is no root-level install of the subprojects: the monorepo is a
federation of standalone subprojects, not a workspace (the root
`package.json` carries only the lint and format tooling).

## How the monorepo is put together

- **One catalog, everywhere.** `components.tsv` (slug ⇥ PascalCase ⇥
  description) is the source of truth; `components/{slug}/AGENTS.md`
  fixes each component's element, ARIA, keyboard contract, props, and
  maturity `Status`.
- **Self-contained subprojects.** Every subproject builds and publishes
  on its own (its own toolchain and lockfile); nothing may reach across
  subproject boundaries at build time except a sibling's built `dist/` in
  local dev/test (a Turbopack upgrade once exposed an alias
  that did — see CHANGELOG 2026-08-26).
- **The copy-pattern.** Example apps consume headless components as
  _copies_ in their own tree, not as imports of the sibling subproject.
- **Generated, not hand-mirrored.** Registries, demo maps, theme token
  blocks, and the site's status badges are emitted by `bin/`
  generators from canonical sources; `bin/test` fails on drift. Edit
  the source, run the generator.

## The `bin/` tools, in the order you meet them

| Tool                                           | When                                                                                           |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `bin/test`                                     | Before and after everything; the gate                                                          |
| `bin/check-links`                              | With every docs change                                                                         |
| `bin/create-component-directory`               | Scaffolds a component's doc directory (files are created empty — filling them is step 2 below) |
| `bin/generate-registries`                      | After any catalog or demo-map change                                                           |
| `bin/check-theme`, `bin/generate-theme-tokens` | With any theme change (`--check` runs inside bin/test)                                         |
| `bin/sync`, `bin/sync-special-files`           | After editing canonical AGENTS/, themes/, or root special files                                |
| `bin/smoke-packages`, `bin/publish-*`          | Release engineering ([docs/releasing.md](releasing.md))                                        |

## Add a component, start to finish

Agree it exists first — open an issue; a component is work in the 9
headless libraries and 8 example apps ([CONTRIBUTING.md](../CONTRIBUTING.md) § Adding a
component). Then:

Shortcut: `bin/new-component <slug>` (`--dry-run` lists the paths
first) generates a generic, working placeholder across every layer
`bin/test` checks — the catalog row, docs directory, CSS hook, the
seven headless implementations with tests and stories, the SvelteKit and
Eleventy pages, the site route and the registries. The steps below are
what it does, and what you then replace with the real component (Web
Components and Alpine.js are added by hand).

**1. Catalog row.** Append to `components.tsv`:
slug ⇥ PascalCase ⇥ one-sentence description (tab-separated).

**2. Docs directory.**

```sh
bin/create-component-directory <slug>
```

The scaffolder creates the shape; the files are empty and `bin/test`
rejects empty files, so fill:

- `index.md` — the nine-section doc (spec §8), including a
  `**Status:** experimental — …` line (new components start
  experimental; the rubric is in
  [spec/components](../spec/components/index.md) § Maturity).
- `AGENTS.md` — the Metadata block: Component, PascalCase,
  Description, `- Status: experimental — …` (bin/test asserts exactly
  one valid Status bullet), HTML tag, CSS class, Interactive — then
  ARIA and Keyboard sections for interactive components.
- `spec/index.md` — the component's spec-driven plan.

**3. CSS hook.** Add `.{slug} { }` to `css-style-sheet-template.css`
(bin/test asserts exactly one hook per slug).

**4. Demo entry.** Add to the canonical demo map,
`lily-design-system-svelte-sveltekit-examples/src/lib/data/component-demos.ts`
— **single-line entry format** (`'slug': '<markup>'`); the generator's
parser does not accept wrapped lines. Demo markup must itself be
axe-clean: labels on inputs, `aria-checked` on radio roles, required
ARIA parents — the full-catalog sweep will run it. Then:

```sh
bin/generate-registries   # propagates to every app's registry + demo map
```

**5. Site route.** Create
`lilydesignsystem.github.io/src/routes/components/{slug}/` with the
standard file set (`index.md`, `README.md` symlink, `AGENTS.md` containing `@AGENTS.md`, `spec/index.md`) plus
`+page.svelte` (copy a sibling's and adjust).

**6. Implementations — all seven frameworks.** Svelte is canonical:
implement `lily-design-system-svelte-headless/components/{Pascal}/`
first ({Pascal}.svelte + .test.ts + .stories.svelte + index.md), then port to
react, vue, angular, html, and blazor headless and nunjucks
(`components/{slug}/macro.njk` + macro.test.js + index.md). Then run
`bin/sync-example-components`: the SvelteKit, Next.js, Nuxt and Angular
example apps keep copies of their library's components, and `bin/test`
fails if a copy differs. Never edit an example's copy directly. Follow the suffix→element mapping and a sibling component's
idiom in each framework.

> `bin/test` gates all seven full-catalog libraries through
> `bin/check-coverage` (implementation, test and story per component;
> since 2026-10-30 also a keyboard-test column whose known gaps are
> allow-listed and may only shrink) and `bin/check-class-names` (all
> eight, Web Components included). The Alpine.js library is not yet in
> either check.

**7. Gate.**

```sh
bin/test && bin/check-links
```

Run the framework suites you touched (`pnpm exec vitest run`,
`dotnet test`). A new component's tests must bite — see
CONTRIBUTING's regression-test rule.

## Reverting a component

The mirror image, validated in the same dry run: delete the catalog
row, `components/{slug}/`, the CSS hook, the demo entry, the site
route, and every implementation directory; run
`bin/generate-registries`; `bin/test` returns green and `git status`
clean.

---

Lily™ and Lily Design System™ are trademarks.
