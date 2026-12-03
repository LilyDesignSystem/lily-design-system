# Lily Design System™ — Improvement Tasks

Checklist companion to [plan.md](plan.md), revision 2026-08-26. Task
IDs are `P{phase}-T{n}` and restart from this revision; the 2026-07-11
task list is superseded (its completed items are recorded in plan.md
§"Completed since the 2026-07-11 plan").

Rules for the executing agent:

- Do a task's **Verify** step before checking its box; `bin/test` must
  also exit 0 at the end of every session.
- Follow `AGENTS/*.md` binding rules. Svelte subprojects are canonical;
  implement there first, then port to the other frameworks.
- The helpers are eleven `*-picker` packages (`motion-picker` joined 2026-09-03, `search-picker` 2026-10-02,
  `link-picker` 2026-10-07, `menu-picker` and `settings-picker` 2026-10-08, `time-zone-picker` 2026-10-24) plus `picker-bar` and the grid-like
  `data-grid`, `kanban-board`, `gantt-chart`, `calendar` and `filter` (167 packages across nine catalogs); `*-select` naming is obsolete.
- Run `bin/sync-special-files` after touching any root special file.
- Reference completed task IDs in commit messages. When a task changes
  something the spec claims, update `spec/index.md` (and the relevant
  `spec/{topic}/index.md`) in the same commit.

## Work in progress handoff — 2026-11-20

- Shared test coverage is gated above 95% (95.43% lines, 95.25% functions).
- This batch closes P12-T9 and P13-T3/P13-T9, plus the completed quality, documentation, theme, skill and CI work
  recorded in each checked task below.
- The next bounded code task is P13-T7 (review the remaining Alpine parity allow-list and compare Alpine props). P12-T11
  is the next larger refactor. Tasks explicitly marked “maintainer decision”, native-speaker review, screen-reader
  evidence, publishing, or external audit remain open and need their named authority or person.
- `bin/test` passed immediately before commit `09ed37e18`. After merging `origin/main`, conflict resolution, shell/Node
  syntax checks, staged whitespace checks and `bin/sync-special-files --check` passed; the post-merge `bin/test` rerun
  was interrupted on the maintainer's request before it produced a failure or completion result.

## Phase 1 — Truth, hygiene, and registry cleanup

- [x] **P1-T1 Reconcile catalog counts (490 vs 491).**
      `components.tsv` has 491 rows; `spec/index.md` §14 says 490 rows and
      §11.4's header says "catalog counts updated to 490". Identify the
      491st component (diff against the 0.6.0 state), confirm it exists in
      all 14 implementation subprojects, registries, demo maps, github.io,
      and `css-style-sheet-template.css`; fix every present-tense stale
      count (dated snapshot records may stand, restamped by P1-T6).
      Verify: `wc -l < components.tsv` matches every live count in
      `spec/index.md`, `AGENTS/*.md`, root docs; `bin/test` passes.

- [x] **P1-T2 Deprecate the broken 0.2.0 headless packages on npm.**
      `npm deprecate lily-design-system-{svelte,react,vue}-headless@0.2.0`
      with a message naming the cause (declared `main` never built) and
      the fix (`>=0.3.0`).
      Verify: registry metadata for each 0.2.0 shows the deprecation
      string (`npm view <pkg>@0.2.0 deprecated`).

- [x] **P1-T3 Patch-release svelte/react/vue headless (0.3.1).**
      Ships the corrected in-tree metadata to the registry: SPDX license
      menu, `LilyDesignSystem` repository URLs (react/vue currently point
      at `github.com/lily`, an unrelated account), "Targets WCAG 2.2 AAA"
      description. No code change; CHANGELOG entries say so.
      Verify: `npm view <pkg> repository.url license description` shows
      the corrected values for all three.

- [x] **P1-T4 Angular examples Playwright e2e.**
      Mirror the SvelteKit suite (home, catalog, per-slug detail, composed
      pages) in `lily-design-system-angular-examples`; update spec §11.4.
      Verify: `npx playwright test` passes in the subproject.

- [x] **P1-T5 Analog SSG: file upstream + prototype fallback.**
      File `docs/analog-ssg-issue.md` against analogjs/analog and record
      the URL in `analog-ssg-notes.md` + spec §11.8; prototype
      `@angular/build:application` prerender. Adopt whichever yields
      full-content static HTML, or document why neither does.
      Verify: issue URL recorded; either `grep` of a known component name
      in prerendered `dist/` HTML succeeds, or notes updated with
      findings.

- [x] **P1-T6 Fresh verification sweep.**
      Re-run every suite in spec §11.4–§11.7 (unit, Storybook, Playwright,
      axe, responsive); restamp tables with 2026-08/09 dates and current
      counts.
      Verify: no §11.4–§11.7 table carries a pre-2026-08 date without a
      "historical" label.
      Done 2026-09-02: every table in spec/testing/index.md and
      spec/index.md §11.4–§11.7 now carries a 2026-09-02 date (the one
      exception, html-headless's WebdriverIO row, is explicitly labelled
      "browser run not re-executed" with the confirmed reason). Found and
      fixed three real defects along the way rather than just restamping —
      full record: CHANGELOG.md "P1-T6: fresh verification sweep across all
      21 subprojects".

- [x] **P1-T7 Svelte dual-mirror specs for the 80 national
      identifiers**, matching the existing 407-spec shape; reconcile the
      target count with P1-T1.
      Verify: `vitest run` passes; spec-file count equals catalog count.

- [x] **P1-T8 GitHub topics + descriptions on all 23 repos.**
      4–6 topics each covering language, framework, domain, artifact type
      (`design-system`, `accessibility`, `headless-ui`, framework,
      `wcag`); one-line description matching the repo's INSTALL.md
      opening.
      Verify: `gh repo view LilyDesignSystem/<repo> --json
repositoryTopics,description` non-empty for all 23.

- [x] **P1-T9 Root README screenshots.**
      Two images in `assets/images/`: a styled example-app page, and the
      same markup unstyled — embedded near the top of `index.md`.
      Verify: images exist, referenced from `index.md`, `bin/check-links`
      passes.

- [x] **P1-T10 Confirm/enable the SECURITY.md posture table.**
      Secret scanning, push protection, private vulnerability reporting,
      Dependabot security updates, branch protection on `main` — enable
      where possible, then update SECURITY.md's NOTE block to state what
      is actually on (and sync).
      Verify: `gh api repos/LilyDesignSystem/lily-design-system --jq
'.security_and_analysis'` matches the table; SECURITY.md NOTE
      updated; `bin/sync-special-files --check` passes.

## Phase 2 — Release engineering

- [x] **P2-T1 Publish html, angular, nunjucks headless to npm.**
      Same discipline as 0.3.0: real `dist/`, barrel, types,
      `sideEffects: false`, `files` allowlist, tarball installed into a
      scratch consumer before publish. Update INSTALL.md's publication
      table (root + synced).
      Verify: `npm view lily-design-system-{html,angular,nunjucks}-headless
version` succeeds; scratch-consumer smoke renders 3 components each.

- [x] **P2-T2 Publish blazor headless + the 5 blazor helper packages
      to NuGet.** Done 2026-09-02 via the real `publish.yml` run
      (33672811301), authenticated with OIDC Trusted Publishing
      (`NuGet/login@v1` + `NUGET_USER`, no `NUGET_API_KEY` secret ever
      existed — see spec/trusted-publishing/index.md). All 6 pushes
      confirmed "Your package was pushed": `LilyDesignSystem.Blazor.Headless`
      0.1.1, `.ThemePicker`/`.LocalePicker`/`.TextSizePicker`/`.SharePicker`/
      `.DateTimePicker` 0.1.0. `dotnet add package LilyDesignSystem.Blazor.ThemePicker`
      404'd immediately after — nuget.org's first-publish validation/indexing
      window for a brand-new package ID, not a push failure; re-verify listing
      once indexing completes.

- [x] **P2-T3 `bin/publish-headless`** (or extend `bin/publish-helpers`)
      with dry-run default; document in spec/tooling + AGENTS/lily.md.
      Verify: dry-run succeeds for all 7 packages; docs linked.

- [x] **P2-T4 Tags + GitHub Releases.**
      Annotated tag per release with notes from the CHANGELOG section;
      retroactive tags for 0.2.0–0.6.0 where the commit is identifiable;
      release process added to `docs/releasing.md` (P2-T6).
      Verify: `git tag` lists them; `gh release list` shows notes.

- [x] **P2-T5 Publish provenance + CI publish workflow.**
      Tag-gated workflow, dry-run by default, `npm publish --provenance`
      from CI, 2FA confirmed on the npm account. Optional: Zenodo DOI
      added to CITATION.cff.
      Verify: workflow runs green in dry-run on a test tag; a subsequent
      real publish shows the provenance badge on npm.

- [x] **P2-T6 `docs/releasing.md`**: semver rules, the two stable
      contracts (class hooks, keyboard/ARIA), per-subproject CHANGELOGs,
      subtree-vs-package consumption, deprecation policy (0.2.0 as the
      worked example).
      Verify: `bin/check-links` passes; linked from CONTRIBUTING.md.

- [x] **P2-T7 Consumer smoke tests in CI.**
      Per published package: install the packed tarball into a scratch
      project, import the barrel, render 3 components. This is the check
      that would have caught 0.2.0.
      Verify: CI job green; seeded fault (break an exports map on a
      branch) is caught.

## Phase 3 — Themes live + tokens

- [x] **P3-T1 Theme-picker in the SvelteKit example shell (canonical).**
      Curated list (NHS England patient default; NHS Scotland/Wales; GOV.UK
      GDS; USWDS; Spectrum; Protocol; general light/dark), localStorage,
      managed `<link>` + `data-theme` per `AGENTS/helpers.md`.
      Verify: Playwright switches theme, asserts `data-theme` + swapped
      href persist across reload.

- [x] **P3-T2 Port the theme switcher to the other 6 example apps.**
      Verify: each app's e2e gains and passes the switch test.
      Done 2026-08-26, all six: react-next (71/71), vue-nuxt (68/68),
      angular (1,545/1,545), html-css-js (theme spec 3/3; its
      axe/responsive debt is pre-existing and logged in spec §11.8),
      nunjucks-eleventy (60/60), blazor-web (72/72 — the theme-layer app
      also cleared its 5 previously-failing checks; helper via local
      ProjectReference until the NuGet push unblocks).

- [x] **P3-T3 Mount locale-picker + text-size-picker in all 7 shells**;
      evaluate share-picker on component-detail pages (adopt or record
      the decision).
      Verify: e2e asserts `lang`/`dir` and `data-text-size` application.
      Done 2026-08-26: all seven shells carry theme + locale + text-size,
      each app with a site-preferences e2e (lang, Arabic dir=rtl flip,
      data-text-size, persistence). Share-picker: **recorded, not
      adopted** — its `targets` are an editorial/per-product decision the
      demo apps should not fake, and the detail pages have no share story
      to tell; revisit if a real destination list emerges.

- [x] **P3-T4 `prefers-color-scheme` first-visit default** (opt-in
      prop; Svelte canonical then 6 ports; minor bumps; CHANGELOGs).
      Verify: unit tests cover both schemes + storage override;
      `bin/publish-helpers` dry-run green.
      Already implemented when audited 2026-08-27: `detectFromSystem`
      ships in all seven catalogs with §7.20 spec tests (off unless opted
      in, storage wins, both schemes) — the July task predated the
      feature landing. Nothing to build.

- [x] **P3-T5 `bin/check-theme` conformance script.**
      Each `themes/*.css`: `:where(...)`-wrapped hooks that exist in
      `css-style-sheet-template.css`; core `--theme-*` tokens declared.
      Verify: exits 0 on all 45 themes; wired into `bin/test`.
      Done 2026-08-27, with contracts corrected to what the themes really
      promise: hooks resolve against components.tsv (+ sub-classes and
      helper hooks), the consumer-wins mechanism is `@layer lily` OR
      top-level `:where()`, the pinned token set is the real `--color-*` /
      `--lily-*` / `--radius-*` contract (not `--theme-*`), the
      `data-theme` guard must equal the filename slug, and the shared
      appended sections are pinned byte-identical (the component body is
      deliberately per-variant). Four fault classes seeded and bitten.
      The first run found real drift, all fixed across the 45: invented
      hooks (`.link`, `.scroll-view`, `.tree-view`, one `.submit-button`)
      and six NHS themes whose truncated guards the picker never set.

- [x] **P3-T6 DTCG token source.**
      `themes/tokens/*.json` in Design Tokens 2025.10 format for the core
      `--theme-*` set; generator emits the custom-property blocks; drift
      fails `bin/test`; RFC.md §RFC 6 updated with the outcome.
      Verify: generator run twice → no diff; a hand-edit to generated CSS
      fails the gate; tokens validate against the DTCG schema.
      Done 2026-08-27: 45 `themes/tokens/*.json` in DTCG 2025.10 form
      (structured oklch/srgb color values, dimension objects, token
      commentary as $description), extracted losslessly (value-diff
      against the originals: none), canonical generation idempotent,
      drift check wired into bin/test and bite-proven. Scope: the
      per-theme primitives only — the derived `--lily-*` layer and
      component body stay CSS, being shared logic not per-theme data.
      RFC 6 updated.

- [x] **P3-T7 Theme provenance + GDS/NHS refresh.**
      Header comment per reference theme naming the upstream system and
      version tracked (GOV.UK Frontend v6.x, NHS.UK frontend v9/v10,
      USWDS, Spectrum, Protocol); refresh the GDS theme against v6's
      updated type scale/colours; record deltas in `spec/theme/index.md`.
      Verify: every `themes/*.css` carries a provenance header;
      `bin/check-theme` passes; spec matrix updated.
      Done 2026-08-27: all 45 carry exactly one "Upstream tracked:" line
      (now check-theme's sixth assertion); the GDS theme is refreshed to
      the v6.0.0 web palette (green #0f7a52, red #ca3535; blue/black/
      focus-yellow unchanged); NHS themes pin v9.x with a re-check note
      for v10's stable release; Wales pins the DHCW system.

- [x] **P3-T8 Dark/high-contrast variant audit** across families;
      coverage matrix in `spec/theme/index.md`; backfill or record
      deliberate exclusions.
      Verify: matrix matches `ls themes/`.
      Done 2026-08-27: 31 light / 14 dark computed from `color-scheme`;
      reference families are deliberately light-only (their upstreams are
      light-first; a dark NHS would be speculation presented as
      reference); no dedicated high-contrast theme ships — recorded as a
      real gap with WCAG 1.4.6 as the bar for building one, not a
      relabel of an aesthetic theme.

## Phase 4 — Accessibility assurance

- [x] **P4-T1 Full-catalog axe sweep** on all 491 `/components/{slug}`
      routes in the SvelteKit app; fix findings; baseline in spec §11.5.
      Verify: sweep exits clean; baseline table updated.
      Done 2026-08-27: `e2e/axe-catalog.spec.ts` (a test per catalog
      entry) — first run 467/491, now 491/491. The 24 failures split
      three ways: 21 demo-map defects (radio roles without aria-checked,
      orphaned menuitem/tab roles, unlabelled inputs, one corrupted demo
      string), 2 shared theme-body defects (video-player text-on-black,
      call-to-action UA-blue links), and 4 NHS themes' accent too light
      for white content — fixed in the DTCG token source. §11.5a records
      the details; standard suites re-verified (74/74; angular spot-check
      29/29 with the propagated demos).

- [x] **P4-T2 Accessibility statement + WCAG mapping**
      (`docs/accessibility-statement.md`, surfaced on the site): what is
      tested by what, what is not, known gaps, audit intention. "Targets"
      wording throughout; no "compliant" claim.
      Verify: `bin/check-links` passes; linked from README, site, and
      SECURITY.md's closing section.
      Done 2026-08-28: docs/accessibility-statement.md (verified-by table,
      the not-verified-by-anything section, review-with-practice rule) +
      a site /accessibility route in the main nav; linked from README,
      SECURITY.md, CONTRIBUTING.md.

- [x] **P4-T3 Component maturity labels.**
      `status` field (`experimental`/`beta`/`stable`) added to catalog
      metadata (`components/{slug}/AGENTS.md` + a rubric doc); surfaced in
      per-component docs and the site catalog; initial assignment
      documented (test depth, screen-reader evidence, production use).
      Verify: all 491 components carry a status; `bin/test` gains a check
      that none is missing; rubric linked from spec/components.
      Done 2026-08-28: evidence-based mechanical rubric (stable = exercised
      in composed flows, 151; beta = the seven-framework default, 332;
      experimental = the newest batch, 8) recorded in spec/components with
      promotion rules. Status lives as a bullet in each AGENTS.md and a
      line in each index.md; the site registry generator reads it from the
      canonical metadata and the catalog renders a badge, so the site
      cannot drift. bin/test asserts exactly one valid Status per
      component (bite-proven).

- [/] **P4-T4 Screen-reader testing matrix.**
  VoiceOver + NVDA (JAWS as funded) × ~20 representative interactive
  components; per-component results recorded; CONTRIBUTING's ask
  becomes a structured intake template (issue form).
  Verify: matrix doc exists with ≥20 rows of real results; issue
  template live.
  Structure done 2026-08-28: docs/screen-reader-matrix.md (twenty
  representative components matched to audit tier 1, result
  vocabulary, per-combination environment format, a sessions ledger
  every cell must trace to) and the screen-reader-report issue form,
  linked from CONTRIBUTING. **Every result cell is deliberately
  empty** — the verify clause wants real results, and this project
  does not record announcements nobody observed. Open remainder: the
  human sessions (the maintainer's VoiceOver would be the first).

- [x] **P4-T5 External audit readiness pack**
      (`docs/audit-readiness.md`): scope, environments, component list,
      known-issues register — so funding converts to an audit without
      delay.
      Verify: doc exists, linked from CONTRIBUTING's money section.
      Done 2026-08-28: docs/audit-readiness.md — tiered scope (interactive
      core incl. the five hand-rolled helper patterns first; composed
      flows; sampled long tail), harness environments, the day-one
      materials, and the publish-the-report-verbatim ask.

## Phase 5 — Documentation and site surfaces

- [x] **P5-T1 News + roadmap routes on the site.**
      `/news` fed from NEWS.md; `/roadmap` fed from plan.md's phases
      (GOV.UK pattern). Closes the outreach plan's blog-route gate.
      Verify: both routes build and render current content; site nav
      links them.
      Done 2026-08-28: bin/sync pipes the canonical NEWS.md and plan.md
      into the site's content dir (so the standalone github.io subtree
      builds alone); the routes render them at build time via marked with
      repo-relative links rewritten to canonical GitHub URLs (the
      sync-special-files rule, applied client-side); both prerender with
      real content and sit in the main nav. Zero hand-maintained copy —
      the site cannot drift from the files.

- [x] **P5-T2 Developer on-ramp in CONTRIBUTING.**
      Dev setup, monorepo + subtree model, the copy-pattern, full
      add-a-component walkthrough (14 subprojects + docs + registries +
      CSS hook), `bin/` tool guide.
      Verify: walkthrough dry-run on a scratch slug passes `bin/test`,
      then reverts cleanly.
      Done 2026-08-28: docs/developing.md (linked from CONTRIBUTING's new
      on-ramp section) — setup, monorepo shape, bin/ tool order, and the
      seven-step walkthrough derived by actually performing it: a
      scratch-probe component was added until bin/test passed (which
      revealed the true gate set: svelte + sveltekit-copy + nunjucks
      implementations ARE machine-gated; the single-line demo-map format
      is mandatory) and then reverted to a clean tree. The walkthrough
      carries an honesty note naming the frameworks bin/test does not yet
      gate (the check-coverage gap, P7-T4).

- [x] **P5-T3 `bin/generate-api-docs`**: per-component reference from
      `components/{slug}/AGENTS.md` into the site; idempotent; drift
      fails `bin/test`.
      Verify: run twice → no diff; site builds; a seeded metadata edit is
      caught.
      Done 2026-08-28: a marked "Canonical contract" region on each of the
      491 site pages, rendering Metadata/ARIA/Keyboard/Props straight from
      AGENTS.md (curated page prose untouched — the generator owns only
      its region, the existing marker-region precedent). Idempotent;
      --check wired into bin/test; a seeded HTML-tag edit caught; braces
      emitted as entities because the output lands in Svelte template
      markup (area-chart's `{ name: string }` prop type broke compilation
      before that). Site builds with all 491 sections prerendered.

- [x] **P5-T4 Migration guides**: `docs/migrating/nhs-uk.md` (v9/v10)
      and `docs/migrating/govuk.md` (v6) — component → Lily slug tables,
      gaps noted.
      Verify: every referenced slug exists in `components.tsv`;
      `bin/check-links` passes.
      Done 2026-08-29: mapped against the live GOV.UK (37) and NHS (38)
      component indexes. 31/37 and 36/38 resolve directly; gaps are
      honestly typed — page-level patterns GOV.UK documents as components
      but Lily treats as composition (cookie banner, exit-this-page,
      feedback), one better served by a helper than a component
      (language navigation -> locale-picker), and two genuine catalog
      gaps (character count, textarea) pointed at RFC.md rather than
      papered over. Every slug reference verified against components.tsv
      before publishing. Linked from COMPARE.md.

- [x] **P5-T5 `lily-figma` decision.**
      Either seed a community Figma library from P3-T6 tokens and document
      it, or replace the placeholder with an honest not-planned page
      linking RFC.md §RFC 6. No "coming soon" remains.
      Verify: the route renders real content either way.
      Decided 2026-08-29: not-planned, with a real self-serve path. A
      maintained Figma library/plugin is a separate ongoing commitment
      this project has not taken on. The page instead documents importing
      a theme's DTCG tokens (themes/tokens/*.json, shipped P3-T6) into
      Figma via the existing Tokens Studio community plugin — gets you
      Lily's colours and shape tokens, not Lily's components as Figma
      components, and says so. Links RFC 6 for what would change the
      decision. No "coming soon" remains; the route was an orphan (no
      inbound nav links) and stays one, honestly.

- [x] **P5-T6 Tutorials gain runnable end states.**
      Each site tutorial's finished code exists in-repo (fixture or
      example-app route) and is referenced from the tutorial; verified by
      build/test.
      Verify: per-tutorial verify commands documented and green.
      Done 2026-08-29 by compiling every framework tutorial's exact
      snippet (svelte/server, tsup, vue SSR compile, ng-packagr source,
      Blazor component source, and a byte-check against html/nunjucks'
      plain markup) rather than assuming they worked. Found and fixed a
      real, identical defect in **four of seven** framework tutorials
      (svelte, react, vue, angular) plus Blazor: the Step-3 form snippet
      nested a separate `Label` component inside `Field`, which renders
      TWO labels (one empty, `for` mismatched) because `Field` already
      renders its own from a `label` prop it has in every framework —
      confirmed by rendering the broken version and seeing the duplicate
      `<label>` in the output. All five corrected to the one-label form
      that matches each example app's real, e2e-and-axe-tested
      contact-form route, which each tutorial now links. The theming and
      helpers tutorials' five helper snippets and combined example were
      compiled individually against the published 0.1.1 packages and held
      up unchanged — both gain a verified note.

- [x] **P5-T7 Spell-check gate in CI** over root docs + site content
      (cspell with a project dictionary).
      Verify: CI green; a seeded typo on a branch is caught.
      Done 2026-08-29: cspell.config.yaml (en_US + en_GB, so `behaviour`/
      `colour`/`organisation` don't trip it) + a categorised
      `.cspell/project-words.txt` (150 words: acronyms, tool/brand names,
      coined technical terms, and the 30+-country national-identifier
      names in their native spelling — every one traced to an actual
      finding, none bulk-added). Scope is root `*.md`, `docs/`, `help/`,
      and the site's **hand-authored** routes; the 491 generated
      `/components/{slug}` pages are excluded (they bake `components/*/
index.md` prose into giant escaped JS-string literals — checking
      491 dirs of catalog prose, much of it in 30+ languages, is a
      separate and much larger undertaking than "docs + site content"
      asks for). Bite-proven: a seeded typo in CONTRIBUTING.md was caught,
      then the file was restored byte-identical. Wired as its own CI job.

## Phase 6 — Examples deepening

- [x] **P6-T1 Composed-page parity matrix** (12 routes × 7 apps) in
      `spec/examples/index.md`; backfill gaps, including first composed
      pages for nunjucks-eleventy; un-skip its responsive sweep.
      Verify: matrix matches reality; per-app e2e passes on new routes.
      Done 2026-08-29: matrix computed — six apps already had all 12,
      nunjucks-eleventy had none. Ported all 12 from html-css-js into
      `layouts/page.njk` templates; extended `accessibility.spec.ts` and
      `responsive.spec.ts`. Chasing apparent flakiness on the new routes
      surfaced four real, pre-existing defects (none specific to the new
      pages — the worst reproduced on the untouched home page): a
      cascade-layer bug where the app's own unlayered `reset.css` was
      silently beating the theme's `@layer lily` component rules
      regardless of specificity (header locale-picker: white text on its
      own white surface); two component CSS files never wired into
      `main.css`'s `@import` list (net-promoter-score-picker family,
      five-face-rating family, container); a default `<dd>` UA margin
      overflowing a grid column; and one breadcrumb/sidebar link combo
      the established `nhsuk-bright-blue`-fails-AA fix hadn't reached yet.
      All fixed. Bite-proven: the four top-level spec files (122 tests)
      pass 5/5 consecutive runs versus a reproducible ~15-30% intermittent
      failure rate before; full 612-spec per-slug suite still green. Full
      record: [CHANGELOG.md](CHANGELOG.md).

- [x] **P6-T2 Flagship "book an appointment" scenario — SvelteKit.**
      Multi-step form, validation, error summary, summary list,
      confirmation; ~30 components; Playwright + axe; written up as
      Lily's first pattern doc (`docs/patterns/book-an-appointment.md`).
      Verify: e2e + axe clean; pattern doc link-checked.
      Done 2026-08-29: `/book-an-appointment` in
      lily-design-system-svelte-sveltekit-examples — 5 steps (reason,
      date and time, your details, check your answers, confirmation)
      composing 32 components (StepList/StepListItem progress,
      RadioGroup, Fieldset, Field, DateInput, Select, TextAreaInput +
      CharacterCounter, SummaryList/SummaryListItem with "Change" links,
      ErrorSummary/ErrorMessage, SuccessPanel, Panel, WarningCallout,
      Details, InsetText, and more). Two real defects found and fixed
      while building it, both documented in the pattern doc: native HTML5
      `required` validation was intercepting `Continue` before the custom
      error summary could run (fixed with `novalidate` on every step's
      `<Form>`); an early draft double-nested `RadioGroup` (which already
      renders its own fieldset) inside a second `Fieldset`. Verified: 9
      dedicated e2e tests in `e2e/book-an-appointment.spec.ts` (happy
      path, one per validation rule, Back button, Change link, reset) all
      passing against a production build; axe-core zero violations across
      all 8 distinct UI states (start screen, reason empty/error/expanded,
      date-time, your-details, check-answers, confirmation); route added
      to the app's `accessibility.spec.ts` and `responsive.spec.ts`
      composed-page sweeps (74/74 passing); `pnpm run check` clean on the
      new file. Full record: [CHANGELOG.md](CHANGELOG.md).

- [x] **P6-T3 Port the flagship scenario to the other 6 apps.**
      Verify: same per app.
      Done 2026-08-29: `/book-an-appointment` ported to React/Next.js,
      Vue/Nuxt, Angular/Analog, Blazor Web, HTML+CSS+JS, and
      Nunjucks/Eleventy — all 7 example apps now carry the flagship
      pattern. Each port trusted its own app's actual headless component
      sources rather than assuming the Svelte reference's prop shapes
      carry over, and each was independently build-verified and e2e
      tested (9-10 dedicated tests per app, axe-clean across every
      distinct UI state). Two real, previously-undiscovered defect classes
      surfaced along the way: Angular's RadioInput/CheckboxInput/StepList/
      SummaryList wrapper-host components can't do what this flow needs
      (extends the existing §11.8 wrapper-host finding from lists to form
      controls; worked around with the same direct-class-hook-markup
      pattern this app already uses elsewhere), and — more seriously —
      five pre-existing Blazor composed pages turned out to be silently
      non-functional (logged as its own tracked item, P7-T8, below, rather
      than folded into this one). Full record: [CHANGELOG.md](CHANGELOG.md).

- [x] **P6-T4 RTL demo route** in each app.
      Verify: e2e asserts `dir="rtl"` and no horizontal overflow.
      Done 2026-08-29: `/rtl-demo` in all 7 example apps — a real `dir="rtl"
lang="ar"` page (breadcrumb, data table, pagination, a form with
      radios/checkboxes) proving AGENTS/internationalization.md's
      "components do not assume LTR layout", not just a localized page.
      Built canonical-Svelte-first, then ported with the same exact
      reviewed Arabic strings reused verbatim everywhere. Surfaced real,
      previously-unknown defects in 3 of the 7 apps, each fixed in place:
      a cascade-layer/physical-property mix in nunjucks-eleventy's own
      live CSS (caught by a genuine test failure — computed `textAlign`
      was `"left"`, not `"start"` — then fixed across 8 files); a
      double-nested `<fieldset>` around the radio group in an early draft
      of the html-css-js port, the exact anti-pattern
      `docs/patterns/book-an-appointment.md` warns against; and, while
      investigating that app further, a real regression in its own earlier
      P6-T3 port (rules added to a CSS file that turned out to be dead,
      and an invented `.visually-hidden` class with no matching CSS
      anywhere) — fixed by swapping to the catalog's real
      `.screen-reader-span`. Two bigger, unscoped findings from the same
      investigation are tracked separately as P7-T9 and P7-T10 below.
      Verified per app: 4 dedicated e2e tests (dir/lang + overflow, real
      component mirroring — not just text direction, axe, keyboard
      operability), re-run independently for every port; each app's own
      build/check gate green. Full record: [CHANGELOG.md](CHANGELOG.md).

- [x] **P6-T5 `/components` search upgrade**: category + suffix-pattern
      filters; SvelteKit first, then ports.
      Verify: e2e covers filter behaviour.
      Done 2026-08-29: two new selects — Category and Suffix pattern — sit
      alongside the existing free-text search in all 7 example apps, all
      three combining as an intersection. New root canonical data:
      `components-categories.tsv` (491 rows: slug, tag, category), built by
      the new `bin/generate-component-categories` from two sources that
      were already single-source-of-truth — each component's own "HTML
      tag" line in `components/{slug}/AGENTS.md`, and
      `AGENTS/national-person-identifiers.tsv` for the National
      identifiers bucket. `category` is a best-effort STRUCTURAL grouping
      (root element + naming-convention suffix family) — documented in the
      script itself as exactly that, not an editorial content taxonomy.
      `bin/generate-registries` now joins it into every registry it
      writes, so 6 of the 7 apps got the `tag`/`category` fields and a
      shared `CATEGORY_LABEL` map for free; nunjucks-eleventy's own
      build-time data scan (`src/_data/components.js`) reads the same root
      TSV directly, since it isn't part of that generator. Suffix pattern
      needs no generated data at all — it's a pure function of the slug,
      ported identically into every app's own language: the ordered suffix
      list mirrors `AGENTS/components.md`'s suffix→element table and
      compound name-pattern families verbatim, with slugs matching none of
      them (175/491) honestly bucketed "standalone" rather than force-fit.
      Built canonical-Svelte-first, then ported to React, Vue, Angular,
      Blazor, HTML+CSS+JS, and Nunjucks/Eleventy — each independently
      reviewed and re-verified (not just trusting the port's own report):
      build/typecheck, the ported suffix-pattern unit tests, and 4-5
      e2e cases per app asserting against ground truth computed from that
      app's own data (never hardcoded counts), all run for real against
      each app's actual built output in a real browser. React's page had
      no search at all before this — added together with the two filters.
      Nunjucks/Eleventy's had no client-side search either, and its own
      "pages work without JS" principle meant building the whole filter
      panel as a progressive-enhancement injection (the first module in
      its existing `data-module` bootstrapper) rather than server-rendering
      controls that would silently do nothing without JavaScript. Real,
      unrelated bugs fixed along the way: a stale "407 headless components"
      count in Svelte, React, Vue, and Blazor's pages (the catalog is 491
      today) — each now reads its own registry's length live. A concurrent-
      agent hazard surfaced during verification: six ports ran in parallel
      against the same checkout, and several apps' Playwright configs
      default to the same ports (3000, 4173) another sibling app's server
      was using at the same moment — resolved per app by using a distinct
      scratch port for independent re-verification, not by changing any
      shipped config. Full record: [CHANGELOG.md](CHANGELOG.md).

## Phase 7 — Tooling, CI, and stretch

- [x] **P7-T1 CI completeness.**
      Add: 7 headless unit suites, blazor helpers `dotnet test`, one
      example-app Playwright smoke, and P2-T7's consumer smoke — matrixed
      with caching.
      Verify: all jobs green on main; total wall-clock recorded.
      Done 2026-08-29: `ci.yml` gained 4 new jobs — `headless` (matrix:
      svelte/react/vue/angular/nunjucks-headless via `pnpm exec vitest
run`), `html-headless` (its 491 WebDriverIO specs, real headless
      Chrome), `dotnet-tests` (matrix: blazor-headless + blazor-helpers via
      `dotnet test`, NuGet-cached), and `example-smoke` (SvelteKit — the
      canonical example app — running a real, fast Playwright slice:
      accessibility + responsive + `/components` search + rtl-demo +
      book-an-appointment, 96 cases). Caching added throughout: pnpm cache
      on every Node job including the pre-existing `helpers` job (had
      none), NuGet cache on the two dotnet jobs, a Playwright-browser cache
      on `example-smoke`, and an npm cache on `consumer-smoke` (P2-T7,
      already existed) keyed off its four subprojects' pnpm-lock.yaml files
      since it deliberately installs via plain `npm install`.
      Two real bugs found and fixed getting all 18 jobs green (both are
      the two-round story in P7-T12, logged as its own backlog item for the
      larger fix still open): (1) `lily-design-system-svelte-sveltekit-examples`'s
      build broke under pnpm 10 — its lockfile pins `cookie@0.6.0` but pnpm
      10 hoists `cookie@2.0.1` into the tree instead, a version-skew bug
      against the pnpm 11 this repo's lockfiles are actually maintained
      with locally; (2) bumping _every_ job to pnpm 11 to fix that broke
      the other six instead — pnpm 11 no longer reads the legacy
      `package.json#pnpm.onlyBuiltDependencies` field and hard-fails on any
      ignored build script — so the fix landed scoped to `example-smoke`
      alone, the only job that actually needs 11.
      Total wall-clock on the first fully-green run: 11m39s (jobs run in
      parallel; `html-headless`'s WDIO suite is the long pole at 11m34s).
      Per-job durations: svelte-headless 10m11s (4906 tests), vue-headless
      5m33s (2655), react-headless 5m6s (2665), nunjucks-headless 3m51s
      (2844), angular-headless 1m55s (1010), blazor-headless 47s (1502),
      blazor-helpers 29s (203), example-smoke 1m18s (96), consumer-smoke
      3m12s. Full record: [CHANGELOG.md](CHANGELOG.md).

- [x] **P7-T2 `bin/test` profiling.**
      ~63 s today; profile, batch the per-component filesystem checks,
      target < 20 s with zero checks weakened.
      Verify: `time bin/test` < 20 s; same error output on a seeded
      missing-file fault as before.
      Done 2026-08-29, with an honest caveat below. Profiled by
      instrumenting a copy of the script with per-function timers rather
      than guessing. The dominant cost was not check _count_ but a real
      interpreter bug: `/bin/sh` on macOS is Apple's frozen bash 3.2 (the
      last GPLv2 release), and under `set -e`, a shell FUNCTION whose body
      chains `cmd || err ...` (or `A && B || err ...`) costs roughly
      180x more per call than the identical logic written as
      `if cmd; then :; else err ...; fi` — confirmed by isolating the
      491-component nunjucks-headless loop alone: 13.4s with the original
      `file_size_or_err`/`file_exists_or_err` bodies, 0.06s with the same
      bodies rewritten as `if`/`else`, same pass/fail result both times.
      Rewrote all five `*_or_err` helpers this way. Also found and fixed a
      real `find "$top" ... -not -path '*/node_modules/*'` in
      `test_helper_glyphs_are_escaped`: `-not -path` only hides matches
      after the fact, it doesn't stop `find` descending into the ~20
      node_modules trees (6+ GB) first — switched to `-prune`, 2.5s → 0.2s
      for that one call, identical output confirmed with `diff`.
      A third attempted fix was caught and reverted before shipping:
      `test_lockfiles_are_tracked` ran `git ls-files --others` twice (once
      case-sensitive, once `-i`), and dropping the case-sensitive call
      looked like a safe no-op (assumed `-i` is a superset). It is not, on
      git 2.55: `git ls-files --others -i --exclude-standard` returned
      _nothing_ for a genuinely untracked file, even a literal exact-case
      pathspec — a real git behaviour, not a shell quirk. Caught by
      actually seeding an untracked-lockfile fault and checking the error
      fires, per this task's own verify criterion, rather than trusting an
      empty-vs-empty `diff` taken when nothing was untracked to begin
      with. Reverted to both calls; that check's own cost is real and
      wasn't reduced.
      **Honest timing result**: the two kept fixes are each independently
      verified with dramatic, reproducible local speedups in isolation.
      The full `bin/test` run itself did not reliably land under 20s on
      this session's dev machine — clean runs ranged 61-69s (down from an
      ~85s baseline measured the same way), with one very load-inflated
      outlier (a shared machine with 15+ concurrent sessions this
      session's own load average spiked to 8-12 during measurement, and
      the same reference micro-benchmark that ran in 0.06s minutes earlier
      ran in 10.5s minutes later purely from that contention). The
      reference environment that actually matters for this repo's CI gate
      is already comfortably under target regardless: the `bin/test` CI
      step alone measured 6s on the run immediately before this change
      landed (Linux/dash has none of bash 3.2's pathology) and remains
      fast after. Seeded-fault verification passed for both real fixes
      and the reverted one: identical double-error-message output on a
      missing-file fault, identical single-error output on an
      untracked-lockfile fault, `bin/check-links` and a clean `bin/test`
      run both still exit 0. A further local speedup (restructuring the
      five ~491-iteration implementation loops to avoid re-walking the
      catalog per implementation) remains available if the local number
      still matters enough to chase; not done here since the root cause
      turned out to be the interpreter bug, not the loop shape itself.

- [x] **P7-T3 `bin/new-component` end-to-end generator** (catalog row,
      docs dir, CSS hook, 7 implementations + tests + stories, demos,
      registries).
      Verify: scratch slug → `bin/test` passes → clean revert.
      Done 2026-08-29. `bin/new-component <slug> ["description"]` generates
      a new, generic, working `<div>`-rooted placeholder component (Status:
      experimental — a deliberate choice, since the tool can't know a real
      future component's actual HTML tag, ARIA, or behavior) across: the
      catalog row, the docs dir (`components/{slug}/`), the CSS hook, all 7
      headless implementations + tests + stories (plus their `.md`
      companions for react/vue/angular/blazor, matching the existing
      convention), the two example apps `bin/test` checks per-component
      (`svelte-sveltekit-examples`, `nunjucks-eleventy-examples`), the
      github.io route, and every generated registry — by adding the one new
      demo-map entry and AGENTS.md by hand, then calling the _existing_
      generators (`bin/generate-component-categories`,
      `bin/generate-registries`, `bin/generate-api-docs`) rather than
      reimplementing their logic. `bin/new-component --revert <slug>`
      undoes exactly what a run created (removes new files/dirs,
      `git checkout --`s the shared registries), tracked via a fixed list
      of the files those three generators touch — not a session log, so
      it's only correct if nothing else modified those same files meanwhile
      (documented as a scratch/testing tool, not a merge-aware undo).
      Verified thoroughly, not just structurally: scaffolded a real
      `scratch-widget-p7t3` component, `bin/test` passed clean on the first
      try after one real bug (a missing `mkdir -p` for the nunjucks-headless
      per-component dir) and one real gap (forgetting `bin/generate-api-docs`,
      caught by `bin/test`'s own drift check) were found and fixed;
      `bin/check-links` clean. Went beyond bin/test's structural checks to
      actually run each of the 7 headless catalogs' own test suites against
      the generated component code — not just confirm the files exist:
      svelte-headless 1/1, react-headless 4/4, vue-headless 3/3,
      angular-headless 3/3, and blazor-headless 3/3 all passed for real
      (compiled and asserted correctly, including Blazor's `@($"...")`
      string-interpolation syntax inside a heredoc-generated `.razor` file);
      nunjucks-headless 4/4 passed; html-headless's generated `.html`/`.test.js`
      are well-formed (syntax-checked; the full WDIO suite needs a browser
      run, already covered by every other component in the P7-T1 `headless`
      CI job). Reverted three times across the verification pass; `git
status` and `bin/test` both came back clean every time.
      Two small, real, unrelated discoveries logged as new backlog items
      rather than fixed here (P7-T13, P7-T14) — a doc/implementation
      mismatch and a likely-dead legacy directory, both found in
      svelte-headless while using its `kbd` component as this tool's
      structural reference.

- [x] **P7-T4 `bin/check-coverage` drift matrix** (catalog ↔
      implementations ↔ tests ↔ stories ↔ demos ↔ CSS hooks), non-zero on
      drift, in CI.
      Verify: exits 0 now; seeded fault detected.
      Done 2026-08-29. Node script (fast — ~10,000 `existsSync` checks run
      in milliseconds, sidestepping P7-T2's bash-3.2-under-`set -e`
      pathology entirely by not being shell). Prints a matrix (missing / 491) for each of the 7 headless catalogs × {impl, test, story} —
      Blazor's story column reads "n/a", a documented exception
      (spec/index.md §11.7), not a gap — plus the canonical demo map and
      the CSS hooks, then lists every gap and exits 1 if any exist.
      Deliberately scoped to the 7 _headless_ implementations, matching
      `AGENTS/components.md`'s "7 headless subprojects" framing — not the
      separate, adjacent concern of the example apps' own per-component
      copies (a real gap surfaced there while building this tool; logged
      below as P7-T15 rather than folded into this one's scope). Wired into
      the `verify` CI job right after the registries-freshness check.
      Verified for real: runs clean on HEAD today (0/491 everywhere, matrix
      confirms full parity — genuinely true, not just asserted, since the
      tool checks each dimension file-by-file); seeded three different
      single-file faults (a missing Vue story, a missing demo-map entry, a
      missing CSS hook) one at a time and confirmed each is caught with the
      exact right dimension/slug/path in the gap list, then restored and
      re-confirmed clean every time.

- [x] **P7-T5 (stretch) Visual regression baseline**: ~30 components ×
      3 themes × light/dark, Playwright screenshots, SvelteKit app. Done
      2026-09-03: `e2e/visual-regression.spec.ts` in
      `svelte-sveltekit-examples`, 30 slugs spanning all 11 categories
      (content, national, forms, navigation, lists, tables, links,
      pickers, overlays, media, buttons, data-viz) × 3 themes (the app's
      default `united-kingdom-national-health-service-england-for-patients`,
      `united-kingdom-government-digital-service`, and `dark` — chosen so
      light and dark rendering are both represented, since the 45
      reference themes are each a single fixed palette rather than a
      light/dark pair of the same theme; see AGENTS/theme.md) = 90
      screenshots of the `/components/{slug}` demo region only (`main
.card`), not full-page, so header/footer chrome changes don't
      produce spurious diffs. Snapshot names carry an explicit
      `process.platform` suffix on top of Playwright's own — baselines are
      inherently OS-dependent (font rendering), so a Linux CI run will add
      its own `-linux` baseline alongside this `-darwin` one rather than
      conflict with it.
      Verify: baseline committed (90 PNGs, `e2e/visual-regression.spec.ts-snapshots/`,
      584K); re-run without `--update-snapshots` reports 90/90 passed,
      confirmed stable across two consecutive runs.

- [x] **P7-T6 (stretch) Web Components headless subproject** — 8th
      headless library as native custom elements. Done 2026-09-03, scoped
      by explicit user choice to **scaffold + representative subset, not
      full catalog parity**: `@lilydesignsystem/web-components-headless`
      ships 30 of the 491 canonical components (8 buttons/links, 5 forms,
      4 overlays, 6 media/data, 7 content), each a real, tested autonomous
      custom element (`customElements.define("lily-{slug}", ...)`), plus
      the full required-file set, build tooling, and Storybook config.
      Architecture decisions recorded in the subproject's own
      `spec/index.md`: autonomous custom elements over customized
      built-ins (WebKit never implemented the latter and has said it won't
      — `<button is="...">` silently fails to upgrade in Safari), light
      DOM only (no shadow root, so consumer CSS reaches every element the
      same way it does in the other seven catalogs), and two structural
      patterns (wrap-a-real-element for 26 components, self-is-the-wrapper
      for the 4 `<div>`-rooted ones — `Alert`, `Banner`, `ContextualHelp`,
      `Coachmark`). Deliberately excluded and documented as a real, unsolved
      gap rather than an oversight: every `*ListItem` and table sub-element
      family (needs a tag+attribute selector only customized built-ins
      support — the same wrapper-host defect class angular-headless's
      0.3.0 fixed) and the 92 national personal identifier components.
      A real defect was found and fixed during this slice's own test run:
      `bar-chart.ts`'s attribute passthrough destructured `Attr` nodes as
      `[key, value]` pairs (they aren't iterable that way), throwing on
      every render with any attribute at all — fixed by using the same
      `passThroughAttributes` helper every sibling component already used.
      Verify: 163 tests across 30 `.test.ts` files pass
      (`pnpm exec vitest run`); `tsc --noEmit` clean; `pnpm build` produces
      a non-empty `dist/index.js` + `.d.ts`; a 31st `index.test.ts` imports
      the **built** dist bundle and confirms all 30 tags self-register
      (165 tests total); `pnpm build-storybook` succeeds for all 30
      stories; root `bin/test` and `bin/check-links` both pass clean with
      the new subproject present. Not yet done: git-subtree push to a
      standalone remote, and npm publish — this session scoped the task to
      building and verifying the subproject itself, not its first release.

- [x] **P7-T7 (stretch) `motion-picker` helper** (`data-motion`,
      reduced-motion default) — Svelte canonical, then 6 ports, following
      the five-helper contract in `AGENTS/helpers.md`. Done 2026-09-03:
      built in all 7 catalogs (Svelte, React, Vue, Angular, HTML,
      Nunjucks, Blazor), each following its own catalog's exact
      text-size-picker idiom (closest sibling: same icon-button + APG
      listbox shape, no OS-detection precedent to follow). One deliberate
      behaviour difference from all three preference siblings: the initial
      value defers to `(prefers-reduced-motion: reduce)` **unconditionally**
      (not an opt-in flag like theme-picker's `detectFromSystem`) — motion
      has a real accessibility signal (WCAG 2.3.3) worth defaulting to.
      Glyph: pause sign (U+23F8 + U+FE0E), chosen over an abstract symbol
      for the "stop the moving parts" reading and real monochrome coverage
      in ordinary fonts. Nunjucks has one documented deviation: the OS
      check is unavailable at template-render time, so the macro marks
      `motions[0]` selected server-side and the client corrects it on
      init (the same pattern theme-picker's own `detectFromSystem` uses).
      The 45 `themes/*.css` files gained a `.motion-picker-icon` selector
      and `bin/check-theme`'s `HELPER_PREFIXES`/`bin/smoke-packages` were
      updated to recognise it; the icon's `--lily-picker-icon-scale` is
      documented as a reasoned placeholder (reference scale) rather than a
      fabricated measured value, since I could not reproduce the original
      four factors' measurement methodology to extend it honestly.
      Verify: per-catalog tests pass (Svelte 242, React 310, Vue 309,
      HTML 346, Nunjucks 381, Angular 345, Blazor 234 — all catalog
      totals, up from the pre-existing counts by the new suite's size);
      `bin/smoke-packages` (extended to cover motion-picker) run for real
      end-to-end against all 6 npm catalogs' built tarballs — "all
      packages OK"; `npm publish --access public --dry-run` verified
      directly against the built `@lilydesignsystem/svelte-motion-picker`
      package — packs and validates cleanly (never-published 0.1.0, no
      registry conflict). The aggregate `bin/publish-helpers --dry-run`
      itself could not be used for this verification — see the new
      backlog item below, a real pre-existing defect this surfaced.

- [x] **P7-T19 `bin/publish-helpers --dry-run` (and
      `bin/publish-headless --dry-run`) fails on any already-published
      package encountered before an unpublished one in the loop.** Found
      2026-09-03 verifying P7-T7. `npm publish --dry-run` contacts the
      real registry and refuses outright ("You cannot publish over the
      previously published versions: X.Y.Z") when the local version
      already exists there — confirmed against the live registry
      (`npm view @lilydesignsystem/svelte-date-time-picker version` →
      `0.1.1`, matching the in-repo version). Because the aggregate
      scripts loop with `set -eu`, hitting this on ANY already-published
      package (alphabetically, `date-time-picker` sorts before
      `motion-picker` in the svelte catalog) aborts the whole dry run
      before later packages — including a brand-new, never-published one
      like `motion-picker` — are ever reached. This means the project's
      own "dry-run first, always" discipline (`docs/releasing.md`) has
      been silently broken since the first package was actually published
      (2026-08-26), and no prior dry run caught it because dry runs before
      that date had nothing already published to collide with.
      Fixed 2026-09-03: both scripts gained a `publish_npm_package()`
      helper that runs `npm publish --access public --dry-run`, captures
      its combined output, and treats "You cannot publish over the
      previously published versions" as a non-fatal, expected outcome —
      printing the same output either way — while any other failure (bad
      manifest, network error, missing dist, …) still propagates and
      aborts the script exactly as before. Real (non-dry-run) publishing
      is untouched: the tolerance only applies when `$DRY` is set.
      **Correction 2026-09-03 (later the same day):** the "still aborts"
      claim was false as written — `status=$?` was captured after the
      `if`, so it was always 0 and every failure was tolerated; the dry-run
      verification only ever exercised the tolerated path. Fixed and
      proven under P8-T11 (`c51f1cb0b`), where the tolerance now also
      applies in real mode, deliberately, as NuGet's `--skip-duplicate`
      already did.
      Verify: `bin/publish-helpers --dry-run` run for real end-to-end —
      exits 0, correctly tolerates 30 already-published npm packages
      (svelte/react/vue/html/nunjucks/angular × the 5 pre-existing
      `*-picker` helpers) while the 6 new, never-published
      `motion-picker` packages dry-run-succeed normally (`+
lily-design-system-{catalog}-motion-picker@0.1.0`), then continues
      through and packs all 6 Blazor `.nupkg`s. `bin/publish-headless
--dry-run` also run for real: exits 0, tolerates 5 already-published
      headless packages, packs the Blazor headless `.nupkg`. Root
      `bin/test` and `bin/check-links` both still pass.

- [x] **P7-T8 Blazor-web-examples: 5 composed pages pass non-existent
      component parameters and silently do nothing.** Found 2026-08-29
      while building P6-T3's Blazor port. `lily-design-system-blazor-headless`
      was rewritten at some point to a minimal, uniform shape —
      `TextInput`, `EmailInput`, `TelInput`, `DateInput`, `TextAreaInput`,
      `Select`, `Option`, `RadioInput`, `CheckboxInput`, `Form`, `Field`,
      `Fieldset`, `SummaryListItem`, etc. now declare only
      `Label`/`CssClass`/`AdditionalAttributes` — no `Value`/`ValueChanged`,
      `Checked`/`CheckedChanged`, `OnSubmit`, `Legend`, `Required`, `Error`,
      or `Term`. `ContactForm.razor`, `SettingsPage.razor`,
      `RatingAndFeedback.razor`, `SearchAndFilter.razor`, and
      `TaskManagement.razor` still pass PascalCase `Value=`/`ValueChanged=`/
      `OnSubmit=`/`Legend=` as if those parameters existed. They don't
      error — the attributes land in `AdditionalAttributes` and get
      splatted onto the root element verbatim, which wires nothing (a
      capital-letter attribute is never recognised as a DOM event handler,
      and `ValueChanged` isn't an event at all) — so the pages _render_
      fine and pass the existing page-load-only accessibility/responsive
      smoke tests, but no real two-way binding or form submission happens
      on any of the five. `dotnet build` even hints at it indirectly
      (`CS0649` on `RatingAndFeedback`'s never-assigned fields). This went
      undetected because no existing e2e test in this app types into a
      field or submits a form and checks the result — only
      `BookAnAppointment.razor` (P6-T3) does that, using the idiom that
      actually works: lowercase `value`/`checked` attributes plus
      `@onchange`/`@oninput`/`@onsubmit` directives, which attribute
      splatting wires correctly regardless of component boundary.
      Fix requires a deliberate choice: restore the removed parameters to
      5+ headless components, or rewrite the 5 pages onto the working
      native-attribute idiom (matching `BookAnAppointment.razor` and the
      one working precedent already in `SettingsPage.razor`'s `@onclick`
      on `RadioInput`). Also update this app's own `AGENTS.md`, whose "Key
      Component APIs" section still documents the old, no-longer-true
      `Value`/`ValueChanged`/`OnSubmit` contract.
      Verify: each fixed page's e2e spec actually types/selects/submits
      and asserts the result, not just page-load + axe.
      Done 2026-08-30: chose the rewrite-the-pages option — the headless
      minimalism looked intentional, and `BookAnAppointment.razor` already
      proved the idiom works end to end. Rewrote all 5 pages onto the
      native-attribute idiom (lowercase `value`/`checked`/`name` +
      `@onchange`/`@oninput`, `novalidate @onsubmit` on `Form`, a real
      `<legend>` inside `Fieldset` instead of the fictitious `Legend`
      param). Two rating pickers (`FiveStarRatingPicker`,
      `FiveFaceRatingPicker`, `NetPromoterScorePicker`) turned out to be
      thin `role="radiogroup"` wrappers with no baked-in radios (same
      shape as `RadioGroup`), so the page now supplies real `RadioInput`
      children directly, matching the `RadioGroup` composition
      `BookAnAppointment.razor` already established.
      Investigating `SearchAndFilter.razor` surfaced two further real,
      independent defects in `lily-design-system-blazor-headless` itself
      (fixed alongside, with new bUnit coverage — 1509/1509 pass, was
      1502): `Combobox` was missing `Value`/`ValueChanged` and rendered no
      `<input>` at all (just a bare `<div role="combobox">`), unlike the
      canonical Svelte/React versions which both bake in a real text
      input — fixed to match parity, so the page's `@bind-Value`/
      `@bind-Open` now work and its `ChildContent` is bare `role="option"`
      elements (no separate `Listbox` wrapper, since `Combobox` renders
      its own listbox internally). `SwitchButton` declared real
      `Checked`/`CheckedChanged` parameters but never actually invoked
      `CheckedChanged` on click — the parameters looked wired but did
      nothing without the consumer separately wiring `@onclick` — fixed
      with an internal `@onclick` handler; caught by a genuine e2e
      failure (`aria-checked` stayed `"false"` after clicking Dark mode),
      not by inspection.
      Root-caused _why_ this happened: both
      `lily-design-system-blazor-headless/AGENTS.md` and this app's own
      `AGENTS.md` documented the old `Value`/`ValueChanged`/`OnSubmit`
      contract as the general pattern across "State Management"/"Key
      Component APIs" — the exact thing an agent (or a person) would
      read before writing one of these pages. Rewrote both docs to state
      the real rule (most components are `Label`/`CssClass`/
      `ChildContent`/`AdditionalAttributes` only; the native-attribute
      idiom is the norm; only `SwitchButton`, `Combobox`, and
      `AccordionCheckbox` genuinely bind) and corrected the stale
      `Alert`/`ErrorSummary` "Known Gotchas" entries found along the way.
      New e2e coverage: `e2e/p7-t8-composed-pages.spec.ts`, 7 tests
      actually typing into fields, checking radios/checkboxes, selecting
      options, filtering the combobox, and submitting each of the 5 forms
      — all pass against the real `dotnet run` dev server, not just
      build+bUnit. Full existing suites re-verified green after the
      change: 1509 blazor-headless bUnit, 1007 blazor-web-examples bUnit,
      and the app's `accessibility`/`responsive`/`book-an-appointment`/
      `components-index`/`site-preferences`/`theme-switching`/`rtl-demo`
      e2e specs (23 + 79 passed) — one unrelated pre-existing failure
      surfaced (`/components/dialog` axe color-contrast), logged as
      P7-T17 below rather than folded into this fix. Full record:
      [CHANGELOG.md](CHANGELOG.md).

- [x] **P7-T17 `/components/dialog` fails an axe color-contrast check
      in blazor-web-examples.** Found 2026-08-30 while re-verifying the
      full accessibility suite after P7-T8. Unrelated to P7-T8's changes
      (nothing touched Dialog or the theme CSS); reproduces in isolation
      (`npx playwright test e2e/accessibility.spec.ts -g "components/dialog"`).
      Not yet root-caused — likely one of the 45 themes' contrast on the
      Dialog demo's sample content, in the same family as the §11.5a
      token-contrast fixes.
      Verify: `expectNoViolations` passes for `/components/dialog` across
      a full `accessibility.spec.ts` run.
      Done 2026-08-30: NOT a theme contrast defect — root-caused as a pure
      test-timing race. `App.razor`'s inline bootstrap script appends the
      managed theme `<link>` to `<head>` before first paint, but a
      dynamically-appended stylesheet link doesn't block painting the way
      a static one in the original HTML does, so the pre-rendered page can
      briefly paint with zero author styles. Confirmed by instrumenting
      `getComputedStyle` on `.button` across repeated navigations (always
      settled on the theme's real colours, oklch(0.45 0.17 251) bg / white
      text, ~7.3:1 contrast — comfortably over the 4.5:1 AA floor) while
      the flaky axe report showed colours (`#116cba`/`#cecece`) matching
      none of the 45 theme files — a mid-repaint artifact, not a themed
      state. Fixed by waiting for the managed theme stylesheet to actually
      parse (`link.sheet !== null`) before scanning. That surfaced a
      second, independent circuit-timing race on `/rtl-demo`
      (`document-title` violation — `<HeadOutlet>` can still clear
      `<title>` a moment after its first non-empty read, so polling
      `document.title !== ''` alone raced too), the same flake class the
      2026-08-26 sweep (§11.8) had already fixed elsewhere in this app;
      fixed the same way, waiting for `window.Blazor` plus a 300ms settle
      matching `book-an-appointment.spec.ts`'s `gotoReady`. Verified: 50/50
      clean repeats of the two affected routes, 8/8 clean full-suite runs
      after the fix (was 6/12 clean before). Along the way, a full `e2e/`
      run also surfaced 7 unrelated, pre-existing, deterministic (not
      flaky) test bugs — `calendar-table-th`, `data-table-th`,
      `kanban-table-th`, `table-th`, `gantt-table-tbody`,
      `gantt-table-thead`, and `gantt-table-tr`'s specs asserted the wrong
      PascalCase name (a TH/TD swap in four, a dropped "t" or wrong case in
      the three gantt ones) — confirmed via `curl` that the live page
      already rendered the correct canonical name in every case, so these
      were spec-authoring bugs, not component defects; fixed all 7 to
      match `components.tsv`. Full record: [CHANGELOG.md](CHANGELOG.md).

- [x] **P7-T9 Per-app legacy `nhs.css`/equivalent is dead code in (at
      least) 6 of the 7 example apps.** Found 2026-08-29 while building
      P6-T4's RTL demo route, then independently re-confirmed per-app
      while porting it to the other five.
      Verify: `grep -rn "nhs.css"` (or each app's equivalent filename)
      under each app's own source tree returns nothing once resolved.
      Done 2026-08-30: confirmed dead the same rigorous way each time — a
      real-import/link grep across every source file in the app (not just
      docs or comments) turned up nothing in any of the 6, and each app's
      actual global entry point (`+layout.svelte`, `layout.tsx`,
      `nuxt.config.ts`'s `css` array, `main.ts`, `App.razor`'s `<link>`)
      imports `app-shell.css` instead. Deleted all 6 `nhs.css` files
      (`lily-design-system-svelte-sveltekit-examples/src/lib/css/nhs.css`,
      `-react-next-examples/assets/css/nhs.css`,
      `-vue-nuxt-examples/assets/css/nhs.css`,
      `-angular-examples/src/styles/nhs.css`,
      `-blazor-web-examples/.../wwwroot/css/nhs.css`,
      `-html-css-js-examples/assets/css/nhs.css`) outright — nothing worth
      folding into the theme files; the runtime `themes/*.css` already
      comprehensively styles every component class these files also
      covered. Fixed the resulting stale `AGENTS.md` mentions in 4 apps
      (react-next, vue-nuxt, angular, blazor-web) that still described
      `nhs.css` as the live stylesheet; html-css-js's `AGENTS.md` had the
      same drift, fixed too.
      `lily-design-system-nunjucks-eleventy-examples` remains the one
      confirmed exception (its own `src/assets/css/` is genuinely live).

- [x] **P7-T10 `lily-design-system-html-css-js-examples`: `app-shell.css`
      depends on `--nhs-*` custom properties that only exist in the dead
      `nhs.css` (P7-T9), so they resolve to nothing wherever they're used.**
      Found 2026-08-29 while fixing a regression from P6-T3's own
      `book-an-appointment.html` port.
      Verify: `getPropertyValue('--nhs-black')` etc. return real values on
      a served page; `.status-tag`/`.panel` render visibly styled in every
      app that uses them.
      Done 2026-08-30, and the real scope was bigger than originally
      logged: all 6 apps' `app-shell.css` use the exact same 11
      `--nhs-*` custom properties (`--nhs-black`, `--nhs-white`,
      `--nhs-font-family`, `--nhs-font-size-19`, `--nhs-line-height-normal`,
      `--nhs-focus-color`, `--nhs-focus-text-color`, `--nhs-max-width`,
      `--nhs-space-2/3/4`), not just html-css-js — every one of them was
      silently resolving to nothing, identically, in every app. Fixed by
      restoring the 11 real values (extracted from the about-to-be-deleted
      `nhs.css`, confirmed byte-identical across all 6 copies first) as a
      `:root` block at the top of each app's own `app-shell.css`, labelled
      as the app-shell's own fixed brand tokens — deliberately NOT
      swappable by the theme-picker, since that only applies to Lily
      component classes, not the app-owned chrome. Verified for real in a
      live browser in all 6 apps (not just one): built and served each app,
      confirmed `getComputedStyle(document.documentElement)
.getPropertyValue('--nhs-black')` returns `#231f20` and `--nhs-space-4`
      returns `1.5rem` (previously both `""`) on every one.
      The two "narrower, related gaps" originally logged alongside this
      turned out to already be fixed, or never true: `.status-tag` and
      `.panel` DO have real base `:where(...)` rules in every one of the 45
      reference themes (checked directly, not assumed) — `.status-tag`
      shares a rule with `.badge`/`.flair`/`.tag`/`.ai-label`,
      `.panel` shares one with `.card`/`.feature-card`/etc. — so nothing
      needed fixing there; this session couldn't determine whether that was
      already true when P7-T10 was first logged or fixed by unrelated work
      since. The `.visually-hidden` → `.screen-reader-span` swap in
      `book-an-appointment.html` was already done in the original commit
      (confirmed: 0 occurrences of `.visually-hidden`, 7 of
      `.screen-reader-span` in that file).

- [x] **P7-T11 `lily-design-system-angular-examples` has no working
      vitest setup — 491 orphaned `src/app/components/*.spec.ts` files
      can't run.** Found 2026-08-29 while adding P6-T5's suffix-pattern
      unit tests: this app has copies of all 491 `.spec.ts` files from
      `@lilydesignsystem/angular-headless` (part of the standard
      copy-pattern) but never received the matching `vitest.config.ts` /
      TestBed / jsdom / `@analogjs/vite-plugin-angular` wiring that
      angular-headless's own config provides — running `vitest` cold fails
      with `MODULE_NOT_FOUND`. A new `vitest.config.ts` landed in the same
      commit, but deliberately scoped to `src/app/*.spec.ts` only (the
      suffix-pattern test, not the component copies), since actually
      wiring up 491 pre-existing non-functional specs is a separate,
      larger piece of work than one search filter.
      Verify: `pnpm test` runs and passes at least a representative sample
      of `src/app/components/*.spec.ts`, not just the app's own top-level
      logic tests.
      Investigated further 2026-08-30, still open — the config gap wasn't
      the real blocker. Wired up the same `@analogjs/vite-plugin-angular` +
      jsdom + TestBed setup angular-headless's own `vitest.config.ts` uses
      (this app already depends on both packages for its own Analog build),
      and initially suspected a zone.js-vs-zoneless TestBed mismatch (this
      app bootstraps zoneless; angular-headless's setup imports zone.js) —
      ruled that out directly: switching to the non-deprecated,
      zoneless-native `BrowserTestingModule`/`platformBrowserTesting()`
      (no zone.js at all) changed nothing. With either TestBed setup, the
      491 specs actually RUN (no crash) and roughly half their assertions
      pass — every "renders the base class" check succeeds — but every
      assertion that depends on `fixture.componentRef.setInput()` actually
      reaching a signal `input()` fails: confirmed by instrumenting a
      component's own `className()` signal after `setInput("className",
"extra")` and finding it still reads back the untouched default `""`.
      `setInput()` is a silent no-op for signal inputs in this app's own
      Vite/Angular compilation pipeline. Likely cause, not yet confirmed:
      `pnpm why @angular/core` and the `.pnpm` store both show this app's
      own dependency tree pulls THREE distinct forked copies of
      `@angular/core` (`22.1.3` with a `zone.js` peer variant, `22.1.3`
      without one, and an unrelated `20.3.23` pulled in transitively via
      `@analogjs/router`/`@analogjs/content`, which in turn resolve an
      OLDER `@analogjs/vite-plugin-angular@1.22.5` pinned to
      `@angular/build@20.3.26`) — vs. angular-headless's single, unforked
      `@angular/core@22.1.3`. A bare `angular()` plugin call in a
      standalone `vitest.config.ts` (this app's REAL build only works
      through `vite.config.ts`'s `@analogjs/platform` `analog()` wrapper,
      which Vitest ignores by design once a sibling `vitest.config.ts`
      exists) may simply not carry whatever option that wrapper sets to
      make signal-input compilation land in the same module instance the
      test's `TestBed` resolves. Reverted all of it (`vitest.config.ts`
      back to the narrow, working `src/app/*.spec.ts` scope; the
      zone-vs-zoneless `vitest-setup.ts` experiment removed entirely; the
      `zone.js` devDependency added then removed, net no diff) rather than
      ship a widened config whose own tests fail — confirmed the reverted
      state is byte-identical to before and its one real test still passes
      5/5.
      Verify (updated): the same as before, plus — once a fix is found —
      confirm it via the same instrumented-signal check (`className()`
      reads back `"extra"` after `setInput`), not just "the test file ran
      without crashing".
      Done 2026-09-02: neither of the 2026-08-30 investigation's two
      suspects was the real cause. `pnpm why @angular/core` now shows only
      ONE resolved copy (the "three forked copies" it found had since
      converged via ordinary dependency updates), and re-testing with the
      exact zone.js + `BrowserDynamicTestingModule` setup
      angular-headless's own `vitest.config.ts` uses reproduced a much more
      informative failure than the old "silent no-op": a hard
      `NG0303: Can't set value of the 'className' input ...` runtime error,
      with a compiler warning right above it — `"Badge.ts" contains
Angular decorators but is not in the TypeScript program"`. The real
      cause: this app has a `tsconfig.json` and `tsconfig.app.json` but
      never had a `tsconfig.spec.json` — the file
      `@analogjs/vite-plugin-angular` looks for by convention to know which
      files are in its Angular-compiler program. Without it, component
      `.ts` files compiled without the metadata `ComponentRef.setInput()`
      needs to recognize a signal input. Added `tsconfig.spec.json`
      (mirroring angular-headless's own, scoped to
      `src/app/**/*.spec.ts` + `vitest-setup.ts`), widened
      `vitest.config.ts`'s `include` to `src/app/components/**/*.spec.ts`,
      and added the matching `vitest-setup.ts` (zone.js +
      `BrowserDynamicTestingModule`, byte-identical to angular-headless's).
      No per-component changes were needed. Verified: all 492 spec files
      (491 components + the suffix-pattern test) pass, 990/990 tests,
      including the exact instrumented check the task asked for
      (`Badge`'s `setInput("className", "extra")` now correctly reaches
      the DOM); confirmed the real app build (`vite.config.ts`'s
      `analog()` pipeline, which `vitest.config.ts` doesn't touch) still
      builds and prerenders its full 507 pages unaffected.

- [x] **P7-T12 pnpm major-version skew across the monorepo: 10 (CI,
      `publish.yml`) vs 11 (this machine's tooling, which is what actually
      maintains the checked-in `pnpm-lock.yaml` files) resolves some
      lockfiles differently, and pnpm 11 alone can't be swapped in blind.**
      Found and part-fixed 2026-08-29 while building P7-T1's new CI jobs,
      in two rounds:
  1. `lily-design-system-svelte-sveltekit-examples`'s lockfile pins
     `cookie@0.6.0` (correct for its `@sveltejs/kit@2.70.3`), but
     installing with pnpm 10 resolves `cookie@2.0.1` instead — a
     hoisting/dedup difference between the majors — breaking the app's
     build outright (`[MISSING_EXPORT] "parse"/"serialize" is not
exported by ".../cookie/dist/index.js"`). Reproduced directly
     (`pnpm@10 install --no-frozen-lockfile` vs `pnpm@11`, same
     lockfile, different `cookie`).
  2. Bumping _every_ `pnpm/action-setup` step in `ci.yml` to 11 (the
     first attempt) broke the six other pnpm-based jobs instead: pnpm
     11 no longer reads the legacy `pnpm.onlyBuiltDependencies` key
     from `package.json` (a `[WARN]` says as much) and now hard-fails
     installs with `[ERR_PNPM_IGNORED_BUILDS]` on any ignored
     postinstall/build script (`esbuild` in this case) rather than
     silently skipping it. The fix landed was scoped instead: only
     `example-smoke`'s `pnpm/action-setup` stays on 11 (the one job
     that actually needs it); `helpers`, `headless`, and
     `html-headless` went back to 10, which the first CI run already
     proved works for all of them.
     This leaves two real, unresolved risks: (a) `publish.yml` still pins
     10, so any future subproject whose _publish_ build depends on a
     similarly hoisting-sensitive package could hit round 1's failure the
     next time a tag is pushed — untouched here since it's the tag-gated
     real-publish pipeline and deserves its own dedicated verification,
     not a same-session fix; (b) every subproject's `package.json` still
     carries the legacy `pnpm.onlyBuiltDependencies`/`pnpm.overrides`
     fields pnpm 11 ignores — fine while CI stays on 10, but the moment
     anything else needs 11 (per (a), or a future pnpm-10-only bug), those
     fields need moving to the pnpm-11 location (`pnpm-workspace.yaml` or
     `.npmrc`) first, project-wide, not job-by-job.
     Verify: decide a single pnpm major version for the whole monorepo
     (CI + publish + local tooling) rather than the current per-job split;
     migrate every subproject's build-script allowlist to wherever that
     version reads it; dry-run `publish.yml` and confirm every pack step
     still produces the expected tarball contents.
     Done 2026-09-02: the version split wasn't actually the root cause of
     round 2's `[ERR_PNPM_IGNORED_BUILDS]` failures — two real bugs were.
     Four `pnpm-workspace.yaml` files had the literal unfilled template
     placeholder `"set this to true or false"` instead of `true` for
     `esbuild` (and, in `html-headless`/`html-css-js-examples`,
     `chromedriver`/`edgedriver`/`geckodriver` too — which also fully
     explains and corrects the "browser run not re-executed: network
     block" note in spec/testing/index.md; the real cause was this
     ignored-postinstall bug, not the network). And ten subprojects
     gitignored `pnpm-workspace.yaml` instead of committing it, so the
     committed repo state — what CI and a fresh clone see — had no
     allowlist for them at all, invisible locally because the untracked
     file was still on disk. Fixed both, removed the now-redundant legacy
     `pnpm.onlyBuiltDependencies` field from all 13 package.json files
     that had it (confirmed `pnpm.overrides` still works from package.json
     under pnpm 11 unchanged), and moved `ci.yml`'s `helpers`/`headless`/
     `html-headless` jobs and `publish.yml` to pnpm 11, matching
     `example-smoke` and this machine's own tooling. Verified: fresh
     `pnpm install --no-frozen-lockfile` clean for all 19 pnpm-based
     subprojects; every CI-matrix catalog's vitest suite re-run and
     matched P1-T6's counts exactly; `pnpm -C lily-design-system-angular-helpers
build` (the one pnpm call inside the publish scripts) succeeded;
     `bin/publish-headless --dry-run` / `bin/publish-helpers --dry-run`
     packed real tarballs before hitting npm's expected
     already-published gate. Full record: CHANGELOG.md.

- [x] **P7-T13 `svelte-headless`'s `Kbd` renders `<div>`, not the
      `<kbd>` its own `components/kbd/AGENTS.md` documents ("HTML tag:
      `<kbd>`").** Found 2026-08-29 while building P7-T3's
      `bin/new-component`, using `kbd` as the cross-framework structural
      reference — every other framework's `Kbd` (react, vue, angular, html,
      blazor, nunjucks) correctly renders a native `<kbd>`; only
      `lily-design-system-svelte-headless/src/lib/components/Kbd/Kbd.svelte`
      (and its exact copy in `svelte-sveltekit-examples`) uses `<div>`
      instead.
      Verify: `Kbd.svelte` renders `<kbd>`; its existing test (which
      currently asserts by `aria-label` and class, not tag name) gains an
      assertion on the tag itself so this can't silently regress again.
      Done 2026-08-30: both `<div>` → `<kbd>` (root `components/Kbd/Kbd.svelte`
      AND its `src/lib/components/Kbd/Kbd.svelte` mirror — see P7-T14 below
      for why there are two) plus the sveltekit-examples copy, three files
      total. The test in all three now asserts `el.tagName === "KBD"`, not
      just class/aria-label, so this exact regression can't recur silently.
      The theme CSS already sets `display: inline-block` on `:where(.kbd)`
      explicitly (confirmed in `themes/adobe-spectrum.css` and every
      sibling theme), so the tag change carries zero visual/layout risk.
      Verified for real: `pnpm exec vitest run` on each of the three
      `Kbd.test.ts` files passes (2 passed in svelte-headless — both
      mirrors' tests run together via vitest's default glob — plus 1 in
      svelte-sveltekit-examples).

- [x] **P7-T14 `@lilydesignsystem/svelte-headless` carries a second,
      likely-dead copy of every component under a root `components/`
      directory, duplicating `src/lib/components/`.** Found 2026-08-29
      alongside P7-T13.
      Verify: confirm nothing loads `components/` at build, test, or
      Storybook time (the way P7-T9 confirmed each dead `nhs.css` with a
      live served-page check); if genuinely dead, delete the directory and
      confirm `pnpm test`/`pnpm run build`/Storybook all stay green.
      Corrected 2026-08-30 — the original finding was backwards. Reading
      `build.mjs` (not checked before marking this a suspected duplicate)
      shows the root `components/` directory is the ACTUAL PUBLISHED
      SOURCE: `componentsDir = path.join(root, "components")`, read
      directly to generate the package's `index.ts` barrel and its `dist/`
      build. `src/lib/components/` is the SvelteKit-convention mirror kept
      for local dev — both are real, both are exercised (vitest's default
      include glob picks up `**/*.test.ts` project-wide, so both copies'
      tests already ran in the P7-T1 CI job, matching the historical
      "4,906 vitest cases across 983 dual-mirror spec files" acceptance
      note this session had read but not connected to this finding before
      investigating further). Consequence: P7-T13's initial fix (which only
      touched `src/lib/components/Kbd/Kbd.svelte`) missed the copy that
      actually ships to npm consumers — `components/Kbd/Kbd.svelte` was
      still rendering `<div>`. Fixed in the same pass once caught. No
      directory was deleted; both are real and load-bearing.

- [x] **P7-T15 `react-next-examples` and `vue-nuxt-examples` are each
      missing per-component implementation files for all 80 national
      personal identifier components.** Found 2026-08-29 building P7-T4's
      `bin/check-coverage` — these two apps each carry only 411 of 491
      possible `components/{Pascal}.{tsx,vue}` files (confirmed: the exact
      same 80 missing names in both, all national-identifier
      input/view pairs). These files aren't used by the apps'
      `/components/{slug}` demo pages (those render from the shared
      `component-demos.ts` registry + `dangerouslySetInnerHTML`/`v-html`,
      confirmed by reading `app/components/[slug]/page.tsx`), so nothing is
      currently broken — they exist so a _composed_ page can `import` and
      compose a real interactive component directly, the way
      `book-an-appointment.tsx`/`.vue` already do for other components. No
      composed page currently imports any of the 80 missing ones (confirmed
      by grep), so this is a latent gap, not an active break. Deliberately
      out of scope for `bin/check-coverage` itself (see P7-T4: that tool is
      scoped to the 7 headless catalogs, not the examples' own copies) and
      out of scope to fix here (porting 80 components x 2 frameworks is a
      substantial task on its own, not a side effect of building a
      coverage tool).
      Verify: `find components -maxdepth 1 -iname '*.tsx'` (or `.vue`)
      count reaches 491 in both apps; `bin/check-coverage` (or a follow-up
      extension of it covering example-app copies) exits 0 against them.
      Done 2026-08-30: confirmed the copy-pattern first (diffed several
      existing shared components — the examples' `.tsx`/`.vue` files are
      byte-identical copies of the headless source; the `.stories.tsx`/
      `.stories.ts` companions differ only by a `title: 'Headless/...'` →
      `'Examples/...'` rewrite, plus a Storybook framework import swap for
      react's `.stories.tsx`). Copied all 80 `.tsx`+`.stories.tsx` pairs
      into react-next-examples and all 80 `.vue`+`.stories.ts` pairs into
      vue-nuxt-examples with that exact transform, scripted and verified
      against every existing pair first (no manual one-offs). Both apps
      reach 491/491. No registry/barrel file needed — neither app has an
      index of component files, and both `.storybook/main.ts` configs glob
      `components/**/*.stories.*`, so the new stories are picked up
      automatically. Verified for real, not assumed: `next build` (509
      static pages) and `nuxt build` both succeed; `vitest run` in both
      apps shows the exact same pre-existing failure count before and
      after (confirmed via `git stash push -- components/` round-trips —
      12 failed/9 passed in react-next, 1 failed/263 passed in vue-nuxt,
      identical either way, and none of the failing files are among the 80
      added); react's `storybook build` succeeds with all 491 stories.
      vue's `storybook build` does NOT succeed — logged separately as
      P7-T18 rather than folded in here, since it's pre-existing (fails
      identically with the 80 new files stashed out) and unrelated (the
      one failing file, `TimelineListItem.vue`, isn't among the 80).

- [x] **P7-T16 `.summary-list`'s CSS Grid track sizing overflows narrow
      viewports: `grid-template-columns: max-content 1fr auto` forces the
      first column to its full unwrapped text width, ignoring the
      container.** Found and fixed 2026-08-30, surfaced by the P7-T9/P7-T10
      `--nhs-*` fix itself: restoring `.page-wrapper`'s real padding
      reduced `/dashboard`'s available width just enough to turn an
      already-marginal `max-content` column into an actual 9px overflow at
      375px — caught by real CI (`example-smoke`'s `responsive.spec.ts`
      went red on `mobile /dashboard`), not found in advance. Root-caused
      directly: instrumented the live page to find every element wider
      than the viewport, traced it to `SummaryListItem`'s `<dt>`/`<dd>`
      pair (dashboard's stat labels — "Total admissions", "Emergency
      cases" — none of which fit on one line at 375px once the column
      refuses to shrink). All 45 reference themes carried the identical
      rule. Fixed by changing the first column to
      `minmax(0, max-content)` in all 45 — strictly more permissive than
      bare `max-content` (behaves identically once there's room, only
      differs by allowing the column to shrink and wrap when there isn't),
      so this can only reduce overflow risk, never introduce new layout
      behaviour at normal viewport widths. Propagated via `bin/sync` to
      each of the 7 apps' own served theme copies (the actual regression
      needed this step too — a themes/ edit alone doesn't reach a served
      page; each app's `static/`, `public/`, or `wwwroot/themes/`
      directory is `bin/sync`'s rsync target, not a symlink).
      Verify: `bin/check-theme` still passes on all 45; the exact failing
      case (`e2e/responsive.spec.ts`'s mobile `/dashboard` check) passes
      reliably (ran 1x directly, all 48 responsive cases green, plus the
      other 4 example-smoke spec files, 96/96); no other viewport/route in
      that suite regressed.

- [x] **P7-T18 `vue-nuxt-examples`'s `storybook build` fails on
      `TimelineListItem.vue` with an out-of-range parser error.** Done
      2026-09-03. Root cause was never Rolldown/`@vitejs/plugin-vue`
      interop, and never `TimelineListItem.vue`: this checkout's
      `node_modules` had silently drifted out of sync with `package.json`/
      the committed lockfile — `pnpm list` showed `storybook@9.1.20` and
      `@vitejs/plugin-vue@5.2.4` actually installed while both files
      correctly pinned `10.5.10` / `^6.0.8`. Storybook 9.1.20's
      `@storybook/vue3-vite` bundles a peer range of
      `vite@^5.0.0 || ^6.0.0 || ^7.0.0`, but this app's Nuxt 4 tree
      resolves `vite@8.2.2` regardless of which Storybook major is
      installed — an unsupported combination, and that's what produced the
      misattributed out-of-range error. A plain `pnpm install
--frozen-lockfile` (no code change needed) synced `node_modules` to
      the already-correct lockfile and the build now succeeds cleanly,
      491/491 stories. Confirmed by first reproducing the exact reported
      error on the stale install, then re-testing after sync; also
      confirmed the `viteFinal` re-add of `@vitejs/plugin-vue` genuinely is
      still required (removing it breaks every component with JSX parse
      errors — Storybook's own Vue SFC plugin doesn't fully compile
      `<script setup>` on its own in this Nuxt-hosted setup) and is not
      itself duplicated (the framework preset registers no `vite:vue`
      plugin under current Storybook). Incidental find while verifying:
      `ProgressCircle.test.ts` in this app and in
      `svelte-sveltekit-examples` asserted `getByRole("Progress")`
      (capitalized, not a real ARIA role) in 4 of 6 tests, while the
      canonical `vue-headless`/`react-headless` copies of the same file
      correctly assert `getByRole("progressbar")` — a copy-paste defect
      isolated to those two example apps' test files, not the components
      themselves (`role="progressbar"` was always correct in the rendered
      markup). Fixed both; full suites green (vue-nuxt-examples 1377/1377,
      svelte-sveltekit-examples 2457/2457).
      Verify: `npx storybook build` succeeds in
      `lily-design-system-vue-nuxt-examples` with 491/491 stories — done.

- [x] **Picker glyph convention reversed: bare literals, not escapes.**
      Maintainer-directed reversal of the "glyphs never appear as bare
      characters" rule in `AGENTS/helpers.md`, done 2026-09-03. The five
      picker glyphs (theme-picker's ◑, locale-picker's 🌐︎, motion-picker's
      ⏸︎, share-picker's ➤, date-time-picker's 📅︎) now appear as bare
      literal characters in source — code contexts and markup contexts
      alike — never a `\u` escape or an HTML numeric entity. Reversed the
      rule text itself, `bin/test`'s enforcement (now flags an escape/entity
      as the violation instead of a bare character), the glyph constant and
      its consuming markup across all 7 catalogs' 5 affected pickers (35
      packages) including tests and examples, the 2 `html-css-js-examples`
      copies, and ~90 documentation files. Also fixed, found incidentally:
      two pre-existing half-escaped assertions in Blazor's
      `LocalePickerTests.cs` and two in the canonical Svelte `spec/index.md`.
      Left open, also found incidentally and out of scope for today: roughly
      a dozen older docs across angular/blazor/vue's locale-picker packages
      show `&#127760;` alone (missing its `&#65038;` pair) as if it were the
      complete glyph — a pre-existing documentation-accuracy defect, not
      introduced by or in scope for this reversal.
      Verify: `bin/test` and `bin/check-links` pass clean; full unit suites
      re-run green in all 7 catalogs for the 5 affected pickers (213 svelte,
      263 react, 259 vue, 292 angular, 300 html, 323 nunjucks, 204 blazor
      facts); `npm run build` re-verified for the Svelte helper catalog.

## Phase 8 — Follow-ups surfaced 2026-09-03

Every item here is a real gap observed during the 2026-09-03 sessions
(web-components-headless, the glyph-convention reversal, and the
Dependabot remediation), recorded rather than silently fixed or silently
dropped. None is speculative.

- [x] **P8-T1 `bin/test`'s glyph check does not cover `motion-picker`.**
      Done 2026-09-03: added `PAUSE_SIGN *=` and `PauseSign *=` to the
      constant-name grep in `test_helper_glyphs_are_bare` (16 `PAUSE_SIGN`
      declarations across the six JS/TS catalogs + their tests/examples,
      1 `PauseSign` in the Blazor `.razor.cs` — both spellings confirmed
      present before adding them). Verified the way the task asks, not by
      inspection: temporarily re-escaped `PAUSE_SIGN` to `"\u23F8\uFE0E"`
      in `MotionPicker.svelte` → `bin/test` reported "glyph constant holds
      an escape … MotionPicker.svelte" and exited FAILED; restored the
      file (`git diff --quiet` clean) → `bin/test` exits 0.
      `test_helper_glyphs_are_bare` greps for the constant names
      `CIRCLE_WITH_RIGHT_HALF_BLACK`, `GLOBE_WITH_MERIDIANS`,
      `BLACK_RIGHTWARDS_ARROWHEAD`, `CALENDAR` (and their C# `PascalCase`
      twins) — but not `PAUSE_SIGN` / `PauseSign`, so `motion-picker`'s
      glyph constant is the one picker the enforcement never inspects. The
      2026-09-03 reversal sweep fixed it correctly anyway, but nothing
      would catch a regression. Add both spellings to the grep list.
      Verify: temporarily re-escape `PAUSE_SIGN` in one catalog and confirm
      `bin/test` fails; restore; `bin/test` exits 0.

- [x] **P8-T2 Register the new root `spec/*-picker/` topics, and add the
      two missing ones.** Done 2026-09-03: `spec/motion-picker/index.md`
      and `spec/date-time-picker/index.md` written in the same shape as the
      four existing ones (bare glyph, then the button / list / list-item
      HTML), each with the `README.md → index.md` symlink the others carry.
      `date-time-picker`'s page is deliberately different in kind — field +
      trigger (`aria-haspopup="dialog"`) + `role="dialog"` — because it is
      a form control, not a listbox; the page says so. All six added to
      `spec/index.md`'s Topics table, and the `helpers` row's stale "5
      pickers" corrected to 6.
      Verify: `bin/check-links` clean; `grep -c "picker/index.md)"
spec/index.md` → 6; `bin/test` exits 0. `spec/theme-picker/`, `spec/locale-picker/`,
      `spec/text-size-picker/`, and `spec/share-picker/` were added
      2026-09-03 as root-level picker contracts (button / list / list-item
      HTML), but none appears in `spec/index.md`'s Topics table, so they
      are undiscoverable from the entry point; and `motion-picker` and
      `date-time-picker` have no counterpart yet. Add the six to the
      Topics table and write the two missing `index.md` files in the same
      shape (bare glyph, button, list, list items), consistent with the
      reversed glyph convention.
      Verify: `bin/check-links` clean; all six link from `spec/index.md`.

- [x] **P8-T3 Root spec still frames the catalog as "7 headless /
      21 subprojects".** Done 2026-09-03, framing chosen: "7 full-catalog
      headless libraries + 1 partial (Web Components, 30/491)", never
      restating parity for the 8th. Amended every present-tense claim:
      `spec/index.md` (Topics rows for architecture/frameworks/helpers, §2
      scope, §3's 21→22 subproject count, §11.2's 21→22 required-files
      count, §11.7's Storybook clause), `spec/architecture/index.md`
      (summary, scope, the "14 implementation subprojects" heading → 15, a
      paragraph placing the unpaired partial catalog after the pairs table,
      a sibling acceptance bullet; also fixed its stale helper list —
      "theme-select, locale-select, text-size-select" → the six
      `*-picker`s), `spec/overview/index.md`, `spec/frameworks/index.md`
      (pairs framing kept — the 8th is genuinely unpaired — with a pointer
      to architecture), `spec/testing/index.md` (Storybook "six of seven"
      → six of seven full-catalog + the partial's 30/30), and the
      subproject's own `spec/index.md` (its "root framing not itself
      amended here" sentence replaced by the record that it now is).
      Deliberately left: the `bin/publish-headless` / `bin/check-coverage`
      table rows (they describe those scripts' actual 7-library lists —
      P8-T6 tracks adding the 8th), §11.2/§11.4/architecture's checked
      items scoped to the seven full-catalog libraries (true as written,
      now with a sibling bullet for the 8th), and the dated 2026-09-02
      P1-T6 record.
      Verify: the task's grep returns only those five deliberately-left
      lines; `bin/check-links` clean; `bin/test` exits 0. `spec/index.md` says so in roughly ten places
      (§2 scope, §3 architecture, the `bin/publish-headless` and
      `bin/check-coverage` table rows, §11.2, §11.4, §11.7) and
      `spec/architecture/index.md` inherits the count. The 8th, partial
      `@lilydesignsystem/web-components-headless` catalog (30/491) joined
      2026-09-03 and its own `spec/index.md` explicitly notes the root
      framing "predates this subproject and is not itself amended here".
      Decide the framing once — "7 full-catalog + 1 partial" is the honest
      shape — and apply it consistently; do not restate 491/491 parity for
      the 8th.
      Verify: `grep -n "7 headless\|seven headless\|21 subprojects"
spec/index.md spec/architecture/index.md` returns only lines that
      are dated historical records, and `bin/check-links` is clean.

- [x] **P8-T4 Guard against `package.json` `pnpm.overrides` recurring.**
      Done 2026-09-03: new `test_no_package_json_pnpm_overrides` in
      `bin/test` — a `find` (node_modules/.git pruned, same as the glyph
      check) over every `package.json`, failing on any file that contains
      both a `"pnpm"` key and an `"overrides"` key, with the message
      pointing at `pnpm-workspace.yaml`'s `overrides:`. Verified the way
      the task asks: injected a throwaway `pnpm.overrides` into
      `lily-design-system-web-components-headless/package.json` →
      `bin/test` printed the pointer message naming that file and exited
      FAILED; restored (`git diff --quiet` clean) → `bin/test` exits 0.
      Wall-clock unchanged (~90 s, dominated by the pre-existing git
      lockfile walks); the new find costs nothing measurable.
      The 2026-09-03 Dependabot pass found five subprojects carrying
      `"pnpm": { "overrides": {...} }` blocks that had been silent no-ops
      since the pnpm 10 upgrade (pnpm reads `overrides` from
      `pnpm-workspace.yaml` now) — one carried 13 historical CVE-fix
      entries that never applied. All are removed, but nothing stops the
      pattern coming back via a copied template. Add a `bin/test` check
      that fails on any `package.json` containing a `pnpm.overrides` key
      (outside `node_modules`), pointing at `pnpm-workspace.yaml`.
      Verify: add a throwaway `pnpm.overrides` to one `package.json`,
      confirm `bin/test` fails with the pointer message; remove; exits 0.

- [x] **P8-T5 `extract-zip` / `adm-zip` — Dependabot alerts with no
      upstream fix.** Closed 2026-09-10 (dismissed, not fixed — no pin
      resolves any of the six; see below). Grew from 2 to 6 open alerts
      that day, all the same root cause:
  - Alerts 183 (`html-headless`) / 130 (`html-css-js-examples`),
    `extract-zip` `<= 2.0.1`, GHSA-jmr9-qjv8-65gv "unvalidated symlink
    path traversal" — tracked since before 2026-09-03.
  - New 2026-09-10: alerts 407 / 406, same two manifests, `extract-zip`
    `<= 2.0.1` again but a **second, distinct** advisory,
    GHSA-7pqw-9j4j-h8q3 "arbitrary file writes through symlink archive
    entries" (CVE-2026-19693) — same package, same version range, same
    dependency path, different disclosure.
  - New 2026-09-10: alerts 405 / 404, same two manifests, `adm-zip`
    `>= 0.5.9, <= 0.6.0`, GHSA-vwc7-r8mq-g2x9 "extraction follows
    destination symlinks, allowing arbitrary file overwrite"
    (CVE-2026-76845).
    All six: `first_patched_version` is null (`extract-zip` has no
    release past 2.0.1 at all; `adm-zip`'s latest, 0.6.0, is itself
    inside the vulnerable range with nothing newer published). Both
    packages are `development`-scope only, reached exclusively through
    WebdriverIO's Chrome-binary tooling — `extract-zip` via
    `@wdio/utils` → `@puppeteer/browsers`; `adm-zip` via the `chromedriver`
    npm package (used directly and via `wdio-chromedriver-service`),
    which declares `"adm-zip": "^0.6.0"` — a caret range that pins the
    vulnerable release with nothing older reachable without violating
    chromedriver's own declared semver (and no evidence versions below
    0.5.9 are actually safe rather than merely unaudited, so overriding
    down would trade a documented risk for an unverified one). Both
    vulnerability classes require extracting a maliciously crafted zip
    containing symlink entries; the zips these tools extract are Chrome
    and chromedriver binary downloads from Google's own distribution over
    HTTPS, not attacker-supplied archives, so real-world exploitability
    here is low. Not fixable by a pin today. Maintainer directed
    (2026-09-10): dismissed all six via `gh api --method PATCH
.../dependabot/alerts/{n}` with `dismissed_reason=tolerable_risk` and
    a `dismissed_comment` recording this reasoning on each (280-char
    limit — trimmed to the essentials, one comment per package shared
    across its two/four alerts). This closes the open-alert count without
    changing any dependency; it is a risk-acceptance record, not a fix.
    Revisit if either upstream ships a patched release, or if `chromedriver`
    moves off `adm-zip` — re-open by re-running Dependabot's rescan
    (`gh api --method POST .../dependabot/alerts/{n}` is not a re-scan
    trigger; a fresh push or the periodic Dependabot scan will re-flag
    automatically if the dependency reappears vulnerable) and re-dismiss
    or fix as appropriate. Next check due ~2026-10-10.
    Verify: `gh api .../dependabot/alerts --paginate -q '.[] |
select(.state=="open")'` returns zero rows (2026-09-10: confirmed
    empty — the six above are `dismissed`, not absent).

- [x] **P8-T6 Web Components headless: give it a standalone remote and
      publish.** P7-T6 deliberately stopped short of two acceptance items:
      the git-subtree standalone repos (GitHub / GitLab / Codeberg under
      `LilyDesignSystem`) do not exist yet, so `bin/git-subtree-push`
      cannot run for it, and `@lilydesignsystem/web-components-headless`
      0.1.0 is unpublished on npm. Creating the GitLab and Codeberg repos
      needs API tokens this environment does not hold (`gh` covers GitHub
      only) — a maintainer step. Then `bin/git-subtree-push
@lilydesignsystem/web-components-headless` and add the package to
      `bin/publish-headless` (it is not in that script's list either).
      Progress 2026-09-03 — script half done: the package is now in
      `bin/publish-headless`'s npm loop (publishes from the package root;
      its `prepublishOnly` runs `build.mjs`). Verified by a real
      `bin/publish-headless --dry-run`: the run reaches
      `@lilydesignsystem/web-components-headless`, runs `build.mjs`,
      packs cleanly (`+ @lilydesignsystem/web-components-headless@0.1.0`,
      no registry conflict — it is unpublished), exit 0. Still open and
      blocked on a maintainer: the GitLab/Codeberg standalone repos (no API
      tokens here; `gh` covers GitHub only), then `bin/git-subtree-push`
      and the real publish.
      Verify: `bin/publish-headless --dry-run` reaches the package and
      reports a clean pack (done); the three remotes resolve (pending).
      Closed 2026-09-03 by maintainer decision: asked whether to create the
      GitHub repo and subtree-push, the answer was to keep
      `@lilydesignsystem/web-components-headless` **inside the monorepo**
      — no standalone remote and no npm publish for now. The
      `.git-subtree-push` file and the `bin/publish-headless` wiring stay
      in place so either can be done later without rework; the package
      remains unpublished and this is recorded, not glossed.

- [x] **P8-T7 Web Components headless: the `*ListItem` / table
      sub-element gap.** Done 2026-09-03 for one family, as the task
      allowed: `BreadcrumbNav > BreadcrumbList > BreadcrumbListItem` ship
      (catalog 30 → 33) using an **upgrade in place** pattern — the list
      item builds its real `<li>`, moves the host's children/attributes
      in, then `this.replaceWith(li)`, so the custom element removes itself
      and the rendered tree is a pure `<ol> > <li>` with no host node.
      The cost is stated in the source, the subproject's `spec/index.md`
      §2.1 and `AGENTS.md`: no custom-element instance survives upgrade,
      so no live reactivity — acceptable only because the canonical
      contract is passive (`Interactive: no`, one-shot `current` flag);
      explicitly not to be copied to an interactive item. Table
      sub-elements remain out of scope (untested `<table>` parser
      interaction) and are recorded as such. `axe-core` added as a
      devDependency for the gate.
      Verify (as the task asks): `breadcrumb-list-item.test.ts` runs
      axe-core restricted to the `list` / `listitem` rules over a rendered
      three-crumb trail → zero violations; also asserts no
      `<lily-breadcrumb-list-item>` remains and the `<ol>`'s children are
      `["LI","LI","LI"]`. Full suite 34 files / 182 tests green, `tsc
--noEmit` clean, `build.mjs` registers 33, the built-bundle smoke
      test passes at 33, Storybook builds the three new stories. Documented as unsolved in the subproject's own
      `spec/index.md` §2: autonomous custom elements cannot use the
      tag+attribute selector form (`li[lily-breadcrumb-list-item]`) that
      angular-headless 0.3.0 used to avoid a wrapper element between a
      parent and a child with a required content model (`<ol>`+`<li>`,
      `<table>`+`<thead>`), and customized built-ins are unavailable in
      WebKit. Evaluate the realistic options — a `slot`-free "upgrade in
      place" pattern that moves the host's children into a real `<li>`
      and removes the host, or an explicit `ElementInternals`-based
      approach — pick one with an axe `list`/`listitem` test as the gate,
      and either implement it for one family or record why none is
      acceptable.
      Verify: an axe run over a `BreadcrumbNav > BreadcrumbList >
BreadcrumbListItem` rendering reports no `list`/`listitem`
      violation, or the spec records a reasoned "not possible" with the
      evidence.

- [x] **P8-T8 `motion-picker`'s icon scale is still a placeholder.**
      Done 2026-09-03. Method recovered from the originating commit
      (`db081e793`): rendered-ink extent over the em box, in a real
      browser, against the icon's _computed_ font — no script was ever
      committed, which is why the earlier bare-`system-ui` probe did not
      match. Re-implemented as a one-off Playwright/canvas measurement
      under `themes/light.css` (headless Chromium, `--lily-font-body`
      resolving to Arial on this machine). Reproduction gate before
      trusting the new number: ◑ 0.850 vs documented 0.842, 🌐 1.000 vs
      0.996, "A" 0.675 vs 0.673 — all within 1%. ⏸ (U+23F8+FE0E) inks
      0.495 (0.490 wide / 0.495 tall), so its factor is 0.850/0.495 =
      **1.72**, applied to all 45 `themes/*.css` with the comment rewritten
      from "reasoned placeholder" to the measurement and its method;
      `AGENTS/helpers.md` and `spec/helpers/index.md` updated to match.
      Finding recorded, not silently corrected: ➤ did **not** reproduce
      (0.850 wide / 0.685 tall vs documented 0.613), and its own theme
      comment cites ◑'s reference as 0.777 rather than 0.842 — it was
      measured under a different resolved face. Its shipped 1.268 was left
      as-is by this task because changing it is a visual decision across
      45 themes, not a measurement correction — filed as P8-T10 and
      resolved there the same day by maintainer decision (re-baselined to
      1).
      Verify: `bin/check-theme` clean (45 themes); the ⏸ note no longer
      says "placeholder"; the four reproduced figures and the fifth all
      cite the same method; `bin/test` exits 0; `bin/check-links` clean.
      `AGENTS/helpers.md` records `--lily-picker-icon-scale: 1` for ⏸ as
      "a reasoned placeholder, not a false-precision number" — the other
      four glyphs were measured (◑ 0.842, 🌐 0.996, "A" 0.673, ➤ 0.613
      ink-to-em ratios). The 2026-09-03 attempt to reproduce that
      measurement could not match the documented figures, so no number was
      invented. Recover or re-document the original measurement method
      (pixel-count the glyph against its _computed_ `font-family`, per the
      same file), apply it to U+23F8, and update all 45 `themes/*.css`
      and the helpers doc together.
      Verify: `bin/check-theme` clean; the five factors in `AGENTS/helpers.md`
      all cite the same method and the ⏸ note no longer says "placeholder".

- [x] **P8-T9 About a dozen picker docs show an incomplete globe
      entity.** Done 2026-09-03: exactly 10 illustrative
      `<span class="locale-picker-icon" aria-hidden="true">` snippets
      (5 angular, 5 blazor — `AGENTS.md`, `index.md`, `AGENTS/api.md`,
      `AGENTS/ssr.md`, `spec/index.md` in each) rendered `&#127760;`
      alone; each now holds the bare `🌐︎` (U+1F310 + U+FE0E), matching the
      runtime constant and the reversed glyph rule. The prose mentions that
      cite `&#127760;` as the decimal value of U+1F310 (vue/angular/blazor/
      svelte `spec/index.md`, svelte `docs/accessibility.md`) are correct as
      written and untouched.
      Verify: `grep -rn '&#127760;' --include=*.md . | grep -v node_modules
| grep -v CHANGELOG | grep -c aria-hidden` → 0. Found and deliberately left out of scope during the glyph
      reversal: several illustrative HTML snippets in angular/blazor/vue's
      locale-picker `AGENTS.md`, `AGENTS/api.md`, `AGENTS/ssr.md`,
      `index.md`, and `spec/index.md` render the icon as `&#127760;` alone
      — U+1F310 without its paired U+FE0E (`&#65038;`), so the snippet as
      written would show the colour-emoji globe, not the text-presentation
      one the component actually emits. The runtime constants are correct;
      only these examples are wrong, and they predate the reversal. Under
      the reversed rule the fix is the bare `🌐︎` in each. Prose that names
      the codepoint's decimal value parenthetically is fine and not in
      scope.
      Verify: `grep -rn '&#127760;' --include=*.md . | grep -v node_modules
| grep -v CHANGELOG` returns only prose mentions, none inside an
      `aria-hidden="true"` span.

- [x] **P8-T10 `share-picker`'s ➤ scale does not reproduce under the
      documented method.** Done 2026-09-03, maintainer decision: re-baseline.
      Re-ran the P8-T8 measurement as the gate first — identical to the
      earlier run (◑ 0.850, 🌐 1.000, "A" 0.675 wide, ⏸ 0.495, ➤ 0.850 wide
      / 0.685 tall). ➤'s max extent equals ◑'s, so its factor is
      0.850/0.850 = **1** (was 1.268), applied to all 45 `themes/*.css`.
      All five icon comments rewritten to cite the one baseline (◑ 0.850,
      max ink extent; "A" on width, stated) — the other four _factors_
      (0.845, 1.25, 1.72, and calendar's 0.845) are unchanged, since the
      maintainer asked only for ➤ and each already reproduces within 1%.
      `AGENTS/helpers.md` and `spec/helpers/index.md` updated to match.
      Verify: every `--lily-picker-icon-scale` comment cites ◑ 0.850 and
      names its metric; the re-run reproduced all five within 2%;
      `bin/check-theme` clean (45); `bin/test` exits 0. Surfaced by P8-T8's reproduction gate
      (2026-09-03): measuring all five glyphs by the one documented method
      (real browser, the icon's _computed_ font, ink extent over the em
      box) reproduced ◑, 🌐 and "A" to within 1%, but ➤ came out 0.850 wide
      / 0.685 tall against the documented 0.613 — and its own theme comment
      cites ◑'s reference as 0.777 where every other comment says 0.842.
      The share factor (1.268) was evidently measured in a different
      session under a different resolved face (commit `9d30263b0`), so the
      five shipped factors are not actually on one baseline. Decide, then
      apply consistently across the 45 themes: either re-measure ➤ under
      the current baseline (which gives ≈1.0–1.24 depending on whether
      width or max-extent is the metric — pick one and document it for all
      five) or record the share factor as intentionally taken under a
      different stack. This is a visual decision, not a measurement
      correction, which is why P8-T8 did not make it unilaterally.
      Verify: every `--lily-picker-icon-scale` comment in `themes/*.css`
      cites the same ◑ reference value and the same metric; a re-run of the
      P8-T8 measurement reproduces all five within 2%; `bin/check-theme`
      clean.

- [x] **Web Components helpers catalog (maintainer-directed, 2026-09-03).**
      `lily-design-system-web-components-helpers`: the six `*-picker`
      helpers as `<lily-theme-picker>`, `<lily-locale-picker>`,
      `<lily-text-size-picker>`, `<lily-motion-picker>`,
      `<lily-share-picker>`, `<lily-date-time-picker>`. Surfaced before
      building, not after: `lily-design-system-html-helpers` was already
      six vanilla custom elements (`<theme-picker>` etc.), so this is an
      **independent copy** differing only in tag prefix and package
      naming; the alternatives (alias `lily-*` tags onto the HTML catalog;
      thin re-export packages) were offered and declined in favour of the
      literal request. Tag rewrites scoped to tag-shaped contexts only —
      never the `.x-picker` class hooks the 45 themes target nor
      `data-lily-*` attributes — with a post-copy report of every
      remaining bare tag string reviewed by hand (three test-helper
      defaults fixed). Provenance note in the catalog's `index.md`,
      `AGENTS.md`, `spec/index.md`; wired into `bin/publish-helpers`,
      `AGENTS/helpers.md`, `AGENTS/lily.md`, `spec/helpers`, root spec
      (7 → 8 catalogs, 42 → 48 packages). No standalone remote. npm publish
      attempted twice the same day (see P8-T11): blocked on a missing
      `NPM_TOKEN` secret, not on the packages.
      Verify: 6 files / 346 tests green — exactly the HTML catalog's count
      — under the new tags; all six packages build; `bin/test` exits 0;
      `bin/check-links` clean with the catalog's 74 markdown files linked.

- [ ] **P8-T11 Publish `lily-design-system-web-components-helpers`
      0.1.0 — blocked on `NPM_TOKEN`.** Release checklist steps 1–3 done
      2026-09-03 (versions 0.1.0, first-release CHANGELOG entries,
      scoped dry-run reaching all six, `bin/smoke-packages` "all packages
      OK"). Step 4 attempted twice via `publish.yml`
      (`real=true target=helpers only=lily-design-system-web-components-helpers`):
      run 33811822759 went green while publishing nothing — exposing two
      real `bin/publish-helpers` defects, both fixed and proven in
      `c51f1cb0b` (a `$?`-after-`if` status bug that tolerated every
      failure; no catalog devDependency install anywhere); run
      33812429654 then failed correctly with `ENEEDAUTH`. The same two
      defects were then found and fixed in `bin/publish-headless`
      (`012a49320`, same proofs; the two scripts' `publish_npm_package`
      are byte-identical). Cause: the repo
      has exactly one Actions secret (`NUGET_USER`); `NPM_TOKEN` was never
      configured. Maintainer step: create an npm automation token with
      publish rights to the `lily-design-system-*` names, add it as the
      `NPM_TOKEN` repository secret, then `gh workflow run publish.yml -f
real=true -f target=helpers -f only=lily-design-system-web-components-helpers`.
      Verify: `npm view lily-design-system-web-components-{theme,locale,
text-size,motion,share,date-time}-picker version` → `0.1.0` for all
      six, and the job log shows six `+ …@0.1.0` lines.

- [x] **P8-T12 `date-time-picker`: week/day step buttons and a
      time-zone select.** Closed 2026-09-04. Spec-first:
      `spec/date-time-picker/index.md` (2026-09-03) specified four pairs of
      step buttons — previous/next **year** and **month** (already
      shipped, canonical DOM contract §4.3) plus previous/next **week** and
      **day** (new) — and a native time-zone `<select>` populated from
      `Intl.supportedValuesOf("timeZone")` (418 zones on Node 26, never a
      bundled table), with its own hidden input, `data-time-zone` on the
      root, optional `timeZones` subset and `timeZoneLabels`, and no
      guessed default. Value contract unchanged (civil ISO); the zone is
      metadata. Implemented Svelte canonical first (0.2.0, 71 tests, 6 new
      acceptance clauses §7.56–§7.61), then ported clause-for-clause to
      react, vue, angular, html, nunjucks, blazor, and web-components —
      each catalog's `date-time-picker` package landed its own 0.2.0 (or
      0.3.0 for Angular, which already carried an unrelated peer-range
      bump) with the same six new tests, green in every catalog's full
      suite. The Angular port found and fixed a real defect along the way:
      the `<select>`'s own `[value]` binding raced its `@for`-generated
      `<option>` children (Angular's update pass could apply the select's
      value before the dynamically created options had their own `[value]`
      applied, matching nothing) — switched to `[selected]` on each
      `<option>`, evaluated as part of that option's own update instead.
      `bin/smoke-packages`'s six `dtLabels` fixtures (react, vue, html,
      web-components, nunjucks, svelte) and all 45 reference themes'
      `.date-time-picker-*` CSS hooks (the four new header-button classes
      plus `.date-time-picker-time-zone` / `-time-zone-label` /
      `-time-zone-select`) were extended to match.
      Verified: every catalog's date-time-picker suite green with the new
      clauses (mutation-tested — each catalog's §7.59 confirmed to fail
      when its range guard is removed); `bin/check-theme` clean across all
      45 themes; the root spec's Status note updated from "implemented
      nowhere yet" to shipped.

- [x] **P8-T13 Twelve more national personal identifiers** (24 new
      components: 12 types × `-input`/`-view`), researched and sourced
      2026-09-22, extending the existing 46-type / 92-component catalog
      (`AGENTS/national-person-identifiers.tsv`) past its current
      Europe + Australia + United States coverage into Asia, the
      Americas, and Africa — several are literally a government health
      insurance identifier, matching this task's own trigger. All twelve
      verified against real sources (see each's own Wikipedia link and the
      research notes below) rather than assumed from memory:

  | Slug                                            | Country      | Identifier                                                                                                             | Why it's a good fit                                                                                                                                                                                              |
  | ----------------------------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `aotearoa-national-health-index`                | New Zealand  | National Health Index (NHI) Number — 7-char alphanumeric, Modulus-11 (legacy) / Modulus-23 (2026-expanded) check digit | A government health-system identifier, directly on point                                                                                                                                                         |
  | `pilipinas-philhealth-identification-number`    | Philippines  | PhilHealth Identification Number (PIN) — 12 digits                                                                     | The literal national government health-insurance corporation's own ID                                                                                                                                            |
  | `brasil-cartao-nacional-de-saude`               | Brazil       | Cartão Nacional de Saúde (CNS) — 15 digits, Modulus-11                                                                 | Brazil's national health-card number for the SUS public health system                                                                                                                                            |
  | `schweiz-ahv-nummer`                            | Switzerland  | AHV-Nummer / Numéro AVS — 13 digits, EAN-13 check digit                                                                | Switzerland's social-insurance number, which its universal mandatory health-insurance system keys against; notable gap since every EU/EEA neighbour is already catalogued but Switzerland (EFTA, not EU) was not |
  | `canada-social-insurance-number`                | Canada       | Social Insurance Number (SIN) — 9 digits, Luhn check digit                                                             | Large, previously-uncovered North American country; SIN underlies federal benefits including health-related ones (though day-to-day health cards are provincial, out of scope for a _national_ identifier)       |
  | `hanguk-jumin-deungnok-beonho`                  | South Korea  | Resident Registration Number (주민등록번호) — 13 digits, date-of-birth + sex + region + Modulus-11 check digit         | First non-Latin-script entry; used for National Health Insurance enrolment                                                                                                                                       |
  | `nihon-kojin-bango`                             | Japan        | Kojin Bangō / My Number (マイナンバー) — 12 digits, weighted Modulus-11 check digit                                    | Unifies health-insurance, pension, and tax administration since 2016                                                                                                                                             |
  | `bharat-aadhaar`                                | India        | Aadhaar (आधार) — 12 digits, Verhoeff check digit                                                                       | World's largest biometric ID system; increasingly the key for Ayushman Bharat and other public health schemes                                                                                                    |
  | `yisrael-teudat-zehut`                          | Israel       | Teudat Zehut — 9 digits, Luhn check digit                                                                              | Registers a person with their Kupat Cholim (statutory health fund)                                                                                                                                               |
  | `south-africa-identity-number`                  | South Africa | South African ID Number — 13 digits, date-of-birth + sex + citizenship + Luhn check digit                              | Large African country, previously uncovered                                                                                                                                                                      |
  | `mexico-clave-unica-de-registro-de-poblacion`   | Mexico       | CURP — 18-character alphanumeric, composed from name/DOB/sex/state, no trailing check digit                            | Keys IMSS/health-service registration; large North American country, previously uncovered                                                                                                                        |
  | `singapore-national-registration-identity-card` | Singapore    | NRIC / FIN — 1 letter + 7 digits + 1 check letter, Modulus-11 with prefix-dependent offset                             | Widely cited identifier format, previously uncovered                                                                                                                                                             |

  **Naming judgment calls** (documented per the churn-history precedent
  in `spec/national-identifiers/index.md`, not hidden): New Zealand
  uses the Māori endonym `aotearoa` (mirrors Alba/Cymru/Éire's
  indigenous-name precedent over an Anglophone exonym). Switzerland,
  with four official languages and no Belgium-style natural single
  pick, uses German `Schweiz` (the plurality language) with both
  German and French identifier names recorded, mirroring Belgium's own
  dual-name-in-one-field convention. South Africa and Singapore both
  keep the English country form: both have English as one of several
  official languages (unlike Belgium, where French/Dutch/German are
  official but English is not), so — unlike Belgium — there is a
  legitimate official-language basis for keeping the form the sources
  actually use. Canada keeps `Canada` (identical in both English and
  French). South Korea's endonym romanizes the everyday native name
  (한국, Hanguk) rather than the full formal state name. Japan uses
  `Nihon` (日本). India uses the Hindi/constitutional name `Bharat`
  (भारत), alongside `India`, per the Constitution's own dual-naming.

  Scope, per the binding AGENTS.md rule ("Svelte subprojects are
  canonical; implement there first, then port to the other
  frameworks"):
  - [x] Add all 12 rows to `AGENTS/national-person-identifiers.tsv`
        (`bin/sync` propagates it).
  - [x] Scaffold all 24 slugs into the catalog via `bin/new-component`
        (catalog row, docs dir, CSS hook, all 7 headless implementations +
        tests + stories, the two example apps, the github.io route, every
        generated registry) — generic placeholders at this step.
  - [x] Replace the Svelte canonical implementation (the binding
        minimum) for all 24 with the real `-input`/`-view` pattern every
        existing identifier follows (`<input type="text"
autocomplete="off">` / `<span aria-label="…">`), plus real
        `AGENTS.md`/`index.md`/`spec/index.md` content — country, identifier
        name, format, validation algorithm, where to find it — matching the
        depth of an existing entry (e.g.
        `components/malta-national-identification-number-input/`).
  - [x] Port the corrected pattern + content to the other 7 headless
        catalogs (React, Vue, Angular, HTML, Nunjucks, Blazor, Web
        Components — including Web Components, a deliberate deviation from
        P7-T6's 2026-09-03 "92 identifiers excluded" note: that note
        predates this session's `kanban-board`/`gantt-chart` work, which
        found `web-components-headless` had already grown well past its
        original 30-component representative slice, so treating it like
        every other catalog here is more current than preserving a
        now-stale exclusion).
  - [x] Verify: `bin/test` and `bin/check-links` pass; `bin/check-coverage`
        shows 0 gaps for all 24 new slugs across all 7 catalogs; each
        catalog's full headless suite green; `bin/check-theme` clean
        (24 new CSS hooks, still empty selectors per the existing
        identifier convention); catalog count updated everywhere it's
        stated (491 → 515).

  Done 2026-09-22. Discovered mid-task that `bin/new-component` never
  learned to scaffold the 8th (Web Components) catalog at all — its
  own source never mentions "web-components" — so that catalog's 24
  were built from scratch by its own port agent, matching its existing
  46-type pattern (`lily-*` custom elements), rather than corrected
  from a generated placeholder like the other six catalogs. All 7
  headless catalogs' full suites independently re-run and confirmed
  green by the coordinating session, not just trusted from each port's
  own report: Svelte 359/359, React 2811/2811, Vue 2800/2800, Angular
  1161/1161, Blazor 1658/1658, Nunjucks 2976/2976, Web Components
  2779/2779, HTML 515/516 (the one failure, `listbox-controller.test.js`,
  confirmed pre-existing via `git log` and untouched by this task — a
  chromedriver-cache environment issue on the porting agent's own
  machine, not a code defect). `bin/check-coverage`: 0/515 drift across
  all 7 catalogs. Every canonical `components/{slug}/AGENTS.md`/
  `index.md`'s Status line moved from "experimental — Svelte only" to
  "beta — implemented and unit-tested in all seven frameworks",
  matching every pre-existing identifier's own status language, and
  synced to the github.io route copies. `spec/national-identifiers/index.md`
  updated: 92 → 116 components, 46 → 58 types. Two items explicitly
  left open, flagged rather than silently skipped: the wider count-
  reconciliation sweep across every skill repo (same category of
  follow-up P1-T1 needed for a 1-component delta, now larger for a
  24-component one), and Web Components' own internal narrative docs
  (`index.md`/`AGENTS.md`/`INSTALL.md`/`spec/index.md`/`NEWS.md`)
  still stating a stale "456 of 491, no open backlog" framing.

- [x] **P8-T15 Twelve more national personal identifiers, round two**
      (24 new components: 12 types × `-input`/`-view`), researched and
      sourced 2026-09-22, extending the 58-type / 116-component catalog
      P8-T13 left off at. This round closes three real EU/EEA gaps the
      first 46 types somehow skipped (Austria, Hungary, Luxembourg — every
      other EU/EEA member already had an entry) and continues the global
      expansion into Asia, Eastern Europe, Africa, and South America. All
      twelve verified against real sources rather than assumed from
      memory:

  | Slug                                                                 | Country    | Identifier                                                                                                              | Why it's a good fit                                                                                                   |
  | -------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
  | `osterreich-sozialversicherungsnummer`                               | Austria    | Sozialversicherungsnummer (SVNR) — 10 digits, Modulus-11 check digit                                                    | Closes an EU/EEA gap; the number the statutory health-insurance system (Sozialversicherung) itself is keyed on        |
  | `magyarorszag-taj-szam`                                              | Hungary    | Társadalombiztosítási Azonosító Jel (TAJ) — 9 digits, weighted Modulus-10 check digit                                   | Closes an EU/EEA gap; literally the health/social-insurance identification mark, used at every doctor visit           |
  | `luxembourg-matricule`                                               | Luxembourg | Numéro d'Identification Nationale (Matricule) — 13 digits, Luhn (12th digit) + Verhoeff (13th digit) double check digit | Closes an EU/EEA gap; the last member state left uncatalogued                                                         |
  | `zhongguo-jumin-shenfenzheng-haoma`                                  | China      | Resident Identity Card Number (居民身份证号码) — 18 characters, ISO 7064 MOD 11-2 check digit (may be X)                | World's most populous country, previously uncovered                                                                   |
  | `rossiya-snils`                                                      | Russia     | СНИЛС (Individual Insurance Account Number) — 11 digits, Modulus-101 check digit                                        | Russia's own social/pension-insurance number; large previously-uncovered country                                      |
  | `turkiye-tc-kimlik-numarasi`                                         | Turkey     | T.C. Kimlik Numarası — 11 digits, two trailing check digits (odd/even-position weighted sums)                           | Keys SGK (Social Security Institution) health coverage; large previously-uncovered country spanning Europe/Asia       |
  | `argentina-codigo-unico-de-identificacion-laboral`                   | Argentina  | Código Único de Identificación Laboral (CUIL) — 2-digit prefix + 8-digit DNI + Modulus-11 check digit                   | Keys obra social (health-insurance fund) registration; large previously-uncovered South American country              |
  | `ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv` | Ukraine    | Реєстраційний номер облікової картки платника податків (РНОКПП) — 10 digits, date-of-birth-encoded + check digit        | Large previously-uncovered Eastern European country                                                                   |
  | `indonesia-nomor-induk-kependudukan`                                 | Indonesia  | Nomor Induk Kependudukan (NIK) — 16 digits, region + date-of-birth + serial, no published check digit                   | Keys BPJS Kesehatan (the national government health-insurance body) registration; world's 4th-most-populous country   |
  | `prathet-thai-lek-prajam-tua-prachachon`                             | Thailand   | เลขประจำตัวประชาชน (National ID Number) — 13 digits, Modulus-11 check digit                                             | Keys the Universal Coverage Scheme ("Gold Card") national health system; previously-uncovered Southeast Asian country |
  | `chile-rol-unico-nacional`                                           | Chile      | Rol Único Nacional (RUN) — 7-8 digits + Modulus-11 check digit/letter (0-9 or K)                                        | Keys FONASA (public health insurance) registration; previously-uncovered South American country                       |
  | `misr-al-raqm-al-qawmi`                                              | Egypt      | الرقم القومي (National Number) — 14 digits, century + date-of-birth + governorate + serial + check digit                | First Middle East/North Africa entry; large previously-uncovered country                                              |

  **Naming judgment calls**: Austria (`Österreich`), Hungary
  (`Magyarország`), and Turkey (`Türkiye`) romanize by dropping
  diacritics per the established transliteration convention (`cesko`,
  `espana`, `suomi` set the precedent). Luxembourg keeps the English/
  French spelling (identical in both, one of the country's three
  official languages) rather than picking a fourth form. China, Russia,
  Ukraine, Thailand, and Egypt are this catalog's first Chinese-,
  Cyrillic-, Thai-, and Arabic-script entries respectively (after South
  Korea, Japan, India, and Israel from P8-T13) — each romanized from its
  actual native name, not the English exonym: `Zhongguo` (中国, not
  "China"), `Rossiya` (Россия, not "Russia"), `Ukrayina` (Україна, not
  "Ukraine"), `Prathet Thai` (ประเทศไทย, not "Thailand"), `Misr` (مصر,
  not "Egypt" — the Greek-derived exonym every European language
  borrowed). Argentina, Indonesia, and Chile keep their English-
  identical native forms.

  Scope, following P8-T13's exact proven workflow:
  - [x] Add all 12 rows to `AGENTS/national-person-identifiers.tsv`
        (`bin/sync` propagates it).
  - [x] Scaffold all 24 slugs via `bin/new-component` into the 7
        catalogs it supports (React, Vue, Angular, HTML, Blazor, Nunjucks,
        Svelte); hand-build the Web Components equivalents separately, the
        same workaround P8-T13 needed since `bin/new-component` has never
        been extended to that 8th catalog.
  - [x] Replace the Svelte canonical implementation for all 24 with
        the real `-input`/`-view` pattern, plus real `AGENTS.md`/
        `index.md` content — country, identifier name, format, validation
        algorithm, where to find it.
  - [x] Port the corrected pattern + content to the other 7 headless
        catalogs (React, Vue, Angular, HTML, Nunjucks, Blazor, Web
        Components).
  - [x] Verify: `bin/test`, `bin/check-links`, `bin/check-coverage`
        (0 gaps for all 24 new slugs), `bin/check-theme` clean; catalog
        count updated everywhere stated (515 → 539).

  **Done 2026-09-22.** All 24 components (12 types × `-input`/`-view`)
  landed the same day as P8-T13, following its exact workflow. Svelte
  canonical implementation first, then ported to React, Vue, Angular,
  Blazor, HTML, and Nunjucks by parallel porting agents, each given
  the real Malta pair as its template; Web Components built from
  scratch again (that catalog still has no `bin/new-component`
  scaffold), mirroring the existing `malta-national-identification-
number-input.ts`/`view.ts` pattern, `index.ts` barrel regenerated
  via `node build.mjs`, and the hardcoded component-count assertion in
  `index.test.ts` updated to 504. Every catalog port was independently
  re-verified by the coordinating session after each agent's
  completion, not just trusted from its own report: Svelte 5233/5233,
  React 2943/2943, Vue 2932/2932, Angular 1209/1209, Blazor 1790/1790,
  Nunjucks 3108/3108, Web Components 2887/2887, HTML 539/540. The one
  HTML failure is `listbox-controller.test.js`, confirmed pre-existing
  and unrelated (identical failure was already present in round one's
  515/516 run, file untouched by this work both times). One deviation
  worth recording: the Web Components porting agent needed a manual
  apostrophe escape for Luxembourg's French-language label
  (`Numéro d'Identification Nationale`) that the other catalogs'
  templating handled automatically. React's porting agent flagged
  roughly 780 pre-existing TypeScript errors in unrelated older
  `.stories.tsx` files elsewhere in that catalog — confirmed via its
  own grep that none of the 24 new files were involved; out of scope,
  not fixed here. The Nunjucks porting agent's report described the
  round-one-added 12 types as "untracked placeholder" components in
  passing; independently verified false by directly reading
  `aotearoa-national-health-index-input/macro.njk` (real
  implementation, not a placeholder) — the agent had conflated
  "untracked in `git status`" with "placeholder," no actual defect.
  Repo-wide checks all clean: `bin/check-coverage` 0/539 drift across
  all 7 core catalogs, `bin/check-links` OK (11021 files),
  `bin/check-theme` OK (45 themes), full `bin/test` sweep exits 0.
  Catalog-count references updated in `index.md`,
  `spec/national-identifiers/index.md` (summary, scope, and a new
  acceptance-criteria bullet), and `spec/index.md`'s "Current count"
  — the same light-touch scope P8-T13 used, not chasing every
  skill-repo mention. Nothing committed to git; awaiting the user's
  go-ahead.

- [x] **P8-T16 angular-headless's index.ts barrel is missing every
      national-identifier export.** Found 2026-09-25 while investigating
      Dependabot CI failures: unlike svelte/react/vue/web-components-
      headless, `lily-design-system-angular-headless/index.ts` (the real
      ng-packagr `lib.entryFile`, not a legacy artifact — confirmed via
      `ng-package.json`) has no `build.mjs`-style generator script keeping
      it in sync with `components.tsv`. It currently exports none of the
      national-identifier components at all — not just the 48 added in
      P8-T13/P8-T15, but the original 92 too (495 lines, close to the old
      491-component count with no identifiers). The published
      `@lilydesignsystem/angular-headless` npm package is therefore
      missing ~140 exports a consumer would expect. Component-level tests
      still pass (1209/1209) because they import each component directly
      by path, not through the barrel, which is why this went unnoticed
      through both identifier rounds' verification sweeps.
  - [x] Write a generator (mirroring the other three catalogs'
        `build.mjs` barrel-generation logic) that produces
        `lily-design-system-angular-headless/index.ts` from
        `components.tsv`, or extend an existing Angular build script if
        one already covers adjacent generation.
  - [x] Regenerate and commit the file; confirm `ng-packagr` still
        builds clean and the previously-missing exports resolve.
  - [x] Audit whether any other catalog's own barrel/registry has a
        similar silent generator gap (this session only checked
        svelte/react/vue/web-components/angular). **Done 2026-09-26:**
        checked the remaining three. `html-headless` and `nunjucks-headless`
        both discover components via a _dynamic_ filesystem scan at call
        time (`listComponents()` reads `components/` live), not a static
        generated file — architecturally immune to this class of bug;
        verified both currently return exactly 539. `blazor-headless` has
        no barrel at all and needs none: `.razor` components are discovered
        by the compiler via namespace (`_Imports.razor` has one `@using`
        line for the whole namespace, not a per-component list).
        angular-headless was the only catalog with this gap.

  **Done 2026-09-26.** Added `lily-design-system-angular-headless/
generate-index.mjs`, discovering exports from each `components/*.ts`
  source file (top-level `export class/interface/type`, not assumed to
  be exactly the filename) rather than reading `components.tsv`
  directly — this catches a real edge case `components.tsv` alone
  wouldn't: `Listbox.ts` also exports a type, `ListboxNavigation`, that
  the barrel needs re-exported alongside the class. Wired into
  `package.json`'s `"build"` script (`node generate-index.mjs &&
ng-packagr ...`), matching the other three catalogs' "regenerate then
  build" pattern. Verified idempotent (two consecutive runs produce
  identical output — checked deliberately, having just fixed a
  non-idempotent generator elsewhere this same session). Full rebuild
  clean; the built FESM bundle now exports 539 runtime values (540
  including the type-only `ListboxNavigation`, erased at runtime as
  expected); spot-checked `AotearoaNationalHealthIndexInput` resolves as
  a real component. `lily-design-system-angular-helpers` (the sibling
  catalog that cross-depends on this barrel) still passes 1209/1209.
  Updated `bin/smoke-packages`'s angular floor check from `>=491` to
  `>=539` now that it reflects reality. `bin/test` and
  `bin/check-coverage` clean.

- [x] **P8-T17 lilydesignsystem.github.io: multi-locale infrastructure
      (15 locales), real `PickerBar`, real text-size defaults.** Implements
      `lilydesignsystem.github.io/spec/locales-for-global-sharing-with-svelte`
      (adapted from another project's SvelteKit i18n playbook — this site has
      no `[locale]` dynamic route or markdown-per-topic content model, so the
      adaptation is real static directories per locale plus a shared
      `LocaleHome.svelte`, not a literal port).
  - [x] `src/lib/locales.ts` — `LOCALE_LABELS` (endonyms, English
        variants qualified for the picker), `locales()`, `bcp47Tag()`,
        `isRtl()`. Fixed two real data bugs in the spec's own
        `locales.tsv` along the way: `ar-001`/`bn-001` had their
        endonym/exonym columns merged (missing tab), and `zh-cn`'s endonym
        was a literal `?` placeholder (now `中文`).
  - [x] `src/lib/i18n.ts` — real (not machine-stub) translations of the
        nav/footer/picker-label/home-hero chrome strings for all 15 locales,
        including the two RTL ones (Arabic, Urdu).
  - [x] `src/hooks.server.ts` sets `<html lang dir>` correctly at
        prerender time per locale (adapter-static still runs hooks once per
        discovered page during the build); `+layout.svelte` keeps both in
        sync across client-side navigation too.
  - [x] Root `SitePreferences.svelte` rewritten to compose the real
        `@lilydesignsystem/svelte-picker-bar` helper instead of assembling
        theme/text-size/share pickers by hand, adding the locale picker as a
        fourth control that navigates to `/<code>/` on change —
        "add lily pickerbar" from earlier the same session.
  - [x] Adopted `svelte-picker-bar`'s own `DEFAULT_SIZES` (the seven-step
        largest…smallest scale) instead of this site's old bespoke
        small/medium/large/x-large set — "add lily text-size-picker
        defaults." Found while verifying the swap: `static/assets/style.css`
        never actually had a `[data-text-size]` rule at all despite a
        comment claiming it did — the picker worked and set the attribute,
        but no CSS ever consumed it, so changing text size has silently done
        nothing since the picker was first added. Added the real
        `html[data-text-size="…"] { font-size: …% }` scale.
  - [x] `src/routes/` — an index page (locale list ordered per
        the spec: default first, then grouped by language name, then
        alphabetically by label) plus one real static directory per locale
        (`ar-001`, `bn-001`, `cy-001`, `en-001`, `en-gb`, `en-gb-oxendict`,
        `en-us`, `es-001`, `fr-001`, `hi-001`, `id-001`, `pt-001`, `ru-001`,
        `ur-001`, `zh-cn`), each a thin `+page.svelte` around the shared
        `LocaleHome.svelte`. A footer link to `/locales/` makes all 16 pages
        discoverable to the static-adapter's prerender crawler (no dynamic
        route, so nothing else would find them).
  - [x] Verified: `pnpm run check` (0 errors), `pnpm run build` (all 16
        pages prerendered, `<html lang dir>` spot-checked correct per
        locale including RTL, no prerender warnings), root `/` unchanged
        (still exactly `en-001`'s strings, which are the site's original
        hardcoded English verbatim), `bin/test` clean.
  - [ ] **Deliberately not done**: translating the site's ~550 other
        pages (tutorials, component docs, about, comparisons, etc.) into
        these 15 locales. Every locale gets only its home page for now,
        per the spec's own "starts empty" rollout note — each locale's home
        page says so, in that locale's own language (`home.notice`). A
        real per-page translation effort is a separate, much larger,
        ongoing task, not a one-session addition.

## Phase 9 — October 2026: pickers, Baby UI triage, charts, demonstration pages

All items below are done and verified (suites green, `bin/test`, `bin/check-coverage`,
`bin/check-links`); the verification for each is in its CHANGELOG entry.

- [x] **P9-T1 `search-picker` in all eight catalogs, first in `picker-bar`** (2026-10-02).
      Real WebKit/Chromium run found and fixed the Safari focusout defect.
- [x] **P9-T2 Tooltips on every picker** (2026-10-04). Hoverable, dismissable `role="tooltip"`;
      a real-browser run found hover-only Escape dismissal missing (WCAG 1.4.13) and fixed it in
      all eight catalogs; the 45 themes style it.
- [x] **P9-T3 Baby UI triage and 16 components** (2026-10-05): `one-time-password-input`,
      `multi-select` (+ extras), `empty-state`, `show-more`, `kbd-shortcut`, the four
      `calendar-*-table` views, `thinking`, four charts, `file-tree`. Catalog 539 → 555.
- [x] **P9-T4 Charts: graphic + data-table structure** (2026-10-05, breaking): `role="img"` moved
      to an inner graphic wrapper so the data table is reachable; all nine existing charts migrated.
- [x] **P9-T5 Seven more charts** (2026-10-06): pie, ring, funnel, candlestick, composed,
      choropleth, sunburst. Catalog 555 → 562.
- [x] **P9-T6 `streaming-text`, `tool-call` + five inner parts, `mark`, `chat-composer`**
      (2026-10-06). Catalog 562 → 571. Documented deviations: Blazor (no plain-Enter send), Nunjucks
      and HTML (`chat-composer` markup-only).
- [x] **P9-T7 Demonstration pages** (2026-10-06): real usage examples and rendered variants in every
      example app (`bin/generate-examples`, `component-variants.json`); the 80 placeholder docs-site
      pages rebuilt and every site page given an Example section (`bin/generate-site-pages`); 166
      missing site Playwright specs written; the site's stale themes copy re-synced by `bin/sync`;
      raw-HTML-in-prose escaping; helpers tutorial extended.
- [x] **P9-T8 Releases** (2026-10-04 → 06): helper packages (tooltips, picker-bar 0.2.0), headless
      0.3.0 and 0.4.0 (html 0.4.0/0.5.0, nunjucks 0.2.0/0.3.0, Blazor 0.2.0/0.3.0), themes 0.2.0; NuGet
      trusted-publishing setup corrected (`NUGET_USER` = policy creator's username).
- [x] **P9-T9 Documentation sweep** (2026-10-06): counts, versions and contracts across `spec/`,
      `AGENTS/`, READMEs, `llms.txt`/`llms.json`, skills and the site; `spec/index.md` cut from 68 KB to
      37 KB (history moved to `spec/history/`); the retired `CLAUDE.md` removed from every "required
      files" claim.

### Open

- [x] **P9-T10 Monorepo tag and GitHub Release for the October work** — `v0.7.0`, 2026-10-06.
- [x] **P9-T11 Per-framework CSS class-name audit for all 571 components** — closed 2026-10-06. New
      `bin/check-class-names` (in `bin/test` and CI): all 571 implementations in each of 7 libraries and 536 in Web
      Components carry the slug as the first token of a class list. Two mutation checks (slug renamed; slug moved behind
      another class) each produce exactly one gap. It checks the hook's presence and position in the markup, not that it
      sits on the root element — that needs a rendered DOM and stays with the per-component tests.
- [ ] **P9-T12 Deferred Baby UI ideas**: `attachment`, `tool-chips`, the other agent components
      (`conversation`, `message`, `task-steps`, `loading-state`, …), advanced widgets (`table-of-contents`,
      `filter-table`, `wheel-picker`, `flowchart`, …) and the small primitives (`native-select`,
      `theme-toggle`, `date-picker`, …). Each needs a design pass first (see CHANGELOG 2026-10-05/06).
      _(2026-10-30: `wheel-picker` is done (P13-T12, catalog); `table-of-contents` is covered by `contents-nav` with
      `spy` (P10-T15); `theme-toggle` and `native-select` are partly answered by the theme-picker's `variant="select"`
      (P18-T12). The rest have no design pass.)_
      Verify: each remaining name has a dated add / recipe / decline decision in this item.
- [x] **P9-T13 Docs-site `error-message` colour contrast** — closed 2026-10-06. Not a demo bug: 26 of the 45 themes
      coloured error text with `--color-error`, a _fill_ colour (2.35–4.4:1 on the error-tinted callout). Added
      `--lily-error-text` (22% error mixed into the theme's own `--color-base-content`) and used it for the three text uses
      (`.error-message`, failed `.validation-list-item`, `.dont-list-item` marker): 0 of 45 themes now fail on
      `/components/error-message/`. The full docs-site axe sweep (575 pages, WCAG 2.2 AA tags) is clean after also making
      every hand-written `<pre>` on the site keyboard-focusable (axe `scrollable-region-focusable`).
- [x] **P9-T14 `DateRange`/`ReviewDate` in angular-headless** — closed 2026-10-06. The real problem was a
      contract split, not just `<div>` vs `<span>`: `components/date-range/AGENTS.md` said `<span>` while its own
      prose, Svelte, React and Vue used a `<fieldset>` with two date inputs. Maintainer decision: **fieldset**.
      `AGENTS.md` fixed; Angular (`start`/`end` `model()`s), Blazor (`@bind-Start`/`@bind-End`), HTML, Nunjucks
      (macro params `label`, `startLabel`, `endLabel`, `start`, `end`) and Web Components (was a `<span role="group">`)
      brought to it, with tests; the canonical demo and Angular `timeline-and-cards` workaround replaced.
      `ReviewDate` in angular-headless is now a `<time datetime>` like Svelte/React/Vue/Web Components.
- [x] **P9-T15 `ReviewDate` shape in Blazor, HTML and Nunjucks** — closed 2026-10-06: all now render the `<time>`
      itself with `datetime` and `aria-label` (as Svelte, React, Vue, Web Components and Angular). Nunjucks macro params
      are now `datetime`, `text`, `label` (the combined reviewed + next-review block is gone: render two). Blazor gains a
      `Datetime` parameter. `components/review-date/AGENTS.md` now says `<time>`.
- [x] **P9-T16 Catalog description** — closed 2026-10-06: `date-range` is now "paired start and end date inputs" in
      `components.tsv`, the CSS template, every registry, doc and docs-site page (37 files), regenerated.

---

## Phase 10 — bref-ui survey (2026-10-11)

Ideas from reading [bref-ui](https://github.com/feuersteiner/bref-ui) at commit `3333552`; the reasoning for each is in
[plan.md § Research findings (2026-10-11)](plan.md#research-findings-2026-10-11-bref-ui). None was started when
the phase was written; each item carries its own status.

### Open

- [x] **P10-T1 Form reset and native validation for stateful controls** — closed 2026-10-11 (reset; validation
      not needed). An audit for the bug class — a control whose visible value is a one-way binding or its own state — found
      `date-time-picker` (seven ports; Blazor a documented deviation), the three radio rating pickers in Svelte, React and
      Vue, and `PinInputDiv` in Svelte, React, Vue and Web Components. Each restores its initial value one tick after
      `reset` unless cancelled, with a test that fails on the old code (CHANGELOG 2026-10-11). The audit searched the Svelte
      headless library and helpers; the other candidates in this task's first draft (`tag-input`, `combobox`,
      `segment-group`, `multi-select-with-extras`) bind native inputs there, which Svelte re-syncs itself. Their React,
      Vue and Angular versions were **not** audited — React and Vue controlled inputs can drift the same way (P10-T9). The `invalid`-routing half needs no work: no
      component hides the native field that carries `required`, except `date-time-picker`, whose visible field carries it.
- [~] **P10-T2 Native Popover API for `popover` (design pass).** Evaluate `popover="auto"` + `showPopover({ source })`
  for the headless `Popover` (top layer, Escape and light dismiss from the browser) and, separately, for the pickers'
  popups, whose Escape/Tab/focus-return contracts must survive unchanged. Record current browser support for the
  Popover API, the `source` option and CSS anchor positioning before deciding; positioning (`position-area`,
  `position-try-fallbacks`) would live in the themes, not the headless layer.
  _(2026-10-30: the headless half is done: `popover`, `popup` and `contextual-help` use `popover="auto"` with
  `command`/`commandfor` in all nine libraries (P18-T8), and the menu group too (P18-T11); browser support is recorded
  in `spec/competitive-position` item 4. Open: the pickers' popups, which still use `hidden` and their own
  Escape/Tab/focus-return code; anchor positioning in the themes.)_
  Verify: each picker's popup decision is recorded in `spec/helpers`, and its keyboard tests pass unchanged.
- [x] **P10-T3 Coarse-pointer target sizes in the 63 themes.** The themes already share a WCAG 2.5.8 (AA) floor —
      every interactive hook at least 24×24 CSS px (the "target-size (minimum) floor" section `bin/check-theme` pins).
      Add the AAA step: a `@media (pointer: coarse)` rule giving interactive controls (buttons, picker triggers, options,
      form fields, links in lists) at least 44×44 CSS px (WCAG 2.5.5), as a new shared section the same check pins.
      _(2026-11-01: done. A shared "Coarse pointer targets" section in all 63 themes, pinned by `bin/check-theme` (`SHARED_SECTIONS`): under `(pointer: coarse)`, buttons, tabs, options, menu items, the page-header picker buttons, summaries, form fields, checkboxes and radios, and the link-shaped navigation hooks get a 44 by 44 minimum; inline links in text are exempt. Checked in Chromium with touch emulation: button, field, checkbox and pagination link 44 by 44, inline link unchanged, and nothing changes with a fine pointer. The example apps' e2e and responsive sweeps were not re-run.)_
      Verify: `grep -l 'pointer: coarse' themes/*.css | wc -l` prints 63 and `bin/check-theme` pins the section.
- [x] **P10-T4 Contrast checks in `bin/check-theme`** — closed 2026-10-11. `bin/check-theme --contrast` computes the
      WCAG 2 ratio of 12 token pairs per theme (base content on the three base surfaces, each `-content` colour on its
      fill, `--lily-error-text` on the page), parsing hex and `oklch()` and evaluating `color-mix(in oklch, …)`, and lists
      every pair below AAA (7:1), marking those below AA (4.5:1). Report only: it changes no colour and exits 0, so it is
      not in `bin/test`. The maths was checked against known values (white/black 21:1, `#767676` on white 4.54:1, sRGB red's
      luminance 0.2126). First run: 540 pairs, 198 below AAA, **50 below AA** in 27 themes — most often `error-content`
      on `error` (10), `success` (9) and `secondary` (9). Colours outside sRGB (111 of 900 declared colours, mostly the
      DaisyUI-derived themes) are clipped, so those pairs are marked approximate. Follow-up: P10-T10.
- [x] **P10-T5 Per-component agent reference — superseded, `llms-full.txt` declined.** The binding
      [llms-json-and-llms-txt specification](spec/llms-json-and-llms-txt/index.md) deliberately keeps both maps curated
      and records `llms-full.txt` as out of scope. The compact machine reference now exists in a more structured form:
      `bin/generate-api-docs` writes and drift-checks `/r/{slug}.json` (purpose, HTML tag, classes, ARIA, keyboard,
      props, related components and per-framework files), `/r/index.json` lists every component, and
      `/components/{slug}.md` supplies the working prose and examples. Reopening the no-`llms-full.txt` decision is
      explicitly the maintainer-gated P22-T18, so this older task must not independently reverse it.
      Verify: `bin/generate-api-docs --check` and `bin/test` pass; both `llms.json` files link to `/r/index.json`.
- [ ] **P10-T6 Decide on a copy-into-project path.** Proposal written 2026-10-11, awaiting a decision:
      [docs/copy-into-project-proposal.md](docs/copy-into-project-proposal.md). A maintainer decision first: whether Lily should offer a
      shadcn-style `add <component>` that copies one component and its dependencies into a consumer project. If yes:
      a per-component manifest (files, exports, dependencies) validated by one loader (unique ids, files exist, no cycles),
      and an `add` that previews add / unchanged / conflict files and confirms each overwrite.
      _(2026-10-29: proposed as superseded by the shadcn registry (P16-T5); awaiting the maintainer's confirmation.)_
      Verify: the decision is recorded in `docs/copy-into-project-proposal.md` with a date.
- [x] **P10-T7 Candidate component: a choice-chip group** — decided 2026-10-11: **no new component.** `radio-group`
      and `checkbox-group` are already `<fieldset>` groups of real, consumer-supplied radio and checkbox inputs — semantically what
      bref-ui's pill choice group is — and a chip is a visual decision, which the headless layer leaves to themes and
      consumers. Removable chips are `tag-input`'s job. `segment-group` and `toggle-group` are the wrong base: their items
      are buttons with `role="radio"` / `aria-pressed`, which submit nothing with a form. Documented instead as the
      choice-chip composition pattern in `AGENTS/components.md`. The pass also found contract metadata that disagrees with
      the code (P10-T11).
- [x] **P10-T8 Hardcoded English found during P10-T1** — closed 2026-10-11. `PinInputDiv` (`digitLabel`), `FiveStarRatingPicker`
      (`starLabel`), `FiveFaceRatingPicker` / `FiveFaceRatingView` (numeric default labels) in Svelte, React, Vue, Web
      Components and Nunjucks; Nunjucks also built English labels in its star, face and NPS buttons and views and its star
      picker group, all removed. Every default now falls back to the consumer's `label` or the number. CHANGELOG 2026-10-11.
- [x] **P10-T9 Form-reset audit beyond Svelte.** P10-T1's search ran over the Svelte code. Run the same check — a form
      _(2026-10-29: fixed for React, Vue, Angular, Web Components and HTML headless and the markdown and org editors in five frameworks; a shared `form-reset.ts` per library, reset sweep tests, and `bin/sync-example-components` copies `form-reset.ts`. Open: Blazor (no JS interop, documented deviation), preference pickers' hidden inputs (decide), Svelte editors, and `filter` and the grid-like helpers (not audited))_
      control whose visible value is controlled or held in component state — over the React, Vue and Angular headless
      libraries, starting with `tag-input`, `combobox`, `segment-group`, `multi-select-with-extras` and `editable`.
  - Status (2026-10-30): the rest closed. Svelte editors: the Markdown and Org editors used a one-way `{value}`, so a reset blanked the textarea while `value` kept the text (measured); both now restore the initial text one tick after an uncancelled reset, with tests that fail on the old code. `filter`: audited and fixed in all seven ports that can hear a reset (Svelte, React, Vue, Angular, HTML, Web Components, Nunjucks); inside a form a reset blanked its fields while the model kept the edits (measured in Svelte). Each now restores the initial filter (for the custom elements and Nunjucks, the last one the consumer set) and redraws every field; Svelte and Angular re-create the editor because they set only the `value` property, while Vue needs only the model (it also writes the `value` attribute, so the browser's reset already restores the fields, measured). Suites: Svelte 76, React 76, Vue 76, Angular 76, HTML 76, Web Components 76, Nunjucks 208; each new path mutation-checked. Blazor: the deviation is now written down in `blazor-headless/spec/index.md` and `blazor-filter/spec/index.md` (it was only in the date-time-picker's). Grid-like helpers (`data-grid`, `kanban-board`, `calendar`, `gantt-chart`): audited, not changed; their inputs are transient editors (inline cell edit, card move, event edit), unnamed except the data grid's inline radio group, and a reset while one is open is not a flow these helpers support. Preference pickers' hidden inputs: decision recorded as no change, because the picker owns a user preference applied to the page, not a form answer, and resetting a form should not silently change the page's theme, locale or text size; the hidden input keeps form participation only.
- [x] **P10-T10 Decide the colour fixes for the 50 AA contrast failures** from `bin/check-theme --contrast` (P10-T4).
      A design decision per theme, not a mechanical fix: darken a fill, change its `-content` colour, or accept and document
      it. Start with the public-sector themes, whose colours should match their upstream: the four NHS England and
      Scotland themes' `success` fill is `oklch(56% 0.16 145)` (4.37:1 with white) where NHS's own green `#007f3b` gives
      5.12:1; USWDS `success` (3.14:1); Adobe Spectrum `accent` and `success`; Mozilla Protocol `secondary` and `accent`.
      _(2026-10-29: the four NHS England and Scotland themes' `success` fixed by P18-T7 (#007F3B, 5.19:1). The rest open.)_
      _(2026-11-01 assessment, no colour changed: 46 pairs in 43 themes are below 4.5:1, and **all 46 reach AA by swapping only the text colour to black or white, keeping every fill** (`bin/check-theme --contrast --suggest` prints which). Advice: (1) the general-purpose daisyUI-derived themes (pastel 7, corporate 4, retro 4, valentine 4, bumblebee 3, and the rest): apply the swap, because their fills are not a published standard and a dark-on-light or light-on-dark text colour is the smallest visual change; valentine's `base-content` on `base-300` is the exception, because `base-content` is also the body text colour, so check it against `base-100` and `base-200` before changing it. (2) The three public-sector themes (Adobe Spectrum `accent` 4.31 and `success` 3.38, Mozilla Protocol `secondary` 4.15 and `accent` 3.11, USWDS `success` 3.14): decide against each upstream's own published text-on-fill pairing before swapping, because these are meant to match upstream; if upstream pairs the same colours, record the acceptance with the upstream's reason in `themes/references.tsv` rather than diverging. (3) Anything still below AA afterwards is a documented acceptance. AAA (7:1) is out of scope here: 282 pairs miss it.)_
      _(2026-11-01, applied step 1: 40 `-content` tokens in 20 general-purpose themes now `#000000` or `#ffffff` (whichever gives the higher ratio), fills unchanged, through `themes/tokens/*.json` and `bin/generate-theme-tokens`. One pair remains below AA: valentine's `base-content` on `base-300` (4.17:1). The Adobe Spectrum `accent` and `success` and Mozilla Protocol `secondary` and `accent` text colours were then swapped on the maintainer's instruction ("swap"): black, or Protocol ink `#15141a` where it reaches AA. Upstream's own pairing was not found for these, so they are Lily's accessibility fix, recorded as such in `themes/references.tsv`. USWDS `success` was fixed the same day on upstream evidence: USWDS's colour-grade rule (a grade difference of 40 is AA Large Text only, 50 or more is AA) puts white on green-cool-40v below AA, so its `success-content` is now USWDS ink `#1b1b1b` (5.49:1). Not run: the apps' visual-regression suites, which cover the default theme only.)_
      _(2026-11-02, closed: valentine's `base-content` lightness 0.52 to 0.48 gives 4.74:1 on `base-300` (6.19 on `base-100`, 5.60 on `base-200`; values approximate, the colour is outside sRGB and clipped). `bin/check-theme --contrast` now reports no FAIL. AAA is out of scope. Not run: the apps' visual-regression suites, which cover the default theme only.)_
      Verify: `bin/check-theme --contrast` lists no pair below AA without a documented acceptance.
- [x] **P10-T11 Component contract metadata that disagrees with the code** — closed 2026-10-11 for the four named here.
      `radio-group` / `checkbox-group`: `<fieldset>` in the contract and all eight libraries. `segment-group-item`: a
      `<button role="radio">` in the contract, Angular and Blazor. `tag`: decided to be a plain `<span>` with the label as
      screen-reader text, and a `role="status"` live region only with `live`. CHANGELOG 2026-10-11. The script-based audit
      of every contract's "HTML tag" against each library is P10-T12.
- [x] **P10-T12 Audit every contract's HTML tag against all eight libraries.** P10-T11 found four contracts wrong and
      libraries disagreeing with each other (Nunjucks rendered `tag` as `<strong>`; Angular `segment-group-item` had no
      role). A script, as `bin/check-class-names` does for class hooks, comparing `components/*/AGENTS.md` "HTML tag"
      with each library's rendered root. Known so far: `screen-reader-span` renders a `<div>` with `aria-label` (an
      `aria-label` a plain element may not carry); Angular's headless components are thin wrappers that often omit the
      ARIA their contract requires (e.g. `ToggleButton` has no `aria-pressed`). Also known (2026-10-30): the Nunjucks
      `contextMenu` root is a `<ul>` where the contract says `<div>` (P18-T11).
      Verify: a `bin/check-html-tags` (or a `bin/check-class-names` mode) runs in `bin/test` and lists no unexplained gap.
      _(2026-10-31, first batch: `bin/check-html-tags` finds each library's root statically, as `bin/check-class-names`
      finds the base class (the element whose class list the slug leads; an Angular attribute selector's host element;
      Web Components skipped, their root being the custom element by design), compares it with the first tag of the
      contract's "HTML tag" line, and runs in `bin/test`; a gap must be listed in `bin/check-html-tags.allow.json` and a
      listed one that now matches fails, so the list only shrinks (both shown). It first found 312 gaps in 158
      components. 17 contracts were wrong where every library agreed, and are corrected: `do-list` and `dont-list` are
      `<ul>` (as `AGENTS/components.md` already said), the two rating pickers `<fieldset>` (a documented exception to
      the `-picker` → `<div>` rule), eleven `-view` components `<span>`, `signature-pad` a `<div>` (the consumer's
      canvas goes inside), `time-picker-input` an `<input>`. Blazor's eleven views and two lists now follow. 298 gaps
      remain, each listed as unreviewed with what the library renders against the contract: mostly Angular wrappers
      that use a `<div>` (about 45), Svelte link components that render a `<div>` where the contract says `<a>`
      (`accordion-link`, `breadcrumb-link`, `pagination-link`, `tree-link`, DOI link), HTML and Alpine table parts as
      `<div>`s, Nunjucks roots that differ, and contracts that six libraries disagree with (`accordion-list`,
      `document-list`, `section-list`, `summary-list`, `mutually-exclusive`, `hamburger-menu`, `footnote`, `timer`).
      Next batches: decide per component whether the code or the contract is right, fix, and remove the entries.
      Second batch (2026-10-31): the 18 Svelte roots that were placeholder `<div aria-label>`s where the contract and
      the other libraries agree. The five links are `<a>` with `href` (`accordion-link`, `breadcrumb-link`,
      `pagination-link`, `tree-link`; `digital-object-identifier-link` takes `doi`, links through `https://doi.org/`
      with `rel="noopener noreferrer"` and shows the DOI by default, as its contract says); eleven are tag swaps
      (`chat-message`, `event`, `organization`, `person`, `place` → `<article>`, `chat-nav` → `<nav>`, `citation` →
      `<cite>`, `code` → `<code>`, `code-block` → `<pre>`, `hero` → `<section>`, `screen-reader-span` → `<span>`);
      `slider-button` and `timer-button` are ported from React (a `<button role="slider">` with the arrow keys, Home,
      End, Enter and Space; a countdown button that activates once). 25 mutations, all caught after one test fix
      (the timer test now checks the click fires at once, before the countdown would). 280 entries remain. Found on
      the way: React, Vue, Angular, HTML, Blazor and Alpine's DOI links take a plain `href` instead of the contract's
      `doi` (only Nunjucks, Web Components and now Svelte build the doi.org link); and `bin/check-coverage` missed
      keys written "Arrow Right", now read too, which adds 31 keys entries (368): native for `multi-select`,
      `radio-input` and `theme-select-option`; real gaps for `slider-button` in Alpine, Angular, Blazor and HTML, and
      for `chat-nav` everywhere (its contract promises Arrow Down / Arrow Up that no library implements: implement,
      or narrow the contract to Tab, which suits a nav of links). Decided the same day: narrowed; its 8 entries are gone,
      361 remain, 4 of them real gaps (`slider-button` in Alpine, Angular, Blazor and HTML). Those four are ported the
      same day from Svelte/React: a `<button role="slider">` whose ArrowRight/ArrowLeft move by a step, Home returns
      to 0, End/Enter/Space complete, and reaching 100 fires `confirm` (HTML), `lily:confirm` (Alpine), the `confirm`
      output (Angular) or `OnConfirm` (Blazor) and resets; disabled ignores the keys. 37 mutations, all caught. 357
      entries remain and none is an implementation gap. Third batch (2026-10-31): the Angular wrappers. 56 were one
      generic `<div aria-label><ng-content/></div>` stub; 39 now render their contract's element (`<span>`, `<article>`,
      `<section>`, `<aside>`, `<figure>`, `<header>`, `<cite>`, `<code>`, `<pre>`, `<blockquote>`; `form`,
      `data-filter-form` and `newsletter-signup` are `<form>`s that prevent the native submission and emit `submitted`),
      and eight take the inputs their element needs: `avatar-image` (`<img>`, `src`, `alt`), `separator` (`<hr>`),
      `slider` (a range `<input>`, `[(value)]`, `min`, `max`, `step`, `disabled`, restored on form reset), `details`
      (`summary`, `[(open)]`), `label` (`for`) and the three go-to links (`<a href>`). Also fixed: `collection-list`,
      `icon-list` and `validation-list` are `<ul>`; `description-list` is a `<dl>` and its item a
      `div[lily-description-list-item]` (it was an `<li>`, which a `<dl>` may not hold); `date-time-view` a
      `<time datetime>` with `format`; `download-button` an `<a href download>` with `fileSize` and `fileFormat`;
      `text-area-input` a `<textarea>` with `rows`; `navigation-menu` a `<nav>`. 43 mutations, all caught; the
      existing form-reset test caught the slider missing its reset. The Angular example's booking page passes
      `summary` to its details. Seven Angular components are the wrong component altogether and are now listed as
      reviewed implementation gaps to port from Svelte: `date-time-now-input`, `mentions-input`, `popconfirm-dialog`,
      `split-view`, `transfer-list`, `tree-select` (and `editable`, which every library lists). 224 entries remain;
      Angular's other 20 are contracts several libraries disagree with. Fourth batch (2026-10-31): the six Angular
      implementation gaps are ported from Svelte. `popconfirm-dialog` is a non-modal `role="alertdialog"` `<div>`
      named by its `<h2>` title and described by its description, with cancel and confirm buttons (`cancelled`,
      `confirmed`); `split-view` two `<section>` panels (`[primary]`, `[secondary]`) around a focusable
      window-splitter separator, replaceable with `[divider]`; `date-time-now-input` a group of a date input, a time
      input (`[(dateValue)]`, `[(timeValue)]`, both restored on form reset) and a Now button; `mentions-input` a
      list-autocomplete combobox input controlling a suggestions panel; `transfer-list` a group of source, actions
      and target (the actions wrapper is always rendered, since Angular cannot see whether projected content is
      empty); `tree-select` a `role="combobox"` `<div>` with a trigger (`triggerClick`) and a tree panel. 82
      generated mutants (each attribute, binding, interpolation and statement removed in turn); nine survived at
      first and became tests (the confirm button's type, unmarked content not projected, the type attribute, the
      mentions form reset). 218 entries remain. Found: every library's `date-time-now-input` defaults `dateLabel`,
      `timeLabel` and `nowLabel` to English ("Date", "Time", "Now"), against AGENTS/internationalization.md. Fixed the
      same day: the three are required with no default in all nine catalogs, and come from a new
      `date-time-now-input` section in the 64 label packs (`dateTimeNowInputLabels(pack)` in every TypeScript
      `*-locale-translations` package, `LocaleTranslations.DateTimeNowInputLabels(locale)` in Blazor); a missing name
      leaves its control unnamed. Nunjucks also gains the `dateLabel` / `timeLabel` params it lacked (its names were
      hardcoded) and the contract's `role="group"` and `label`; Blazor's placeholder container is now the real
      component (`@bind-DateValue`, `@bind-TimeValue`). 17 mutations (an English default put back in each catalog,
      each loader broken, a pack key renamed or emptied), all caught.)_
      _(Closed 2026-11-19: the allow-list has shrunk from 312 to three reviewed listbox choices. The audit checks 661
      components in each of Svelte, React, Solid, Vue, Angular, HTML, Blazor, Nunjucks and Alpine: 5,949 roots total.
      Every statically resolved root matches its contract except Angular, Blazor and Nunjucks listbox, whose deliberate
      `<ul>`/polymorphic differences are recorded with reasons; one polymorphic root each in Svelte, React, Solid and
      Vue is reported as dynamic. `bin/check-html-tags` is green in `bin/test`, and stale allow-list entries fail.)_
- [x] **P10-T13 One copy of the Svelte headless components** — closed 2026-10-11. `src/lib/components/` removed from
      `lily-design-system-svelte-headless` (every differing file was identical or older there); the example apps' copies are
      generated by `bin/sync-example-components`, checked by `bin/test`. The example apps still carry copies rather than
      importing the library package: making each import its library (a path alias plus framework de-duplication in Vite,
      Next.js and Angular) would remove the copies outright, and is the next step if wanted. CHANGELOG 2026-10-11.
- [x] **P10-T14 Decide whether the themes reset a group fieldset's border.** `radio-group` and `checkbox-group` are now
      `<fieldset>`s in every library; the 45 themes lay them out but leave the browser's default fieldset border, padding
      and minimum width. A visual decision: reset them, or keep the border as a grouping cue.
      _(2026-11-19: reset. All 63 themes remove the user-agent border, margin and padding and set
      `min-inline-size: 0` on `.radio-group` and `.checkbox-group`. The separate `.fieldset` component remains the
      deliberate visible grouping treatment; resetting nested choice groups avoids double, browser-dependent boxes and
      intrinsic-width overflow without changing their fieldset semantics or accessible names. The shared section is
      byte-pinned by `bin/check-theme`.)_
      Verify: the decision is recorded here, and if "reset", `bin/check-theme` pins the rule in all 57 themes.
- [x] **P10-T15 `scrollspy` as an option on `contents-nav`.** _(Closed 2026-10-30 from the record: CHANGELOG 2026-10-14 says all eight headless libraries; `spy` is in the `ContentsNav` source and tests of Svelte, React, Vue, Angular, Web Components and Blazor, `contents-nav-spy.test.js` in HTML and `spy.js` in Nunjucks. Alpine has no `spy`. The three open questions in `spec/components/scrollspy.md` are answered for the first (a `spy` option) and still open for the other two.)_ Decided 2026-10-14: add it to `contents-nav` (`spy`) rather than a new component. Svelte done; the other seven libraries follow. Research is in [spec/components/scrollspy.md](spec/components/scrollspy.md): the behaviour, the Bootstrap failure modes to avoid, a recommended `scrollspy-nav`, and three open questions for the maintainer.

## Phase 11 — Grid-like helpers, label packs and parity (2026-10-17/18)

Work from a developer's two rounds of feedback on the Svelte grid-like helpers, and what followed from it. Detail per change
is in `CHANGELOG.md` (2026-10-18) and each package's own CHANGELOG.

- [x] **P11-T1 Docs follow the code.** The Svelte helpers' non-goals listed shipped features; six props were undocumented.
      Fixed, and `bin/check-helper-docs` (in `bin/test`) now fails on an undocumented prop or a shipped prop listed as a non-goal.
- [x] **P11-T2 Dependency ranges.** The Svelte widgets took `svelte-headless ^0.4.0`, which a 0.x caret never lets reach 0.5.0, so
      several copies installed side by side. Now a peer dependency (`>=0.4.0 <1.0.0`), tested on 0.5.0.
- [x] **P11-T3 Gantt critical path and working-day lag.** `criticalPath()` / `applyCriticalPath()` (`shared/critical-path.ts`,
      Svelte Gantt package) with all four dependency kinds, lags and leads, and `{ lagUnit: "working-days", weekends, unavailable }`;
      `labels.criticalLabel` makes the state visible text in all eight catalogs. **Open:** port the calculation to the other
      catalogs (P11-T9).
- [x] **P11-T4 Data grid and kanban additions (Svelte).** Footer totals over every filtered row, `--data-grid-pinned-offset`,
      remembered column order; kanban `canMove` lane argument, `allowLaneChange`, in-place title editing (all eight catalogs),
      `showSearchLabel`, `fieldLayout="compact"`; calendar `periodTitle` anchor argument and the focusable-event note.
- [x] **P11-T5 Theme collisions.** Not reproducible in the 57 themes (today's cell is an outline everywhere; no theme sets a link
      colour that could override `.button`). `bin/check-theme` now fails a filled current-day cell.
- [x] **P11-T6 Label packs.** 46 locales in `shared/label-packs/` (English plus 45 unreviewed drafts); `labelsFor()`,
      `nunjucksLabelsFor()` and Blazor's `LabelPack` / `ToXLabels()`; `bin/check-label-packs`; per-package tests with every pack.
      Spec: `spec/label-packs/`.
- [x] **P11-T7 Release hygiene.** `bin/verify-published [--wait N]` checks that every helper version is on npm / nuget.org;
      `bin/publish-helpers` prints the reminder.
- [ ] **P11-T8 Native-speaker review of the 63 draft label packs** (45 when written; 64 locales since 2026-10-18), Welsh
      first. Flip a pack's `"reviewed"` to `true` only when a native speaker has read it, screen-reader wording especially.
      _(2026-10-30: only `en-001` is reviewed, per `bin/check-worldwide`.)_
      Verify: `bin/check-worldwide` reports the reviewed count rising, and each flipped pack names its reviewer in its
      commit.
- [x] **P11-T9 Port the Svelte-only items** to the other catalogs — done 2026-10-18 in all seven: the Gantt critical path
      (`criticalPath()` / `applyCriticalPath()`, Blazor `CriticalPath.Compute()` / `Apply()`), the calendar `periodTitle` anchor argument
      (Blazor: `PeriodTitleWithAnchor`, so 3-argument code still compiles), the kanban lane rules (`canMove` lane argument,
      `allowLaneChange`; Nunjucks passes a lane id, Blazor adds `CanMoveToLane`), `showSearchLabel` and `fieldLayout`, and the data grid
      footer totals (`allRows` / `aggregate`; Blazor `AllRows` / `Total`), `--data-grid-pinned-offset` and remembered column order.
- [x] **P11-T10 (done 2026-10-18, published and verified: `@lilydesignsystem/locale-translations` and `LilyDesignSystem.Blazor.LocaleTranslations`, flat exports, no drafts path, plus `endonym` / `exonyms` / `direction` from locales.tsv) Publish the label packs as a package** (one export per locale; English stable, drafts under a separate path), with the
      loaders; decide the name and whether Blazor ships the JSON as an embedded resource.
- [x] **P11-T11 Release** (done 2026-10-18: data-grid 0.11.0, kanban-board and gantt-chart 0.8.0, calendar 0.7.0 in all eight catalogs; `bin/verify-published` reports all 129 versions on their registries; the README now ships in the tarballs). Original note: patch release for the unreleased items (versions bumped per package, changelogs already written), then
      `bin/publish-helpers` and `bin/verify-published --wait 900`. Needs the maintainer's go-ahead. npm publishes from the maintainer's
      machine until an `NPM_TOKEN` secret exists.
- [x] **P11-T12 (done 2026-10-18: `>=26` in all 129 manifests and in `spec/node-current-version`; takes effect on npm/nuget.org at each package's next release) Decide the `engines.node` range for published packages.** The pin `=26` follows `spec/node-current-version`; a
      consumer on another Node fails `pnpm install` under engine-strict. A range such as `>=26` is safer for published packages.
- [x] **P11-T13 Packaging** (done 2026-10-18: `bin/publish-headless` and `bin/publish-helpers` publish a real `README.md` copy, then restore the symlink). `README.md` is a symlink to `index.md` and npm leaves symlinks out of the tarball, so the `files`
      entry `README.md` in the helper packages' manifests ships nothing; ship a real copy at pack time or drop the entry (checked with `npm pack --dry-run` for svelte-calendar).
- [x] **P11-T14 Fix the headless `Editable`'s accessible name (WCAG 2.5.3, label in name)** — done 2026-10-18. `@axe-core/playwright` 4.14 reported
      `label-content-name-mismatch` on the display-mode `role="button"` whose visible value was not in its `aria-label`. The display-mode name is now
      `"value, label"` (the label alone when the value is empty) in Svelte, React, Vue and Web Components; Blazor's `Editable` gained an optional `Value`
      parameter that does the same (pass the text you render). The edit-mode input keeps the label. Angular, HTML and Nunjucks render a non-button
      wrapper or a `textbox`, which the rule does not flag, so they are unchanged. Tests, the example copies (`bin/sync-example-components`) and
      `components/editable/` are updated, and the `@axe-core/playwright` `~4.13.0` pin and its `dependabot.yml` ignore are gone.

## Phase 12 — Code quality and capability gaps (2026-10-21)

From the capabilities and code-quality audit in [plan.md](plan.md) § "Research findings (2026-10-21)". Every number in
a task was measured on 2026-10-21; re-measure before closing it.

- [x] **P12-T1 Typecheck in CI.** _(Partly done 2026-10-21: `check` scripts and a CI step for svelte, react, vue, angular and web-components headless — `svelte-headless` runs `svelte-check` on `tsconfig.check.json` (source only, 0 errors, 13 a11y warnings); Web Components was not in the `headless` CI matrix at all and now is. *(2026-10-27: every React, Angular, HTML, Web Components and Alpine helper package with a tsconfig now has `check: tsc --noEmit`, 0 errors, run in the `helper-packages` CI job; a deliberate type error fails it.)* *(Also 2026-10-27: the HTML, Nunjucks and Alpine headless libraries have `tsconfig.json` + `check` and are clean; the HTML one has its own CI step.)* Still open: the Nunjucks helper packages (no tsconfig) and `vue-locale-translations` (*2026-10-27: 19 Vue helpers now have `check: vue-tsc --noEmit -p tsconfig.lib.json`, clean; it covers `index.ts` and what it imports, not the tests*); the `svelte-headless` stories (still excluded from `tsconfig.check.json`: Storybook is not a dependency of the package; with a stub for `@storybook/addon-svelte-csf` they check clean as of 2026-10-27, after fixing five stale sibling imports, two apostrophe parse errors from the generator, `Visible` and `ChatComposer`) *(2026-10-27: the 80 test files are now typechecked, 0 errors, 3,196 tests pass)*; the 13 `svelte-check` warnings (2026-10-27: each now carries a reasoned `svelte-ignore` and `check` runs `--fail-on-warnings`; `MentionsInput`'s `aria-controls` gap is fixed 2026-10-27 in Svelte, React, Vue, Web Components, HTML and Nunjucks (Angular and Blazor `MentionsInput` are stubs with no suggestions panel); `TreeSelect`'s invalid `aria-multiselectable` on its combobox is fixed 2026-10-28 in all eight libraries: the root now carries `data-multiple="true"`, and Alpine's tree carries `aria-multiselectable`; no known `svelte-check` gaps remain), e.g. `aria-multiselectable` on `TreeSelect`'s combobox, a redundant role in `StickyPromoBanner`, a tabindex on `Splitter`'s non-interactive element.)_ Add a `check` script (`svelte-check`, `tsc --noEmit`, `vue-tsc --noEmit`, the Angular
      compiler's `ngc -p` or `tsc`) to every TypeScript headless library and helper package that lacks one, and a CI job that runs them all.
      Verify: the job is in `.github/workflows/ci.yml` and fails when a deliberate type error is introduced.
      _(2026-11-19: the remaining 22 Nunjucks helper packages now have strict `tsc --noEmit` checks covering their
      TypeScript tests and JavaScript API inference. The checks found and fixed stale controller return contracts and
      test types; all 22 build, typecheck and pass 2,182 tests. An audit finds no headless or helper package without a
      `check` script, and `bin/ci` now uses `pnpm run check` rather than `--if-present`, so a missing script or type error
      fails the headless/helper jobs.)_
- [x] **P12-T2 (done 2026-10-21: React 405 → 0 — story files use `StoryObj<typeof Component>` so `args` are optional, 16 test props fixed; Vue, Angular and Web Components were already clean; 3,310 React tests pass) Fix the React headless type errors.** `tsc --noEmit -p lily-design-system-react-headless` reports 405
      errors: 389 in `*.stories.tsx` (stories with no `args` for required props — fix in
      `bin/generate-storybook-stories.mjs`, not by hand) and 16 in tests (e.g. `BannerBox.test.tsx` omits required
      `children`, `CheckListItem.test.tsx` passes `unknown` as `ReactNode`). Then run the same check on Vue, Angular and
      Web Components and fix what it finds.
      Verify: `tsc --noEmit` exits 0 in each; P12-T1's job is green.
- [x] **P12-T3 Lint and format.** _(2026-10-28: ESLint flat config, Prettier config and a `lint` CI job landed at the repo root, scoped to the Svelte, React and Vue headless libraries: 0 errors, ~90 warnings reported. Decided: errors fail, warnings do not. Still open: widen the scope (Angular, Web Components, HTML, helper packages, examples), `angular-eslint`, `jsx-a11y`, `dotnet format` for Blazor, and widening the Prettier scope beyond those three libraries; Prettier is enforced by `pnpm format:check` in the same job, after a reformat of the three libraries listed in `.git-blame-ignore-revs`; use `git config blame.ignoreRevsFile .git-blame-ignore-revs`.)_ Choose one ESLint flat config (with `eslint-plugin-svelte`, `-vue`, `-react-hooks`,
      _(2026-10-29: `pnpm lint` now covers every `lily-design-system-*` subproject and `shared/` (about 15,700 files, 0 errors, about 8,100 warnings, build output ignored). Still open: `angular-eslint`, `jsx-a11y`, `dotnet format`, and the warning backlog (unused variables in generated tests; downgraded `svelte/prefer-svelte-reactivity`, `react-hooks/*`, `vue/no-dupe-keys`))_
      _(Done 2026-11-19: `angular-eslint` now checks Angular source and templates and `eslint-plugin-jsx-a11y` checks React and Solid JSX. Structural accessibility errors fail; runtime-dependent headless heuristics remain visible as warnings. The full configured ESLint scope has 0 errors and 10,355 warnings. Prettier covers every JS/TS/component package plus Markdown. `bin/dotnet-format` formats or verifies all three Blazor solutions and every helper project in a four-process pool; the lint CI job installs .NET 11 and runs it. All format checks, Blazor headless tests and every Blazor helper suite pass. `eslint-plugin-jsx-a11y` 6.10.2 runs successfully on ESLint 10, though its published peer range has not yet been widened beyond ESLint 9. A future formatting-only commit should add its hash to `.git-blame-ignore-revs`; this working tree intentionally contains multiple backlog items and was not committed by the agent.)_
      `angular-eslint`, `eslint-plugin-jsx-a11y` where it applies) and one Prettier config at the root, applied to every JS/TS
      subproject; `dotnet format --verify-no-changes` for Blazor. Land the formatting as its own commit; then add a CI job.
      Decide first whether lint warnings fail CI (recommend: errors only, warnings reported).
      Verify: CI job green; `git blame --ignore-rev` file lists the formatting commit.
- [x] **P12-T4 Keyboard behaviour is missing, not just untested, in Angular and HTML (re-scoped 2026-10-21).** _(Angular, 2026-10-21/22: **all 23 done.** Roles, ARIA state and keys ported from Svelte for `Dialog`, `Menu`, `MenuBar`, `ContextMenu`, `DropdownMenu`, `ToggleButton`, `SwitchButton`, `TabBar`, `ToolBar`, `TaskBar`, `TreeList`, `Drawer`, `Sheet`, `SlideOutDrawer`, `ColorPicker` (was a `radiogroup`; the contract says `slider`), `Dial`, `HorizontalScroller`, `TileMap`, `Editable`, `EditableForm`, `PinInputDiv`, `Tour`, `TourList`, plus roles on the child `TabBarButton`, `MenuItem`, `MenuBarButton` and `TreeListItem`. Mutation-checked; overlays and `ContextMenu` render only while open, as in Svelte. Carried over from Svelte unchanged and worth a follow-up: `TileMap` hard-codes the English `aria-roledescription="tile map"` (against the i18n rule), and `Editable` does not move focus into the field it swaps in. **HTML is still open** — its component files contain no key handling.)_ Measured:
      _(2026-10-29: HTML: all 23 done. Roles, ARIA state and keys ported into the `.html` snippets for the same components, with a real-key wdio "keyboard" describe in each `*.test.js` (88 of 91 mutants killed, survivors fixed). `ColorPicker` is now a `slider`; `ToggleButton` is `role="switch"`; `TileMap` no longer hardcodes `aria-roledescription`. Not ported: type-ahead, a `<dialog>` focus-return helper)_ _(2026-10-30: closed. The two leftovers are not owed: none of the 23 contracts (`AGENTS.md` Keyboard sections) or Svelte sources has type-ahead, and no focus-return helper is needed, because closing a `showModal()` dialog returns focus to its opener; `dialog.html` now checks that in Chrome, as the alert, file and timeout dialogs do since P14-T4.)_
      of 162 components whose `AGENTS.md` has a `## Keyboard` section naming keys, 48 have key tests in at least two of Svelte,
      React and Vue. For those, Svelte's source handles keys in 23 (`color-picker`, `context-menu`, `dial`, `dialog`, `drawer`,
      `dropdown-menu`, `editable`, `editable-form`, `horizontal-scroller`, `menu`, `menu-bar`, `pin-input-div`, `sheet`,
      `slide-out-drawer`, `switch-button`, `tab-bar`, `task-bar`, `tile-map`, `toggle-button`, `tool-bar`, `tour`, `tour-list`,
      `tree-list`); **Angular's source handles keys in none of the 44 it was checked against** (its `Dialog`, `Menu` and
      `TabBar` are bare wrappers: no Escape, no arrow keys), and the HTML library's component files contain none either.
      Alpine centralises keys in `lily-alpine.js` (35 `keydown` sites) and is a different case. So the tests the earlier audit
      asked for cannot be written until the behaviour exists. Decide per library: **implement** the 23 behaviours (Angular first,
      porting from Svelte; for HTML, in the custom elements or a shared script), or **document** that the library is structural
      only and correct the claims below. Then add the key tests.
      Verify: for each of the 23, the Angular (and HTML) source handles the keys its `AGENTS.md` names, with a test sending them.
- [x] **P12-T4a Correct the keyboard claims.** _(2026-10-28: the HTML, Blazor, Vue, Svelte and React `index.md` claims softened with measured counts; Angular and Web Components were not claiming it; counts are a point-in-time grep for key handlers.)_ _(2026-10-30: closed. The HTML `index.md` already names the 23 components that handle keys; the Angular `index.md`, which made no claim, now has a Keyboard section naming the same 23.)_ `lily-design-system-html-headless/index.md` says "Full keyboard navigation
      support" and "Keyboard navigation: Full keyboard support for all interactive components"; the Angular library has no
      equivalent caveat. Until P12-T4 lands, say which components handle keys in each library, or soften the claim.
      Verify: no library's `index.md` claims keyboard support its source lacks.
- [x] **P12-T5 Add that list to `bin/check-coverage`.** Report, per catalog, components whose `AGENTS.md` names a
      keyboard contract but whose test sends no key event; fail on regressions once P12-T4 is done.
      Verify: `bin/check-coverage` prints the column; `bin/test` runs it.
  - Status (2026-10-30): `bin/check-coverage` has a keys column: of the 65 components whose `AGENTS.md` Keyboard section names an APG key (an arrow, Escape, Home, End, PageUp, PageDown), the ones whose test sends no key event, per catalog: Svelte 42, React 42, Vue 42, Angular 41, HTML 36, Blazor 57; Nunjucks n/a (markup only, no script to test). The gaps (260 as first counted; 233 after P12-T5a and P12-T5c, none an implementation gap) are listed in `bin/check-coverage.keys-allow.json`; an unlisted gap fails and so does a listed one that is closed (shown both ways), so the list only shrinks. `--keys-baseline` prints the list. `bin/test` now runs `bin/check-coverage` (CI already did). Closing the 260 gaps is P12-T5a.
- [x] **P12-T5a Close the key-test gaps in `bin/check-coverage.keys-allow.json`.** Write a test that sends the keys each
      `AGENTS.md` Keyboard section names (and the behaviour they promise), catalog by catalog, removing each entry as it
      closes; where a component has no key handling at all, that is a P12-T4-style implementation gap, not a test gap.
      Verify: `bin/check-coverage` passes with a shorter list.
      _(2026-10-30, first batch: 289 to 270. Key tests for `combobox`, `file-dialog`, `pin-input-div` and the two
      rating pickers in Svelte, React and Vue, `combobox` and `file-dialog` in Angular, and every Alpine radio picker
      (generator: `families/selection.mjs`; user-event added as a dev dependency); each proved by a mutation
      (the key name, or a radio's shared `name`). Angular `Combobox` was a stub (a labelled div) and is now ported from
      Svelte, with form reset. Entries that are not test gaps now say why: stubs (Angular and HTML rating pickers, HTML
      combobox, Blazor rating pickers and `PinInputDiv`) are implementation gaps; `alert-dialog`'s keys are the browser's
      under `showModal()`, checked by the Blazor e2e. Every remaining entry now gives its reason: native (93: range
      inputs, selects, the Popover API, `showModal()`), contract (the keys belong to a parent, child or the consumer),
      browser-side (4 Blazor components whose keys are in JavaScript bUnit cannot run), or implementation gap (the
      contract promises keys the code lacks: `scroll-bar` and `tree-menu` in most catalogs, Blazor's menus, tabs, tour,
      dial, color picker and editables, the Alpine tool bar, tile map, tour list and tree list, and the stubs above.
      Second batch: `tree-menu` was a labelled container with no keys in Svelte, React, Vue, Angular, HTML and Blazor;
      it is now a `role="tree"` with ArrowDown/ArrowUp (wrapping) and Home/End over the consumer's tree items, in all
      six (Blazor through `TreeMenu.razor.js`), each test proved by a mutation; the contract's prose and status were
      corrected. CI now runs the Blazor `tests/js` module tests, which nothing ran before. The `alert-dialog` contract
      and its port comments still said the consumer handles Escape and the focus trap, wrong since P14-T4; corrected.
      265 entries remained. Third batch: `scroll-bar` rendered fixed 0/0/100 values and handled no key in any
      catalog. It now owns a bindable `value` within `min`..`max` (`step`, `pageStep`, `controls` for `aria-controls`),
      is focusable, and moves the value on the arrows, Page Up/Page Down and Home/End, clamped, in Svelte, React
      (controlled or `defaultValue`, `onChange`), Vue (`v-model`), Angular (`model`), HTML (`change` event), Blazor
      (`@bind-Value`, C# keys, no interop), Alpine (`lilyScrollBar`, generator `families/controls.mjs`) and Web
      Components (`lily-change`). Nunjucks gained the missing `label` (`aria-label`), `min` and `max`. Every test was
      proved by mutations: one per key, the clamp, the tab stop and the change report. A Home/End mutant that the
      clamp hid in the HTML range was caught by widening the test range. The contract's "consumer implements the keys"
      prose and its link to a nonexistent APG scrollbar pattern were corrected. 258 entries remained. Building
      `autosuggest` (P12-T5c) removed seven more: 251 entries remained. Fourth batch: the two rating pickers were
      stubs in Angular, HTML and Blazor (a radiogroup of consumer content, no radios); each is now the Svelte
      `<fieldset role="radiogroup">` of five native radios (values 1 to 5) sharing `name`, with `value`, the option text
      (`starLabel` / `labels`, numbers by default) and `disabled`. Angular gained `restoreRadiosOnFormReset` (form reset)
      and `@testing-library/user-event` to send the native arrow keys; HTML's wdio test sends them in Chrome; Blazor's
      keys are the browser's, which bUnit cannot drive, so its two entries are now native reasons. Mutations (a radio
      with another `name`, the change handler, the checked binding, the reset, `disabled`, the role) were caught in all
      three. The Blazor example's rating page moved to the new parameters (its e2e flow now finds the radios by role and
      name), and the Blazor and Angular rating pages pass their axe checks. 247 entries remain. Fifth batch (2026-10-31),
      HTML's last three: `listbox.html`'s script was an empty stub and now moves focus among the `[role="option"]`
      children (arrows wrap, Home/End jump, options read on each key press), as Svelte's default mode does;
      `combobox.html` was a role="combobox" div and is now the contract's input (the role on it) and hidden listbox,
      Escape closing an open list (left alone while closed, so an enclosing dialog still gets it) with a bubbling
      `combobox-close` event; `navigation-menu.html`'s overflow mode was markup only and its script now inlines
      `shared/overflow-navigation.ts` (a new `.html` target of `bin/sync-shared-modules`) and attaches to every
      `data-overflow="true"` nav. Mutations caught in all three (19 of 20; the survivor scopes the listbox query to
      its own root, equivalent on a one-listbox page). 244 entries remain. Sixth batch (2026-10-31), Alpine's last
      four: `lilyToolBar` (APG toolbar: ArrowRight/ArrowLeft wrap over the enabled buttons, Home/End), `lilyTourList`
      (Escape sets `active` false and dispatches `lily:close`; hidden while inactive), `lilyTileMap` (Svelte's tile
      keys: Right/Left step and stop at the ends, Down/Up go to the nearest tile in the next row by position,
      Enter/Space dispatch `tile-activate`, Escape blurs) and `tree-list` on the existing `lilyTree(true)`, each with a
      generator entry (`families/controls.mjs`, `guides.mjs`, `trees.mjs`). 18 mutations caught, none survived; the
      Alpine example's tree-list and tour-list pages take the keys in Chromium and the four pages are axe-clean.
      240 entries remain, all Blazor's real gaps (13) or reasoned entries. Seventh batch (2026-10-31), Blazor's
      roving-focus containers: `ToolBar`, `TabBar`, `Menu`, `MenuBar` and `TreeList` each load a collocated
      `{Name}.razor.js` (the `TreeMenu` pattern: C# cannot move focus among the consumer's `ChildContent`) that ports
      the Svelte keys, tested under jsdom by `tests/js/{slug}.test.mjs` (25 tests; 32 mutations caught), so their
      entries are now "browser-side" reasons; `TourList` gains `Active`/`ActiveChanged` (rendered only while active,
      as in every other catalog) and Escape closes it, sent by bUnit (5 mutations caught). The Blazor example's
      navigation page takes the toolbar and menubar keys in Chromium, skipping the disabled button. 239 entries
      remain; 7 are real gaps, all Blazor: color-picker, dial, editable, editable-form, pin-input-div, tile-map,
      tour. Eighth batch (2026-10-31), the last seven, ported from Svelte: `Dial` and `ColorPicker` (bindable value
      or X/Y, Step, Shift for ten, Home/End, clamped, Disabled), `Editable` (a `span role="button"` and an input with a
      draft; Enter/Space start, Enter confirms, Escape cancels; bindable `Value` and `Editing`), `EditableForm` and
      `Tour` (rendered while `Editing` / `Active`; submit or Escape leave; `OnSubmit`/`OnCancel`), all in C# with bUnit
      key tests; `PinInputDiv` renders its own inputs (`Length`, `DigitLabel`, bindable `Value`) and moves focus with
      Blazor's `FocusAsync`, refusing a non-digit through `@bind:get`/`@bind:set` (a two-render trick bUnit could not
      tell from a broken one was dropped); `TileMap` loads `TileMap.razor.js` (7 jsdom tests). 66 mutations: all
      caught but one equivalent (Editable's draft reset on Escape, which starting to edit repeats); two first survivors
      became tests (the input showing the draft; a nearer row beating a tile directly below, added to Alpine's
      tile-map too). A temporary page in the Blazor example drove PinInputDiv (including the refused character),
      Editable, Dial, TileMap and Tour in Chromium; it was removed. 233 entries remain and none is an implementation
      gap: each is native (the browser's own keys), contract (the keys belong to a parent, child or the consumer) or
      browser-side (a Blazor JavaScript module with its own jsdom test). Done; a later task can move the native
      entries to real-browser tests. Follow-up (2026-10-31): the keys column only recognised key names (`ArrowLeft`),
      so a contract written in words ("arrow keys", "Left/Right arrow", "Up Arrow") escaped it; its pattern now reads
      both, which brings 81 contracts under it (was 65). The 104 new entries are all reasoned, none an implementation
      gap: native (date, time and week inputs, `date-range`, `date-time-now-input`, `multi-select-with-extras`'s select,
      native radios in `radio-group` and `net-promoter-score-picker`, `horizontal-scroller`'s focusable scroll region)
      or contract (`calendar-table-td`, `menu-bar-button`, `tool-bar-button`, `segment-group-item` leave the keys to
      their parent; `command` and `segment-group` to the consumer). 337 entries; dropping one fails the check.)_
- [x] **P12-T5c Build `autosuggest`, or narrow its contract.** Every catalog's `autosuggest` is a stub, a
      `role="combobox"` div of consumer content, while `components/autosuggest/AGENTS.md` lists `value`, `suggestions`,
      `onInput`, `onSelect` and the APG combobox keys, and its own "Native platform" note calls it a container whose input
      and options are consumer-supplied. Decide which (maintainer decision), then build it in Svelte and port, or rewrite
      the contract as a container and remove the keys.
      Verify: the contract and every catalog agree; `bin/check-coverage` drops the seven `:autosuggest` entries.
      _(Done 2026-10-30; the maintainer chose to build it. Every catalog renders the APG combobox with list
      autocomplete: a `div.autosuggest` root, an `input.autosuggest-input` with `role="combobox"` (ARIA 1.2: on the input,
      not the wrapper), `aria-autocomplete="list"`, `aria-expanded`, `aria-controls` and `aria-activedescendant`, and a
      `ul.autosuggest-list` listbox of `li.autosuggest-option` options that stays in the DOM, hidden while closed.
      ArrowDown/ArrowUp open and move the highlight (wrapping), Home/End jump, Enter chooses (writing the suggestion's
      `value` into the input), Escape and blur close, and pressing an option keeps focus in the input. Svelte, React,
      Vue, Angular and Blazor take `suggestions` and report `onInput`/`onSelect` (Vue `input`/`select`, Angular
      `query`/`selected`); HTML, Alpine (`lilyAutosuggest`, `families/selection.mjs`) and Web Components take consumer-rendered
      `role="option"` children, re-read by a MutationObserver. Blazor's keys are C#, with `Autosuggest.razor.js` only
      cancelling their default actions while the list is open, so Enter does not submit a form (`tests/js`). Web Components
      had a working build with `role="combobox"` on the host, an unnamed input, an empty `aria-activedescendant`, and a
      list that typing never opened; it now matches. Nunjucks renders the markup with server-side suggestions. A form
      reset restores the starting text in Svelte (`defaultValue`), React (uncontrolled, `useFormReset`), Vue and Angular:
      Vue's FormReset audit caught the gap, and the tests added for Svelte and React failed first. Every behaviour was
      proved by mutations in every catalog (one per key, the open rule, the choice, both callbacks, blur, the mousedown
      guard, `aria-selected`); the mousedown guard survived at first in the jsdom catalogs, where `click()` never blurs,
      so each gained a test that the press is cancelled. The demo markup, the contract (which put the role on the
      wrapper), the native-platform decision, the docs and the generated examples were updated; the SvelteKit page and
      its axe sweep pass in Chromium. The seven `:autosuggest` allow-list entries are gone.)_
- [x] **P12-T5b Bring the Alpine generator in step with its output.** `generate-components.mjs` writes 576 files, but
      34 of them carry hand-written content the generator lacks (the `convert-*` family, `warning-text`, the
      `heatmap-chart-with-year-of-days` tests, the currency-input and grid notes, the trimmed vitest imports in 544 tests),
      and the generator has changes its output lacks (`tabindex="-1"` on menu items). A full run therefore reverts work:
      on 2026-10-30 it did, and the files were restored from a snapshot. Fold the hand content into `families/`, decide
      the menu-item `tabindex`, then add `--check` and run it in `bin/test`.
      Verify: `node generate-components.mjs --check` reports no difference and `bin/test` runs it.
      _(Done 2026-10-31. The generator now formats every file with the root Prettier before writing, so its output is
      byte-for-byte what is committed, and `--check` compares instead of writing (and `--list` names what it writes).
      Folded in: the `convert-*` tests, `heatmap-chart-with-year-of-days`'s test, `grid`'s fluid-mode note and test,
      `warning-text`'s header lines and tests (`families/shared/static-extras.mjs`, for snippets taken from the HTML
      catalog), `currency-input`'s note and test (`families/inputs.mjs`), and `horizontal-scroller`, `icon-button` and
      `task-bar` as a new `families/containers.mjs` (their HTML scripts only add extras; the contracts' keys are the
      browser's). The vitest imports follow one rule (`vi` always, `beforeEach`/`afterEach` only when used). Where the
      generator was right the snippets moved to it: menu items keep `tabindex="-1"` (APG: menu items are not tab stops),
      the `convert-*` parts lose English demo text ("100 US dollars") for the consumer comment, `heatmap-chart-with-year-of-days`
      gets its own description back (it had `heatmap-chart`'s), stale stories (autosuggest, tree-list-item) are
      refreshed. The HTML catalog's `hidden-input` (`<input>…</input>`, no `type="hidden"`) and `image` (`<img>…</img>`,
      `aria-label` instead of `alt`) were invalid HTML and are fixed at the source, with their tests. Only
      `middle-truncation` and `wheel-picker` stay hand-written, listed in the generator; any other component it does
      not write fails `--check`. Proved: a hand edit to a snippet, a family change never run, and an unlisted
      component each fail `--check` (and `bin/test`). CI runs it in the lint job, which has the root install.
      1,419 Alpine tests pass.)_
- [x] **P12-T6 (done 2026-10-21: all six installs frozen; `alpine-headless`'s lockfile carried a stale `serialize-javascript` override and was regenerated; every other lockfile passed `pnpm install --frozen-lockfile --lockfile-only`) Frozen lockfiles in CI.** Replace the six `pnpm install --no-frozen-lockfile` in `ci.yml` with
      `--frozen-lockfile`; regenerate any lockfile that is out of date.
      Verify: CI green with frozen installs; a manifest edit without a lockfile update fails CI.
- [x] **P12-T7 `bin/test` under 60 seconds.** It took 5 m 42 s on 2026-10-21 (25 s user, 215 s system — filesystem-bound).
      Profile each check (`time` per step), then batch per-file shell loops into one `find`/`node` pass, cache the
      component list, and skip `node_modules` / `dist` everywhere. Do not drop any check.
      Verify: `time bin/test` < 60 s on the maintainer's machine, same checks, exit 0.
      _(Done 2026-10-31: 4 m 47 s to 50-53 s (user + system ~58 s, from ~180 s), same checks, exit 0; under heavy
      unrelated load (Rust builds, load average 30-60) it ran 60-125 s. The causes, profiled with timestamped `bash -x`:
      `bin/list-implementations` used BSD `find -depth 1`, which filters but still walks every `node_modules` (38 s a
      call, five calls; now `-mindepth 1 -maxdepth 1`, 1 s, same output); the lockfile check listed every ignored file
      with `git ls-files --others -i` (10 s; now `find` pruned at `node_modules`, compared with `git ls-files`);
      `bin/check-theme` ran two unanchored `[^{}]*…` regexes that rescan from every position (9.7 s; anchored at a brace,
      0.7 s, identical matches on all 57 themes); and per-file processes: 5,520 `grep`s for "Not yet implemented."
      (one `git grep --untracked`), 1,166 `grep -c` CSS-hook counts (one `awk` pass), 1,166 `rm -f` of files that are
      almost never there (tested first), and a `basename` per component directory. Each rewritten check was shown to
      fail on a seeded defect: an untracked and a git-ignored lockfile, the stub phrase in a tracked AGENTS.md and in
      a new untracked spec, a doubled and a missing CSS hook, and a current-day background and a hidden-on-reduce rule
      in a theme.)_
- [ ] **P12-T8 Decide a dependency policy** (maintainer decision). Options: (a) a root `pnpm-workspace.yaml` with a shared
      catalog of versions (`catalog:` protocol), subprojects still publishable alone; (b) keep separate lockfiles but add a
      `bin/check-dependency-versions` that fails on mixed ranges. Today: `vitest` ^4 in 15 packages vs ^5 in 122,
      `typescript` ^5.9 in 90 vs ^6.0 in 43, ~24 GB of `node_modules`. Then align the ranges.
      Verify: one version per dev dependency across the repo, enforced by a check in `bin/test`.
- [x] **P12-T9 Generate the Web Components helpers from the HTML helpers.** They differ only in tag prefix and package
      name (`data-grid.ts`: 4 of 2,066 lines; kanban/Gantt/data-grid element files: 0). Add `bin/sync-web-components-helpers`
      (`--check` in `bin/test`), document the few real differences (`date-time-picker`: 292 lines — investigate whether
      they are intended) as explicit patches, and update `AGENTS/helpers.md`.
      Completed 2026-11-20: all 20 code-bearing pairs are generated and the CI drift gate covers all 258 managed files.
      Reviewed patches preserve genuine Web Components composition (`lily-icon-button`, the headless Gantt/Kanban table
      families, stable picker-bar children, and the self-built preference-picker lists); 1,588 focused tests pass.
      Verify: `--check` passes; a deliberate edit to a WC copy fails `bin/test`.
- [ ] **P12-T10 Decide on `@lilydesignsystem/core`** (maintainer decision; `spec/headless-improvements` Tier 2.2). The
      pure modules are copied into up to 39 packages each; a fix ships only when every package is re-released. Decide
      between a published zero-dependency core package and keeping `bin/sync-shared-modules`.
      Verify: decision recorded in `spec/headless-improvements/index.md` § Status.
- [ ] **P12-T11 Move non-rendering logic out of the big helper components.** `DataGrid.svelte` 1,843 lines,
      `KanbanBoard.svelte` 1,496, `GanttChart.svelte` 1,304, `CalendarView.svelte` 1,179. Extract sorting, filtering,
      selection, column state and windowing into tested pure modules in `shared/` (as `grid-navigation.ts` was), Svelte
      first, then each port.
      Verify: each Svelte component under ~1,000 lines; new `shared/*.test.ts`; all helper suites green.
- [x] **P12-T12 Themes honour the preference pickers.** None of the 57 themes styles `data-text-size` or `data-motion`;
      _(2026-10-29: every theme carries a pinned "Text size and motion preferences" section (seven `data-text-size` steps in %, `data-motion="reduce"` at 0.01ms), enforced by `bin/check-theme` rules 5 and 13. Open: a Playwright run in an example app showing the change; decide whether the three steps below `normal` (80/90/95%) conflict with the responsive rule that text never shrinks below 1rem)_
      only the docs site's `style.css` maps text size. Add the seven-step size scale and a `data-motion="reduce"` rule
      (suppress transitions and animations) to every theme, ideally in one shared partial generated by
      `bin/generate-theme-tokens`; extend `bin/check-theme` to require both.
      Verify: `bin/check-theme` passes; selecting a size or motion in an example app visibly changes the page.
- [x] **P12-T13 Forced colours and contrast preference in the themes.** 2 of 57 themes have a `forced-colors` block and
      _(2026-10-29: every theme carries a pinned "Forced colours and contrast preference" section (`forced-colors: active`, `prefers-contrast: more`), enforced by `bin/check-theme`. The Playwright run: 2026-11-01, `e2e/forced-colors.spec.ts` in the HTML examples app, four tests under `forcedColors: 'active'` in Chromium: the emulation is on, a keyboard-focused input has a 3px solid `Highlight` outline, a button has a solid border, and the selected theme option is drawn in the `SelectedItem` system colour. With forced colours off, three of the four fail, so they bite. Not run: Firefox and WebKit, the other apps, or real Windows High Contrast.)_
      none `prefers-contrast`. Add a shared `@media (forced-colors: active)` block (focus rings, borders on controls that
      rely on background colour, selected states via `Highlight`/`SelectedItem`) to every theme; test in Windows High
      Contrast or Chromium's forced-colors emulation.
      Verify: `bin/check-theme` requires the block; a Playwright run with `forcedColors: 'active'` shows focus and selection.
- [x] **P12-T14 Restamp the counts.** `spec/index.md` topic table and §2 say 491 components (571); §3 says 150
      _(2026-10-29: `spec/index.md` restamped to 582 components and 547 Web Components; §3 already stated 184 subprojects / 167 helpers. A `bin/check-counts` was not written)_ _(2026-10-30: 583 and 548 after `warning-text`; 184 = 9 headless + 8 example apps + 167 helpers, plus `lily-design-system-themes`, `lily-design-system-locale-translations` and 27 skills = 213 `lily-design-system-*` directories.)_
      implementation subprojects / 133 helper packages; `plan.md` "Current state" says 172 subprojects and omits Alpine.
      Actual 2026-10-21: 187 = 9 headless + 8 example apps + 133 helpers + 27 skills + 9 locale-translations + themes.
      Consider a `bin/check-counts` that compares stated present-tense counts to the tree.
      Verify: `grep -n '491' spec/index.md` shows only dated history; counts match `ls -d lily-design-system-*`.
- [x] **P12-T15 Tidy the root scripts.** _(2026-11-02: done. `generate-component-demos.js` moved to `bin/` (path to `components.tsv` fixed, still runs); the other four deleted, only docs named them and they stay in git history.)_ Move `generate-component-demos.js` (used by `bin/generate-registries`) into
      `bin/`; delete or archive `generate-component-docs.js`, `upgrade-component-docs.js`, `upgrade-html-component-demos.js`
      and `upgrade-subproject-docs.js` after confirming nothing references them.
      Verify: `bin/test` passes; `grep -rn` finds no reference to a removed script.
- [x] **P12-T16 Turn the lessons topics into tasks.** _(2026-11-02: done. 29 items triaged into P22-T1 to P22-T29; each topic has a Triage section.)_ `spec/bootstrap-lessons` (10 items), `spec/daisyui-lessons` (11),
      `spec/shardsui-lessons` (4) and `spec/coss-ui-lessons` items 1, 4, 5, 6 have no task IDs. Triage each into a task
      here, a "not adopted" note, or a maintainer decision, so they can be scheduled and closed.
      Verify: every item in those four topics links to a task ID or a recorded decision.
- [x] **P12-T17 (done 2026-10-21: `markdown_copies` rewrites sibling directory links to `slug.md` links; `bin/check-links` exits 0) Fix the 26 broken links in the generated `/components/{slug}.md` copies.** Since `c25bfe528`,
      `bin/check-links` fails on `lilydesignsystem.github.io/static/components/*.md` (e.g. `theme-select.md` → `../select/`):
      the copies keep `index.md`'s relative links, which do not resolve from `static/components/`. Rewrite them to site
      URLs in `bin/generate-api-docs`. `bin/test` does not run `bin/check-links` (CI does, separately), which is why the
      commit passed locally; either add it to `bin/test` or correct the plan's claim that it is there.
      Verify: `bin/check-links` exits 0.

## Phase 13 — chanhdai.com and sv-chanhdai lessons (2026-10-22)

From [spec/chanhdai-lessons](spec/lessons/chanhdai/index.md) (items 1-12; reviewed 2026-10-22). Neither repo is a headless
catalog, so most tasks are packaging and contract work. All are unscheduled; P12-T16 should still triage the older
lessons topics. Numbers in the spec were measured 2026-10-22 from shallow clones; re-check before closing a task.

- [x] **P13-T1 (done 2026-10-23: table in `AGENTS/lily.md`, `bin/check-generated-files` in `bin/test`; 3 generators still have no `--check`: `generate-component-categories`, `generate-examples`, `generate-site-pages`, and `generate-sitemap --check` is not yet in `bin/test`) Generated-files table.** One table in `AGENTS/lily.md`: generated file or glob → generator → check command,
      with "edit the source, never the output" (chanhdai.com's `AGENTS.md` does this for its registry). Cover the example-app
      registries, `component-examples` data, `/r/{slug}.json`, `components-categories.tsv`, the sitemap, mirrored example
      components and `shared/` copies. Spec item 1.
      Verify: a script fails when a generator in the table has no `--check`; `bin/test` runs it.
- [x] **P13-T2 (done 2026-11-19: `bin/generate-page-markdown` writes and drift-checks 2,600 English and locale-specific twins from every extracted HTML source, localizing their internal links exactly as the rendered page does. Getting started, How the pieces fit, Label packs, and the Solid and shadcn tutorials joined the extracted topic sources; Theme contrast publishes its canonical generated Markdown. A route audit fails any HTML page without a twin or one of five non-stale, reasoned interactive exceptions. The site `llms.txt` / `llms.json` advertise the convention.) `.md` twin for every site page.** Today only `/components/{slug}.md` exists. Add twins for the eight main
      pages, the translated pages and the topic index pages, and link them from `llms.txt` / `llms.json`. Spec item 2.
      Verify: a drift check fails when a route with an HTML page has no `.md` twin or allow-listed reason.
- [x] **P13-T3 (done 2026-11-20: `/components/{slug}.md` is the sole convention; every generated component manifest and manifest-index row exposes its absolute `markdown` URL, and `bin/generate-api-docs --check` enforces each copy) One per-component Markdown URL convention.** Choose `/components/{slug}.md` (today) or
      `/components/{slug}/llms.txt` (sv-chanhdai); record it in `spec/llms-json-and-llms-txt`; point `llms.json` at it.
      Needs a maintainer decision first. Spec item 3.
      Verify: `bin/generate-api-docs` drift check covers the URL.
- [x] **P13-T4 (done 2026-10-23: all three scaffolders; `bin/test` asserts the tree is unchanged) `--dry-run` on the scaffolders.** `bin/new-component`, `bin/create-component-directory`,
      `bin/create-implementation-directory` list each path and created/overwritten without writing. Spec item 4.
      Verify: a test that a dry run leaves `git status` clean.
- [x] **P13-T5 (done 2026-10-23: `bin/test-generators`, a three-component fixture under `test/generators/` and goldens for all four generators (`generate-site-pages` starts from `generate-examples`' golden), in `bin/test`; each generator takes a `LILY_ROOT` override; CI not yet wired beyond `bin/test`) Golden tests for the generators.** A three-component fixture catalogue with golden outputs for
      `bin/generate-registries`, `generate-examples`, `generate-site-pages`, `generate-api-docs`; goldens regenerate only by
      an explicit flag and the diff is reviewed. Spec item 5.
      Verify: the golden tests run in `bin/test` and CI; a deliberate generator change fails them.
- [x] **P13-T6 (done 2026-10-24: `e2e/reduced-motion.spec.ts` in the SvelteKit examples runs five demos with `reducedMotion: "reduce"` and asserts content and accessible names, 5 passing; it does not assert the themes stop animating, which is P12-T12. Docs done 2026-10-23: a "Reduced motion" section in `skeleton`, `loading`, `slide-out-drawer`, `scroller`, `scroller-video`, `slider` and `carousel`; "Reduced motion" sections.** For `carousel`, `slider`, `skeleton`, `slide-out-drawer`, `loading`,
      `scroller*`: what to suppress and what must survive (content, focus, order); reduced motion changes how content appears,
      never whether. Spec item 6. Related: P12-T12 (themes honour `data-motion`).
      Verify: Playwright runs three affected demos with `reducedMotion: "reduce"` and asserts content is present.
- [~] **P13-T7 (first cut 2026-10-23: class hooks, custom events and, for Web Components, observed attributes; wired into `bin/test`; Alpine props are not compared yet, and the 141 baseline differences in `bin/check-port-parity.allow.json` carry placeholder reasons to review; 2026-10-30: 137 entries, all Alpine class hooks, all with the one reason "Alpine helpers are a subset of the Svelte reference; not yet ported") `bin/check-port-parity`.** For Web Components (vs HTML) and Alpine (vs Svelte): public names (props, events,
  class hooks) in the reference and missing from the port, with an allow-list and a reason per difference. Spec item 7.
  Verify: runs in `bin/test`; an unlisted difference fails.
- [x] **P13-T8 (done 2026-10-23: recipe in `lily-design-system-svelte-share-picker/index.md`, one test; the other seven `share-picker` ports and the recipes layer from coss-ui-lessons are not touched) Open-in-assistant recipe.** From sv-chanhdai's `open-in-chat`: a recipe on `menu-picker` or `share-picker`
      with consumer-supplied `targets` each having `href(query)`; **no bundled provider URLs** (as `share-picker`). One recipe
      also serves the AI page links in `daisyui-lessons` and Copy Markdown in `coss-ui-lessons`. Spec item 8.
      Verify: the recipe's test asserts real `<a rel="noopener">` links and a URL-encoded query.
- [x] **P13-T9 (done 2026-11-20: the contract is documented in `button` and `loading`; `status-button` is declined as a composition of `button`, `loading`, a separate success status and a separate actionable-failure alert; all nine catalogs test that pending stays focusable and a consumer guard ignores repeat activation) Async-button pending contract, and `status-button`.** Document in `button`/`loading`: pending keeps the
      button focusable, sets `aria-busy="true"` and `aria-disabled="true"`, ignores repeat activation, announces completion via
      a live region; never `disabled` for pending. Decide whether to add a `status-button` (idle/loading/success/error,
      `role="status"` / `role="alert"`, reserved width) — chanhdai's `status-button` is the model. Promise handling stays the
      consumer's. Spec items 9 and 12.
      Verify: a test per library that pending keeps focus and a second click does nothing.
- [x] **P13-T10 (done 2026-11-20: the recipe is shared by all eight getting-started package installs and the Solid, Web Components and Alpine tutorial package-install blocks; Playwright covers focus movement, manual activation, exact clipboard text, live status and a WCAG 2.2 A/AA axe scan; translated static pages retain their npm fallback) Package-manager tabs recipe.** From `pm-command`: `tabs` + `clipboard-copy-button` + `code`, command strings
      supplied by the page, no new dependency; used by the docs site's install blocks. A recipe, not a catalog component.
      Spec item 10.
      Verify: the install blocks use it and pass the axe sweep.
- [x] **P13-T11 Decide the `ui/`-layer gap table.** _(Done 2026-11-19: `item` is declined because its semantics depend on the owning collection; `frame`, `highlight`, and `annotation` are recipes on semantic HTML and existing components; `light-switch` is declined in favour of `theme-picker`. No catalog additions.)_ Record add / recipe / decline for `item`, `frame`, `highlight`,
      `annotation`, `light-switch` (proposed: item = decide; frame = recipe; highlight = theme recipe on `mark`
      with `--marker-color`; annotation = open; light-switch = decline). Run `bin/new-component` for each "add". Spec item 11.
      Verify: each row has a recorded decision in `spec/chanhdai-lessons`.
- [x] **P13-T12 (done 2026-10-23: `shared/wheel-picker.ts` + 15 tests; Svelte 16 tests, React 16, Vue 16, Angular 14, Web Components 17, Alpine 13, Nunjucks 10, Blazor 16; the HTML script checked in jsdom and its WebdriverIO test written, not run; the 57 themes style it; Blazor cannot preventDefault per key or re-centre without JS interop; not yet used by `date-time-picker`) `wheel-picker`.** A `listbox` (vertical `aria-orientation`, `option` with `aria-selected`/`aria-disabled`,
      roving tabindex, arrows/Home/End, type-ahead, optional loop); inertia and snapping stay CSS (`scroll-snap`). Candidate
      control for the time part of `date-time-picker`. `bin/new-component`, Svelte first, then the other seven libraries
      (Alpine as a snippet). Spec item 12.
      Verify: per-library keyboard and ARIA tests; `bin/check-coverage` shows it in every catalog.
- [x] **P13-T13 (done 2026-10-23: all nine catalogs. Original note: Svelte canonical done: `shared/middle-truncation.ts` + 10 tests, `MiddleTruncation.svelte` + 10 tests, docs, the 57 themes' visually-hidden and bounded-block rules, a build change so a sibling `.ts` ships; then ported: React 10 tests, Vue 10, Angular 9, Web Components 11, Alpine 9, Nunjucks 9, Blazor 11 (a `MaxCharacters` character budget, no JS interop), HTML an inline script generated from the shared module and checked in jsdom, its WebdriverIO test written and not run; `bin/sync-shared-modules` now writes the module into six packages, stripping types for Alpine and filling a marked region in the HTML snippet) `middle-truncation`.** Strategies fixed-end / minimum-end / even-split (enum); ellipsis a prop with **no
      default** (i18n); the full text stays in the accessibility tree (shortened visual `aria-hidden` plus a visually hidden
      full-text sibling), unlike the source, which renders only the shortened string. Spec item 12.
      Verify: a test that the full text is in the accessibility tree and a resize changes only the visual string.
- [x] **P13-T14 (done 2026-10-23: read the Svelte source first — `Carousel` is a passive labelled region in every library, so this is documentation; the contract is in `components/carousel/index.md` "Controls the consumer builds", with no code or per-library test, since the component has no controls to test) Document the APG carousel in `carousel`.** Tab controls (`tablist`/`tab`/`tabpanel`, roving tabindex,
      Arrow/Home/End), the rotation-control rule (WCAG 2.2.2: a Play/Pause button whose label changes, no autoplay until
      pressed), and cloned slides `aria-hidden` and non-focusable (the sv-chanhdai clones are not hidden: do not copy that).
      Read the Svelte `carousel` source first; this task was scoped from its docs only. Spec item 12.
      Verify: `components/carousel/{index,AGENTS}.md` carry the contract; a keyboard test per library.
- [x] **P13-T15 (done 2026-10-23, re-scoped after reading the source: `Slider` is a native `<input type="range">` in every library, so End, PageUp/PageDown, `role`, `aria-valuemin/max/now` were already native and documented. The real defects were the contract's HTML tag (`<div>`, so the manifest, category and acceptance criteria were wrong; now `<input>`, category forms) and an undocumented `aria-valuetext`; documented as a consumer-formatted rest prop and pinned by tests in Svelte, React and Vue) Tighten the `slider` contract.** Add `aria-valuetext` (consumer-supplied formatted string) and
      PageUp/PageDown steps to the docs and implementations (Home is documented; End, PageUp/PageDown and `valuetext` were not
      found in `slider/AGENTS.md`); add a Reduced motion note (P13-T6). Check the Svelte source first. Spec item 12.
      Verify: per-library tests for `aria-valuetext` and PageUp/PageDown.
- [x] **P13-T16 Record the declines and open questions.** _(Done 2026-11-19: the chanhdai topic records dated decisions. React shadcn output is adopted under P16-T5; `.mcp.json` is declined until P22-T19 has a real server; a second generated stats contract is declined; `annotation` is a semantic-text/CSS recipe. The three original component declines remain recorded.)_ Declined as built: `slide-to-unlock` (drag-only; fails 2.1.1 and
      2.5.7 — a `button` confirm with optional drag is a recipe), `apple-hello-effect` (decoration; hardcoded greetings),
      `github-contributions` fetching (a `heatmap-chart` recipe with consumer data only). Decide: shadcn-schema output for
      `/r/{slug}.json`; a committed `.mcp.json` once the daisyUI-lessons MCP server exists; a generated `stats.json` to end
      count drift (overlaps P12-T14); the `annotation` component (real text note, decorative arrow).
      Verify: each has a dated decision in `spec/chanhdai-lessons` § Open questions.

- [x] **P13-T17 (done 2026-10-22: `bin/new-component`, then filled in for all nine headless catalogs; unit tests green in Svelte, React, Vue, Angular, Web Components, Nunjucks, Alpine and Blazor, HTML uses WebdriverIO and was not run) Add `heatmap-chart-with-year-of-days` (`HeatmapChartWithYearOfDays`).** A `HeatmapChart` specialisation for a
      year of days (the `github-contributions` shape): required `year` and `weekStart` (0 = Sunday … 6 = Saturday, no default,
      locale-dependent) reflected as `data-year` / `data-week-start`; the layout contract (`row = (weekday − weekStart + 7) mod 7`,
      `column = floor((dayOfYear − 1 + row(1 January)) / 7)`, 53 or 54 columns); the same `-graphic` / `-data-table` siblings as
      `heatmap-chart`. The component draws nothing and fetches nothing.
      Verify: unit tests per library; `bin/check-coverage` and `bin/check-class-names` pass. The shared layout helper
      (`shared/year-of-days-layout.ts`, 8 tests, 2026-10-23) returns `{ date, dayOfYear, column, row }` for a year. Still open: use it in the
      example apps' demo drawing (the current demo SVG is a pre-generated string), and run the HTML WebdriverIO test.

## Phase 14 — Markdown editor (2026-10-24)

- [~] **P14-T1 (Svelte done 2026-10-24: `lily-design-system-svelte-markdown-editor`, `markdown-markdown-format.ts` + 23 tests, `MarkdownEditor.svelte` + 29 tests, svelte-check clean, builds; not published) `markdown-editor`.** A `<textarea>` with a top bar of buttons (heading, bold, italic, strikethrough, code, link, quote, bulleted and numbered lists) that write Markdown into it; value is plain text. Names are props and a tool with no name is not rendered; toolbar has a roving tabindex; `Ctrl`/`Cmd`+`B`/`I`/`K`. Still open: ports to React, Vue, Angular, HTML, Nunjucks, Blazor, Web Components and Alpine (the pure `markdown-markdown-format.ts` is a candidate for `shared/` and `bin/sync-shared-modules`); a first publish (`bin/publish-helpers`, then `bin/verify-published`); a docs-site page; decide whether to add the helper to the catalog counts (133 helper packages) and `bin/check-port-parity`; a real screen-reader pass; undo/redo behaviour in Safari and Firefox (the `execCommand` path is only exercised in jsdom's fallback).
  _(2026-10-30: the ports exist in all nine catalogs (`lily-design-system-{framework}-markdown-editor`, Alpine included);
  version 0.1.0 is on npm for Svelte, React, Vue, Angular, HTML, Web Components and Nunjucks and on nuget.org for Blazor
  (`npm view`, nuget.org flat container, checked 2026-10-30); Alpine is not published; a docs-site page exists at
  `/markdown-editor/`. Still open from the list above: a real screen-reader pass and the Safari and Firefox undo check.)_
  Verify: each port has one test per clause of `spec/index.md` § 6.

- [~] **P14-T2 (Svelte done 2026-10-24: `lily-design-system-svelte-org-editor`, `shared/org-format.ts` + 71 tests (mutation-checked), `OrgEditor.svelte` + 42 tests, Playwright undo spec 10/10 in Chromium and WebKit; not published) `org-editor`.** A `<textarea>` with a toolbar of 23 buttons that write Emacs Org mode: wrap tools (`*` `/` `_` `+` `~` `=`), link, heading / promote / demote, lists, checkbox cycle, quote / source / drawer blocks, task keyword cycle, priority cycle, `SCHEDULED:` / `DEADLINE:` planning, timestamp, property drawer and org-contacts entries. Org syntax is data (`todoKeywords`, `priorities`, `propertyKey`, `drawerName`, `contactProperties`); button names are props. Ported 2026-10-24 to React (127 tests), Vue (127), Angular (126), HTML (130), Web Components (130), Alpine.js (124), Nunjucks (54) and Blazor (94, `OrgFormat.cs` a hand port); the shared cases are one list, so every port asserts the same behaviours. _(2026-10-30: 0.1.0 is published for the seven npm ports and Blazor; Alpine is not; there is no `/org-editor/` docs-site page.)_ Still open: a real-browser undo spec for the ports; a docs-site page; Firefox for the undo spec; tags, tables, repeaters, clocking and `CLOSED:`; a real screen-reader pass.
  Verify: each port has one test per clause of `spec/index.md` § 6.

- [~] **P14-T3 (done 2026-10-24: `/demo/svelte/` on the docs site, `src/lib/demo/`, 16 Playwright tests, axe clean on every panel in English and Arabic) Svelte demo app.** A grail-layout application shell: pinned header (brand, site links, picker bar in nine locales: en-001, zh-001, hi-001, ar-001, cy-gb, es-es, fr-fr, en-gb, de-de, and a theme picker over all 57 themes), collapsible icon rails left and right (each button opens a native modal dialog), a panel switcher, and a content area showing the data grid, kanban board, Gantt chart, calendar, Markdown editor and Org editor, with the helpers' labels from the label packs. English-only route; the root layout skips the site chrome under `/demo/`. Still open: `/demo/react/` and the other frameworks; replace the vendored editor copies in `src/lib/demo/vendor/` with the npm packages once `svelte-markdown-editor` and `svelte-org-editor` are published; drop the `ssr.noExternal` workaround in `vite.config.ts` once a `svelte-locale-translations` newer than 0.2.0 is published (the monorepo source is fixed); theme styling for the helpers the 57 themes do not yet cover (Gantt bars use `data-in-range`, not `data-state="bar"`; kanban, calendar and gantt toolbars); the zh, hi, ar, cy, es, fr and de strings are unreviewed machine drafts.
  Verify: `pnpm exec playwright test tests/demo-svelte.spec.ts` in the site.

- [x] **P14-T4 Port the real-modal fix for the dialog family to the other catalogs.** Done 2026-10-24 in Svelte only: `Dialog`, `AlertDialog` and `FileDialog` are opened with `showModal()` (feature-detected, so jsdom falls back to the `open` attribute) through the `modalDialog` action in `components/Dialog/modal.ts`, `TimeoutDialog` through an effect; the native `cancel` / `close` events keep `open` in step and focus returns to the opener. Verified in Chromium; WebKit not run. Still to do: React, Vue, Angular, Web Components and HTML (they set `open` and say `aria-modal`), Blazor (needs JS interop, or a documented deviation); the Alpine snippet and the Nunjucks macro already document `showModal()`.
  - Status (2026-10-30): Dialog, AlertDialog, FileDialog and TimeoutDialog open with `showModal()` in React (`useModalDialog`, exported from `Dialog.tsx`), Vue (`dialog.ts`, a slug-named companion so the Nuxt example gets it), Angular (a `ModalDialog` directive in `Dialog.ts`; the `<dialog>` stays mounted and is shown while `open`), Web Components (`lib/modal-dialog.ts`) and Blazor (`ModalDialogBase`, through `Drawer.razor.js`, whose `open()` gained a `modal` argument); the native `cancel` and `close` events keep `open` in step, focus moves to the first focusable descendant and returns to the opener. HTML: the snippets say to open with `showModal()`, handle `cancel`, and `timeout-dialog.html` gained its header and `role="alertdialog"` (the Alpine copy regenerated from it). Stubs ported from Svelte: React and Vue TimeoutDialog (no `open`, no role); Angular AlertDialog, FileDialog, TimeoutDialog; all four Blazor dialogs (no `Open` at all, so the Blazor example's `/dialog-flow` page, which already used `Open`, `Title` and `Modal`, now works). New modality tests per library, each new path mutation-checked; suites React 3,513, Vue 4,034, Angular 2,413, Web Components 3,933, Blazor 2,269; HTML wdio 15 in Chrome. Blazor Web `e2e/dialog-modality.spec.ts` passes in Chromium and WebKit (`:modal`, focus in, inert page, Escape, focus back to the keyboard opener). Not verified: Firefox (does not launch in this session); WebKit does not focus a button on click, so a click-opened dialog there has no opener to return focus to (platform behaviour).
    Verify: per catalog, a test that stubs `showModal` and asserts the call, as `components/Dialog/modal.test.ts` does.

- [x] **P14-T5 (done 2026-10-24) The `*ListItem` components no longer set `aria-current`.** `BreadcrumbListItem`, `SectionListItem`, `StepListItem` and `TourListItem` (Svelte, React, Vue, Web Components) and the Nunjucks macros for breadcrumb, contents, step, tour and tree now emit `data-current` when `current` is true and nothing else; the consumer puts `aria-current` on the link or text inside, or passes it as a rest prop. Angular, Blazor and Alpine have no `current` prop and are unchanged (the consumer sets the attribute). The 57 themes select the current breadcrumb with `[data-current]` or `[aria-current="page"]`; the Nunjucks example CSS uses `[data-current]`. Reason: `aria-current` on an `<li>` is valid ARIA but is announced most reliably on the link; `data-*` is the repo's mechanism for consumer CSS/JS state. Open: `chat-list-item`'s docs claim a `current` prop that the components do not implement.
      Verify: the three-way tests (`data-current` present, absent, and no `aria-current`) in each catalog.

- [x] **P14-T6 (done 2026-10-24) `svelte-time-zone-picker`.** New helper `@lilydesignsystem/svelte-time-zone-picker` 0.1.0: an icon button (clock) opening an APG listbox of IANA zones, each shown as `UTC±HH:MM – full name` from `Intl` in a required `locale`, ordered by offset on a `date`; applies `data-time-zone`; same shape as `text-size-picker` (tooltip, hidden input, `storageKey`, `onChange`, bindable `open`). Pure logic in `zones.ts`. Themes style it (57, plus a shared width rule). Published as `@lilydesignsystem/svelte-time-zone-picker` 0.1.0.
      Verify: `zones.test.ts`, `TimeZonePicker.test.ts` (65 tests), `bin/check-theme`.

- [x] **P14-T7 (done 2026-10-24) `time-zone-picker` ports.** React, Vue, Angular, HTML, Web Components, Nunjucks and Blazor ports at 0.1.0 (Alpine has no pickers). The zone logic is one shared module, `shared/zones.ts` (+ `zones.test.ts`), copied by `bin/sync-shared-modules` into each TypeScript package and, stripped, into the Nunjucks one; Blazor re-implements it in C# (`TimeZones`). Deviations, documented in each package: Nunjucks takes `options` built by `timeZoneOptions()` at render time (a macro cannot call `Intl`); Blazor takes zone names from a `Names` dictionary or the platform (no per-locale name API in .NET). Open: not yet published; `picker-bar` slot; site demo. _(2026-10-30: published, 0.1.0 for every port (Svelte 0.2.0); the `picker-bar` slot landed in `picker-bar` 0.5.0 (`AGENTS/helpers.md`). Site demo still open.)_
      Verify: per-package suites (React 64, Vue 60, Angular 37, HTML 61, Web Components 61, Nunjucks 50, Blazor 51), `bin/sync-shared-modules --check`, `bin/check-port-parity`.

- [x] **P14-T8 (done 2026-10-24) CLDR zone names for `time-zone-picker`.** `bin/generate-zone-names` writes `shared/zone-names/<locale>.json` for all 64 label-pack locales from Unicode CLDR 48.0 (Node's ICU): standard and daylight long names for ~425 zones, current IANA ids included; zones CLDR has no name for are left out (Cornish, Scots and Wu are empty, Bhojpuri names only GMT). The packs and the CLDR licence ship in every `*-locale-translations` package (0.4.0; Blazor 0.3.0) with `zoneNamesFrom()` / `LocaleTranslations.ZoneNames()`; all eight pickers take a `names` input that wins over `Intl`, with a daylight pair following the picker's date. Spec: `spec/zone-names`. Open: publish; review the licence text against unicode.org/license.txt; `picker-bar` slot; site demo.
      Verify: `shared/zone-names.test.ts` (in every locale-translations package), per-picker `names` tests, `bin/generate-zone-names --check`, `bin/sync-shared-modules --check`.

## Phase 15 — Stephcraft responsive lessons (2026-10-28)

Source and rationale: [spec/stephcraft-lessons](spec/lessons/stephcraft/index.md). Nothing below was built when the
phase was written; all nine tasks were closed 2026-10-28/29 (status per task).

- [x] **P15-T1 Responsive rules.** `AGENTS/responsive.md` and `spec/responsive/`, written 2026-10-28, checked by `bin/test`: mobile first, intrinsic sizing before breakpoints, logical properties, no `100vw` on `body`, reflow at 320 CSS px and 400% zoom.
- [x] **P15-T2 Container queries in the themes** (2026-10-28): a shared "Container queries" section in all 57 themes. The grail-layout regions are the containers (`card` is not: containment collapses it in a shrink-to-fit parent). Inside a narrow region, `summary-list` goes to one column and `kanban-table` and the data-like tables tighten. `bin/check-theme` pins the section and requires `container-type` beside any `@container`. Verified in Chromium at 1400, 900 and 360px. The three `calendar-*-table` rules remain a follow-up, since they have no narrow layout of their own yet.
- [x] **P15-T3 Breakpoint table** (2026-10-28): published in `spec/responsive` in `rem` (`40`, `48`, `64`, `80`, `96`); `bin/check-theme` rule 9 enforces it. Decision: `40rem` stays, as DHCW's tablet breakpoint for NHS Wales for patients.
- [x] **P15-T4 `grid` `minColumnWidth`** (2026-10-28) `minColumnWidth` wins over `columns` whenever set (`columns` defaults to 12, so unset cannot be told from 12); output `repeat(auto-fit, minmax(min(W, 100%), 1fr))` plus `data-min-column-width`. Angular and Blazor `grid` were stubs and now have `columns`, `minColumnWidth` and `gap`. Web Components sets `--grid-template-columns` (no inline styles in that package). generating `repeat(auto-fit, minmax(min(W, 100%), 1fr))`, in all eight libraries.
- [x] **P15-T5 `picture` component** (2026-10-28) catalog 581 to 582; `picture` in all eight libraries and Alpine (Web Components 547 of 582); `image` Advice names the CSS lines. `bin/smoke-packages` still hard-codes 571 (checks published tarballs). (catalog, eight libraries) and sizing advice on `image`.
- [x] **P15-T6 Scoped overflow rules** (2026-10-28) shared "Scoped overflow" section in all 57 themes; `bin/check-theme` rule 10 derives the identifier `-view` list from the catalog. Its Playwright case is part of P15-T8. in the themes, with a 60-character-string test at 320px in every example app.
- [x] **P15-T7 `grail-layout` collapse contract** (2026-10-28) contract in `components/grail-layout/AGENTS.md`: right aside drops below `main` at 64rem, one column at 48rem, source order equals visual order, nothing hidden. Collapse stays a viewport `@media` (page shell).: which aside goes first, source order equals reading order.
- [x] **P15-T8 Sweep additions** (2026-10-28) cases appended to `e2e/responsive.spec.ts` in all 7 apps; run only on svelte-sveltekit and html-css-js (chromium). React, Vue, Angular, Blazor and Nunjucks are written but unrun. After the merge the new cases pass on svelte-sveltekit, react-next, vue-nuxt, angular, blazor-web and html-css-js (chromium). The long-string case first failed because the shared theme rule covered only `dd`; `overflow-wrap` is now set on `.summary-list`, `.summary-list-item` and `.description-list` (inherited, so it reaches any child), and `.summary-list-item` children get `min-inline-size: 0`. The fixture waits for `networkidle` so a hydrating framework does not replace it. Nunjucks Eleventy (fixed 2026-10-29: `package.json` aliases `nunjucks` to `@11ty/nunjucks`, and the responsive and focus-obscured specs pass, 174 in Chromium; formerly: its build was broken independently (the layout's skip link and page content come out HTML-escaped, so the existing sweep fails there too; that app already had 35 failing unit tests); its header now wraps (`.site-header-inner`, 5px overflow at 320px)). Those 35 unit tests were not re-run.: 320px and 400% zoom in every example app's responsive sweep.
- [x] **P15-T9 Fluid spacing tokens** (2026-10-28) `--space-fluid-gutter` and `--space-fluid-section` as DTCG `fluidDimension` tokens in all 57 themes; the three practitioner NHS themes carry them but keep fixed spacing; `bin/check-theme` rule 11 requires a `rem` floor in every `clamp()`. (not fluid text) via `bin/generate-theme-tokens`.

## Phase 16 — Competitive position (2026-10-29)

Source and rationale: [spec/competitive-position](spec/competitive-position/index.md) (items 1–11). Nothing below was
built when the phase was written; each task carries its own status. Counts were measured 2026-10-29; competitor facts come from the sources cited in the spec, so re-check them before
closing a task.

- [x] **P16-T1 Correct COMPARE.md and widen the matrix.**
  - Status (2026-10-29): Radix, Base UI, React Aria and Web Awesome 3.14.0 (free components only) added; `bin/generate-comparisons --check` reports 428 rows, 23 systems. Counts: React Aria 128, Web Awesome 118, Base UI 71, Radix 59. COMPARE.md difference 1 restated (framework-native, not range).
  - Ark UI supports React, Solid, Vue and Svelte.
  - Add Radix, Base UI, React Aria and Web Awesome columns to `compare/compare.tsv`.
  - Restate difference 1 as framework-native components (no shadow DOM, server-rendered without hydration, one class
    contract), not as range alone.
  - Spec item 1.
  - Verify: `bin/generate-comparisons` prints 23 systems; `bin/sync-special-files` and `bin/test` pass.
- [x] **P16-T2 Lily Core tier and `/quality` page.**
  - Status (2026-10-29): `bin/generate-core` (`--check` in `bin/test`) writes `spec/competitive-position/core.json`, `docs/core.md` and the `/quality` route. 40 candidates; **0 in Core**. (a) 3 of 40, (b) 0 (every Playwright config runs Chromium only), (c) 0 (matrix empty; 17 candidates have no matrix row yet). `--check` fails when a member loses evidence (tested with a scratch core.json).
  - Status (2026-10-30): `bin/generate-core --check` reports 40 candidates; (a) 3, (b) **38** (Firefox and WebKit joined
    every example app's e2e in P18-T1; `share-picker` runs in Chromium only and `date-time-picker` has no e2e), (c) 0;
    Core 0. Criterion (c) is blocked on P16-T9.
  - Name about 40 Core components from audit-readiness tier 1.
  - Entry requires all three of: keyboard and ARIA-state tests in all eight libraries; e2e in Chromium, Firefox and
    WebKit; screen-reader matrix rows filled.
  - Generate the Core list and a `/quality` page from that evidence.
  - Only Core may be called proven in COMPARE.md and the site.
  - Spec item 2. Depends on P16-T9 and P12-T5.
  - Verify: `bin/test` fails when a Core component loses any evidence item.
- [~] **P16-T3 Behaviour core in `shared/`.**
  - Status (2026-10-29): first slice, copying model (maintainer decision; P12-T10 stays open): `shared/listbox-machine.ts` with 40 tests, copied by `bin/sync-shared-modules`; Svelte and React `Listbox` run on it (adapters 99 and 98 lines), existing tests unchanged and passing (18/18, 17/17). Side effect: typeahead now ignores accents and uses a timestamp reset. Open: the other six libraries, and the menu, combobox, tabs, disclosure, dialog-focus and roving-tabindex machines.
  - Framework-free state machines or reducers for listbox, menu and menubar, combobox, tabs, disclosure, dialog focus
    management and roving tabindex, each with one test suite.
  - Thin adapters per library.
  - Start with listbox in Svelte and React.
  - Spec item 3. Needs the P12-T10 decision; delivers P12-T10 and P12-T11.
  - Verify: the Svelte and React listboxes run on the machine, their existing tests pass unchanged, and each adapter is
    under 100 lines.
- [x] **P16-T4 Native primitives audit** (Firefox e2e of `variant="select"` still open).
  - Status (2026-10-29): 52 Svelte overlay/popup components audited in `spec/competitive-position/native-primitives.tsv` (15 native, 16 hand-rolled, 21 candidates), a `## Native platform` section in each `AGENTS.md`, `nativePlatform` in `/r/{slug}.json`, `bin/check-native-primitives` in `bin/test`. Finding: no component uses the Popover API; drawer, sheet, slide-out-drawer, tour and tour-list set `aria-modal="true"` without a focus trap or inert background. Prototype: Svelte `theme-picker` `variant="select"` (native `<select>`), 8 tests; RFC 3 note added. Open: example-app e2e with and without `base-select`, ports, and the candidate changes themselves.
  - Status (2026-10-30): `bin/check-native-primitives` reports 52 components: **25 native, 18 hand-rolled, 9 candidates**
    (cascader, coachmark, combobox, floating-panel, hover-card, mentions-input, popconfirm-dialog, tooltip, tree-select).
    Done since: drawer, sheet, slide-out-drawer modal (P18-T6); popover, popup, contextual-help (P18-T8); the menu group
    (P18-T11); the dialog family on `showModal()` everywhere (P14-T4); the `variant="select"` prototype ported to all eight
    catalogs, with an e2e in the HTML example that passes in Chromium and WebKit (P18-T12). The 9 candidates are done
    (2026-10-31, below); open: the e2e in Firefox (the engine without `base-select`).
  - Status (2026-10-31): the 9 candidates (cascader, coachmark, combobox, floating-panel, hover-card, mentions-input, popconfirm-dialog, tooltip, tree-select) are `popover="manual"`, always rendered and shown from their state through the shared popover helper, with `hidden` where the Popover API is missing: Svelte, React, Vue, HTML, Alpine and Web Components in full; Angular and Blazor where the component has the state (4 and 1 then; Blazor adds `cascader`, `mentions-input` and `tree-select` on 2026-11-05, P24-T13; the rest were static stubs); Nunjucks keeps `hidden` (server-rendered state, no script). All 63 themes gained an "Anchored popups" section: closed they are `display: none`; the four that live inside a component open under its trigger or input with anchor positioning, the five stand-alone ones under the consumer's `position-anchor`. Checked in Chromium for placement, closed state, the HTML snippets and Alpine. Tests that asserted removal from the DOM (Combobox in Svelte, React, Vue, Angular and Blazor) now assert hidden or the popover attribute. Not run: the example apps' e2e, the HTML WebdriverIO tests, WebKit and Firefox.
  - Audit the 13 listbox, 16 menu and 5 tooltip Svelte components, plus dialog and popover, for the Popover API,
    `<dialog>`, `command`/`commandfor` and anchor positioning.
  - Record the result per component in `AGENTS.md` and `/r/{slug}.json`: "native: …" or "hand-rolled because …".
  - Prototype one preference picker as a native `<select>` enhanced with `appearance: base-select` under `@supports`,
    and record the result under RFC 3.
  - Spec item 4.
  - Verify: no audited component lacks the field; the prototype passes the example apps' e2e with and without
    `base-select` support.
- [~] **P16-T5 shadcn-compatible registry.**
  - Status (2026-10-29): `bin/generate-registries` writes 587 shadcn-schema items to `static/r/react/` (582 components, 5 helper modules), schema-validated; `npx shadcn@latest add @lily/button @lily/dialog @lily/scroller` into a scratch Next.js 16.4.3 app built and type-checked; CI job `shadcn-registry` added and replayed locally, **not yet run on GitHub**. Docs at `/tutorials/shadcn/`. Svelte and Vue not emitted (their CLIs use their own schemas and document no namespaced registries). P10-T6 proposal marked superseded pending maintainer confirmation.
  - Generate `registry.json` and `registry-item` files with inlined contents under `/r/react/`, from
    `bin/generate-registries`.
  - Document `npx shadcn add @lily/<slug>`.
  - Check whether shadcn-svelte and shadcn-vue accept the same items; add `/r/svelte/` and `/r/vue/` if they do.
  - Keep the existing `/r/{slug}.json` files.
  - Close P10-T6: shadcn for copying, `lily outdated` only on demand.
  - Spec item 5.
  - Verify: a CI job runs `npx shadcn add` for three components (one with a dependency) into a scratch Next.js app,
    which builds and passes its tests.
- [x] **P16-T6 Strict DTCG 2025.10 tokens.**
  - Status (2026-10-29): the 114 `fluidDimension` tokens are now standard `dimension` tokens (value = rem floor) with the fluid parameters under `$extensions["com.lilydesignsystem"]`; theme CSS byte-identical; `themes/tokens/lily.resolver.json` generated; `bin/check-dtcg-tokens` in `bin/test`. Terrazzo 2.10.0 and Style Dictionary 5.7.1 load all 57 with no warnings (but neither rejected the old type either, so the in-repo check is the strict gate). Penpot and Figma imports **not tested**.
  - Validate `themes/tokens/*.json` against the 2025.10 Format schema in `bin/test`.
  - Re-emit the 114 `fluidDimension` tokens as standard `dimension` tokens whose value is the floor, with the fluid
    parameters under `$extensions["com.lilydesignsystem"]`; update `bin/generate-theme-tokens` and `bin/check-theme`
    rule 11.
  - Add one Resolver document covering the theme families and modes.
  - Test import into Penpot and into Figma through Tokens Studio; document both on the Figma page.
  - Spec item 6.
  - Verify: a strict 2025.10 parser loads all 57 files with no warnings; `bin/test` passes.
- [x] **P16-T7 Self-assessed ACR for Core.**
  - Status (2026-10-29): `docs/accessibility-conformance-report.md`, VPAT 2.5 WCAG edition, generated by `bin/generate-core`, labelled self-assessed throughout: 75 Not Evaluated, 11 Not Applicable, no Supports. It will say more only when T9 and T2 evidence exists.
  - VPAT 2.5 WCAG edition, scoped to Core, labelled self-assessed on every page.
  - Generated from P16-T2 evidence; every "Supports" cell links to its test or matrix row.
  - Linked from `docs/accessibility-statement.md`.
  - Spec item 7. Depends on P16-T2.
  - Verify: the generator's `--check` runs in `bin/test`; no cell lacks a link.
- [ ] **P16-T8 Audit funding application.**
  - Status (2026-10-29): draft planning notes only, `docs/funding/ngi-zero-commons-application.md`. **The NGI Zero Commons Fund closed 2026-06-01.** Open now: NLnet Restack and CodeSupply (deadline 2026-11-03), weak fit. NLnet GenAI policy 2.0 (2026-10-20) forbids AI-written proposals and makes mostly-LLM-generated work ineligible, so the maintainer must write any proposal and disclose AI_STATEMENT.md. Sovereign Tech Agency: Fund minimum €50,000 and excludes user-facing apps. Findings in `spec/free-open-source-funding`.
  - Turn `docs/audit-readiness.md` into an application to the NLnet NGI Zero Commons Fund. First confirm whether
    accessibility audits are still offered through NGI Zero Review.
  - Check the Sovereign Tech Agency programmes.
  - Record both in `spec/free-open-source-funding`.
  - Spec item 8.
  - Verify: one application submitted, with its date and outcome recorded.
- [ ] **P16-T9 Fill the screen-reader matrix.**
  - At least two combinations (for example VoiceOver with Safari on macOS, and VoiceOver on iOS) for all 20 rows of
    `docs/screen-reader-matrix.md`, with versions and an issue or PR per cell.
  - This needs a human session; an agent must not fill cells it has not observed.
  - Status (2026-11-03): no cell filled. [docs/screen-reader-session.md](docs/screen-reader-session.md) is a script for the session.
  - Spec item 9. Advances P4-T4.
  - Verify: no empty cell in the two chosen columns.
- [~] **P16-T10 Support policy and second publisher.**
  - Status (2026-10-29): "Support policy" in `MAINTAINERS.md`, synced: latest minor only until 1.0, SECURITY.md response times, deprecation period **proposed** (maintainer to confirm). Open: a second publisher on npm and NuGet.
  - Add a policy to `MAINTAINERS.md`: supported versions, the security-fix target, the deprecation notice period, what
    "best effort" means.
  - Add a second person with publish rights on npm and NuGet.
  - Spec item 10.
  - Verify: `bin/sync-special-files` propagates the policy; the second publisher is listed in `MAINTAINERS.md`.
- [x] **P16-T11 Public-sector reference versions.**
  - Status (2026-10-29): `themes/references.tsv` (8 themes) and `bin/check-theme-references` (report, never fails on upstream). Result: the four NHS England and NHS Scotland themes record nhsuk-frontend 9.x against 10.7.1; their CSS headers also wrongly say v10 is pre-release (10.0.0 shipped 2025-08-26). Wales has no upstream package.
  - Record the upstream package and version for each GOV.UK, NHS England, NHS Scotland, NHS Wales, DHCW and USWDS theme.
  - Add `bin/check-theme-references`, a report rather than a gate, that lists themes whose upstream has a newer major
    release.
  - Spec item 11.
  - Verify: the report lists every public-sector theme with its recorded version.

## Phase 17 — Worldwide equity (2026-10-29)

Rule added 2026-10-29 ([AGENTS/internationalization.md](AGENTS/internationalization.md)): the target is worldwide, not the United States or United Kingdom. Source: [worldwide audit](spec/internationalization/worldwide-audit.md), 18 findings.

- [x] **P17-T1 Calendar systems.** force the date-time-picker heading to `-u-ca-gregory` now (one line, removes the heading/grid mismatch), then add a `calendar` prop (CLDR id) to `date-time-picker` and `calendar`. (audit recommended task 1.)
      _(2026-10-29: done as the interim fix: every `date-time-picker` formats with the Gregorian calendar forced (`gregorian(locale)`), so the heading and day labels match the grid; all eight catalogs, tests §7.90. Open: the `calendar` prop (CLDR calendar id) for `date-time-picker` and `calendar`. Blazor forces `GregorianCalendar` on a culture clone.))_
- [x] **P17-T2 Native digits.** `parseDateInput`/`parseTimeInput` accept Unicode decimal digits and `Intl` day-period words. (audit recommended task 2.)
      _(2026-10-29: done in all eight catalogs: `normalizeDigits` (every Unicode decimal digit) in `parseDateInput`/`parseTimeInput`, plus the locale's own day-period words; tests §7.91 and §7.92. `am`/`pm` stays accepted in every locale.))_
- [x] **P17-T3 RTL arrows in the picker grid.** reuse `direction.ts` `logicalKey`; add an RTL keyboard test. (audit recommended task 3.)
      _(2026-10-29: done in all eight catalogs: the grid swaps ArrowLeft and ArrowRight in RTL; test §7.93. Blazor has no JS interop, so it reads a `dir` attribute passed to the component, else the culture's text direction; an ancestor's `dir` is not seen (documented).))_
- [x] **P17-T4 Week numbering.** `weekNumbering: "iso" | "us" | "locale"`, or document ISO-only as a gap. (audit recommended task 4.)
      _(2026-10-29: documented as a known limitation, not built: ISO 8601 week numbers only, in the calendar and date-time-picker `index.md` and `spec/index.md` of all eight catalogs. Open: the `weekNumbering: "iso" | "us" | "locale"` prop.)_
- [x] **P17-T5 Weekend default.** `criticalPath()` requires `weekends` for `lagUnit: "working-days"`. (audit recommended task 5.)
      _(2026-10-29: `criticalPath()` with `lagUnit: "working-days"` now throws (`RangeError`; Blazor `ArgumentException`) when `weekends` is missing; `[]` means none. Shared module synced to 8 gantt packages, Blazor edited by hand. Breaking: callers must pass `weekends`.)_
- [x] **P17-T6 Currency default.** remove the `"USD"` default in every port; align the Svelte stub. (audit recommended task 6.)
      _(2026-10-29: `currencyCode` is required with no default in all nine headless libraries (React, Vue, Svelte, Angular, Blazor, Nunjucks, Web Components, Alpine; HTML carries an empty `data-currency-code`). Svelte's stub is now a real `<input>`; Angular and Blazor gained the parameter; Nunjucks lost a hidden `£` default. Breaking for callers relying on USD. The HTML wdio test was edited but not run.)_
- [x] **P17-T7 Identifier coverage.** next batch of 12 to 16 types by population and federation gap; a coverage table by region in `national-identifiers`. (audit recommended task 7.)
      Verify: the new types pass `bin/check-coverage` and `bin/check-class-names`; `bin/check-worldwide` shows Europe's share below 69%; `spec/national-identifiers` has the region table.
      _(2026-10-31: done. 12 types / 24 components in all eight catalogs: Taiwan, Hong Kong, Iran, Saudi Arabia, Malaysia, Viet Nam, Pakistan, Uruguay, Ecuador, Colombia, Australia (TFN), Nigeria. Catalog 607; Web Components 572 of 607. Europe 70 to 60 percent. Check digits are documented only where the algorithm is published; the sample values for Taiwan, Hong Kong, Iran, Saudi Arabia, Uruguay, Ecuador and Australia were generated by implementing the algorithm. Peru was dropped from the plan (its check-digit table could not be confirmed). Per-package tests pass in Svelte, React, Vue, Angular, Alpine, Web Components, Nunjucks and Blazor; the HTML WebdriverIO tests and the example apps' e2e were not run.)_
- [x] **P17-T8 Label packs and site locales.** regional-variant policy (pt-BR, es-MX/es-419, fr-CA, zh-TW, en-IN/en-ZA/en-NG) and a missing-language priority list. (audit recommended task 8.)
      Verify: the policy and the priority list are in `spec/label-packs`; `bin/check-label-packs` passes for any pack added.
      _(2026-10-31: done. `spec/label-packs` has the regional-variant policy and a four-tier missing-language list. No pack was added; `check-label-packs` must accept partial regional packs before the first one.)_
- [x] **P17-T9 Themes.** script-aware font-stack token (CJK, Arabic, Indic, Thai) and `:lang()` line-height rules; adopt-or-decline list of non-UK/US public-sector systems, licence checked. (audit recommended task 9.)
      Verify: `bin/check-theme` pins the font-stack token and `:lang()` rules in all 57 themes; the adopt-or-decline list is in `spec/theme` with a licence note per system.
      _(2026-10-30: done. Every theme names only `--lily-font-body-latin`; a pinned "Writing systems" section builds
      `--lily-font-body` from it and a per-language `--lily-font-script` (CJK by language, Arabic script with Urdu
      Nastaliq, Hebrew, seven Indic scripts, Thai, Lao, Khmer), re-declared on every `[lang]` element so nested
      languages are right, and sets `--lily-line-height-body` (1.75 for scripts with tall marks). Checked in Chromium and
      WebKit by computed style. `bin/check-theme` rule 14 fails a theme that defines `--lily-font-body` itself, and rule 5
      a diverging section (both mutations caught). The adopt-or-decline list is in `spec/theme`: adopt Canada, Singapore,
      Japan, Brazil, the EU (from guidance only, EUPL) and Australia's Agriculture system; decline France's DSFR (its
      terms bar use outside the French administration); defer India's UX4G (no licence published). `AGENTS/citations.md`
      lists the six.)_
- [x] **P17-T9a Themes for the six adopted public-sector systems.** Canada GC Design System, Singapore SGDS, Japan
      Digital Agency, Brazil gov.br, EU ECL (values from its published guidance, no code), Australia AgDS: colours,
      spacing and type from each system's published tokens, no logos, crests or restricted typefaces, the provenance
      header `bin/check-theme` rule 6 requires, and a row in `themes/references.tsv`. Also: the example apps' body text
      reads `var(--lily-line-height-body)`.
      Verify: `bin/check-theme` passes with 63 themes; `bin/check-theme --contrast` reports each new theme.
      _(2026-10-31: done except the body-text item. Six themes built from `light.css` with each system's published colours, radii and body font stack (npm tarballs of the MIT packages; ECL colour values only), a row each in `references.tsv`, tokens in `themes/tokens/`, the 63-theme lists and counts in the picker-bar and theme-picker catalogs and the example apps. `bin/check-theme` passes with 63 themes; every content pair is at least 4.5:1 (AA); AAA is not reached on several fills, as in the existing themes. Body text: done 2026-11-01, all eight example apps read `var(--lily-line-height-body, <fallback>)` (Nunjucks Eleventy in `base/page.css`). Not done: the apps' e2e and visual-regression baselines were not run or updated.)_
- [x] **P17-T10 Docs wording.** `postal-code`, `tel`, `address`, `medical-banner` examples from at least three regions; reword "familiar to public-sector users"; a regional-standards note. (audit recommended task 10.)
      _(2026-10-30: done. The "familiar to public-sector users" wording is gone from `AGENTS/` and `spec/theme`. `postal-code-input` and `postal-code-view` add Brazil, Japan and India, with a note that formats are national and some places have no postal code; `tel-link` adds France and Australia and `tel-input` widens its placeholder advice, each using numbers the countries reserve for fiction, with an E.164 note; `address-input` explains why one line suits every country and that a structured form takes its fields and order from the address's country; `medical-banner` shows the identifier through its `-view` component (England, and a new Australian example with an IHI), dates as `<time datetime>`. Its two NHS numbers failed the modulus-11 check (including the widely copied 485 777 3456) and are now valid. Audit finding 16: every share-picker doc names WhatsApp, Telegram, LINE, KakaoTalk, VK and how WeChat is reached. Not done here: `AGENTS/citations.md`'s UK/US public-sector list, which belongs with P17-T9's adopt-or-decline list.)_ Verify: `grep -rn 'familiar to public-sector users' AGENTS spec/theme` finds nothing; each of the four `components/*/index.md` shows three regions.
- [x] **P17-T11 Time zones.** extend `DEFAULT_ZONES` for Africa and Southeast Asia, or document it as a sample. (audit recommended task 11.)
      _(2026-10-30: done. `DEFAULT_ZONES` is 63 zones, 7 in Africa: added Abidjan (GMT all year), Casablanca, Maputo (Central Africa Time), Jakarta, Makassar, Jayapura, Manila, Kuala Lumpur, each under a zone name no other default has at its offset. Algiers, Addis Ababa and Ho Chi Minh left out: an option is labelled by offset and zone name, so they would repeat Lagos, Nairobi and Bangkok. `shared/zones.test.ts` asserts the additions (proved by dropping Manila); Blazor's `TimeZones.DefaultZones` matches. The six TypeScript copies of `zones.ts` and all seven copies of `zones.test.ts` were identical but outside `bin/sync-shared-modules`, so drift went unchecked; they are now synced and checked.)_ Verify: `shared/zones.test.ts` asserts the added zones, or the docs of every `time-zone-picker` call the list a sample; `bin/sync-shared-modules --check` passes.
- [x] **P17-T12 Check.** `bin/check-worldwide` (or a `bin/check-theme` rule) failing on a `"USD"` default, a `[0, 6]` weekend default or an `en-US` visible default; prints the coverage tables. (audit recommended task 12.)
      _(2026-10-30: `bin/check-worldwide` (in `bin/test`) fails on a currency-code default, a `[0, 6]` weekend or an English locale default in the shipped code of every top-level package (not examples, skills, tests, stories, fixtures, docs; block and Nunjucks comments blanked). It catches the defects P17-T5 and P17-T6 removed (their committed code, checked) and found a real one: the locale picker in Svelte, React, Vue, Angular, HTML and Web Components named languages in English where there is no `navigator` (server rendering); it now names each in its own language. Allow-list `bin/check-worldwide.allow.json` (empty; stale entries fail). It prints identifier types by region (Europe 49 of 70) and the label packs (64, 1 reviewed). Not covered: Blazor's C# fallbacks beyond the `DayOfWeek` pair; a server-rendering test of the endonym fallback (jsdom always has `navigator`).)_

## Phase 18 — DHCW loose ends and competitive-position follow-ups (2026-10-29)

Sources:

- the "Not verified" list and catalog gaps in [spec/dhcw-design-system-lessons](spec/lessons/dhcw-design-system/index.md);
- the defects Phase 16 found ([spec/competitive-position](spec/competitive-position/index.md),
  `spec/competitive-position/native-primitives.tsv`, `themes/references.tsv`).

Svelte first, then the other seven libraries, as usual.

- [x] **P18-T1 Firefox and WebKit in the example apps' e2e.**
  - Status (2026-10-29): every example app runs `responsive`, `focus-obscured` and `accessibility` in Chromium, Firefox and WebKit (SvelteKit also the 607-page axe catalog); all pass with no skips. Real defects fixed in the apps: WebKit Tab skips links (spec presses Alt+Tab), sub-24px toggles on `/tabbed-interface`, axe racing the 120ms theme fade, a label-in-name mismatch on the Nunjucks logo and an "Unread 3" tab, and switch text at 1.38:1 (html-css-js settings page and the canonical `switch-button` demo, which now uses `aria-label` as its contract says). Core criterion (b): 38 of 40. Firefox on this Mac needs a profile wrapper (macOS blocks `~/Library/Application Support/Firefox`); CI on Linux does not.
  - Add `firefox` and `webkit` projects to every example app's `playwright.config.ts`, at least for `responsive.spec.ts`,
    `focus-obscured.spec.ts` and the axe specs.
  - Fix what fails, or record each skip with a reason.
  - This also feeds Core criterion (b) (P16-T2).
  - Verify: each app's sweep passes in all three engines; `bin/generate-core` reports criterion (b) for the candidates
    those specs cover.
- [x] **P18-T2 Playwright case for the overflow navigation.**
  - Status (2026-10-29): `/demos/overflow-navigation` in SvelteKit renders the real component with eight links; `e2e/overflow-navigation.spec.ts` passes 6/6 in all three engines. Measured: 8 links in the row at 1200px, 3 at 420px, 2 at 320px (the DHCW spec's "6, 4 and 3" depended on an unrecorded link set). No horizontal overflow at 320px with JavaScript off.
  - Render the real `navigation-menu` with `overflow` on a SvelteKit route (the demo page renders static HTML).
  - Assert the items that fit at 1200px, 420px and 320px, Escape closing the More panel, the panel in normal flow, and no
    horizontal overflow at 320px with JavaScript disabled.
  - Verify: the spec passes in Chromium, Firefox and WebKit.
- [x] **P18-T3 Blazor overflow interop in a browser.**
  - Status (2026-10-29): the same route and spec in the Blazor Web example pass 6/6 in all three engines; the spec waits for an attribute only the JS module sets, so the interop is shown to run.
  - Run the Blazor Web example's `navigation-menu` with `overflow` in Playwright, with the same assertions as T2.
  - Verify: the spec passes in Chromium.
- [x] **P18-T4 `warning-text` component.**
  - Status (2026-10-29): `warning-text` in all eight libraries and Alpine (catalog 583, Web Components 548), tests pass in every library; the hidden prefix is consumer content, the icon a consumer slot; `compare.tsv` row (GOV.UK, DHCW, ONS `+`). Not verified: Storybook builds, example-app e2e and axe.
  - DHCW and GOV.UK both have it: an icon slot plus a bold line, with a visually hidden prefix supplied by the consumer
    (no English from us).
  - Add it with `bin/new-component`, implement it in all eight libraries and Alpine, and move every count together.
  - Verify: `bin/test`, `bin/check-coverage` and `bin/check-class-names` pass with the catalog at 583.
- [x] **P18-T5 Mobile bottom-navigation pattern.**
  - Status (2026-10-29): "Mobile bottom navigation" pattern in `AGENTS/components.md`, with Advice bullets in `tab-bar` and `navigation-menu`.
  - Document it as a composition on `tab-bar` and `navigation-menu`: fixed to the bottom, sets
    `--lily-fixed-bar-block-end` (WCAG 2.4.11), at most five items, visible labels.
  - Verify: `bin/check-links`; the pattern appears in `AGENTS/components.md`.
- [x] **P18-T6 Real modality for drawer, sheet, slide-out-drawer, tour and tour-list.**
  - Status (2026-10-29): drawer, sheet and slide-out-drawer are now `<dialog>` opened with `showModal()` in all eight libraries and Alpine; tour is non-modal (no `aria-modal`), tour-list is a plain list. All 57 themes reset the `<dialog>` defaults so the panels dock to the edge, with a `::backdrop` (checked in Chromium: 448 by 600 at a 1000 by 600 viewport). Real-browser focus trapping verified for HTML in Chromium only. Behaviour changes: Blazor panels render only while `Open`; the Nunjucks `open` param is ignored.
  - Each sets `aria-modal="true"` on a plain `div` with no focus trap and no inert background (P16-T4).
  - Render a `<dialog>` opened with `showModal()` through `Dialog/modal.ts`, or remove `aria-modal` where the component
    is not modal.
  - Update each `AGENTS.md` and its `## Native platform` decision.
  - Verify: tests assert that focus stays inside while open and returns to the trigger on close, in all eight
    libraries; `bin/check-native-primitives` passes.
- [x] **P18-T7 Re-baseline the NHS England and NHS Scotland themes from nhsuk-frontend 9.x to 10.x.**
  - Status (2026-10-29): the four NHS England and NHS Scotland themes track nhsuk-frontend 10.7.1. One token changed: `--color-success` #009639 → #007F3B (its content pair from 4.37:1 FAIL to 5.19:1 AA). Headers corrected (v10 not pre-release; type scale and spacing points). Not adopted: v10 component visual changes, the unreleased link-hover change, the yellow-fill focus style.
  - Read the nhsuk-frontend 10 changelog for colour, spacing, typography and focus changes, and apply the ones that
    reach Lily's tokens through `themes/tokens/*.json`.
  - Correct the headers' claim that v10 is pre-release (10.0.0 shipped 2025-08-26).
  - Update `themes/references.tsv`.
  - Verify: `bin/check-theme-references` lists no NHS theme as a major behind; `bin/check-theme` and
    `bin/check-dtcg-tokens` pass.
- [~] **P18-T8 Popover API for popover, popup and contextual-help.**
  - Status (2026-10-29): popover, popup and contextual-help use `popover="auto"` with `command`/`commandfor` (plus `popovertarget`) in all nine libraries; HTML and Nunjucks open, close on Escape and light-dismiss with no script in Chromium and WebKit. contextual-help takes a required `triggerLabel` (the "?" default is gone). Open: Firefox and real-browser checks of the framework builds. (The Alpine generator now reproduces the markup: P18-T9.)
  - Use `popover="auto"` opened by `command="toggle-popover"`/`commandfor`, keeping a scripted fallback where jsdom or
    an older engine lacks it.
  - contextual-help's hard-coded "?" trigger text becomes a prop.
  - Update each `## Native platform` decision to `native`.
  - Verify: tests in all eight libraries; `bin/check-native-primitives` passes; the Nunjucks and HTML versions open with
    no script.
- [x] **P18-T9 Alpine generator matches the new markup.**
  - Status (2026-10-29): `generate-components.mjs` reproduces all six. Drawer, sheet and slide-out-drawer already did; popover, popup and contextual-help now take their Popover API markup, header lines and two tests from `families/shared/popover-api.mjs` (a subdirectory, so the family loader skips it), and `header()` takes optional `notes`. The three popover-family files in the tree were replaced by the formatted generator output, which differs from the hand edits only in formatting: the story string is the compact markup (as for drawer), the test imports the standard line, and contextual-help's trigger comment sits on its own line. A scratch regeneration through Prettier differs in 0 of the 18 files; the Alpine suite passes, 1,382 tests. Not done: the rest of the tree does not regenerate cleanly (about 880 files differ in formatting, unused imports and reformatted html-headless sources), which is outside this task.
  - Update `lily-design-system-alpine-headless/families/*.mjs` so that `generate-components.mjs` reproduces the current
    popover, popup and contextual-help files (P18-T8) and the drawer, sheet and slide-out-drawer files (P18-T6).
  - Verify: a scratch regeneration, formatted the way the committed files are, differs from the tree in no file for
    those six components.
- [x] **P18-T10 Listbox machine in more libraries** (P16-T3 continued).
  - Status (2026-10-29): Vue, Angular, HTML (`ListboxController`) and Web Components `Listbox` run on `shared/listbox-machine.ts`; adapters 83, 87, 57 and 34 code lines. `bin/sync-shared-modules` copies the machine, `typeahead.ts` and `search-text.ts` into each library and the Nuxt and Angular examples (the machine's 40 tests too: Vue, Angular as `.spec.ts`, Web Components under `lib/`). The HTML controller stays one classic-script-safe file: the three modules are inlined as generated regions (new `REGION_TARGETS`; a region target missing its markers now stops the script instead of being overwritten). Existing tests pass unchanged: Vue 16, Angular 15, HTML 10 (wdio, Chrome), Web Components 8; full suites Vue 4,011, Angular 2,390, Web Components 3,911; the seven HTML helper packages that import the controller and the HTML example's picker e2e pass. Each adapter branch was mutation-checked; two were unasserted, so Vue and Web Components gained a `preventDefault` test. Behaviour changes: Angular's default roving-focus mode was inert and now has the roving keys (two new tests); typeahead now folds diacritics and ignores Space, as in Svelte and React. Blazor (C#) and Nunjucks (markup only) are out of scope. The Angular and HTML helper packages resolve the published 0.6.0 / local copies; the published headless packages change only on the next release.
  - Vue, Angular, HTML and Web Components `Listbox` delegate to `shared/listbox-machine.ts`, through
    `bin/sync-shared-modules`.
  - Blazor (C#) and Nunjucks (markup only) are out of scope; say so.
  - Verify: each library's existing Listbox tests pass unchanged; adapters under 100 lines.
- [x] **P18-T11 Popover API for the menu group** (P16-T4 candidates).
  - Status (2026-10-30): dropdown-menu, split-button, action-group and context-menu are `popover="auto"` in all nine libraries; the triggers name the menu with `command="toggle-popover"` `commandfor` (and `popovertarget`, `aria-controls`), context-menu (no declarative trigger) is shown with `showPopover()` from `open`, and the `toggle` event writes the state back. The APG arrow-key focus code stays. Fallback where `showPopover` is missing: `hidden`, a click toggle, Escape and (where it was there) an outside click, as before. `bin/check-native-primitives` shows the four as `native` (25 of 52).
  - Contract changes: split-button's `menuOpen` and action-group's `overflowOpen` are now bindable (Svelte `$bindable`, Vue `v-model`, Angular `model()`, React `onChange`, Blazor `@bind-`), and the trigger handler can `preventDefault()` to keep the menu as it is; a closed menu is now in the DOM (a closed popover) instead of absent, so the Angular `ContextMenu`/`DropdownMenu` "renders nothing while closed" tests now check it is hidden; Nunjucks `dropdownMenu` and `contextMenu` lost their English `aria-label` defaults ("Menu", "Context menu"), and a closed Nunjucks trigger carries no static `aria-expanded` (as contextual-help).
  - Stubs ported from Svelte: Angular `SplitButton` (was a bare `<button>`) and `ActionGroup` (a bare `<div>`; overflow content is projected with `[overflow]` and shown when `overflowLabel` is set); all four Blazor components (bare `<div>`s), with the APG menu focus code added to `Popover.razor.js` as a `{ menu: true }` option.
  - Tests: Svelte 3,306, React 3,502, Vue 4,023, Angular 2,403, Web Components 3,922, Nunjucks 3,564, Blazor 2,250, Alpine 1,389 (its generator reproduces all twelve overlay and menu components, 0 of 30 files differ); new Popover API and fallback tests per library, each new branch mutation-checked. HTML: the four snippets' wdio specs in Chrome (32 tests, including light dismiss and the fallback with `showPopover` removed). With JavaScript disabled, the HTML snippets and the rendered Nunjucks macros open, close on Escape and light-dismiss in Chromium and WebKit. Blazor Web example: new `/demos/menu-popover` and `e2e/menu-popover.spec.ts` pass in Chromium and WebKit, which shows the interop runs.
  - Not verified: Firefox (it would not launch in this session, including the previously passing `overflow-navigation` spec, so it is the environment); the Nunjucks `contextMenu` root tag (`<ul>` where the contract says `<div>`; left for the tag audit, P10-T12); split-button and action-group menus still carry no `role="menu"` on the panel in most libraries (the consumer's content supplies it), unchanged.
  - dropdown-menu, split-button, action-group and context-menu: the menu panel becomes `popover="auto"`, keeping the APG
    arrow-key focus code; all nine libraries.
  - Verify: tests in every library; `bin/check-native-primitives` shows the four as `native`.
- [x] **P18-T12 The theme-picker `variant="select"` in every catalog** (P16-T4 remainder).
  - Status (2026-10-30): ported to React, Vue, Angular, HTML, Web Components, Nunjucks and Blazor with the Svelte tests' cases (plus a server-rendered `selected` check in React and Nunjucks, and a disabled-later check in HTML and Web Components). Package suites: React 82, Vue 73, Angular 82, HTML 84, Web Components 84, Nunjucks 91, Blazor 58, all passing; `bin/check-port-parity` clean. Nunjucks renders the resolved option `selected`, so the field works with no script; its client's initial-value resolution is now one `resolveInitialTheme` shared by both variants. Angular's root view query became optional (the select variant has no `#rootEl`).
  - e2e: the HTML example's `/demos/theme-select.html` (its CSS is the `@supports (appearance: base-select)` snippet from the Svelte `docs/styling.md`) and `e2e/theme-select.spec.ts` (4 cases, cross-engine), plus the page in the axe list. The example's vendored `assets/js/theme-picker.js` was rebuilt from the HTML package's `dist` the way `bin/sync` does; the existing theme-switching and site-preferences specs pass with it.
  - Measured: Chromium and this WebKit both support `appearance: base-select`, so the "without" path is shown by a case that removes the page's `@supports` stylesheet; Firefox (which lacks it) is the real without-path engine and did not launch in this session, so the spec passes in Chromium and WebKit only here. The SvelteKit app was not used: it pins the published `svelte-theme-picker` 0.2.0, which predates the variant.
  - Port the Svelte prototype to React, Vue, Angular, HTML, Web Components, Nunjucks and Blazor.
  - Add an e2e case in one example app, with and without `appearance: base-select` support.
  - Verify: package tests pass; the e2e passes in Chromium, Firefox and WebKit.
- [x] **P18-T13 Overlay parity gaps found by P18-T6.**
  - Status (2026-10-30): the Nunjucks `drawer` and `sheet` macros take `side` (as `data-side`, default `"left"` and `"right"`, as in Svelte) and, with `slideOutDrawer` (the same defect), no longer default `aria-label` to English ("Drawer", "Sheet"); 5 new tests, suite 3,569. The Web Components `<lily-tour>` is now a non-modal `role="dialog"` with `tabindex="-1"`, `active` (hidden while absent) and Escape-to-close with a `lily-close` event, as Svelte's `Tour` (its old "no role" test is replaced; story shows it active); suite 3,924. The Alpine `lilyTour` root carries `role="dialog"` and `tabindex="-1"`; generator updated, regeneration differs in 0 files, suite 1,389. The `tour` native-platform note records it.
  - The Nunjucks drawer and sheet macros gain a `side` param and lose their English default labels (internationalization
    rule).
  - The Web Components and Alpine `tour` become `role="dialog"` (non-modal), like Svelte.
  - Verify: tests in both libraries; no English default left in those macros.

## Phase 19 — Maintenance sweep follow-ups (2026-10-30)

Source: the 2026-10-30 sweep (dependencies, Dependabot, spec, AGENTS, docs, llms files, skills, the docs site). Done in
the sweep: the 14 Dependabot PRs' 92 bumps applied locally in 78 directories (lockfiles pass a frozen install, every
touched package's tests pass; one alpine-headless test fixed for jsdom 30) and the PRs closed with a comment; the 25
low `deepmerge` alerts dismissed as tolerable risk (no patched release; build tooling only); this repo's notifications
marked read; AGENTS/, llms files, the 27 skills, spec/, tasks.md, docs, the site's pages and llms files brought up to
date (see CHANGELOG 2026-10-30).

- [x] **P19-T1 Retranslate the site's help page and helpers tutorial.** The English pages now describe eleven pickers and
      a picker-bar of up to seven; the 63 translations still say eight / seven / five, and the help page's list needs
      three more items (menu, settings, time-zone), which the translation-structure check blocks until every language
      has them.
      Verify: `bin/check-site-page-translations` passes with the new list items in all 63 languages.
      _(2026-10-30: done, as machine translations like the rest of the site, unreviewed. The English page names menu,
      settings and time-zone in the lead paragraph rather than as list items, so no list grew. All 63 help pages: the
      lead paragraph (eleven pickers, a panel of your own content, the opt-in native select, the three pickers by name).
      All 63 helpers tutorials: the tagline (eleven, up to seven), Web Components in the framework list, and the
      picker-bar's link-picker and time-zone-picker. `bin/check-site-page-translations` passes.)_
      _(Also 2026-10-30, the e2e check the sweep left open: all eight example apps' full suites pass in Chromium and
      WebKit (37 load timeouts in HTML and Blazor pass on rerun). Found: the Alpine Gantt milestone label failed axe
      contrast, fixed in the 57 themes; an Alpine test pinned the catalog at 571. Firefox remains unverified here.)_
- [x] **P19-T2 Fix the svelte-check errors that predate the sweep.** `lily-design-system-svelte-data-grid`: 4 errors
      ("Cannot find name 'process'" in `playwright.config.ts`). `lily-design-system-svelte-sveltekit-examples`: 587
      errors and 35 warnings (missing `@storybook/addon-svelte-csf` types in `*.stories.svelte`, required props missing
      in `src/routes/dialog-flow` and `src/routes/timeline-and-cards`).
      Verify: `pnpm run check` reports 0 errors in both.
      _(2026-10-30: done. `svelte-data-grid` excludes `playwright.config.ts` from its type check, as the other helpers do. `svelte-sveltekit-examples` excludes the Storybook stories it copies from `svelte-headless` (the app does not install Storybook; the headless library excludes them the same way); the 4 remaining errors were real page defects, now fixed: `/dialog-flow`'s AlertDialog had no `title`, and `/timeline-and-cards`' ReviewDate, Footnote and Timer lacked their required `label`/`datetime`/`id`. The 16 warnings are gone too: the `/tabbed-interface` tree items carry `aria-selected`, and the focusable `<pre>` code blocks carry a `svelte-ignore` with the axe reason. Both packages: 0 errors, 0 warnings. The app's accessibility and component e2e for those pages pass in Chromium (52).)_
- [x] **P19-T3 Production builds after the dependency bumps.** The sweep ran unit tests and type checks only, with
      TypeScript 7, `@types/node` 26, jsdom 30 and vitest 5 in some packages. Run each touched package's `build` and the
      example apps' builds (`vite build`, `next build`, `nuxt build`, `ng build`) and their Playwright suites.
      Verify: every build and e2e suite passes, or each failure is fixed.
      _(2026-10-30: 75 of the 78 bumped directories have a `build` script; 69 built cleanly. The 6 Alpine helpers failed on TypeScript 7 (PR #340): `tsup --dts` calls the TypeScript compiler API, which TypeScript 7 lacks; adding `@typescript/typescript6` fixed `rollup-plugin-dts` but not `tsup` itself. They are back on TypeScript ^5.9.3 (build, tests, check and frozen install pass) and `.github/dependabot.yml` ignores TypeScript majors for them, with the reason. The TypeScript 7 headless packages (`alpine-headless`, `html-headless`, `nunjucks-headless`) have no build. Not run: the example apps' full Playwright suites in all engines.)_
- [x] **P19-T4 Smaller defects the sweep found.** `components/chat-list-item/index.md` documents a `current` prop the
      Svelte and React components lack (also P14-T5); CHANGELOG has no entry for the 2026-10-24 markdown-editor,
      org-editor and time-zone-picker release; Alpine is not covered by `bin/check-coverage`, `bin/check-class-names`,
      `bin/publish-headless` or `bin/smoke-packages`; the Blazor headless `index.md` key-handling count predates the
      dialog and menu interop (re-measure); several topic specs lack Acceptance criteria and Related sections
      (`date-time-picker`, `dependabot`, `headless-improvements`, `node-current-version`).
      Verify: each item fixed or recorded as a decision.

      _(2026-10-30: `chat-list-item` done: `current` (aria-current="true") added in Svelte, React, Vue, Angular, Blazor and Nunjucks, documented for the HTML and Alpine snippets, with a test in each; the Svelte `ChatListItem` and `ChatList` also rendered `<div>` where the contract says `<li>` and `<ol>` (the other libraries were right), now fixed. The rest of this item is open.)_

      _(2026-10-30: closed. CHANGELOG has a 2026-10-24 entry for the markdown editor, Org editor and time-zone picker (versions checked
      on npm and NuGet). Alpine is in `bin/check-class-names` (607/607) and `bin/check-coverage` (all files present; its 29 key-test
      gaps join the shrink-only allow-list, 289 in all); `publish-headless` and `smoke-packages` stay without it until Alpine is
      published. The Blazor headless `index.md` now names the 15 components with custom key handling (was "about 5"). Thirteen
      topic specs gained Acceptance criteria and Related topics, each criterion measured (`history` is a dated record and has none).
      Found while doing it: four CI jobs and the publish workflow still set up Node 22 against every package's `engines.node >=26`;
      now 26. The lockfiles the sweep regenerated with pnpm 12 keep `lockfileVersion 9.0`, which CI's pnpm 11 reads.)_

## Phase 20 — Investigate a SolidJS port (2026-10-30)

Plan: [plan.md § Phase 20](plan.md#phase-20--investigate-a-solidjs-port-2026-10-30).

- [x] **P20-T1 Investigate porting Lily to SolidJS, as a peer of Svelte, React, Vue and the others.** Assess fit
      (rest-props via `splitProps`, `class` hooks, bindable state, SolidStart SSR, Popover API and `showModal()`, the
      shared modules), spike a sample ported from the React headless library (a container, a form control, `Listbox`,
      `Dialog`, the `DataTable` parts, one picker) with `@solidjs/testing-library` tests, estimate the full and
      recurring cost, and compare with Web Components as the route for Solid users.
      Verify: a recommendation (port, partial port or decline) with the spike's measurements recorded in
      `spec/frameworks`, and a follow-up task for whichever is chosen.
      _(2026-10-31: done. Decline a full port for now; Solid apps use the Web Components catalog. Five components ported from React: about 30 percent fewer lines (202 against 283), 41 of 42 React tests pass after mechanical edits, SSR renders, a Solid app drives the Web Components catalog. Measurements in `spec/frameworks`.)_
- [x] **P20-T2 A SolidJS recipe for the Web Components catalog.** Typings for the `lily-*` elements in Solid's JSX
      (`JSX.IntrinsicElements`), the `attr:` and `prop:` rules for each kind of attribute, and one tested example
      (a form with a tooltip and a dialog) in the Web Components helpers or the docs site.
      Done 2026-11-01: `solid.d.ts` (exported as `./solid`; a `lily-${string}` index signature, so not per-element attribute checking), the rules in the Web Components `index.md`, and `recipes/solid/`.
      Verify: the example builds with the typings and its test passes; `bin/test` is unaffected.

## Phase 21 — Visual identity principles (2026-11-01)

Plan: [plan.md § Phase 21](plan.md#phase-21--visual-identity-principles-2026-11-01). Topic:
[spec/visual-identity](spec/visual-identity/index.md).

- [x] **P21-T1 `AGENTS/visual-identity.md`.** The identity policy: headless carries no identity; a theme is an identity as
      tokens; no logo, crest or restricted typeface; upstream named and "not affiliated"; using a public-sector theme does not
      permit presenting a service as that body; the adopter supplies marks, fonts and imagery. Import it from `AGENTS.md`,
      sync with `bin/sync`.
      Verify: `bin/test` fails when the file or its topic is missing; `bin/check-links` passes.
      _(2026-11-01: done. The file, the `AGENTS.md` import and the `bin/test` check; synced to the subprojects.)_
- [x] **P21-T2 Brand overlay.** A documented overlay stylesheet (at most about twenty tokens, scoped by `[data-brand]`)
      that composes with `[data-theme]` and the theme-picker, one worked example, and `bin/check-theme --overlay`. Reuse the
      format the theme generator of `spec/daisyui-lessons` item 3 will emit.
      Verify: the example overlay passes; an overlay setting an undocumented token or a content pair under 4.5:1 fails.
      _(2026-11-01: done. `brand-overlays/` at the repository root (not in `themes/`, which `bin/sync` copies into every app), `brand-overlays/example.css`, and `bin/check-theme --overlay` in `bin/test`: one rule, the documented tokens only, at most twenty declarations, pairs set together and at least 4.5:1, a font stack ending in a generic family. Shown in Chromium: the overlay overrides the light theme and removing `data-brand` restores it; a deliberately bad overlay fails six ways. Not done: the theme generator of daisyui-lessons item 3 does not exist yet, so nothing emits this format; the theme-picker does not manage `data-brand`.)_
- [x] **P21-T3 `--lily-brand` and `--lily-on-brand`.** Optional decorative brand colour and its text colour, defaulting to
      `--color-primary` and `--color-primary-content`, in the shared theme section of all 63 themes; document the
      lightness-shift derivation.
      Verify: `bin/check-theme` pins the section, checks the pair at 4.5:1, and fails a rule that uses `--lily-brand` as text.
      _(2026-11-01: done. The "Brand colour" section is in all 63 themes and pinned; `check-theme` rule 15 fails `--lily-brand` in a text, border, outline, fill or stroke property and fails a theme whose defaults are not the primary pair (shown to bite on a temporary rule). The 4.5:1 check on an adopter's own pair belongs to the overlay check, P21-T2; the defaults are the primary pair, which `--contrast` reports. No component uses the tokens yet.)_
- [x] **P21-T4 Logo slot composition.** In `AGENTS/components.md` and the topic: a home-linked logo in the header with
      `--lily-logo-clear-space` and `--lily-logo-min-size` set per theme (unset allowed), accessible name rules, and the
      logotype contrast exemption. No component, no bundled logo.
      Verify: an example page in one app passes axe and its e2e; the Welsh text-expansion sweep still passes.
      _(2026-11-01: done. A pinned "Logo slot" section in all 63 themes (`[data-lily-logo]`, padding from `--lily-logo-clear-space`, `min-inline-size` from `--lily-logo-min-size`, both unset by default), the Logo slot pattern in `AGENTS/components.md`, and `pages/logo-slot.html` in the HTML examples app with a two-test spec and the page added to the axe and responsive route lists. Chromium: logo-slot, accessibility and responsive specs pass (115). The Welsh text-expansion sweep is in the responsive spec, which covers the other routes, not this page. Not run: Firefox and WebKit.)_
- [x] **P21-T5 Typeface licence audit.** A `font_licence` column in `themes/references.tsv` for each theme's first named
      family (open, system, licensed and not shipped, unknown), and a `bin/check-theme` rule that every
      `--lily-font-body-latin` ends in a generic family.
      Verify: all 63 rows filled, unknowns marked unknown; the rule fails a stack with no generic family.
      _(2026-11-01: done, as a new `themes/fonts.tsv` (a column in `references.tsv` would cover only its 14 public-sector rows). 57 themes start with a system font; six name a font they do not ship: Inter (twice), Noto Sans, Noto Sans JP and Public Sans are recorded as SIL OFL 1.1, status unverified (from general knowledge, licence files not read); Rawline (gov.br) is unknown (no licence found). `check-theme` fails a missing, extra or mismatched row, a system/named kind that disagrees with the stack, and a stack not ending in a generic family. No NHS theme names Frutiger.)_
- [x] **P21-T6 Icon contract check.** Record the picker icon style (one `viewBox`, stroke width, round caps,
      `currentColor`, `aria-hidden`) in `AGENTS/visual-identity.md` and check every bundled picker icon against it.
      Verify: a check fails an icon with a different `viewBox` or a fixed colour.
      _(2026-11-01: done. `bin/check-picker-icons` (in `bin/test`) reads the source of every `*-picker` package, JSX/templates and `createElementNS` code alike, and checks all 80 icons (ten pickers in eight catalogs): `viewBox`, `aria-hidden`, `stroke="currentColor"`, `stroke-width` 1.6, round caps and joins, `rem` size. Shown to fail on a changed `viewBox`. `date-time-picker` is exempt (a Unicode glyph).)_
- [x] **P21-T7 `theme-color` follows the theme.** Optional `themeColor` behaviour in the eight `theme-picker` catalogs:
      sets `<meta name="theme-color">` from `--lily-brand` on apply, off by default, idempotent. Needs P21-T3.
      Verify: a test per catalog sets and updates the tag and does nothing on an unchanged value.
      _(2026-11-01: done in all eight catalogs. `shared/theme-color.ts` (+ test, 5 cases) is synced into the Svelte, React, Vue, Angular, Web Components and HTML pickers and, types stripped, the Nunjucks one; each picker gains `themeColor` (`theme-color`, `data-lily-theme-picker-theme-color`) and three tests (off by default, on after the stylesheet's `load`, no `--lily-brand` leaves the tag); Blazor repeats the steps in its apply script with two tests (61 pass). Shown to bite in Svelte by disabling the call. Checked in Chromium on 2026-11-01 with the HTML picker's rebuilt `dist` (a temporary spec, not kept): switching `dark` and `light` rewrote the tag to each theme's `--lily-brand`. The value is the theme's own `oklch(...)` string; whether a given browser honours `oklch()` in `theme-color` was not tested, so an adopter who needs a hex sets `--lily-brand` to one. Not done: the example apps do not turn it on, `picker-bar` does not pass it through, Firefox and WebKit.)_
- [x] **P21-T8 Identity change log.** Dated identity-change notes in `themes/references.tsv`, surfaced on each theme's docs
      page, and reported by `bin/check-theme-references`.
      Verify: the 2026-10-29 NHS.UK re-baseline appears as the first entry.
      _(2026-11-01: done, in part. `themes/identity-changes.tsv` (theme, date, kind, change, source; kinds created, re-baselined, identity-change) holds 15 entries for the 14 public-sector themes, built only from what `references.tsv` and the git history already record; `bin/check-theme-references` validates it (`--offline` runs in `bin/test`) and prints each theme's latest alignment, warning for a theme with none. There is no per-theme docs page to put "Identity last aligned" on, so the report and `spec/theme` carry it; a site page is not built.)_

## Phase 22 — Lessons topics triaged into tasks (2026-11-02)

Plan: [plan.md § Phase 22](plan.md#phase-22--lessons-topics-triaged-into-tasks-2026-11-02). Source topics:
[bootstrap-lessons](spec/lessons/bootstrap/index.md), [daisyui-lessons](spec/lessons/daisyui/index.md),
[shardsui-lessons](spec/lessons/shardsui/index.md), [coss-ui-lessons](spec/lessons/coss-ui/index.md). Items marked
"maintainer decision" are decisions first and build tasks only if adopted. P22-T20 can start now.

- [x] **P22-T1 Component-scoped CSS variables (pilot).** Bootstrap 1. Documented per-component variables on the base class under `:where(...)`, defaulting to `--lily-*` tokens, for `button`, `alert`, `card`, `table`, `dialog` first; listed in each `AGENTS.md` Styles section; `bin/check-theme` fails a theme that lacks one.
      _(Done 2026-11-19: all 63 themes expose the pilot variables on the five exact base classes and consume them with
      the previous values as fallbacks, preserving practitioner density and the NHS Wales variants. Rule 18 checks every
      declaration, Lily-token default and use. The canonical component docs list the variables, the theme spec records
      the scope, and the HTML example's Chromium test changes one button's background and text through inline custom
      properties.)_
      Verify: `bin/check-theme` passes for the five; a test restyles one button with an inline variable.
- [x] **P22-T2 No-flash head snippet for the theme.** _(2026-11-02: done. The HTML app already had `assets/js/theme-boot.js`; the snippet is now documented in `spec/theme-picker` with `prefers-color-scheme`, and `e2e/no-flash-theme.spec.ts` (3 tests, which fail without the script) blocks the picker script and asserts the stored theme is applied. Whether the Nunjucks and Alpine static apps should adopt it is not decided; the framework apps load themes through the framework.)_ Bootstrap 2a. Document the snippet (stored slug, else `prefers-color-scheme`, set `data-theme` before body) in theme-picker and theme; find which catalogs (HTML, Nunjucks likely) need it.
      Verify: An e2e test loads a page with a stored dark theme and asserts the first paint carries it.
- [ ] **P22-T3 Decide the paired, cancelable event convention (maintainer decision).** Bootstrap 3. `lily:open`/`lily:close` (cancelable) and `lily:opened`/`lily:closed`, old names kept as aliases one minor release. Touches every openable component in three DOM-event catalogs, so decide before building.
      Verify: A recorded decision in `spec/headless`; if adopted, a conformance test per interactive component.
- [ ] **P22-T4 `open()` / `close()` / `toggle()` on openable elements.** Bootstrap 4. HTML, Alpine and Web Components. Depends on P22-T3. State changes are synchronous; document that.
      Verify: One test per catalog calls each method and asserts ARIA and events.
- [x] **P22-T5 Known limitations section in every component doc.** Bootstrap 5a. Mandatory section in `AGENTS.md` and `index.md`, "none known" allowed. Seed it from daisyUI 10 (disabled links and look-alikes, P22-T21).
      _(Done 2026-11-19: all 1,322 canonical documents for 661 components have exactly one non-empty Known limitations
      section; components with no recorded limitation say “None known.” `bin/check-known-limitations` derives the
      catalog from `components.tsv`, rejects missing, duplicate or empty sections, and runs in `bin/test`. The docs-site
      pages and Markdown hand-off copies are regenerated and drift-checked.)_
      Verify: `bin/test` fails when a component doc lacks the section.
- [x] **P22-T6 Publish the theme contrast table.** Bootstrap 5b. `bin/check-theme --contrast` as a docs-site table, per theme, AA and AAA per pair. Zero AA failures now (P10-T10 closed 2026-11-02); 282 pairs miss AAA and must be shown as such. _(2026-11-07: `bin/generate-theme-contrast` writes `docs/theme-contrast.md` and the site's `/theme-contrast` page from `themes/*.css`, with `bin/check-theme`'s own colour maths, and `--check` runs in `bin/test`. 756 pairs in 63 themes: all meet AA, 487 meet AAA, 269 miss it (not 282: the themes changed since), and 3 themes meet AAA in every pair. A ratio with a colour outside sRGB is marked approximate.)_
      Verify: The page is generated and drift-checked; `bin/check-links` passes.
- [x] **P22-T7 Task-shaped agent skills.** Bootstrap 6. `install`, `add-component`, `theme`, `migrate-from-bootstrap`. The `skills add` install line and any registry listing are outward-facing: maintainer go-ahead first (see P22-T28). _(Done 2026-11-19: four root skill packages provide concrete cross-framework playbooks, each with discriminating trigger text, its own spec, and full subproject treatment. `bin/sync-special-files` recognises their intentional non-`-skill` task names. The agent-skills topic lists all four. No registry listing or `skills add` availability claim was made.)_
      Verify: The agent-skills topic lists each; `bin/check-links` passes.
- [x] **P22-T8 `MIGRATING-FROM-BOOTSTRAP.md` and a site page.** Bootstrap 7. Bootstrap component or class to Lily slug, differences that matter, a worked conversion; the mapping generated so it cannot name a missing slug. _(Done 2026-11-19: the canonical 29-row mapping lives in `docs/migrating/bootstrap.tsv`; `bin/generate-bootstrap-migration` validates every Lily slug against `components-categories.tsv`, writes the root guide and `/migrating/from-bootstrap/` site table, and runs with `--check` in `bin/test`. Both guides explain the no-CSS, no-utility, consumer-text differences, show a sign-in-card conversion, and set an accessibility-preserving migration order.)_
      Verify: Every slug in the table exists.
- [x] **P22-T9 Validation styling with `:user-invalid` (covers Bootstrap 8, daisyUI 5, coss 5).** In `field`, `error-message` and the 63 themes style invalid state with `:user-invalid` and `[aria-invalid="true"]`; document the flow and the submit-time summary and focus move. First confirm the browser-support floor; keep a `data-validated` fallback only if it is below the floor. Headless ships no rules. _(2026-11-02: done for the themes. All 63 style `:user-invalid` beside `[aria-invalid="true"]`; floor check: `:user-invalid` is Baseline 2023, older than the anchor positioning already required, so no `data-validated` fallback. Documented in `AGENTS/theme.md` "Invalid state". E2E in the HTML app only (`e2e/user-invalid.spec.ts`, Chromium); the 15 field recipes wait on P22-T27, and the submit-time summary and focus move are not built.)_
      Verify: An e2e test: a required empty field is not invalid on load, is after blur, and a server-rendered `aria-invalid` field is.
- [x] **P22-T10 Focus-ring contract.** Bootstrap 9a. Document width, offset, colour and a high-contrast fallback with the WCAG 2.2 criterion each meets; add the focus-ring pair to the contrast check. _(2026-11-07: the contract is in [spec/theme](spec/theme/index.md#focus-ring-contract-2026-11-07-tasksmd-p22-t10) and `AGENTS/theme.md`, each part with its criterion. Writing it found a defect in all 63 themes: file-tree items and a picker's keyboard cursor had `outline: var(--lily-focus-ring)`, a colour alone, which resets the style to `none`, so neither had a ring; the Nunjucks app's CSS hid it on its own pages. It is `2px solid` now, and `e2e/focus-visible.spec.ts` fails without it, under each theme alone. `bin/check-theme --contrast` reports the ring against both page surfaces at 3:1, report only: 27 of 126 pairs miss it, in 14 themes. Follow-up, a maintainer decision because it changes identities: P22-T10a.)_

- [x] **P22-T10a Focus rings below 3:1 in 14 themes (maintainer decision).** `acid`, `black`, `bumblebee`, `business`, `cmyk`, `cupcake`, `cyberpunk`, `emerald`, `garden`, `pastel`, `retro`, `wireframe` and the two NHS Wales themes: the ring takes a primary colour too close to the page, and NHS Wales's yellow ring is 1.2:1 on white around a control that is not a button or link. Options: a ring mixed toward `--color-base-content` until it reaches 3:1, a two-tone ring (a dark inner shadow, as GOV.UK draws its input focus), or the upstream colour kept with a recorded reason. Verify: `bin/check-theme --contrast` reports no ring below 3:1, and then gates it. _(2026-11-08, maintainer's decision: the 12 general-purpose themes mix the ring toward `--color-base-content`, keeping 45% to 90% of the primary, until it reaches 3:1 on both page surfaces; the two NHS Wales themes keep DHCW's yellow and draw a 2px dark inner line, `--lily-focus-ring-inner`, as GOV.UK draws a focused input. No ring is below 3:1, and `bin/check-theme --contrast --gate` in `bin/test` now fails on one, which it does when `cupcake`'s old ring is put back. Rule 16 fails a colour-only `outline`. `e2e/focus-visible.spec.ts` checks a focused input's ring in each theme, and the inner line in NHS Wales, failing without it.)_
      Verify: `bin/check-theme --contrast` includes the pair.
- [x] **P22-T10b Theme state selectors that match nothing.** _(2026-11-08: found while explaining `status-tag`. The themes coloured components through `data-*` attributes no catalog rendered, so the colours never applied: `.alert[data-severity]` where every catalog renders `data-type`; `.care-card[data-urgency]` with `primary` where the contract has `data-type` and `immediate`; `.status-light[data-status]` with `success` and the rest where every catalog renders `data-variant` with `positive`, `notice`, `negative` and `informative`; `.red-amber-green-view[data-status]` and `.red-amber-green-picker-button[data-status]` where the button renders `data-value` and the view rendered nothing; and a dead `.gantt-table-td[data-state="bar"]` rule. All 63 themes now target the attribute and values Svelte and the contract give. The ports catch up: Blazor `alert` and `care-card` take `Type`, `status-light` takes `Variant`, and `red-amber-green-view` takes `Value`, each with a bUnit test; `red-amber-green-view` renders `data-value` in every catalog, tested in Svelte, React and Vue; Nunjucks `alert` takes `type`, `care-card` takes `type` (its old `urgency` still works, `emergency` meaning `immediate`), and the RAG macros render `data-value`; the HTML and Alpine snippets carry the attributes. `bin/check-theme` rule 17 fails a theme selector whose `data-*` attribute neither the owning Svelte component nor a Svelte helper renders, and fails when the old `data-severity` is put back. Its exceptions, each with a reason: `status-tag`, until P22-T32 decides its prop, and the NHS Wales themes' documented `data-tone` variants, which the consumer sets by hand.)_

- [x] _*P22-T10c Ports render the data-* attributes Svelte renders._* _(2026-11-08: the ARIA baseline compares roles and `aria-*`, not `data-*`, so the state a theme or consumer CSS reads could go missing unseen; that is how Blazor and HTML lacked the `data-type` behind P22-T10b. `bin/check-port-data-attributes`, in `bin/test`, compares every `data-*` attribute in each Svelte component's markup with the eight ports' source: React, Vue and Web Components had none missing; Angular 5, Blazor 29, HTML 22, Nunjucks 17, Alpine 23, 96 in all. 70 are now rendered: the fixed `data-recommendation` on `do-list-item` and `dont-list-item` and the `medical-banner-box` family's `data-context` and `data-type`; HTML and Alpine snippets carrying `data-type`, `data-value`, `data-active`, `data-required`, `data-checked`, `data-file-count` and `data-max`; Nunjucks `badge`, `banner` and `medical-banner` taking `type`, `beach-ball` `active`, `field` `required`, `file-upload` `fileCount`, `task-list-item` `checked` and `disabled`, with `timer-button` and `clipboard-copy-button` rendering their starting state; and 14 Blazor parameters, among them `Badge.Type`, the list items' `Current`, `FlexStack.Direction` and `InfoState.Level`. 26 stay listed, each with a reason, in a list that may only shrink: states a static snippet does not show, Blazor ports whose attribute comes from logic not yet ported (`character-counter`, `container-with-fluid-width`, the rating views, `watermark`), and `status-tag`, until P22-T32. It reads source: it finds a missing attribute, not a wrong value. Follow-up, the same day: four Blazor stubs that took only content now port Svelte's behaviour: `CharacterCounter` (`Count`, `Max`, the numbers alone or the consumer's words, `data-count` / `-max` / `-remaining` / `-over-limit`), `FiveStarRatingView` and `FiveFaceRatingView` (`Value`, five stars with `data-filled`, `Labels`), `Watermark` (`Text`, `ImageUrl`, `Gap`, `Rotate`, the overlay) and `ContainerWithFluidWidth` (`PaddingInline`). Their content still wins when given, so existing callers keep working. 16 gaps stay listed.)_

- [x] **P25-T21 Nunjucks `character-counter` builds English text.** _(2026-11-08: the macro wrote `"{n} of {max} characters"` itself. It now shows the numbers alone, `12 / 200`, as Svelte does, and takes the consumer's words as `text`; it renders `data-count`, `data-max`, `data-remaining` and `data-over-limit`, and accepts Svelte's `count` and `max`. The old tests asserted the English string, so they passed the defect; they now assert the numbers, the consumer's text and the state attributes. `bin/check-worldwide` does not look for built strings, which is how it slipped through.)_

- [x] **P25-T22 Built English in `tour-list-item` and `file-upload`.** _(2026-11-08, found by searching every catalog for template strings around English words after P25-T21: `tour-list-item` named a step `"{label} (Step N of M)"` in Svelte, React, Vue and Web Components, and `file-upload` announced `"N file(s) selected"`, with English plural logic, in Svelte, React, Vue and Web Components. Angular and Blazor had already fixed both and named the Svelte English as the gap. Svelte, React, Vue and Web Components now take Angular's API: `stepTemplate` (`step-template`), with `{label}`, `{step}` and `{total}` filled in, and `selectedLabel(count)` (a property on the Web Components element). Without them the step's name is `label` and the status stays empty. Each catalog has a test that no English appears, and the file-upload tests were shown to fail against the old code. Vue's `stepNumber` and `totalSteps` were wrongly required, and are optional as in Svelte. A check for built English is still missing: `bin/check-worldwide` reads defaults, not template strings.)_

- [x] **P25-T24 A check for built English, and the counters' English default.** _(2026-11-08: `bin/check-worldwide` catches an English default but not a component that builds the words itself, which is how P25-T21 and P25-T22 shipped. `bin/check-built-english`, in `bin/test`, reads every headless catalog's component source and reports template strings and Nunjucks concatenations holding an English interface word, `=== 1 ? "word"` plural switches, and interface words in markup next to a value. On `main` it finds exactly the known defects and no false positives: `tour-list-item` and `file-upload` (P25-T22), the Nunjucks `character-counter` (P25-T21), and a new one, `text-area-input-with-character-counter`, whose `counterTemplate` defaulted to `"{count} of {max} characters"` in Svelte, React, Vue, Web Components and HTML, and whose Nunjucks macro wrote that English into its markup. All six now default to `"{count} / {max}"`, the numbers alone, and Nunjucks takes `counterTemplate`; Angular and Blazor already required it. Its word list is short and deliberate, so it finds the common shapes, not every one. A fourth kind followed the same day: a plain string holding a `{placeholder}` and an interface word, a template default such as `"{count} of {max} characters"`, which `bin/check-worldwide` misses because it does not start with a capital; on `main` it finds exactly the five counter defaults, HTML's among them. Merged with #364 the same day: the Nunjucks `character-counter` entries left the allow-list, which is now empty, and an empty Nunjucks literal (`value ~ ""`) no longer crashes the check.)_

- [x] **P25-T23 Checks misread a `/*` inside a line comment.** _(2026-11-08, found while making #365: `bin/check-class-names`, `bin/check-html-tags`, `bin/check-port-parity` and `bin/check-port-logic` removed `/* … */` comments before `//` ones, so the `/*` in a usage note such as `accept="image/*"` opened a "comment" that ran to the next `*/` and hid the real code between. A doc comment added to the Web Components `file-upload` made `bin/check-class-names` report its class hook missing; on the same file the fixed check passes. All four now drop line comments first. `bin/check-port-logic` then compared 1,601 Svelte props, not 1,591, and found two it had never seen: Svelte `file-input`'s `accept` and `multiple`, hidden by `image/*` in its usage note, which Angular lacked. Angular `file-input` now has both, with tests. `bin/check-worldwide` had the same order and now blanks line comments first too; on a usage note followed by `const currency = "USD"`, the old version hid the default and the new one finds it.)_

- [x] **P25-T25 `toggle-button` is a toggle button, not a switch.** _(2026-11-09, the maintainer's decision: `aria-pressed` on a native `<button>`, the WAI-ARIA toggle button pattern, and no `role`. The contract and seven catalogs (Svelte, React, Vue, Angular, Blazor, HTML, Web Components) gave it `role="switch"` and `aria-checked`, so it rendered exactly what `switch-button` renders, and the themes, which style `.toggle-button[aria-pressed]`, never applied their unpressed look; Nunjucks and Alpine already rendered `aria-pressed`. All nine now agree, `shared/aria-baseline.json` records no role and `aria-pressed`, and the Nunjucks allow-list loses its two entries for it. `switch-button` keeps `role="switch"` for on/off settings; the themes' stray `.switch-button[aria-pressed="true"]`, which a switch never renders, is gone from all 63. The tests that asserted `role="switch"` now assert that no role is set, so a return to the switch fails.)_
- [x] **P25-T26 List items carry no `label`.** _(2026-11-09, from the last three `bin/check-port-logic.allow.json` entries that were not naming differences: Svelte declared a `label` on `description-list-item`, `document-list-item` and `section-list-item` and rendered nothing, while React, Vue, Blazor, HTML, Web Components, Nunjucks and Alpine put it on the root as `aria-label`, which on an `<li>` replaces the link text it holds and on a `<div>` names a generic element. No catalog has it now, and tests in React, Vue, Blazor and Nunjucks fail if it returns. Vue and Web Components `section-list-item` gained `current` (`data-current`). The `description-list-item` and `document-list-item` contracts listed props no catalog ever had; they now describe the children.)_ Verify: `grep -n label` in the nine ports of the three finds no prop.
- [x] **P25-T27 Seven components agree on their root element.** _(2026-11-09, the maintainer's decision on seven components whose contract and Svelte disagreed, so the catalogs split: `mutually-exclusive` is a `<fieldset>`, `video-player` a `<figure>`, `accordion-list` an `<ol>` of `<li>` items each holding a `<details>`, `address-input` a `<div role="group">` of the consumer's fields (a documented exception to the `-input` suffix rule), `call-to-action` the `<a>` or `<button>` itself, and `card` and `panel` a `<div>`, a named group when labelled, so a page of them does not flood the landmark list. All nine catalogs render the contract's root, and 54 allow-list entries are gone: 35 in `bin/check-html-tags.allow.json`, 8 in `bin/check-aria-baseline.allow.json`, and 11 in the Angular, Nunjucks and Web Components ARIA baselines.)_ Verify: `bin/check-html-tags` lists none of the seven.
- [x] **P25-T28 `mutually-exclusive` does what its contract says.** The contract describes a group that unchecks the other checkboxes when one is checked, with a bindable `value` and `onChange`; Svelte and every port render only the `<fieldset>`, so the constraint is the consumer's. Either implement it (Svelte first) or reword the contract as a labelled container. Verify: a test checks one box, then another, and finds only the second checked; or the contract lists no `value`. _(2026-11-09: neither. The maintainer's decision: delete the component. Its name described a rule, not a thing; the rule, checkboxes that uncheck each other, is not an APG pattern and is not announced when it happens; and the `<fieldset>` it rendered is `fieldset`. Removed from all nine catalogs, the eight example apps, the docs site, the 63 themes and the CSS template; the catalog is 608 and Web Components 573.)_

- [x] **P25-T29 Twelve more components agree on their root element.** Where Svelte and the contract disagreed (`bin/check-html-tags.allow.json`, "unreviewed"), the maintainer took the recommendations: the contract follows Svelte for `document-list` and `section-list` (`<ul>`), `error-message` and `hint` (`<p>`), `avatar` and `measurement-unit-view` (`<span>`), `timer` (`<time role="timer">`) and the two callouts (`<aside role="note">`, `role="alert"`); the code changes for `care-card` (`<div role="group">`, not a `<section>` region), `image` (a bare `<img>`, no `caption`) and `footnote` (`<span role="note">`, not named by its id). Verify: `bin/check-html-tags` passes with 51 entries, none for these twelve. _(2026-11-09: done; `caption` and `editable` left for their own look.)_
- [x] **P25-T30 `editable` is a `<div>` holding a native button.** Its contract said `<div>`, but every catalog rendered the
      element itself as the root, a `<span role="button">` while viewing and an `<input>` while editing, so the root changed with
      the mode: seven `bin/check-html-tags.allow.json` entries, "unreviewed" since 2026-10-31. _(2026-11-10, maintainer's decision:
      a stable `<div class="editable">` root holding a native `<button type="button" class="editable-button">` in display mode and
      the `<input class="editable-input">` in edit mode, in all nine catalogs. The button brings focus, Enter and Space, so the
      custom keys and `role="button"` are gone; disabled is the button's `disabled`. Focus now moves to the field on edit and
      back to the button after, which Svelte, React, Vue and Angular did not do. The class and passed-through attributes stay on
      the root in both modes. Nunjucks was a `contenteditable` `<span role="textbox">`, and its Eleventy page put the macro in
      a `<p>`; both follow the contract now, and `widget-init.js` swaps the two elements. Breaking: the root and the view element
      change. The allow-list is down to the three `listbox` entries, and one ARIA baseline allow-list entry is gone.)_
      Verify: `bin/check-html-tags` lists no `editable` entry, and each catalog tests the root, the button and the focus moves.

- [x] **P22-T11 Whole-card link recipe.** Bootstrap 9b. One `<a>` in the heading whose `::after` covers the card; nested links and buttons stay above it. Needs the recipes layer (P22-T27).
      Verify: A recipe test asserts one link and a visible focus indicator. _(2026-11-21: done. `recipes/card/whole-card-link.html`, and a "Whole-card link" section shared verbatim by all 63 themes and pinned by `bin/check-theme`: the link marked `data-lily-card-link` stretches its target over the `card`, other controls stay above it, and the card draws the focus ring. `pages/whole-card-link.html` in the HTML examples app, with `e2e/whole-card-link.spec.ts` in three browsers (one link, the text is its target and the button its own, a 2px ring on keyboard focus); the two theme tests fail without the section.)_
- [~] **P22-T12 Starters and an Optimize page.** _(Optimize page done 2026-11-19: `/optimize/` distinguishes installed footprint from application bundle cost, publishes the dated sizes from `BENCHMARKS.md`, explains named imports, package formats, one-theme loading, reproducible production measurement, and exact pre-1.0 pins. It explicitly does not claim the realistic bundle measurements the benchmark backlog has not produced. Still open: buildable minimal starters for each framework family.)_ Bootstrap 10a and 10c: one minimal starter per framework family (about ten files); an Optimize page with sizes from `BENCHMARKS.md`. The version switcher (10b) is deferred until a 1.0 is cut.
  Verify: Each starter builds in CI.
- [ ] **P22-T13 Decide token-only themes on `[data-theme]` with one shared component sheet (maintainer decision).** daisyUI 1. Largest item: splits all 63 themes (component section is byte-identical across them), enables nested themes and a mode axis (Bootstrap 2b). Test the listed risks first (`color-scheme` on a subtree, default cascade, anchor-positioned popups, `bin/sync` copies); keep a standalone build for one minor release.
      Verify: A recorded decision; if adopted, `bin/check-theme` asserts the shared sheet and token-only themes, and an e2e renders two themes side by side.
- [ ] **P22-T14 CSS slicer `bin/build-css`.** daisyUI 2. Depends on P22-T13.
      Verify: A five-component slice renders identically to the full sheet.
- [ ] **P22-T15 Theme generator on the docs site.** daisyUI 3. Depends on P22-T13; refuses to export a failing contrast pair without explicit acceptance.
      Verify: A generated theme passes `bin/check-theme`.
- [ ] **P22-T16 Variant vocabulary `data-color`, `data-size`, `data-variant` (maintainer decision).** daisyUI 4. Agree one naming rule with P22-T23 so they cannot collide; a Variants table per component; all 63 themes style them.
      Verify: `bin/check-data-attributes` includes the variant allow-list.
- [x] **P22-T17 Per-page AI links and View source.** daisyUI 6 with coss 3. Copy Markdown, Open in Claude, Open in ChatGPT as plain links carrying only the public Markdown URL. _(Done 2026-11-19: the shared component layout gives every component page its existing visible Markdown link and copy button, plus plain ChatGPT and Claude links whose sole query value is `https://lilydesignsystem.com/components/{slug}.md`, and a GitHub source link. A browser test pins the URLs, their one-parameter privacy boundary, and their absence from the component index.)_
      Verify: `bin/check-links` and `bin/generate-sitemap --check` pass.
- [ ] **P22-T18 Decide the assistant rules files (maintainer decision).** daisyUI 7. Generated `llms-rules.md` and `llms-components-{category}.md` beside the curated `llms.txt`; reopens the recorded "no llms-full.txt" decision, so record the new one.
      Verify: A recorded decision; if adopted, `--check` in `bin/test` and a size budget per file.
- [ ] **P22-T19 Read-only MCP server.** daisyUI 8. Depends on P22-T18 and the per-component manifests (coss 2).
      Verify: Protocol tests over stdio; `check_markup` passes every catalog snippet and fails broken ones.
- [x] **P22-T20 Make the colour-pair contrast a gate in `bin/test`.** _(2026-11-02: done. `bin/check-theme --contrast --gate` exits 1 on any pair below 4.5:1 or unparsed, and `bin/test` runs it; proved by setting valentine's text to 70% lightness, which failed. The guidance is the "Colour pairs" section of `AGENTS/theme.md`; no separate page.)_ daisyUI 9. Do this now: there are no AA failures left, so no allow-list is needed. Add the "Using colour tokens" page (pair rule, muted text mixed into `base-content`, one primary action per view).
      Verify: `bin/test` fails when a theme adds a `-content` pair below 4.5:1.
- [x] **P22-T21 Disabled-link and look-alike guidance.** daisyUI 10. A section in `button`, link components and the choice-chip pattern, under Known limitations (P22-T5).
      _(Done 2026-11-19: button documents distinguish native `disabled`, guarded `aria-disabled` and the full keyboard
      burden of a non-button look-alike. All 17 anchor-root component document pairs say that links have no disabled
      state and specify `aria-disabled`, `href`, `tabindex="-1"` and button-for-actions guidance. The choice-chip recipe
      keeps a native radio/checkbox and names icon-only inputs. `bin/check-known-limitations` tests every documented
      case so the guidance cannot disappear.)_
      Verify: A test per documented case.
- [ ] **P22-T22 Server-host install guides and a playground.** daisyUI 11. Guides for Laravel, Rails, Django, Phoenix, Astro, Eleventy, Hugo, Jekyll, WordPress; a browser-only playground with the snippet in the URL fragment. Depends on P22-T12.
      Verify: Each guide's snippet builds in CI.
- [ ] **P22-T23 One state data-attribute vocabulary.** ShardsUI 1. `data-open`/`data-closed`, `data-highlighted`, `data-checked`/`data-unchecked`, `data-disabled`, `data-side`/`data-align`; an audit table first; old attributes kept one minor release.
      Verify: `bin/check-data-attributes` fails an attribute outside the vocabulary.
- [ ] **P22-T24 Missing menu parts (maintainer decision).** ShardsUI 2. `menu-checkbox-item`, `menu-radio-group`, `menu-radio-item`, `menu-group-label`, `menu-link-item`, `menu-separator`: six catalog additions in eight libraries plus the Alpine plugin; the catalog count and every hard-coded 607 move, so decide first.
      Verify: A recorded decision; if adopted, the standard coverage matrix is green.
- [ ] **P22-T25 Document behaviour defaults as props.** ShardsUI 3. Every behavioural option and its default, or "fixed", in each interactive component's `AGENTS.md`.
      Verify: `bin/generate-api-docs` fails when a keyboard section mentions wrapping, closing or delay without a Props entry.
- [ ] **P22-T26 Published positioning variables.** ShardsUI 4. Custom properties per popup component, only where the component already computes the value.
      Verify: A test per component reads the documented properties.
- [x] **P22-T27 Recipes layer.** coss 1. `recipes/{slug}/{name}.html` with front matter; the 15 "Field with X" patterns first (also P22-T9); a Recipes section per component page and a `/recipes` index.
      Verify: `bin/check-recipes` passes. _(2026-11-21: the layer and its check are built: 16 recipes in [recipes/](recipes/index.md) (coss names 16 Field examples, counting the complete form), 13 under `field/` and one each under `checkbox-group/`, `radio-group/` and `form/`, and `bin/check-recipes` in `bin/test`, shown to fail on an unknown slug, an unnamed control, a hidden description, a dangling id, an unclosed tag and a foreign class. The `/recipes` site index followed the same day.)_ _(2026-11-21: each component page now lists the recipes that use it, in its generated canonical-contract section, and its `/r/{slug}.json` manifest has a `recipes` array; `bin/generate-api-docs` reads the front matter, so a new recipe appears on every page it names. And the site has a `/recipes/` index with its `/recipes.md` twin, generated by the same script and drift-checked, listing each recipe with its components, tags, source link and markup; `tests/recipes.spec.ts` checks it lists every recipe and its content passes axe.)_
- [ ] **P22-T28 Decide where to publish the skills (maintainer decision).** coss 4. Which registries; the two entry skills first; listing is outward-facing and hard to retract, so a go-ahead per registry.
      Verify: The install snippet in each skill's `index.md` matches the root `llms.txt`.
- [ ] **P22-T29 Chat composed page.** coss 6. `/chat-interface` in every example app: a conversation, a streaming reply, a failing tool call, the composer with stop; scripted content only.
      Verify: An axe sweep and a keyboard-only Playwright test per app.
- [ ] **P22-T30 TypeScript 7 at the root (blocked).** _(2026-11-02: tried `typescript@7.0.2` at the root; `typescript-eslint` 8.72.1, the latest, peers `typescript >=4.8.4 <6.1.0` and `npm run lint` fails with "typescript-eslint does not support TS 7.0". Reverted to 6.0.3. ESLint 10 was upgraded the same day, commit `4b543394d`.)_ Retry when `typescript-eslint` supports 7, then check `svelte-check`, `vue-tsc`, the Angular and Blazor-adjacent toolchains and each package's own `typescript`.
      Verify: `npm run lint` and every package `check` script pass on TypeScript 7.

- [x] **P22-T31 Build the headless libraries in CI (2026-11-02: a Build step in the `headless` job of `ci.yml`).** _(2026-11-02: `pnpm build` was broken in `angular-headless` (duplicate `ListboxNavigation` export from the copied `listbox-machine.ts`) and `vue-headless` (three `usePopoverState(toRef(props, ...))` calls on `defineModel` refs failed `vue-tsc`), and the committed barrels `index.ts` in angular, react, svelte and vue were stale, while every unit suite passed. Fixed the same day.)_ Add a build step (or a `--check` that regenerates each barrel and runs the declaration build) for the seven full-catalog headless libraries.
      Verify: reintroducing a duplicate export or a `defineModel` type error fails the check.

- [x] **P22-T32 Close the React port gaps found while documenting the headless components (2026-11-03).** _(2026-11-09, closed: the maintainer chose `type` for `status-tag`, Svelte's name and values (`default`, `info`, `success`, `warning`, `error`), rendered as `data-type` as on `alert`, `badge` and `banner`. The contract now says so; React, Vue, Blazor, HTML, Nunjucks and Alpine render it; Web Components switched from `tone` and still reads it, mapping `neutral` to `default` and `danger` to `error`; and the 63 themes, which coloured `.status-tag[data-status]`, an attribute nothing rendered, now colour `[data-type]`, so status tags are coloured for the first time. The `bin/check-theme` exception and the three `bin/check-port-data-attributes` gaps are gone. The contract's `label`, wrongly described as the required visible text, is now the optional hidden text every catalog implements.)_ _(2026-11-08: of the twelve React and Vue gaps, eleven are closed, and the check this task asks for exists: `shared/aria-baseline.json` and the `generic-name` sweeps compare every root's role and `aria-*` with Svelte in React, Vue, Angular, Web Components and Nunjucks, and `bin/check-aria-baseline` in HTML and Blazor (P25-T7, P25-T14). Left: `status-tag`'s style prop. The contract says `tone` (`neutral`, `success`, `warning`, `danger`, `info`); Svelte, Angular, Nunjucks and Web Components have `type` (`default`, `info`, `success`, `warning`, `error`) as `data-type`; React, Vue, Blazor, HTML and Alpine have neither. Which name and values is a maintainer decision.)_ _(Writing the documented headers for the React catalog compared each component's rendered root with the Svelte one, which is canonical. Twelve differ: `AddressInput` and `SharePage` lack `role="group"`, `AnnouncementBanner` lacks `role="region"`, `SuccessPanel` lacks `role="status"`, `StatusTag` lacks `role="status"` and the `type` prop (`data-type`), `SectionListItem` lacks the `current` prop (`data-current`), `GoToTop` and `SectionLink` have no `#top` default `href` and render `label` as `aria-label` where Svelte does not, and `DescriptionList`, `DescriptionListItem`, `DocumentListItem` and `SectionList` render `label` as `aria-label` where Svelte accepts but ignores it. Each React header records its gap. Vue has the same twelve gaps (its headers record them too). Angular was compared against Svelte (2026-11-03) with the same root-element check: 86 agree and got the Svelte header; 227 differ in root element or root `role`/`aria-*`/`data-*` attributes (for example `Alert` has no `role="alert"`/`aria-live`/`data-type`, `Badge` and `Banner` lack `role`, `Button` lacks `aria-pressed`, `AngleSliderRangeInput` lacks `aria-valuenow`/`aria-valuemin`/`aria-valuemax`, `Tooltip` has no `role="tooltip"`; the wrapper-host components with an `ng-content` root differ by design); 74 more lack props Svelte has; 44 have Svelte-only syntax in their examples and 7 did not parse, so they need hand-written headers. All of these keep the short header until the gap is decided. Blazor was compared the same way: 102 agree and got the Svelte header (Angular 4 more, 90 in all); 211 differ in root element or root attributes (for example `Alert` lacks `aria-live`/`aria-atomic`/`data-type`, `AngleSliderRangeInput` has `role` but no `aria-value*`, `AccordionNav` has an extra `role`, `Loading` has `role="status"` where Svelte has none); about 80 more lack props the Svelte header lists (some are native attributes the Blazor port takes through `AdditionalAttributes`, which was not checked). Nunjucks already documents params, accessibility and usage in its own header format, so it was not ported from Svelte; its 18 header-less macros (the generic `label`-plus-content pattern) now have headers, and the ones whose Svelte root carries a `role` or `data-*` attribute the macro lacks record a Port gap line (`address-input`, `announcement-banner`, `section-list-item`, `share-page`, `status-tag`, `success-panel`, `timeout-dialog`). Web Components and HTML were not yet compared.)_ Decide per component whether Svelte or React is right, make the two agree, update the AGENTS.md contract, and extend `bin/check-port-parity` (or a new check) to compare root `role`, `aria-*` and `data-*` attributes across the full-catalog libraries.
      Verify: the check fails when a React component drops a role the Svelte one renders.

## Phase 23 — Design system survey (2026-11-03)

Source and rationale: [spec/design-system-survey-lessons](spec/lessons/design-system-survey/index.md); plan:
[plan.md § Phase 23](plan.md#phase-23--design-system-survey-2026-11-03). Task numbers match the topic's item numbers. Nothing
below was built when the phase was written. Marked unverified in that topic: re-check before relying on it.

- [~] **P23-T1 Shared pattern testers.** _(2026-11-03: first stage. `shared/pattern-contracts.json` with a DOM and a bUnit driver; 32 `picker-listbox` and 16 `picker-disclosure` runs across eight catalogs, no drift found. Removing `aria-selected` fails in each port. Core (a) went from 3 to 7 of 40. Second stage: `tabs`, `menu`, `menubar` and `tree` contracts with their own fixtures, in seven of the eight catalogs plus Alpine; breaking `End` fails in each. `bin/generate-core` now reads Blazor's `tests/js`. Nunjucks has no client behaviour for these, so `tab-bar`, `menu` and `menu-bar` stop at 7 of 8: a maintainer decision. Third stage: `combobox`, `dialog` (five overlays) and `grid` (the `data-grid` helper), which found and fixed three defects: Escape prevented on a closed combobox, Escape not prevented on an open Alpine one, and overlays closing on an Escape already handled inside them; plus `aria-modal` missing from `file-dialog`. Blazor cannot do the second half: recorded in spec/testing. Fourth stage: `autosuggest`, the combobox keys, less the APG's optional Alt+Arrow keys; `tree-expand`, which found Web Components and Blazor without ArrowRight and ArrowLeft, now fixed; page keys in `grid`; and a coverage table in the package's `index.md`, because a pass is not a conformance claim. The package `lily-design-system-pattern-testers` is built and passes `npm pack --dry-run`. Fifth stage (2026-11-04): `combobox` is the whole APG list-autocomplete pattern in all eight catalogs and Alpine, from `shared/combobox-keys.ts` and its plain copy, with Alt+Arrow, IME safety, typing, blur and pointer choosing; Nunjucks gained `combobox.js` and `tree-list/tree.js`, so `tree` and `tree-expand` run there too. Breaking the keys fails each port. Sixth stage (2026-11-04): Alt+Arrow and an IME guard in `autosuggest`; Nunjucks client modules for `tab-bar`, `menu`, `menu-bar` and `autosuggest`, so those contracts run in all eight. Seventh stage (2026-11-04): `menu-submenu` and `menubar-submenu`, type-ahead and activation in `shared/menu-keys.ts`; `grid-actions`, which found the data grid losing focus on Enter in three catalogs; `command`, where four catalogs were shells. Eighth stage (2026-11-04): `shared/widget-keys.ts` gives `action-bar`, `action-group`, `task-bar`, `segment-group`, `splitter`, `split-view`, `cascader`, `tree-select`, `mentions-input` and `image-cropper` their keys in every catalog, with six more contracts; many of those were stubs in Blazor, Angular or HTML. Open: pointer dragging for the splitters and the cropper; its name and `npm publish`.)_ React Aria's test-utils. DOM-level testers for listbox, combobox, menu, tabs, dialog, tree and grid, taking a root element and driving the APG contract. Run them in Lily's own eight catalogs first (listbox first: it has one shared machine); publish once proved.
  Verify: one tester passes in all eight catalogs for a pattern; removing `aria-selected` from any one port fails it; `bin/generate-core` reports a higher count for criterion (a) than 3 of 40.
- [x] **P23-T2 Development warnings.** _(2026-11-03: done in Svelte, React, Vue and Angular: every interactive component with a required `label`, less the allow-listed ones whose port declares it optional. `shared/dev-warning.ts`, `bin/check-dev-warnings`, `dev-warning.sweep` tests. 2026-11-04: `shared/page-check.js`, the page-level check for HTML, Nunjucks and Alpine, with `e2e/page-check.spec.ts` over 626 pages of the HTML app. Maintainer decision 2026-11-04: `label` is required; the allow list is empty. The other lint rules are P23-T7.)_ Designsystemet, Primer. Missing accessible name, missing required prop, deprecated component; silent in production, with an off switch. Pilot on `icon-button` in Svelte, then the interactive components with a required `label`, then the ports.
      Verify: a test per pilot component: a missing label warns, and a production build emits nothing.
- [x] **P23-T3 Content Security Policy contract.** _(2026-11-03: HTML app done: `e2e/csp.spec.ts` on 16 composed pages, the catalog and all 609 component pages; the generators now write `assets/js/pages/`. 2026-11-04: [docs/content-security-policy.md](docs/content-security-policy.md) documents the ten components sized by a `style` attribute and a workaround proved in Chromium. Maintainer decision 2026-11-04: keep the attribute; it stays documented, and `AGENTS/headless.md` already allows it.)_ Base UI. Nothing in `spec/`, `AGENTS/` or `docs/` mentions CSP; the no-flash snippet is an inline script and 12 Svelte components write `style=`. Run one example app with no `unsafe-inline`, record each violation, then fix it or document it (CSSOM, a `nonce` prop, the snippet's hash).
      Verify: an e2e under the policy fails on any `securitypolicyviolation` event.
- [x] **P23-T4 Finish the lifecycle (maintainer decision).** _(2026-11-03: done, on the maintainer's go-ahead. `deprecated`, `discouraged`, `bin/check-lifecycle`, `docs/adopters.md`, the checklist. `carousel` is `discouraged`; `toast` and `accordion-checkbox` stay `beta`. The notice period in MAINTAINERS.md is still marked proposed.)_ NL Design System, Primer, Aksel. Add `deprecated` (replacement, removal version) and `discouraged` (reason, evidence, alternative); a public opt-in list of adopters; a per-status checklist. Audit `carousel`, `toast` and `accordion-checkbox` as `discouraged` candidates, each with a cited reason. Write the notice period that P16's support policy leaves open.
      Verify: `bin/test` fails on either status with no alternative; `bin/generate-api-docs` shows it on the site page.
- [x] **P23-T5 Written browser and assistive-technology baseline.** NL Design System. A `## Baseline` section in `spec/testing`: browser window, the six pairings, and a named fallback or recorded exception for any "newly available" feature (anchor positioning, Popover API). Add the column to `native-primitives.tsv`.
      Verify: `bin/check-native-primitives` fails on a newly available feature with neither.
      _(2026-11-19: the testing spec defines a rolling current-and-previous browser window and the six screen-reader
      pairings. All 53 native-primitive rows now have a `baseline_fallback` value; the checker requires `fallback:` or
      `exception:` whenever a row names Popover, anchor positioning, invoker commands, details exclusivity or
      `interestfor`.)_
- [~] **P23-T6 Non-Gregorian calendar grids (maintainer decision).** _(2026-11-03: `date-time-picker` done in all eight catalogs, with no dependency: `shared/calendar-system.ts` over `Intl`, `CalendarSystem.cs` in Blazor. Open: the `calendar` helper, the typed field, year paging in lunisolar calendars. See spec/date-time-picker.)_ React Aria. Finishes the open part of P17-T1. Choose how to add a `calendar` prop to `date-time-picker` and `calendar`: `@internationalized/date` (Apache-2.0: check against the GPL-2.0-only option in Lily's licence expression first), `Temporal`, or a module in `shared/`.
  Verify: a recorded decision; if built, grid tests for Persian, Islamic and Buddhist months in every catalog with the picker.
- [ ] **P23-T7 Lint rules adopters can run.** _(2026-11-04: the "no unnamed interactive element" rule exists as `shared/page-check.js`, P23-T2.)_ EUI, Aksel. One rule core over rendered HTML, shared with `check_markup` in P22-T19. Five markup rules (no unnamed interactive element, no nested interactive element, table caption, tooltip anchor focusable, required `label`) and two stylelint rules (unknown `--lily-*` token, retired class hook). Depends on P22-T19.
      Verify: each rule has a passing and a failing fixture; the eight example apps are clean.
- [ ] **P23-T8 Rename data and a small codemod.** Aksel, PatternFly. `renames.json` (old, new, kind, version), read by a codemod and the retired-hook lint rule. Start when P22-T23 lands, not before.
      Verify: a fixture project migrates cleanly, and a name with no mechanical replacement is reported, not guessed.
- [~] **P23-T9 Form-validation pattern and the `error-summary` decision.** Aksel, Lion. Aksel says move focus to the summary rather than `role="alert"`; Lily and GOV.UK do both. Decide by testing the six pairings (needs P16-T9). Write `docs/patterns/form-validation.md` with the timing rules and a non-blocking warning as hint text. Lily stays out of validation logic.
  Verify: a recorded result per pairing; an e2e of the pattern in one example app. _(2026-11-21: the pattern and its e2e are done: [docs/patterns/form-validation](docs/patterns/form-validation/index.md) gives the timing (not on load, `:user-invalid` after leaving a field, re-check only to clear, everything on submit), the summary, the field in error and a non-blocking warning as hint text; `e2e/form-validation.spec.ts` in the HTML app checks, in three browsers, that nothing is invalid on load, each summary link moves focus to its field, and the field carries `aria-invalid` and a visible linked message. Open: the six screen-reader pairings, which need the matrix (P16-T9); and the example apps' booking flow links a message with `aria-errormessage` only, not also `aria-describedby` as the pattern recommends.)_
- [~] **P23-T10 Native watch list.** Designsystemet. Add `closedby` and `focusgroup` to `native-primitives.tsv` as watch, not adopt, after confirming their status on webstatus.dev. Reproduce the reported `details` bug with Firefox and TalkBack; if real, list it under known limitations (P22-T5).
  Verify: the rows exist with a dated status; the bug has a recorded result. _(2026-11-21: the watch half is done: `closedby` and `focusgroup` are in the notes of the 11 rows they would change, with dated browser status and sources, in [spec/competitive-position](spec/competitive-position/index.md#4-platform-first-use-the-primitives-browsers-already-test). Open: the `details` bug needs a person with Firefox on Android and TalkBack.)_
- [x] **P23-T11 Security and privacy notes.** NL Design System. A `## Security and privacy` section (logging, autocomplete, masking, storage) for the 164 identifier components, password, one-time-password and chat ones: one shared text for the identifier family, by hand elsewhere. _(2026-11-07: done, in each `components/{slug}/index.md`: one text for the 82 identifier inputs and one for the 82 views, by hand for `password-input`, `password-input-or-text-input-div`, `one-time-password-input` and `chat-composer`. Writing it found two gaps. Only Nunjucks set `spellcheck="false"` on the identifier inputs, so an enhanced spellchecker could send a number to a cloud service; all nine catalogs set it now, and six Blazor inputs also lacked `autocomplete="off"`. `bin/check-identifier-inputs` (in `bin/test`) keeps both. And `password-input-or-text-input-div` spellchecked a revealed password in every catalog; it sets `spellcheck="false"` now, tested before and after the reveal in Svelte, React and Vue, which fails without it.)_
      Verify: `bin/test` fails when a listed component lacks the section.
- [ ] **P23-T12 Regional theme gaps.** See [spec/theme](spec/theme/index.md#candidates-read-2026-11-03-p23-t12). UAE first, after verifying its RTL support; Designsystemet (Norway) second; Colombia and India wait for a licence; ask a person about Africa, since English searches found nothing. No marks, per `AGENTS/visual-identity.md`.
      Verify: `bin/check-theme` and `themes/references.tsv` for each built theme; a dated row for each declined one.
- [ ] **P23-T13 Angular Aria spike (maintainer decision).** Port `tree` or `combobox` in `lily-design-system-angular-headless` to `@angular/aria`. Measure lines removed, tests kept, bundle change and the effect on the peer range `>=20 <23`; confirm its stability status first. Weigh against the shared machine (competitive-position item 3).
      Verify: a recorded decision with the numbers.
- [x] **P23-T14 Decide on IBAN (maintainer decision).** _(2026-11-03: adopted. `iban-input` and `iban-view` in every catalog; catalog 609; `experimental`.)_ Lion. `iban-input` and `iban-view`: worldwide-leaning and checksummed, but the catalog count moves. Wait for the proof work.
      Verify: a recorded decision; if adopted, the standard coverage matrix is green.
- [x] **P23-T15 Replace the `visually-hidden` class in the docs.** _(2026-11-03: done. Wider than the task: `class="visually-hidden"` was in 73 files, including every catalog's `warning-text`. Docs now use `ScreenReaderSpan`, markup uses `.screen-reader-span`.)_ `AGENTS/components.md` and `components/warning-text/index.md` use a class no theme defines. Use `ScreenReaderSpan`, which all 63 themes style, then run `bin/sync` and `bin/generate-examples`.

- [x] **P23-T16 Close the Angular and Blazor port gaps.** _(2026-11-05: audit. 217 components have behaviour in Svelte, 176 of them interactive. The audit compared each with its ports by script, then read about 40 templates; the Svelte reference and the contract are the standard. A component here is a candidate until its stage reads it: several flagged in Svelte only compute a value, and those are left out below.)_ Most of these pass their tests, because the tests check only the class name: of the interactive components, 111 Angular and 93 Blazor specs dispatch no event and have at most three tests. Stages, each proved by a test that fails on the stub:
  1. **Blazor value binding.** Done 2026-11-05. The audit said 118 of 121; 107 needed it, because the others are buttons, hold files, or belong to a later stage, each listed with a reason in `ValueBindingTests`.
  2. **Blazor only.** Done 2026-11-05: `toggle-button`, `slider`, `tag-input`, `time-picker-input`, `popconfirm-dialog`, `horizontal-scroller`, `newsletter-signup`, `details`, `form`, `data-filter-form`, `contents-nav`, `select`, `theme-select`. Proved in a browser by `e2e/controls.spec.ts`, which also found that `TimeInput` and `DateTimeLocalInput` from stage 1 reported seconds Blazor adds. Found on the way, not fixed: (a) `ChatComposer`'s plain Enter does not send in Blazor, against its contract; Ctrl or Cmd+Enter does. (b) `horizontal-scroller`'s End does nothing in a right-to-left page in every port: it scrolls to a positive `left`, and RTL offsets are negative. (c) `TagInput`'s contract says `<div>`, but Svelte, React, Vue and Angular render `<input>`; Blazor keeps the `<div>`, as do HTML, Nunjucks and Alpine.
  3. **Disclosures and dismissal, both ports.** Done 2026-11-05: `expander`, `collapsible`, `accordion-list-item`, `banner`, `medical-banner`, `government-banner`, `sticky-promo-banner`, `coachmark`, `hover-card`, `tooltip`. `timeout-dialog` already worked in both ports, on the shared modal code, so the audit's flag was wrong. Proved by `e2e/disclosures.spec.ts` in each example app, Chromium and WebKit, which also found that every theme stretched a bottom `sticky-promo-banner` over the page. `angular:collapsible` and `blazor:collapsible` join `check-html-tags.allow.json` with the same contract question as `tag-input`.
  4. **Composed inputs, both ports.** Done 2026-11-05: `text-input-with-search`, `password-input-or-text-input-div`, `text-area-input-with-character-counter`, `input-with-mask`, `select-with-extras`, `date-field`, `field`, `file-upload`, `net-promoter-score-picker`, `red-amber-green-picker`, `red-orange-yellow-green-blue-picker`, `task-list-item`, `tour-list-item`. Proved by `e2e/composed-inputs.spec.ts` in each example app, Chromium and WebKit. Found on the way, not fixed: (a) the Svelte reference has English that these two ports do not copy: `file-upload` ("files selected"), `red-amber-green-picker` and `red-orange-yellow-green-blue-picker` (option names), `tour-list-item` ("Step n of m") and the default `counterTemplate`; `bin/check-worldwide` misses all of them, and the React, Vue and other copies need reading too. (b) Blazor has no form reset: a native reset blanks an input while C# keeps the old value. Angular has `restoreOnFormReset`.
  5. **Actions and media, both ports.** Done 2026-11-05: `clipboard-copy-button`, `timer-button`, `float-button`, `call-to-action`, `video-player`, `scroller-video`, `scroller-base`, `visible`. Proved by `e2e/actions.spec.ts` in each example app, Chromium and WebKit, with the clipboard and `<video>` stubbed. Both ports keep the contract's `<div>` for `call-to-action` and `video-player`, where Svelte renders `<a>`/`<button>` and `<figure>`, so the caption is a `div`, and `video-player` gains `role="group"`, because `aria-label` on a plain `div` names nothing.
  6. **Angular only.** Done 2026-11-05. Only `accordion-checkbox` was a stub. `tree-list-item` lacked `label`, which its pattern spec already passed. `navigation-menu` and `middle-truncation` already had the Svelte logic, so the audit's flag was wrong about their behaviour; but `middle-truncation`'s `effect()` threw `document is not defined` while prerendering, which left the page's `<nav>` and text out of the static HTML, and it now measures only in the browser. `navigation-menu` needed no change: the prerendered page shows its `afterRenderEffect` does not run on the server. Proved by `e2e/tree-and-overflow.spec.ts` on the prerendered `/demos/tree-and-overflow`, Chromium and WebKit. Found on the way: a plain `effect()` runs while prerendering (closed by P23-T17).
  7. **Keep it closed.** Done 2026-11-05: `bin/check-port-logic`, in `bin/test`. A port with no logic where Svelte has a handler of its own, a two-way or element binding, or code against the DOM fails, unless `bin/check-port-logic.allow.json` lists it; a listed port that has logic fails too, so the list only shrinks. It finds a stub, not an incomplete port: one handler passes. It compares 207 components. It found one stub the audit missed, `floating-panel` in both ports, with no `open`, so it could never show; fixed, and proved in `e2e/disclosures.spec.ts` in each example app. Listed, not fixed: Blazor `middle-truncation`, whose `MaxCharacters` budget is a documented deviation; fitting the container, as the contract says, needs a JS module.
     _(2026-11-08: closed. All seven stages are done, each with a test that fails on the stub, and `bin/check-port-logic` keeps it closed.)_
     Verify: each stage's tests fail against the old stub; `bin/test`, and the catalog builds, which `bin/test` does not run.
- [x] **P23-T19 `tag-input` becomes `tag-input-div`, one shape everywhere.** _(2026-11-05: done. Five shapes shared the name: a bare `<input>` (Svelte, React, Vue, Web Components), one with no Enter handling (Angular), a group with consumer tags (Blazor), a `<div>` with its own list (Nunjucks, Alpine) and an empty stub (HTML). All are now a `<div role="group">` with the consumer's tags and `.tag-input-div-field`; Nunjucks and Alpine keep their own list. Breaking: see the CHANGELOG. `-input` means `<input>`, so the `<div>` root took the `-div` suffix, as `pin-input-div` did. `CHANGELOG.md`, `tasks.md` and `plan.md` keep the old name, as history. No redirect from the old docs route._)
      Verify: `bin/check-html-tags` has no entry for it; each catalog's tests.
- [x] **P24-T14 End-to-end evidence that really runs in three browsers.** _(2026-11-06: done. `bin/generate-core` ignored each Playwright project's `testMatch`, so criterion (b) read 38 of 40 when 6 of 40 was true; it now reads them. `e2e/core-candidates.spec.ts` in the Nunjucks app, which CI runs whole, brings it to 40 of 40 with real keys. That found a closed popover on the page in all 63 themes, and four demo defects. The screen-reader matrix has 37 rows and 222 empty cells.)_
      Verify: `bin/generate-core --check`; `pnpm exec playwright test e2e/core-candidates.spec.ts` in `lily-design-system-nunjucks-eleventy-examples`, after `pnpm run build`. Firefox ran only in CI: it does not start locally.

- [x] **P24-T13 Three port gaps.** _(2026-11-05: done. Blazor `cascader`, `mentions-input` and `tree-select` panels are `popover="manual"`, shown from `Expanded` through `KeyedPopoverBase`, as `Tooltip` is through `ManualPopoverBase`. Blazor `ChatComposer` sends on plain Enter through `ChatComposer.razor.js`, with Shift+Enter a line break and Enter in an IME composition doing nothing; Ctrl/Cmd+Enter still sends, as Svelte does not. `horizontal-scroller` End goes to the far edge in right-to-left, in Svelte, React, Vue, Angular, HTML, Web Components and Blazor, and Web Components gains Home and End. Proved in real Chromium and WebKit by `e2e/controls.spec.ts` and `e2e/widget-keys.spec.ts` in the Blazor example, and in Chrome by the HTML catalog's WebDriverIO spec. Breaking each fix made a test fail._)
      Verify: those specs; `pnpm exec vitest run HorizontalScroller` in Svelte, React, Vue and Angular, and `horizontal-scroller` in Web Components.
- [x] **P24-T12 Keyboard and ARIA tests for all 40 Core candidates.** _(2026-11-05: done, criterion (a) of `bin/generate-core` is 40 of 40, up from 10. New `*.keyboard.*` tests send real keys: `user-event` Tab, typing, Space, Enter and arrows in Svelte, React, Vue, Angular, Web Components and Nunjucks, and `browser.keys` in real Chrome for HTML. `alert-dialog` joins the `dialog` pattern contract; the tester's modal stub now does what a browser does on Escape (cancel, then close) and focuses a dialog with nothing focusable inside. The check changed in three ways, all recorded in its text: `role` counts as an ARIA assertion; the ARIA half is waived when a contract says the native element needs none (`label`, `fieldset`, `skip-link`); the key half is waived in Blazor for a component with no key handler or `.razor.js` of its own, because bUnit runs no browser, and for the bare native dialogs in Nunjucks. So Blazor's native components have ARIA evidence here, and no key evidence. Sixteen deliberate breakages, across seven libraries, were all caught. Real bugs found and fixed: Angular `ErrorSummary` and `TabPanel` were shells with no role, tabindex or state; Angular, Nunjucks and HTML `error-message` had no `role="alert"`; HTML `error-summary` had no role or tabindex; Blazor `TabBarButton` had no `aria-selected`, `TabPanel` no tabindex or `hidden`, `ErrorSummary` no tabindex or title, and `TreeNav` and `AccordionNav` replaced their `<nav>` landmark with a role; Nunjucks `dropdown-menu` and `context-menu` had no arrow keys, and `menu.js` now wires them. The `accordion-nav` contract asked for `role="region"` on a `<nav>`, which would remove the landmark; it now says the native `<nav>`, as seven ports render.)_
      Verify: `bin/generate-core --check`; `pnpm exec vitest run keyboard` in six libraries.
- [x] **P23-T18 Bring the last ports to the `hamburger-menu` and `collapsible` contracts.** _(2026-11-05: done. `hamburger-menu` is a `<div>` holding `.hamburger-menu-button` and `.hamburger-menu-nav` in HTML, Nunjucks and Web Components, as Alpine already was; these ports keep the navigation in the DOM and set `hidden`, and the contract says so. Nunjucks gains `hamburger-menu.js`; its params are now `open` and `navId`, replacing `expanded` and `controls`. Web Components children now go into the navigation, not the button. `collapsible` is a native `<details>` with `.collapsible-summary` and `.collapsible-body` in HTML and Alpine, as Nunjucks already was; neither needs script. All 63 themes styled the wrapper as the button, wrong in every catalog with a wrapper, so the rule is now `.hamburger-menu > button`. The shared demos and the HTML example's tabbed interface moved too. Breaking for anyone using the old markup._)
      Verify: the four allow-list entries are gone and `bin/check-html-tags` passes.
- [x] **P23-T17 Angular components survive prerendering and hydration.** _(2026-11-05: done. `lily-design-system-angular-headless/prerender/prerender.spec.ts` renders all 609 components with `renderApplication`, closed, open, and populated (every array, object and function input, plus real projected content), with no jsdom and no TestBed, so `document` is undefined. It is a Vitest project, so CI's `pnpm exec vitest run` runs it, and `bin/test` runs it when that package is installed. It found 7 modals that threw `document is not defined` when open on first render (`dialog`, `alert-dialog`, `file-dialog`, `timeout-dialog`, `drawer`, `sheet`, `slide-out-drawer`; now guarded with `isPlatformBrowser`), and 8 popovers whose plain `effect()` stripped `popover` and set `hidden` in the static HTML (`cascader`, `coachmark`, `combobox`, `hover-card`, `mentions-input`, `popconfirm-dialog`, `tooltip`, `tree-select`; now `afterRenderEffect`). With `provideClientHydration` those popovers never opened: on a temporary hydrating build of the example, coachmark, tooltip and hover card failed `e2e/disclosures.spec.ts`, and pass after the fix. The example app did not hydrate, which hid it; it now does, with event replay, and `e2e/hydration.spec.ts` fails on a mismatch on any composed page. `e2e/modals.spec.ts` on `/demos/modals` and `/demos/modals-open` opens all seven modals, Chromium and WebKit, and fails with the guards removed. `ContentsNav` with `spy` does not throw. Also fixed: `pnpm run check` failed on four dataset reads in `shared/` and on `import.meta.glob` in a spec, so CI's typecheck was red here; and the two rating-picker specs load in the example, which lacked `@testing-library/user-event`._)
      Verify: `pnpm run check && pnpm exec vitest run` in `lily-design-system-angular-headless`; the example's e2e suite.
      Verify: `grep -rln 'class="visually-hidden"' AGENTS components/*/index.md` finds nothing.

Notes for P22-T11, T15, T16, T17, T19, T23, T26 and the P16 support policy are in
[the topic](spec/lessons/design-system-survey/index.md#notes-for-existing-tasks); read them when picking up those tasks.

## Phase 24 — Local CI/CD (2026-11-04)

Source and rationale: [spec/local-ci](spec/local-ci/index.md); plan: [plan.md § Phase 24](plan.md#phase-24--local-cicd-2026-11-04).
Nothing below was built when the phase was written. Web claims are marked unverified in the topic: re-check before relying on them.

- [x] **P24-T1 Make `CI` green on `main`.** _(2026-11-05: done. Run 42101212574 on 2f753f3e0 passed 26 of 26 jobs, the first green run since cff2dbc9b on 2026-10-18; consumer smoke passed once playwright-core 1.65.0 appeared on npm. (2026-11-05, run 42093515017 on 94d655e9c: 23 of 26 jobs green. Left: format:check, reached for the first time and fixed in 1dd262fc0; one chromedriver port clash in the HTML job, which now retries a spec file once; consumer smoke, because playwright 1.65.0 was published without a resolvable playwright-core 1.65.0 and that job installs with no lockfile. Not proved green yet.) 2026-11-04: 188 of the last 200 runs failed; the last green was `cff2dbc9b` on 2026-10-18, and the first failure after it was the spell check alone. Done in the working tree, not yet proved on GitHub: 120 unknown words added to `.cspell/project-words.txt` (cspell reports 0 issues locally), and Firefox and WebKit installed in the two example-app jobs that run them. Also done, same day: the `node:url` error (`tsc --noEmit` found no `@types/node`: on a laptop the repo-root `node_modules` supplies it to every package, in CI there is no root install, so only CI failed). The config file is now in the `exclude` of 47 packages' `tsconfig.json`; reproduced in a copy outside the repo and fixed there for react-calendar, react-data-grid and web-components-kanban-board. 18 more packages import `node:` in a config but set `include`, and were not changed. Result of the push (run on `5d38e1904`): the spell check and both Playwright jobs now pass; 14 jobs still fail, each with its own cause, read from the log: (1) `bin/test`: "a generator's output differs from its golden" (`bin/test-generators`); (2) html-headless WebDriverIO: `drawer.pattern.test.js` "it opens again: open is false" and `dropdown-menu.test.js` "element click intercepted"; (3) web-components-headless: `recipes/solid/src/ContactForm.test.tsx` fails as a suite; (4) Angular consumer smoke and Angular helper packages: "dev-warning.ts: no top-level export class/interface/type found" (the build script that packs the library does not expect `dev-warning.ts`); (5) Angular headless typecheck: `FormReset.spec.ts(14,29): Property 'glob' does not exist on type 'ImportMeta'`; (6) Svelte helper packages: `Failed to resolve import "../dev-warning"` from the built `svelte-headless/dist/components/AccordionCheckbox/AccordionCheckbox.svelte` (the build does not ship `dev-warning`); (7) React, HTML and Web Components helper packages and Alpine: `Cannot find module 'node:fs'` / `'node:path'` / `__dirname` in `link-picker`, `menu-picker`, `settings-picker`, `locale-translations` and Alpine `calendar-view` tests, the same missing `@types/node` as before but in test files, which cannot be excluded: the fix is `@types/node` as a devDependency of about 50 packages with their lockfiles, or a decision to type the tests differently; (8) Vue helper packages: `DateTimePicker.vue(1162,15): TS2769 No overload matches this call`; (9) Alpine example: `expected 616 to be 578` and `expected [...] to have a length of 571 but got 609` (counts in a test that predates the catalog growth); (10) eslint: `546:63 'calendar' is not defined` (`no-undef`; file not read). Most of these arrived with the Phase 23 work (`dev-warning`, pattern testers, the Solid recipe), which is on the same branch lineage as other people's uncommitted changes, so each needs its author. Still open: all ten, and proof from a green GitHub run. The last 6 completed runs failed. Read in the logs of the run on `49e29d7be`: the example-app Playwright jobs fail with `browserType.launch: Executable doesn't exist` for Firefox and WebKit, because the workflow runs `playwright install --with-deps chromium` while the configs now also run a cross-engine set in Firefox and WebKit (P18-T1); `helper packages tests (web-components)` fails with `vitest.config.ts(1,36): Cannot find module 'node:url'`; `spell check` fails in `cspell` (reason not read). 17 jobs failed on the run for `9c7b13299`, and the rest were not read.)_ Read the other failures and list each cause here.
      2026-11-05: every failure read on the run for `157093d58` is fixed in the working tree, not yet proved on GitHub. Four were real bugs, each now tested: the Svelte package left out `dev-warning` and `widget-keys`, so a build from `main` failed on import (the published 0.6.2 did not; `build.mjs` now asserts both); Nunjucks `dayLabel` read an undefined `calendar` inside a `try`, so every day cell was named by its ISO date; Web Components `tree-list` fell through from `default`, so any other key could collapse a branch or move focus to the parent; and in HTML and Web Components `drawer`, `sheet` and `slide-out-drawer`, a reopen before the queued `close` event closed the dialog again. Not bugs, despite how they read: Vue `DateTimePicker.vue` passed `calendar` to `computed` instead of `calendarMonthMatrix`, which ignores it. `@types/node` came from `~/node_modules` on the maintainer's laptop: it is now a root dev dependency, and CI's helper job installs the root, so the 50 packages above need no change. CI's `verify` job installs the docs site, because `generate-site-pages` needs its `marked`. The Solid recipe is excluded from its parent's Vitest. Not looked at: the framework ports' `close` handlers, which may have the same reopen race, and which only a reopen in the same task can reach.
      Verify: a push to `main` gives a green `CI` run.
- [x] **P24-T2 A tiered local gate, `bin/ci`.** `--fast`, `--full`, `--job <name>`, `--list`; one function per CI job, running the commands the YAML runs; `ci.yml` calls `bin/ci --job <name>`, so the local and GitHub runs cannot drift. Prints a table of step, result and seconds. Split the install-free parts of `bin/test` out as the fast tier.
      Verify: `bin/ci --list` names all 13 jobs; `ci.yml` has no command `bin/ci` lacks; `bin/ci --full` passes on a clean checkout. _(2026-11-10: `bin/ci`, in bash, one function per job; `ci.yml` keeps only setup (checkout, Node, pnpm,
      .NET, caches, the Playwright browser installs with the app install they need first, and `consumer-smoke`'s runner clean-up)
      and calls `bin/ci --job <name>` with its matrix value, 289 lines shorter. Each step runs in a fresh `bash -e`: called as
      `step ... || failed=1`, a subshell ignores `set -e` and would fail only on its last command, which a probe confirmed.
      `--fast` is the install-free half of `verify` plus the Alpine generator check; `bin/test` is not split. Locally
      `consumer-smoke` refuses to run without `CI` or `LILY_CI_ALLOW_CONSUMER_SMOKE=1`, since it deletes `node_modules` in pnpm
      projects. Run locally: `--fast`, and `--job verify`, `lint`, `headless lily-design-system-svelte-headless`, `dotnet-tests`,
      `dotnet-helper-packages` and `spell-check`, all passing. Not yet: `--full` on a clean checkout (needs P24-T6), and the
      first GitHub run on the new YAML, which this PR is. `bin/check-generated-files` exempts `bin/ci` as it does `bin/test`.)_
- [x] **P24-T3 A pre-push hook.** `.githooks/pre-push` runs `bin/ci --fast`; `bin/setup-hooks` sets `core.hooksPath`. A hook is skippable (`--no-verify`), so it prevents mistakes, not misconduct.
      Verify: a deliberately stale generated file stops a push; `bin/setup-hooks` is idempotent. _(2026-11-10: `.githooks/pre-push` runs `bin/ci --fast` and stops the push on a failure, and skips a push
      that only deletes branches; `bin/setup-hooks` sets `core.hooksPath`, says so when it is already set, and `--undo` removes
      it. Proved against a scratch bare repository with `git -c core.hooksPath=.githooks push`: a stale generated
      `components.ts` stopped the push and the remote got nothing, a clean tree pushed, a deletion skipped the checks; and in a
      scratch clone, `bin/setup-hooks` twice then `--undo`. Not enabled in the maintainer's checkout: that is their choice.)_
- [x] **P24-T4 Cheaper, quieter GitHub runs.** _(2026-11-04: `ci.yml` has no `concurrency`, no `paths` filter and no `timeout-minutes`; six runs stacked within an hour.)_ Add `concurrency: { group: ci-${{ github.ref }}, cancel-in-progress: true }`, `timeout-minutes` on every job, and `paths` filters so a Markdown-only commit skips the matrices (keep `verify` and `spell-check`). _(2026-11-09: done. `concurrency` cancels a superseded run; every job has `timeout-minutes`, about three times its last green duration; a `changes` job, not a `paths` filter, skips the ten test jobs when only `*.md` changed, so they report skipped rather than leaving a check pending. `verify`, `eslint` and `spell-check` always run.)_
      Verify: two quick pushes leave one run; a docs-only commit runs only `verify`, `lint` and `spell-check`.
- [x] **P24-T5 A receipt for the local run.** `bin/ci --full` writes `.ci/receipt.json` (SHA, clean or dirty tree, each job's result and duration, tool versions, date; git-ignored). `bin/publish-helpers` and `bin/publish-headless` refuse a real publish without a clean, all-green receipt for the same SHA. A receipt is self-asserted: it proves discipline, not integrity.
      Verify: a real publish on a dirty tree or a different SHA refuses; `--dry-run` is unaffected. _(2026-11-10, the maintainer's choice of gate: `consumer-smoke` may be skipped, since it never runs locally,
      and `LILY_PUBLISH_WITHOUT_RECEIPT=1` warns and goes ahead. `bin/ci --verify-receipt` is the gate, run by both publish
      scripts before a real publish outside CI; it also refuses when the tree is dirty now, not only when the receipt says so.
      Tested against handmade receipts (none, another SHA, a dirty receipt, a failed step, a dirty tree now, the override) and,
      in a clean scratch worktree, a green receipt that `write_receipt` itself wrote. The gate's own lines were run with `sh`
      for a real, a dry and a CI case; no publish script was run. `.ci/` is git-ignored.)_
- [~] **P24-T6 A clean-room mode.** `bin/ci --clean` runs the full gate in a fresh `git worktree` of `HEAD` with nothing carried over, and the Linux jobs in a container with `--platform linux/amd64`. _(2026-11-04: a worktree of `main` without the site's dependencies failed `bin/test` at `bin/generate-site-pages` with `MODULE_NOT_FOUND`, which a normal checkout hides.)_
  Verify: the clean run fails on a dependency missing from a lockfile that a normal run does not notice. _(2026-11-21: the worktree half is built. `bin/ci --clean [mode]` takes any mode and removes its worktree on any exit. The first runs found no lockfile gap, two misleading `bin/test` messages (fixed) and an Alpine step that made `--fast` need an install (now skipped without one); see [spec/local-ci](spec/local-ci/index.md#6-a-clean-room-mode). Open: the container for the Linux jobs, and an injected missing lockfile entry.)_
- [ ] **P24-T7 Trial `act` on one job.** Run `verify` and one Playwright job with `act` (not installed); record what does not work and what the arm64 versus amd64 images change. Reported gaps (concurrency, parts of the `github` context, `workflow_dispatch` inputs, service containers) are from secondary sources and unverified. Not a gate.
      Verify: the notes in `spec/local-ci` list each failure with its job.
- [ ] **P24-T8 Trial a Forgejo runner with the unchanged `ci.yml`.** Register a Forgejo Actions runner on the Mac or a small VM against Codeberg and run one job from the same file.
      Verify: one job runs green on the Forgejo runner, or the notes name why it cannot.
- [ ] **P24-T9 Decide on a second forge's CI.** _(Maintainer decision.)_ Options: Woodpecker on Codeberg by request form (hosted, "as-is and might break at any time", `linux/amd64` only), Forgejo Actions on your own runner (T8), a self-hosted GitHub runner, or none. A self-hosted runner on this public repository must run only `push` on `main`, never pull requests from forks. GitLab's open source program and the postponed GitHub self-hosted fee are unverified for 2026.
      Verify: the decision and its reason are recorded in `spec/local-ci`.
- [x] **P24-T10 Say what CI is for.** Once T2 exists: CI proves the clean-room result for an outside observer and holds the OIDC identity for publishing; the maintainer's gate is `bin/ci`. State it in `spec/tooling` and `docs/releasing.md`.
      Verify: both documents say it, and `bin/check-links` passes. _(2026-11-13: done in be89a5556; `spec/tooling` and `docs/releasing.md` both say it, and `bin/check-links` passes.)_
- [ ] **P24-T11 Measure before optimising.** Record each job's duration and cache hit rate for a month (`gh run list`, `gh run view`); the 13 jobs repeat the same installs, so a shared cache or a combined install may save more than any local tool.
      Verify: a table of job, median minutes and cache hits is in `spec/local-ci`.

## Phase 25 — WAI-ARIA across the full catalog (2026-11-06)

From [docs/aria-assessment.md](docs/aria-assessment.md), measured on all 609 components with `docs/aria-assessment.tsv` per component: 31 confirmed axe failures, 131 with incomplete key evidence, 300 with incomplete ARIA evidence, 146 with complete automated evidence, and no screen-reader result at all. Contract fixes go to every catalog, Svelte first. In order of harm:

- [x] **P25-T1 Stop naming generic elements.** _(2026-11-06: the 90 `-view` components with a plain `<span>` root are done in all eight catalogs, with Alpine regenerated. `aria-label` and Angular's and Web Components' invalid `role="text"` are gone; `label` is optional and renders as hidden text in a `.screen-reader-span`, with no inline style so strict CSP is unaffected. axe's `aria-prohibited-attr` fell from 43 pages to 7, and pages failing a WCAG rule from 67 to 31. The last seven followed the same day: `body-text` and `padding-reset` lose `aria-label`, which Angular, Blazor, HTML, Alpine and Nunjucks had added against the contract, and `framer`, `hero-headline`, `scroller`, `scroller-base` and `scroller-video` become `role="group"` when labelled. axe's `aria-prohibited-attr` is now 0 pages and pages failing a WCAG rule 24. The rating views are `role="img"`, `red-orange-yellow-green-blue-view` does not name its root, and `date-time-view` is a `<time>`, none of them prohibited. Left: P25-T14.)_
      _(2026-11-08: closed. P25-T14, the last part, is done, and the Nunjucks axe sweep, which runs `aria-prohibited-attr` with every other WCAG A and AA rule, passes on all 609 pages.)_ Verify: axe reports no `aria-prohibited-attr` on any Nunjucks page; a test in each catalog asserts the new shape.
- [x] **P25-T2 Fix the invalid roles and attributes.** `cascader` and `tree-select` (`role="combobox"` missing a required attribute), `slider-button` (`aria-valuenow` on a button), `chat-list` and `chat-nav` (`role="log"` removing the list in Nunjucks, absent in Svelte; choose one and port it). _(2026-11-06: `cascader` and `tree-select` carried `role="combobox"` on an unfocusable `<div>`. It is now on the trigger `<button>`, the APG select-only shape, with `aria-haspopup`, `aria-expanded`, `aria-label` and an `aria-controls` that `attachTreePopup` wires, in all nine catalogs, and the tree-popup pattern tester asserts it. Nunjucks `slider-button` is a `<button role="slider">` as elsewhere, and the contract's "implicit button role" line was stale. `chat-list` stays a list: Nunjucks drops `role="log"`, and `live` is opt-in.)_
      Verify: axe is clean on those pages, in each catalog that can run it.
- [x] **P25-T3 Name every popup and field.** `contextual-help` panel; then trace `mentions-input`, `transfer-list`, `scroller-video` (`role="img"` with no name), `date-time-now-input`, `autosuggest`, `editable-form`, `input-group` and `text-area-input-with-character-counter` to the macro or the demo, and fix whichever it is. _(2026-11-06: traced with axe on the Nunjucks pages; all 14 pages of T2 and T3 are clean. Components: the `contextual-help` panel takes `label`, as its trigger does, in all nine catalogs, and Nunjucks `date-time-now-input` puts the `dateLabel` and `timeLabel` it documented on its inputs. Demos: `mentions-input`, `transfer-list`, `autosuggest`, `editable-form`, `input-group`, `date-time-now-input` and `text-area-input-with-character-counter` never passed a name. `scroller-video` was already clean. Also found: the T2 fix wired `aria-controls` only at run time, so a server-rendered open `cascader` or `tree-select` in Nunjucks still failed; the macros now render it, with `id`.)_
      Verify: no `aria-dialog-name`, `aria-input-field-name`, `role-img-alt`, `button-name` or `label` finding.
- [x] **P25-T4 Fix the demo pages.** `aria-valid-attr-value` on `menu-bar`, `menu-bar-button` and `scroll-bar`; `command`, `document-list`, `section-list`, `description-list`, `timeline-list-item`, `tab-panel`, `grail-layout`, `newsletter-signup`, `headline`; and the empty demos that gave axe nothing to judge. Then rerun axe, since a real demo may show new findings. _(2026-11-06: all 609 pages now pass every WCAG 2.2 A and AA rule in axe within `<main>`, colour contrast aside. `grail-layout`, `newsletter-signup` and `headline` no longer failed when rerun; the rest were fixed in their demos, and `tree-link` got a 24-pixel target. The 14 placeholder demos now hold real content. That exposed one real defect, as this task predicted: Nunjucks and HTML `section-link` and `go-to-top` were `<a>`s with no `href`, so not links at all; they now default to `#top`, as in Svelte.)_
      Verify: no WCAG rule fails on any of the 609 Nunjucks pages.
- [x] **P25-T5 Key tests for the widgets with least evidence.** `carousel` and `navigation-menu` (no library), then the 27 with one library listed in the assessment. A shared pattern contract in `shared/pattern-contracts.json` where the APG has one, so each is written once. _(2026-11-06: none of the 29 has key code of its own to test in most libraries, so a test there would exercise nothing. `navigation-menu` has key tests in seven libraries and a browser-side reason for Nunjucks. The other 28 each have a recorded reason, re-read against the contracts: `popconfirm-dialog`, `coachmark` and `tooltip` leave Escape to the consumer, and say so. The native claims had never run, since jsdom and bUnit do not send them, so `e2e/native-keys.spec.ts` shows them in a real browser for `range-input`, `time-picker-input`, `week-input`, `date-time-local-input`, `search-input`, `popover` and `scroll-area`, and fails when the key is removed. `theme-select` is shown by a typed letter only: arrows did not change a closed select here, probably because macOS Chromium opens its list, so its arrow claim stays unproven. The shared pattern contract the task suggested does not fit: no APG pattern applies to a widget with no key code.)_
      Verify: each has a key test in all eight libraries, or a recorded reason; each new test is shown to fail when the behaviour is removed.
- [x] **P25-T6 Key tests for the rest of the 86 custom-key widgets.** The other 29 not yet in all eight libraries. _(2026-11-06: `bin/check-coverage` could not see a `runPattern` test, so 65 of its 359 allow-list entries were false, among them `splitter`, `cascader` and `action-bar`, recorded as handling no keys. It now reads pattern tests, and the list is 294: 180 native, 107 contract, 7 browser-side. A scan of each library's source finds no other listed component with key code of its own, and all four `tests/js` claims are real. Blazor `context-menu`, `dropdown-menu` and `navigation-menu` had keys in `.razor.js` with no test; `tests/js/menu-keys.test.mjs` covers them, and fails when the keys are removed. `generate-core --assess` still reads 31 of 88, because it counts a test in each library and knows no reasons, so this Verify line cannot be met as written and should be read as: every gap has a true reason.)_ _(Reopened 2026-11-07: that last clause was wrong. `bin/check-coverage` has `keys: false` for Nunjucks and no Web Components entry, so the allow-list never covered two of the eight libraries the assessment counts. Of the 87 custom-key widgets, 700 library cells: 382 tested, 128 native, 86 contract, 4 browser-side, 2 absent, 94 with no reason at all, 61 Nunjucks and 33 Web Components. 54 of the 94 are reasoned the same way in the other libraries. 40 have tested keys elsewhere: 33 in Nunjucks and 7 in Web Components. Most of those Nunjucks macros are markup only, and `widget-init.js` wires none of them, among them `tool-bar`, `dial`, `slider-button`, `pin-input-div` and `tree-menu`; `listbox` has a separate behaviour package, and the example app's scripts were not read. So the question there is whether the keys exist, not whether they are tested. Next: decide what a Nunjucks macro owes (keys, or a documented consumer job), bring Nunjucks and Web Components into the check, and report tested, reasoned and open separately.)_ _(2026-11-07, maintainer's decision: a macro owns its keys. `components/widget-init.js` and the new `macro-keys.js` now wire them: `tool-bar`, `dial`, `slider-button`, `pin-input-div`, `tree-menu`, `scroll-bar`, `tile-map`, `wheel-picker`, `horizontal-scroller`, `editable`, `editable-form`, `tour`, `listbox`, `file-tree`, the overflow in `navigation-menu`, and the rating, colour and status pickers as radio groups. `file-dialog` was a `<div role="dialog">`, with nothing to close it on Escape, and is now a `<dialog>`; dialogs take `modal`, for `showModal()`. Each has a key test, and `e2e/macro-keys.spec.ts` runs three in a real browser. `bin/check-coverage` now covers Nunjucks and Web Components, each gap with a reason, and `docs/aria-assessment.md` reports tested, reasoned and open cells. Correction to the note above: 88 widgets by 8 libraries is 704 cells, not 700. Open: 5 Web Components radio groups (`five-star-rating-picker`, `five-face-rating-picker`, `net-promoter-score-picker`, `red-amber-green-picker`, `red-orange-yellow-green-blue-picker`), whose buttons are `aria-pressed` inside `role="radiogroup"`, so the roles need fixing before the keys. The first Nunjucks Playwright failure on PR 352 was not explained at the time; the axe sweeps have since timed out at ten minutes on `main` and PR 353, with no finding, so the limit is now twenty. Closed the same day, the maintainer approving: their buttons are `role="radio"` with `aria-checked`, as in Nunjucks and HTML, the pickers run `attachRadioGroup`, and 10 entries in `aria-baseline.allow.json` record the difference from Svelte.)_
      Verify: every custom-key cell in the assessment is tested or has a true reason, and the open count is 0.
- [~] **P25-T7 ARIA assertions.** 397 of the 526 ARIA contracts are not asserted in all eight libraries. Generate them from each `## ARIA` section where possible, as `bin/check-coverage` does for keys, and add a gap list that may only shrink. _(2026-11-06: the `## ARIA` prose is too conditional to generate from: 90 of 246 role claims did not match the render, 41 of them a stale `role="text"`, now fixed. So `shared/aria-baseline.json` records what Svelte renders on each root, its role and `aria-*` names, and the `generic-name` sweep in React, Vue, Angular, Nunjucks and Web Components compares with it, in `aria-baseline.allow.json`, a list that may only shrink. React and Vue match exactly, after the eight mockups got `role="img"` and a `label`, and `loading` its `aria-live`. Angular got back `role="list"` on four lists, `role="img"` on `figure`, `role="search"`, `aria-roledescription` on `carousel` and `aria-hidden` on `skeleton`, and lists 11 with reasons, mostly the contract and Svelte disagreeing on a root. Nunjucks fell from 107 to 66 once its tables got `role="grid"` and `gridcell`, its lists `role="list"`, its status components `aria-live`, and 18 of the 66 are its deliberate radio-pattern pickers. Web Components lists 18, all with reasons, after `phase-banner`, `contents-link`, `timer-button`, `avatar-image` and `kanban-table` were fixed, and `kanban-table`'s contract moved from a `<div role="region">` it had outgrown to the `<table role="grid">` every catalog renders. `bin/check-aria-baseline` (in `bin/test`) reads HTML and Blazor the same way: 118 differences, 49 fixed, 69 listed, of which most HTML ones are the same radio pickers and label-dependent roles. Left: Nunjucks 40 and those 69, unported; and the root only, not inner elements. Svelte `red-amber-green-picker` hardcodes English option text, against the no-strings rule.)_ _(2026-11-07: the 102 entries still marked "Not ported yet" are each settled. 53 are ported. In Nunjucks: `care-card`, `medical-banner-box-for-danger`, `resizable` and `floating-panel` are `role="region"`; `warning-callout` is `role="alert"`; `timeout-dialog` is `role="alertdialog"`; `timer` is `role="timer"`; `timer-button` has `aria-live`; `organization` and `person` are `<article>`s; `figure` is `role="img"` when labelled; `separator`, `signature-pad` and `tree-list-item` match Svelte, and `tour-list-item` takes a `label` and hides a step that is not current; `text-input-with-search` is a search landmark. In HTML: `banner`, `banner-box`, `medical-banner-box`, `notification`, `progress-spinner`, `sonner` and `segment-group-item` have Svelte's role; `error-summary` is named by its title; `progress-circle` has its values; `slider` is the contract's `<input type="range">`; `search-input`, `sidebar` and `time-picker-input` lose an explicit role (`time-picker-input`'s was `radiogroup`). In Blazor: the six `*-picker-button`s gain `Value`, `Selected` and `Disabled`, so `aria-pressed`; `progress-circle` gains `Value`, `Min` and `Max`; `overlay-container` gains `Open`; `carousel` its role description; `phase-banner` and `tile` are groups when labelled; `header`, `navigation-menu` and `kanban-table-body` lose a wrong explicit role. The rest keep an entry with a true reason: the contract's element where Svelte's differs (`accordion-list`, `address-input`, `card`, `panel`, `mutually-exclusive`, `video-player`, `tag-group`), native inputs, different shapes (`call-to-action`, `editable`, `tile`, `footnote`), the radio-role buttons, and two static-read artifacts. The contract's `role="group"` and `aria-roledescription="step"` on a `tour-list-item` `<li>` took it out of its list, which axe's `list` rule failed in the Nunjucks browser sweep. Maintainer's decision, the same day: keep the list. The contract, Svelte, React, Vue, Angular, Blazor, Web Components and Alpine drop both attributes, so the `<li>` stays a list item, named by its `aria-label`; the Web Components axe test now runs the `list` rule it had skipped for this reason. One was an open question, settled 2026-11-09 (P25-T25): Nunjucks `toggle-button` kept the APG toggle button (`aria-pressed`) where the contract and Svelte said `role="switch"`, and the maintainer chose `aria-pressed` for every catalog. The HTML and Blazor list is 64 to 28 entries, Nunjucks 61 to 39, counting the `emoji-character-picker` entry PR 355 removed; no entry says "Not ported yet".)_
  Verify: 526 of 526, or an allow-listed reason each; the gate is in `bin/test`.
- [ ] **P25-T8 A second Core tier.** Add the hardest APG widgets to `bin/generate-core` as their own tier, with separate figures: `combobox`, `listbox`, `slider`, `splitter`, `tooltip`, `popover`, `autosuggest`, `multi-select`, `tool-bar`, `segment-group`, `file-tree`, `tree-menu`, `command`, `carousel`. Add e2e in three browsers and matrix rows.
      Verify: `bin/generate-core --check`; the first tier's figures do not change.
- [x] **P25-T9 Settle colour contrast.** Rerun the ten pages after the theme and transitions settle, in the default theme and a dark one. _(2026-11-06: measured on all 609 pages with transitions off, not ten: 27 failures in the default theme and 255 in dark, now 0 and 0, and the sweep gates both. The cause was the app: fixed `--nhsuk-*` colours ignored the theme, and unlayered `a` and heading rules beat `@layer lily`. The tokens now follow the theme under `[data-theme]`. In the themes: `.split-button-primary` and `.government-banner-toggle` were unstyled, links on government chrome were dark on dark, `.sticky-promo-banner` had no background, `.watermark` styled the root as the overlay, so a watermark's content rendered at 8% opacity, and `[class$="-link"]` could miss 4.5:1. Only the Nunjucks app has this token fix; the other example apps are unmeasured, P25-T11. The other 61 themes are not measured on the pages either, only by `bin/check-theme --contrast`.)_
      Verify: each is a confirmed pass or a fixed failure.
- [x] **P25-T10 Make the axe sweep permanent.** A committed Nunjucks spec over every page that CI runs, starting with the current failures allow-listed, a list that may only shrink. Open widgets too: closed popups hide most ARIA from axe. Add `docs/aria-assessment.tsv` to the generators so it cannot go stale. _(2026-11-06: `e2e/axe-sweep.spec.ts` in the Nunjucks app, with `axe-sweep.allow.json`, empty. A second test forces each page's popovers, dialogs, details and hidden panels open: 94 of them across the catalog, and none fails. `bin/generate-core` now writes `docs/aria-assessment.tsv` and the tables in `docs/aria-assessment.md`, so they cannot go stale, from the same definitions, except that a key contract now means the section names a key other than Tab, 156 rather than 180.)_
      Verify: a new violation fails CI.
- [~] **P25-T11 Reach the other catalogs.** axe ran on Nunjucks only, and the Svelte `/components` pages render static markup, not live components. Run real rendered components through axe in the unit suites, or on live demo routes. _(2026-11-06: measured once, not yet permanent: axe in jsdom on every rendered component in Svelte, React, Vue, Angular and Web Components takes seconds. React and Vue show nothing Svelte does not. Most of the 75 findings are artifacts of rendering a part alone, such as a `listitem` with no list, or sub-labels the sweep does not pass. Left: `axe-core` as a dev dependency of each catalog, so this runs in the sweeps with an allow-list; and live routes for the rest. jsdom has no layout, so this cannot replace the browser sweep.)_
  Verify: each catalog has an axe run on rendered components.
- [ ] **P25-T12 Screen-reader evidence.** _(Needs a person.)_ Fill the matrix for the 40 candidates: the two VoiceOver columns first ([session script](docs/screen-reader-session.md)), then NVDA, JAWS and TalkBack. Nothing can be called compliant until this has results.
      Verify: `bin/generate-core` shows Core members above zero.
- [ ] **P25-T13 An independent audit.** _(Maintainer decision; [docs/audit-readiness.md](docs/audit-readiness.md).)_ After T1 to T4, T12 and a published statement of what is covered.

- [x] **P25-T14 Named generic roots axe cannot see.** A demo with no `label` hides this defect from axe. Rendering every Nunjucks macro with a `label` found 30 components with a `<div>` or `<span>` root, `aria-label` and no role ([list](docs/aria-assessment.md#what-axe-cannot-see)). For each, decide as in P25-T1: no name at all, `role="group"`, or hidden text. Render the other catalogs the same way, and add the check to the suite so a new one fails. _(2026-11-06: rendering with a `label` in Svelte, React, Vue and Nunjucks, and reading the HTML templates, found 91 distinct components before these fixes. Adding Angular and Web Components renders, and reading Blazor's roots, found 100 still open after 23 fixes: Angular 71, Web Components 19, Svelte 18, Blazor 16, React 9, Vue 9, Nunjucks 7, HTML 64. Angular's unrendered count later fell to 3. Done: `announcement-banner`, `badge`, `inset-text`, `medical-banner-box-for-advice`, `scroll-area`, `share-page` and `success-panel`, whose ports had dropped the role Svelte has, Angular on all seven; and `affix`, `container-with-fixed-width`, `container-with-fluid-width`, `flex-stack`, `grid`, `masonry` and `postal-code-view`, whose ports had added a label that Svelte and the contract do not have; and `addressograph-box`, `answer`, `banner-box`, `clamp-text`, `comment`, `draft`, `medical-banner-box`, `question` and `split-view`, which are now `role="group"` when labelled; and 24 Angular components that had dropped a fixed Svelte role, among them `warning-callout`, `timer` and `progress-spinner`. `aspect-ratio-container`, `avatar-text`, `byline`, `container`, `content-block`, `description-list-item`, `grail-layout`, `headline`, `hint`, `skeleton` and `watermark` lost a label their ports had added. Left in that group: `character`, `icon`, `overlay-container`, `signature-pad`, `beach-ball`, `resizable`, `status-tag` and `address-input` need reading. `success-panel` is `role="status"`, as in Svelte: its contract's `role="alert"` with `aria-live="polite"` contradicted itself.)_ _(A `generic-name` test in Svelte, React, Vue, Angular, Web Components and Nunjucks now fails on a new case, or a fixed one left on its allow-list; 19 remain listed, and Svelte's list is empty. Blazor and HTML have no such test yet. 2026-11-06: every list is empty. `status-tag` is a static label in every catalog, as its contract and `AGENTS/accessibility.md` say: no `role="status"`, and `label` is hidden text; `address-input` is `role="group"` as in Svelte; Nunjucks `character` has its role; and the Web Components test no longer counts an upgraded `<li>` as generic. `bin/check-generic-names` (in `bin/test`) covers Blazor and HTML, with an empty allow-list: 25 HTML components got the role Svelte has or lost a name it does not have, `card` and `panel` are `role="group"` when labelled in Blazor, and 14 HTML components got their contract's element, among them `table` and its five parts, which were `<div>`s, so Alpine's did too.)_ Verify: no rendered component in any catalog names a generic root, and every allow-list is empty.

- [x] **P25-T15 Angular stub ports.** At least 74 Angular components, after the ports below, have no input beyond `label` and `className` while Svelte has more, among them `alert`, `button`, `form` and `fieldset`. Angular `caption`, `image` and `hint` also render the wrong root element. `ProgressBar` has no `value` and `Toast` has no `urgent`, so a role cannot be right. `bin/check-port-logic` does not see them. _(2026-11-06: `alert`, `notification`, `toast`, `progress-bar` and `progress-circle` are ported, so Angular announces them. `button` takes `type`, `disabled` and `pressed`, `fieldset` takes `legend` and `disabled`, and `form` emits `resetted`.)_ _(Also 2026-11-06: `bin/check-port-logic` now compares all 1,586 Svelte props with their Angular ports, and 221 more are ported. 14 stay in `bin/check-port-logic.allow.json` with a reason: nine are outputs Angular names differently, three are dead Svelte props, `kbd` takes no name and `tool-call` projects `[toolCallSummary]`. Porting found `checkbox-input` with no `checked`, `role="grid"` and `gridcell` dropped from the four tables, `role="text"` left on `five-face-rating-view` and `five-star-rating-view`, and a file input bound to a value. `image`, `hint`, `footnote`, `error-message` and `timer` now have their contract's root, `caption` the `<figcaption>` Svelte renders. Breaking: `avatar` takes `alt` for `label`, `postal-code-view` takes `text` for `value`, and `image`, `caption`, `section-heading` and `theme-provider` lose `label`. `summary-list` is now `<dl>` and `summary-list-item` a `<div>` holding `<dt>` and `<dd>` in the contract and every catalog: Angular, Blazor, HTML and Alpine had `<ol>`/`<li>`, and `<dt>` is invalid in `<li>`. Breaking there: the Angular selector is `div[lily-summary-list-item]` with `term`, and Blazor takes `Term` for `Label`. Named slots render their wrapper even when empty, as the chart `[dataTable]` slots do.)_ Verify: every Svelte prop has an Angular input, or a recorded reason.

- [x] **P25-T16 Names on elements that cannot take one.** `citation`, `code`, `code-block`, `review-date`, `kbd` and `kbd-shortcut` put `aria-label` on `<cite>`, `<code>`, `<pre>`, `<time>` and `<kbd>` in Svelte, so `shared/aria-baseline.json` carries it to the ports. axe's `aria-prohibited-attr` flagged them on Angular and on Svelte `kbd-shortcut`. Decide as in P25-T1: no name, a role, or hidden text. _(2026-11-07: hidden text where the label adds context (`citation`, `review-date`), and hidden text with the visible keys `aria-hidden` where it replaces what is spoken (`kbd`, `kbd-shortcut`). `code-block` is `role="region"` when labelled, as its contract says, and `code` loses `label`, which its contract never had, because hidden text would land in copied code. No screen reader has checked any of it.)_ Verify: no such name in any catalog, and the baseline regenerated.

- [x] **P25-T17 The table grids keep their promise.** `data-table`, `calendar-table`, `gantt-table` and the four calendar view tables (`calendar-year-table`, `calendar-month-table`, `calendar-week-table`, `calendar-day-table`) render `role="grid"` in every catalog, which promises arrow keys, while their contracts called them passive (P23-T1). `kanban-table` had the same contradiction and got `attachGrid` the same day. _(2026-11-07, maintainer's decision: add the keys. All seven run `attachGrid` from `shared/widget-keys.ts` in all nine catalogs, the contracts list the keys, and each has the shared grid contract as a test in every catalog, which fails in Svelte when the keys are removed. The `data-grid`, `calendar` and `gantt-chart` helpers that compose them set `data-consumer-keys` wherever they compose the headless table (Svelte, React, Vue, Angular, Blazor, Nunjucks, and the Web Components Gantt chart), so their own keys are not doubled: PageUp is a month in a calendar, not ten rows. Their suites pass either way, because both handlers move from the same cell, so nothing proves the opt-out yet. Tested custom-key cells: 366 to 422. `emoji-character-picker` is a `role="grid"` with no keys too, and not in this task. The browser pattern runner now lets a task pass after `setup`, so a MutationObserver sees the rows it adds.)_ Verify: every `role="grid"` table in the catalog has the grid contract as a test in all eight libraries and in Alpine.

- [x] **P25-T18 One shape for the status pickers.** `red-amber-green-picker` and `red-orange-yellow-green-blue-picker` are a native `<select>` with English option text in Svelte, React, Vue, Angular, Blazor and Alpine, and a `role="radiogroup"` of `*-picker-button` children in HTML, Nunjucks and Web Components; HTML's has no keys, and the keys allow-list called it a native select. _(2026-11-07, maintainer's decision, corrected the same day: the first answer chose a `<div>` of `*-picker-button` children, on my claim that the other four pickers had that shape. Only Nunjucks and Web Components do; in the other seven catalogs `five-star-rating-picker` and its siblings are a `<fieldset role="radiogroup">` of native radios. The maintainer then chose that shape. Both pickers are now a `<fieldset role="radiogroup">` of native radios in all nine catalogs, with each option's text from a required `statusLabel` (Nunjucks `statusLabels`, Web Components `{status}-label` attributes or a `statusLabel` property), and the value itself when none is given; the contract records the `<fieldset>` naming exception. Each catalog tests the shape, the consumer's text, the two-way value and the arrows, where its runner can play them: Blazor's bUnit cannot, and the HTML browser test shows them. Breaking: the `<select>` is gone, and Blazor and Angular lose `RedLabel`/`redLabel` and the rest. Nunjucks `*-picker-button` loses its English default text. The `*-picker-button` parts stay, standalone; their docs no longer say the picker contains them. The ARIA baseline is regenerated, and eight `check-html-tags`, twelve keys and ten ARIA allow-list entries are gone.)_ Verify: every catalog renders a `<fieldset role="radiogroup">` of native radios whose text is the consumer's, with the radio keys tested, and no option text is hardcoded.

- [x] **P25-T19 The rating pickers are native radios everywhere.** `five-star-rating-picker`, `five-face-rating-picker` and `net-promoter-score-picker` were a `<div role="radiogroup">` of `*-picker-button` children in Nunjucks and Web Components, while the other seven catalogs render native radios. _(2026-11-07, maintainer-directed: both now render a `<fieldset role="radiogroup">` of native radios, with Svelte's props: `starLabels` and `labels` in Nunjucks, `label-N` attributes or the `starLabel` and `labels` properties in Web Components, the numbers alone by default; `autoInit()` no longer wires them. `net-promoter-score-picker` was split further: Angular and Blazor wrapped its radios in a `<div>`, HTML's was an empty shell with no radios, and its contract said `<div>`. All nine are now the `<fieldset>`, and the contract records the naming exception as `five-star-rating-picker`'s does. Six `check-html-tags` entries are gone. The `*-picker-button` parts stay, for a consumer's own group. `color-picker` is a `<div>` in Svelte too, and not in this task.)_ Verify: the three render a `<fieldset role="radiogroup">` of native radios in every catalog, and `bin/check-html-tags` lists none of them.

- [x] **P25-T20 `emoji-character-picker` is not a grid.** It rendered `role="grid"` in eight catalogs, and `role="dialog"` hidden by default in Nunjucks, with no keys and a contract that called it passive; the demo was loose `<button>`s, not rows of cells. _(2026-11-07, maintainer's decision: drop the grid role. It is a `<div role="group">` named by `label` in all nine catalogs, holding the consumer's emoji buttons, whose keys are their own. Nunjucks loses `open` and `hidden`. The contract, the docs and the demos use buttons with an `aria-label` per emoji; the ARIA baseline is regenerated, and one Nunjucks allow-list entry is gone.)_ Verify: no catalog renders `role="grid"` or `role="dialog"` on `emoji-character-picker`.
      Verify: an external report, linked from the conformance report.

## Phase 26 — Wheel picker lessons from detent (2026-11-10)

From [spec/detent-lessons](spec/detent-lessons/index.md), a review of detent and svelte-detent. Order: T2, T1, T3, then T6, T5, T7;
T4 is a maintainer decision.

- [x] **P26-T1 Scrolling chooses.** When `.wheel-picker-list` stops scrolling (`scrollend`, or a short pause after the last `scroll`
      where `scrollend` is missing), choose the enabled option nearest the list's middle, and re-centre if it was disabled. The
      nearest rule is a pure function in `shared/wheel-picker.ts` with tests. Landing on the option held stays a no-op, so the script's
      own centring cannot loop. Svelte first, then React, Vue, Angular, Web Components, Alpine, the HTML script and Nunjucks
      `macro-keys.js`; Blazor records why it cannot without JS interop.
      Verify: a real-browser test in each example app with script scrolls the wheel by mouse wheel and checks that `aria-selected`
      and the hidden input follow the centre, and that `onChange` (or `change`) fired once. _(2026-11-10: `watchWheelScroll` and `wheelIndexNearest` in `shared/wheel-picker.ts`, used by
      Svelte, React, Vue, Angular, Web Components, Alpine, the HTML script and Nunjucks. A scroll chooses only after a gesture (a
      wheel, a touch, a pointer on the scroll bar), because a theme whose ends cannot reach the middle would otherwise let the
      component's own centring pick the wrong option after Home. Blazor does not, without JS interop (P26-T10). Each catalog has
      jsdom tests with laid-out boxes; `e2e/time-wheels.spec.ts` turns the hours wheel with the mouse in Chromium and WebKit and
      checks the value, the hidden input and the centring. Running that spec in WebKit for the first time found a demo defect: a
      form reset also resets an `<output>` inside the form, and WebKit replaces its text, so Svelte's updates went to a detached
      node; the readout now sits outside the form.)_
- [x] **P26-T2 The ends reach the centre.** The 63 themes give `.wheel-picker-list` block padding (or `scroll-padding-block`) of half
      the list less half a row, so the first and last options can rest in the centre. _(2026-11-10: five rows of `max(2.75em, 44px)` with two rows of
      block padding, in all 63 themes and their copies. The list is now `position: relative` too: the component centres an option by
      its `offsetTop`, which was measured from the wrong element before. `e2e/wheel-picker-theme.spec.ts` in the SvelteKit app checks
      both ends, and fails 103px off centre without the padding; it runs in Chromium and WebKit locally, and Firefox only in CI,
      because Firefox does not launch on this machine.)_
      Verify: `bin/check-theme` passes, and an e2e test scrolls to each end and finds that option centred.
- [x] **P26-T3 Wheel picker forms.** The hidden input is `disabled` when the picker is, so a disabled picker is not submitted; form
      reset restores the first value, as the editors do; a `form` attribute reaches the hidden input; the docs say `required` does not
      apply. All nine catalogs.
      Verify: each catalog tests that a disabled picker is missing from `FormData` and that reset restores the value. _(2026-11-10: all nine catalogs. The hidden input is disabled with the picker and takes `form`.
      Form reset was handled only in Angular and the HTML script; it is now in Svelte, React (through `onChange`), Vue, Web
      Components, Alpine, Nunjucks and Angular (which now follows a `form` id too). Alpine had no hidden input at all; its snippet
      now has one, `x-bind="input"`. Blazor has no reset: it reads no form without JS interop, recorded in its notes. Each catalog
      tests it, and `e2e/time-wheels.spec.ts` resets two wheels in a real browser.)_
- [x] **P26-T4 Horizontal wheel (maintainer decision).** An `orientation` prop: horizontal sets `aria-orientation`, uses ArrowLeft and
      ArrowRight, and swaps them under `dir="rtl"`. Build it only for a real horizontal use; `segment-group` and `carousel` cover most.
      Verify: built with key tests in every catalog, or declined with a reason in the topic. _(2026-11-10, built at the maintainer's request: `orientation` in all nine catalogs, on
      `wheelMoveKey` and `isWheelRtl` in `shared/wheel-picker.ts`, and a horizontal layout in the 63 themes, whose ends can centre
      too (checked in Chromium and WebKit). Centring now scrolls by the distance between the two middles, which works on either
      axis and right-to-left. Blazor does not swap the arrows right-to-left, because it cannot read `dir`.)_
- [x] **P26-T5 A drum recipe in CSS.** Document, and offer as one opt-in theme class, a wheel look on `animation-timeline: view()`,
      inside `@supports` and `prefers-reduced-motion: no-preference`, with no script. Try `scroll-snap-stop: always` with a notched mouse
      wheel and a trackpad, and record the result.
      Verify: an e2e test finds no animation under reduced motion; the result is in the topic. _(2026-11-10: `.wheel-picker-drum` in the 63 themes, `transform` only, so no option loses contrast;
      the same spec checks it animates where `animation-timeline` exists and not under reduced motion. `scroll-snap-stop: always`
      changed nothing for synthetic 100px wheel events in Chromium (2.02 rows either way), so it is not adopted; no real notched
      wheel or trackpad was tried.)_
- [x] **P26-T6 Several wheels as one control.** A composition pattern in `AGENTS/components.md`: a `role="group"` named by a visible
      label, one `WheelPicker` per part, each labelled, in the consumer's order. Then close the open item in the `wheel-picker` spec:
      `date-time-picker` uses it for its time columns, or records why not.
      Verify: the pattern has an example page with an e2e test; the `wheel-picker` spec item is closed. _(2026-11-10: the pattern is in `AGENTS/components.md`, with a `Fieldset` and its legend rather than
      a `role="group"`, since native grouping comes first. `/time-wheels` in the SvelteKit app, with `e2e/time-wheels.spec.ts`, and
      in its axe and responsive sweeps. `date-time-picker` keeps native `<select>` time controls; the reason is in
      `spec/date-time-picker`.)_
- [x] **P26-T7 A rule for animated text.** In `AGENTS/accessibility.md`: the real text stays in the DOM at rest, an animated copy is
      `aria-hidden` and gone at rest, intermediate values are never announced, and reduced motion makes the change immediate. Check
      `streaming-text` and the timers against it.
      Verify: the rule is in the file, and each component checked is listed as meeting it or as a new task. _(2026-11-10: the rule is in `AGENTS/accessibility.md`. Checked in Svelte: `streaming-text` and
      `thinking` meet it (`aria-busy` while they fill), and `loading` animates nothing. `timer` does not, so it is P26-T8, and
      `character-counter` announces every keystroke, so it is P26-T9.)_
- [x] **P26-T8 `timer` is not live.** `role="timer"` is `aria-live="off"` by default, because a value that changes every second
      floods a screen reader; every catalog adds `aria-live="polite"`, which announces each tick. Drop it, and document how a consumer
      announces a milestone ("one minute left") through a separate status region. Breaking for anyone relying on the announcements.
      Verify: no catalog renders `aria-live` on `timer`, and the docs show the milestone pattern. _(2026-11-10, done at the maintainer's request: `timer` renders no `aria-live` in any catalog; Alpine
      already did not. The docs show the milestone pattern, a separate `role="status"` with the consumer's words, and point to WCAG
      2.2.1. Each catalog tests that `aria-live` is absent, Angular and Blazor for the first time; `shared/aria-baseline.json` is
      regenerated. `timer-button` keeps its live region, which its own docs already warn about.)_
- [x] **P26-T9 `character-counter` announces once the typing pauses.** It is `role="status"` and announces every keystroke. Follow
      GOV.UK's character count: keep the visible count live-free, and update a visually hidden status after a pause in typing.
      Verify: each catalog tests that a run of keystrokes yields one announcement. _(2026-11-10: in all nine catalogs, for `character-counter` and `text-area-input-with-character-counter`.
      The visible count is `aria-hidden`, and a visually hidden `role="status"` (`.screen-reader-span`, which the themes already hide)
      takes the same text once the count has been quiet for `announceDelay` ms (default 1000; `announce-delay` in Web Components
      and HTML, `AnnounceDelay` in Blazor). The root loses `role` and `aria-live`. Each catalog has a fake-timer test that a run of
      changes yields one change to the status; Blazor holds the status back with a small `DelayedContent` component, public only
      because Razor finds public components, so the consumer's own words wait too. Found on the way: the HTML composite's script
      did not parse (`var text-area-input = …`, a rename gone wrong), so its counter never moved; the Nunjucks composite used an
      `<output>` that no script updated, and the standalone macro rendered an invalid `for` on a `<span>`. Both now update through
      `widget-init.js` (`data-for` for the standalone one), and the HTML snippets have browser tests. The canonical demos are fixed;
      the composite's had an `aria-label` broken by unescaped quotes.)_
- [x] **P26-T10 Blazor wheel picker on a JS module.** Blazor's `WheelPicker` uses no JS interop, so it cannot call `preventDefault`
      per key, re-centre, read `dir` or hear a form reset. Other Blazor components ship a `.razor.js` module; give this one the same.
      Verify: bUnit and an e2e test in the Blazor examples app cover the four. _(2026-11-10: `WheelPicker.razor.js`, loaded once interactive, with `wwwroot/wheel-picker.js`
      generated from `shared/wheel-picker.ts` by `bin/sync-shared-modules`. It calls `preventDefault` for the handled keys, re-centres,
      reports `dir`, chooses what the user scrolls to (through `watchWheelScroll`) and hears a form reset; .NET takes
      `OnWheelDirection`, `OnWheelChoose` and `OnWheelReset`. bUnit tests the module's attach and the three callbacks, and
      `/demos/composed-inputs` in the Blazor examples app, with `e2e/composed-inputs.spec.ts`, tests the four in Chromium. Under
      static rendering none of it runs, as for the other Blazor modules.)_

## Phase 27 — Healthcare user interfaces (2026-11-13)

From [spec/healthcare-ui](spec/healthcare-ui/index.md), research into clinical portals, results and reporting, medicines,
decision support and hospital dashboards. Order: T1 first (the others format through it), then T2 to T7, then T8 to T10. Each
new component goes through `bin/new-component` into all nine catalogs, Svelte first. T11 and T12 are maintainer decisions.
Lily ships no clinical logic: a task that would compute a score, centile, dose or range is out of scope.

- [x] **P27-T1 `shared/clinical-format.ts`.** Pure functions: `formatQuantity(value, unit, locale)` (no trailing zero, a leading
      zero, a space before the unit, through `Intl.NumberFormat`) and `ageParts(birth, at)` (the CUI age bands as numbers and a
      unit key, no words). Synced by `bin/sync-shared-modules`.
      Verify: unit tests for `5` not `5.0`, `0.5` not `.5`, locales with a comma decimal, and every age band boundary; `bin/sync-shared-modules --check` passes. _(2026-11-14: done. `shared/clinical-format.ts`, 19 tests, synced into the five TypeScript libraries, their example apps and Alpine, and exported from each library's index; Blazor has a C# port, `ClinicalFormat`, with its own tests. Number and unit are joined by a no-break space.)_
- [x] **P27-T2 `observation-view`.** A `<span>` with `-value`, `-unit`, `-range` and `-flag` parts. `interpretation` takes a FHIR
      v3 code (`N`, `L`, `H`, `LL`, `HH`, `A`, …) and renders `data-interpretation`; the flag text comes from `flagLabels`; `status`
      is `final`, `preliminary`, `not-recorded` or `unavailable`, each with consumer text.
      Verify: each catalog tests a code's label and data attribute, and that `not-recorded` and `unavailable` render different text; `bin/check-worldwide` and `bin/check-built-english` pass. _(2026-11-14: done in all nine catalogs, with tests in each. A missing `flagLabel` for an abnormal code, or a missing `statusLabel`, raises `warnMissingProp` in Svelte, React, Vue and Angular.)_
- [x] **P27-T3 `allergy-list` and `allergy-list-item`.** `status` is required: `known`, `none-known`, `not-recorded` or
      `unavailable`, each with consumer text, so the list is never blank. Items have substance, reaction and severity parts and a
      last-updated `<time>`.
      Verify: a missing `status` raises the development warning (`bin/check-dev-warnings`); each status renders its text; the 320px sweep shows no truncation. _(2026-11-14: done in all nine catalogs. The missing-status warning is the new `warnMissingProp`, tested in Svelte, React, Vue and Angular; `bin/check-dev-warnings` covers only missing names, so it does not see it. Angular's item is `li[lily-allergy-list-item]` and Web Components' upgrades in place, so the list keeps real `<li>` children.)_
- [x] **P27-T4 `medication-view`.** Name, strength, form, route and frequency parts; never truncated; tall man letters as
      consumer-marked segments (no bundled list); the strength through `formatQuantity`.
      Verify: each catalog tests the parts and a tall man segment; the 320px sweep with a long name shows it wrapped, not cut. _(2026-11-14: done in all nine catalogs. Changed from the plan: the strength is a string the consumer formats (with `formatQuantity`), and tall man letters are never detected, only marked by the consumer (`nameSegments`), since a capitals rule would mark salt suffixes such as HCl.)_
- [x] **P27-T5 `decision-support-card`.** The CDS Hooks card: required `summary`, `indicator` (`info`, `warning`, `critical`, as
      `data-indicator`) and `sourceLabel`; detail in the slot; suggestions as buttons (`selectionBehavior` `at-most-one` or `any`);
      links as links; dismissing with `overrideReasons` asks for one. Not a live region by default.
      Verify: key and ARIA tests in all nine catalogs; a test that dismissal without a reason is refused when reasons are given; an axe-clean demo. _(2026-11-14: done in all nine catalogs, with key tests (Enter and Space on suggestions, a refused dismissal) in Svelte, React, Vue, Angular and Web Components, a refused dismissal in Blazor, and native `required` validation in HTML, Nunjucks and Alpine, checked in real Chrome for HTML. `selectionBehavior` is the consumer's to enforce. Axe-clean on the SvelteKit page.)_
- [x] **P27-T6 `early-warning-score-view`.** A score, `data-band`, the scoring system's name and the consumer's escalation text.
      Display only.
      Verify: each catalog tests the band attribute and text; its `AGENTS.md` says it computes nothing, and review finds no scoring code. _(2026-11-14: done in all nine catalogs; a band without words raises a development warning; no scoring code.)_
- [x] **P27-T7 `age-view`.** An age in consumer-chosen units, from `ageParts()`; words from `Intl.DurationFormat` or the consumer.
      Verify: tests at the band boundaries in Svelte and one port; `bin/check-built-english` passes. _(2026-11-14: done in all nine catalogs; band boundaries are tested in the shared module and in Blazor's port.)_
- [x] **P27-T8 Patient banner rules.** On the existing composition (P22, DHCW item 3): two identifiers, a deceased state as
      `data-deceased` plus text, consumer text for each missing value, no truncation, allergies through P27-T3. In
      `medical-banner`'s docs and `AGENTS/components.md`.
      Verify: an e2e test at 320px with a long name and many allergies finds every field visible and unclipped. _(2026-11-14: done. Rules in `components/medical-banner/index.md` and `AGENTS/components.md`; `/patient-banner` in the SvelteKit app; `e2e/patient-banner.spec.ts` passes in Chromium and WebKit, and fails when a field is clipped with an ellipsis.)_
- [x] **P27-T9 Five example pages.** In the SvelteKit app: an International Patient Summary (allergies, medicines, problems,
      with an empty reason), a ward board (changes summarised in one polite region, not announced one by one), a medicines
      administration chart on `data-table`, an observations chart on `line-chart` with its data table, an SBAR handover form.
      Verify: each page has an e2e spec, passes the axe catalog, and is completed by keyboard alone. _(2026-11-14: done. `/patient-summary`, `/ward-board`, `/medicines-administration`, `/observations-chart` and `/handover` in the SvelteKit app, linked from its home page. `e2e/healthcare-pages.spec.ts` runs axe on each and checks its rule, and passes in Chromium and WebKit (Firefox only in CI); the handover is completed by keyboard alone, with Option+Tab to the button in WebKit as Safari needs. Blanking a chart cell makes it fail.)_
- [x] **P27-T10 `docs/patterns/healthcare/index.md`.** Alert tiering (inline, visible, interrupting only for critical with a reason),
      wrong-patient safeguards (two identifiers; restriction declined, with the JAMA 2019 trial), dates and times
      (unambiguous month, explicit `hourCycle`, never a default), the regulation note, and what Lily does not do.
      Verify: the page exists, is linked from the site, and `bin/check-links` passes. _(2026-11-14: done. `docs/patterns/healthcare/index.md`, linked from the spec and from each of the seven healthcare components' pages; the site has no route for pattern docs, so the link is from the component pages built from them. `bin/check-links` passes. Since 2026-11-14 the guide is also a site page, `/patterns/healthcare/`, with unreviewed machine translations in every site language, linked from the same component pages.)_
- [x] **P27-T11 `body-map` (maintainer decision).** A consumer SVG whose regions are buttons, with a list alternative.
      Verify: built with key tests, or declined with a reason in the topic. _(2026-11-14: approved by the maintainer. Built 2026-11-14: `body-map` in all nine catalogs, a `<fieldset>` with a legend, the consumer's drawing (`aria-hidden`) and a real checkbox per region, so it submits with the form and needs no script; changed from the plan's buttons to checkboxes, following the choice-chip rule. Where script runs, a click on a `data-region` shape toggles it and chosen shapes get `data-selected`; Blazor's `Drawing` fragment receives the chosen ids instead (no JS interop). Tests in every catalog, Space in the TypeScript ones.)_
- [x] **P27-T12 A 0 to 10 rating scale (maintainer decision).** Generalise `net-promoter-score-picker` or add
      `numeric-rating-scale-picker`. Either way, `five-face-rating-picker`'s docs say it is not a validated pain scale.
      Verify: the decision is in the topic, and the `five-face-rating-picker` note is in its `index.md`. _(2026-11-14: approved by the maintainer. Built 2026-11-14 as a new component, not by generalising `net-promoter-score-picker` (whose contract stays): `numeric-rating-scale-picker` in all nine catalogs, native radios from `min` to `max` in a `<fieldset>`, the consumer's anchor words linked by `aria-describedby`. `five-face-rating-picker`'s When Not to Use now says it is not a pain scale. The native radio keys are allow-listed for Blazor, Nunjucks and Alpine, as for `radio-group`.)_

## Phase 28 — Lessons from the International Patient Summary viewer (2026-11-14)

From a review of the `international-patient-summary-ui-with-svelte` specification, a read-only FHIR IPS viewer built on Lily's
Svelte packages ([spec/healthcare-ui](spec/healthcare-ui/index.md#lessons-from-the-international-patient-summary-viewer-2026-11-14)).
The viewer's needs show where the Phase 27 contracts stop short of FHIR. Order: T1 is a release (the maintainer publishes);
T2 to T6 change component contracts in all nine catalogs, Svelte first, and are minor-version changes; T7 is a helper change in
all eight catalogs; T8 and T9 are documentation. Lily still ships no clinical logic: every status here is the consumer's value,
shown, never decided.

- [x] **P28-T1 Publish the healthcare components.** The published `@lilydesignsystem/svelte-headless` 0.8.0 has none of the
      Phase 27 components or `clinical-format`. Bump and publish the nine headless libraries (`bin/publish-headless`).
      Verify: `bin/verify-published` finds the new versions, and the packed Svelte tarball contains `AllergyList`. _(2026-11-14: done. npm: `svelte-`, `react-`, `vue-` and `nunjucks-headless` 0.9.0, `angular-headless` 0.10.0, `html-headless` 0.11.0, `web-components-headless` 0.10.0, `alpine-headless` 0.1.0 (its first release), the seven npm `picker-bar` 0.6.0 and `pattern-testers` 0.1.0; NuGet, by the publish workflow: `Blazor.Headless` 0.9.0, `Blazor.PickerBar` 0.6.0 and `Blazor.LocaleTranslations` 0.4.0. Published with `LILY_PUBLISH_WITHOUT_RECEIPT=1`, with the maintainer's approval, after GitHub CI passed on the release commit, because the local `bin/ci --full` cannot pass Firefox on this Mac (spec/local-ci, troubleshooting). Before publishing, the generated package indexes were found to drop `clinical-format`; fixed, and a test guards it.)_
- [x] **P28-T2 `allergy-record-list-item` (was `allergy-list-item`): criticality, verification and clinical status.** FHIR keeps `criticality` (`low`, `high`,
      `unable-to-assess`: the risk of a future reaction) apart from a reaction's `severity`; Lily has only the second. Add
      `criticality` (`data-criticality`) with `criticalityLabel`, `verificationStatus` (`unconfirmed`, `presumed`, `confirmed`,
      `refuted`, `entered-in-error`; `data-verification-status`) with its label, `clinicalStatus` (`active`, `inactive`,
      `resolved`; `data-clinical-status`) with its label, and `typeLabel` and `categoryLabel` parts.
      Verify: tests in all nine catalogs for each attribute and label; a `refuted` or `entered-in-error` item without its label
      raises `warnMissingProp`, because it must never read as a confirmed allergy. _(2026-11-14: done with T3, in all nine catalogs: `criticality`, `clinicalStatus` and `verificationStatus` as `data-*` with consumer words, and `typeLabel` and `categoryLabel` parts. A status without its words raises `warnMissingProp` in Svelte, React, Vue and Angular, for every coded status, not only refuted ones.)_
- [x] **P28-T3 Record lists, one per summary section (maintainer decision, 2026-11-14).** IPS requires medications, allergies
      and problems, each of which can be "none known" or "no information"; Phase 27 gave only allergies a never-blank status.
      The maintainer chose one list per clinical domain, all sharing one `status` contract (`known`, `none-known`,
      `not-recorded`, `unavailable`, and a new `omitted`, for a required section the document leaves out), each with its own
      item: `record-list` and `record-list-item` (generic, for any other section), `allergy-record-list` and
      `allergy-record-list-item` (renamed from `allergy-list` and `allergy-list-item`, 2026-11-14, before either was published),
      `medication-record-list`, `problem-record-list`, `immunization-record-list`, `procedure-record-list` and
      `device-record-list`, each with its `-item`. Items carry their domain's parts and FHIR statuses as `data-*` with consumer
      words (a problem's clinical and verification status; an immunization's vaccine, date, dose and status; a procedure's and a
      device's status and dates). Catalog 617 to 629.
      Verify: tests in all nine catalogs that each list renders each of the five statuses' consumer text and each item its parts;
      the IPS demo page uses the medication, allergy and problem lists. _(2026-11-14: done. 14 components (12 new, the allergy pair renamed), catalog 629 (Web Components 594), generated from one data model into all nine catalogs with tests, stories and docs; tests checked to fail when a part, a status or the omitted state is removed. `/patient-summary` uses the medication, allergy and problem lists, with e2e assertions; axe-clean on all 14 component pages in the SvelteKit and Nunjucks apps.)_
- [x] **P28-T4 `formatQuantity` comparator.** FHIR `Quantity.comparator` (`<`, `<=`, `>=`, `>`) is dropped today, so "<5 mmol/L"
      is written "5 mmol/L". Add an optional comparator, written with the locale's number and the signs `<`, `≤`, `≥`, `>`.
      Verify: tests for each comparator and for none, in the shared module and the C# port. _(2026-11-14: done. `formatQuantity(value, unit, locale, comparator?)` in `shared/clinical-format.ts`, synced to every TypeScript catalog and Alpine, and `QuantityComparator` exported; an unknown comparator throws. The C# port `ClinicalFormat.FormatQuantity` takes the same optional comparator. Tests in both; dropping the sign makes them fail.)_
- [x] **P28-T5 `observation-view`: the rest of FHIR's statuses.** Add `amended`, `corrected`, `cancelled` and
      `entered-in-error`, each requiring `statusLabel`, and `masked` (withheld for privacy, from `dataAbsentReason`), which is not
      `unavailable`. A corrected or amended result shows its label beside the value.
      Verify: tests in all nine catalogs that each status renders its label and `data-status`, and that a value with
      `entered-in-error` is never shown without its label. _(2026-11-14: done in all nine catalogs. `cancelled`, `masked`, `not-recorded` and `unavailable` replace the value with the consumer's words; `preliminary`, `amended`, `corrected` and `entered-in-error` show the value with the words beside it; any status but `final` without words warns in Svelte, React, Vue and Angular. Tests in seven catalogs (HTML and Alpine are static markup); restoring the old conditions makes five fail.)_
- [x] **P28-T6 `medication-view`: dose as text.** A medicine's status moved to `medication-record-list-item` (T3), so
      it lives in one place. Add `dosageText` for FHIR's free-text `Dosage.text`, which IPS
      documents often carry instead of structured parts.
      Verify: tests in all nine catalogs; the 320px sweep shows a long `dosageText` unclipped. _(2026-11-14: done in all nine catalogs: `dosageText` renders `-dosage` after the frequency (`dosage-text` in Web Components). Tests in seven catalogs; removing the part makes them fail. The 320px sweep is the page-level check in T9's composed example.)_
- [x] **P28-T7 `picker-bar`: search optional.** Search is always rendered, while the link and time-zone pickers are optional.
      In a client-side viewer a search goes to `/?text`, which drops the loaded document and can put typed text (perhaps a
      patient's name) into the URL and history. Render search only when `labels.search` is given, as `labels.link` works.
      Verify: tests in all eight catalogs that the bar renders no search picker without the label, and one with it. _(2026-11-14: done in all eight catalogs: without `labels.search` no search picker renders, and the three search labels are optional in each labels type (C# record included). A test in each; removing Svelte's guard makes it fail. Recorded as Unreleased in each package's CHANGELOG; the version bump waits for the release, T1.)_
- [x] **P28-T8 FHIR to Lily mapping in the adopter guide.** In `docs/patterns/healthcare/index.md`: IPS sections to Lily
      components, and FHIR codes to Lily states (Observation interpretation and status, AllergyIntolerance criticality and
      verification, the IPS `no-known-*` and `no-*-info` codes, `dataAbsentReason`, `emptyReason`).
      Verify: the table exists, each Lily value it names is in a component's `AGENTS.md`, and `bin/check-links` passes. _(2026-11-14: done. "From FHIR to Lily" in `docs/patterns/healthcare/index.md` and on the site page: IPS sections to components, and FHIR codes (emptyReason, the IPS absent and unknown codes, criticality, the statuses, dataAbsentReason, comparator, Dosage.text) to Lily values, as a suggestion the adopter's clinical safety review decides. Every Lily value it names is in a component's `AGENTS.md`; `bin/check-links` passes.)_
- [x] **P28-T9 Coded values, as a pattern.** Show `coding.display`, then `CodeableConcept.text`, then `system|code`, with a
      control that reveals the code system and code, and the document's `lang` on clinical text. A documented pattern in the
      guide, not a component, since Lily ships no terminology.
      Verify: the pattern is in the guide, with a working example on the SvelteKit `/patient-summary` page. _(2026-11-14: done. "Coded values" in the guide and on the site page; `/patient-summary` has a "Show codes" toggle button that reveals ATC and SNOMED CT codes (`hidden` until pressed) and marks the clinical content with the document's `lang`. Its e2e test checks the codes are hidden, then shown by Enter, in Chromium and WebKit. The same commit fixes the three Phase 27 pages' `clinical-format` imports, which svelte-check could not resolve.)_

## Phase 29 — Lessons from openEHR (2026-11-16)

From [spec/lessons/openehr](spec/lessons/openehr/index.md). Order: T1 to T4 (contract changes to existing components and
`shared/clinical-format.ts`), then T5 to T8, then T9 and T10 (maintainer decisions). New components go through
`bin/new-component` into all nine catalogs, Svelte first; changes to shared modules include the C# port. Lily ships no clinical
logic: no constraint validation, no score sums, no unit conversion.

- [x] **P29-T1 Partial dates.** `formatPartialDate(iso, locale)` in `shared/clinical-format.ts` (and `ClinicalFormat` in C#)
      formats a year, a year and month, or a full date with only the fields given; `date-time-view` accepts a partial `datetime`;
      `date-field` takes `precision` (`day`, `month`, `year`) and omits the parts it does not ask for.
      Verify: tests for `2019`, `2019-03` and `2019-03-14` in two locales, and that no day or month is invented; `date-field`
      tests in all nine catalogs for each precision; `bin/sync-shared-modules --check` passes. _(2026-11-16: `formatPartialDate` and `partialDatePrecision` done in the shared module and C#, month always a word, tests in two locales and against invented fields; `date-field` `precision` (`day`, `month`, `year`) in all nine catalogs, with `data-precision` and a value of `YYYY-MM` or `YYYY`; tests in the six behaviour catalogs and Nunjucks (HTML and Alpine are static markup, documented), and a Svelte test that `date-time-view` takes `2019-03`. Padding the value back to three parts makes the Svelte tests fail.)_
- [x] **P29-T2 `not-applicable`.** A sixth status for the record lists and a status for `observation-view`, each requiring
      consumer words.
      Verify: tests in all nine catalogs that it renders its words and `data-status`; a missing label raises `warnMissingProp`. _(2026-11-17: done in all nine catalogs: the seven record lists and `observation-view` take `not-applicable`, with words, as `data-status`; `observation-view` replaces the value with the words. Tests in Svelte, React, Vue, Angular, Web Components (items), Nunjucks and Blazor; the guide maps FHIR `dataAbsentReason` `not-applicable`. `warnMissingProp` already covers a missing label.)_
- [x] **P29-T3 Approximate quantities.** `~` as a comparator in `formatQuantity` and the C# port, written `≈` before the number.
      Verify: tests in both; dropping the sign makes them fail. _(2026-11-16: done. `QuantityComparator` gains `"~"`, written `≈`; tests in the shared module and C#; blanking the sign makes the test fail.)_
- [x] **P29-T4 `subjectLabel` on record items.** `record-list-item` and the six domain items render the consumer's words for
      whose record it is ("Mother", "Fetus 1") before the item's text, as a `-subject` part.
      Verify: tests in all nine catalogs; the guide states the rule that an entry about someone else always says so. _(2026-11-17: done in all nine catalogs: the seven record items render `subjectLabel` first as `-subject` (`subject-label` in Web Components, `SubjectLabel` in Blazor; HTML and Alpine document it), with the hook in the style sheet template. Tests in seven catalogs; the rule is in the healthcare guide's Markdown, and the site page follows with T11.)_
- [x] **P29-T5 `formatProportion`.** `formatProportion(numerator, denominator, kind, locale)` for ratio, unitary, percent, fraction
      and integer fraction, in the shared module and C#.
      Verify: tests for `1:128`, `1/2`, `1 1/2`, a percent and a unitary value, in two locales. _(2026-11-16: done, with `ProportionKind`; nothing is reduced (2/4 stays 2/4); each kind refuses a denominator it does not allow. Exported from the Svelte, React, Vue and Angular indexes; `ClinicalFormat.FormatProportion` in C#.)_
- [x] **P29-T6 `duration-view`.** A `<time datetime>` holding an ISO 8601 duration, words from `Intl.DurationFormat` or the
      consumer, sharing its parser with `age-view`.
      Verify: built in all nine catalogs with tests, including a negative duration; `bin/check-built-english` passes. _(2026-11-17: done in all nine catalogs (catalog 633, Web Components 598): a `<time>` whose `datetime` is the duration, the consumer's words, `data-negative` for a negative one, and no `datetime` (with a development warning) for years, months or weeks, which HTML does not take. `durationParts()` (for `Intl.DurationFormat`) and `htmlDuration()` in `shared/clinical-format.ts`, `ClinicalFormat.HtmlDuration` in C#; tests in every behaviour catalog and Nunjucks, including a negative duration.)_
- [x] **P29-T7 Named ranges on `observation-view`.** A `ranges` list of `{ label, text }`, each a `-range` part, beside the
      existing single range.
      Verify: tests in all nine catalogs with two ranges; the single-range tests still pass. _(2026-11-17: done in all nine catalogs: `ranges` of `{ label, text }`, each a `-range` part with a `-range-label`, after `range` (a JSON attribute in Web Components, `ObservationRange` records in Blazor). Tests in seven catalogs; HTML and Alpine show one.)_
- [x] **P29-T8 `quantity-input-div`.** A number input and a unit `<select>` (or fixed unit text), labelled together, with
      per-unit `min`, `max` and `step` that change with the unit; value `{ magnitude, unit }`; no conversion.
      Verify: built in all nine catalogs; a test that changing the unit changes the input's limits; form reset restores both. _(2026-11-17: done in all nine catalogs (catalog 634, Web Components 599): a `role="group"` with a labelled number and, for several units, a labelled `<select>`; the number takes the chosen unit's `min`, `max` and `step` and keeps its value; one unit is text linked by `aria-describedby`, with a hidden field. Tests in every behaviour catalog and Nunjucks; the form reset test is Svelte's, and every port restores both values on reset (HTML and Nunjucks natively, with the limits from each option's `data-*`). `QuantityUnit` records in Blazor.)_
- [x] **P29-T9 `record-provenance-view` (approved by the maintainer, 2026-11-16).** Author, committer, time, source system, version and a signature
      state as `data-attestation`, each in consumer words. Also, from ZoBlocks (P31) and OpenMRS (P33): a compact affix form for
      beside a value, observed-at apart from recorded-at, a source kind as `data-source` (including machine-extracted and
      "unreviewed"), and a sync state as `data-sync` (`pending`: saved on this device, not yet sent; `failed`).
      Verify: the decision is recorded in the topic; if built, tests in all nine catalogs and an unsigned state that never
      renders as signed. _(2026-11-17: built in all nine catalogs (catalog 635): a `<span>` of parts in order, states first (`-attestation`, `-sync`, `-source`, `-author`, `-observed`, `-recorded`, `-version`), with `data-attestation`, `data-sync` and `data-source`; a state without words warns in Svelte, React, Vue and Angular. Tests in every behaviour catalog and Nunjucks, including an unsigned record; removing `data-attestation` makes the Svelte tests fail.)_
- [x] **P29-T10 `repeatable-fieldset` (approved by the maintainer, 2026-11-16).** The "add another" pattern: identical fieldsets, add and remove
      buttons, focus to the new item and back after removal, legends renumbered from a consumer template.
      Verify: the decision is recorded in the topic; if built, key and focus tests in all nine catalogs. _(2026-11-17: built in all nine catalogs (catalog 636, Web Components 601): add, remove, renumbered legends from the consumer's functions, focus to the new item's first field on add and to the add button on remove (Blazor focuses the new item's fieldset, without JS interop), `min`, `max` and a polite status. HTML and Nunjucks render the server round trip with submit buttons. Tests in every behaviour catalog and Nunjucks.)_
- [x] **P29-T11 openEHR in the healthcare guide.** The data-type, null-flavour, `normal_status` and Instruction State Machine
      mapping table, and the interval-event, ordinal-score and instruction-step patterns, in
      `docs/patterns/healthcare/index.md` and its site page.
      Verify: each Lily value the table names is in a component's `AGENTS.md`; `bin/check-links` passes.
      _(2026-11-17: the Markdown guide is done: "From openEHR to Lily" (data types, null flavours, `normal_status`, parties, audit, the Instruction State Machine, repeating items), the interval, ordinal and instruction-step patterns, partial dates and durations. Every value it names is in a component's `AGENTS.md`; `bin/check-links` passes. The site page follows as P29-T11b.)_
- [ ] **P29-T11b The guide's site page and its translations (maintainer decision).** The 2026-11-17 guide changes (Phases 29 to
      34: about 8 KB of new English) on `/patterns/healthcare/` and in its 63 unreviewed machine translations, which
      `bin/check-site-page-translations` requires to keep the English structure. About 500 KB of machine translation in all.
      Verify: `bin/extract-site-pages --check`, `bin/check-site-page-translations` and `bin/generate-locale-pages --check` pass.

## Phase 30 — Lessons from OpenEMR (2026-11-16)

From [spec/lessons/openemr](spec/lessons/openemr/index.md). Order: T1 and T2 (guide rules), then T3 and T4 (example pages), then
T5 to T7. Pages go in the SvelteKit app first, linked from its home page. No billing, code sets or integrations.

- [x] **P30-T1 Several patients open.** A guide rule: each tab or window names the patient and a second identifier, the active
      panel repeats the banner, and no action applies to a patient other than its panel's.
      Verify: the rule is in `docs/patterns/healthcare/index.md` and its site page; `bin/check-links` passes. _(2026-11-17: done: in the guide's wrong-patient section, with the session location and active visit rules.)_
- [x] **P30-T2 Tri-state answers.** The review-of-systems pattern: a `radio-group` of present, absent and not asked per symptom,
      none chosen by default, one `fieldset` per body system, and an "all others absent" button that sets only unanswered ones.
      Verify: the pattern is in the guide with a working example page that an e2e test completes by keyboard alone, and checks
      that the button leaves answered symptoms unchanged. _(2026-11-17: the pattern is in the guide's Forms section; the example page with its e2e test remains.)_ _(2026-11-17: `/review-of-systems` in the SvelteKit app: three answers per symptom, none chosen at first, one `fieldset` per body system, and "All others absent" for the unanswered; `e2e/clinic-pages.spec.ts` answers by keyboard and checks that the button leaves answered symptoms and other systems alone. Making the button overwrite every answer makes it fail.)_
- [x] **P30-T3 `/flow-board`.** Today's appointments in a `data-table`: time, patient with two identifiers, status as text, room,
      and time in status as a `<time>` duration; overdue entries in words and `data-overdue`; updates only on Refresh or with a
      pause control, summarised in one polite region. From OpenMRS service queues (P33): a priority in words and `data-priority`,
      and the sort order in a coverage line.
      Verify: an e2e spec, axe-clean, and a test that no element on the page animates or blinks and that focus stays put on update. _(2026-11-17: `/flow-board` in the SvelteKit app: statuses, priority, room and time in status (`duration-view`) in words, an overdue wait in words with `data-overdue`, a coverage line, and updates only on Refresh, summarised in one status line, with focus kept. `e2e/clinic-pages.spec.ts` checks axe, that no element animates, that nothing changes without Refresh, and focus.)_
- [x] **P30-T4 `/find-patient`.** A multi-field search, results with two identifiers per row, a no-results state in words, no
      automatic opening of a single match, and possible duplicates side by side.
      Verify: an e2e spec, axe-clean, and a test that a single result is not opened without a choice. _(2026-11-17: `/find-patient` in the SvelteKit app: a search form, results with two identifiers, a no-results heading in words, focus to the results heading and never into a record, and possible duplicates marked side by side. `e2e/clinic-pages.spec.ts` checks axe, a single match left unopened, duplicates and no results.)_
- [x] **P30-T5 `/patient-dashboard`.** Summary cards for problems, allergies, medications, immunizations, reminders and
      appointments on the record lists, with actions named for what they change and a last-reviewed date, under the patient
      banner. After P29-T4 and P29-T9.
      Verify: an e2e spec at 320px with every card's status visible; axe-clean. _(2026-11-17: `/patient-dashboard` in the SvelteKit app: the banner with flags in a labelled `tag-group`, the active visit and the session location; cards for problems (one a relative's, with `subjectLabel`), allergies, medicines, immunizations (`not-recorded`), reminders (`data-due`) and appointments, each a never-blank record list with a `record-provenance-view`. `e2e/patient-dashboard.spec.ts` passes axe, finds every field at 320px with no horizontal scroll, and runs in Chromium and WebKit.)_
- [x] **P30-T6 Calendar audit.** In the `calendar` helper: an event's category as text, a free slot marked and reachable by
      keyboard, a repeating series said in words.
      Verify: each finding is a task in this phase or a non-goal in the helper's `spec/index.md`; `bin/check-helper-docs` passes. _(2026-11-17: recorded in the Svelte calendar's `spec/index.md` "Clinic scheduling audit". No gaps needing a prop: a category and a repeat rule are `eventFields`, shown as named text (the helper paints no colour); a free day is a marked range whose label is text and the cell's description, reached by the arrow keys. Tests §8.147–§8.148. One non-goal added: time-of-day slots, since the calendar is date-grained.)_
- [x] **P30-T7 Vitals, growth and reminder patterns.** In the guide: a value with the other unit system's value as consumer text,
      a growth chart on `line-chart` with consumer centile series and its data table, and a reminder list as a `record-list` with
      a due date and `data-due` in words.
      Verify: the three patterns are in the guide and its site page; `bin/check-links` passes.
      _(2026-11-17: done: vitals in two unit systems, growth charts and reminder lists are in the guide.)_

## Phase 31 — Lessons from ZoBlocks (2026-11-16)

From [spec/lessons/zoblocks](spec/lessons/zoblocks/index.md). Order: T1 (a defect), then T2 to T4, then T5 to T8. Contract changes
go to all nine catalogs (helpers: all eight), Svelte first.

- [x] **P31-T1 Data grid focus follows the row.** Key the focused cell by `rowId` and column id in the `data-grid` helper, so a
      sort, a filter or new rows keep focus on the same record; when it is filtered out, focus moves to the nearest row and the
      consumer's announcement says so. `aria-rowcount="-1"` when the consumer says the total is unknown.
      Verify: a test in all eight catalogs that focuses a row, sorts, and finds focus on the same `rowId`; it fails on the
      index-based code. _(2026-11-17: done in all eight catalogs that have roving focus (Svelte, React, Vue, Angular, HTML, Web Components, Nunjucks, Blazor; Alpine's grid has none): the roving position records its row's `rowId` and follows it when the rows on the page change, keeping DOM focus where the grid had it (Blazor moves the tab stop only, as it uses no JS interop for focus); a row that has left the page leaves the position clamped. `rowCountUnknown` (`row-count-unknown` in the vanilla catalogs) sets `aria-rowcount="-1"`. Spec §8.150–§8.151 with tests in each catalog; removing the follow step makes the Svelte, React and HTML tests fail.)_
- [x] **P31-T2 Coverage statements.** `coverageLabel` on the `data-grid` helper, rendered above the rows; a `-coverage` part on
      `timeline-list` and `record-list` for what the view shows, its order, what is hidden and which sources did not answer.
      Verify: tests in every catalog; the guide states the rule, including that an empty list from an unavailable source says so. _(2026-11-17: `coverageLabel` (`coverage-label`, `CoverageLabel`) on `record-list` and `timeline-list` in all nine catalogs, rendered first as `<li class="{record,timeline}-list-coverage">`, with tests in the seven rendering catalogs and the pattern in the HTML snippets; and on the `data-grid` helper in all nine catalogs, including Alpine, as `<p class="data-grid-coverage">` above the rows and the table's `aria-describedby` (§8.152), with tests in each. The healthcare guide states the rule, including the empty list from a source that did not answer.)_
- [x] **P31-T3 Superseded values.** `previousValue` and `previousLabel` on `observation-view`, in a `<del>` with the consumer's words.
      Verify: tests in all nine catalogs that a corrected result shows both values. _(2026-11-17: done in all nine catalogs with P29-T7: `previousValue` in `<del class="observation-view-previous-value">` and `previousLabel` beside it, which warns when missing in Svelte, React, Vue and Angular. Tests in seven catalogs.)_
- [x] **P31-T4 Withheld and in-error entries.** `entryState` (`withheld`, `entered-in-error`) on `timeline-list-item` and
      `record-list-item`, as `data-entry-state`, each requiring consumer words; in error keeps the content in a `<del>`.
      Verify: tests in all nine catalogs; a missing label raises `warnMissingProp`. _(2026-11-17: done in all nine catalogs. Svelte, React, Vue, Angular, Web Components, Nunjucks and Blazor render `data-entry-state`, the words in `-entry-state`, and an in-error entry's content in a `<del>`; withheld content is not rendered. Svelte, React, Vue and Angular warn on a missing `entryStateLabel`; the HTML snippets, and so Alpine's, show both states. Tests in the seven rendering catalogs.)_
- [x] **P31-T5 `signature-pad` outcomes and a typed method.** Required attestation text as the accessible description; `outcome`
      (signed, declined, unable, verbal, on-paper, pending, revoked) with consumer words; a typed-name method beside drawing;
      `role="application"` removed.
      Verify: tests in all nine catalogs, including one that completes a signature by keyboard alone; axe-clean demo. _(2026-11-17: in all nine catalogs. The root is a named `role="group"` (the ARIA baseline refreshed from the Svelte render sweep, which also added the components missing from it); `attestation` is shown first and is its description; `typedNameLabel` adds a labelled `autocomplete="name"` field, tested to complete a signature by keyboard alone; `outcome` with `outcomeLabel` (warned when missing) is a notice in words and `data-outcome`. Web Components and Nunjucks keep a `<canvas class="signature-pad-canvas">` inside. The demo is the new group, with an attestation and a typed name. No hashing: the consumer's.)_
- [x] **P31-T6 Menus name their subject.** `subjectLabel` on `context-menu` and `dropdown-menu`, a non-interactive first part
      that names the menu; the consequence-tier pattern in the guide.
      Verify: tests in all nine catalogs that the menu's accessible name is the subject. _(2026-11-17: done in all nine catalogs: `subjectLabel` (Web Components `subject-label`) renders `.{context,dropdown}-menu-subject` with `role="none"` as the menu's first child, and the menu takes `aria-labelledby` to it in place of `aria-label`. Tests in the seven rendering catalogs (Svelte computes the accessible name of the open menu); the HTML snippets, and so Alpine's, document it. The guide has the four consequence tiers, the menu-subject rule and the withheld and in-error rule.)_
- [x] **P31-T7 Trends that refuse.** `breaks` and `minimumPoints` (with consumer words) on `sparkline`.
      Verify: tests in all nine catalogs for a split line and for no line below the minimum. _(2026-11-17: `minimumPoints` with `pointCount` and `insufficientLabel` in all nine catalogs: below the minimum the root drops `role="img"`, gains `data-insufficient` and shows only the consumer's words as text; Svelte, React, Vue and Angular warn without the words. `breaks` is a prop only in Nunjucks, the one catalog whose sparkline draws its line (from `values`), where it splits the line into one `<polyline>` per run, with a test. Elsewhere the component draws nothing (the consumer passes the graphic, per the headless rules), so a `breaks` prop would have nothing to split; the docs and the HTML snippet give the pattern instead: one `<path>` per comparable run. Tests in the seven rendering catalogs.)_
- [x] **P31-T8 Guide rules.** Passage sources in clinical notes, denominators on dashboards, a failed write announcing the
      value the record holds, and why Lily declines the `mixed` switch.
      Verify: the rules are in `docs/patterns/healthcare/index.md` and its site page; `bin/check-links` passes.
      _(2026-11-17: done: passage sources, denominators, failed writes and the declined three-state switch are in the guide.)_

## Phase 32 — Lessons from Magic UI (2026-11-16)

From [spec/lessons/magicui](spec/lessons/magicui/index.md). Order: T1 and T2, then T3 and T4, then T5 and T6 (maintainer
decisions). No animation enters the headless layer.

- [x] **P32-T1 `avatar-group` overflow count.** `overflowLabel` (consumer words) rendered as a last `-overflow` part.
      Verify: tests in all nine catalogs; nothing renders without the label. _(2026-11-17: done in all nine catalogs: `overflowLabel` (`overflow-label` in Web Components) renders last as `avatar-group-overflow`; HTML and Alpine document it. Tests in seven catalogs.)_
- [x] **P32-T2 Hover and focus parity.** A sentence in `AGENTS/accessibility.md` and the motion recipes: an effect shown on hover
      is shown on focus, or is decoration only.
      Verify: the sentence is in both; `bin/check-links` passes. _(2026-11-17: the hover and focus parity rule is in `AGENTS/accessibility.md` and in the rules of `docs/patterns/motion`.)_
- [x] **P32-T3 Motion recipes.** `docs/patterns/motion/index.md` and a site page: a marquee, a number change on `statistic`, a
      fade-in that never hides content, the theme transition, and a terminal transcript (`kbd` input, `samp` output, the prompt
      as CSS text). Each with a `prefers-reduced-motion` fallback and the WCAG criterion it keeps.
      Verify: each recipe works in the SvelteKit app with an e2e test under emulated reduced motion; `bin/check-links` passes. _(2026-11-17: `docs/patterns/motion/index.md` with five recipes, each with its reduced-motion fallback and WCAG criteria; the site page `/patterns/motion` is rendered from it, English only; the SvelteKit app's `/motion-recipes` runs all five, and `e2e/motion-recipes.spec.ts` (Chromium, Firefox, WebKit) checks them with reduced motion emulated, plus a still marquee at 320px. Two findings changed the recipes: a fade-in fails contrast while faint, so the recipe moves content and never fades text, and a still or paused marquee wraps instead of clipping. The responsive sweep's clip check now skips an element only while an animation inside it runs. The theme transition recipe wraps the apply by hand until P32-T4.)_
- [x] **P32-T4 `theme-picker` `viewTransition`.** Opt-in, in all eight catalogs: wrap the apply in `document.startViewTransition()`
      when it exists and reduced motion is not requested.
      Verify: tests that it is called only then, and that the theme applies the same either way. _(2026-11-17: in all eight catalogs: `viewTransition` (`view-transition`, `data-lily-theme-picker-view-transition`, `ViewTransition`), off by default. One shared module, `shared/view-transition.ts`, synced into the seven script pickers, with its tests (supported and allowed, reduced motion, no API, off); Blazor builds the same guard into its apply script. Never on the first apply, so page load does not animate; the transition waits up to one second for the new stylesheet. Each picker has a test that the first load starts no transition, a change starts exactly one, and the theme applies; Svelte also tests reduced motion and off.)_
- [x] **P32-T5 `marquee` (maintainer decision).** A `<section aria-label>` with a `<ul>`, copies `aria-hidden` and `inert`, a pause
      button (`aria-pressed`, consumer label) and `data-paused`; the themes animate it only without reduced motion.
      Verify: the decision is recorded in the topic; if built, tests in all nine catalogs that copies are hidden and pause works. _(2026-11-17: declined by the maintainer. The CSS recipe in
      `docs/patterns/motion` (pause button, copies hidden from assistive technology and Tab, still under reduced motion, tested on
      `/motion-recipes`) covers the need; a component would add nine implementations for a decorative, landing-page pattern.)_
- [ ] **P32-T6 Registry listing (maintainer decision).** List Lily's shadcn-compatible registry in the shadcn registry directory
      under a namespace.
      Verify: the decision is recorded in the topic.

## Phase 33 — Lessons from OpenMRS (2026-11-17)

From [spec/lessons/openmrs](spec/lessons/openmrs/index.md). Order: T1, then T2 and T3, then T4. Items 6 and 8 of the topic are
carried by P29-T9 and P30-T3.

- [x] **P33-T1 Never default to normal.** A test in all nine catalogs that `observation-view` without `interpretation` renders no
      `data-interpretation` and no flag; a sentence in its `index.md` and `AGENTS.md` that it never infers one.
      Verify: the tests pass, and fail when a default interpretation is added. _(2026-11-17: done: a test in seven catalogs (Svelte, React, Vue, Angular, Web Components, Nunjucks, Blazor) that a range without an interpretation renders no flag and no `data-interpretation`, and the rule in `observation-view`'s `index.md` and `AGENTS.md`.)_
- [x] **P33-T2 Guide rules.** In `docs/patterns/healthcare/index.md` and its site page: unknown is not normal; off-scale results
      as a limit with a comparator; load failures as `unavailable` with a retry; the session location in the header; the active
      visit in the banner; patient flags as a labelled `tag-group` of words.
      Verify: each rule is in the guide; `bin/check-links` passes. _(2026-11-17: done: unknown is not normal, off-scale results, load failures, the session location, the active visit and banner flags are in the guide.)_
- [x] **P33-T3 A failed section on `/patient-summary`.** One section `unavailable`, with the consumer's sentence and a retry button.
      Verify: an e2e test finds the words and the button, and that nothing is announced on load. _(2026-11-17: done: `/patient-summary` has a Results section that loads `unavailable`, says so in words ("This does not mean there are none"), and offers Try again; `e2e/healthcare-pages.spec.ts` checks the words, that nothing is announced on load, and that the retry's outcome is.)_
- [x] **P33-T4 Workspace panel.** A non-modal `<aside aria-labelledby>` on `/patient-dashboard` (P30-T5): close returns focus to
      the opener, minimise keeps the form's state, and closing with unsaved changes asks first in an `alert-dialog`.
      Verify: an e2e test of each, by keyboard alone; axe-clean.
      _(2026-11-17: done on `/patient-dashboard`: a non-modal `<aside aria-labelledby>` for adding an allergy; Save and Close return focus to the opener, Minimise keeps the draft behind a "Return to" button, and Close with unsaved changes asks in an `alert-dialog` (Keep editing keeps the draft). Tested by keyboard and pointer in Chromium and WebKit.)_

## Phase 34 — Lessons from Retool's input components (2026-11-17)

From [spec/lessons/retool](spec/lessons/retool/index.md). Order: T2, then T1 and T3, then T4 and T5. New components go through
`bin/new-component` into all nine catalogs.

- [x] **P34-T1 A two-thumb range (the maintainer names it).** A `<fieldset>` with a legend and two labelled native range inputs
      whose limits follow each other so they cannot cross; two form fields.
      Verify: built in all nine catalogs, with tests that the thumbs cannot cross, both values submit, and a form reset restores both.
      _(2026-11-17: `range-fieldset` (catalog 637; the maintainer's name), in all nine catalogs. Both inputs share one scale and a
      thumb moved past the other is clamped at it, so a theme can lay them over one track; limits that follow each other would put
      the same value at different places on the two tracks. Tests in every catalog for one scale, both values submitting and a form
      reset; the clamp is tested in Svelte, React, Vue, Angular, Blazor, Web Components and Alpine, and is the consumer's script in
      HTML and Nunjucks, as their snippets document. Blazor uses no JS interop, so it learns of a form reset only at the next input.)_
- [x] **P34-T2 Combobox empty state and count.** `noResultsLabel` (a non-selectable item when the list is empty) and
      `resultsLabel(count)` (a polite status) on `combobox`.
      Verify: tests in all nine catalogs; `bin/check-built-english` passes. _(2026-11-17: done in all nine catalogs: the consumer gives `resultCount` with `resultsLabel(count)` and `noResultsLabel`, shown in a polite `combobox-status` region after the listbox (never inside it, which holds only options) when typing pauses (`statusDelay`, default 500 ms; Blazor updates at once). Web Components takes `results-label="{n} matches"`; HTML, Nunjucks and Alpine document the pattern. Tests in Svelte, React, Vue, Angular, Web Components and Blazor; `bin/check-built-english` passes.)_
- [x] **P34-T3 `file-upload` drop zone.** `dropZone`: the root accepts dropped files into the same `onchange` and live count, with
      `data-drag-over`; no new tab stop.
      Verify: tests in all nine catalogs with a dropped file, and that the button still selects files by keyboard. _(2026-11-17: done in Svelte, React, Vue, Angular and Web Components (`drop-zone`): dropped files reach the same callback and live count, `data-drag-over` while held, the first file only without `multiple`, and no new tab stop. HTML, Nunjucks and Alpine document it for the consumer's script; Blazor has none, since it reads files only through `InputFile` and uses no JS interop. Tests in the five.)_
- [ ] **P34-T4 Multi-select listbox (maintainer decision).** `aria-multiselectable` on `listbox` with the APG keys.
      Verify: the decision is recorded in the topic; if built, key tests in all nine catalogs.
- [x] **P34-T5 Guide patterns.** Formatted numbers while editing (and the decimal-comma caveat), units in `input-group` as part of
      the name, `aria-setsize` and `aria-posinset` for partly rendered lists, and the two declines (relative dates, clamping).
      Verify: the patterns are in the docs; `bin/check-links` passes. _(2026-11-17: done in the healthcare guide's Forms section: formatted numbers and the decimal comma, never clamping, and `aria-setsize` for partly rendered lists. Relative dates are declined in its last section.)_

## Phase 35 — Quality and learning (2026-11-17)

Maintainer-directed, in this order.

- [x] **P35-T1 More visual regression tests.** Widen `e2e/visual-regression.spec.ts` in the SvelteKit app beyond the P7-T5 baseline.
      Verify: a re-run without `--update-snapshots` passes twice in a row. _(2026-11-17: 30 more slugs in the three themes (the
      healthcare views and record lists, `signature-pad`, `sparkline`, `file-upload`, `combobox`, `date-field`, `wheel-picker`,
      `dropdown-menu`, `tree-nav`, two charts and others: 90 shots), and in the default theme the keyboard focus ring on six
      controls, six demos at 320px, six under `dir="rtl"` and six composed pages: 210 in all, up from 90. Nine P7-T5 baselines were
      re-recorded after checking each diff: the dark theme's lighter link colour (the 2026-11-02 contrast fix) and auto-sized
      columns in `summary-list` and `information-callout`. 210 passed on two consecutive runs. Local and macOS only; CI does not run it.)_
- [x] **P35-T2 A formal security policy.** Severity, response times, the disclosure process and a threat model in `SECURITY.md`.
      Verify: `SECURITY.md` states each; the docs site serves `/.well-known/security.txt`. _(2026-11-17: `SECURITY.md` gains
      a CVSS v4.0 severity table with fix targets (Critical 7 days, High 30, Medium 90, Low the next release) and when a CVE is
      requested, a six-step disclosure process (private fork, release in every affected catalog, `bin/verify-published`, an
      advisory with a CVE through GitHub, a CHANGELOG `Security` entry, a sibling search with a new check), a 90-day embargo
      default, and a threat model (assets, trusted and untrusted input, attackers, mitigations), whose claims were checked
      against the tree; the check found P35-T6. An RFC 9116 `security.txt`, expiring 2027-11-17. Stale lines fixed: the
      pickers' icons are inline SVG, not Unicode glyphs.)_
- [x] **P35-T3 Better mutation testing.** Automated mutation testing in place of the hand-made mutations recorded per task.
      Verify: `bin/mutation-test` runs and passes against its baseline. _(2026-11-17: StrykerJS 10.1.1 over the 35 shared
      pure modules that have their own tests, which now run in place (`shared/package.json`, `shared/vitest.config.ts`; 849
      tests); a per-module baseline in `shared/mutation-baseline.json`, enforced by `bin/mutation-test`. First full run 76.1%
      (5,905 of 7,760 mutants). Survivors led to tests in `combobox-keys` 53.8 → 90.1 (the shared `combobox` contract now runs
      against the module), `direction` 62.7 → 97.6, `theme-choice` 60.0 → 85.2, `view-transition` 73.6 → 89.4. Slow (19
      minutes), so not in `bin/test` or CI. Open: the five modules tested only through package copies, the weakest six, and
      Stryker.NET for the C#.)_
- [x] **P35-T4 Performance benchmarks.** Measured timings for the code that runs at scale, held to a baseline.
      Verify: `bin/benchmark` runs and passes against its baseline twice in a row. _(2026-11-17: ten cases over the shared pure
      modules at helper sizes: search, highlight, the filter predicate, CSV and XLSX export over a 10,000-row grid; the critical
      path of a 1,000-task plan, in calendar and working days; type-ahead and 1,000 arrow keys over 5,000 options; a year of days.
      tinybench inside one Vitest test, a per-machine baseline in `shared/benchmark-baseline.json`, a failure beyond twice the
      baseline. Two checks gave ratios of 0.5 to 1.3. Not in `bin/test` or CI: a baseline taken under load was two to four times
      slower. Not covered: rendering the components themselves, and bundle size.)_
- [x] **P35-T5 More and better tutorials, training and examples.**
      Verify: each new page is linked from the tutorials index, its code samples are checked, and the example has an e2e spec.
      _(2026-11-17: four tutorials on the docs site: Alpine.js and Web Components (the two catalogs that had none), accessible
      forms (labels, hints, checking on submit, errors beside fields, an error summary that takes focus, one framework-neutral
      script) and a form that works worldwide (names, date order, addresses, money with no default currency, direction, label
      packs). A training course at `/training`: eight modules, each with a goal, reading, an exercise and self-check answers.
      The forms script was run under jsdom and the Web Components form under the catalog's tests before publishing, which
      corrected one claim: development warnings appear only in a development build. An example: a waiting-time
      `range-fieldset` filter on the SvelteKit app's `/search-and-filter`, with `e2e/search-and-filter.spec.ts` (keyboard and
      axe). English only: whether to translate them is the same decision as P29-T11b. The tutorials index is translated into 63
      languages, and a new card there breaks each translation's structure, so the index is unchanged until that decision
      (P35-T9); the pages link to each other and are in the sitemap.)_
- [x] **P35-T6 Pickers accept only a stored value from their own list.** Found writing P35-T2: the theme, locale, text-size and
      motion pickers apply a value read from `localStorage` without checking it against `themes`, `locales`, `sizes` or
      `motions` (the time-zone picker does check), and the theme picker builds its stylesheet URL from it.
      Verify: in all eight catalogs, a test that a stored value outside the list is ignored and the default applies.
      _(2026-11-19: theme, locale, text-size and motion now validate stored values before use in Svelte, React, Vue,
      Angular, HTML, Web Components, Nunjucks and Blazor; Solid has the same protection. Each requested catalog has a
      theme regression proving an unknown stored slug falls through to `light`; all 36 affected package suites pass.)_
- [x] **P35-T7 The docs site's per-component Markdown copies.** Found 2026-11-17: of the 637
      `lilydesignsystem.github.io/src/routes/components/{slug}/index.md` (and `AGENTS.md`) copies, 16 match `components/{slug}/`,
      69 are still `bin/new-component` placeholders (the components added since 2026-10-05, such as `duration-view`) and the rest
      have drifted. The rendered pages come from `+page.svelte`, so readers of the site are not affected; readers of the files are.
      Verify: a sync with `--check` in `bin/test`, or the copies removed if nothing reads them.
      _(2026-11-19: `bin/sync-site-component-docs` now copies each component's `index.md`, `AGENTS.md` and read-only
      `spec/index.md` into the standalone docs-site subtree; `bin/sync` refreshes them and `bin/test` enforces `--check`.
      All 637 component routes were reconciled.)_
- [x] **P35-T8 Angular helpers never run their `direction` tests.** Found 2026-11-17: `bin/sync-shared-modules` copies
      `direction.test.ts` by name into `lily-design-system-angular-{calendar,data-grid,gantt-chart,kanban-board}`, but Angular's
      Vitest config runs only `*.spec.ts`, so the copies never run there.
      Verify: each of the four runs the direction tests (an explicit `.spec.ts` target in the sync, as `widget-keys` has).
      _(2026-11-19: the shared-module sync now writes `direction.spec.ts` to all four Angular helpers and the ignored
      `.test.ts` copies are removed. Each focused suite runs and passes all eight direction tests.)_
- [ ] **P35-T9 Link the new tutorials and training from the tutorials index (waits on P29-T11b).** Cards for Alpine.js, Web
      Components, accessible forms, worldwide forms and `/training` on `/tutorials`, translated with the rest of that page into
      its 63 languages, or English cards accepted in the translations, as the maintainer decides.
      Verify: `bin/check-site-page-translations` passes with the cards in.

## Phase 36 — Lily for Solid 2.0 (2026-11-17)

Requested by the maintainer the day Solid 2.0 shipped: a Solid catalog like the React, Vue and Svelte ones. The headless
library comes first; its plan, decisions and the list of components still to port are in
[lily-design-system-solid-headless/spec/index.md](lily-design-system-solid-headless/spec/index.md).

- [x] **P36-T1 Solid headless catalog.** 637 of 637 components ported from the React catalog with their tests (3,998
      passing), built by `build.mjs` (2026-11-17).
      Verify: 637 components and their tests pass; a scratch consumer imports the built package.
- [x] **P36-T2 Solid in the root checks and CI.** `bin/check-class-names`, `check-html-tags`, `check-coverage`,
      `check-dev-warnings`, `check-built-english`, `check-identifier-inputs`, `check-port-data-attributes`, and CI's headless
      matrix. Verify: `bin/test` and CI cover `lily-design-system-solid-headless`. _(2026-11-17: all seven, plus
      `check-coverage` (no stories: Storybook has no Solid 2 framework), `sync-shared-modules` and `publish-headless`;
      `bin/smoke-packages` does not yet render the Solid tarball.)_
- [x] **P36-T3 Solid helper packages.** The 21 helper packages, `lily-design-system-solid-*`, ported from React.
      Verify: `bin/list-helper-packages solid` lists them and each has passing tests. _(2026-11-18: all 21, 2,062
      tests, every React test ported. The rules the larger ports needed are in each helper's `AGENTS/conventions.md`
      ("Lists and focus", "Forms"). `solid-calendar`, `solid-gantt-chart` and `solid-picker-bar` install their unpublished
      Solid siblings through pnpm link overrides until P36-T6.)_
- [x] **P36-T4 Solid example app** with the three required routes (`/`, `/components`, `/components/{slug}`), on Solid 2's
      Vite plugin (SolidStart is retired). Verify: its e2e and axe sweeps pass. _(2026-11-18:
      `lily-design-system-solid-examples`, a Vite single-page app on Solid Router 2.0 using the published Solid packages;
      its data comes from `bin/generate-registries` and `bin/generate-examples` (React's usage made Solid), its themes
      from `bin/sync`. 61 Playwright specs pass in Chromium and the 114 cross-engine ones in Firefox and WebKit. The
      React app's fourteen composed pages are not ported yet.)_
- [x] **P36-T5 Solid skills:** `lily-design-system-solid-headless-skill`, `-helpers-skill` and `-skill`.
      Verify: each has the required files and is listed in `spec/agent-skills`. _(2026-11-18: all three, with every
      claim checked against the packages; the skill counts are 30 in `AGENTS/lily.md`, `spec/agent-skills`, the
      `llms` files and the docs site's `/skills` page, which has a Solid row in English and all 63 translations.)_
- [x] **P36-T6 Publish** `@lilydesignsystem/solid-headless` and the helpers (maintainer approval). _(2026-11-17:
      `@lilydesignsystem/solid-headless` 0.1.0 published from 07b6885d1, after a clean `bin/ci --full`. 2026-11-18:
      `solid-headless` 0.1.1 (the form-reset fix, P36-T7) and the 21 helpers at 0.1.0, published from e0153ab77 after a
      clean `bin/ci --full`, in `bin/list-helper-packages solid` order; `bin/verify-published --framework solid` finds all 21. The pnpm link overrides in `solid-calendar`, `solid-gantt-chart` and `solid-picker-bar` are gone; they install
      their siblings from npm.)_
      Verify: `bin/verify-published` finds each version.
- [x] **P36-T7 Form reset keeps bound fields** (2026-11-18). Solid writes a bound `value` or `checked` as the DOM
      property, never the attribute, so a form reset emptied every bound field and never rewrote one whose value had not
      changed; React keeps the attribute in step, so the React ports never showed it. 131 `solid-headless` components and
      the Solid helpers now bind `defaultValue` / `defaultChecked` beside each value; `Select`, `SelectWithExtras` and
      `ThemeSelect`, whose options are the consumer's, put the value back in a form-reset handler; `QuantityInputDiv` and
      `date-time-picker` set `defaultSelected` on their own options; `filter` rebuilds its controls. `convert-react-to-solid.py`
      adds the bindings. `solid-headless` 0.1.0 has the defect: the fix is unreleased until P36-T6 is approved.
      Verify: `bin/check-solid-form-reset` (in `bin/test`); `components/form-reset-bindings.test.tsx`; the no-edit reset
      tests in `solid-color-picker`, `solid-date-time-picker` and `solid-filter`.

## Phase 37 — Headless identifiers packages (2026-11-17)

The maintainer's decision: the 164 national identifier components leave the ten headless libraries for one
`lily-design-system-{framework}-headless-identifiers` package per catalog, removed (not re-exported) in a breaking minor
release; the canonical catalog keeps all 637. Plan: [spec/headless-identifiers](spec/headless-identifiers/index.md).

- [x] **P37-T1 Root checks resolve identifiers to their package.** Verify: each check finds an identifier in the
      identifiers package once it is there, and `bin/test` passes throughout.
- [x] **P37-T2 One identifiers package per catalog** (React, Solid, Vue, Svelte, Angular, Web Components, HTML,
      Nunjucks, Alpine, Blazor), each with its components, tests, build and required files; the headless package drops
      them with a CHANGELOG entry and migration note; the example app renders them from the new package.
      Verify: per catalog, the new package's tests pass and the example app's component pages render. _(2026-11-18: all
      ten; each new package's tests pass, `bin/test` passes after each, the example mirrors and the Alpine example follow
      the move. Blazor's package depends on the headless one, for `ValueInputBase`.)_
- [x] **P37-T3 Docs and counts** ("473 core + 164 identifiers"), `AGENTS/lily.md`, `spec/architecture`, the skills,
      `bin/publish-headless`. Verify: `bin/check-links` and `bin/test`. _(2026-11-18: `AGENTS/lily.md` lists the ten,
      the architecture counts are 225 implementation subprojects, each headless skill has a "National identifiers"
      section, `bin/publish-headless` publishes all ten.)_
- [x] **P37-T6 More national identifiers** (the queued "research more national identifiers and add them"). Verify:
      each `-headless-identifiers` package's tests pass, every drift check passes, `bin/check-worldwide` counts the new
      types by region. _(2026-11-18: 12 types, 24 components, catalog 661; packages 0.2.0, published the same day (npm `bin/publish-headless --npm-only`, NuGet run 44359743274; all ten verified on the registries);
      [spec/national-identifiers](spec/national-identifiers/index.md) has the round and the sources.)_
- [x] **P37-T5 Stale catalog counts in the skills and package descriptions.** Some headless skills and package
      descriptions still gave an old catalog size (609, 608, 571, 491). Verify: no stale count left in a `SKILL.md`, a
      `package.json` description or a `.csproj` Description. _(2026-11-19: 87 files. The catalog as a whole is 661; a
      headless package holds its 473 core components, with the 188 identifiers in its add-on; Web Components covers 626
      of 661 across its two packages; dated statements keep their numbers. `bin/sync-special-files` now counts from
      `components-categories.tsv` instead of carrying "608" and "571", so the INSTALL and CITATION files cannot go stale
      again. Example-app catalog indexes are described as generated rather than given a number.)_
- [x] **P37-T4 Publish** the ten identifiers packages and the breaking headless releases (maintainer approval).
      Verify: `bin/verify-published`. _(2026-11-18, approved: after a clean `bin/ci --full` receipt for 43f04e461,
      `bin/publish-headless --npm-only` published the 18 npm versions and the publish workflow (run 44323979667) the
      two NuGet ones; `npm view` and the NuGet flat-container index show all twenty. `bin/verify-published` covers
      helper packages only, so the check was by hand.)_

## Phase 38 — The maintainer's queue (2026-11-18)

Maintainer-directed, in this order.

- [x] **P38-T1 SECURITY.md private reporting line.** Verify: SECURITY.md names the form,
      https://github.com/LilyDesignSystem/lily-design-system/security/advisories/new, and every subproject's copy matches.
      _(2026-11-18: the hedged "if it is enabled" paragraph names the form; the setting is enabled.)_
- [x] **P38-T2 Getting started in five minutes.** Verify: the site's `/getting-started/` gives an install line, a snippet
      and a theme for every framework, and each snippet works against the published packages. _(2026-11-18: React, Vue,
      Svelte, Web Components, Nunjucks and Blazor snippets were rendered against the published packages in a scratch
      consumer; Solid's exports were imported and Angular's inputs and selectors read from source. It found two defects:
      `@lilydesignsystem/alpine-headless` 0.3.0 shipped a plugin that cannot be imported (fixed in 0.3.1, which
      `bin/smoke-packages` now checks) and P38-T3. English only: the home and tutorials pages are translated, so a link
      there waits for translations. Live on lilydesignsystem.com since the 2026-11-18 site publish, with the Solid icon on
      the home page; `alpine-headless` 0.3.1 published and 0.3.0 deprecated.)_
- [x] **P38-T3 `field` cannot label a custom-element input.** In Web Components, `lily-field` gives its generated id to
      its first child, the custom element, not the `<input>` inside it, and `lily-email-input` copies an `id` to its
      inner input while keeping it, so an explicit id is duplicated; either way the visible label labels nothing.
      Angular's `EmailInput` takes no id at all, so `lily-field`'s `inputId` cannot reach its input. Until fixed, the
      guide wraps the input in a `<label>`. Verify: in both catalogs, `<field>` around an input component gives
      `input.labels` one entry and no duplicate ids, with a test for each input component. _(2026-11-18: Web Components'
      `passThroughAttributes` moves an `id` onto a labelable inner control instead of copying it, and `lily-field` puts its
      id on the inner control; Angular's 132 input components gain an `id` input bound to the inner `<input>`, the host
      carrying none. Tests: 7 in WC `field.test.ts` and one in Angular `Field.spec.ts`, each failing on the old code. WC
      headless 0.13.0 and identifiers 0.3.0, Angular headless 0.13.0 and identifiers 0.3.0, published 2026-11-19; the guide keeps
      the wrapping label, which works in every version, and names the release that adds `field`.)_
- [x] **P38-T4 Comparison tables.** Verify: a framework comparison is generated from the packages and checked by
      `bin/test`. _(2026-11-19: Lily against other design systems was already covered, `COMPARE.md`, `compare/` and seven
      site pages; what was missing was Lily's own frameworks side by side, the audit's "framework comparison matrix".
      `bin/generate-framework-matrix` writes `docs/framework-comparison.md`: each catalog's package and version, the
      framework versions it supports, core and identifier components, tests, stories, helper packages, example app,
      skill and tutorial, every cell read from the repository; `--check` in `bin/test`. Linked from `COMPARE.md` and
      `/getting-started/`.)_
- [x] **P38-T5 fast-check property tests.** Verify: property tests run in CI and each catches a deliberate defect.
      _(2026-11-19: fast-check 4.10.2 in `shared/`, 19 properties over `colors`, `edit-history`, `export-data` and
      `grid-navigation`; each mutation tried is caught. CI never ran the shared tests: `bin/ci --job shared-tests` and its
      `ci.yml` job now do. See spec/testing, Property tests.)_
- [x] **P38-T11 A Solid tutorial** (maintainer-directed, 2026-11-19): `/tutorials/solid/`, with install, a first
      component, a form, the Solid idioms, theming and the example app; the home page's Solid icon links to it. Verify: the
      form snippet renders in the package's test setup, labelled, bound and submitting. _(2026-11-19: done; English only,
      as `/getting-started/` is, until the tutorials index's translations are updated.)_
- [x] **P38-T6 Visual regression in Firefox and WebKit.** Verify: the visual spec passes twice in a row in all three
      engines. _(2026-11-19: `visual-regression` joins the SvelteKit app's cross-engine specs; 420 new baselines (210
      each for Firefox and WebKit), sampled against Chromium before committing: theme colours, focus rings, right to
      left, 320px and composed pages render alike, with engine-specific form controls. 630 passed on two consecutive
      runs. Not in CI, because committed screenshots are platform-specific.)_
- [x] **P38-T7 Accessibility automation.** Verify: every example app's axe accessibility spec runs in CI. _(2026-11-19:
      the axe specs, the screen-reader matrix, the self-assessed ACR and `generate-core` already existed; CI ran
      accessibility checks for three of the nine example apps. The `accessibility-examples` matrix
      (`bin/ci --job accessibility-examples`) now runs the other six (React, Vue, Angular, HTML, Blazor, Solid) in
      Chromium, Firefox and WebKit. The five without Blazor passed 423 checks locally with no WCAG 2.2 A or AA violation; Blazor passed in
      Chromium. 2026-11-20: Blazor's first CI run timed out installing the three browsers, not in a test.)_
- [x] **P38-T8 Render benchmarks.** Verify: each render benchmark passes twice against its baseline. _(2026-11-19: two
      suites, both outside `bin/test` and CI because timings depend on the machine. `bin/benchmark --suite render` times
      the Svelte data grid in jsdom: about 890 ms to mount 1,000 rows drawn in full against 18 ms for 10,000
      virtualized, a sort cycle and replacing every row. `bin/render-benchmark` measures component overhead: a button,
      a labelled input, a 100-option listbox and a 100-row table, each beside equivalent hand-written Svelte markup; the
      Lily/native mean ratios were 1.29, 1.30, 1.28 and 1.04. BENCHMARKS.md, which said Lily had no runtime benchmarks,
      is corrected. 2026-11-20: all three Tinybench reports recorded 0 samples, since Tinybench 6 keeps the samples only
      on request; they now read `samplesCount`.)_
- [x] **P38-T9 Coverage reporting and badges.** Verify: a coverage report and badge exist and are written by a script.
      _(2026-11-19: no coverage was measured anywhere; coverlet was referenced by 24 .NET test projects and never run.
      `bin/coverage-report` measures `shared/`, Svelte headless and Blazor headless and writes `docs/coverage.md` and
      `docs/coverage-badge.svg`, shown in `index.md`. No external service. 91.5 percent of lines at first, 96.1 after
      P38-T12 and P39-T5, 96.6 after P39-T6.)_
- [x] **P38-T12 Unit tests for `shared/cell-types.ts`.** Found by P38-T9: 20 percent of its lines ran in `shared/`, and
      no test file imported it. Verify: a `cell-types.test.ts` beside it, and its coverage in `docs/coverage.md` above 90
      percent. _(2026-11-19: 45 tests: link safety, civil dates and times, zones and daylight saving, people, files,
      every aggregate, type validation, and each column type's defaults, roll-ups and formulas. Lines 20 to 99.2 percent;
      three deliberate defects (a `javascript:` link allowed, an empty sum of 0, a swallowed formula error) each fail it.)_
- [x] **P38-T10 Security audit automation.** Verify: a scheduled job audits every package's dependencies and fails only on
      advisories users can reach. _(2026-11-19: Dependabot, secret scanning and push protection existed; no step checked
      the locked dependencies against advisories. `bin/security-audit` covers 207 lockfiles and 23 published .NET
      projects in about five minutes; `security-audit.yml` runs it weekly. First run: nothing users install is affected;
      39 findings in development dependencies and apps, documented in spec/dependabot. Every pull request also runs
      GitHub's dependency-review action, which fails on a new high or critical advisory in any scope. Neither is the
      external build, runtime and CI/CD audit the source audit recommends.)_
- [x] **P39-T1 Unicode initials in shared listbox and grid type-ahead.** The matcher accepts supplementary letters and
      handles repeated Hangul syllables and canonically equivalent accents. Verify with `cd lily-design-system-svelte-headless && pnpm exec vitest run components/Listbox`,
      `bin/mutation-test typeahead` and `bin/sync-shared-modules --check`. The mounted property test failed on the old
      code with two matching `가` labels and passes when the active option advances, skips a nonmatch and wraps.
      The React registry also includes the two transitive helpers needed to install this control. Verify the install
      with `bin/ci --job shadcn-registry`.
- [x] **P39-T2 Apply the Unicode initial contract to the independent handlers.** Menus, tree popups and wheel pickers
      accept printable NFC Unicode scalars. Tests dispatch `𠮷` twice and check focus or the active option after each
      press through wraparound. Svelte and Blazor wheel tests also cover Hangul, decomposed accents and a matching
      disabled option. Verified with the shared suite, focused Svelte and Blazor tests and `bin/test`.
- [x] **P39-T5 Shared test coverage at 95 percent** (maintainer-directed, 2026-11-19). Direct tests cover cell types,
      the pattern tester through production menu, tree, command, grid and widget handlers, picker fixtures, native
      dialog behavior and wheel scrolling. `pnpm coverage` enforces at least 95 percent of lines and functions.
      Verify: 949 shared tests pass; line coverage is 95.43 percent and function coverage is 95.25 percent.
- [x] **P39-T6 Shared test coverage at 97 percent** (2026-11-20). `menu-keys.ts` gains its own test (keys, menubar
      and menu submenus, right-to-left, popover submenus, clicks, focus leaving, tree keys): 100 percent of its lines,
      from 82.6. `pattern-tester-failures.test.ts` hands every runner broken markup and sabotaged widgets (a key
      swallowed, an attribute stripped, focus lost) and checks each rejects with a message naming why, so a green
      contract is shown to mean something. The gate rises to 97 percent of lines and functions. Verify:
      `cd shared && pnpm coverage` passes 1,044 tests at 97.6 percent of lines and 97.5 percent of functions; restoring an RTL-blind or
      non-moving menubar in `menu-keys.ts` fails two tests. _(2026-11-20, later: direct tests for `command-keys.ts` and the
      edges of `export-data.ts` (invalid dates, `downloadBlob`, the clipboard fallback); both cover every line, and
      `shared/` is at 98.0 percent of lines and functions. Then `widget-keys.edges.test.ts`: composition, empty
      containers, missing parts, popover panels and the Blazor `attach` dispatch; every line of `widget-keys.ts`, `shared/`
      at 98.5 percent of lines and 99.1 of functions, and the gate at 98. Then `filter-model.outputs.test.ts`: every
      comparison operator through the predicate, MongoDB, OData and inline SQL, so the four writers stay in step;
      `filter-model.ts` from 94.7 to 99.3 percent of lines, and two deliberate writer defects each fail it. Then
      `invalid-input.test.ts`: refused input in cell types, colours, the critical path and the system zone. `shared/` at
      99.0 percent of lines and 99.3 of functions; what is left is mostly defensive branches that validated input
      cannot reach, and the pattern tester's own harness. Then the catalogs: Svelte tests for untested behaviour
      (observers, `TileMap` rows, `ContentsNav` edges, reset, dismiss) and a Blazor theory that every component with a
      JavaScript module disposes its handle (39 components; four named exceptions attach differently). The three measured
      packages are at 98.0 percent of lines, from 96.1.)_
- [x] **P39-T7 `tool-bar` takes the shared toolbar keys in every catalog.** Found 2026-11-20 by coverage: every
      catalog's `ToolBar` hand-rolls its arrows, while `action-bar` and `task-bar` use `attachToolbar`, so `tool-bar`
      ignored right-to-left, did not skip a disabled control, had no single tab stop and ignored `aria-orientation`; and
      the toolbar contract never ran on it. Verify: the toolbar contract and a right-to-left and disabled test run on
      `tool-bar` in each catalog. _(2026-11-20: Svelte done, four tests failing on the old code; the contract in
      `components/tool-bar/AGENTS.md` updated. Then React, Vue and Solid, the same four tests failing on each old
      `ToolBar`. Then Angular (the same four) and HTML (real-browser tests; the snippet now inlines `widget-keys` through
      `bin/sync-shared-modules`; the contract, disabled and right-to-left tests fail on the old one). Then Web
      Components and Alpine (the old code failed four and three), and Blazor, whose `ToolBar` now inherits
      `KeyedComponentBase` like `ActionBar`, so `ToolBar.razor.js` is gone and its tests run on the generated module.
      Nunjucks already wired `.tool-bar` to `attachToolbar` in `autoInit()`; it gains the contract test.)_
- [x] **P39-T8 `range-fieldset` keeps a form reset in every catalog.** Found 2026-11-20 by coverage: in Svelte, after `form.reset()` the
      inputs showed the first values, but the component's restore read them back on the next task, after Svelte had
      re-rendered the moved values into them, so the state, the thumbs and the next clamp kept the moved values. The
      existing test checked straight after the reset and passed. Verify: in each catalog, a test that waits for the
      restore and then moves the upper thumb below the moved minimum. _(2026-11-20: the restore sets the first values instead of reading
      the inputs; the new test fails on the old code. React, Vue, Solid, Angular (in a host form), Web Components and
      Alpine gain the same test and already pass. HTML has no component state, only the native reset. Blazor uses no JS
      interop and documents that it hears of a reset only at the next input, so that input clamps against the old
      value; fixing it needs interop, left open here. jsdom only: not yet seen in a browser.)_
- [ ] **P39-T3 Observe composition through a browser and input method.** Use a Japanese or Korean IME in a searchable
      picker. Record the browser, OS, input method, active option and submitted value while composing and after commit.
      Verify that confirming a candidate leaves the picker open for selection and that selecting an option fires one change.
      Add a browser regression for the observed event sequence and link the human observation from the testing spec.
- [ ] **P39-T4 Review which marks search may ignore.** `shared/search-text.ts` currently folds both `की` and `कु`
      to `क`. Agree a matching policy with Hindi readers for these vowel signs. Verify the agreed behavior in filtering,
      highlighting and type-ahead, alongside the existing `cafe` / `Café` contract.
- [x] **P38-T13 Name the site's main navigation in each language.** `+layout.svelte` labels the header's `<nav>` with a
      hard-coded English "Main", so a screen reader on `/es-001/` hears English. Add a `navAriaLabel` to every locale in
      `src/lib/i18n.ts` (63 machine drafts, as for the other strings) and use it. Found 2026-11-21 while fixing the brand
      link's label in name.
      Verify: `tests/site-header.spec.ts` checks the nav's name on a translated route is not "Main". _(2026-11-21: done. `nav.label` in all 64 locales (machine drafts, as the other strings: the adjective alone, "Principal", since a screen reader adds "navigation", or the usual compound where it cannot stand alone, "Hauptnavigation"); the test checks "Main" on `/` and "Principal" on `/es-001/`.)_

## Phase 40 — Lessons from commercial health record products (2026-11-20)

From [spec/lessons/ehr-products](spec/lessons/ehr-products/index.md): 24 screenshots of Epic, athenaOne, eClinicalWorks,
AdvancedMD, McKesson Practice Choice and Welltory. Order: T3 (a shared function, no catalog work), then T1, T2 and T4, then the
guide (T5, T6) and the examples (T7); T8 and T9 are investigations. New props go into all nine catalogs, Svelte first.

- [x] **P40-T1 A change and an "as of" on `statistic`.** Optional `change` (consumer text), `trend` (`up`, `down`, `flat`, as
      `data-trend`) and `asOf` (a `<time datetime>` with consumer text); any arrow is `aria-hidden`.
      Verify: tests in all nine catalogs that the comparison is text, `data-trend` follows `trend`, and no arrow is announced;
      `bin/check-built-english` passes. _(2026-11-20: done in all nine catalogs. No arrow is rendered at all: a headless component
      ships no glyph, so `trend` is `data-trend` on the change part and a theme may draw one. Blazor's `Statistic` is still a
      container without title and value parameters, a gap from before; it gains the four new ones.)_
- [x] **P40-T2 A `<meter>` in `observation-view`.** Optional `low`, `high`, `min`, `max` and `optimum` render a native `<meter>`
      part beside the text range; the flag stays in words.
      Verify: tests in all nine catalogs that the meter's attributes follow the props and that no meter renders without them. _(2026-11-20: done in all nine catalogs as `meterValue`, `meterMin`, `meterMax`,
      `meterLow`, `meterHigh` and `meterOptimum`, prefixed so they cannot clash with attributes spread onto the root. The meter
      is `aria-hidden`, since the words already carry the value, range and flag. Blazor writes its numbers in the invariant
      culture, tested under de-DE.)_
- [x] **P40-T3 `formatRange` in `shared/clinical-format.ts`.** `formatRange(low, high, unit, locale)` through
      `Intl.NumberFormat.formatRange`; a low above the high throws a `RangeError`.
      Verify: tests for order, two locales and the refusal; `bin/sync-shared-modules --check` and
      `bin/mutation-test clinical-format` pass. _(2026-11-20: done, with the C# twin `ClinicalFormat.FormatRange` in Blazor. Equal ends
      are one number, since Intl writes "~5", which reads as approximate. .NET has no CLDR range patterns, so the C# version
      writes the common one: an en dash, spaced when an end is negative. Mutation score 83.8 to 84.6, baseline raised.)_
- [x] **P40-T4 Option groups in `listbox`.** Labelled `role="group"` groups of options, the APG grouped listbox; the arrows move
      across groups and type-ahead searches every option.
      Verify: key tests in all nine catalogs with two groups, including the move from the last option of one group to the
      first of the next. _(2026-11-20: done, no new props. Every adapter already finds options through their groups in
      document order; ten catalogs now test it with two groups, and the contract documents the markup.)_
- [x] **P40-T5 Banner rules: the name to use and pronouns.** Optional, consumer-supplied and labelled; never inferred, and the
      legal name stays for identification.
      Verify: the rules are in `components/medical-banner/index.md` and the healthcare guide; `/patient-banner` shows both. _(2026-11-20: done; `/patient-banner` shows "Known as" and "Pronouns" beside the legal
      name, and its 320px test checks both are visible and unclipped, in three browsers.)_
- [x] **P40-T6 Guide rules: icon-only columns, data freshness, derived scores.** Full-word headers and a legend for icon columns;
      a fetched-at `<time>` and a Refresh button that never reorders rows under focus; every derived score says what it is
      based on and when.
      Verify: the rules are in the healthcare guide with an example each; `bin/check-links` passes. _(2026-11-20: done, in the guide's Dashboards section.)_
- [x] **P40-T7 `/results-inbox` and a vital-signs trend table.** The inbox: select-all, bulk actions named for what they do, a
      review state per row in words, priority as text. The trend table: added to the existing `/patient-dashboard` (P30-T5), last,
      lowest and highest per sign with a `sparkline` whose summary gives the same numbers.
      Verify: both in the SvelteKit app with e2e and axe tests in three browsers. _(2026-11-20: done. The inbox's select-all shows its mixed state, the bulk buttons say
      what they did once in a status line and keep focus, and every flag, priority and review state is words. The trend table
      is on `/patient-dashboard`, its sparkline label repeating the readings.)_
- [x] **P40-T8 Investigate resource columns in the day calendar.** P30-T6 found categories and free slots covered; it did not
      look at several clinicians or rooms side by side. One column per resource, its header naming it, and each appointment's
      type as text.
      Verify: the findings and a decision are recorded in the topic. _(2026-11-20: mapped, no new props. `calendar-day-table` is a structural grid over the
      consumer's head and body, so a column per resource is markup; the `calendar` helper keeps time-of-day slots and resource
      views as non-goals. The pattern is in the healthcare guide.)_
- [x] **P40-T9 Investigate a summary line in the `filter` helper.** "2 filters" and "Clear all" in consumer words; saving a
      view stays the application's.
      Verify: the findings and a decision are recorded in the topic. _(2026-11-20: adopt, deferred. No summary or clear-all exists; the labels must go into all
      64 label packs, so they wait for the next label-pack round. The interim pattern is in the topic.)_
- [x] **P40-T10 A summary line and clear-all in the `filter` helper.** _(2026-11-24: `summary` ("Conditions: {count}", a colon form, so no plural is built), `clearAll` and `allRemoved` in all 64 packs (63 unreviewed drafts); `clearFilter` in the TypeScript and C# models; the line and the button in all nine filter catalogs (Svelte, React, Solid, Vue, Angular, HTML, Web Components, Nunjucks, Blazor) with tests §8.30–§8.32; it fixed a Nunjucks client that wrote "null" as text.)_ `labels.summary` (a template with `{count}`, never built
      English) and `labels.clearAll`, in the next label-pack round so all 64 packs gain them together.
      Verify: in all eight catalogs with tests; `bin/check-label-packs` and `bin/check-built-english` pass.

## Phase 41 — Public-sector health adoption (2026-11-21)

From a review of what a public-sector health digital team needs before it would adopt Lily alongside, then instead of, its
current design system. No person or organisation is named. Order: T1 first (a trust gap), then T2 and T3, then T4 to T6.

- [ ] **P41-T1 A reviewed Welsh label pack.** `cy-001` is an unreviewed machine draft, and equal treatment of Welsh is a core
      expectation of a Welsh public service. Have a Welsh-speaking clinician or translator review it, record who and when, and
      drop the "unreviewed" note for `cy-001` only.
      Verify: `bin/check-label-packs` passes; the label-packs topic records the review.
- [x] **P41-T2 A bilingual vaccination example.** Record a vaccination, stock by site, and a reporting dashboard, in English and
      Welsh, from the existing `immunization-record-list` and the clinical formatting module; invented data only.
      Verify: an example page under `/examples/` with e2e and axe tests in three browsers, the language switch tested.
      _(2026-11-21: built at `/en-001/examples/health-care-vaccinations/`, not under `/examples/`, beside the other health-care
      pages. A record list, a form with a focus-taking error summary, stock states in words and a doses-today table; every string
      switches language, `lang` marks each part, dates and numbers go through `Intl`. Found that Playwright's Chromium has no
      Welsh locale data and `Intl` then silently writes a US-style date, so the page falls back to an ISO date when
      `supportedLocalesOf` is empty. Still open: axe in three browsers (only Chromium is run on the docs site), and the Welsh text
      is an unreviewed draft until P41-T1.)_
- [x] **P41-T3 FHIR notes for the healthcare components.** A table mapping `observation-view`, `immunization-record-list`,
      `allergy-record-list` and `medication-view` to the FHIR resources and fields they display; no data model shipped.
      Verify: the table is in the healthcare guide; `bin/check-links` passes. _(2026-11-21: done. The guide already mapped IPS
      sections and status codes; a new "Fields" table maps 23 FHIR R4 elements to the props of the four components and their
      items, and says plainly that nothing validates a resource.)_
- [x] **P41-T4 "Switching from a government design system" guide.** A component-by-component mapping, effort estimates and an
      incremental "adopt alongside, then migrate" path, modelled on the Bootstrap migration guide.
      Verify: generated from a TSV like `docs/migrating/bootstrap.tsv`, with a `--check`.
      _(2026-11-21: done as a guide at `docs/migrating/government-design-system.md` with a 40-row mapping generated from
      `docs/migrating/government-design-system.tsv` by `bin/generate-government-migration` (`--check` in `bin/test`, listed in the
      Generated files table). The guide says adopt alongside, then migrate; its effort table is labelled as estimates, not
      measurements. Not yet a docs-site page.)_
- [x] **P41-T5 An assurance pack.** Security and supply-chain notes, an SBOM per package, provenance-attested releases (depends on
      the trusted-publishing work), and clinical-safety support documents; UK public-sector profile, kept regional, not the default.
      Verify: the pack is linked from the site; `bin/check-worldwide` still passes. _(2026-11-21: the document is done at
      `docs/assurance/index.md`: what Lily is for assurance purposes, the evidence that exists, a table of gaps with the task for
      each, how to make your own SBOM, an eight-row clinical hazard table, and a UK public-sector profile that names the
      standards for a team to confirm. It is not yet linked from the site, and an SBOM and provenance are not shipped: T5b.)_
- [ ] **P41-T5b Ship an SBOM and check provenance.** A CycloneDX document per published package, generated in the release
      pipeline and attached to the release; a script that verifies each registry's provenance for the latest version.
      Verify: `bin/verify-published` reports provenance, and the assurance pack's gap rows are removed.
- [x] **P41-T5c The theme picker's cookie is on by default.** _(Verify met 2026-11-28 by P48-T14's check in all nine example apps.)_ _(Reopened 2026-11-24: the code and unit tests are done and theme-pickers 0.6.0 are published, but the Verify line's Playwright checks are not written.)_ _(Decided 2026-11-24 by the maintainer: off by default. In all eight catalogs an unset `cookieName` keeps no cookie and `localStorage` stays on; the SvelteKit cookie recipe and the docs site name `lily-theme` explicitly, so the site's cookie policy is unchanged. Each catalog's §7.44 test checks that a choice sets no cookie; the docs, the spec, `AGENTS/helpers.md` and the changelogs say so. Not yet released.)_ `ThemePicker` writes a first-party `lily-theme` cookie (400 days) on a
      choice, as well as `localStorage`, unless `cookieName=""`; `AGENTS/helpers.md` and the picker docs say "optional
      `localStorage`". Decide whether the default should be off, and either way document the cookie in every catalog's picker docs.
      _(Found 2026-11-21: the site's cookie policy first said "no cookies" and was wrong; the policy is corrected and
      `tests/policy-pages.spec.ts` now checks the one cookie set. The other seven catalogs have not been checked.)_
      Verify: a Playwright check in each helper that a first visit sets no cookie and a choice sets only the documented one.
- [x] **P41-T6 A "for public-sector health" landing page.** Outcomes first, with the measured figures (coverage, test counts,
      sweeps), a side-by-side comparison, an honest list of what is not yet proved, and an adopter slot left empty until real.
      Verify: page with a Playwright spec; every figure links to its generator.
      _(2026-11-21: built at `/en-001/public-sector-health/`: three outcomes, a figures table where each number links to its source,
      the clinical components, nine working examples, a comparison that says where an official system is stronger, six
      unproved items, a try-it path, and an adopter slot left empty. The figures are typed into the page from the generated
      reports, not generated: a later task could generate them, so they cannot go stale.)_
- [x] **P41-T7 Sort themes alphabetically in the pickers.** _(Code done and released in the theme-pickers 0.5.0 and picker-bars 0.9.0: `sortThemes` in `shared/theme-choice.ts` and C#, an order test in every catalog. Docs finished 2026-11-24: the nine picker-bar specs' §5.1 and the themes package no longer describe two groups, and their counts say 65.)_ The spec changed 2026-11-21 ([order of themes](spec/theme-picker/index.md#order-of-themes-added-2026-11-21)):
      one list sorted by the name shown, "Follow this device" first, `sortThemes={false}` to keep a given order. Add `sortThemes` to
      `shared/theme-choice.ts` (and its C# twin), use it in `themeChoices` in all eight theme-picker catalogs and in the picker-bar
      defaults, update each package's own `spec/index.md`, README and `index.md` (the Svelte picker-bar's still says "36 generic themes
      alphabetically, then the 27 …"), and check the docs site and the example apps that pass their own `themes` order.
      Verify: unit tests for `sortThemes` and per-catalog tests with labels that differ from slugs; `bin/sync-shared-modules --check`
      and `bin/check-port-parity` pass; the site's theme picker lists "IBM Carbon" under I.
      _(2026-11-21, progress: done in the shared module and the Svelte catalog. `sortThemes` and `pageLanguage` are in
      `shared/theme-choice.ts` with tests (copied by `bin/sync-shared-modules`); the Svelte `ThemePicker` has `sortThemes` (default
      true) and re-sorts when `<html lang>` changes; the picker-bar's `DEFAULT_THEMES` is sorted and its doc updated. Seven existing
      Svelte tests that assumed the given order now expect the sorted order. The React, Vue, Angular, HTML, Web Components, Solid and Nunjucks theme pickers and picker-bars followed the same day (the Web Components ones are generated from the HTML sources by `bin/sync-web-components-helpers`; its reviewed patches had to be re-anchored). Nunjucks sorts in the macro with Nunjucks' plain sort (it has no Intl) and again in `theme-picker.client.js` with `Intl.Collator`; the macro tells the client the first theme the consumer gave. Blazor has `ThemePicker.SortThemeSlugs` (a `CompareInfo` twin, ties by slug, `SortThemes` and `Language` parameters, the app's UI culture by default) and a sorted `PickerBar.DefaultThemes`. The docs site sorts its own `THEMES` list (the published picker-bar 0.7.0 does not sort yet; `tests/theme-order.spec.ts`). Still to do: republish the pickers, and the per-package README text of the other catalogs. The picker-bar resolves the theme picker's built `dist`, so rebuild it
      (`pnpm build`) before running the picker-bar tests.)_

- [x] **P41-T8 Six tiles after the home page hero.** Done 2026-11-21: `HomeTiles.svelte` (Tutorials, Components, Examples, Styles, Compare,
      Accessibility) on `/` and every `LocaleHome`, directly after the hero; `.tile-grid` is 1, 2 (container 30rem), 3 (46rem) and 6
      (viewport 100rem) columns, never 4 or 5 (the sixth step is on the viewport because the main column is capped at 72rem; see
      [spec/homepage](spec/homepage/index.md)); the rule is in the site's `AGENTS.md`; `tests/home-tiles.spec.ts` covers every
      locale home. Also fixed: the hero's framework icon row overflowed to the left at 320px in right-to-left languages
      (`:dir(rtl)` mirror). Still open: P41-T8a (the three new tiles' strings in every language) and P41-T8b.
- [ ] **P41-T8a Translate the three new tile strings.** 51 of 59 languages done 2026-11-22 (unreviewed drafts; the Compare and Accessibility headings are the titles of each language's own pages). Open: Luxembourgish, Javanese, Hausa, Bhojpuri, Scottish Gaelic, Nigerian Pidgin, Khmer, Lao, Wu Chinese, Scots, Cornish and Maltese (English until a speaker supplies them), and a native-speaker review of the 51, as for the label packs. Original description: `styles`, `compare` and `accessibility` have English words only; every other
      language shows them (`homeTile` falls back). Add them to each language in `src/lib/i18n.ts`.
      Verify: `tests/home-tiles.spec.ts` no longer needs the English fallback for a language it lists; a check that every language
      in `i18n.ts` has all six tiles.
- [x] **P41-T8b The home page overflows at the largest text size.** Done 2026-11-22; the cause was not the hero's icon row but the header's picker bar (`flex-shrink: 0`), headings and the tagline with no break for a long word, the English home's grids with `minmax(16rem, 1fr)`, and ten icons needing 904px. `tests/home-tiles.spec.ts` now checks every locale home page-wide at 320px and the largest size, and `tests/framework-icons.spec.ts` expects the ten icons. Original description: At 320px with `data-text-size="largest"` the page scrolls
      sideways (the row is `width: min(calc(100vw - 2rem), …)` with `rem` gaps and 5rem links, which grow with the text).
      Verify: `tests/home-tiles.spec.ts` asserts the whole page, not only the tiles, at the largest size.
- [ ] **P41-T9 Use the picker names in the apps.** Docs site done 2026-11-23: the header's picker bar reads its names (and the share picker's copy words) from the language's label pack through `src/lib/picker-labels.ts`, with the site's own words filling a key the pack lacks; `tests/picker-names.spec.ts`. English becomes the pack's Themes / Locales / Text Sizes, as you chose. The demo shells (`HealthShell`, `EmrShell`, `DemoApp`) and the example apps still write theirs by hand. Original: 2026-11-22: the Nunjucks "helper" is not needed (`pickerBarLabels` and `shareLabels` are re-exported by the Nunjucks locale-translations package and their keys are the macros' own; documented there, and `picker-bar.packs.test.ts` renders the macro with six packs); C# `SortThemes` is done (P41-T7). Blocked on a release: the docs site and the example apps depend on the published `locale-translations` 0.5.0, which has no `pickers` section, so they cannot call `pickerBarLabels` until a 0.6.0 is published (a publish needs approval). Original description: The `pickers` section is in all 64 packs and loaded in TypeScript and Blazor
      (2026-11-21, [spec/label-packs](spec/label-packs/index.md#picker-names-added-2026-11-21)). Still to do: a Nunjucks macro
      helper (`nunjucksLabelsFor` does not cover pickers), the docs site and the example apps using `pickerBarLabels(pack)` and
      `shareLabels(pack)` instead of their hand-written labels, native-speaker review of the 63 draft sets (the nouns are plural
      on purpose; "Locales" is "Languages" in other languages), and the C# twin of `sortThemes` from P41-T7.
      Verify: the site's picker bar reads its labels from a pack in every language it offers; `bin/check-label-packs` and the
      locale specs pass.

## Phase 42 — Lessons from the International Patient Summary projects (2026-11-21)

From `spec/lessons/international-patient-summary` (a review of two consumers of svelte-headless 0.12.0, svelte-picker-bar 0.8.0 and
themes 0.7.0; the file is the other session's, so it is not linked). Each task keeps the review's item number. Order: T1 to T4 are the
quick wins and are done; then T5, T6/T7, T9, T8, T10.

- [x] **P42-T1 Ship a real changelog in `themes` and `svelte-picker-bar` (item 10).** Done 2026-11-21. Both had a `CHANGELOG.md` that was
      a stub pointing at the monorepo and was not in `files`, so it never reached npm. Now each has an entry per recent version, naming
      the components, hooks and tokens that changed, with a "Watch for" note where a layout can change, and `CHANGELOG.md` is in `files`.
      Still open: 144 other published packages have a stub changelog outside `files`; give each a real entry when it next releases, and
      add a `bin/check-package-metadata` rule that a published package's `files` includes its `CHANGELOG.md`.
      Verify: `npm pack --dry-run` in both lists `CHANGELOG.md`.
- [x] **P42-T2 Links in `.hero` read (item 6).** Done 2026-11-21: shared "Hero content" section, all 63 themes.
- [x] **P42-T3 `.hero` centres a child with a maximum width (item 7).** Done 2026-11-21: same section.
- [x] **P42-T4 `--lily-link` (item 8).** Done 2026-11-21: shared "Link colour" section; `bin/check-theme --contrast` reports it on both
      surfaces in every theme (lowest 4.69:1) and `--gate` holds light and dark.
      Still open: use it in the examples' and the docs site's own `a` rule (they still use `--color-primary`).
- [x] **P42-T5 A 320px page in the themes' tests (item 9).** Done 2026-11-22: `e2e/themes-320.spec.ts` in the HTML examples app (all 63 themes, plus the four column and scroller combinations; the page needs both `minmax(0, 1fr)` and the scroller; see [spec/responsive](spec/responsive/index.md)). Original description: Cause found by reading the changelog: themes 0.7.0 gave table header cells
      `overflow-wrap: break-word`, which keeps each column as wide as its longest header word, so a table in a single `1fr` grid column
      widens the page (the consumer's `minmax(0, 1fr)` is the right fix on its side; the dashboards in six example apps went into a
      `horizontal-scroller` for the same reason). Add a 320px page (a record list, a table, a `details`, a long unbroken word) in every
      theme asserting no horizontal scroll, and decide whether a `table` should contain its own overflow.
      Verify: the test fails on a table in a bare `1fr` column and passes with `minmax(0, 1fr)` or a scroller.
- [x] **P42-T6 One owner for a section's status words (item 1).** Done 2026-11-22 as `statusPlacement="list"` (the review's second option) in eight catalogs: Svelte, React, Solid, Vue, Angular, Web Components, Nunjucks and Blazor, 3 tests each (7 in Blazor and Nunjucks); the HTML and Alpine snippets leave the `p` out. The words then appear once, in the record list, with no development warning. A context the section provides to the list was not chosen: it needs a different mechanism in each of nine catalogs for the same result. Original description: `InternationalPatientSummarySection` prints `statusLabel` under the
      heading and its record list prints the same state. Provide the status to the list through context, so the words appear once, in all
      nine catalogs; only then add optional `meta` and `warning` snippets and `data-level`. Decide 1 before 2.
      Verify: a section with `status="unavailable"` and a record list shows the words once, with no development warning.
- [x] **P42-T6b Optional `meta` and `warning` slots, and `data-level` (item 2).** Done 2026-11-22 in every catalog (slots in Svelte, React, Solid, Vue, Web Components, Nunjucks, Blazor; Angular projects `meta` and `warning` elements with no wrapper; HTML and Alpine show the markup), `level` prop, `ipsSectionLevel`. Original: Now that the status words have one owner, the viewer can adopt the section; it also shows the section's level, the document's own title, a revealable LOINC code and a warning when entries were not found. Add optional `meta` (after the heading and status, before the entries) and `warning` snippets that render nothing when omitted, and `data-level` beside `data-required`. Verify: a consumer can reproduce the viewer's `SectionView` markup with the component and no extra wrapper.
- [x] **P42-T7 Silence one component's development warning (item 4).** Done 2026-11-21 in `shared/dev-warning.ts` (synced to the 14 copies: Svelte, React, Solid, Vue and Angular, headless, identifiers and examples). Accept `globalThis.lilyWarnings = { Name: false }` as well as a
      boolean, in the four catalogs that warn.
      Verify: a test silences one component and still sees another's warning.
- [x] **P42-T8 `meterScale` in `clinical-format` (item 3).** Done 2026-11-21 (amended 2026-11-22: malformed input throws `MeterScaleError`, only "no value" or "no range" gives `undefined`) in `shared/clinical-format.ts` (13 tests; synced to the TypeScript catalogs and Alpine) and `ClinicalFormat.MeterScale` in Blazor (8 tests); an optional `units` argument refuses two different units. `meterScale(value, low?, high?)` returns `{ min, max, low, high }` or
      `undefined`: two-sided range, half a range beyond each end; one-sided, from zero to half as far again; wide enough to hold the
      value; nothing for a non-numeric value, a non-numeric or reversed range, or differing units.
      Verify: a unit test for each rule, in every catalog that has the module.
- [x] **P42-T9 Print opens closed disclosures (item 5).** Done 2026-11-21 for Svelte, React, Solid, Vue, Angular, Web Components (`print-open="false"` opts out) and Blazor (`PrintOpen`; the script is not unit-run) (`shared/print-open.ts`, `printOpen` default true, `keepAllOpenForPrint(root)` for a page's own disclosures); HTML, Alpine and Nunjucks ship markup only, so `components/details/AGENTS.md` gives the page a five-line script. `Details` opens on `beforeprint` and restores on `afterprint` (`printOpen`,
      default true, cleaned up on destroy), in all catalogs that have it.
      Verify: printing a page with closed disclosures shows their content; closing them again leaves the page as it was.
- [x] **P42-T10 A `next` dist-tag for risky releases (item 11).** Done 2026-11-22: `--tag <name>` on `bin/publish-helpers` and `bin/publish-headless` (`latest` refused), `bin/test-publish-tag` in `bin/test`, and "Which releases go to `next`" in `docs/releasing.md`. Original description: Fewer, larger releases and grouped breaking changes are right; holding
      `latest` two days behind is not adopted (it would delay fixes such as P42-T2 for every consumer). Publish breaking or large
      releases under `next` first, then promote.
      Verify: the publish scripts take a `--tag`, and `docs/` says which releases go to `next`.

## Phase 43 — Mobile foundations (2026-11-22)

From adopter feedback asking for Lily's semantics in native mobile apps, and the research in
[spec/apple-swift](spec/apple-swift/index.md) and [spec/android-kotlin](spec/android-kotlin/index.md). This phase is shared by
both platforms and comes first: it decides what each component is on mobile and makes the logic portable before any Swift or
Kotlin UI is written. Order: T1 and T2 first (decisions), then T4 and T3 (logic), then T5 and T6 (assets).

- [x] **P43-T1 A mobile semantics map.** `mobile/semantics.tsv`: every ARIA role, state and property used in
      `components/*/AGENTS.md`, with its SwiftUI, UIKit and Jetpack Compose equivalent, or "none" and a reason (landmarks,
      `aria-describedby`, `aria-invalid` on Apple). Add `mobile/index.md` explaining the columns, linked from both topics.
      Verify: a script lists the ARIA names in the AGENTS files and fails when one has no row; `bin/check-links` passes.
      _(2026-11-22: done. 119 rows: 28 attributes, 43 roles and 48 elements, every one used in the AGENTS files;
      `bin/check-mobile-catalog` fails on a missing row or an empty platform column, and was seen to fail when a row was removed.)_
- [x] **P43-T2 A mobile decision per component.** `mobile/components-mobile.tsv`: one row per `components.tsv` slug with an
      Apple decision and an Android decision (`native`, `lily`, `pattern` or `none`), the platform type for `native`, the
      Swift or Kotlin name where it differs (a `Lily` prefix on a clash), and a reason. `bin/check-mobile-catalog` (in `bin/test`) fails on a
      missing, extra or reasonless row. Start from the category estimate in the Apple topic.
      Verify: `bin/check-mobile-catalog` passes; the counts per decision are printed and recorded in both topics.
      _(2026-11-22: done, 661 rows. Apple: 343 `lily` (155 plus the 188 identifiers), 146 `native`, 34 `pattern`, 138 `none`.
      Android: 355 `lily` (167 plus the identifiers), 100, 53, 153. Later the same day the five specialised record lists and
      their items became `pattern` (the generic `RecordList`): Apple 333 / 146 / 44 / 138, Android 345 / 100 / 63 / 153. Six names get a `Lily` prefix to avoid platform clashes.
      The first-pass decisions are one maintainer review away from final; change a row and its reason together.)_
- [ ] **P43-T3 Test vectors for the shared modules.** For each module a mobile package uses (search-text, typeahead,
      edit-history, filter-model, clinical-format, calendar-system, middle-truncation, wheel-picker, zones, direction,
      intl-labels), export input/output cases to `shared/vectors/{module}.json` from the TypeScript tests, and have those
      tests read the same file so the vectors cannot drift.
      Verify: `cd shared && pnpm test` passes and reads every vector file; a `--check` fails when a vector is edited without
      the tests agreeing.
      _(2026-11-22, progress: `shared/vectors/` holds 88 cases for `search-text`, `middle-truncation` and the locale-independent
      half of `clinical-format`, and `shared/vectors.test.ts` replays them, so a vector that disagrees with the module fails
      `pnpm test` (no separate `--check` is needed). The first run found that `ageParts` returned a negative day count after
      the end of a short month (31 January to 1 March: 13 months and −2 days); fixed in `shared/clinical-format.ts` and the C#
      twin, with tests, and synced to every copy. Still to add: typeahead, edit-history, filter-model, calendar-system,
      wheel-picker, zones, direction, intl-labels.)_
      _(2026-11-22, coverage: 93 cases now (truncation without `end`, emoji in search). They show that one astral character, such
      as an emoji, anywhere in the text turns off `highlightSegments` for the whole text, because the per-code-point fold is
      compared by UTF-16 length. It is the documented fallback, not a crash, but a search for "cafe" in "😀 cafe" marks nothing.
      Fixed the same day: `highlightSegments` compares folded code points, in `shared/search-text.ts` (synced to the 38 packages
      that carry it), Swift and Kotlin, with vectors for an emoji, a supplementary CJK character and a combining mark; the Svelte
      data grid's 249 tests pass.)_
      _(2026-11-22: `typeahead` (`isTypeaheadKey`, `nextTypeaheadState`, `findTypeaheadMatch`) and `direction`'s `logicalKey`
      added, 47 cases including Hangul, a supplementary ideograph, Greek and IME composition; ported to Swift (scalar comparison,
      so a Hangul initial matches as the TypeScript's code-unit comparison does) and Kotlin. 142 vectors, all three languages,
      100% of lines. Still to add: edit-history, filter-model, calendar-system, wheel-picker, zones, intl-labels.)_
      _(2026-11-22: `ips-sections` added (18 cases: the registry, required sections, ids, the contents with missing required
      sections appended), ported to Swift and Kotlin; 160 vectors in all.)_
      _(2026-11-22: `wheel-picker`'s pure functions added (51 cases: move keys by orientation and direction, the option nearest
      the centre, next index with disabled options, loop and page size, type-ahead), ported to Swift and Kotlin, the base for
      Android's `WheelPicker`; 211 vectors. The module folds with `toLocaleLowerCase`, so labels whose lower case depends on the
      locale (Turkish İ) are kept out of the vectors. Still to add: edit-history, filter-model, calendar-system, zones,
      intl-labels.)_
- [ ] **P43-T4 Identifier validation, written for the first time.** Corrected 2026-11-22: there
      are no validators to move. The 94 web identifier inputs validate nothing beyond the browser: 5 carry an HTML `pattern`
      (Ireland IHI, France NIR, UK NHS number, Northern Ireland H&C number, US SSN), the rest none, and no catalog computes a check
      digit. `AGENTS/national-person-identifiers.tsv` describes one in prose for 63 identifiers (Modulus-11, Modulus-97, Luhn,
      Verhoeff and others). Writing them is correctness-critical (a wrong validator rejects a real patient's number), so decide
      first: whether inputs validate at all or only format; and for each identifier, the authoritative algorithm source and
      official test numbers. Then, in `shared/identifiers.ts` with vectors (valid and invalid official examples), one identifier
      at a time, synced to the web catalogs and ported to `LilyCore` and `lily-core`; a `pattern` and grouping for display can
      come first, as they cannot reject a valid number if they are only advisory.
      Verify: per identifier, vectors from its official source pass in TypeScript, C#, Swift and Kotlin; the source is cited in
      the TSV.
      _(Decided 2026-11-22 by the maintainer: validate. Each input checks its format and, where the identifier has one, its
      check digit; an invalid number is an error the input reports, never a silent fix. Per identifier: the official algorithm
      source and test numbers first, then the validator with valid and invalid vectors.)_
- [x] **P43-T6 Checked arithmetic in the shared modules: no fallback for invalid input (2026-11-22).** An input outside its valid
      range is invalid data, so it is an error. `truncateMiddle` (an `end` or `maxWidth` out of range), `findTypeaheadMatch` (a
      `from` that is not -1 or a row), the wheel-picker functions (`current`, `pageSize`, `middles`, `centre`) and
      `ipsSectionId` / `ipsContents` (an empty key, id or prefix, a missing required heading) no longer clamp, wrap, skip or
      default: each throws its module's `RangeError` subclass (`TruncateMiddleError`, `TypeaheadError`, `WheelPickerError`,
      `IpsSectionsError`) with a `reason`, as `MeterScaleError` does. C# (`IpsSectionsException`, which also refuses an unknown
      status), Swift (typed `throws`, `LilyRangeError`) and Kotlin (`LilyRangeException`) throw the same reasons, and
      `InternationalPatientSummary` in `LilyUI` has a throwing initialiser. The vectors' `"throws"` names the reason and every
      runner checks it.
      Verify: `shared` vitest, `swift test`, `./gradlew build koverVerify` and the Blazor tests pass; each runner fails on a wrong
      reason.
- [ ] **P43-T5 Swift and Kotlin token output.** `bin/generate-theme-tokens --swift` and `--kotlin` write per-theme token files
      (colours in light, dark and high-contrast sets; `rem` to points and `dp`; type roles to text styles, never fixed
      sizes) for a first set of six themes: light, dark, NHS England, GOV.UK, USWDS and one non-Anglophone public-sector
      theme. Add the outputs to the Generated files table.
      Verify: `bin/generate-theme-tokens --check` covers the new outputs; `bin/check-generated-files` passes; the contrast gate
      holds for the generated pairs.
      _(2026-11-22, progress: done as `bin/generate-mobile-tokens` (a separate script; `--check` in `bin/test`, in the Generated
      files table) for the six themes, writing `LilyThemes/LilyTokens.swift` and the `lily-compose-themes` module. OKLCH is
      converted to sRGB (it reproduces daisyUI's `#422AD5` and GOV.UK's `#1D70B8`); rem is 16 points or dp; type stays with the
      platform's text styles. Tests in both languages check every light and dark pair at 4.5:1. Found: the NHS England
      themes' primary, `oklch(45% 0.17 251)`, is `#0054AE` in the browser too, not the NHS Blue `#005EB8` their comment
      names; decide whether to re-baseline it (a web theme change, not a mobile one). The same day, Swift's `LilyThemes` gained
      the themed `.lily` styles (alert, badge, tag, card, inset text, warning text, summary list item) and `.lilyTheme(_:)`,
      rendered in all six themes, at 100% of lines. Compose followed: `LilyDecoration` in `lily-compose` (applied after each
      component's semantics; `PlainDecoration` by default) and `LilyTheme(tokens) { }` in `lily-compose-themes`, tested to keep
      every component's semantics in every theme, with the rails drawn under Robolectric's native graphics. Not yet:
      high-contrast variants.)_
- [ ] **P43-T6 Label packs as mobile resources.** A copy of `shared/label-packs/*.json` in each mobile package's resources,
      kept by `bin/sync-shared-modules`, with a loader in Swift and Kotlin; optionally generated `.xcstrings` and `strings.xml`.
      A key a pack lacks stays unset, never another language.
      Verify: `bin/sync-shared-modules --check` passes; `bin/check-label-packs` covers the mobile helpers' keys.

## Phase 44 — Apple Swift (2026-11-22)

A Swift package of SwiftUI components: [spec/apple-swift](spec/apple-swift/index.md). Depends on P43-T1 to T4. Order: T1, T2,
T3, then T4 and T5 together, then T6 to T8.

- [x] **P44-T1 Scaffold `lily-design-system-swift`.** A SwiftPM package with `LilyCore`, `LilyUI`, `LilyIdentifiers` and
      `LilyThemes` products, Swift 6 language mode, strict concurrency, iOS and iPadOS 18 minimum (check current adoption
      first and record the figure), no third-party runtime dependency, and the required subproject files.
      Verify: `swift build` and `swift test` pass on macOS; `xcodebuild` builds for an iOS simulator; `bin/test` passes.
      _(2026-11-22: done with `LilyCore` and `LilyUI`; `LilyIdentifiers` and `LilyThemes` wait for P43-T4 and P43-T5. iOS 18 is
      the current and two previous majors; adoption figures not checked. Builds with no warnings for macOS and the iOS Simulator.)_
- [ ] **P44-T2 `LilyCore` from the vectors.** Port the P43-T3 modules and the P43-T4 identifier validators to Swift, with
      Swift Testing reading every vector file.
      Verify: `swift test` passes on macOS and Linux; every vector file is read.
      _(2026-11-22, progress: `search-text`, `middle-truncation` and the locale-independent `clinical-format` functions pass all
      88 vectors on macOS; breaking `foldText` makes 12 cases fail. Linux not run yet. The rest follow P43-T3 and T4.)_
- [ ] **P44-T3 Style protocol pattern and a first slice.** Define the `{Name}Style` / configuration / `.plain` / `.lily`
      pattern and ship it for a first slice of `lily` components: `field` (label, hint, error message), `error-summary`
      (takes VoiceOver focus and lists links to fields), `summary-list`, `alert`, `warning-text`, `badge`, `tag`, `card`,
      `empty-state`. Each gets an "Apple" section in its `AGENTS.md` with the accessibility and keyboard contract.
      Verify: a UI test per contract clause; no hardcoded user-facing string (a Swift rule in `bin/check-worldwide` and
      `bin/check-built-english`).
      _(2026-11-22, progress: the pattern and `Field`, `ErrorSummary`, `SummaryList`, `SummaryListItem`, `WarningText` and
      `LilyAlert` are in `LilyUI`; each keeps its accessibility outside the style, and the decisions that can be computed are in
      `LilySemantics` with five Swift Testing tests. `Badge`, `Tag`, `Card` (with heading levels) and `InsetText` followed the same day. Not yet: a linked card; the per-clause UI tests (they
      need the example app, P44-T5); the Swift rule in the string checks. The six AGENTS files gained a "Mobile" section,
      Apple and Android together, on 2026-11-22.)_
- [ ] **P44-T4 Healthcare and identifier views.** `observation-view`, `allergy-record-list`, `medication-view`, `age-view`,
      `duration-view`, `early-warning-score-view` in `LilyUI`; the identifier `-input` / `-view` pairs in `LilyIdentifiers`
      (start with the types the first adopter needs, then all 94), each input with the right `keyboardType`, autocorrection
      off and no autofill leak, each view with a grouped spoken form.
      Verify: UI tests per clause; the input properties asserted for every identifier input.
      _(2026-11-22, progress: `ObservationView` done, with its rules as `ObservationRules` in `LilyCore` (seven tests): a missing
      result speaks its status words, any status but final is shown, no flag is inferred from a range, value and unit are
      joined by a no-break space, missing words warn in debug builds. In the example catalog. `AgeView` and `DurationView`
      followed the same day, then `AllergyRecordList` and its item on `AllergyRules`, then `MedicationView` (tall man segments), then `EarlyWarningScoreView`, then `DecisionSupportCard`
      (a refused dismissal moves VoiceOver to the reasons), then `RecordList` and `RecordListItem` on `RecordRules`; the five
      specialised record lists are a pattern of these on mobile, then `InternationalPatientSummary` and its section on the
      ported IPS registry (contents call back to the app; missing required sections are added). Still to do: the identifiers.)_
- [ ] **P44-T5 Example app.** `lily-design-system-swift-examples`: home, a searchable component list and a detail screen per
      shipped component (demo, code, variants), plus patient banner, vaccination record and contact form screens.
      Verify: `performAccessibilityAudit()` passes on every screen (ignores listed with reasons; the list may only shrink);
      the Dynamic Type sweep (default, `accessibility3`, `accessibility5`) finds no clipped text or controls.
      _(2026-11-22, progress: `LilyUIExamples` in the package holds a worked example of each of the nine `LilyUI` components,
      with its code, and `ExampleCatalog`, a searchable list and detail screen (search through `LilyCore`'s folding). Tests
      render every example and the catalog. Then `lily-design-system-swift-examples`: a hand-written Xcode project (synchronized
      folders) with the app and a UI-test target, depending on the package locally. `performAccessibilityAudit` passes on the
      catalog and every detail screen at the default and largest text sizes (iPhone 17 Pro simulator). Getting there found and
      fixed, in Lily: ten views that dropped the static-text trait (the audit took them for undersized controls), and button
      and link tint below 4.5:1 (now the generated `link` token); in the app: code samples as selectable text (one line high).
      Exclusions are in `isIgnored` with reasons (system search field and bars, the scroll-edge effect). Still to do: UI tests of
      each component's accessibility tree, the Dynamic Type clipping sweep, composed screens.)_
- [x] **P44-T6 Publish through an export repository.** Done 2026-11-23: `bin/publish-swift` and `make publish-swift TAG=…` (subtree split, a never-moved tag, the receipt gate), the `LilyDesignSystem/lily-design-system-swift` repository and tag 0.1.0; a fresh SwiftPM project resolved the tag and built. The GitHub export only: the Codeberg and GitLab mirrors need repositories created there. Original: `make publish-swift` pushes the package subtree to a read-only
      `lily-design-system-swift` repository and tags it; record why in [monorepo-github-pages](spec/monorepo-github-pages/index.md)
      (SwiftPM needs `Package.swift` at a repository root). Ask before the first push.
      Verify: a fresh Xcode project adds the package from the tag and builds.
- [ ] **P44-T7 Skill, docs and `bin/ci`.** `lily-design-system-swift-skill`; a Swift tab in shipped components' usage on the
      docs site; `bin/ci --job swift`; Apple columns in `docs/screen-reader-matrix.md` (VoiceOver, Voice Control, Switch
      Control, Full Keyboard Access).
      Verify: `bin/ci --job swift` passes locally; the skill passes the skill checks in `bin/test`.
- [ ] **P44-T8 Brand theme and time-zone helpers.** `ThemePicker` for an app's brand themes (`@AppStorage`) and
      `TimeZonePicker` on Foundation names ordered by UTC offset. Text-size, motion, locale, share, search, date-time and
      colour pickers are declined or native (see the topic).
      Verify: tests per clause; the helpers' AGENTS files name the declined pickers and their native replacements.

## Phase 45 — Android Kotlin (2026-11-22)

Kotlin libraries of Jetpack Compose components: [spec/android-kotlin](spec/android-kotlin/index.md). Depends on P43-T1 to T4.
Same order as Phase 44; the two can run side by side once P43 is done.

- [x] **P45-T1 Scaffold `lily-design-system-kotlin`.** One Gradle build (version catalog, Kotlin 2.4, explicit API mode,
      binary-compatibility validation) with `lily-core` (Kotlin Multiplatform), `lily-compose`, `lily-compose-identifiers`,
      `lily-compose-themes` and `lily-compose-material3`; `minSdk` 24 (confirmed 2026-11-22: Compose 1.13 requires it; 23 fails the app's manifest merge) and
      `compileSdk`/`targetSdk` 37.
      Verify: `./gradlew build` passes; a dependency check fails if `lily-compose` depends on any Material artifact.
      _(2026-11-22: done with `lily-core` and `lily-compose`; the identifiers, themes and Material 3 modules wait for P43-T4 and
      T5. `compileSdk` is 37.2, because Compose 1.13 requires 37.1 or later. Binary-compatibility validation is not set up yet.
      `checkNoMaterial` was seen to fail when Material 3 was added.)_
- [ ] **P45-T2 `lily-core` from the vectors.** Port the P43-T3 modules and the P43-T4 validators to Kotlin `commonMain`, with
      `kotlin.test` reading every vector file.
      Verify: `./gradlew :lily-core:allTests` passes; every vector file is read.
      _(2026-11-22, progress: JVM target only; the same three modules as P44-T2 pass all 88 vectors, and a broken `foldText`
      fails them. Dates are UTC epoch milliseconds, with a civil-date algorithm, so no date library is needed.)_
- [ ] **P45-T3 Composable pattern and the first slice.** The `{Name}Defaults` / colours / slots / `modifier` pattern on
      foundation only, for the same first slice as P44-T3, with `error(...)`, `heading()`, `paneTitle`, `liveRegion` and
      traversal semantics as the semantics map says, a 48dp minimum target, and an "Android" section in each `AGENTS.md`.
      Verify: a Robolectric semantics test per clause; no hardcoded string or `stringResource` default.
      _(2026-11-22, progress: `Field`, `ErrorSummary`, `SummaryList`, `SummaryListItem`, `WarningText` and `LilyAlert` on
      foundation only, with eight Robolectric tests of the semantics tree; removing `heading()` from the error summary's title
      fails one. `LilyBadge`, `Tag`, `LilyCard` and `InsetText` followed the same day (12 tests, 100% of lines). Not yet: a linked
      card. The AGENTS files have a "Mobile" section.)_
- [ ] **P45-T4 Healthcare and identifier composables.** As P44-T4, with `KeyboardOptions` asserted for every identifier input.
      Verify: Robolectric tests per clause; ATF (`enableAccessibilityChecks()`) passes on an API 34+ emulator.
      _(2026-11-22, progress: `ObservationView` done on the same `ObservationRules` (in `lily-core`, six tests), with a hidden
      `Canvas` meter and `LilyWarnings`; in the example catalog. `AgeView`, `DurationView`, `AllergyRecordList`, `MedicationView`, `EarlyWarningScoreView` and `DecisionSupportCard` (reasons as a radio group) and `RecordList` (a struck-through
      text style for records entered in error) and `InternationalPatientSummary` (with a new `Disclosure`, since foundation
      has none) followed. ATF not run yet.)_
- [ ] **P45-T5 Example app.** `lily-design-system-android-examples`, adaptive (list-detail on wide windows), with the same
      screens as P44-T5.
      Verify: every screen at 320dp, font scale 1.0, 1.5 and 2.0 and a large resizable window shows no clipped text or lost
      control (`DeviceConfigurationOverride`); ATF passes with ignores listed and reasons.
      _(2026-11-22, progress: `lily-compose-examples` holds a worked example of each of the nine `lily-compose` components, with
      its code, and `ExampleCatalog`, a searchable list and detail view (navigation left to the app). Six Robolectric tests,
      100% of lines. Then `lily-compose-examples-app`, an application module hosting the catalog in `LilyTheme`, light or dark
      with the system, edge to edge, system back closing a detail, its words in `strings.xml`: `assembleDebug` builds an APK,
      lint is clean. Building it found that Compose 1.13 needs `minSdk` 24, so every module moved from 23. Still to do: run it
      on an emulator, ATF and the size sweep.)_
      _(2026-11-22: ATF runs. `AccessibilityChecksTest` (androidTest, `enableAccessibilityChecks()`) checks the catalog and every
      detail view on the `Pixel_10_API_37` emulator, and passes at font scale 1.0 and 2.0 (`adb shell settings put system
font_scale 2.0`). Its first run found the catalog's search field 44dp tall; it now has the 48dp minimum. Still to do: the
      320dp and large-window size sweep, and running ATF on each component's own composable in `lily-compose`.)_
- [ ] **P45-T6 Publish to Maven Central.** Prepared 2026-11-23: `maven-publish` and `signing` on `lily-core`, `lily-compose`, `lily-compose-themes` and `lily-compose-examples` (POM with name, description, url, the seven licences at the recipient's option, developer and scm; an empty javadoc jar; signing only when `SIGNING_KEY` is set), and `bin/publish-kotlin` (`--dry-run` builds every publication into `build/repo` and checks each POM, which passes; a real run needs `CENTRAL_USERNAME`, `CENTRAL_PASSWORD`, `SIGNING_KEY`, `SIGNING_PASSWORD` and a green receipt). Not done, and not mine to do: verify the `io.github.lilydesignsystem` namespace in the Central Portal, make a Portal token and a signing key. Original: Verify the `io.github.lilydesignsystem` namespace (or a domain the project owns),
      sign artifacts, add `bin/publish-kotlin` publishing from the monorepo like `bin/publish-helpers`, and extend
      `bin/check-package-metadata` and `bin/verify-published` to the POMs. Ask before the first publish.
      Verify: a fresh Android Studio project resolves the release from Maven Central and builds.
- [ ] **P45-T7 Skill, docs and `bin/ci`.** `lily-design-system-kotlin-skill`; a Kotlin tab on the docs site; `bin/ci --job
kotlin` (JVM) and `--job kotlin-emulator` (ATF); Android columns in the screen-reader matrix (TalkBack, Switch Access,
      Voice Access, hardware keyboard).
      Verify: both jobs pass locally.
- [ ] **P45-T8 Helpers and Compose Multiplatform.** `ThemePicker` (DataStore), `TimeZonePicker`, a thin per-app language
      helper over `LocaleManager`, and a `ColorPicker` (Compose has none). Run one `lily-compose` screen under Compose
      Multiplatform on iOS with VoiceOver and record the result; it is a bonus, not the Apple product.
      Verify: tests per clause; the CMP result recorded in the Android topic.

## Phase 46 — Lessons from Smashing Magazine's "Design Systems" (2026-11-23)

From [spec/lessons/smashing-magazine-design-systems](spec/lessons/smashing-magazine-design-systems/index.md). Order: T1 and T2
together on the notices and actions, then T4 and T6, then T3, T7, T8, T10, T11 and T13; T5 is the maintainer's; T9 is an
investigation.

- [x] **P46-T1 A purpose line for every component (all 661 written, 2026-11-23; the identifier inputs and views use a shared sentence naming each identifier, worth refining by hand; `bin/check-component-guidance` fails on a missing one unless the allow-list names it, and the list may only shrink).** A `- Purpose:` bullet in each `components/{slug}/AGENTS.md` Metadata (what it is
      for and how), written family by family from the notices and actions; rewrite presentational or circular descriptions.
      Verify: a check in `bin/test` fails on a missing or empty purpose line.
- [x] **P46-T2 Prominence scales.** A section in `spec/components` ranking notices and actions, with politeness and one-per-view rules;
      each member's "When to Use" names its place.
      Verify: every component in both scales links back to it; `bin/check-links` passes.
- [x] **P46-T3 A purpose facet (approved 2026-11-24; `components-purposes.tsv` is the hand-edited source, a fourth `purpose` column in `components-categories.tsv`, a Purpose filter on the `/components` page of the SvelteKit, React, Vue, Solid, Angular, HTML, Nunjucks and Blazor example apps and the docs site, each with an e2e or bUnit test; Alpine has no filter at all).** A purpose column in `components-categories.tsv` from `bin/generate-component-categories`, agreed by a
      card sort, and a filter on the `/components` pages.
      Draft 2026-11-24: `spec/lessons/smashing-magazine-design-systems/purpose-draft.tsv` assigns all 661 to six purposes by rule (show 244, collect 192, structure 98, navigate 67, inform 34, act 26); about 98 "structure" rows are catch-alls (blockquote, code, byline, caption, ...) that need a maintainer sort before the column and filter are built.
      Verify: `bin/generate-registries --check` passes and an e2e test filters by purpose.
- [x] **P46-T4 A glossary.** `spec/glossary/index.md`, linked from `spec/index.md` and `llms.txt`.
      Verify: `bin/check-links` passes.
- [x] **P46-T5 Ranked principles (approved 2026-11-24).** Maintainer decision: rank the overview principles and give each a checkable phrasing and an example.
      Draft 2026-11-24 in `spec/overview/index.md` "Ranked order": worldwide, accessible, internationalisable, composable, framework-plural, CSS-agnostic, forkable (the maintainer's order), each with a check and an example.
      Verify: the maintainer approves the wording.
- [x] **P46-T6 Criteria for a new component.** `.github/ISSUE_TEMPLATE/component-proposal.yml` and the criteria in `CONTRIBUTING.md`.
      Verify: the next catalog addition links a filled-in proposal.
- [x] **P46-T7 A states grid.** A `/states` page on the docs site rendering every interactive class hook in every styled state.
      Verify: an axe e2e test passes in the light and dark themes.
- [x] **P46-T8 A timing scale.** `--lily-duration-*` steps and per-purpose easings in every theme, zero under reduced motion.
      Verify: a `bin/check-theme` rule fails a theme without them.
- [x] **P46-T9 Colour means action (investigation).** Count theme selectors that give non-interactive text the action colour.
      Verify: the count and a gate-or-not decision recorded in the lessons topic.
- [x] **P46-T10 A label-pack writing guide.** A voice and tone section in `spec/label-packs`.
      Verify: `bin/check-links` passes.
- [x] **P46-T11 Building your design system on Lily.** `docs/building-your-design-system.md`, linked from the docs site and `llms.txt`.
      Verify: `bin/check-links` passes.
- [x] **P46-T13 Misuse written down.** The persuasive components name their misuse in "When Not to Use".
      Verify: a `bin/check-known-limitations`-style assertion over the listed slugs.

## Phase 47 — Lessons from openehr-rust (2026-11-24)

From [spec/lessons/openehr-rust](spec/lessons/openehr-rust/index.md). Order: T1 and T2 first (a leak and a change of meaning),
then T3, T6, T7 and T8 (small), then T4; T5, T9 and T10 are maintainer decisions.

- [x] **P47-T1 Errors never echo a clinical value.** _(2026-11-24: TypeScript, C#, Swift and Kotlin; a sentinel test in TypeScript and C#.)_ Every error in `shared/clinical-format.ts` (eleven echo the value today) and
      the C# `ClinicalFormat` port names the function, parameter and rule, never the value; a closed vocabulary may be named.
      Verify: a test passes a sentinel to every exported function and asserts no thrown message contains it, in TypeScript and C#.
- [x] **P47-T2 Recorded precision for results.** _(2026-11-24: TypeScript and C#; a value finer than its precision is refused, never rounded. Swift and Kotlin have no `formatQuantity`: their ports keep only the locale-independent clinical-format functions, so there is nothing to port.)_ An optional `precision` (decimal places) on `formatQuantity` and `formatRange`,
      and the guide's dose and result rules.
      Verify: `1.5` with `precision: 2` writes `1.50`; without it the output is unchanged; the guide names both rules.
- [x] **P47-T3 `,` as a decimal sign in durations.** _(2026-11-24: TypeScript, C#, Swift and Kotlin, through five shared vectors.)_ `durationParts` accepts `PT1,5S`; `htmlDuration` writes `.`.
      Verify: unit tests in TypeScript and C#.
- [x] **P47-T4 Leap seconds (investigation).** _(2026-11-24: `date-time-view` passes the consumer's string through in every catalog, so `23:59:60` is kept; a Svelte test pins it. The data grid's time cell refuses `:60`, shows it exactly as written and flags it; a test pins that it is never changed. Accepting it needs an editor other than the native time input, which has no second 60: left as P47-T4b.)_ `date-time-view` and the data grid with `2016-12-31T23:59:60Z`.
      Verify: a test in each, and a fix for whatever throws or changes the second.
- [x] **P47-T4b A leap second in a data grid time cell (maintainer decision).** _(Declined 2026-11-24 by the maintainer: a text editor for every time cell costs the native time input's picker, keyboard and screen-reader support for a value almost never seen; none has been added since 2016 and they are to end by 2035. The grid keeps a `:60` value as written, flags it and never changes it.)_ Accept `HH:mm:60` as valid, display it as
      written, and edit it in a text field instead of the native time input.
      Verify: a test that a `:60` value survives an edit that changes nothing.
- [x] **P47-T5 Partial dates in `filter` and the data grid (approved 2026-11-24, option (a): every output).** _(2026-11-24: a `partial-date` field type in `shared/filter-model.ts` and the C# port, three-valued with Kleene logic; each output writes a "definitely true" and a "definitely false" rail, swapped by `not`, so a filter without one is unchanged; property tests for soundness, SQL run in SQLite and MongoDB against the predicate; the eight filter UIs; a `partial-date` cell type in all nine grids.)_ A partial-date field and cell type; an
      undecidable comparison does not match, in every output.
      Verify: a property test that no output matches `2019` against "before 2019-06-01" or "after 2019-06-01".
- [x] **P47-T6 Withheld summaries.** _(2026-11-24.)_ A healthcare-guide rule: a summary says how many entries are not shown, never which.
      Verify: `bin/check-links` passes.
- [x] **P47-T7 `PHI.md`.** _(2026-11-24: each answer checked against the code; linked from `index.md`, `SECURITY.md`, `llms.txt` and `llms.json`.)_ What Lily does with patient data, each answer citing its check or contract, with the gaps stated.
      Verify: linked from `index.md`, `SECURITY.md` and `llms.txt`; `bin/check-links` passes.
- [x] **P47-T8 A coverage floor.** _(2026-11-24: `coverage-floor.tsv` (shared 24/279, Svelte 2/147, Blazor 14/232 uncovered lines/branches); `bin/coverage-report --floor-only` as `bin/ci --job coverage-floor`, in its own cached lane and in `ci.yml`.)_ `coverage-floor.tsv` read by `bin/coverage-report --check`, run in `bin/ci --full`.
      Verify: lowering coverage below the floor fails, and beating it without lowering the floor fails.
- [x] **P47-T9 A clinical-format corpus run (maintainer decision).** _(Adopted 2026-11-24: `shared/clinical-format.corpus.test.ts`, skipped without `OPENEHR_JSON_CORPUS`; run 1 over the EHRbase SDK at `e07110a2d`: 155 values, no wrong refusal; only the 100 quantities and counts are read back for a lost digit (P48-T9); recorded in the lessons topic.)_ An ignored test over the EHRbase SDK canonical JSON, read
      in place.
      Verify: a recorded run in the lessons topic, with the corpus commit.
- [x] **P47-T10 Requirement ids for the healthcare rules (maintainer decision).** _(Adopted 2026-11-24, because adopters asked: `spec/healthcare-ui/requirements.md`, 40 ids (31 tested, 1 checked, 4 guide, 3 declined, 1 untested: HC-I2, closed the same day by `bin/check-identifier-views` and rendered tests in Svelte and Web Components, which found and fixed the Web Components views leaving the identifier in the host's `value` attribute), cited from the TypeScript, Svelte, C# and e2e tests; `bin/check-healthcare-requirements` in `bin/test`.)_ Permanent ids in `spec/healthcare-ui`, cited
      from tests.
      Verify: the maintainer's decision recorded in the lessons topic.
- [x] **P47-T11 A worked openEHR example.** _(2026-11-24.)_ A canonical JSON `DV_QUANTITY` and a partial `DV_DATE` beside the Lily props, in
      the healthcare guide.
      Verify: `bin/check-links` passes.

## Phase 48 — Quality review (2026-11-24)

From [spec/quality-review](spec/quality-review/index.md); the numbers in brackets are its findings. Order: T1 to T4 first.

### Claims and privacy

- [x] **P48-T1 Correct `PHI.md` on attributes (7).** _(2026-11-24: `phi-attributes.tsv`, 73 attributes of 30 components, and `bin/check-phi-attributes` in `bin/test`, over the Svelte source.)_ List each attribute that can hold patient data (`datetime`,
      `data-duration`, `data-interpretation`, `data-severity` and the rest), say why it is there and how to mask it, and keep
      "No" only for the identifier views.
      Verify: a check that fails when a healthcare component renders an attribute from a prop that the list does not name.
- [x] **P48-T2 No identifier left in a Web Components attribute (8).** _(2026-11-25: `lib/private-value.ts` in all 94 inputs, HC-I3, checked in Chromium, Firefox and WebKit; the three views drop what they were given. Unreleased.)_ The identifier inputs, and `age-view`, `date-time-view`
      and `duration-view` on their hosts. Decide first whether an input may keep `defaultValue`, which form reset needs.
      Verify: a sentinel test over every identifier input and clinical view, as HC-I2 has for the identifier views.
- [x] **P48-T3 The register names the catalogs (9).** _(2026-11-25: a generated table, rule by runtime; a citation counts only in a test's name or the comment above it; blanks are P49-T14.)_ A catalogs column; `bin/check-healthcare-requirements` requires the id
      in a test of each, and in a test name or the comment above a test rather than anywhere in the file.
      Verify: removing an id from one catalog's test fails the check.
- [x] **P48-T9 The corpus test reads every type back (10).** _(2026-11-25: run 2 in spec/lessons/openehr-rust: 155 openEHR and 287 FHIR values from Australia, Switzerland and the EU; a planted wrong formatter fails each type.)_ Dates, durations, proportions and ranges, and a second corpus
      from another country's records.
      Verify: a deliberately wrong formatter fails each type.

### Gates

- [x] **P48-T4 Green `main` (1, 2, 4).** _(2026-11-24: `MutationObserver` in both jsdom blocks of `bin/smoke-packages`; exact-case
      names in `bin/generate-framework-matrix`; the run on 57ec77c0b was green but Markdown-only, with 11 of 17 jobs skipped, so it proves nothing about the code; a Markdown push now skips them only on a commit that passed. On 098d843b6, a full run, 44 of 45 jobs passed, `consumer-smoke` included; the coverage floor failed, fixed since. Green on 317a29055, 2026-11-25: 45 of 45 jobs, none skipped.)_
      Verify: a green `CI` run on `main`.
- [x] **P48-T5 `bin/test` shows why a check failed.** _(2026-11-25: the last 12 lines of all 61 checks' output; two planted crashes print their traceback.)_ Keep a failing check's output and print its last lines.
      Verify: a check that crashes prints its error, not only "is stale".
- [x] **P48-T6 The receipt names what was skipped (3).** _(2026-11-25: `--verify-receipt` needs `consumer-smoke` to have passed for the commit, in any local worktree or on GitHub, and says where; exercised in a scratch clone.)_ `consumer-smoke` runs locally in a scratch directory or its last CI
      result is required; `--verify-receipt` lists skipped jobs.
      Verify: a publish is refused while `consumer-smoke` is red.
- [x] **P48-T7 Find the Blazor coverage flake (5).** _(2026-11-25: a Blazor figure below its floor is reported, not failed; the cause is not found. 2026-11-29: found in `TimerButton`, the only class whose branches differ across ten runs under load (216 or 218). First, `async FireAsync`'s state machine, whose `await` arms depend on whether `OnClick` completed at once: `FireAsync` now returns the task, with no state machine. Then its guard, reached by a timer tick or not: two tests now always take each arm (disabling after the countdown starts, ticks after a press). Ten runs under load now give 217 nine times and 216 once: line 67's `_fired` arm, which the double-press test covers every time when run alone, so the last variance is in how the full suite schedules the timer tests. Open: that last branch. Done 2026-12-03: since `bd260c7fb` (2026-12-01) removed the guards no test could reach, `TimerButton` has no arm that depends on timing; ten runs of the Blazor coverage under load (eight to ten busy processes) all gave 6,143 of 6,143 lines and 2,608 of 2,608 branches, every `TimerButton` branch taken each time. The floor is 0 and 0, so a flake would fail as uncovered branches above it; `bin/coverage-report`'s report-only exemption for Blazor, which could never apply at a floor of 0, is removed.)_ Diff the branches of a 230 run and a 232 run under load. Until then report a
      figure below the floor without failing.
      Verify: ten runs under load measure the same.
- [x] **P48-T8 A safe way to run and commit (6).** A `bin/` wrapper that runs `bin/test` and commits only on exit 0, for
      people and agents; CI cancels only a run whose job set a newer push repeats.
      Verify: a failing `bin/test` leaves no commit. _(2026-11-29: `bin/commit-if-green` runs `bin/test`, and the coverage floor when Svelte headless, Blazor headless or `shared/` changes, then commits only the paths named; `bin/commit-if-green.test` (in `bin/test`) shows a failing `bin/test` leaves no commit and nothing staged, and fails when the wrapper skips the check. The CI half the same day: `ci.yml` gives each push to main its own concurrency group and never cancels it (a pull request still cancels its older run), so every main commit has a finished run; a Markdown-only push, which skips the matrices, can no longer cancel a run that had them.)_

### Code

- [x] **P48-T10 One base for the Web Components identifier views (11).** Verify: each view file holds only its name and class. _(Done 2026-11-28: `lib/identifier-view.ts` holds the span, the hidden label and HC-I2's value handling, tested once in `lib/identifier-view.test.ts`; each of the 94 view files keeps its documentation, its class and its base class. `build.mjs` and `bin/check-identifier-views` accept a view that extends `IdentifierView`, and the check still fails when the base keeps the value attribute.)_
- [x] **P48-T11 Undo for "Remove all conditions" (12).** One level, in all nine catalogs, announced, with a label-pack string. _(Done 2026-11-30: `labels.undoClearAll` shows `button.filter-undo-clear-all` in the remove-all button's place; it puts the filter back, announces `labels.allRestored` and returns focus to remove all; the next edit or a new value ends it. In all nine catalogs, tests §8.33 to §8.35 in each (React, Solid and Svelte by keyboard with user-event; Vue, Angular, HTML, Web Components, Nunjucks and Blazor by the native button). Both strings in all 64 label packs (63 unreviewed drafts) and Blazor's `ToFilterLabels`. Unreleased.)_ _(2026-11-30: Svelte done, `labels.undoClearAll` and `allRestored`, tests §8.33 to §8.35 by keyboard. Open: the eight ports and the two label-pack strings, which go in once every port has the keys.)_
      Verify: undo restores the same filter object's content, by keyboard.
- [x] **P48-T12 Mount the filter in an example app and style it (13).** _(Done 2026-11-30: `/filter.html` in the HTML example app, the filter element vendored by `bin/sync`; a shared "Filter builder" section in all 65 themes, pinned by `bin/check-theme`; `e2e/filter.spec.ts` checks the summary, remove all and undo by keyboard with focus after each, axe before and after, 320px and forced colours, and the page joins the axe, CSP, responsive and page-check sweeps (154 pass in Chromium). axe found the written-out SQL scrolling without keyboard access, so it wraps.)_ With axe, keyboard, 320px and forced-colours checks, and
      theme rules for its hooks. Verify: the e2e suite exercises the summary, the button and focus after it.
- [x] **P48-T13 Writers refuse a condition they cannot write (14).** _(2026-11-30: both. TypeScript: `relations` is `PartialDateRelations` (one or two) and `any` / `all` are `NonEmptyList`, proved by `tsc` rejecting each; `partialDateHolds` and the SQL, MongoDB and OData writers throw `FilterError` for an untyped caller's empty list, none, three or a repeated relation (a test that fails with the check removed). C#: `PartialDateAtom`, `AnyCondition` and `AllCondition` throw `FilterException` in their constructors, `PartialDateCondition` has no public constructor, and the `<>` / `false` fallbacks for an unknown relation or condition now throw. All nine filter packages' tests and type checks pass. Unreleased.)_ Either types that make it impossible (a non-empty list, one or
      two relations) or a `FilterError`; no fallback. Verify: the type or the error, in TypeScript and C#.
- [x] **P48-T14 Finish P41-T5c's browser checks (15).** A first visit stores nothing, a choice sets no cookie, and with
      `cookieName` exactly that one. Verify: Playwright in each example app. _(Done 2026-11-28: `e2e/theme-cookie.spec.ts` in all nine example apps: a first visit leaves no theme cookie and no stored theme, and a choice stores the theme in `localStorage` and sets no cookie; it failed with `cookie-name` set, and the cookie named is the one the unit tests (§7.44) check. It found the five npm apps still on theme-picker 0.4.0, which set `lily-theme` on every choice: they now take 0.6.0 (Solid 0.3.0), the release with the cookie off, and their theme e2e tests pass. Blazor's ASP.NET antiforgery cookie is the framework's, not the picker's.)_
- [ ] **P48-T14b Other pickers store their starting value on a first visit.** Found 2026-11-28 by P48-T14: before any choice, the HTML example app's text-size and locale pickers write `lily-text-size` and `lily-locale` to `localStorage`, and the Svelte reference does the same (`applySize` stores on the first apply). The theme picker stores nothing until a choice (`keepChoice`). Decide whether the text-size, locale, motion and time-zone pickers should match it in all eight catalogs (a behaviour change, released with a note); Verify: the same first-visit check in each example app, for every picker in its header. _(Decided by the maintainer 2026-11-29: yes, all match the theme picker. Svelte done the same day: each stores through a `keepChoice` that treats the starting value as kept, with a first-visit test in each package, proved to fail on the old code; React, Solid and Vue the same day, the same way (12 packages, each type-checked, the test proved to fail on the old React locale, Vue motion and Solid time-zone pickers). Angular, HTML, Web Components (regenerated from HTML; eight reviewed patches re-anchored to the moved lines) and Nunjucks the same day, the test proved to fail on the old Angular text-size, HTML locale and Nunjucks text-size pickers; the HTML example app's picker scripts rebuilt by `bin/sync`. Blazor last (the apply script carries the storage key only when the value differs from the kept one; a bUnit test, proved to fail on the old text-size picker, finds no `localStorage.setItem` before a choice). The HTML example app, whose pickers `bin/sync` builds from the catalog, checks it in a browser (`e2e/pickers-first-visit.spec.ts`: no `lily-*` key on a first visit, one after choosing a text size, restored on reload; fails on the scripts from before the change). Open: the same check in the other eight example apps, after a release of the pickers.)_

### Releases and docs

- [x] **P48-T15 A release in dependency order (16, 17).** `bin/release` publishes the packages whose version is new, refreshes the
      dependants' lockfiles and waits for the registry between steps; `--only` in `bin/publish-headless`; a check that no
      lockfile disagrees with its `package.json`. Verify: a dry run of a theme-picker and picker-bar release.
      _(2026-11-25: `publish-helpers --only lily-design-system-themes` does nothing and exits 0, because no script publishes themes; an
      `--only` that matches no package must fail. `consumer-smoke` must refuse a checkout that already has installs. 2026-11-30: `--only` in `bin/publish-headless`, one npm or NuGet package by its directory, MAUI's two together; in both scripts an `--only` with no value, naming no package the script publishes (an Alpine helper too), or conflicting with `--npm-only` / `--nuget-only`, exits 2 before anything is built; `bin/test-publish-tag` checks each, and that one `--only` dry run publishes one package. Then `bin/check-lockfiles` (in `bin/test`): every importer of the 207 lockfiles has its `package.json`'s dependencies with the same specifier, or the lockfile's override (Angular examples pins `vite` 8.3.5 on purpose); all agree, and a changed range or an added dependency fails it. Then `consumer-smoke` refuses, before any install, a checkout where any of its 156 target projects already has `node_modules` (it deletes them when done), even with `LILY_CI_ALLOW_CONSUMER_SMOKE=1`; checked here with a failing stand-in `npm` on the PATH, so a wrong guard could not wipe this tree. Done 2026-11-30 with `bin/release`: the npm packages whose version is not on npm, in dependency order, each through its own script's `--only`; `--plan`, a dry run by default, `--publish` waiting for the registry and refreshing dependants' lockfiles; packages recorded as not yet published held with their reason. The verify: a dry run of `svelte-theme-picker` and `svelte-picker-bar` ran both scripts in order; `bin/release --plan` over all 196 finds none waiting but the six held Alpine helpers. `bin/release.test` in `bin/test`, which fails when the ordering is removed.)_
- [x] **P48-T16 A changelog for every published version (18).** A section per version, or a recorded reason for a stub. _(Done 2026-11-28: 42 npm and 4 NuGet packages had the stub at a published version; each now has a section for it, dated from the registry, and names its earlier versions as recorded only in the root changelog. `bin/check-package-metadata` fails on a version with no section; the seven not yet published (six Alpine helpers and MAUI) are listed with that reason, and leave the list with their first release.)_
      Verify: a check in `bin/check-package-metadata`.
- [ ] **P48-T17 Generated counts, smaller files (19).** Counts in `spec/index.md` and `AGENTS/*.md` from the repository; finished
      phases of `tasks.md` to an archive; renumber the second Phase 43; `spec/index.md` under 40 KB, as the AGENTS files are.
      Verify: a `--check` in `bin/test`. _(2026-11-29, the counts: `bin/check-counts` (in `bin/test`) computes the components, core and national ones, themes, label packs and helper packages from the repository and fails on a stated count in `spec/index.md` or `AGENTS/*.md` that disagrees, unless a date just before it makes it a dated record. It found eight stale: 637 components, 164 national components (and 82 types), 63 themes three times, 175 helper packages; all fixed. Then `spec/index.md` from 95 KB to 59 KB, its Topics and Tooling tables made lists (Prettier padded every cell to the widest, 35 KB of spaces), no word changed. Then to 38 KB: §5's count history, §11.4's snapshots and §14.1's recent highlights moved to `spec/history/` word for word, the 18 lesson topics to a new `spec/lessons/index.md` (one line in Topics), and §9's list of scripts replaced by a pointer to `AGENTS/tools.md`, which lists every one and is loaded too; `bin/check-counts` now fails at 40 KB. Open: the archive of finished phases and the second Phase 43, both in `tasks.md`, which another session is editing.)_
- [x] **P48-T18 Text-size names (20).** _(2026-11-24: agreement, script, register and case rules in spec/label-packs; ten packs
      changed, unreviewed; not released.)_
- [ ] **P48-T19 One register in the Javanese pack, and native review (20).** Verify: a speaker's review, then `reviewed: true`.

## Phase 49 — Lessons from the project and healthcare audit (2026-11-25)

From an audit of 2026-11-25, which names the revision it read (`git show 2dd6b65d0:docs/audits/gpt-6-2-astra-high/index.md`). T1 to T7 are built
and unreleased; T8 to T13 are open, and T9 to T12 need people.

- [x] **P49-T1 A partial birth date has no age (finding 1).** _(2026-11-25: HC-F16, in TypeScript, C#, Kotlin and Swift.)_
      Verify: a year-only birth is refused in every runtime.
- [x] **P49-T2 Withdrawn and masked observations (finding 2).** _(2026-11-25: HC-C12 to HC-C14 in eight web runtimes, Swift and
      Kotlin; the FHIR R4 status table. The Compose view is not compiled on this machine. "Require" is enforced when
      rendering, not in each language's types: see T8.)_ Verify: the register's tests.
- [x] **P49-T3 The handover is a rehearsal (finding 3).** _(2026-11-25.)_ Verify: the browser tests, with scripts off too.
- [x] **P49-T4 Errors hold no caller text (finding 4).** _(2026-11-25: HC-F8.)_ Verify: the sentinel tests.
- [x] **P49-T5 A number is never shown as another (finding 5).** _(2026-11-25: HC-F17; also a percent that gained digits.)_
      Verify: both sides of the boundary, in two locales.
- [x] **P49-T6 The medicines chart and the observations page.** _(2026-11-25: patient, date, product and dose; one source for the
      headline, chart, table and score; a corrected result.)_ Verify: the browser tests, print included.
- [x] **P49-T7 A worked hazard log.** _(2026-11-25: docs/assurance/hazard-log-example.md, not reviewed by a clinician.)_
      Verify: a clinical safety lead's review (T10).
- [x] **P49-T8 `statusLabel` required by type.** _(2026-11-25: a union in the four catalogs, with a type test in each that failed when the prop was made optional.)_ For any status but `final`, in Svelte, React, Solid and Vue.
      Verify: a type test that omits it fails to compile.
- [ ] **P49-T9 Two assisted tasks with people (screen reader).** A clinician finds which of two similar names has a corrected
      result; a patient or carer says whether an allergy was ruled out or not known. Confirm the spoken order of a withdrawn
      result. _(Needs people.)_ Verify: browser, assistive technology, language and misunderstanding recorded, and a retest.
- [ ] **P49-T10 Review by a pharmacist or nurse, a laboratory or clinical reviewer, and a clinical safety lead** of the medicines
      chart, the corrected result and the hazard log. _(Needs people.)_ Verify: their names, dates and changes recorded.
- [ ] **P49-T11 A theme and language evidence page.** A clinical example in ordinary, forced-colours and narrow layouts, and a
      right-to-left fixture mixing a name, number and unit, read by a fluent reviewer. _(The reading needs people.)_
      Verify: theme, locale and date published with the result.
- [ ] **P49-T12 An outside team installs and explains one summary** from one page: exact versions, framework, synthetic example,
      limits and fix history. _(Needs people.)_ Verify: done without maintainer help.
- [ ] **P49-T13 Which package was tested.** With P48-T3, P48-T6 and P48-T17: for each safety rule, runtime, package version,
      commit, job and outcome, skipped checks included, and one dated release matrix. Verify: one fix traced from its
      requirement to the installed package.
- [ ] **P49-T14 Fill the register's blanks.** _(2026-11-25: HC-C1, C9, C11 and F15 tested in six more catalogs and Blazor; a
      mutation of each caught in React; existing Blazor, Swift and Kotlin tests cited.)_ Left: HC-C5 in Web Components, Nunjucks and
      Blazor, where a missing status does not warn, and the Swift and Kotlin component rules.
      Verify: the table has no blank that is not explained.
- [x] **P49-T15 Blazor has every Svelte prop, or a recorded reason.** _(2026-11-25: `bin/check-port-logic` compares Blazor too, and
      134 gaps are listed, which may only shrink; the accessibility ones named in the changelog are fixed and tested.)_ Left: the
      134, `feature-photo`, `theme-provider` and `repeatable-fieldset` the largest. Decided 2026-11-25: Blazor's `Button` keeps the browser's default type. 2026-11-29: ten closed (`meter` min and max, `progress` max, `range-input` min, max and step, `submit-input` and `reset-input` value, `password-input` autocomplete, `image-file-input` accept), each with a bUnit test; then eight more the same day (the e-mail, phone and DOI links, `download-button` download, `ai-label` text, `emoji` as `EmojiText`, `blockquote` citationText, `clamp-text` lines); and nine more (`flex-stack`, which set no `display: flex`, gap, align and justify; `masonry` gap; `container-with-fixed-width` maxWidth; `statistic` title, value, prefix and suffix); and seventeen more (the grid cells' roving tabindex, `active`, `selected` and `today`, which no Blazor cell had; `resizable` direction and focus; `aspect-ratio-container`, `byline`, `section-heading`, `timeline-list-item` and `input-group`), with `file-upload` dropZone given its reason; and thirteen more (`card` heading, level, href and whole-card link; `care-card`, `summary-box`, `headline` and `info-state` parts); and twenty-six more (the parts of `feature-card`, `product-card`, `collection-list-item`, `pictogram`, `graphic-block` and `government-identifier`); and eighteen more (the eight value views' `value` or `text`, `input` type, `feature-photo`'s seven, `icon-list-item` icon, `hero-headline` media); and `mentions-input` onQuery (documented, never raised: the shared keys now call it), `theme-provider` theme and base (rendered neither), `content-block` width, with three callbacks recorded as Blazor binding events; and `scroller` background, offset and callbacks, `combobox` statusDelay (Blazor announced at once), `image-cropper` crop, `check-list-item` checked and disabled, with six recorded as ported under Blazor names; 8 "Not ported yet" left: `transfer-list` (5) and `repeatable-fieldset` (3), which needed their own design: done the same day, `transfer-list`'s source, target, actions and labels, and `repeatable-fieldset` `onAdd` and `onRemove` (its `item` is `ItemTemplate`). Verified 2026-11-29: no entry in `bin/check-port-logic.allow.json` says "Not ported yet"; every Svelte prop is a Blazor parameter or has a recorded reason. Found: Svelte's `SubmitInput` and `ResetInput` default their visible text to English ("Submit", "Reset"); Blazor's has no default. Found: `clamp-text`'s `lines` does nothing with the reference themes, in any catalog: the components write `--clamp-text-lines` (and `data-lines`), while every theme clamps on `--lily-clamp-lines`, default 3. Fixed the same day: the 65 themes read `--clamp-text-lines` first, with `--lily-clamp-lines` as the theme-wide default, checked in Chromium (4 lines with `lines` 4, 3 without), and `bin/check-theme` rule 20 fails a line clamp that does not.
      Verify: no listed entry says only "Not ported yet".
- [x] **P49-T16 `bin/sync` is overdue and nothing notices.** _(2026-11-25: synced; `--check` in `bin/test` caught an edit to each kind of source and copy.)_ Run on 2026-11-25 it rewrites 151 `AGENTS` copies, the site's `plan.md`
      and the HTML example's picker scripts, which predate the sorted theme names. Commit its output, run that app's browser tests,
      and give it a `--check`. Its picker scripts come from local `dist` builds, so the check must not depend on them.
      Verify: an edit to `AGENTS/tools.md` with no sync fails `bin/test`.
- [x] **P49-T17 Example-app tests that run nowhere.** `bin/ci` runs every Playwright spec for Nunjucks and Alpine, some for
      SvelteKit, and one file (`accessibility.spec.ts`) for React, Vue, Angular, HTML, Blazor and Solid, which have up to 493. No job
      runs the example apps' unit tests but Alpine's and, since 2026-11-25, Blazor's. Run locally that day, the unit tests pass in
      Angular (2,477), SvelteKit (4,078), Next (99) and Nuxt (1,433), and HTML's full browser run had one stale failure, fixed; the
      HTML app's wdio tests and the other apps' browser specs were not run. Decide which run on every push and which weekly.
      Verify: `bin/ci --list` names every app's suites, or a file says why one is left out.
      _(2026-11-25: the browser suites run in Chromium: Solid 62, React 1,320, Vue 1,320 and Angular 1,653 passed; Blazor had two
      stale tests and two that tested nothing, fixed; SvelteKit's three failures became P49-T18. `clinical-reflow` and
      `patient-dashboard` now run in CI.)_
      _(Decided 2026-11-25: unit tests on every push (`example-unit-tests`, five apps, HTML's 13 WebDriver files included, all passing
      locally), and every browser spec weekly (`example-browser-suites.yml`). Neither has run on GitHub yet.)_
- [x] **P49-T18 A clinical value split across lines; clinical pages that scroll sideways.** _(2026-11-25: themes, six pages, and
      `e2e/clinical-reflow.spec.ts` in three engines, which fails 9 ways on the old pages and 9 on the old themes. Its first run on Linux found Handover 43px too wide in WebKit: a plain select as wide as its longest name; fixed, with a long-name test.)_
- [x] **P49-T19 Words and numbers that still split at 320px.** _(2026-12-01: the last two were one cause: a `banner` is a flex row in every theme, so a bare `<strong>` or `<span>` beside text became its own squeezed flex item and broke mid-word. The SvelteKit, HTML and Nunjucks dashboards now put the banner's text in one `<p>`; React, Vue and Blazor had plain text, one item already. The clinical-reflow measure finds no broken word on the three dashboards at 320, 768 and 1280px, and `/dashboard` joins SvelteKit's `e2e/clinical-reflow.spec.ts`.)_ _(2026-11-25: five `/search-and-filter` pages put their table in a
      scroller, measured in three engines; the Nunjucks pages were right, once rebuilt.)_ Left: "System" in SvelteKit's dashboard
      banner, "remaining" in HTML's. Decided 2026-11-25: themes keep plain cells whole. At every width it made ordinary tables scroll a
      320px page sideways (HTML's data-table demo, with words 30 percent longer), so it applies from 48rem; below that, for the maintainer.
      Verify: the `clinical-reflow` measure over those pages in each app.
- [x] **P49-T20 A summary list showed values beside the wrong labels.** _(2026-11-25: found on SvelteKit's dashboard; all 65 themes,
      at every width, whenever an item has no action; since the grid was written. `e2e/summary-list-pairing.spec.ts` failed in 65 of
      65 themes before and passes in three engines.)_ Not released.
- [x] **P49-T21 Component pages that scroll sideways at 320px.** _(2026-11-28: eight SvelteKit pages measured wide (`kanban-table` 793px, `heatmap-chart-with-year-of-days` 723, `calendar-month-table` and `calendar-week-table` 453, `tool-call` 427, `video-player` 389, `picture` 369, `signature-pad` 367). Fixed: the three tables' demos sit in a labelled, focusable `horizontal-scroller`; the themes' "Scoped overflow" section lets `.tool-call-content`'s children shrink and caps fixed-width media (the signature canvas, the video, a picture's image, chart SVGs). All 661 SvelteKit pages fit in three engines, and `e2e/reflow-catalog.spec.ts` checks them; all 661 HTML pages fit. Alpine (every page was 441px: the header's theme select and long component names now shrink and wrap) and Nunjucks (its three table pages' tables sit in scrollers; `date-range`, `date-time-now-input`, `slider-button` and `resizable` wrap or shrink in its own CSS; the themes give a `figure.video-player` no inline margin) fit at 320px on all 661 pages, as do HTML and SvelteKit. React, Vue and Solid fit as they were; Angular's `select-with-extras` and `tree-select` (342px: 100% wide with padding, and no global `box-sizing` in that app) fit once the themes count the selects' padding inside. Done 2026-11-28: all 661 component pages fit at 320px in all nine example apps.)_ SvelteKit's `kanban-table` (473px), `calendar-month-table` (133),
      `calendar-week-table` (133) and `heatmap-chart-with-year-of-days` (403). Found 2026-11-25; older than that.
      Verify: no component page is wider than 320px, in every app.

## Phase 50 — Lessons from the four audits (2026-11-25)

The audits are deleted from the tree and kept in history: `git show 2dd6b65d0:docs/audits/<path>`. They are
`gpt-6-2-astra/index.md` (a production audit for healthcare, at revision 8f5c98174), `gpt-6-2-astra-high/index.md` (Phase 49),
`mistral/` (2026-11-04) and `mistral-medium-3-5-high/index.md`. T1 to T5 are safety findings in the revision prepared for release;
each was checked against the source on 2026-11-25, not reproduced in a browser here.

### Safety: what happens between two valid states (audit 1 to 5)

- [x] **P50-T1 A mounted Web Component keeps a masked result on screen (1).** _(2026-11-25: HC-C16; sixteen elements, all stale; 29 tests failed first; before and after checked in the built package in Chromium, Firefox and WebKit. The 94 identifier views already updated. Record-list items replace themselves with an `<li>`, so they have no element to update: replace the item.)_ `lily-observation-view` builds once in `connectedCallback`
      and has no `observedAttributes`, so a result masked or withdrawn later still shows its value and flag, and the host keeps its
      `value`. Checked: `age-view`, `medication-view`, `allergy-record-list`, `record-list`, `decision-support-card`,
      `early-warning-score-view`, `duration-view` and `date-time-view` observe nothing either. Correct `components/observation-view`'s
      testing guidance, which still says a withdrawn value is visible by default.
      Verify: one mounted instance from final to masked, final to entered-in-error, preliminary to corrected, and back; text, host and
      rendered attributes, flag, meter and previous value; from the packed package.
- [x] **P50-T2 A record list can claim "None known" beside an entry (2).** Svelte and React render the children whatever the status;
      the allergy, medication and problem lists did. Render them only when `known`, in every catalog and all the record lists, and warn
      in development without the contents.
      Verify: patient A to B, and known to unavailable to known, with an old child still supplied; nothing is relabelled "None known".
      _(2026-11-25: Swift and Kotlin already hide the entries unless the status is `known`. Held for a decision: hiding them also
      hides a real allergy when the status is wrong, and showing both lets a reader see the conflict. Decided the same day, by the
      maintainer: the entries with a required conflict message, never "None known", in every catalog, Swift and Kotlin included. To
      be confirmed by a clinical safety lead. Done the same day: HC-C17, `conflictLabel`, in the seven lists of eight web catalogs,
      Swift and Kotlin; HTML and Alpine document it. Failing tests first in Svelte, React, Vue, Solid (21 of 28 each) and Nunjucks (56
      of 98); in Angular, Web Components, Blazor the rule was switched off and 21, 29, 21 failed. A server's HTML shows the status as
      given until the script runs in Svelte, React, Solid, Vue and Angular. Compose is not compiled on this machine.)_
- [x] **P50-T3 An alert submits another alert's override reason (3).** _(2026-11-25: HC-C15, `cardId`; failing tests first in five web catalogs, then Blazor, Swift and Kotlin. Solid also showed an empty menu while keeping the reason. Web Components: with T1. Compose is not compiled on this machine.)_ `decision-support-card` keeps the chosen reason when its card is
      replaced, and accepts one the current card does not offer (React and Svelte, from the source).
      Verify: replacement with the same and with different reason codes, and an offered reason removed while open, in every stateful port.
- [x] **P50-T4 A blank label is not words (4).** _(2026-11-25: `hasWords`, in TypeScript, C#, Kotlin, Swift and Nunjucks; ten blank labels failed in all seven web catalogs first.)_ `statusLabel="   "` shows a preliminary value with no qualification: the test is string
      truthiness in Svelte, React, Vue and Solid. Check the other ports.
      Verify: an empty string, spaces, a no-break space and a real label, in every renderer.
- [x] **P50-T5 A partial date is not converted to another calendar (5).** _(2026-11-25: TypeScript and C#; ten calendars failed first, and C# did it in Iran's default culture, and in Saudi Arabia's where the platform's default is Umm al-Qura (macOS, not Linux). Swift and Kotlin have no such formatter. Full dates still convert, and Thai and Taiwanese partial ones, whose months and years are Gregorian's.)_ `formatPartialDate("2026-01", "en-US-u-ca-hebrew")` gives
      Tevet 5786, though late January is Shevat. Wider than the audit says: `fa-IR`, with no calendar asked for, gives Dey 1404, though
      late January is Bahman. Keep the source calendar for a partial date, and localize its words and digits.
      Verify: year and month vectors across calendar boundaries, full dates still localized, in TypeScript, C#, Kotlin and Swift.
- [ ] **P50-T6 A shared table of state transitions.** Each rule's transitions and expected outcome, driven by each framework's own update,
      beginning with T1 to T4; published per runtime and package version. Add the conflicting list and the stale reason to the worked
      hazard log, and ids to `spec/healthcare-ui/requirements.md`. Verify: each planted defect fails in each runtime that has the part.
- [ ] **P50-T7 Say which published versions are affected.** Check the distributed packages for T1 to T5, and record affected and fixed
      versions in the changelogs. Verify: from the registry tarballs.
      _(2026-11-25, from the registry's tarballs. Run in Chromium: React 0.13.1 (T2, T3, T4, T5) and Web Components 0.15.1 (T1, T3).
      Found in the code of the rest, not run: every version with the clinical components, so Svelte, React, Vue from 0.9.0, Angular and
      Web Components from 0.10.0, Nunjucks from 0.9.0 (T2, T4) and Solid from 0.1.0; T5 from Svelte, React, Vue 0.11.0, Angular 0.12.0
      and Solid 0.1.0. None of them has the withheld and withdrawn rules of P49-T2 either. Blazor and Alpine not checked. Left: the
      changelogs, with the fixed versions, at the release.)_

### Examples, privacy and release

- [x] **P50-T8 The patient summary names its patient.** _(2026-11-25: the banner, two similar invented patients, and a switch that drops a running request; the late-answer test fails without it, in three engines. The ward board's button waits for its script, as a press before it was lost, 1 in 8 in WebKit.)_ Compose the patient banner into `/patient-summary`.
      Verify: switching between two similar names with a request outstanding, in print too.
- [ ] **P50-T9 What replay and error tools receive.** An independent check of custom-element host attributes and DOM updates
      (`check-phi-attributes` reads Svelte only), with synthetic sentinel values through a record switch, a mask and an error.
      Verify: a value planted in each is found, or absent, as `PHI.md` says. _(A configured staging deployment needs an adopter.)_
- [ ] **P50-T10 A real publish needs evidence for its commit, in CI too.** `publish.yml` runs a real publish with no dependency on a
      green CI run, and the scripts skip the receipt when `CI` is set. With P48-T15 and P49-T13: the smoke test covers the transitions,
      and the release note links digest, rule, runtime, job and skips. Verify: a planted failed clinical check stops a publish. _(2026-11-30: `publish.yml` runs `bin/check-ci-green` before a real publish: it stops unless a completed `ci.yml` run for the commit succeeded, so a failed check (the planted failure in `bin/check-ci-green.test`), a run still going, no run, or GitHub not answering each stop it; the `only` input no longer reaches the shell as pasted text. Open: the smoke test over the transitions, and the release note's links.)_
- [ ] **P50-T11 Clinical users and assistive technology on a change.** A clinician and an assistive-technology user review a corrected
      result and an alert, by keyboard only, at high zoom, with a long translated label. With P49-T9. _(Needs people.)_
      Verify: what was identified, announced and misunderstood, and the retest.
- [x] **P50-T29 A patient summary section can say "none known" above a list that holds an entry.** _(Done 2026-11-27: `watchConflict` in `shared/record-list-state.ts` (copied to every TypeScript catalog); the Svelte, React, Solid, Vue, Angular and Web Components sections watch for a list in conflict and their line steps aside; Nunjucks renders the entries first and looks for one; Blazor's record lists tell their section through a cascaded `SectionConflicts`; the HTML snippet documents the rule (Alpine's is the same static markup, with no behaviour to change); MAUI did it 2026-11-26. Tested both ways in each catalog with code.)_ Found with P50-T2:
      `international-patient-summary-section` prints `statusLabel` under its heading from its own `status`, whatever the record
      list inside holds. `statusPlacement="list"` avoids it. Verify: HC-C17's tests, with the list inside a section.
- [x] **P50-T28 Other Web Components that never update.** _(2026-11-27: the fifteen named are live: `iban-view`, `statistic`, `split-view`, `review-date`, `theme-view`, `postal-code-view`, `record-provenance-view`, the three measurement views, the rating and status views (`five-star-`, `five-face-rating-`, `net-promoter-score-`, `red-amber-green-`, `red-orange-yellow-green-blue-view`), each tested to show a change and failing on the old code; `LiveElement.flush()` keeps their property setters synchronous. `bin/check-web-components-live` (in bin/test) lists the rest: 22 upgrade in place (they replace themselves with their native element, so nothing is left to follow a change) and 304 not yet sorted, a list that may only shrink; `badge`, `status-tag`, `status-light`, `meter`, `progress`, `alert`, `care-card`, `info-state`, `tag`, `error-message`, `screen-reader-span` and `warning-text` are live since, and 62 that take only a label follow it with `followLabel` (a chart names its graphic), tested together by `lib/follow-label.test.ts`; 14 native inputs follow label, required, disabled, class and their default value with `followInput`, never overwriting what was typed (`lib/follow-input.test.ts`); the date inputs follow min and max, six links follow href with `followLink`, and seven radios follow name, value and their default checked state with `followChoice` (`lib/follow-link-choice.test.ts`); 54 that are their own root follow label and class with `followSelf`, taking their named role when a label comes later (`lib/follow-self.test.ts`); 12 with no attribute of their own follow class with `followClass` (`lib/follow-class.test.ts`); `progress-bar`, `progress-circle`, `notification`, `toast`, `error-summary`, `phase-banner`, `checkbox-input`, `select`, `skip-link`, the three `go-to-*` links, `medical-banner`, `banner`, `draft`, `headline`, `menu-group`, `accordion-list`, `address-input`, `citation`, `file-tree`, `flair`, `kbd`, `red-orange-yellow-green-blue-radio-group`, the task-bar and tool-bar buttons, the three images, `label`, `option`, `emoji`, `fieldset`, `email-link`, `tel-link`, `section-link`, `content-block`, `masonry`, `resizable`, `avatar-group`, `step-list`, `avatar`, `footnote`, `image-file-input`, `tab-bar-button`, `action-bar-button`, `button-input`, `digital-object-identifier-link`, `checkbox-group`, `file-input`, `timeline-list`, `blockquote`, `character`, `icon`, `image-input`, `summary-box`, the two width containers, `hidden-input`, `super-banner`, `code-block`, `color-input`, `watermark`, `color-radio-input`, `contents-link`, `input`, `password-input`, `call-to-action` (link or button by href), `iban-input`, `submit-input`, `text-area-input` and `reset-input` are live; `card`, `section-heading`, `pictogram`, `download-button`, `icon-button`, `flex-stack`, `grid`, `feature-card`, `product-card`, `graphic-block`, `feature-photo`, `announcement-banner`, `float-button`, `clipboard-copy-button`, `slider-button`, `timer-button` (a new duration counts again, unless it has fired), `visible` (a new observer), `government-identifier`, `scroll-bar`, the five charts drawn from data (`line-`, `area-`, `scatter-`, `bar-`, `column-chart`, through `followChart`: a new series or categories attribute is drawn again), `sparkline`, `heatmap-chart-with-year-of-days`, `range-input`, `currency-input`, `date-time-now-input`, `text-input-with-search`, `input-with-mask`, `text-area-input-with-character-counter`, the four calendar view tables and `data-table` (`followTable`), `multi-select`, `multi-select-with-extras`, `select-with-extras`, `action-bar`, `theme-select`, `transfer-list`, `numeric-rating-scale-picker` (the scale built again, keeping a score the person chose), `one-time-password-input`, `angle-slider-range-input`, `password-input-or-text-input-div`, `date-range`, `tag-input-div`, `navigation-menu` (label, more-label and class; overflow decides its structure and is read once), `signature-pad` (its parts come and go; the canvas and a typed name stay), `body-map` (the regions built again, keeping what the person ticked), `tree-select`, `file-upload` (drop-zone too), `range-fieldset`, `video-player` (a new src loads; autoplay starts or stops watching), `dial`, `pin-input-div` (a new length keeps the digits typed), `quantity-input-div` (built again, keeping the amount typed and the unit chosen), `repeatable-fieldset` (a raised min adds items; count is the starting number, read once), `scroller`, `scroller-video` (a new offset tracks the steps again) and `split-button` are live since 2026-11-28 (a value attribute is the default, never overwriting what was typed or chosen), each tested to show a change and failing on the old code. Done 2026-11-28: every element observes its attributes except the 22 that upgrade in place; `navigation-menu`'s overflow and `repeatable-fieldset`'s count are read once, as documented in each.)_ `iban-view`, `statistic`, the measurement, rating and status views, `review-date`
      and others build once; 84 of the catalog's elements react to a change. List each, make it live or document it.
      Verify: a check that every element reacts to each attribute it documents, or is listed with a reason.

### From the Mistral audits: open

- [ ] **P50-T12 A quick start per framework.** `INSTALL.md` is generic. Verify: an outside reader renders a component in five minutes. _(2026-11-29: `INSTALL.md` now has a quick start for all ten catalogs (Solid, Web Components and Alpine.js added, each from its package's own documented usage), the requirements of each, and the published versions with their `next` tags as of today; the HTML section named the Alpine identifiers package and now names `html-headless-identifiers`. Open: the Verify, an outside reader timed on each.)_
- [x] **P50-T13 A component chooser.** Guided questions to a component, from the purpose facet (P46). Verify: every component is reachable. _(Done 2026-11-29: `/components/choose/` on the docs site asks what it should do (the six purposes) and what kind of thing it is (its category, now in the site's `components.ts` from `bin/generate-registries`), skipping the second question when a purpose has one kind, then lists the components that fit, narrowed by optional words; linked from `/components/`. `tests/component-chooser.spec.ts` walks every pair of answers and finds all 661 components, and checks axe and 320px. The components layout now offers a Markdown copy only on a real component's page.)_
- [ ] **P50-T14 A visual gallery.** Thumbnails from the example apps. Verify: generated, with a `--check`.
- [x] **P50-T15 More migration guides.** Bootstrap, GOV.UK and NHS UK exist; Material UI, Tailwind UI, Chakra UI, Ant Design, daisyUI do not. _(2026-11-29: Material UI done, `docs/migrating/material-ui.md`, 55 mappings, from `docs/migrating/material-ui.tsv` by `bin/generate-library-migrations` (`--check` in `bin/test`), which takes the next guide as a `.tsv`, a `.md` with markers and one line in its list; daisyUI done the same day, `docs/migrating/daisyui.md`, 57 mappings, Chakra UI, `docs/migrating/chakra-ui.md`, 64, Ant Design, `docs/migrating/ant-design.md`, 70, and Tailwind UI with Headless UI, `docs/migrating/tailwind-ui.md`, 46: 290 mappings, every Lily slug checked. Each library's side was written from memory and wants a check against its current documentation.)_
- [ ] **P50-T16 Help for adopters.** A searchable FAQ and troubleshooting page, a best-practices guide, and accessibility recipes.
- [ ] **P50-T17 Screen-reader testing for newcomers.** Fold what is useful in the Mistral guide (one component, one combination) into
      `docs/screen-reader-session.md`, after checking its VoiceOver commands, some of which look wrong. Verify: followed once for real.
- [x] **P50-T18 Third-party licences.** A list of what each published package depends on, and a check of the licences. _(Done 2026-11-28: `bin/generate-third-party-licences` reads the 196 published npm packages and 25 NuGet packages into `docs/third-party-licences.md`, from `docs/third-party-licences.tsv` (each licence checked against its registry): 14 dependencies, all MIT, Apache-2.0 or BSD-2-Clause, none bundled. `--check` in `bin/test` fails on an unrecorded dependency, a licence outside the permissive list, or an unused row. Found: `aria-query`, a runtime dependency of the Svelte and Vue headless packages and their identifier add-ons since 2026-03-15, is imported by no built file; removing it is a release change, left for the next one.)_
- [x] **P50-T19 Bundle size.** Measure each published package, record it, and fail on an unexplained rise; `sideEffects` is declared in 50
      of 205 packages. Verify: a bundle that imports one component holds only it. _(2026-11-28: the Verify is met for React, Vue and Solid. A React bundle of `Button` kept `IconButton`, `Listbox` and the IPS section tables, because a top-level `React.forwardRef(...)` or `Object.freeze(...)` is kept unless marked `/* @__PURE__ */`; marked (in `shared/ips-sections.ts` for every copy), it holds 286 bytes of Lily code, 0.13% of the library; Vue 0.47%, Solid 0.70%. `bin/check-tree-shaking` fails above 2% or on another component's class name, after each build in `bin/ci`'s headless job, and failed on the old React code. Angular is left to Angular's build optimizer and Web Components registers every element by design. `bin/check-package-sizes` records all 196 published npm packages' packed and unpacked sizes in `package-sizes.tsv` (`npm pack --dry-run`) and fails when one packs more than 10% and 2 KB above its record, or has no row; `--update` records a meant rise, explained in its commit. It runs in `bin/ci`'s consumer-smoke job after the builds, and failed on a 100 KB rise.)_
- [x] **P50-T20 Lighthouse on the docs site.** Performance and SEO, beside the axe checks. Verify: a recorded baseline that may not fall. _(Done 2026-11-28: `bin/check-lighthouse` serves the built site and runs Lighthouse 13.6.0 on `/en-us/`, `/fr-fr/`, `/components/`, `/components/button/` and `/tutorials/` against `lilydesignsystem.github.io/lighthouse-baseline.json`; accessibility, best practices and SEO may not fall, performance by at most 10 points (it varies run to run); weekly as `bin/ci --job lighthouse` in `example-browser-suites.yml`. The first run found four faults, fixed: on a phone the header's home link had no name (its visible text was `display: none`, and the logo is `alt=""`), the home tiles' headings skipped from h1 to h3, the locale home pages had no meta description, and the More icon's link said only "More". Now 100 for accessibility, best practices and SEO on all five pages; performance 83 to 85, held back by total blocking time (500 to 600 ms), which is open.)_
- [x] **P50-T21 Failed CI keeps its evidence.** Upload Playwright traces and reports on failure. Verify: a failed run's trace opens. _(Done 2026-11-28: in CI all 13 Playwright configurations write an HTML report beside the annotations and keep the trace of a failed test (on the first retry, or on failure for the two editor suites, which have no retries); every Playwright job in `ci.yml` and `example-browser-suites.yml` uploads `playwright-report/` and `test-results/` with `actions/upload-artifact@v7` when it fails, kept 14 days. Tried with a failing test under `CI=1`: the report and a 13-file `trace.zip` were written. Not yet seen on a real failed GitHub run.)_
- [x] **P50-T22 A supported-browser table.** From the engines the tests run. Verify: generated from the configurations. _(Done 2026-11-28: `bin/generate-browser-support` reads the 13 Playwright and 3 WebdriverIO configurations into `docs/supported-browsers.md`: Chromium in all 16, Firefox and WebKit in 11, every spec in the three Svelte helper suites and named specs in the eight example apps, desktop only; `--check` in `bin/test`.)_
- [x] **P50-T23 Large data and rapid change.** Stress tests of the data grid, Gantt chart and kanban board beyond the benchmarks. _(Done 2026-11-28: a `stress.test.ts` in each Svelte helper changes its data many times in a row without waiting and checks what is shown at the end: 10,000 grid rows replaced 30 times with the sort and filter changing (the page and its status exact), one row renamed 200 times (its last name); 300 Gantt tasks with one moved 20 times (every row, in order, the bar on its last dates); 1,000 kanban cards moved 50 times (every column's count). All pass. Found: in jsdom a change to a 1,000-task Gantt chart redraws every row, about 3 seconds each, so its test uses 300 tasks; the browser cost is for `bin/benchmark --suite render` to measure.)_
- [x] **P50-T24 Render errors.** What each framework's components do when a child throws, documented and tested. _(Done 2026-11-28: Lily catches nothing; [spec/headless](spec/headless/index.md#render-errors) says where an error goes in each framework, and a `render-errors` test in the React, Vue, Svelte and Solid headless libraries throws from a `Button` child and checks the consumer's boundary gets that error unchanged (React, Vue, Solid) or the caller does (Svelte, and React with no boundary). Angular and Blazor are documented, not tested.)_
- [ ] **P50-T25 More shared behaviour.** Tabs, disclosure, dialog focus and roving tabindex, after the listbox, menu and combobox modules
      (with P12-T10 and P12-T11, which decide the core package and shrink `DataGrid.svelte`, now 2,395 lines). _(2026-11-30: tabs first. No catalog's tab bar swapped its arrows in right-to-left, and only Nunjucks knew a vertical tab bar or passed over a disabled tab. `attachTabs` in `shared/widget-keys.ts` does all three, keys only (the framework keeps tabindex on the selected tab), tested in the shared suite; Svelte's `TabBar` uses it, with tests. 2026-12-01: React, Solid, Vue, Angular and Web Components too, each with tests for a disabled tab, right-to-left and a vertical bar; Angular gains an `orientation` input for `aria-orientation`, and its and Web Components' older tests now press keys on the focused tab, as a browser does, not on the tab list. Then Blazor (TabBar now uses `attachTabs` in the generated `ActionBar.razor.js`; its own `TabBar.razor.js` is gone), HTML (the shared module inlined in `tab-bar.html` by `bin/sync-shared-modules`, tested in Chrome) and Alpine (`lilyTabs` follows the same rules), each with the three tests; Nunjucks already did all three through `roving.js`. All ten tab bars agree. Open: disclosure, dialog focus and roving tabindex.)_

### For the maintainer

- [ ] **P50-T26 Decide which of these to take up.** People or money: an external WCAG and security audit, grants and sponsors, a second
      publisher and co-maintainers (P16-T10), an enterprise support offer. Outreach: an organization profile README, a press kit, a
      newsletter, an adopter showcase (no adopter is recorded), a content calendar, talks, videos, workshops, coding challenges, a
      certificate, a contributors page. Engineering: one pnpm workspace, commit linting, automated releases, Windows and macOS runners,
      self-hosted runners (P24-T9), deployment previews, SonarQube, a Figma exchange, a shared types package.
- [ ] **P50-T27 Decide whether to stop adding components until Lily Core has members.** The Mistral assessment's main advice. Core has 0.

Already done or tracked, so not repeated: CI green, pre-push hooks, frozen lockfiles, type checking and lint in CI, caches, Dependabot,
the weekly security audit, coverage floor, mutation, property and benchmark tests, visual regression, axe in every app, keyboard gaps,
Popover API, form reset, coarse-pointer targets, forced colours, reduced motion, theme references, the shadcn registry, the framework
comparison, component contracts on the site, training (P35-T5), the playground (P22-T22), stale counts (P48-T17), adopter lint rules.
Declined: the assessments' metrics (stars, downloads, coverage, open issues), which cite no source; IE11; a 20-second `bin/test`.

## Phase 51 — Project tutorials (2026-11-25)

Requested by the maintainer: tutorials that teach how to build three of our projects, each leading on to the real one. Contract:
[spec/tutorials](spec/tutorials/index.md).

- [x] **P51-T1 `/tutorials/international-patient-summary/`.** Read a FHIR document, and show it without losing or guessing anything.
- [x] **P51-T2 `/tutorials/electronic-patient-record/`.** Append-only versions, duplicates, allergies, an audit of reads.
- [x] **P51-T3 `/tutorials/patient-administration-system/`.** Reminders that end with a person, reply links, calendar, waiting list.
      _(T1 to T3, 2026-11-25: written from apps built against the published packages. `bin/check-tutorials` rebuilds each from a
      fresh scaffold, runs its 7, 9 and 14 tests, makes eleven mistakes that a test must catch, and drives it with axe at 320px;
      four times over, no failure. English only, listed on `/tutorials/` in 64 languages by the projects' own names. Writing them
      found T6 to T8, and a fault in the PAS itself, reported to the maintainer.)_
- [ ] **P51-T4 Publish the docs site** with the three pages (`make publish-github-pages`; the maintainer says when).
- [ ] **P51-T5 A developer new to Lily follows one, start to end.** Verify: what stopped them, and the fix. _(Needs a person.)_
- [x] **P51-T6 `labelsFor("calendar", en)` does not compile in strict TypeScript.** _(Fixed 2026-11-26: `LabelPack.direction` is `string`; `shared/label-pack-json-import.test.ts` type-checks the call under `--strict`; copies synced.)_ The documented call: a JSON pack's `direction` is
      `string`, and `LabelPack` asks for `"ltr" | "rtl"`. Published 0.6.0; not checked in 0.7.0. The tutorial casts.
      Verify: the documented call type-checks from a JSON import in each TypeScript catalog.
- [x] **P51-T7 A calendar given events and no `day` snippet draws none in its week, four-week and month grids, and says nothing.** _(Done 2026-11-27: Angular, HTML, Web Components, Nunjucks, Blazor and Alpine already drew each event as a `calendar-view-event` button by default; Svelte, React, Solid and Vue now do the same, with tests that fail on the old code.)_ The
      agenda lists them. The count still reads "2 of 2 match", and axe passes. A development warning, or the titles by default.
      Verify: a test in each catalog. _(Measured in 0.7.2, 2026-11-25; the day view was not, having no event that day.)_
- [ ] **P51-T8 The project tutorials' finished apps in the example apps?** Or a repository to clone. Decide with T5.
- [x] **P51-T9 The docs site's browser tests run nowhere.** _(2026-11-26: the row is decided at thirteen icons (MAUI added): one row from 1024px, wrapping centred below with no sideways scroll, at 4.25rem each; `framework-icons.spec.ts` and `locale-pages.spec.ts` updated and passing. 2026-11-29: weekly as `bin/ci --job site-browser-suite`, a job in `example-browser-suites.yml`; its first full run found 127 failures, all `home-tiles.spec.ts` still expecting the tiles' `h3` headings that P50-T20 made `h2`, fixed; now 4,164 pass in 5.3 minutes.)_ Found 2026-11-25: 15 of 4,137 fail, all `framework-icons.spec.ts`, which
      expects ten icons on one row; Swift and Kotlin made twelve. (`locale-pages.spec.ts` expected nine, and is fixed.)
      Verify: the row at twelve icons is decided and tested, and the suite runs weekly.

## Phase 52 — Test implementations: Playwright and Selenium (2026-11-25)

Requested by the maintainer: two subprojects of annotated end-to-end tests of every Svelte headless component, for developers learning
test automation to copy into their own code: `lily-design-system-svelte-headless-testing-with-playwright-typescript` and
`lily-design-system-svelte-headless-testing-with-selenium-javascript`.

Decided by the maintainer, 2026-11-25: the tests run against the SvelteKit example app, made live; the 473 core components first, then
the 188 national identifiers; one self-contained file per component, with no shared helpers; Mocha for Selenium.

Defaults, told to the maintainer: a pilot of about ten components is reviewed before the rest; not published to npm; weekly in CI;
Playwright in Chromium, Firefox and WebKit, Selenium in Chrome and Firefox.

- [ ] **P52-T1 The spec topic**, `spec/testing-implementations/index.md`: the file shape, what an annotation must explain, locators by
      role and name, what each kind of component is tested for, and what is not (the theme, or Lily's internals).
- [ ] **P52-T2 Make the SvelteKit example app live.** `/components/{slug}` renders `{@html}` from `component-demos.ts`, so nothing on it
      behaves. One `src/lib/live/{slug}.svelte` per component, shown in place of the static demo with its own source; the static map
      stays for the other example apps. A list of components still static, which may only shrink. The existing
      `e2e/components/*.spec.ts` and the visual references move with each batch.
      Verify: each live page passes its existing spec and axe, and renders the same root element as the static demo.
- [ ] **P52-T3 The pilot, both projects.** About ten, one of each kind: `button`, `text-input`, `dialog`, `tab-bar`, `accordion-nav`,
      `dropdown-menu`, `combobox`, `data-table`, `allergy-record-list`, `progress`. Verify: the maintainer's review.
- [ ] **P52-T4 The rest of the 473**, in batches by category, live page first.
- [ ] **P52-T5 The 188 national identifiers.**
- [ ] **P52-T6 The checks.** Every component has a file in each project, no file imports a local helper, each test is proved to fail
      against a planted fault, and both suites run weekly.
- [ ] **P52-T7 Selenium needs Node 26.12.1 or 24.22.1** (`selenium-webdriver` 4.54); the maintainer's machine has 26.8.1. Upgrade, or
      pin an older release whose engines allow it.

## Phase 53 — Lessons from the worldwide healthcare audit and the FAQ (2026-11-26)

Two audits, deleted from the tree and kept in history: `git show 7292d3ada:docs/audits/<path>`, and their revisions of 21:05 at `fb5b99cd8` (T11 to T13 come from those). `gpt-world-research/index.md` is a
healthcare software audit against ten systems worldwide (KenyaEMR, Bahmni, NHS e-Referral and TrakCare, Dr@Hakeem, e-SUS APS, DHIS2,
the Community Health Toolkit, ABHA, MyKanta and My Health Record, the NHI) and four certification programmes, at `a9761da28`.
`gpt-faq/index.md` is a newcomer FAQ with its research, at `7ff0e2b41`. Each finding below was checked against the source on
2026-11-26.

Assessment: the one reproduced defect (T1) is real and worse than reported. The search's Mary Jones has the summary's Alexandra's
NHS number and Chidi Okafor has Alexander's, so the example teaches a link that lands on a different person with the same number.
Fix it first. The four FAQ findings (T6 to T9) are true and small. The workflow examples (T2 to T5) are sound and in Lily's lane:
composed example pages from existing components, with clinical meaning, permissions and storage left to the service. No new
component is proposed, and none is needed until two workflows need semantics the catalog lacks. The certification table (T10) is
advice for adopters; Lily can supply evidence records, not certification.

### Safety

- [x] **P53-T1 A patient search opens the patient chosen, or no one.** _(Done 2026-11-26: `src/lib/demo-patients.ts`, `e2e/clinic-pages.spec.ts`; each link also names the NHS number, so the two same-name rows' links differ.)_ One set of synthetic patients for `/find-patient` and
      `/patient-summary`; the search links with an opaque demo key (no health identifier in the address or browser history); the summary
      resolves the key before any banner or section, and an unknown key shows a link back to the search and no patient content. The
      switcher's late-result protection stays. Verify: a browser test follows every result row, the two same-name rows included, and
      compares the destination's name, date of birth, number and one clinical entry with the row; then reload and Back.
- [ ] **P53-T1a An evidence record for T1.** The worked wrong-patient hazard linked to the journey, the control, the commit, the test and
      its date, browser and locale; a manual duplicate-name result by a registrar and a screen-reader user recorded separately, or
      recorded as not yet observed.

### Workflow examples (SvelteKit example app, synthetic data, no new package)

- [x] **P53-T2 Responsibility through referral, admission and discharge.** _(2026-12-01: `/referral-pathway` in the SvelteKit app, one invented patient: a status block naming stage, location, responsible team, the handoff (sending and receiving service), next action, owner, due date and when the status changed, which Refresh re-reads from the simulated record; a referral returned for more information, accepted, waiting for a bed, admitted, a transfer request that leaves the patient in Ward 4, bed 2 until confirmed, declined or confirmed, and discharge with a result outstanding and an owner for it. After discharge an amended lipid result keeps its follow-up owner, due date and outcome when all results are marked reviewed; the medicines reconciliation labels the GP record, the ward chart and the discharge list, and shows an omitted dose with the prescription still active apart from a stopped one. `e2e/referral-pathway.spec.ts`, three browsers; moving the patient on a declined transfer fails it. Not done: the screen-reader check, and the existing flow board, ward board and results inbox are not wired into this pathway.)_ One pathway over the flow board, ward board and handover:
      a referral returned for more information, accepted, waiting for a bed, transferred, discharged with a result outstanding. Each
      handoff shows the sending and receiving service, who owns the next action, when it is due and when the status changed; the
      current bed stays until the move is confirmed. The results inbox keeps "reviewed by" and adds a follow-up owner, due time and
      outcome (an amended result after discharge is the case; a bulk review leaves the callback visible). A medicines reconciliation
      variant: prior list, ward chart, discharge list, each source labelled, an omitted dose with the prescription still active.
      Verify: keyboard and screen-reader users name the location, team and next action after a refresh and after a declined transfer.
- [x] **P53-T3 A community visit through interrupted synchronization.** _(2026-12-01: `/community-visits` in the SvelteKit app, invented: two visits, each with `record-provenance-view` (sync state in words, seen at, recorded at, author) and "Confirmed by the server at" only once a receipt naming that visit's id arrives; a simulated connection and a server that confirms, loses the acknowledgment or confirms later; retries resend the same id, so the server keeps one copy; a clinic correction beside the visit's value in a read-only table of who wrote what. `e2e/community-visits.spec.ts` (three browsers): a lost acknowledgment, offline and retry stay unconfirmed until the visit's own receipt; a receipt for visit 1 leaves visit 2 unsent; axe and 320px. With receipts matched to the latest unconfirmed visit instead of by id, two tests fail. Open: a screen-reader listen.)_ A visit list using `record-provenance-view`: time observed,
      recorded and last confirmed by the server; a conflict with a clinic correction shown as a read-only comparison of who wrote what.
      Verify: a lost acknowledgment, reconnect and retry leave the visit unconfirmed until its own receipt; a late receipt for the
      previous patient never completes the next one's visit; narrow screen, keyboard and screen reader.
- [x] **P53-T4 A population indicator with a denominator to inspect.** _(2026-12-01: `/immunization-coverage` in the SvelteKit app, invented figures: definition, source, period, geography, completeness and last update beside a `bar-chart` whose table holds the inputs; a CSV export; a drill-down per district with a follow-up list shown only to a role allowed that district. `src/lib/coverage.ts` suppresses before anything is shown (fewer than 5 vaccinated or not vaccinated), so a suppressed district has no numbers in the table, the total (which counts only districts with a figure and names those it leaves out), the export or the drill-down. `e2e/immunization-coverage.spec.ts` (three browsers) and `src/lib/coverage.test.ts`: 80 of 100 is 80%, an estimated 125 is 64% with its source, the four non-figures are said differently, and with suppression switched off both fail. Not yet in the other apps.)_ A district immunization coverage example (definition, source,
      period, geography, completeness, last update, the inputs in a table beside the chart) and a permission-limited follow-up list.
      Verify: 80 of 100 shows 80%; an estimated 125 shows 64% and names its source; zero reported, a missing report, a zero denominator
      and a suppressed cell are distinct, and a suppressed cell stays suppressed in the table, totals, export and drill-down.
- [ ] **P53-T5a Why Firefox crashes on `/registration`.** Found 2026-12-01 by P53-T5: with the "Acting for someone else" block as a `<section aria-labelledby>`, Firefox's content process crashed ("Page crashed") whenever axe scanned it after the search form had been used, every time (6 of 6); eight rules each crashed it alone (`aria-allowed-attr`, `aria-conditional-attr`, `aria-prohibited-attr`, `hidden-content`, `label-content-name-mismatch`, `landmark-unique`, `nested-interactive`, `target-size`). Chromium and WebKit were fine, and the same pattern on `/community-visits` and `/report-a-streetlight` does not crash. The block is now a `<div>` with its heading. Find the cause (a minimal page, then Firefox's bug tracker if it is theirs) before trusting a labelled section in Firefox elsewhere. _(2026-12-01, first look: a minimal hand-written page with the same form, select and labelled section does not crash, with or without the NHS theme; a script-free static copy of the page's own DOM does not crash; the live page with the section swapped back in crashed after a search, and once with JavaScript off, but not on every run without a search, and removing the header or footer changed nothing reliably. Timing-dependent, so probably Firefox's own (a content-process crash during accessibility computations). Next: capture the crash report (Firefox's crash reporter, Playwright's Firefox logs) and look for a matching Firefox bug.)_ _(2026-12-03, second look: reproduced 3 of 3 with the section restored, in Playwright's Firefox (build 1572, "Mozilla Firefox 159.0"). The content process dies on signal 11; the macOS crash report of 2026-12-01 is `EXC_BAD_ACCESS`, `KERN_INVALID_ADDRESS at 0x0` (a null read) on the main thread in `XUL`, called from JIT code (axe), and Playwright's `XUL` is stripped, so its frames have no names. Running `getComputedStyle` (with `::before` and `::after`), `checkVisibility`, `getClientRects` and `elementsFromPoint` over every element after a search, and an accessibility snapshot, does not crash. With `landmark-unique` alone and the common DOM calls logged, the last calls before the crash are axe's `getAttribute` sweep over the `[role]` elements, ending at the section's `role="status"` paragraph; the crashing call is one not logged. Stock Firefox could not be tried: `/Applications/Firefox.app` here has no `firefox` binary, and Playwright installs no stock channel. Next, needs a working Firefox: a config with `use: { browserName: "firefox", channel: "moz-firefox" }` runs the same test in stock Firefox over WebDriver BiDi; no crash there means Playwright's patched build (report to Playwright), a crash means Firefox's (Bugzilla, with the crash report's signature).)_
- [x] **P53-T5 Registration beyond a known national identity, and delegated access.** _(2026-12-01: `/registration` in the SvelteKit app, an invented local register: one-name patients, birth dates known to the year or the month, provisional identities, each identifier with its issuer and how it was checked, "National number: None held", and possible duplicates kept side by side for review; nothing invented to fill a gap. Acting for a dependent changes the heading and every confirmation; a sharing permission names who acts, whose records, the recipient, scope, purpose and dates, with past access apart from future permission. `docs/patterns/healthcare/index.md` now says that where even the existence of an entry must not be revealed, the count is a disclosure too. `e2e/registration.spec.ts`, three browsers. See P53-T5a.)_ After T1: a patient known locally, one with one
      name, a partial birth date and a provisional identity; each identifier with its issuer and verification state; possible
      duplicates kept for human review. A representative sharing selected records for a purpose and period, with who acts, whose
      records, the recipient, the scope and the dates; past access separate from future permission. Qualify the healthcare guide's
      count of withheld entries for a service that must not reveal one exists. Verify: a registrar finds a one-name patient by year of
      birth with no invented surname, day or number; switching to a dependent's record changes the heading and confirmation.

### Assurance

- [ ] **P53-T10 Certification-ready evidence.** For each hazard, the display control Lily tests apart from the service behaviour and the
      residual risk a local owner holds (DCB0129 and DCB0160); evidence tagged by care setting, role, language and activity (SBIS);
      a versioned task script for an adopter's usability study (ONC 170.315(g)(3)). Decline a certificate-verification component
      until an adopter has passing and failing examples.

### Onboarding (the FAQ)

- [x] **P53-T6 The Help page says the headless libraries are not on a registry.** _(English fixed 2026-11-26; the 63 translations of that answer still say it, and need redrafting.)_ They are: `@lilydesignsystem/react-headless` 0.13.1
      is on npm. Rewrite the answer with the registry command, not a hard-coded version.
- [x] **P53-T7 `LICENSE.md` says CC BY-SA 4.0 restricts use to non-commercial purposes.** It does not; the paragraph above it says so.
      Reconcile the scope note.
- [x] **P53-T8 `INSTALL.md` says Node.js 18+; every package's `engines` says 26.** Make them agree.
- [ ] **P53-T9 An FAQ page.** The audit's eighteen questions, its research kept here, as `docs/faq/index.md` and a docs-site page linked
      from Getting Started and Help, the old Help fragment kept for its links. Verify: links resolve; three first-time users (a developer
      with the offline example, one styling a component in an existing app, a designer finding a token) are watched without coaching. _(2026-11-30: `docs/faq/index.md`, the fourteen questions with the research kept below them, every fact checked again and its links resolving (`bin/check-links`); two of the research's findings marked resolved. The site's `/faq/` renders it at build time (copied by `bin/sync`; `renderDoc` now resolves a document's links against its own directory), and Getting started links to it; `tests/faq.spec.ts` checks the questions, the links and the way there. Then Help links to it too, after its own FAQ section, in English and all 63 translations (each saying the page is in English; unreviewed drafts), checked in `tests/faq.spec.ts` with the German page. Open: the three watched first-time users, which need people.)_

- [x] **P53-T11 Accurate views with different scopes.** _(2026-12-01, SvelteKit app: the flow board, results inbox, ward board and community visits name their place or service and period beside the list ("Ward 7, Riverside Hospital (invented), now. Other wards are not shown."), and Find a patient says what it searched, including when nothing matches. Five "P53-T11" tests in `e2e/clinic-pages.spec.ts`, three browsers; the flow-board and ward-board screenshots re-baselined. The other apps' copies of these pages are not changed yet.)_ From the audit's revision of 21:05 (WelshPAS and the NHS Wales App): a
      patient's empty appointments screen and a clerk's active wait can both be true when their scopes differ. Each list in the
      examples names its scope (health board, service, period) beside it. Verify: an empty list says what it covered.
- [x] **P53-T12 A booking that changes.** _(2026-12-01: `/booking-change` in the SvelteKit app, one invented appointment with a patient view and a clerk view: a request to move with a Welsh interpreter; the first alternative taken before acceptance, so the rebooking fails and says the appointment has not changed; the second accepted, with the original kept as "Moved from"; every time with the clinic's zone in words; the interpreter's status in its own field, pending until the clerk records it; the clerk's history of every step. A patient view that cannot load says nothing has changed and offers Try again and a phone number, never "cancelled". `e2e/booking-change.spec.ts`, three browsers; it fails when a taken time is accepted.)_ The appointment example with a patient view and a clerk view of one event: a request
      to move with an interpreter, the first alternative taken before acceptance, the original kept visible, then the new time,
      the clinic's time zone and the interpreter's status shown apart. Verify: a failed rebooking, a pending interpreter, and a
      patient view that cannot load, which offers recovery and never says the visit was cancelled.
- [x] **P53-T13 INSTALL.md counts and the Help page's Node.** _(Fixed 2026-11-26: INSTALL said 608 components and the Help
      troubleshooting answer Node 22; now 661 in the catalog, 473 per headless package with the 188 identifiers as an add-on, and
      Node 26.)_ Still open: one generated source for such counts (P48-T17).

## Phase 54 — Lessons from the government and civil-society audit (2026-11-26)

The audit is deleted from the tree and kept in history: `git show 5986edd6c:docs/audits/gpt-gov-research/index.md`. It reviews
civic and nonprofit services worldwide (GOV.UK Notify, FixMyStreet and CPGRAMS, Novissi, Survey Solutions and KoboCollect, the US
Census response rates, Brasil Participativo and Decidim, Uchaguzi and OCHA's 3W, electoral services in New Zealand, Los Angeles and
Australia, volunteer services in Singapore and the UN, CiviCRM, EA Funds and GiveWell), at `49840e43b`.

Assessment: its three findings in Lily are true, checked against the source on 2026-11-26. The government banner's documented usage
gives a button that does nothing, in every catalog, not only React: no catalog's banner opens itself (T1). The currency input's
overview promised formatting, symbols, separators and 40 currencies that no catalog has, and a decimal comma reads as no value (T2).
Seven example apps said a confirmation had been sent when nothing was (T3). The five patterns (T4 to T8) repeat Phase 53's lesson for
public services, saved is not received and a count needs its denominator, and are composed examples, not components; take them after
Phase 53's healthcare pilots, which build the same receipt and denominator machinery.

- [x] **P54-T1 The government banner opens itself.** _(Done 2026-11-27: Svelte, React, Solid, Vue and Nunjucks now toggle it, as Angular, Blazor, HTML, Web Components and Alpine did; a test in each that fails on the old code. Still open: a non-US example and one run by a nonprofit.)_ _(Docs fixed 2026-11-26: the usage shows `expanded` and `ontoggle`, and says
      the button does nothing without them.)_ Make `expanded` bindable (Svelte) or uncontrolled with a controlled option (React,
      Solid, Vue, Angular), and toggled by the component in HTML, Web Components, Alpine, Nunjucks and Blazor, as `details` is; add one
      non-US example and one service run by a nonprofit for a council. Verify: in each catalog, the documented usage, copied as
      written, opens and closes by keyboard.
- [x] **P54-T2 Currency entry with a decimal comma.** _(Done 2026-12-01: an optional `locale` on `currency-input` in all seven parsing catalogs. `readCurrencyText` in `shared/amount-text.ts`, synced to the six TypeScript packages and the four example apps' copies, and `AmountText` in Blazor (currency decimals from .NET culture data, 2 for a code it does not know, as `Intl` gives). Unreadable text gives no value, stays as typed and sets `data-amount-invalid` ("not-a-number", "decimals"); before, Svelte, React, Solid, Vue and Blazor rewrote the field to empty, and Web Components' `value` returned `NaN`. Angular keeps `value` as the text and adds a bindable `amount`. Tested in each catalog: blank, zero, `12,50` in fr-FR, a grouping space, JPY with and without decimals, a value set from outside, and, in React, Solid and Blazor, a parent that does not pass the value back. Two Svelte tests that expected an unreadable field to be emptied now expect the text kept.)_ _(2026-11-27: `shared/amount-text.ts`, a tested `readAmount(text, locale, currencyCode)` the currency-input docs point to: decimal commas and grouping by locale, empty apart from invalid, too many decimals for the currency refused. Open: a `locale` prop on `currency-input` in every catalog that uses it.)_ _(Docs fixed 2026-11-26: the overview and catalog description say what the input
      does.)_ The input reads `12,50` as no value, the same as an empty field, so a French-language EUR form loses the amount without a
      word. Either a `locale` prop that parses with that locale's separators, or a recipe that keeps the typed text and shows an error
      beside it. Verify: blank, zero, `12,50` in `fr-FR` (12.5), a grouping separator, and a zero-decimal currency (JPY), each tested.
- [x] **P54-T3 Example confirmations that claim a delivery.** Fixed 2026-11-26 in the seven web example apps: the page says the example
      sends nothing, and that a real service says a confirmation is on its way only once its email service has accepted it. The Swift
      and Kotlin alert examples still say "We have sent a confirmation"; they are an alert's sample text, not a flow.
- [x] **P54-T4 A resident report, its receipt and a right of reply.** _(2026-12-01: `/report-a-streetlight` in the SvelteKit app, an invented council: a street address in `address-input` or a written landmark (no map needed), `error-summary`, a check page that previews what the public sees (location and problem only) beside what the council receives, and a receipt naming the reference, office, next contact and an assisted route only once the simulated service accepts. A failed confirmation email says so and leaves the case open. The case's `timeline-list` shows a transfer, a repair and the resident's "still not working", which reopens it; the public view of the case never shows the name or email. `e2e/report-a-streetlight.spec.ts`, three browsers; it fails when the contact details reach the public view.)_ The streetlight pilot from `address-input`, the error summary,
      check your answers and `timeline-list`: a landmark or written location as well as a map; a preview of what the public sees and
      what the council receives; a receipt naming the office, a reference, the next contact and an assisted route, only after the
      service confirms it; a transfer, and a resident saying the repair did not work. Verify: a failed email leaves the case open; the
      public view never shows private contact details.
- [x] **P54-T5 A fieldworker's queue and a district population report.** _(2026-12-01: `/fieldwork` in the SvelteKit app, invented: a queue of interviews on the device, each state in words with a time (draft; finalized on this device, not yet received; received; returned for correction, with the reason), and a district report with its unit, indicator, geography, period, source and last synchronization, as tables with no map. It counts only what the office has received, through `src/lib/coverage.ts` shared with P53-T4, which now carries a denominator's revision date. `e2e/fieldwork.spec.ts`, three browsers: 80 of 100 is 80% with ten interviews finalized offline; the revised 125 gives 64% and "Revised 20 November 2026"; South's missing report reads "Unavailable", apart from East's 0%. The page has no sync step, so "unchanged" holds because the report reads only received figures.)_ Draft, finalized on device, received and returned for
      correction, each in words with a time; a district view with the unit, geography, period, source, denominator and last
      synchronization, a table that works without map tiles. Verify: 80 of 100 is 80%; ten offline interviews leave it unchanged; a
      new denominator of 125 gives 64% and its revision date; unavailable stays apart from zero. Share the machinery with P53-T4.
- [x] **P54-T6 Public participation and election information.** _(2026-12-01: `/election-information` in the SvelteKit app, an invented authority: a locality search with "Use my location" that, when the location is denied, unavailable or the prompt is ignored for six seconds, says so and leaves the typed search working; polling places as a text list with hours, languages and access, no map; a practice ballot labelled practice on every step and in its confirmation ("Nothing was recorded or sent, and you have not voted"); results with the publication state, "Provisional: 12 of 30 counting areas reported. Not a result; no winner yet." until declared, and "elected" only after; two proposals from submission to decision, one delivered and one declined with its reason. `e2e/election-information.spec.ts`, three browsers (the location-granted case skips WebKit); a winner label on the partial count fails it. Found on the way: Firefox never answers an ignored location prompt, hence the page's own six-second limit.)_ A proposal followed from submission to decision and delivery, with the
      reason for a decline; an election information page (locality search, a text list of sites, hours, language and accessibility),
      a practice ballot labelled as practice to the end, and results with the authority's publication state. Verify: no winner label
      on a partial count; geolocation denied still works.
- [x] **P54-T7 Volunteer assignments and NGO casework.** _(2026-12-01: `/volunteering` in the SvelteKit app, an invented organisation with two applicants on one page, each with a list that can be out of date. Applied, confirmed and on the waiting list are three states in words; open-ended work has no shift. Both see the last place; the simulated server confirms the first, and tells the second the place went just before them, their waiting-list number, and the next shift with places left. A verification queue shows the checker the contact's details and a public preview without them, before and after publishing. `e2e/volunteering.spec.ts`, three browsers; it fails when the server confirms both.)_ Applied, confirmed and waiting as distinct states; open-ended work with no
      shift; a verification and publication queue with a safe public preview. Verify: two applicants for the last place see a
      confirmation and the real alternative.
- [x] **P54-T8 A funding ledger and a grant evidence page.** _(2026-12-01: `/funding` in the SvelteKit app, an invented charity. `src/lib/ledger.ts` holds money in its own currency's minor units, never converts, refuses a payment in another currency, and reports an overpayment as overpaid rather than as nothing outstanding; tested in `src/lib/ledger.test.ts`. Pledges show the original currency, schedule, received and outstanding (EUR 100 with one EUR 25 payment: €25.00 received, €75.00 outstanding); grants recommended, awarded and paid out are separate columns, never totalled, an empty stage in words; a modelled estimate carries its model version, units and 80% interval in the chart's name, its table and the CSV. `e2e/funding.spec.ts`, three browsers. Done before P54-T2's `locale` prop: the ledger displays amounts and takes no typed input.)_ After T2: a pledge with original currency, schedule, received and
      outstanding; grants recommended, awarded and disbursed kept apart; a modelled estimate with its version, units and
      uncertainties in the chart, table and download. Verify: a EUR 100 pledge with one EUR 25 payment shows 25 received, 75 outstanding.

## Phase 55 — Lessons from the second healthcare production audit (2026-11-26)

The audit was committed by accident in `7564681b9` and is deleted from the tree: `git show 7564681b9:docs/audits/gpt-6-2-astra/index.md`
(a production audit for healthcare, at `a9761da28`, with probes run on synthetic records). It found the wrong-patient search
independently of Phase 53 (fixed in P53-T1) and five more.

Assessment, checked against the source on 2026-11-26: all six are true. T2 and T3 are in the IPS tutorial's reader, the code adopters
copy, and are the most serious left: a scoped "no known food allergies" becomes "none known" for the whole section, the first coding
wins (FHIR gives coding order no meaning), and an allergy belonging to another person in the bundle is shown as the banner patient's.
T4 is HC-C17 promised as tested while server HTML still shows the contradiction (documented, but the register overstates it). T5 and
T6 are props the types accept that lose meaning in text. The order the audit gives is right: identity at both boundaries first.

- [x] **P55-T1 Old `?nhs=` addresses.** Done 2026-11-26: the summary treats them as unknown (no patient, a way back to the search),
      never as the demo default; `e2e/clinic-pages.spec.ts` checks it.
- [x] **P55-T2 The IPS tutorial reads codes by system and code, not position.** _(Done 2026-11-26: `has` / `codeIn` match a system and a code in any coding; only the six whole-section codes (`no-known-allergies`, `no-allergy-info` and the medicine and problem pairs) set the section's status, and a narrower one is kept as an entry; three tests, each proved by `bin/check-tutorials` to fail on the old code.)_ Match the expected system and code across every coding;
      keep a scoped negative ("no known food allergies") as an entry with its scope, and give the section-wide "none known" only for
      an explicit whole-section assertion; keep an unknown coding as unresolved. Verify: run the tutorial's own code with a medication
      allergy beside "no known food allergies", with the codings reversed, and with a local code spelled `nilknown`.
- [x] **P55-T3 The IPS tutorial checks whose entry it is.** _(Done 2026-11-26: an entry whose patient or subject does not resolve to the composition's patient goes to `otherSubject`, is never shown, and is counted on the page; the section is then unavailable unless it has entries of its own. Tests for a two-patient bundle and for `Patient/ex-1`. The outcome wording still wants a clinical reviewer.)_ Resolve each entry's `patient` or `subject` against the composition's
      subject; a missing, unresolved or other person's subject gets an outcome agreed with a clinical reviewer, never a place under the
      banner. Verify: a two-patient bundle, and one patient referenced two ways.
- [ ] **P55-T4 HC-C17 in server HTML.** An adapter derives the status from the entries before rendering (React, Solid, Vue, Angular,
      Svelte), and `international-patient-summary-section` takes the same decision (with P50-T29). Until then the register says which
      rendering modes are tested. Verify: response HTML, hydrated DOM, no script, and print, for active, refuted and entered-in-error.
- [ ] **P55-T5 A flag and a superseded value always have words.** _(2026-11-26: the development warnings already exist in all six TypeScript catalogs (`warnMissingProp`), silent in production. Pairing `previousValue` with `previousLabel` by a second union type was tried and reverted: TypeScript then refuses a `status` read from data (a non-literal union), which `type-tests/observation-view.ts` accepts today. The way to pair them by type is one prop, `previous: { value, label }`, beside the old two, in every catalog.)_ `observation-view` with an abnormal `interpretation` and no
      `flagLabel`, or a `previousValue` with no `previousLabel`, warns in development (as `bin/check-dev-warnings` does for labels) and
      the types pair them. Verify: the text copied from the page, and print, carry the flag and the earlier value's label.
- [x] **P55-T6 An empty `nameSegments` hides the medicine name.** Fixed 2026-11-26 in Svelte, React, Solid and Vue (Angular, Nunjucks,
      Web Components, Blazor, Swift and Kotlin already checked the length), with a test in each. The audit's revision of 21:37 (in
      history at the commit that deleted it) confirms the fix and asks to extend the regression to blank and valid tall-man segments.
- [x] **P55-T6a The duration recipe throws on fractional seconds.** _(Done 2026-11-27: the guide's recipe splits fractional seconds into milliseconds and returns the sign apart; `shared/duration-recipe.test.ts` runs it as written with `PT1.5S`, `PT1,5S` and `-PT90M`.)_ `Intl.DurationFormat` takes integer fields: give the recipe
      `milliseconds` (and smaller) and an explicit sign. Verify: `PT1.5S`, a decimal comma, `-PT90M`, run as written.
- [ ] **P55-T7 One evidence account.** The ACR says Chromium only while Core counts cross-engine runs: generate both from the same
      evidence, configured apart from executed. Add T2 to T5 to the worked hazard log with an owner and the affected release.

## Phase 56 — .NET MAUI (2026-11-26)

Requested by the maintainer: a .NET MAUI implementation "on par with Blazor, React, Vue". Topic and decisions:
[spec/dotnet-maui](spec/dotnet-maui/index.md). On par means two layers: native controls for the mobile subset (the rows Swift and
Kotlin build) and the full catalog through Blazor Hybrid, where the Blazor headless library runs in a `BlazorWebView`.

- [x] **P56-T1 The topic.** `spec/dotnet-maui/index.md`: what on par means, the rules, testing, packaging, the order of work.
- [x] **P56-T2 Core and the sync.** `LilyDesignSystem.Maui.Core` (net11.0): `LilySemantics` and, copied from Blazor by
      `bin/sync-maui-core` (`--check` in `bin/test`), clinical formatting, IPS sections, record-list state, wheel-picker keys.
      Checked against `shared/vectors/ips-sections.json`.
- [x] **P56-T3 The first controls.** `LilyAlert`, `LilyBadge`, `Tag`, `InsetText`, `WarningText`, `ErrorSummary`, `Field`,
      `SummaryList` / `SummaryListItem`, `LilyCard`, with `ILilyAnnouncer`; 19 tests. Plain net11.0, no workload.
- [x] **P56-T4 The healthcare controls.** _(Done 2026-11-26: `MedicationView`, `ObservationView`, `AgeView`, `DurationView`, `Disclosure`, `RecordList` / `RecordListItem`, `AllergyRecordList` / `AllergyRecordListItem` (HC-C17), `EarlyWarningScoreView`, `DecisionSupportCard` and `InternationalPatientSummary` / `InternationalPatientSummarySection`, whose status line steps aside above a list that holds an entry (P50-T29, MAUI only); their rules in Core and the `hasWords`, `htmlDuration` and `partialDatePrecision` vectors; 52 tests. Still open: the evidence column in the healthcare register.)_ As Swift and Kotlin: `ObservationView`, `AgeView`, `DurationView`, `MedicationView`,
      `AllergyRecordList` / `AllergyRecordListItem`, `RecordList` / `RecordListItem` (HC-C17), `EarlyWarningScoreView`,
      `DecisionSupportCard`, `InternationalPatientSummary` / `InternationalPatientSummarySection`, `Disclosure`. Verify: the
      healthcare register's rows for each, with MAUI added as an evidence column.
- [x] **P56-T5 Tokens.** _(Done 2026-11-26: `Themes/LilyTokens.cs` and `LilyTheme.Apply`; the six mobile themes, light and dark pairs and the link at 4.5:1 in `ThemeTests`; in the same project as the controls, not a separate `.Themes` package.)_ `bin/generate-mobile-tokens` also writes `LilyDesignSystem.Maui.Themes`: a `ResourceDictionary` per mobile
      theme (colours, radii, border), light and dark pairs tested at 4.5:1. Verify: `--check` in `bin/test`.
- [ ] **P56-T6 The example app.** _(2026-11-26: `lily-design-system-maui-examples` with native, healthcare and Blazor Hybrid pages; builds for Mac Catalyst and Android with the workloads installed. Open: running it under the three screen readers, iOS and Windows builds.)_ `lily-design-system-maui-examples`: a page per control with its code, a searchable catalog, and a
      Blazor Hybrid page rendering the Blazor catalog with a reference theme. Needs the MAUI workload: `dotnet workload install maui`
      (the maintainer's machine has none as of 2026-11-26). Verify: runs on Android, iOS, Mac Catalyst and Windows; a TalkBack,
      VoiceOver and Narrator session recorded in docs/screen-reader-matrix.md.
- [ ] **P56-T7 Publishing and docs.** _(2026-11-26: `bin/check-package-metadata` already covers both packages; `lily-design-system-maui-skill` added; MAUI's reading of `mobile/components-mobile.tsv` is a rule in `mobile/index.md`, not a column. Open: NuGet, the docs-site tab, the framework comparison.)_ NuGet packages from the monorepo (receipt first), `bin/check-package-metadata` covering them, a
      `lily-design-system-maui-skill`, a MAUI column in `mobile/components-mobile.tsv` (or a rule that MAUI follows the stricter of
      Apple and Android), a MAUI tab on the docs site, and the framework comparison.

## Phase 57 — Lessons from the DHCW prototype kit (2026-11-26)

The [prototype kit review](spec/lessons/dhcw-prototype-kit/index.md) compares DHCW’s editable question journey and reset flow
with Lily’s booking and Eleventy examples. Start with the participant who abandons a booking halfway through.

- [x] **P57-T1 Mark the booking as a prototype and let a participant start over mid-journey.** _(2026-12-01: `PhaseBanner` ("Prototype notice", a labelled region) above every step of `/book-an-appointment` asks for made-up details and, from the first question to the review, holds "Start again", which opens an `AlertDialog`. "Keep my answers" returns focus to the button on the same step with the same values; confirming runs `startOver()` and focuses "Before you start". "P57-T1" tests in `e2e/book-an-appointment.spec.ts` do it by keyboard from the review step with an error showing and consent ticked, then walk back through to show every value, the error and consent cleared; documented in `docs/patterns/book-an-appointment.md`.)_ In the SvelteKit booking,
      use `PhaseBanner` to ask for made-up details before entry. Keep the notice and reset reachable through the journey.
      Reuse `startOver` behind a confirmation. **Verify** a keyboard user can cancel from review and recover focus and answers,
      or confirm and reach the start with answers, consent, errors and reference cleared.
- [x] **P57-T2 Write an Eleventy first-page recipe with two outcomes.** _(2026-12-01: "Your first page: an enquiry with two outcomes" in the Eleventy app's README: a table of URL to editable file, how `layout`, `title`, `permalink` and a macro import turn a file into a page, and dev, build and test steps. The pages are `src/appointment-enquiry/index.njk`, `make.njk` and `change.njk`, using `backLink` and `insetText`, with plain links. `e2e/appointment-enquiry.spec.ts` follows both paths and their back links with JavaScript off, and runs axe on all three. Changing the make page's heading and rebuilding was checked by hand. Open: a first-time contributor following it, as P51-T5.)_ In the Nunjucks example README, show how to use the
      current layout and macros for an appointment enquiry, link to make or change an appointment, and return from either path.
      Give the editable filenames, URLs and dev/build commands. **Verify** a contributor can change a heading, rebuild and
      follow both paths and their back links from the generated site with JavaScript disabled.

## Phase 58 — DHCW design system source review (2026-11-26)

The [November source review](spec/lessons/dhcw-design-system/index.md#source-review-2026-11-26) builds on the completed October
theme and component work. The first task fixes a failure reproduced by rendering the documented sample.

- [x] **P58-T1 Make the Nunjucks error-summary example safe to copy.** _(2026-12-01: the package's `index.md` had an empty `errorSummary({ })` under "## Nunjucks usage", which `bin/generate-examples` does not read, so the Eleventy page fell back to the catalog's `<ErrorSummary>` tags. It is now "## Usage" with a runnable macro call, a title, two errors and the two labelled fields that repeat them; the generator puts it on the Eleventy page. `components/error-summary/usage.test.js` renders the block as published through the package's Nunjucks environment and checks the heading, each link's field, label and repeated error, and fails on a removed title, a missing field or the old empty call. The Eleventy page adds "With its fields", and `e2e/error-summary-copy.spec.ts`, with JavaScript off, checks the Usage block is the macro and that each link reaches its field.)_ Replace the empty macro call in its package usage
      and the framework-mismatched Usage block in the Eleventy demo through their owning sources. Show the title, errors and
      fields together. **Verify** the published snippet renders through Lily’s real macro environment, its accessible-name
      reference resolves, and activating each error link reaches its field. A removed heading or broken target must fail.
- [x] **P58-T2 Exercise session expiry and renewal with TimeoutDialog.** _(2026-12-01: the contract (`components/timeout-dialog/AGENTS.md`, `index.md`) now says what all the libraries implement, `label`, `open`, `children` and rest props, and drops `title`, `remainingSeconds`, `onExtend` and `onSignOut`, which none had; its usage is the rendered HTML. `/dialog-flow` in the SvelteKit app has a session-timeout example: a clock read from `Date.now()` each second, the words in a per-locale table (en-GB only), a select for the simulated service's answer, and a notes field. `e2e/timeout-dialog.spec.ts` (three browsers) drives Playwright's clock: the countdown changes every second while the polite region speaks only at 60, 30 and 10 seconds; success closes the warning and returns focus to the notes with their text; a refusal keeps the warning with a reason; expiry while a renewal is pending signs out and the late answer changes nothing, which the test catches when the guard is removed. Open: a screen-reader listening check, by a person.)_ Align its contract with the Svelte API and compose
      the dialog, a caller-owned clock, localized messages and a simulated renewal response in the dialog-flow example.
      **Verify** with a controlled clock that the visible countdown advances, the live region announces only at chosen intervals,
      successful renewal returns focus with entered work retained, and rejection, expiry or a late response cannot show the
      session as extended. Record a screen-reader listening check separately.

## Phase 59 — Lessons from DHCW Single Record (2026-11-26)

The [Single Record review](spec/lessons/dhcw-single-record-design-system/index.md) compares the clinical banner, patient search
and synthetic records with Lily’s existing SvelteKit examples. Start with the clinical statement inferred from missing data.

- [x] **P59-T1 Give synthetic allergy records an explicit status.** _(2026-12-01: `DemoAllergies` in `src/lib/demo-patients.ts` is `known` with at least one entry, or `none-known`, `not-recorded` or `unavailable` with none, so an empty list cannot be written without a reason; the patient summary passes it to the section and the list. `e2e/healthcare-pages.spec.ts` "P59-T1" switches through the three empty records and two with entries, in three browsers.)_ Carry the status from `DemoPatient` to the patient
      summary’s section and list. **Verify** three empty lists render distinct confirmed-none, not-recorded and unavailable
      states when switching patients. Only the first says “No known allergies”. A populated record shows its reaction.
- [x] **P59-T2 Add exact NHS-number lookup to the patient search example.** _(2026-12-01: a second search form on `/find-patient`, "Find by NHS number", with `EnglandNationalHealthServiceNumberInput` and the shared `validateNhsNumber` (`national-identifiers.ts` now also synced into the SvelteKit app by `bin/sync-shared-modules`). An invalid or empty number keeps the input, says why through `aria-describedby` and finds no one; a valid number matches its digits with or without spaces; the form has no `name` or address, so the number never reaches the URL. Two "P59-T2" tests in `e2e/clinic-pages.spec.ts`, three browsers.)_ Keep name search, reuse the identifier validator
      and preserve the opaque record link from P53-T1. **Verify** grouped and ungrouped input find the same patient, an
      invalid number retains the input and explains the error, and a valid unmatched number gives an empty result. Keyboard
      focus reaches the results and even a single match requires an explicit choice. The number stays out of the URL.
- [x] **P59-T3 Preserve a Welsh patient’s spelling from search to summary.** _(2026-12-01: Siân ap Gruffydd, invented, in `src/lib/demo-patients.ts`; `searchKey` (NFC, lower case, single spaces) folds the query and the stored names alike in `/find-patient`. `e2e/clinic-pages.spec.ts` "P59-T3" searches precomposed, decomposed and upper-case spellings and checks the row, the link's accessible name and the summary banner keep the stored spelling; the per-patient find-and-open test now covers her too, and the same-name fixtures are unchanged. Also fixed the ward-board test's WebKit flake: `press()` hit the button before hydration enabled it.)_ Add an invented patient with an accented given
      name and a mixed-case surname particle to the shared fixture. Normalize the query and stored comparison keys together.
      **Verify** case variants and canonically equivalent Unicode spellings find the same record, and its row, accessible link
      name and summary preserve the original spelling. Keep the same-name fixtures and their identity checks.

<a id="phase-56--lessons-from-the-dhcw-design-system-factory-2026-11-26"></a>

## Phase 60 — Lessons from the DHCW design system factory (2026-11-26)

The four original factory proposals moved here from Phase 56 when that number was also used for .NET MAUI.
The [factory source review](spec/lessons/dhcw-design-system-factory/index.md) records the release used by the agents, the evidence
available in the public checkout and how to evaluate these pilots in Lily.

DHCW's proof of concept takes a service request through nine Claude Code roles. Each role names its inputs, its output and
who uses it next. The accessibility reviewer records checks a person still owes. The tester starts from the agreed scenarios
and checks whether a regression test fails on the baseline and passes on the change. The factory has agent definitions,
templates and two tool hooks. It has no `SKILL.md` files. [Factory workflow at 44adb5c](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system-factory/blob/44adb5c848efd4060a75e41767cf95abaa892eb3/AGENTS.md)

Lily already has component contracts, a component proposal form, task-shaped skills (P22-T7) and an opt-in Git pre-push check
(P24-T3). Start with one existing service example where a maintainer can compare the intended journey with observed behaviour.
Nine sequential handoffs, a second wireframe renderer and a patch-only development workflow would add maintenance to routine
changes. Trial the dedicated agent and hook only where they help someone complete a specific job.

- [x] **P60-T1 Pilot a skill for composing a service journey.** _(2026-12-01: `lily-design-system-compose-journey`, the fifth task-shaped skill: the brief (goal, going back, failure and recovery, who supplies the words, what can truthfully be confirmed), a state-to-component table with focus on entry, the proposal form for a real gap with the maintainer's go-ahead, and named scenarios with tests shown to fail. `reference/book-an-appointment-brief.md` applies it to the booking: every state maps to existing components, so no gap went to the form; the open gaps are a booking label pack and the screen-reader check. Open: a contributor following it end to end.)_ Add a `lily-design-system-compose-journey/SKILL.md` playbook
      following [Lily's skill conventions](spec/agent-skills/index.md). Try it on [Book an appointment](docs/patterns/book-an-appointment.md).
      Its brief should name the user's goal, why they might go back, failure and recovery states, who supplies the words in
      each locale, and what the service can truthfully confirm. Map each state to existing catalog components and the
      SvelteKit example. Send a genuine component gap through the existing proposal form. **Verify** a contributor can follow
      the playbook from the brief to the rendered validation, change-answer and confirmation states using synthetic data.
      [DHCW brief template](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system-factory/blob/44adb5c848efd4060a75e41767cf95abaa892eb3/templates/brief.md)
- [x] **P60-T2 Trace each pilot scenario to evidence.** _(2026-12-01: "Scenarios and their evidence" in `docs/patterns/book-an-appointment.md`: BOOK-S1 focus after validation, BOOK-S2 the answer kept on "Change", BOOK-S3 no delivery claim (P54-T3), each a test named `[BOOK-Sn]` in `e2e/book-an-appointment.spec.ts` (S3 new); BOOK-S3a the email acceptance only the adopting service can show; BOOK-S4 the screen-reader check, outstanding. Each named test was shown to fail with its behaviour removed from the page and to pass when restored.)_ In the appointment pattern, give each scenario a stable name and
      link it to the exact Playwright test, a manual check with its result or outstanding status, or a responsibility of the
      adopting service. Start with focus after validation, values retained on “Change”, and the delivery claim from P54-T3.
      **Verify** one behavioural regression in a scratch copy fails the named test and restoring the behaviour passes it.
      A reviewer can also locate the outstanding screen-reader check and the service evidence needed for a delivery claim.
      [DHCW tester instructions](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system-factory/blob/44adb5c848efd4060a75e41767cf95abaa892eb3/.claude/agents/tesni-test.md)
- [ ] **P60-T2a Review one booking error in English and Welsh.** Alongside T2, record the field label, inline error, summary link
      and recovery action for one booking validation state. Identify the service or label pack that supplies each string.
      **Verify** the summary and field give the same instruction and the link reaches the field. Record the Welsh reviewer's name
      and review date, or mark the wording as awaiting review. P41-T1 tracks the reusable pack.
- [ ] **P60-T3 Trial one read-only accessibility review agent.** After T2, try `.claude/agents/accessibility-reviewer.md`
      as a thin entry point to a review procedure in the existing maintainer skill. Give it the component contract, changed
      example, diff and test results. Ask for findings by file and state, observed keyboard and focus behaviour, and manual
      checks still owed under Lily's accessibility guidance. **Verify** on paired good and deliberately regressed examples.
      The reviewer should identify the broken focus transition, cite the evidence and leave the files untouched. Try the
      same procedure directly from the skill before deciding whether a dedicated agent file earns its upkeep.
      [DHCW accessibility reviewer](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system-factory/blob/44adb5c848efd4060a75e41767cf95abaa892eb3/.claude/agents/ceri-contrast.md)
- [x] **P60-T4 Trial an opt-in hook for edits to generated copies.** _(2026-12-01: `.claude/hooks/point-to-canonical.mjs`, a PreToolUse hook, not enabled: its header gives the `settings.local.json` snippet to try it. An Edit or Write to a docs-site copy (`lilydesignsystem.github.io/src/routes/components/{slug}/{index.md,AGENTS.md,spec/index.md}`) asks first, naming `components/{slug}/…` and `bin/sync-site-component-docs`; anything else passes. `node --test .claude/hooks/point-to-canonical.test.mjs`: the button contract's site copy asks, its source and an unrelated file (and the site's generated `+page.svelte`) pass, and run as a hook it prints only for the copy. With the hook off, a stale site copy made `bin/sync-site-component-docs --check` exit 1, and 0 once restored. Shell writes stay out of its scope, as DHCW's. Whether to keep it is the maintainer's call.)_ DHCW attaches its hooks to the developer and tester
      roles. Its path check covers file-editing tools and explicitly leaves shell writes outside its scope. Try a narrower
      Lily use in `.claude/hooks/` during component maintenance. When an editor targets a generated docs-site component
      Markdown copy, point to the canonical file and the generator in [Lily's generated-files table](AGENTS/lily.md#generated-files).
      **Verify** with fixture edit events for the site's button contract, its source at `components/button/AGENTS.md`, and an
      unrelated file. Only the site copy should prompt with the source path and `bin/sync-site-component-docs`. With the
      hook disabled, make the copy stale in a scratch checkout and confirm `bin/sync-site-component-docs --check` catches it.
      [DHCW write hook](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system-factory/blob/44adb5c848efd4060a75e41767cf95abaa892eb3/.claude/hooks/restrict-writes.js) · [Hook tests](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system-factory/blob/44adb5c848efd4060a75e41767cf95abaa892eb3/templates/dev/test-hooks.js)

## Phase 61 — Lessons from the Common User Interface (2026-11-26)

The [source review](spec/lessons/giussepe198/common-user-interface/index.md) compares archived NHS CUI guidance and
its independent React implementation with Lily’s SvelteKit examples. Start with the time scale in the observations chart.

- [x] **P61-T1 Plot observations by elapsed time.** _(2026-12-01: `/observations-chart` maps each reading's time onto a fixed 06:00 to 22:00 period (`timeToX`), with a 07:00 reading added so the fixture's gaps are 1, 3, 4, 4 and 4 hours, and a marked point per reading. The GTAB-085 test in `e2e/healthcare-pages.spec.ts` checks the 1:3 ratio, that the line and the table agree with the marks, and that revealing 22:00 moves no plotted point; three browsers.)_ In `/observations-chart`, derive each x coordinate from the reading’s
      timestamp and include irregular intervals in the fixture. Cite GTAB-085 beside the browser test. **Verify** that
      06:00, 07:00 and 10:00 produce horizontal gaps in a 1:3 ratio, and revealing a later reading keeps the plotted
      positions, table times and latest-reading description consistent.
- [x] **P61-T2 Rehearse returning from a historical ward list.** _(2026-12-01: `/ward-board` has "View the 06:00 snapshot": a frozen, invented Ward 7 at 14 November 2026, 06:00, with its ward, date and time in the heading, its own summary, no cleaning action and no live region. "Return to the current board" restores the current count and focus to the opener. "P61-T2" in `e2e/healthcare-pages.spec.ts` does it by keyboard after freeing Bed 3, in three browsers; the ward-board screenshots are re-baselined for the new button.)_ Give `/ward-board` a read-only synthetic snapshot with
      its ward, effective date and time visible. **Verify** by keyboard that marking a bed free on the current board leaves
      the historical bed and its summary at their earlier values. The historical view offers no cleaning action. Returning
      restores the current count and focus to the control that opened the snapshot.
- [x] **P61-T3 Review an ambiguous dictated reading before confirming it.** _(2026-12-01: "A dictated reading to review" on `/observations-chart`: a scripted transcript ("fifteen… fifty"), two unselected radio candidates that fill an editable "Rate to add, breaths/min" field, Cancel, and a separate Confirm named with the value, unit and time. Only Confirm adds a reading (one, at 19:00), shown in the line, the table and the headline, with the score "not yet scored" since only the host's validated code scores; the y scale now fits 5 to 55. "P61-T3" in `e2e/healthcare-pages.spec.ts`, by keyboard, three browsers.)_ Compose a local SvelteKit rehearsal with a
      scripted transcript, two labelled candidates, manual entry and a separate confirmation. **Verify** by keyboard that
      15 and 50 breaths/min start unselected, the user can type a correction, and choosing, editing or cancelling leaves the
      chart unchanged. Confirming adds exactly one reading with the reviewed value and unit. Use synthetic input throughout.

## Phase 62 — A pre-operative assessment tutorial (2026-11-27)

A project tutorial, `/tutorials/pre-operative-assessment-by-patient/`: a patient fills in a short pre-operative questionnaire, leading to
[Form Examples](https://github.com/FormExamples/form-examples) (`forms/pre-operative-assessment-by-patient`). From a review of
that form and its clinician counterpart: Lily already has every web part it needs (`repeatable-fieldset`, `date-field`,
`quantity-input-div`, `radio-group`, `step-list`, `error-summary`, `summary-list`), so no new web component; the mobile
catalogs lack four parts the mobile catalog marks as Lily's.

- [x] **P62-T1 A conditional question, and a restored draft.** _(Done 2026-11-27: `recipes/radio-group/conditional-question.html`
      and `recipes/alert/restored-draft.html`, and the Conditional question pattern in `AGENTS/components.md`.)_ Both form apps
      hand-write them. Verify: `bin/check-recipes`.
- [x] **P62-T2 The Svelte tutorial.** _(Done 2026-11-27: five steps, medicines asked as a question before the list as allergies are, 14 tests and four mistakes; `bin/check-tutorials pre-operative-assessment-by-patient` passes from a fresh scaffold, and the site's `project-tutorials.spec.ts` checks the page. Linked from `/tutorials/` in all 64 languages, the site map, the sitemap, `llms.txt` and the other three project tutorials.)_ Five sections, not the source's sixteen: about you (`date-field`, `quantity-input-div` with
      the person's units), heart and lungs (yes, no or not sure, with a follow-up), medicines (`repeatable-fieldset`), allergies (a
      "No" is said, never assumed from an empty list), previous anaesthesia; then check your answers and a summary for the clinic.
      The rules (BMI, the flags for the clinic, what a hidden follow-up sends) are pure code with tests. The patient never sees an
      ASA grade: the anaesthetist assigns it. Pregnancy is asked of anyone who could be pregnant, not inferred from sex and age.
      Verify: `bin/check-tutorials pre-operative-assessment` builds it from a fresh scaffold and drives it at 320px with axe.
- [x] **P62-T3 The mobile parts.** _(Done 2026-11-27: `shared/form-parts.ts` states the date field's split, join and order, a calendar check, the quantity input's limits, the repeatable fieldset's add and remove, and the step status, with `shared/vectors/form-parts.json`, which `FormParts.swift`, `FormParts.kt` and `FormParts.cs` pass. The views: `DateField`, `QuantityInput`, `RepeatableFieldset` and `StepList` in LilyUI (SwiftUI), lily-compose (Compose on foundation, units as a radio group, a `field()` hook on `LilyDecoration`) and LilyDesignSystem.Maui, each with tests; `mobile/components-mobile.tsv` names them.)_ `DateField`, `QuantityInput`, `RepeatableFieldset` and `StepList` in Swift, Kotlin and MAUI,
      each with its rules in Core and tests. Verify: each library's tests, and `mobile/components-mobile.tsv` names them.
- [x] **P62-T4 The Swift, Kotlin and MAUI tutorials**, the same questionnaire and rules on each platform. MAUI has no tutorial
      page yet. Verify: each builds from the page, as the Swift and Kotlin tutorials do. _(Swift done 2026-11-27:
      `/tutorials/pre-operative-assessment-by-patient/swift/`, built in the iPhone 17 simulator against the repository's package,
      driven by a UI test with the accessibility audit, its rules' seven tests passing; it needs the Swift package tagged 0.2.0,
      which waits for the maintainer. Kotlin done the same day: `…/kotlin/`, a module of the repository's Gradle build, seven rule
      tests on the JVM and an instrumented test of the first section with the Accessibility Test Framework, which a planted
      unlabelled 8dp control fails. MAUI done the same day: `…/maui/`, built for iOS and Android and run in the iPhone 17
      simulator, seven rule tests on plain .NET, no screen-driving test (said on the page); it added `QuantityInput.UnitChanged`.
      The Swift package 0.2.0 was tagged the same day (f50abe08f), after a clean, green bin/ci --full and consumer-smoke on
      316c38eb3; SwiftPM resolves it and builds the four views.)_
- [ ] **P62-T5 The clinician form**, later: findings, vital signs, six scoring instruments and a sign-off, where the ASA grade does
      belong. Decide with T2's reader feedback.
- [x] **P62-T6 Book an appointment, on phones.** _(Done 2026-11-27: `/tutorials/book-appointment/` and its `swift/`, `kotlin/` and
      `maui/` pages, each the whole app with a screenshot from a real build: the Swift app built against the published 0.1.0 package
      in the iPhone 17 simulator, the Kotlin app as a module of the repository's Gradle build in the Pixel 10 emulator, and the MAUI
      app from `dotnet new maui` with a project reference, built for iOS and Android. Generic: example places and people, the
      service's own navy band and gold line, never text in a brand colour. `tests/book-appointment-tutorials.spec.ts` checks each
      page's screenshot, code and links. The route is `/tutorials/`, as every tutorial's is.)_ Asked for 2026-11-27: one booking
      screen like a public-service app's (top bar, heading, inset text, four choices, tab bar), not medical.
- [x] **P62-T7 A patient app**, asked for 2026-11-27: the screens of the NHS App (its Play Store screenshots, phone and tablet,
      saved by the maintainer) built with Lily, in the NHS England patient theme under a fictional name with no NHS marks, and
      no original screenshots reproduced (the maintainer's choice, after Lily's look-alike and marks rules). Verify: each page
      is the whole app, built, with a screenshot of every screen on a phone and a tablet. _(Swift done 2026-11-27:
      `/tutorials/patient-app/swift/`, against the published 0.1.0, a UI test of the seven screens with the accessibility audit
      on an iPhone 17 and an iPad Pro 11-inch. Kotlin done the same day: `…/kotlin/`, an instrumented test of the seven screens
      with the Accessibility Test Framework on a Pixel 10 and a Pixel Tablet emulator. .NET MAUI done the same day: `…/maui/`,
      built for iOS and Android, four record tests on plain .NET, and an XCUITest outside the app walking the seven screens with
      Apple's accessibility audit on an iPhone 17 and an iPad Pro 11-inch.)_
- [x] **P62-T8 A public health information page.** _(Done 2026-11-27: `/tutorials/public-health-information-page/`, asked for
      the same day: a page that looks very much like the NHS website's paracetamol page, with a fake logo, no NHS or UK, and
      placeholder text. SvelteKit with Lily's components and the NHS England patient theme, a fictional service, Example Health,
      with its own wave mark; eight tests, one that the content names no real service or country; `bin/check-tutorials` builds
      it from npm, makes four mistakes and drives it with axe at 320px. Screenshots from that build, wide and narrow.)_

---

Lily™ and Lily Design System™ are trademarks.

## Phase 63 — Validation and check-digit logic for national identifiers (2026-11-22)

_Numbered Phase 43 until 2026-12-03, when it was renumbered so that Phase 43 means only the mobile foundations (P48-T17); a "P43-T" reference to identifier validation from before then means the task of the same number here._

Decision (2026-11-22): pure shared functions, documented algorithms only. Components stay headless and never validate; a consumer calls a validator. A validator returns `{ valid: true }` or `{ valid: false, reason }` (`characters`, `length`, `checksum`, `date`, `structure`); a value that is not a string throws a `TypeError`; nothing is trimmed, padded, re-cased or defaulted (checked arithmetic: invalid input is reported, never repaired). Only an algorithm with a published worked example is added; a type whose algorithm is not documented stays format-only and is listed under P63-T4.

- [x] **P63-T1 The module and the first eleven validators.** Done 2026-11-22 in `shared/national-identifiers.ts` (39 tests): the primitives `luhnValid`, `verhoeffValid`, `weightedSum`, `stripSeparators`, `isCalendarDate`, and NHS number (England, Wales, Northern Ireland), Canada SIN, Netherlands BSN, Belgium NRN, Sweden personnummer, Poland PESEL, Australia TFN, India Aadhaar, Switzerland AHV, France NIR, Turkey TC Kimlik.
      Verify: a worked example, a wrong check, length, characters and the rule's own structure per validator.
- [x] **P63-T2 Wire the module into the packages.** Done 2026-11-22: `bin/sync-shared-modules` copies it (and its test) into the six TypeScript `-headless-identifiers` packages, each barrel generator emits `export * from` it (so later validators need no barrel edit), and the Blazor identifiers package has `NationalIdentifiers` (the same vectors, 13 tests). Original: Add it to `bin/sync-shared-modules` for the six TypeScript `-headless-identifiers` packages, export it from each barrel generator (`build.mjs`, Angular `generate-index.mjs`), and give the C# twin to the Blazor identifiers package.
      Verify: `bin/sync-shared-modules --check`, each package's barrel exports every validator, and the Blazor tests match the shared vectors.
- [ ] **P63-T3 More validators.** First family done 2026-11-22 (Bulgaria EGN, Norway fodselsnummer, Estonia isikukood, the Czech and Slovak rodne cislo, Hungary TAJ, Russia SNILS, Finland henkilotunnus, Italy codice fiscale; 58 TypeScript and 21 C# tests); second family done 2026-11-22 (Portugal NIF, Chile RUT, Uruguay cedula, Ecuador cedula, Argentina CUIL/CUIT, Mexico CURP, South Africa ID, Singapore NRIC/FIN, Taiwan ID, Japan My Number, China resident ID, Latvia, Lithuania; 85 TypeScript and 34 C# tests). Third family done 2026-11-22 (Croatia OIB, Slovenia EMSO, Romania CNP, Austria, Iceland, Israel, Iran, UAE Emirates ID, Hong Kong, Thailand; 107 TypeScript and 44 C# tests; 46 of 94 types validated). Fourth family done 2026-11-22 (Australia IHI, Germany KVNR, Poland NIP, UK National Insurance number and US Social Security number (format rules, no check digit), Kazakhstan IIN, Ukraine RNOKPP, Saudi ID; 124 TypeScript and 52 C# tests; 54 of 94 types validated). Fifth family done 2026-11-22 (Spain's documented eight digits and letter, Denmark, Malaysia and Indonesia as date rules; 132 TypeScript and 56 C# tests; 58 of 94 validated). Open: Egypt (its fourteenth digit is a check whose algorithm is not documented), Korea (numbers issued since October 2020 carry no valid check digit, so the check cannot be applied), Colombia, Peru and the rest, each only with a published algorithm. Original: One family at a time, each from a published algorithm with a worked example: Modulus-11 (Bulgaria EGN, Norway fodselsnummer, Scotland CHI, Czech and Slovak rodne cislo, Hungary TAJ, Russia SNILS), Luhn (Israel, Finland check letter, Italy codice fiscale), date-encoded numbers (Denmark, Estonia, Lithuania, Latvia), Spanish and Portuguese tax numbers, the ID numbers of China, Korea, Taiwan, Japan and Singapore, and the Latin American cedulas.
      Verify: as P63-T1.
- [x] **P63-T4 The list and its check.** Done 2026-11-22: `shared/national-identifiers.tsv` (94 types: 36 validated, 1 with no usable check (South Korea, with the reason), 57 open) and `bin/check-identifier-validation` in `bin/test`. A type moves from open to validated as P63-T3 continues; "format-only" became "no-check", which needs a reason. Original: Every identifier type with no check digit documented gets its format rule only and is listed with the reason in `spec/national-identifiers/index.md`; a check that its list matches what is implemented runs in `bin/test`.
      Verify: the check fails when a type is in neither list.
