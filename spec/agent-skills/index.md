# Agent skills

## Summary

The [skills directory](../../lilydesignsystem.github.io/src/routes/skills/+page.svelte)
links to all 38 [Claude Skills](https://code.claude.com/docs/en/skills) at the
repository root. Two introduce Lily and its maintenance workflow. Nine web
frameworks have three skills each, and one skill covers Alpine.js. Three
skills cover native apps and five guide agents through specific tasks.

All 38 follow the `lily-design-system-` naming convention and carry the same
required files as other subprojects. See "Naming-split retirement" and
"Framework-specific skills reversal" below for the history.

## Scope

### In scope

- `lily-design-system-skill` — general-purpose: concepts, terminology,
  naming conventions, composition patterns, and framework choice, for end
  users and consumers of Lily Design System.
- `lily-design-system-maintainer-skill` — technical: the required-files
  layout, the `bin/` tooling, the spec-driven workflow, and pointers into
  the binding `AGENTS/*.md` design-principle rules, for people maintaining
  this monorepo.
- Five task-shaped skills: `lily-design-system-install`,
  `lily-design-system-add-component`, `lily-design-system-theme`,
  `lily-design-system-migrate-from-bootstrap`, and `lily-design-system-compose-journey`. These cut across framework
  tiers and lead an agent through one complete job.
- Nine framework-umbrella skills, `lily-design-system-{framework}-skill`,
  one per framework family (including Solid) — see "The nine framework-umbrella skills"
  below. Each ties together the up-to-three real subprojects for that
  framework (headless library, helper packages, example app) and points
  down into the two more specific sibling skills below rather than
  duplicating them.
- Eighteen framework-specific skills, `lily-design-system-{framework}-headless-skill`
  and `lily-design-system-{framework}-helpers-skill` for each of the nine
  framework families (including Solid).
- One `lily-design-system-alpine-headless-skill` covers the Alpine.js headless
  catalog, its six helpers and its example app.
- Three native app skills cover .NET MAUI (`lily-design-system-maui-skill`),
  SwiftUI (`lily-design-system-swift-skill`) and Jetpack Compose
  (`lily-design-system-kotlin-skill`).
- Each skill's own `SKILL.md` (the Claude Skill entry point: YAML
  frontmatter with `name`/`description`/`license`, then Markdown
  instructions) and any `reference/*.md` files it loads on demand.

### Skills inside the npm packages (2026-12-31, tasks.md P88-T2)

Each of the 24 Svelte npm packages ships one more skill, `skills/lily-svelte-{package}/SKILL.md`, so an assistant reads guidance for
the version that is installed. The place, `skills/*/SKILL.md` in a package, is the one that the tools which look for skills in
`node_modules` share. `bin/generate-package-skills` writes it from the package's code (import path, peers, subpaths, required props,
component count) and one hand-written entry in `shared/package-skills.json`; its example is the first in the package's guide where that
will do. `bin/test` fails when one is stale, or when an example imports a name the package does not export.

The 38 skills above stay as they are: they serve people who work in this repository or choose between frameworks, and are not npm
packages, so nothing needs an alias.

### Explicitly out of scope

- Restating the `AGENTS/*.md` design-principle rules, the `spec/` topic
  docs, or a framework's own subproject `AGENTS.md`/`spec/index.md` in
  full — every skill points at the canonical files rather than
  duplicating them, so those files stay the single source of truth.
- A repository skill scoped to a single named component, helper package, or example app.
  Task playbooks may cross those boundaries, but the component or package's
  own `AGENTS.md` remains the detailed source of truth.
- Component implementation, example pages, or new headless/helper
  packages — a skill is documentation for an AI agent, never code that
  ships to a consumer.
- Inventing an example application for Web Components — none exists yet
  (see "The nine framework-umbrella skills" below), and
  `lily-design-system-web-components-skill` says so rather than
  papering over the gap.

## Principles and rules

- **Thirty-eight skills, one naming convention.** `lily-design-system-skill`
  is portable in spirit — useful in any project that consumes Lily Design
  System, not just this monorepo — while the other thirty-seven are bound
  to this repository's own subprojects and conventions. All thirty-eight
  nonetheless share the `lily-design-system-` prefix, because a
  directory's naming convention is a statement about repository plumbing
  (is it swept into `bin/list-implementations`/`bin/sync-special-files`?),
  not about the audience its content targets.
- **The naming prefix decides subproject treatment.** Every directory name
  starting with the `lily-design-system-` prefix is swept up by
  `bin/list-implementations` and `bin/sync-special-files` as an
  implementation subproject, held to the full required-files bar
  (`index.md`, `README.md` symlink, `AGENTS.md`,
  `spec/index.md`, the 14 special files), per
  [architecture](../architecture/index.md) and
  [special-files-for-public-repos](../special-files-for-public-repos/index.md).
  All thirty-eight skills carry the full set.
- **Content, not code.** No skill folder ships components, tests, or a
  build step — a skill package is documentation for an AI agent, so
  `bin/test`'s per-framework checks (Storybook, vitest, Playwright) don't
  apply to any of them.
- **`SKILL.md` is the entry point, `index.md` is the human overview.**
  `index.md` explains what the package is for a person browsing the repo;
  `SKILL.md` is what an agent actually loads. `README.md` symlinks to
  `index.md` in every skill.
- **Framework tiers point down rather than
  duplicating.** `lily-design-system-skill` covers framework-agnostic
  concepts. A framework-umbrella skill (`lily-design-system-{fw}-skill`)
  maps that framework's up-to-three real subprojects and is the one place
  that covers the example app, since neither sibling below it does. A
  framework-headless-skill or framework-helpers-skill covers exactly one
  real subproject in depth. An agent unsure which framework subproject it
  needs loads the umbrella skill first; one that already knows loads the
  specific skill directly.
- **A framework-specific or framework-umbrella skill points at its own
  subproject's docs, not at a duplicate of them.** Each grounds its
  content by reading the real subproject(s) it covers (`AGENTS.md`,
  `spec/index.md`) and states only what that reading verified — install
  status, exact package names, framework-specific idioms, and any
  documented deviation from the canonical contract (e.g. Nunjucks'
  server-rendered `motion-picker` default, the Angular wrapper-host
  tag+attribute-selector fix, the Web Components catalog's deliberate
  626/661 scope and its still-missing example app).

## Detail sections

### Original directive

The first two skills were commissioned with this brief (kept verbatim as
the record of intent):

> Create repository top-level agent skills folders:
>
> - `lily-skill` -> general-purpose skill for end users, about concepts,
>   ideas, terminology, examples from this repo.
> - `lily-design-system-maintainer-skill` -> technical implementation
>   skill for maintainers working on this repository
>
> Commit each skill separately.

### File shape by skill

Identical across all thirty-eight skills:

| File                  | General/maintainer skills                                                                                    | Umbrella / framework-specific skills                                                   |
| --------------------- | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| `SKILL.md`            | yes                                                                                                          | yes                                                                                    |
| `README.md` (symlink) | → `index.md`                                                                                                 | → `index.md`                                                                           |
| `index.md`            | yes                                                                                                          | yes                                                                                    |
| `AGENTS.md`           | yes                                                                                                          | yes                                                                                    |
| `spec/index.md`       | yes                                                                                                          | yes                                                                                    |
| 14 special files      | yes, via `bin/sync-special-files`                                                                            | yes, via `bin/sync-special-files`                                                      |
| `reference/*.md`      | yes for `lily-design-system-skill` (naming-and-catalog, composition-patterns); none for the maintainer skill | none — each points into its own real subproject's docs, or its sibling skills, instead |

### Naming-split retirement (2026-08-31)

`lily-skill` was renamed to `lily-design-system-skill`, retiring the
naming-prefix split this topic originally documented. Before the rename,
`lily-skill` deliberately sat outside the `lily-design-system-` prefix and
carried only `SKILL.md` + `README.md` (symlink to `SKILL.md`) +
`reference/` — excluded from `bin/list-implementations` and
`bin/sync-special-files`'s full-subproject treatment by name alone. The
rename brought it under the same prefix as every other implementation
subproject, which — given `bin/sync-special-files`'s `parts()` already
matched any `-skill`-suffixed name generically rather than hardcoding
`lily-design-system-maintainer-skill` by name (see "Tooling touched")
— required no tooling change at all: `lily-design-system-skill` was
automatically picked up, scaffolded with the full required-files set
(`index.md`, `AGENTS.md`, `spec/index.md`,
the 14 special files via `bin/sync-special-files`),
and its `README.md` symlink retargeted from `SKILL.md` to the new
`index.md`, matching the maintainer skill's own shape.

### Framework-specific skills reversal (2026-09-04)

This topic originally listed "a third, framework-specific skill" as
explicitly out of scope, on the reasoning that a framework question
should be answered by pointing into that framework's own subproject docs
rather than by adding a new skill package. That decision is reversed as
of 2026-09-04, maintainer-directed: sixteen framework-specific skills
were added, one `{framework}-headless-skill` and one
`{framework}-helpers-skill` per framework family. The original reasoning
undersold the value of a skill an agent can load _before_ it knows which
subproject to read — the general skill and the maintainer skill both
stop at "here are seven frameworks," and an agent asked "how do I use
Lily's React components" still had to discover, unprompted, that the
answer lives in `lily-design-system-react-headless/AGENTS.md`. A
dedicated skill closes that gap without duplicating the subproject's own
docs — see "A framework-specific or framework-umbrella skill points at
its own subproject's docs" above.

### Framework-umbrella tier added (2026-09-05)

The next day, a maintainer asked for one more skill per framework family
without a `headless`/`helpers` suffix — `lily-design-system-{framework}-skill`.
Since the headless-skill/helpers-skill pair already covered those two
subprojects in depth, this tier was scoped as a **framework umbrella**:
it maps all of that framework's real subprojects (headless, helpers, and
— uniquely, since neither sibling skill covers it — the example app),
helps an agent decide which one it actually needs, and points down into
the headless-skill/helpers-skill for the deep contracts rather than
restating them. `lily-design-system-web-components-skill` is the one
exception with only two subprojects to map, not three, because no
Web Components example application exists yet — the skill says so
explicitly rather than implying otherwise.

### The nine framework-umbrella skills

One per framework family, each pointing down into its headless-skill and
helpers-skill siblings (see the next table) and, uniquely among the three
tiers, covering that framework's example app directly:

| Framework      | Umbrella skill                                                                              | Example app it covers                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Angular        | [`lily-design-system-angular-skill`](../../lily-design-system-angular-skill/)               | [`lily-design-system-angular-examples`](../../lily-design-system-angular-examples/)                     |
| Blazor         | [`lily-design-system-blazor-skill`](../../lily-design-system-blazor-skill/)                 | [`lily-design-system-blazor-web-examples`](../../lily-design-system-blazor-web-examples/)               |
| HTML           | [`lily-design-system-html-skill`](../../lily-design-system-html-skill/)                     | [`lily-design-system-html-css-js-examples`](../../lily-design-system-html-css-js-examples/)             |
| Nunjucks       | [`lily-design-system-nunjucks-skill`](../../lily-design-system-nunjucks-skill/)             | [`lily-design-system-nunjucks-eleventy-examples`](../../lily-design-system-nunjucks-eleventy-examples/) |
| React          | [`lily-design-system-react-skill`](../../lily-design-system-react-skill/)                   | [`lily-design-system-react-next-examples`](../../lily-design-system-react-next-examples/)               |
| Solid          | [`lily-design-system-solid-skill`](../../lily-design-system-solid-skill/)                   | [`lily-design-system-solid-examples`](../../lily-design-system-solid-examples/)                         |
| Svelte         | [`lily-design-system-svelte-skill`](../../lily-design-system-svelte-skill/)                 | [`lily-design-system-svelte-sveltekit-examples`](../../lily-design-system-svelte-sveltekit-examples/)   |
| Vue            | [`lily-design-system-vue-skill`](../../lily-design-system-vue-skill/)                       | [`lily-design-system-vue-nuxt-examples`](../../lily-design-system-vue-nuxt-examples/)                   |
| Web Components | [`lily-design-system-web-components-skill`](../../lily-design-system-web-components-skill/) | **none exists yet** — states the gap rather than inventing one                                          |

### The eighteen framework-specific skills

One `headless-skill` and one `helpers-skill` per framework family, each
covering exactly the one real subproject it is named after:

| Framework      | Headless skill                                                                                                                                                                                                                                        | Helpers skill                                                                                                                                                                                                                                                           |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Angular        | [`lily-design-system-angular-headless-skill`](../../lily-design-system-angular-headless-skill/) → [`@lilydesignsystem/angular-headless`](../../lily-design-system-angular-headless/)                                                                  | [`lily-design-system-angular-helpers-skill`](../../lily-design-system-angular-helpers-skill/) → [the Angular helper packages](../helpers/index.md#angular-helper-packages)                                                                                              |
| Blazor         | [`lily-design-system-blazor-headless-skill`](../../lily-design-system-blazor-headless-skill/) → [`lily-design-system-blazor-headless`](../../lily-design-system-blazor-headless/)                                                                     | [`lily-design-system-blazor-helpers-skill`](../../lily-design-system-blazor-helpers-skill/) → [the Blazor helper packages](../helpers/index.md#blazor-helper-packages)                                                                                                  |
| HTML           | [`lily-design-system-html-headless-skill`](../../lily-design-system-html-headless-skill/) → [`@lilydesignsystem/html-headless`](../../lily-design-system-html-headless/)                                                                              | [`lily-design-system-html-helpers-skill`](../../lily-design-system-html-helpers-skill/) → [the HTML helper packages](../helpers/index.md#html-helper-packages)                                                                                                          |
| Nunjucks       | [`lily-design-system-nunjucks-headless-skill`](../../lily-design-system-nunjucks-headless-skill/) → [`@lilydesignsystem/nunjucks-headless`](../../lily-design-system-nunjucks-headless/)                                                              | [`lily-design-system-nunjucks-helpers-skill`](../../lily-design-system-nunjucks-helpers-skill/) → [the Nunjucks helper packages](../helpers/index.md#nunjucks-helper-packages)                                                                                          |
| React          | [`lily-design-system-react-headless-skill`](../../lily-design-system-react-headless-skill/) → [`@lilydesignsystem/react-headless`](../../lily-design-system-react-headless/)                                                                          | [`lily-design-system-react-helpers-skill`](../../lily-design-system-react-helpers-skill/) → [the React helper packages](../helpers/index.md#react-helper-packages)                                                                                                      |
| Solid          | [`lily-design-system-solid-headless-skill`](../../lily-design-system-solid-headless-skill/) → [`@lilydesignsystem/solid-headless`](../../lily-design-system-solid-headless/)                                                                          | [`lily-design-system-solid-helpers-skill`](../../lily-design-system-solid-helpers-skill/) → [the Solid helper packages](../helpers/index.md#solid-helper-packages)                                                                                                      |
| Svelte         | [`lily-design-system-svelte-headless-skill`](../../lily-design-system-svelte-headless-skill/) → [`@lilydesignsystem/svelte-headless`](../../lily-design-system-svelte-headless/)                                                                      | [`lily-design-system-svelte-helpers-skill`](../../lily-design-system-svelte-helpers-skill/) → [the Svelte helper packages](../helpers/index.md#svelte-helper-packages)                                                                                                  |
| Vue            | [`lily-design-system-vue-headless-skill`](../../lily-design-system-vue-headless-skill/) → [`@lilydesignsystem/vue-headless`](../../lily-design-system-vue-headless/)                                                                                  | [`lily-design-system-vue-helpers-skill`](../../lily-design-system-vue-helpers-skill/) → [the Vue helper packages](../helpers/index.md#vue-helper-packages)                                                                                                              |
| Web Components | [`lily-design-system-web-components-headless-skill`](../../lily-design-system-web-components-headless-skill/) → [`@lilydesignsystem/web-components-headless`](../../lily-design-system-web-components-headless/) (639/674, its full achievable scope) | [`lily-design-system-web-components-helpers-skill`](../../lily-design-system-web-components-helpers-skill/) → [the Web Components helper packages](../helpers/index.md#web-components-helper-packages) (an independent copy of the HTML helpers, `<lily-*>` tag prefix) |

### The five task-shaped skills

Added 2026-11-19 (the fifth 2026-12-01) for jobs that cross framework and package boundaries:

| Skill                                                                                           | Complete job                                                                                                                                                 |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`lily-design-system-install`](../../lily-design-system-install/)                               | Choose the framework package and optional identifier, helper, and theme layers; install and smoke-test them.                                                 |
| [`lily-design-system-add-component`](../../lily-design-system-add-component/)                   | Define a component contract, run `bin/new-component`, replace the generic scaffold across applicable catalogs, and verify it.                                |
| [`lily-design-system-theme`](../../lily-design-system-theme/)                                   | Customize application CSS or author and validate a canonical DTCG-backed reference theme.                                                                    |
| [`lily-design-system-migrate-from-bootstrap`](../../lily-design-system-migrate-from-bootstrap/) | Inventory and replace Bootstrap components, JavaScript, forms, layout, and utilities without losing accessibility.                                           |
| [`lily-design-system-compose-journey`](../../lily-design-system-compose-journey/)               | Write a service journey's brief, map every state to existing components, send a real gap through the proposal form, and prove the flow with named scenarios. |

These local packages make no claim that a public skills registry or
`npx skills add` route exists. Publication remains the maintainer decision in
tasks.md P22-T28.

### Tooling touched

`bin/check-site-page-translations` checks the English skills directory against
the top-level `lily-design-system-*/SKILL.md` files. Each skill must have one
link. All 64 languages use the same links and show the skill total, the
number of frameworks with an umbrella skill and the size of the paired
headless and helpers set. The Markdown copies follow the same source via
`bin/generate-page-markdown` (P103-T9).

`bin/list-implementations`'s glob was tightened from `lily-*` to
`lily-design-system-*` when `lily-skill` was first added, so a future
top-level `lily-*` package that isn't an implementation subproject
wouldn't get swept into `bin/test`'s full-subproject checks by name
collision alone. `bin/sync-special-files` gained a `"skill"` kind
(matched by a `-skill` suffix, not by hardcoding any one skill's exact
name) so its generated `INSTALL.md`/`CITATION.cff` describe a skill
package accurately instead of assuming an npm/dotnet-run application.

Adding the sixteen framework-specific skills on 2026-09-04 found and
fixed a real, latent classification bug in that generic matching: its
`parts()` function checked the seven-framework prefix loop _before_ the
`-skill` suffix, so a name like `lily-design-system-angular-headless-skill`
matched the `angular` prefix, and its tail (`headless-skill`) matched
neither `"headless"` nor `"helpers"` exactly — falling through to the
`"examples"` default and generating a wrong `INSTALL.md`
("Run this example application", `npm run dev`) and a generic
`CITATION.cff` for every framework-specific skill. Fixed by checking the
`-skill` suffix first. Fixing it also surfaced two adjacent, genuinely
pre-existing bugs in the same function, fixed at the same time: (1)
`"web-components"` was never in the `FRAMEWORK` label map at all, so
`@lilydesignsystem/web-components-headless` and
`-web-components-helpers` (both already-existing real subprojects, not
skills) fell through to the same `"other"`/`"examples"` misclassification
— `lily-design-system-web-components-headless/INSTALL.md` was telling
readers to `npm install && npm run dev` a headless library; (2) the
generated helpers `INSTALL.md` text said "five helper packages" and
listed five rows, omitting `motion-picker` (added 2026-09-03, landed in
all eight catalogs) — corrected to six everywhere, including the Blazor
NuGet package table. `bin/list-implementations`'s own comment was also
updated to stop citing a specific, immediately-stale subproject count.

Adding the eight framework-umbrella skills on 2026-09-05 needed one more
`describe()` branch in `bin/sync-special-files`: a bare `{fw}-skill` name
(no `headless`/`helpers` suffix) previously fell through to the generic
"a Claude Skill packaging Lily Design System documentation" text with no
framework named. Added a branch that names the framework when one is
detected (`"a Claude Skill covering everything available for {label} in
Lily Design System ... for an AI coding agent"`), falling back to the
generic text only for the two framework-agnostic skills. No misgenerated
files this time — the new tier's directory names don't collide with any
existing `bin/test` grep pattern the way `*-headless-skill` did.

### Standalone repositories (2026-09-04/05; retired 2026-10-10)

The skills' standalone subtree repositories, like every subproject's, were
deleted on 2026-10-10; the skills live only in this monorepo now. The
history below is kept as a record.

All twenty-six skills now have a real `git@github.com:LilyDesignSystem/...`
remote configured and a first `bin/git-subtree-push`: the eighteen
2026-09-04-era skills (the two original plus the sixteen
framework-specific ones) on 2026-09-04, and the eight framework-umbrella
skills on 2026-09-05 — both rounds via `gh repo create` for each. This
environment holds a GitHub token but no GitLab/Codeberg ones, so —
matching the same gap already logged for
`@lilydesignsystem/web-components-headless` in `tasks.md` P8-T6 — all
twenty-six are GitHub-only for now; the multi-forge fan-out every other
subproject's remote carries remains a maintainer step.

## Acceptance criteria

- [x] All thirty-eight skill folders exist at the repository root, all
      named under the `lily-design-system-` prefix.
- [x] Each has a `SKILL.md` with `name` + `description` frontmatter
      naming concrete trigger phrases.
- [x] All thirty-eight skills carry the full required-files set
      (`index.md`, `README.md` symlink to `index.md`, `AGENTS.md`, `spec/index.md`, the 14 special
      files via `bin/sync-special-files`) and pass `bin/test`.
- [x] `bin/sync-special-files`'s generated files for all thirty-eight
      skills (and for the two pre-existing `web-components-*`
      subprojects caught by the same classification fix) describe a
      Claude Skill or the correct real-subproject kind, not a
      misclassified application.
- [x] Each of the first two skills was committed separately at
      introduction; the sixteen framework-specific skills landed
      together as one dated change (2026-09-04); the eight
      framework-umbrella skills landed together as a second dated
      change (2026-09-05).
- [x] This topic is linked from [spec/index.md](../index.md)'s topic
      table.
- [x] (Retired 2026-10-10, repositories deleted.) A real `.git-subtree-push` remote was configured and the first push
      happened, GitHub-only, for all twenty-six skills (the original
      eighteen on 2026-09-04, the eight framework-umbrella ones on
      2026-09-05). Per-skill GitLab/Codeberg remotes were retired with the
      standalone subtree repositories on 2026-10-10; the monorepo's `origin`
      fans out to all three forges.

## Related topics

- [architecture](../architecture/index.md) — the monorepo layout and the
  required-files convention every skill now follows.
- [llms-json-and-llms-txt](../llms-json-and-llms-txt/index.md) — the
  other AI-guidance file pair from the same original work session.
- [special-files-for-public-repos](../special-files-for-public-repos/index.md) —
  the 14-file contract every skill carries.
- [helpers](../helpers/index.md) — the twelve `*-picker` and grid/editor helper contracts every
  helpers-skill points into.
- [examples](../examples/index.md) — the required-routes contract every
  framework-umbrella skill's example-app section describes.

## Sources

- [`lily-design-system-skill/SKILL.md`](../../lily-design-system-skill/SKILL.md)
- [`lily-design-system-maintainer-skill/SKILL.md`](../../lily-design-system-maintainer-skill/SKILL.md)
- The nine `lily-design-system-{framework}-skill/SKILL.md` files listed
  in "The nine framework-umbrella skills" above.
- The eighteen `lily-design-system-{framework}-{headless,helpers}-skill/SKILL.md`
  files listed in "The eighteen framework-specific skills" above.
- [Alpine.js](../../lily-design-system-alpine-headless-skill/SKILL.md)
- [.NET MAUI](../../lily-design-system-maui-skill/SKILL.md),
  [SwiftUI](../../lily-design-system-swift-skill/SKILL.md) and
  [Jetpack Compose](../../lily-design-system-kotlin-skill/SKILL.md)
- The five task-shaped `SKILL.md` files listed in "The five task-shaped
  skills" above.
- [`bin/list-implementations`](../../bin/list-implementations)
- [`bin/sync-special-files`](../../bin/sync-special-files)
