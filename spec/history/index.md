# History — Lily Design System™ release highlights

**Summary.** The dated, per-event record of what changed and why, moved here from
`spec/index.md` §14.1 (2026-10-06) so the entry-point spec stays short enough to load
into AI context. [CHANGELOG.md](../../CHANGELOG.md) is the canonical release record; this
topic keeps the narrative highlights that earlier versions of the spec carried.

## Scope

Covers events up to and including the picker-tooltip, Baby UI triage and chart work of
2026-10. It does **not** restate current facts: counts, versions and contracts here are
true **as of the date given in each entry** and are deliberately not updated when the
catalog grows. For the current state read [spec/index.md](../../index.md) and the topic
that owns the area.

## Principles and rules

- Entries are append-only and dated; correct a mistake by adding a dated correction, not
  by rewriting an old entry.
- Current counts and versions live in `spec/index.md` §5 and §14, never here.

## Highlights

- **`angular-headless` stale endonym-rename exports fixed (2026-09-16)** —
  closed the publish blocker the rescope below surfaced: not missing
  components, a stale barrel. Three national-identifier types (Cyprus,
  Ireland, Northern Ireland) had been renamed to their endonym-first
  canonical names elsewhere in the repo — the real component files
  existed under the new names the whole time — but `index.ts` never
  followed, still exporting the old names against files that no
  longer existed while never exporting the real ones. Fixed by
  correcting the 6 exports to match every sibling catalog. Verified:
  `ng-packagr` build clean, 491/491 tests (1011/1011, unchanged),
  `bin/check-coverage` 0/491 drift, `@lilydesignsystem/angular-
headless@0.1.0` published. Full record: CHANGELOG.md.
- **All npm packages move to the `@lilydesignsystem` scope (2026-09-16)** —
  maintainer-directed rename of all 63 npm packages (56 helpers minus
  Blazor's 7, plus the 7 headless libraries) from unscoped
  `lily-design-system-*` to `@lilydesignsystem/*`; directory names,
  subtree repo names, and forge URLs are unchanged — only the npm
  identity moves. Every renamed package resets to `0.1.0` (scoped
  packages have no publish history under their old name), per the
  July 2026 `*-select` → `*-picker` rename precedent. The rescope's
  repo-wide doc pass was context-aware (bare npm specifiers only,
  never inside a relative path or markdown link href) and surfaced
  three real pre-existing/latent defects along the way: two catalogs'
  build config guessed the wrong ng-packagr output path for a scoped
  entry point (confirmed against a real build and fixed), and
  `react-helpers/build.js` externalized siblings by directory name
  instead of `package.json#name` (would have broken
  `@lilydesignsystem/react-picker-bar`'s build). Also found, **not
  fixed** (pre-existing, unrelated): `angular-headless/index.ts`
  exports 6 national-identifier components with no corresponding
  source file, blocking only that one catalog's own publish. Full
  record: CHANGELOG.md.
- **`theme-picker`/`locale-picker`/`text-size-picker`/`share-picker` published at their SVG-icon + preventScroll versions (2026-09-16)** —
  real npm publish of the two in-tree-but-unreleased changes below:
  the bundled-SVG icon reversal (breaking — the exported glyph
  constant is removed) and the `preventScroll` page-jump fix. Every
  catalog's four affected pickers bump minor
  (html/nunjucks/react/svelte/vue/blazor 0.1.1 → 0.2.0, angular
  0.2.0 → 0.3.0); `motion-picker` and the Web Components catalog ship
  unaffected at their existing first-release 0.1.0, already containing
  both fixes. `svelte-picker-bar` bumps 0.1.0 → 0.1.1 to widen its
  dependency ranges; every other catalog's `picker-bar` stays an
  unpublished 0.1.0 first release, now depending on the bumped
  versions from birth. Verified per `docs/releasing.md`: `bin/test`,
  `bin/check-links`, `bin/publish-helpers --dry-run`, and
  `bin/smoke-packages` all clean before the real npm publish, executed
  under [GOVERNANCE.md](../../GOVERNANCE.md) § AI agent publish
  authority. The four Blazor packages' NuGet release is prepared
  (version bumped, changelog written) but not yet pushed — no local
  OIDC context; needs a `publish.yml` dispatch with `real: true`,
  `nuget_only: true`. Full record: CHANGELOG.md.
- **`picker-bar` helper lands in all eight catalogs (2026-09-15)** — a
  seventh `*-picker` helper, maintainer-directed: composes
  `theme-picker`, `locale-picker`, `text-size-picker`, and
  `share-picker` into one page-header row (`motion-picker` has no
  natural spot in the row; `date-time-picker` is a form control, not a
  header control). Two catalog-wide defaults pre-wired and overridable:
  all 45 root `themes/` slugs (alphabetical, the 8 UK/US government
  themes grouped at the bottom) and the seven-step text-size scale
  (`largest` … `smallest`, starting `normal`). Built first as the
  Svelte canonical reference, then ported to react, vue, angular,
  html, nunjucks, web-components, and blazor the same day — each
  wrapped picker depended on as a real package (npm `dependencies`,
  or for Blazor a `ProjectReference` that `dotnet pack` turns into a
  real NuGet dependency), never vendored or duplicated. Angular and
  Blazor diverge from the other six catalogs' spread/`Object.assign`
  prop-bag pass-through pattern (Angular has no generic
  spread-onto-inputs mechanism, so it flattens the wrapped pickers'
  props onto named inputs and exposes three values as `model()`
  signals; Blazor uses `@attributes` splatting) — both documented as
  real, non-cosmetic framework-idiom deviations in their own package
  spec. Porting surfaced one real, generic build-pipeline defect: four
  of the seven JS catalogs' `tsup`-based builds bundle by default
  (unlike Svelte's `svelte-package`, which only copies source), so each
  silently inlined the four wrapped packages' compiled source into
  `picker-bar`'s own `dist/` instead of depending on them at runtime —
  a latent defect any future composed package in those catalogs would
  also have hit. Fixed generically in each catalog's build script
  (derive `--external` flags from the new package's own
  `package.json#dependencies`), verified by confirming each built
  `dist/` still imports its siblings by bare specifier rather than
  containing their compiled source. Verified per catalog against a
  numbered spec with one test per acceptance clause (16 tests in six
  catalogs, 15 in Angular and web-components, matching each catalog's
  own idiom); full-catalog suites green in all eight (332–403 tests
  per catalog depending on framework); root `bin/test` and
  `bin/check-links` clean throughout. Helper package count: 48 → 56
  (8 catalogs × 7 helpers). Full record: CHANGELOG.md;
  [spec/helpers/index.md § picker-bar contract](../helpers/index.md).
- **Web Components headless catalog reaches its full achievable scope
  (2026-09-06)** — grew from the 33-component P7-T6/P8-T7 pilot slice to
  456 of 491 in one day, across three waves of parallel-agent batches:
  all 92 national personal identifier components; a 136-component wave
  (lists, forms, pickers, links, and a mixed overlays/tables/media/
  data-viz/buttons batch); and a final 195-component wave (navigation,
  content — the two largest, most heterogeneous categories, including a
  faithful `ThemeProvider` port of the Svelte canonical's token-
  flattening algorithm, real WAI-ARIA widgets for combobox/listbox/menu/
  tree/slider/tooltip, and the Reuters-Graphics-inspired scrollytelling
  family). The remaining 35 (30 table sub-elements, 5 interactive
  `*ListItem` families) are permanently excluded by a real architectural
  limitation — no wrapper-host-safe registration mechanism exists for
  autonomous custom elements, and the one alternative (customized
  built-in elements) is permanently unsupported in Safari/WebKit — not
  backlog. Real, independently-verified findings along the way: a real
  HTML5-parsing constraint that makes the five table-root components
  unpopulatable via static HTML (documented in each component's header
  and in the subproject's own `spec/index.md` §4.2); 14 of 46 national-
  identifier `-view` components missing a documented `role="text"`; and
  3 components that had drifted into unsanctioned inline styles,
  resolved to CSS custom properties rather than growing the two-item
  named-exception list. Verified: `tsc --noEmit` clean, 2669/2669 vitest
  tests, a clean production build and Storybook build, and all root
  `bin/test`/`bin/check-links`/`bin/check-coverage` checks. Full record:
  CHANGELOG.md.
- **National-identifier documentation completed (2026-09-06)** — all 92
  national-identifier component docs were missing a "Where to find it"
  pointer, and 21 of 46 `-input` docs described only the identifier's
  format, not whether/how it's validated. Filled in from the
  already-vetted `AGENTS/national-person-identifiers.tsv` columns; for
  3 identifiers with a real, well-documented check-digit algorithm
  (Spain's NIF/CIF Modulo-23 control letter, France's NIR/INSEE
  Modulo-97 check key, Northern Ireland's H&C Number sharing the UK NHS
  number's Modulus-11 scheme) the actual algorithm was independently
  verified against public sources and added; the remaining 18 got an
  explicit "no published algorithm" statement rather than silence. Full
  record: CHANGELOG.md.
- **Docs site domain rename, lilydesignsystem.github.io → .com
  (2026-09-06)** — every live-site link across the monorepo, the 21
  subprojects, and the 8 Claude Skills that carried one was updated to
  the deployed custom domain (239 files); bare references to the
  literal GitHub Pages repository name (which must stay
  `lilydesignsystem.github.io` — GitHub requires it) were left alone.
  Also fixed `bin/sync-special-files`'s own `DOCS` constant, which
  generates every subproject's `INSTALL.md`/`CITATION.cff` and would
  otherwise have reverted the rename on its next run. Full record:
  CHANGELOG.md.
- **Docs site gains a live theme/text-size/share picker (2026-09-06)** —
  `lilydesignsystem.github.io`'s header now renders
  `@lilydesignsystem/svelte-theme-picker`, `-text-size-picker`, and
  `-share-picker` (real, published npm dependencies) on every page, via
  a new `src/lib/components/SitePreferences.svelte`. The theme picker
  ships with all 45 reference themes copied into `static/assets/themes/`;
  since the component-detail pages' live demos render real Lily class
  hooks, switching themes now visibly reskins those demos too, not just
  the picker itself. Full record: CHANGELOG.md.
- **Web Components helpers catalog (2026-09-03)** — an 8th
  `*-helpers` catalog, `lily-design-system-web-components-helpers`,
  ships the six pickers as `<lily-*-picker>` custom elements. It is a
  maintainer-directed **independent copy** of the HTML helpers catalog
  (which was already six vanilla custom elements), differing only in
  tag prefix and package naming; both catalogs carry a provenance note
  and nothing ports between them automatically. Verified at exactly
  the HTML catalog's test count (6 files / 346 tests) under the new
  tags. Helper packages 42 → 48. The same day closed Phase 8 of
  `tasks.md` (glyph-check coverage, picker spec topics, catalog
  framing, a `pnpm.overrides` guard, the breadcrumb family for the Web
  Components headless, measured icon scales for ⏸ and ➤, half-glyph
  doc fixes); full record: CHANGELOG.md.
- **Picker glyph convention reversed (2026-09-03)** —
  maintainer-directed reversal of the "glyphs never appear as bare
  characters" rule: the five picker glyphs (◑, 🌐︎, ⏸︎, ➤, 📅︎) now
  appear as bare literal characters in source, in both code and markup
  contexts, never a `\u` escape or HTML entity — a bare character is
  easy to type and proofread by eye, where an escape has to be
  mentally decoded. Reversed in `AGENTS/helpers.md` (+ 24 synced
  copies), `bin/test`'s enforcement, all 7 catalogs' 5 affected
  pickers (35 packages) including tests/examples, and ~90
  documentation files. Full unit suites re-run green in all 7
  catalogs (behaviourally unaffected — string equality doesn't care
  which source form produced the value). Full record: CHANGELOG.md.
- **P7-T19 publish scripts' dry-run fixed (2026-09-03)** —
  `bin/publish-helpers --dry-run` / `bin/publish-headless --dry-run`
  had been silently broken since the first real publish (2026-08-26):
  `npm publish --dry-run` still contacts the live registry and refuses
  on any already-published version, and `set -eu` turned that refusal
  into a hard abort before any later, possibly-unpublished package was
  ever reached. Fixed with a `publish_npm_package()` helper in both
  scripts that tolerates that one specific refusal in dry-run mode
  only, propagating every other failure unchanged. Verified for real
  against the live npm registry: both scripts now run to completion
  (exit 0) with a mix of already-published and never-published
  packages in the loop. Full record: CHANGELOG.md.
- **P7-T6 Web Components headless subproject, (2026-09-03)** —
  an 8th headless catalog, `@lilydesignsystem/web-components-headless`,
  ships 30 of the 491 canonical components as native custom elements
  with no framework runtime — a representative slice by explicit
  scope choice, not full parity with the seven full-catalog libraries
  above. Two architecture decisions: autonomous custom elements over
  customized built-ins (WebKit never implemented the latter and has
  said it will not), and light DOM only (no shadow root, so consumer
  CSS reaches every element the same way the other seven catalogs
  allow). Deliberately excluded and documented as a real, unsolved gap:
  every `*ListItem`/table-sub-element family (needs a tag+attribute
  selector only customized built-ins support — the same wrapper-host
  defect class §11.8's angular-headless fix closed) and the 92
  national personal identifier components. A real defect was found and
  fixed via the slice's own tests: `bar-chart.ts` destructured
  `NamedNodeMap` `Attr` nodes as `[key, value]` pairs (not iterable
  that way), fixed by using the existing `passThroughAttributes`
  helper. Verification: 163 tests across 30 files, `tsc --noEmit`
  clean, a non-empty built `dist/`, a dist-level smoke test (165 tests
  total), a clean Storybook build for all 30 stories, and root
  `bin/test` + `bin/check-links` passing with the subproject present.
  Not yet done: subtree push and npm publish. Full record:
  CHANGELOG.md; full architecture rationale: the subproject's own
  `spec/index.md`.
- **P7-T7 motion-picker helper landed in all 7 catalogs (2026-09-03)**
  — a sixth `*-picker` helper (`data-motion`), built as a Svelte
  canonical + 6 idiom ports, following each catalog's own
  text-size-picker shape. Its initial value defers to
  `(prefers-reduced-motion: reduce)` unconditionally, not behind an
  opt-in flag — the one behaviour difference from its three preference
  siblings. Glyph: pause sign (U+23F8 + U+FE0E). Nunjucks has one
  documented deviation (no `matchMedia` at render time, so the macro
  marks `motions[0]` and the client corrects it). The 45 reference
  themes, `bin/check-theme`, and `bin/smoke-packages` were extended to
  match. Verified per-catalog (316 new tests total across 7
  catalogs) and via a real end-to-end `bin/smoke-packages` run. Found
  a real, unrelated pre-existing defect in `bin/publish-helpers
--dry-run` along the way — see `tasks.md` P7-T19. Full record:
  [CHANGELOG.md](../../CHANGELOG.md).
- **P7-T5 visual regression baseline landed (2026-09-03)** — new
  `e2e/visual-regression.spec.ts` in svelte-sveltekit-examples: 30
  slugs across all 11 catalog categories × 3 themes (the app default,
  GOV.UK GDS, and `dark` for light/dark coverage) = 90 screenshots of
  the demo region only. Baseline committed and re-run confirmed
  zero-diff. Full record: [CHANGELOG.md](../../CHANGELOG.md).
- **P7-T18 vue-nuxt-examples storybook build fixed (2026-09-03)** — the
  "out-of-range parser error" recorded against `TimelineListItem.vue`
  was neither a Rolldown interop bug nor that file: `node_modules` had
  drifted out of sync with the committed lockfile (a stale
  `storybook@9.1.20`/`@vitejs/plugin-vue@5.2.4` installed against a
  lockfile correctly pinning `10.5.10`/`^6.0.8`), and Storybook 9.1.20's
  `@storybook/vue3-vite` doesn't support the `vite@8.2.2` this app's
  Nuxt 4 tree resolves. `pnpm install --frozen-lockfile` alone fixed
  it — 491/491 stories build clean, no code change needed. Incidental
  find: `ProgressCircle.test.ts` in this app and
  `svelte-sveltekit-examples` asserted a non-existent `"Progress"` ARIA
  role in 4/6 tests versus the canonical `"progressbar"`; fixed both.
  Full record: [CHANGELOG.md](../../CHANGELOG.md).
- **NuGet Trusted Publishing adopted, GitHub only (2026-09-02)** — the
  real P2-T2 publish attempt failed on a missing `NUGET_API_KEY`
  secret (never configured, not broken). Adopted OIDC
  [Trusted Publishing](../trusted-publishing/index.md) for NuGet instead
  of minting a long-lived key: `publish.yml` gained a `NuGet/login@v1`
  step (real-mode only) exchanging the job's GitHub OIDC token for a
  1-hour nuget.org key. Deliberate exception to "adopt when the whole
  fan-out is covered" — GitHub was already the only forge that could
  publish to NuGet, so nothing was demoted; npm keeps `NPM_TOKEN`
  pending its real Codeberg gap. `MAINTAINERS.md`, `SECURITY.md`,
  `docs/releasing.md`, and the trusted-publishing spec updated in the
  same change. Two steps remain outside this repo: the maintainer
  registering the nuget.org trusted-publisher policy and adding a
  `NUGET_USER` secret. Full record: [CHANGELOG.md](../../CHANGELOG.md).
- **AI attribution and publish authority revised (2026-09-02)** —
  two maintainer-directed governance reversals. `AI_STATEMENT.md` §4/§10
  now permit (and CONTRIBUTING.md recommends) a `Co-Authored-By:`
  trailer naming the AI tool on a commit — disclosure, not authorship
  or a sign-off; git's `Author`/`Committer` fields still always name
  the human. And a new [GOVERNANCE.md](../../GOVERNANCE.md) § AI agent
  publish authority authorizes an agentic session to decide a specific,
  already-prepared release meets a written readiness checklist and
  execute the real publish, without asking each time — what a release
  _contains_ stays the maintainer's alone. Full record: CHANGELOG.md.
- **P7-T11 angular-examples' 491 component specs fixed (2026-09-02)** —
  two prior investigations blamed a triplicated `@angular/core`
  dependency tree for every `setInput()` assertion silently failing;
  that tree had since converged to one copy via ordinary updates, and
  the real cause was a missing `tsconfig.spec.json` (the file
  `@analogjs/vite-plugin-angular` looks for to know which files are in
  its Angular-compiler program) — angular-headless had one,
  angular-examples never did. Added it, widened `vitest.config.ts`,
  added the matching `vitest-setup.ts`; all 492 spec files now pass,
  990/990 tests, no per-component changes needed. Full record:
  CHANGELOG.md.
- **LilyDesignSystem.Blazor.Headless 0.1.1 (2026-09-02)** — fixed a
  real nuget.org "Readme missing" package-validation warning on the
  already-published 0.1.0: the 5 Blazor helper packages already
  embedded their README via the standard `<PackageReadmeFile>` +
  `<None Include>` pair, but the headless package was missed. Added
  it; verified the packed `.nupkg` actually contains the readme
  content and the `.nuspec` references it. Full record: CHANGELOG.md.
- **P7-T12 pnpm version skew resolved (2026-09-02)** — set out to pick
  one pnpm major for the whole monorepo (CI mixed 10 and 11; this
  machine's tooling is 11) and found the version split wasn't the real
  problem: four `pnpm-workspace.yaml` files carried an unfilled
  template placeholder instead of `true` for their `allowBuilds`
  entries, and ten subprojects gitignored that file instead of
  committing it, so the committed repo state had no build-script
  allowlist for them at all under pnpm 11
  (`[ERR_PNPM_IGNORED_BUILDS]`). Fixing both also fully explains and
  corrects the prior day's note blaming this sandbox's network egress
  for html-headless's WebdriverIO suite — the real cause was
  chromedriver's own postinstall script being silently ignored, so it
  was never cached. Removed the now-redundant legacy
  `package.json#pnpm.onlyBuiltDependencies` field from all 13
  subprojects that had it, and moved `ci.yml`/`publish.yml` fully onto
  pnpm 11. Full record: CHANGELOG.md.
- **P1-T6 fresh verification sweep (2026-09-02)** — re-ran every suite
  in §11.4–§11.7 for real (not a restamp) across all 21 subprojects:
  unit (7 headless + 7 helper catalogs), Storybook coverage (file
  presence), and Playwright e2e + axe-core + responsive on all 7
  example apps. Found and fixed three real, previously-undetected
  defects rather than just refreshing dates: (1) seven table/gantt e2e
  spec files (`table-th`, `calendar-table-th`, `data-table-th`,
  `kanban-table-th`, `gantt-table-thead`, `gantt-table-tbody`,
  `gantt-table-tr`) asserted the wrong PascalCase heading name across
  all three JS frontend apps (svelte-sveltekit, react-next, vue-nuxt —
  21 files); (2) a scrollable-but-not-focusable `<pre>` code snippet on
  long-named component-detail pages (axe `scrollable-region-focusable`)
  — see §11.5b; (3) vue-nuxt-examples' locale-picker never restored a
  persisted locale on reload, because its Nuxt `useHead`-driven
  external ref was seeded with a concrete default value instead of
  empty, defeating the picker's own value-over-storage priority chain
  — fixed by seeding it empty, plus a `gotoAndWaitForTheme` hardening
  for a pre-existing, confirmed-flaky dynamically-appended-stylesheet
  race in that app's `accessibility.spec.ts` (same class of bug already
  fixed for Blazor and html-css-js-examples). Total e2e specs 5,852 →
  9,007, all green; angular-headless's own unit count grew 985 → 1,011
  and blazor-headless's 1,502 → 1,509 as a side effect of the §11.8
  attribute-selector migration's added regression tests. html-headless's
  WebdriverIO run could not be re-executed in this sandbox; at the time
  this was recorded as a confirmed chromedriver-download network block,
  but P7-T12 (2026-09-02) found and fixed the real cause — see
  spec/testing/index.md's html-headless row. Full record: CHANGELOG.md.
- **Angular headless wrapper-host semantics fixed (2026-09-01,
  angular-headless 0.3.0, breaking)** — closed the §11.8 open backlog
  item measured on the Angular app's first axe run. 51 components
  (the 20 `*ListItem` families, the 30 table sub-elements across
  `table`/`data-table`/`calendar-table`/`kanban-table`/`gantt-table`,
  and `Option`) switched from an element selector that wrapped their
  native tag to a combined tag+attribute selector on the native tag
  itself (`li[lily-breadcrumb-list-item]`, Angular Material's own
  idiom for list/table sub-elements), so a required parent-child
  content-model relationship (`<ol>`+`<li>`, `<table>`+`<thead>`, etc.)
  no longer has a wrapper element sitting inside it. The four composed
  pages and `rtl-demo` that had been carrying a direct-class-hook-
  markup workaround for exactly this now use the real components
  again. 491/491 vitest files (1011 tests), `ng-packagr` build clean,
  angular-examples build + 507-page prerender clean, full Playwright
  suite 1574/1574. `DateRange`/`ReviewDate` rendering `<div>` instead
  of the canonical `<span>` — a separate finding from the same axe
  run — remains open. Full record: angular-headless's own
  `spec/index.md`.
- **HTML example app axe + responsive suite failures resolved
  (2026-08-30)** — closed the §11.8 open backlog item measured
  2026-08-26. Two real defects, plus one flaky one found while chasing
  them: `responsive.spec.ts` composed-page routes used trailing-slash
  directory URLs against an app serving flat `.html` files (404s);
  `navigation-and-menus.html`'s dropdown menus wrapped `role="menuitem"`
  `<li>` in a bare `<ul>` (axe `list`/`aria-required-children`); and a
  parser-blocking-stylesheet race gave a flaky color-contrast finding on
  the same page, fixed with the `gotoAndWaitForTheme` wait already used
  for the parallel Blazor fix (P7-T17). No test cases added or removed;
  `accessibility.spec.ts` clean 29/29 across 5 repeats, full `e2e/`
  903/903. Also corrected long-standing drift: the national personal
  identifier catalog grew from its initial 80 components / 40 types
  (0.2.0, 2026-05-24) to the current **92 components / 46 types**
  (`AGENTS/national-person-identifiers.tsv`, committed 2026-05-30) but
  the old 80/40 figures had persisted in prose across the spec, both
  Claude Skills, `llms.txt`/`llms.json`, and the root special files —
  corrected repo-wide. Full record: [CHANGELOG.md](../../CHANGELOG.md).
- **Helpers hardening, 2026-07-21 – 2026-07-31** — the `*-select`/
  `*-button` helpers renamed to `*-picker` (`theme-picker`,
  `locale-picker`, `text-size-picker`, `share-picker`; every package
  reset to 0.1.0, nothing had published under the old names) and
  `share-picker` landed as the first helper owning an action rather
  than a preference; then five rounds of cross-catalog accessibility
  hardening (sibling-picker focus/typeahead/PageUp-PageDown fixes,
  locale-picker endonym labels, date-time-picker's `aria-disabled`/
  focus-return/status-region fixes, a pointer-selection-must-close
  contract clarification, and an idempotent-apply fix for a real
  Svelte infinite-loop freeze). Test counts climbed 1231 → 1847 across
  the seven catalogs as each round landed. Full record: CHANGELOG.md.

Older epochs (full detail in [CHANGELOG.md](../../CHANGELOG.md), one entry
per version):

- **0.6.0 (2026-07-03)** — Tooling hardening: `bin/test` exits non-zero
  on failure and cross-checks catalog/registries; `bin/generate-registries`
  and `bin/check-links` land; theme-picker/locale-picker reach 0.2.0.
- **0.5.0 (2026-07-03)** — Spec-driven development moves to `spec/`
  directories everywhere; the helpers layer and 45 reference themes
  land; the theme-picker/theme-select naming collision is resolved
  (catalog goes from 492 to 490 components).
- **0.4.0 (2026-05-30)** — Catalog grows from 487 to 492: `question`,
  `answer`, reworked `comment`, `addressograph-box`, `barcode-image`,
  `draft`; `qr-code` renamed `qr-code-image`.
- **0.3.0 (2026-05-30)** — 7th headless + 7th example pair (Angular 20
  - Analog.js) land, fully verified. Canonical national-identifier
    reference files committed at root.
- **0.2.0 (2026-05-24)** — Initial 80 national personal identifier
  components added (since grown to 92 — see the 2026-08-30 entry
  above), bumping the canonical count from 407 to 492. axe-core and
  the responsive sweep land on every example app.

## Full-catalog axe sweeps (moved from spec/index.md §11.5a–b)

#### 11.5a Full-catalog sweep findings (2026-08-27)

The first axe pass over all 491 `/components/{slug}` pages (plan
P4-T1) found 24 failures in 7 rule families, every one a real defect:

- **Demo-markup defects (21 entries in the canonical demo map, fixed
  and regenerated into every app):** `role="radio"` without
  `aria-checked` across the four rating-picker families;
  `menuitem`/`tab` roles rendered without their required
  `menu`/`menubar`/`tablist` parents; unlabelled inputs in the form,
  task-list and date-time-now demos (the last was outright corrupted
  markup); an unnamed `<select>` and listbox; `<dt>/<dd>` inside an
  `<ol>` in the summary-list demos; and a mockup-shell demo whose
  inline light background fought the theme's white text.
- **Shared theme-body defects (fixed in all 45 themes):** `.video-player`
  set a black background without pairing a text colour, and
  `.call-to-action` left inner links on the UA default blue over the
  primary fill.
- **Token defects (fixed in the DTCG source):** four NHS themes'
  accent colour was too light for white accent-content at small sizes
  (ai-label); darkened to L=0.52 with the reasoning recorded in each
  token's `$description`.

#### 11.5b Second full-catalog sweep finding (2026-09-02, plan P1-T6)

Re-running `e2e/axe-catalog.spec.ts` (P1-T6's fresh verification sweep)
found a new, unrelated regression: dozens of `/components/{slug}` pages
whose Usage/Import code snippet is long enough to overflow — mostly the
national personal identifier components, whose names are the longest in
the catalog — failed axe's `scrollable-region-focusable` rule. The
page's own app-shell CSS makes an overflowing `<pre>` horizontally
scrollable (`overflow-x: auto`, to stop a long line breaking page
layout) but the `<pre>` carried no `tabindex`, so keyboard users had no
way to actually scroll it. Fixed by adding `tabindex="0"` to the two
Usage/Import `<pre>` elements on the component-detail page — confirmed
via a full 491/491 re-run, not just the one failing page inspected first.
The same bare-`<pre>`-with-long-content shape exists in the other six
example apps' dynamically-generated component-detail pages (none of
them run an exhaustive per-catalog axe sweep, so none had a failing
test to catch it — nunjucks-eleventy-examples is the exception, since
its 491 component pages are hand/generator-authored static files that
mostly don't embed a code snippet at all), so the same `tabindex="0"`
was applied to those six as a precaution; only svelte-sveltekit's fix
is backed by an exhaustive re-run, but each app's own
`accessibility.spec.ts` sample stayed green after the change. Full
record: CHANGELOG.md.

## Completed backlog items (moved from spec/index.md §11.8)

- [x] Angular subprojects end-to-end verification — closed 2026-08-26.
      angular-headless was already fully verified (§11.2). The
      angular-examples app now emits **full-content static SSG HTML**:
      the route layer was moved off Analog's file-route convention onto
      an explicit 15-route table with plain lazy imports
      (`src/app/views/`, `app.routes.ts`), because the upstream
      injection defect — filed as
      [analogjs/analog#2498](https://github.com/analogjs/analog/issues/2498) —
      had regressed to an empty router in every mode, and even a
      self-owned `import.meta.glob` received empty modules for
      `.page.ts` files. Full record:
      [analog-ssg-notes.md](../../lily-design-system-angular-examples/docs/analog-ssg-notes.md).
      The app also gained the canonical detail-page shape (PascalCase
      H1, description, back link) backed by a generated
      `components-data.ts` registry.
- [x] Playwright e2e against angular-examples: landed 2026-08-26,
      1,542 specs green (see §11.4). angular-headless remains covered
      by its vitest + Storybook layers, matching the other headless
      libraries — none of which has a Playwright layer.
- [x] Blazor example app axe/responsive failures: resolved 2026-08-26.
      The 5 checks measured failing on the pre-theme tree pass under
      the theme-layer app (72/72 including theme switching) — the
      overflow went with the shared theme guards, and the
      document-title cases were circuit-timing flakes the reworked
      run no longer hits.
- [x] HTML example app axe + responsive suite failures: resolved
      2026-08-30 (commit `760f7e18b`). Two real defects: `responsive.spec.ts`'s
      composed-page routes used trailing-slash directory URLs against an
      app that serves flat `.html` files (404s, 20/40 checks); switched to
      `/{slug}.html`, matching `accessibility.spec.ts`'s existing shape.
      `navigation-and-menus.html`'s two dropdown menus wrapped
      `role="menuitem"` `<li>` in a bare `<ul>` inside `role="menu"` (axe
      `list`/`aria-required-children`); fixed to the canonical
      `<div role="menuitem">` contract with no list markup. Chasing the
      axe failure also found a flaky color-contrast violation on the
      same page's mobile-menu button — the same parser-blocking-vs-
      dynamically-appended-stylesheet race already fixed for Blazor's
      `/components/dialog` (P7-T17) — fixed with the same
      `gotoAndWaitForTheme` wait. `accessibility.spec.ts` clean 29/29
      across 5 repeats; full `e2e/` suite 903/903.
- [x] **Angular headless wrapper-host semantics.** Closed 2026-09-01
      (angular-headless 0.3.0, breaking). The first-ever axe run
      against the Angular app had shown that element-selector
      components break DOM structures with required parent-child
      semantics: the `<ol>` rendered by `lily-breadcrumb-list`
      contained `<lily-breadcrumb-list-item>` hosts, not `<li>` (axe
      `list` / `listitem`, serious). Fixed at the library level for
      the 51 affected components (the 20 `*ListItem` families, the 30
      table sub-elements across `table`/`data-table`/`calendar-table`/
      `kanban-table`/`gantt-table`, and `Option`): each now uses a
      combined tag+attribute selector on its native tag
      (`li[lily-breadcrumb-list-item]`, per Angular Material's own
      idiom for list/table sub-elements) instead of wrapping it, so
      there is no host element between a parent and a child with a
      required content-model relationship. The four composed pages
      (`page-layout`, `task-management`, `timeline-and-cards`,
      `book-an-appointment`) and `rtl-demo` that had been carrying a
      direct-class-hook-markup workaround for this now use the real
      components again. Verification: angular-headless `vitest run`
      491/491 files / 1011/1011 tests, `ng-packagr` build clean;
      angular-examples build + 507-page prerender clean, full
      Playwright suite 1574/1574 (including axe on every route this
      touched). Full record: angular-headless's own
      `spec/index.md`. The empty `date-range`/`review-date`
      `aria-prohibited-attr` finding from the same axe run is a
      separate, still-open defect (those components render `<div>`
      instead of the canonical `<span>`) — not fixed by this change;
      still worked around with direct class-hook markup in
      `timeline-and-cards.ts`.

### Moved from spec/index.md §14.1 on 2026-10-18

- **Demonstration pages render real examples (2026-10-06)** — every example app and the docs
  site show the demo's markup, live-rendered variants and a real usage example;
  `bin/generate-examples` and `bin/generate-site-pages`; the 80 placeholder docs-site pages
  were rebuilt from `components/{slug}/index.md`. See [examples](../examples/index.md).
- **Headless 0.4.0 released (2026-10-06)** — 16 new components (catalog 555 → 571): seven
  charts, `streaming-text`, `tool-call` + five inner parts, `mark`, `chat-composer`.
- **Headless 0.3.0 released (2026-10-05)** — 16 components from the Baby UI triage plus the
  breaking graphic + data-table structure for all charts; the picker tooltips; `NUGET_USER`
  must be the policy creator's username, not the owning organization.
- **Picker tooltips (2026-10-04)** — every picker gains a hoverable, dismissable
  `role="tooltip"`; see [helpers](../helpers/index.md).

## Improvement plan phases completed (moved from plan.md on 2026-10-30)

The finished phases of [plan.md](../../plan.md), with the research that led to them, their sequencing notes and the
plan's original definition of done. Their tasks stay in [tasks.md](../../tasks.md), all checked.

### Completed since the 2026-07-11 plan

Recorded so the delta is auditable; details in
[CHANGELOG.md](../../CHANGELOG.md) and [NEWS.md](../../NEWS.md).

- **Helpers**: renamed to `*-picker` at full depth; `share-picker` and
  `date-time-picker` added (five helpers × seven catalogs = 35
  packages); two accessibility-hardening sweeps; pointer-close made
  part of the contract; idempotent apply; 1,847 tests across the seven
  catalogs. All 30 JS helper packages published to npm at 0.1.0.
- **Headless publishing (was Phase 3)**: svelte, react, and vue
  headless published at 0.3.0 with real `dist/`, barrel exports,
  types, and `sideEffects: false` — after discovering 0.2.0 was
  unusable (declared a `main` that was never built). Verified by
  installing packed tarballs into scratch consumers.
- **Special files (new work)**: the repo root and all 22 subprojects
  (then published as subtree repositories) now carry the 16-file public-repo set (LICENSE,
  CITATION.cff, NEWS, COMPARISONS, BENCHMARKS, INSTALL, CONTRIBUTING,
  CODEOWNERS, MAINTAINERS, CHANGELOG, AI_STATEMENT, GOVERNANCE,
  SECURITY, CODE_OF_CONDUCT, RFC, README), propagated by
  `bin/sync-special-files` with link rewriting and per-repo generated
  CITATION/INSTALL, gated by `bin/test`. Spec topic:
  [spec/special-files-for-public-repos/](../special-files-for-public-repos/index.md).
- **Licensing**: the `CC BY-NC-SA` / MIT / ISC contradiction resolved
  to one SPDX menu (`MIT OR Apache-2.0 OR GPL-2.0-only OR GPL-3.0-only
OR BSD-3-Clause`) across `LICENSE.md`, spec §14, all 50 JS manifests
  and 5 `.csproj` files. "WCAG 2.2 AAA compliant" corrected to
  "Targets WCAG 2.2 AAA" in package descriptions. Wrong npm repository
  URLs (react/vue pointed at `github.com/lily`, an unrelated account)
  fixed in-tree; **the live registry copies stay wrong until a patch
  release** (P1).
- **`CONTRIBUTING.md`** exists (time / code / money), plus
  `GOVERNANCE.md`, `SECURITY.md`, `AI_STATEMENT.md`, `RFC.md` (twelve
  open questions), `.github/FUNDING.yml`.
- **Promotion plan**: [help/outreach/index.md](../../help/outreach/index.md)
  — audiences, channels, readiness gates. Its Gate 1 (license) is
  closed; Gate 2 (publish all frameworks) is this plan's P2.
- **Site**: `lilydesignsystem.github.io` gained per-framework
  tutorials, theming and helpers tutorials, help, why, about,
  comparisons — and a placeholder `lily-figma` route (P5 decides its
  fate).

### Research findings (2026-08)

What the systems Lily learns from are doing, and what it implies here.

1. **GOV.UK Frontend is at v6** (v6.0.0 breaking: new Sass
   architecture, **updated type scale, updated colours**; v6.1.0
   2026-03). **NHS.UK frontend is at a v10.0.0 pre-release** (v9.x
   added task-list and panel components). Lily's GDS and NHS reference
   themes were authored against the earlier visual languages, and
   nothing records which upstream version each theme tracks. →
   _Theme provenance pinning and a refresh pass_ (P3).
2. **GOV.UK's professional apparatus** — a public roadmap, a
   "what's new" page, a published accessibility strategy, disciplined
   versioned releases with migration notes, and explicit contribution
   criteria — is the visible difference between a maintained system
   and a repository. Lily now has the repo-side files; the site lacks
   the roadmap/news surfaces and the release discipline lacks tags. →
   P2 (release engineering) and P5 (site surfaces).
3. **Component maturity labels.** GOV.UK/USWDS mark components as
   experimental/stable and say what evidence backs them. Lily's 491
   components are uniformly presented, but their depth varies —
   honest labelling is the cheap, high-trust move that matches this
   project's stated ethos. → P4.
4. **Design tokens standardised.** The DTCG Design Tokens spec
   reached its **first stable version (2025.10)**; Style Dictionary
   v4, Figma Variables, Tokens Studio, Penpot and Sketch support it;
   adoption hit ~84% of surveyed teams in 2026. Lily's `--theme-*`
   flat-token convention predates this. A DTCG-format token source
   that _generates_ the custom properties would cost little, make the
   45 themes machine-consumable, and give the placeholder `lily-figma`
   page something real to say. → P3/P5, and RFC.md §RFC 6.
5. **Patterns, not just components.** NHS and GOV.UK ship
   task-oriented _patterns_ ("ask users for…", multi-page flows) above
   the component layer. Lily has composition patterns in AGENTS but no
   pattern-level guidance; the flagship scenario route (P6) is the
   first step and should be written up as a pattern doc, not only code.

### Phase 1 — Truth, hygiene, and registry cleanup

Goal: every live claim is true — in the spec _and on npm_.

1. **Reconcile catalog counts** (carried): identify the 491st
   component, verify full propagation, fix spec §11.4/§14 and any
   other stale 490s that state present-tense facts (point-in-time
   snapshot labels may stand with their dates).
2. **npm registry hygiene**: `npm deprecate` the three broken 0.2.0
   headless packages with an upgrade message; publish patch releases
   of svelte/react/vue headless so the corrected metadata (SPDX
   license menu, right repository URLs, "targets" wording) is what the
   registry serves.
3. **Angular examples Playwright e2e** (carried).
4. **Analog SSG**: file the drafted upstream issue; prototype the
   `@angular/build:application` prerender fallback (carried).
5. **Svelte dual-mirror specs** for the 80 national identifiers
   (carried).
6. **Fresh verification sweep**: re-run every suite in spec
   §11.4–§11.7; restamp tables (carried).
7. **Repo presentation**: GitHub topics + descriptions on all 23
   repos; two screenshots in the root README (styled example app vs
   the same markup unstyled); confirm/enable the SECURITY.md posture
   table (secret scanning, push protection, private vulnerability
   reporting) and record what is actually on.

### Phase 2 — Release engineering

Goal: every advertised artifact is installable, and releases are real
events with tags, notes, and provenance.

1. **Publish the remaining headless libraries**: html, angular,
   nunjucks to npm; blazor headless to NuGet — same verified-tarball
   discipline as 0.3.0. Push the five built blazor helper `.nupkg`
   files to NuGet.
2. **`bin/publish-headless`** (or extend `bin/publish-helpers`),
   dry-run by default (carried).
3. **Tags and GitHub Releases**: annotated tag per release, release
   notes generated from CHANGELOG sections, applied retroactively to
   0.2.0–0.6.0 where commits are identifiable.
4. **Supply-chain posture**: npm 2FA confirmed, `--provenance` on
   publishes from CI, tag-gated dry-run-default publish workflow
   (carried, extended). Optional: Zenodo DOI wired to CITATION.cff.
5. **Consumer smoke tests in CI**: install each published tarball into
   a scratch project and import/render 3 components — the check that
   would have caught the 0.2.0 breakage (carried).
6. **Versioning & release policy doc** `docs/releasing.md` (carried).

### Phase 3 — Themes live + tokens

Goal: the 45 themes become a user-visible capability with a
standards-based token layer underneath.

1. **Wire `theme-picker` into all 7 example app shells** (SvelteKit
   canonical first), curated list, localStorage persistence, e2e
   coverage (carried; renamed).
2. **Mount `locale-picker` and `text-size-picker`** in the shells too;
   consider `share-picker` on component-detail pages (carried,
   extended to the five-helper reality).
3. **`prefers-color-scheme` first-visit default** for theme-picker
   (opt-in prop; canonical then 6 ports) (carried).
4. **`bin/check-theme` conformance script** (carried).
5. **DTCG token source** (new): `themes/tokens/*.json` in Design
   Tokens 2025.10 format for the core `--theme-*` set; a generator
   emits the custom-property blocks the themes consume; drift between
   generated and committed CSS fails `bin/test`. Update RFC.md §RFC 6
   with the outcome.
6. **Theme provenance + refresh** (new): record the upstream version
   each reference theme tracks (GOV.UK Frontend v6.x, NHS.UK frontend
   v9/v10, USWDS, Spectrum, Protocol); refresh the GDS theme against
   v6's updated type scale and colours; document the deltas.
7. **Dark/high-contrast coverage audit** (carried).

### Phase 4 — Accessibility assurance

Goal: move from "targets WCAG 2.2 AAA" toward _demonstrated_ claims,
per-component and per-app.

1. **Full-catalog axe sweep**: all 491 `/components/{slug}` routes in
   the SvelteKit app; fix findings; record the baseline (carried).
2. **Accessibility statement + WCAG mapping** (new): a published doc
   in the GOV.UK accessibility-strategy mould — what is tested by
   what (axe AA rule sets, unit ARIA assertions, keyboard contracts),
   what is not, known gaps, and the audit intention already named in
   CONTRIBUTING.
3. **Component maturity labels** (new): `status` column
   (`experimental` / `beta` / `stable`) in the catalog metadata,
   surfaced in per-component docs and on the site; initial assignment
   rubric documented (test depth, screen-reader evidence, production
   use).
4. **Screen-reader testing matrix** (new): VoiceOver/NVDA/JAWS ×
   representative components; results recorded per component; the
   scarce-input ask in CONTRIBUTING becomes a structured intake.
5. **External audit readiness pack** (new): scope, environments, and
   the component list an auditor would need — so funding, if it
   arrives, converts to an audit without delay.

### Phase 5 — Documentation and site surfaces

Goal: the site carries the living surfaces a maintained system shows.

1. **News/what's-new route** on the site fed from NEWS.md; **roadmap
   route** fed from this plan (GOV.UK pattern; also closes the
   outreach plan's blog-route gate).
2. **Developer on-ramp in CONTRIBUTING**: dev setup, the copy-pattern,
   add-a-component walkthrough across all 14 subprojects + registries
   - CSS hook (the July P4-T1 content the current file lacks).
3. **`bin/generate-api-docs`**: per-component reference pages
   generated from `components/{slug}/AGENTS.md` into the site;
   idempotent; drift fails `bin/test` (carried).
4. **Migration guides**: NHS UK frontend → Lily and GOV.UK Frontend v6
   → Lily slug-mapping tables with gaps noted (carried, version
   -pinned).
5. **`lily-figma` decision** (new): either a community Figma library
   seeded from the P3 DTCG tokens, or replace the placeholder with an
   honest "not planned, here's why + RFC link". No "coming soon" left
   standing.
6. **Tutorials gain runnable end states**: each site tutorial's
   finished code exists in-repo (fixture or example-app route) and is
   verified (carried, reshaped — the tutorials now exist; the runnable
   artifacts do not).
7. **Doc quality gates in CI**: link check already runs; add spell
   check over docs and the site content (carried).

### Phase 6 — Examples deepening

Goal: examples demonstrate the system, not just the components.

1. **Composed-page parity matrix + backfill**, including first
   composed pages for nunjucks-eleventy (carried).
2. **Flagship "book an appointment" scenario** — SvelteKit first, then
   ports; ~30 components; Playwright + axe; written up as Lily's first
   _pattern_ doc (carried, extended per research finding 5).
3. **RTL demo route** per app (carried).
4. **`/components` search upgrade**: category + suffix filters
   (carried).

### Phase 7 — Tooling, CI, and stretch

1. **CI completeness** (new): headless unit suites (7), blazor helpers
   (`dotnet test`), one example-app Playwright smoke, and the P2
   consumer smoke — matrixed, cached, and green.
2. **`bin/test` profiling** (new): ~63 s today; find the hot loop
   (per-component file checks are the likely cost), target < 20 s
   without weakening any check.
3. **`bin/new-component` end-to-end generator** (carried).
4. **`bin/check-coverage` drift matrix** (carried).
5. **Visual regression baseline** (stretch, carried).
6. **Web Components headless library** (stretch, carried; also
   RFC-relevant — it would make Lily usable with zero framework).
7. **`motion-picker` helper** (stretch, carried; renamed from
   `motion-select`; follows the five-helper contract).

### Phase 18 — DHCW loose ends and competitive-position follow-ups (2026-10-29)

Goal: close what the DHCW review left unverified, and fix the defects Phase 16 found. Tasks P18-T1 to P18-T8 in
[tasks.md](../../tasks.md).

1. **Verification breadth**: Firefox and WebKit in the example apps' e2e (T1), feeding Core criterion (b); Playwright
   cases for overflow navigation in SvelteKit and Blazor (T2, T3).
2. **Correctness**: real modality for the five components that claim `aria-modal` without a focus trap (T6), and the
   Popover API where it replaces hand-rolled popups (T8).
3. **Reference drift**: the NHS England and NHS Scotland themes re-baselined to nhsuk-frontend 10 (T7).
4. **Catalog gaps from DHCW**: a `warning-text` component (T4) and a mobile bottom-navigation pattern (T5).

### Definition of done (whole plan)

- `bin/test` and `bin/check-links` pass; spec §11 tables restamped.
- All 7 headless libraries + all 35 helpers installable from a
  registry; broken versions deprecated; tags and GitHub Releases
  exist; consumer smoke tests run in CI.
- Theme switching live in all 7 example apps; DTCG token source
  generating the `--theme-*` layer; theme provenance recorded.
- Accessibility statement published; maturity labels on all 491
  components; full-catalog axe baseline recorded.
- Site has news + roadmap routes; api-docs generated from canonical
  metadata; migration guides published; no placeholder pages.
- Flagship scenario live in all 7 apps with its pattern doc.
- Outcomes folded back into `spec/index.md`, `CHANGELOG.md`, NEWS.md,
  and RFC.md where a question is answered.

### Sequencing notes for these phases

- Phase 1 first — registry hygiene and true claims before anything is
  amplified; it also closes outreach Gates 2–4 prerequisites.
- Phase 2 before any promotion push (help/outreach Gate 2).
- Phase 3 before Phases 5–6 (site and examples reference the live
  switcher and tokens).
- Phase 4 can interleave with 3; its maturity labels feed Phase 5's
  generated reference pages.
- Phase 7 items 1–2 can land any time and are cheap wins.

## Dated verification records (moved from spec/index.md §11.5, §11.6 and §12.1)

Moved word for word on 2026-12-17 (the Track 1 hygiene pass), so the entry-point spec states only current facts.

### §11.5 Accessibility audit (axe-core via Playwright)

Per-app axe-core baseline and the WCAG rule set live in
[spec/accessibility/index.md](../accessibility/index.md); all 7 example
apps are clean on their full route baseline as of 2026-09-02 (re-verified,
plan P1-T6). svelte-sveltekit's full 491/491 per-component catalog sweep
(`e2e/axe-catalog.spec.ts`) is clean again too — see §11.5a and §11.5b.

### §11.5a–b Full-catalog axe sweeps (2026-08-27, 2026-09-02)

The two sweep write-ups (24 demo-markup/theme/token defects, then the `scrollable-region-focusable`
code-snippet finding) moved to [history](#full-catalog-axe-sweeps-moved-from-specindexmd-115ab)
— they are dated records, not current state. The current baseline is in [accessibility](../accessibility/index.md).

### §11.6 Responsive viewport sweep

Ported to all 7 example apps across 4 viewport sizes (mobile, tablet,
desktop, 4K), asserting skip-link presence, `<main>`/H1 visibility,
and no horizontal overflow. Re-verified clean 2026-09-02. Per-app route
shapes and the exact viewport sizes: [spec/testing/index.md](../testing/index.md).

### §12.1, the May–July 2026 summary

- **May–July 2026** — 80 national identifiers (0.2.0), Angular pair
  (0.3.0), catalog 492 (0.4.0), helpers layer + themes + spec/
  directories + catalog 490 (0.5.0), tooling hardening (0.6.0).

## Related topics

- [overview](../overview/index.md)
- [tooling](../tooling/index.md)
- [testing](../testing/index.md)

## Sources

- [CHANGELOG.md](../../CHANGELOG.md)
- [spec/index.md](../../index.md)

## Catalog growth to 661 (moved from spec/index.md §5)

_Moved 2026-11-29 (tasks.md P48-T17), word for word; true as of the dates it gives._

**Current count: 661 components** (491 + 24 national-identifier types × 2, added 2026-09-22 in two same-day rounds — see `spec/national-identifiers/index.md` — + 16 added 2026-10-05, triaged from a survey of Baby UI: `one-time-password-input`, `multi-select`, `multi-select-with-extras`, `empty-state`, `show-more`, `kbd-shortcut`, `calendar-year-table`, `calendar-month-table`, `calendar-week-table`, `calendar-day-table`, `thinking`, `gauge-chart`, `heatmap-chart`, `radar-chart`, `sankey-chart`, `file-tree` — + 7 charts added 2026-10-05 from the same Baby UI survey: `pie-chart`, `ring-chart`, `funnel-chart`, `candlestick-chart`, `composed-chart`, `choropleth-chart`, `sunburst-chart` — + `streaming-text` (2026-10-05, deliberately narrow: a busy-aware status region, no sources/citations/actions) + `tool-call` with its five inner parts `tool-call-name`, `tool-call-status`, `tool-call-input`, `tool-call-output`, `tool-call-error` + `mark` (2026-10-05, a Lily idea prompted by the Baby UI survey, not a Baby UI component) + `chat-composer` (2026-10-05, Baby UI's chat input built narrowly: no model picker, menus or thread) + `heatmap-chart-with-year-of-days`, `middle-truncation` and `wheel-picker` (2026-10-23) + the `convert-div` family of seven (`convert-div`, `convert-from-div`, `convert-from-value-div`, `convert-from-unit-div`, `convert-into-div`, `convert-into-value-div`, `convert-into-unit-div`; 2026-10-24) + `picture` (2026-10-28: the native `<picture>` wrapper, from the Stephcraft responsive-CSS review) + `iban-input` and `iban-view` (2026-11-03, from the design system survey: the International Bank Account Number, in the forms group, not among the national identifiers) − `mutually-exclusive` (removed 2026-11-09: its contract promised checkboxes that uncheck each other, which no catalog implemented; use `radio-group` with a "None" option, a single `checkbox-input`, or `fieldset`) + seven healthcare display components (2026-11-14, [spec/healthcare-ui](../healthcare-ui/index.md)): `observation-view`, `allergy-record-list`, `allergy-record-list-item`, `medication-view`, `decision-support-card`, `early-warning-score-view`, `age-view`, then `numeric-rating-scale-picker` and `body-map` the same day; then the record lists the same day (tasks.md P28-T3): `record-list` and `allergy-`, `medication-`, `problem-`, `immunization-`, `procedure-` and `device-record-list`, each with an `-item`, `allergy-list` and `allergy-list-item` renamed `allergy-record-list` and `allergy-record-list-item`; then fourteen radio groups and inputs (2026-11-15): `red-amber-green-`, `red-orange-yellow-green-blue-`, `five-face-rating-`, `five-star-rating-`, `net-promoter-score-`, `color-` and `emoji-character-radio-group`, each with its `-radio-input`, replacing the thirteen pickers and picker buttons they supersede (`color-picker`, `emoji-character-picker` and the five rating and status pickers, each with its `-button`), which were removed; then `international-patient-summary` and `international-patient-summary-section` (2026-11-15, structure only: the root adds any missing required section, in words); then `duration-view` (2026-11-17, [spec/lessons/openehr](../lessons/openehr/index.md)); then `range-fieldset` (2026-11-17, [spec/lessons/retool](../lessons/retool/index.md), the maintainer's name for the two-thumb range); then twelve more national identifier types, 24 components (2026-11-18, [spec/national-identifiers](../national-identifiers/index.md)); catalog-registered and fully implemented in all 8 headless catalogs, including Web Components).

## Verified snapshots (moved from spec/index.md §11.4)

_Moved 2026-11-29 (tasks.md P48-T17), word for word; true as of the dates it gives._

#### 11.4 Verified (point-in-time snapshots; catalog counts updated to 490 on 2026-07-03, then 491 on 2026-07-07 with `image-cropper`)

> Full per-framework test counts, Storybook coverage, and Playwright
> e2e counts live in [spec/testing/index.md](../testing/index.md) —
> kept there rather than duplicated here. This section holds only the
> catalog-implementation checklist and a one-line pointer per suite;
> re-run the suites for current numbers.

- [x] `css-style-sheet-template.css` audit: 490 / 490 canonical slugs have
      a class hook; 3 additional documented sub-element hooks
      (`accordion-checkbox-input`, `accordion-checkbox-label`,
      `accordion-checkbox-panel`).
- [x] All 7 headless and 7 example subprojects implement all 637
      canonical components in the same canonical layout, including the
      national personal identifier components (Phase 2 per-subproject
      implementation, spec §11.8) and the Angular pair (angular-headless
      ships 490 / 490 working `.ts` + `.spec.ts` + `.stories.ts` triplets
      as of its 2026-05-30 verification; catalog counts have grown since).
- [x] Cross-subproject name consistency: TabGroup removed,
      `medical-record-red-box` renamed; no orphans remain.
- [x] Per-framework unit test suites cover every component in every
      headless subproject and helper catalog (re-verified 2026-09-02,
      all passing) — counts and runners: [spec/testing/index.md](../testing/index.md).
- [x] Per-framework CSS class-name audit: `bin/check-class-names` (2026-10-25) — all 637
      components in each of the 7 full-catalog headless libraries, and 597 of 597 in Web
      Components, carry their canonical kebab-case base class as the first token of a class
      list; part of `bin/test` and CI.
- [x] Storybook story coverage: 491 / 491 in svelte, react, vue, html,
      nunjucks, angular; Blazor deliberately has none — detail:
      [spec/testing/index.md](../testing/index.md).
- [x] Playwright e2e coverage on all 7 example apps (9,007 specs total
      as of 2026-09-02, up from 5,852 on 2026-08-26 as rtl-demo,
      theme-switching, site-preferences, and a full 491-page axe-catalog
      sweep landed) — per-app counts: [spec/testing/index.md](../testing/index.md).
      P1-T6's fresh sweep found and fixed two real, previously-undetected
      defects rather than just restamping dates — see §14.1.

## Highlights to 2026-11-19 (moved from spec/index.md §14.1)

_Moved 2026-11-29 (tasks.md P48-T17), word for word; true as of the dates it gives._

- **Unicode type-ahead (2026-11-19)** — listboxes and grids using the shared matcher can cycle through names starting
  with supplementary CJK characters and Hangul syllables. See [keyboard type-ahead](../internationalization/index.md#keyboard-type-ahead).
- **Contrast gate and dependency refresh (2026-11-02)** — `bin/check-theme --contrast --gate` in `bin/test` (no AA failure in 65 themes);
  `:user-invalid` in every theme; ESLint 10; patch and minor updates in 164 packages; Vitest 5 everywhere. See [CHANGELOG.md](../../CHANGELOG.md).
- **Modal dialogs, menus on the Popover API, form reset (2026-10-30)** — `dialog`, `alert-dialog`, `file-dialog` and
  `timeout-dialog` open with `showModal()` in every catalog; `dropdown-menu`, `split-button`, `action-group` and
  `context-menu` are `popover="auto"` in all nine libraries; the theme-picker's `variant="select"` in all eight
  catalogs; form reset restores the Markdown and Org editors and `filter`. See
  [competitive-position](../competitive-position/index.md).
- **Proof and worldwide equity (2026-10-29)** — `warning-text` (catalog 583); the shared listbox machine in six
  libraries; Lily Core and the self-assessed ACR (`bin/generate-core`, 0 members while the screen-reader matrix is
  empty); strict DTCG 2025.10 tokens; Firefox and WebKit in every example app's e2e; `bin/check-worldwide` and the
  Gregorian, digit, RTL and currency fixes from the [worldwide audit](../internationalization/worldwide-audit.md).
- **Responsive rules and `picture` (2026-10-28)** — `AGENTS/responsive.md`, container queries and scoped overflow in
  the 65 themes, `grid` `minColumnWidth`, `picture` (catalog 582). See [responsive](../responsive/index.md).
- **Editors and time zones (2026-10-24)** — `markdown-editor` and `org-editor` in all nine catalogs;
  `time-zone-picker` with CLDR names in 64 languages. See [zone-names](../zone-names/index.md).

- **Label packs, critical path and parity (2026-10-18)** — 64 per-locale `labels` packs (63 unreviewed drafts) with loaders for every catalog; the optional Gantt critical-path helper (calendar or working-day lag); the Gantt `criticalLabel` and kanban title editing in all eight catalogs; `bin/check-helper-docs`, `bin/check-label-packs`, `bin/verify-published`. See [label-packs](../label-packs/index.md).
- **`menu-picker` and `settings-picker` (2026-10-08)** — two more `*-picker`s: a hamburger and a cog icon button opening a
  dropdown of whatever the app provides, in all eight catalogs. See [menu-picker](../menu-picker/index.md),
  [settings-picker](../settings-picker/index.md).
- **`link-picker` and a leftmost link picker in `picker-bar` (2026-10-07)** — an eighth `*-picker`: a home icon opening a
  disclosure of page links the app defines (Home, About Us, Contact Us, Privacy Policy, …), in all eight catalogs, with
  `picker-bar` 0.3.0 rendering it first when given `links`. See [link-picker](../link-picker/index.md).

## Record editor: one spec (2026-12-17, tasks.md P86-T5)

`spec/record-editor/index.md` described a design that was never built (typed values, `createRecordEditor`, `diffRecord`,
`validateRecord`, inline, dialog and drawer placements), while the package's own `spec/index.md` described what ships
(string values, `createRecordDraft`, a minimal patch, `RecordEditorDialog`). The two were merged: the shipped rules became
the normative v1, the unbuilt design a staged v1.1 under the shipped names, and the package's spec became a pointer.

---

Lily™ and Lily Design System™ are trademarks.
