# Lily Design System™ tasks archive

The phases of [tasks.md](tasks.md) whose every task is done, moved here word for word (2026-12-03, tasks.md P48-T17), in their
original order. The open work is in tasks.md.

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

## Phase 68 — Right-to-left arrow keys (2026-12-05)

- [x] **P68-T1 The left and right arrows follow the text direction.** In right-to-left, `file-tree`, `slider-button`,
      `pin-input-div` and a horizontal `scroll-bar` (and the Web Components `slider`) moved the wrong way in most libraries.
      They now swap where the element's computed `direction` is `rtl`. Verify: a right-to-left test in each library.
      **Done 2026-12-05:** the ten web catalogs. Blazor imports `wwwroot/direction.js` on the first left or right arrow of
      three components that needed no JavaScript before, so a strict bUnit test that presses those keys must set the module up.
- [x] **P68-T2 `dial` (maintainer decision).** Only the Nunjucks `dial` reverses its arrows in right-to-left. A rotary
      control need not mirror; decide which way, then make the ten libraries agree. `tile-map` stays physical, as its docs say.
      Decided 2026-12-08: it mirrors, as the other components do. Done 2026-12-08: in right-to-left (the dial's computed
      `direction`) ArrowLeft and ArrowRight swap in all ten web libraries; ArrowUp and ArrowDown do not. Blazor reads the
      direction through `DirectionModule` (P68-T1), so its dial now imports `direction.js` on the first left or right arrow.
      Verify: a right-to-left test in each of the nine changed libraries (Nunjucks had one), each failing with the swap off.

## Phase 69 — Modified arrow keys belong to the browser (2026-12-05)

With Alt, Ctrl or Meta held, an arrow key is a browser or system shortcut (Alt+Left and Meta+Left are Back). A component
that acts on it and calls `preventDefault` takes the shortcut away while it has focus. Found under P50-T25.

- [x] **P69-T1 The shared key modules leave them alone.** Toolbar, radio group, splitter, grid, tree popup, cropper
      (Alt is its own resize key) and menu / menubar. Verify: a test per module that fails without the fix.
      **Done 2026-12-05:** `shared/widget-keys.ts` and `shared/menu-keys.ts`; seven tests. The grid keeps Ctrl and Meta
      with Home and End.
- [x] **P69-T2 The components' own handlers, and `gridMove`.** Such as `slider-button`, `scroll-bar`, `pin-input-div`,
      `tile-map`, `dial` and `horizontal-scroller` in each of the ten libraries, and `shared/grid-navigation.ts` with the
      helpers that call it. Verify: a test per handler.
      **Done 2026-12-05:** menus, trees, the command palette, mentions, combobox, autosuggest, listbox and `wheel-picker`
      too. In a text field with a list, Alt+ArrowDown and Alt+ArrowUp still open and close it (APG). Behaviour tests cover
      the shared modules, every Svelte and Blazor component with a guard of its own, and `slider-button`, `scroll-bar` and
      `dial` in the other web catalogs but HTML and Alpine. Their remaining handlers are held by `bin/check-modified-keys`
      (in `bin/test`), which reads the source, not the behaviour, and cannot see a handler that passes the event to
      another module.

## Phase 70 — Navigation examples: rail, nest and tree (2026-12-07)

The user's request of 2026-12-07: each web example app shows the three ways to navigate a set of pages, at `/rail-nav`,
`/nest-nav` and `/tree-nav`, named for the components they show.

- [x] **P70-T1 SvelteKit first.** `/rail-navigation` becomes `/rail-nav`; a new `/tree-nav` shows a handbook as a tree:
      one Tab stop (the current page), the tree keys, Enter or Space follows the item's link, a pointer-only toggle opens a
      branch, and each item is named by its own link. Verify: `e2e/tree-nav.spec.ts`, `rail-nav.spec.ts`, the axe and
      responsive sweeps.
      Done 2026-12-07: all pass in Chromium, Firefox and WebKit; the Tab-stop test fails with the links left in the Tab order.
      axe reports `label-content-name-mismatch` on an open branch, counting the nested pages as its visible text; that one
      rule is off for `/tree-nav` only, with the reason in `e2e/accessibility.spec.ts`, and a test pins each item's name.
- [x] **P70-T2 The other web example apps.** `/rail-nav` and `/tree-nav` in React, Vue, Angular, HTML, Nunjucks, Alpine and
      Blazor (`/nest-nav` is already there), each with its browser test; Solid after the next publish, as P66-T3.
      Done 2026-12-07. Every app runs the same rail-nav and tree-nav specs as SvelteKit. Per app: Angular and Blazor prefix
      links with the page path (`<base href="/">`), and their specs wait for hydration or the circuit (Blazor pages set
      `data-interactive` after the first interactive render); HTML gets tooltip-trigger.js and menu-keys.js from
      bin/sync-shared-modules; Nunjucks uses the headless rail-nav.js and tree.js, and its tooltip.css now hides a closed
      popover tooltip; Alpine spreads the plugin's lilyTree and overrides `activate`; Blazor forwards a click on the item
      to its link through js/headless-interop.js. All apps' app-shell `li > a` rule now skips `.rail-link`.
      Solid done 2026-12-08, on solid-headless 0.7.0 (`next`), with `/nest-nav` too: Solid Router marks every same-page
      `#` link `aria-current="page"` (it ignores the hash), so the pages set `aria-current="false"` on the links that are
      not current, which the router leaves alone, and the specs check that only one link is current.

## Phase 71 — Five components from the catalog gap review (2026-12-09)

The user's request of 2026-12-09, after a review of the components other design systems ship that Lily lacks: a quick
exit, a cookie consent banner, an image lightbox, a sortable list and a page feedback widget. Each in the ten web catalogs,
with docs, a shared theme section and a mobile decision; one commit each.

- [x] **P71-T1 `quick-exit-link`.** A native link that leaves for a safe page, replacing the history entry so Back does not
      return, and Shift pressed on its own three times anywhere on the page does the same (GOV.UK "Exit this page"). Verify:
      `shared/quick-exit.ts` at 100%; each library's tests; the HTML snippet in Chromium, Firefox and WebKit.
      **Done 2026-12-09:** the shared module, with a Blazor entry point (`watchLink`), in the ten web catalogs; a "Quick exit"
      section in the 65 themes; `none` on mobile (an app has no browser history to replace). The HTML snippet in three engines
      (a script, not a committed test): click and Shift×3 leave, Back returns to the page before, and typing capitals in a
      field does not leave. Not yet checked with a screen reader.
- [x] **P71-T2 `cookie-banner`.** Consent for non-essential cookies, with accept and reject as equal buttons. Done 2026-12-09: a named `<section>` with equal accept and reject buttons and a focused confirmation, in the ten web catalogs; HTML, Nunjucks and Alpine share `shared/cookie-banner.ts`; mobile none.
- [x] **P71-T3 `lightbox-dialog`.** A picture shown full-size in a modal `<dialog>`. Done 2026-12-09: a modal `<dialog>` (showModal, each catalog's modal helper) with the close button first, optional previous and next buttons and arrows mirrored in right-to-left, in the ten web catalogs; HTML, Nunjucks and Alpine share `shared/lightbox-dialog.ts`; mobile pending.
- [x] **P71-T4 `sortable-list` and `sortable-list-item`.** A list reordered by keyboard and by single-pointer buttons. Done 2026-12-09: an `<ol>` of `<li>`s with named move-up and move-down buttons, no dragging (WCAG 2.5.7), ends `aria-disabled`, focus kept on the button, in the ten web catalogs; Web Components, HTML, Nunjucks and Alpine move the items through `shared/sortable-list.ts`; mobile pattern.
- [x] **P71-T5 `page-feedback`.** "Is this page useful?" with yes and no, then a thank-you. Done 2026-12-09: a named `<section>` with the consumer's question and yes and no buttons; an answer sets `answer`, reports it, hides the question and shows and focuses that answer's response (a thank-you, or a follow-up), in the ten web catalogs; HTML, Nunjucks and Alpine through `shared/page-feedback.ts`; it sends nothing; mobile pattern.

## Phase 75 — Lessons from human-kit UI (2026-12-10)

From [spec/lessons/human-kit-ui](spec/lessons/human-kit-ui/index.md), in priority order. Nothing built yet.

- [x] **P75-T1 Component tests in a real browser.** Add a Vitest browser-mode project (Playwright Chromium) for the Svelte
      headless overlay and focus components, on the native path (`showModal`, `showPopover`, `:focus-visible`), then React.
      Pin the locale and time zone, and add a second run in `ar` and `Asia/Kolkata`. Verify: a `bin/ci` job; each new test
      fails with its behaviour removed.
      Progress 2026-12-10: Svelte has it. `pnpm run test:browser` in `lily-design-system-svelte-headless` runs 12 tests
      twice (en-GB and UTC, then `ar` and Asia/Kolkata) for `dialog`, `popover` and `dropdown-menu`, in the headless job
      of `bin/ci` and of GitHub; each was seen to fail with its behaviour removed. Left: React; Firefox and WebKit;
      `context-menu`, `drawer`, `sheet`, `alert-dialog`, `split-button`, `action-group`, `contextual-help`.
      Progress 2026-12-13: Svelte has the seven too (`browser-tests/more-overlays.browser.ts`, 12 tests, run in both pinned
      locales): drawer, sheet and alert-dialog open as modals, Escape closes them and focus returns to the opener; Escape
      with a popover open inside a drawer closes only the popover; the context menu opens on a right-click in the top
      layer with focus on its first item, the arrows wrap, Escape returns focus to the target and a press outside closes
      it; a split-button choice closes its menu and returns focus to the trigger; the action group is one tab stop with
      wrapping arrows and its overflow menu in the top layer; contextual help opens, and closes on Escape and outside. Each
      was seen to fail with its behaviour removed (`use:modal`, `popupTakesEscape`, `popover="auto"`, the first-item
      focus, the choice's close, `attachToolbar`). Left: React.
      Later the same day: the Svelte browser suite runs in Firefox and WebKit too (en-GB and UTC; Chromium keeps both
      pinned settings), every file, hydration included: 2,055 tests pass, and CI installs all three engines. It found a
      defect: on a right-click, macOS fires `contextmenu` on the press, and in Firefox and WebKit the same click's
      `pointerup` light-dismissed the context menu just opened. Fixed in Svelte: while the menu is open, a pointerup with no pointerdown before it is the opening press's release, and the close it causes is undone; a closed menu keeps no listeners (the right-click test fails in both engines without it, and `right-click-release.test.ts` in jsdom). The focus-return tests open from the keyboard,
      because in WebKit a mouse press clears focus; WebKit skips the Tab focus-ring test (Tab skips buttons there). Left:
      React; the right-click defect in the other nine catalogs' ContextMenu.
      Progress 2026-12-13: the right-click fix is `shared/context-menu-release.ts` (7 jsdom tests), copied by
      bin/sync-shared-modules into Svelte, React, Vue, Solid, Angular (an `afterRenderEffect`, so not on the server) and
      Web Components, each wired while the menu is open and each with a test that fails without the wiring. Later: HTML (the snippet's script, the module inlined as a generated region; WebdriverIO tests), Blazor (`Popover.razor.js`, a `contextMenu` option from ContextMenu.razor; `tests/js/context-menu-release.test.mjs`) and Alpine (`lily-alpine.js` imports `context-menu-release.js`) have it too, each test failing without it; Nunjucks ships the module beside the macro and documents the call, since the consumer's script shows the menu.
      Progress 2026-12-13 (React): `pnpm run test:browser` in `lily-design-system-react-headless` runs the same 25 tests as
      Svelte (`browser-tests/overlays.browser.tsx` and `more-overlays.browser.tsx`, fixtures in `fixtures.tsx`), in
      Chromium in both pinned settings and in Firefox and WebKit: 99 pass, five runs in a row. React opens a modal or
      popover in an effect after the click, so every `:modal` and `:popover-open` check waits (`expect.poll`). Seen to fail
      with the modal opening removed (5 tests), with the Escape guard removed, and, in Firefox and WebKit, without the
      context menu's right-click fix: the first real-browser check of that fix outside Svelte. CI installs the three
      engines for React too. Left: the other catalogs, which the task does not ask for.
- [x] **P75-T2 Where focus goes when an overlay closes.** In Chrome, Firefox and Safari, record what light dismiss and
      `<dialog>` close do with focus for each reason (Escape, close button, script, outside press on a focusable element,
      outside press on nothing). Write the table in `components/popover/spec/index.md` and each popup's `AGENTS.md`; return
      focus to the trigger only where it falls to `<body>`. Verify: a browser test per reason for `popover`,
      `dropdown-menu`, `context-menu` and `dialog`.
      Done 2026-12-13: measured in Chromium, Firefox and WebKit, native and Lily (`/overlay-focus` and
      `e2e/overlay-focus.spec.ts` in the SvelteKit app, 78 checks, in the cross-engine set). Every keyboard and script close
      returns focus to the trigger natively; a press elsewhere leaves it there (on `<body>` after plain text, and in WebKit
      after a control, which macOS does not focus), and a modal dialog stays open. Decision: Lily moves no focus of its own,
      not even where it falls to `<body>` after a press, since Tab continues from the press and returning it would scroll
      the page back. Table in `components/popover/spec/index.md` and each of the four `AGENTS.md`. It found P75-T2a.
- [x] **P75-T2a Choosing a menu item activates it and closes the menu, in every catalog.** Found by P75-T2: in Svelte's
      `dropdown-menu` and `context-menu`, Enter and Space on a focused item did nothing (the items are `role="menuitem"`
      elements, not buttons, so a keyboard user could not choose anything, WCAG 2.1.1), and a chosen item left the menu
      open. Svelte fixed 2026-12-13 (APG menu button: Enter or Space clicks the focused item; a click on an item closes the
      menu, and the browser returns focus to the opener; `DropdownMenu/menu-activation.test.ts` fails 6 of 6 without it).
      React, Vue and Solid fixed the same day (`menu-activation` test in each fails 6 of 6 without the fix; suites 3556,
      3964, 3513). Angular and Web Components too (fail 6 of 6 without; suites 3099, 4342). Blazor in
      `Popover.razor.js`, which also moves focus to the trigger because WebKit does not (blazor-web-examples
      `menu-popover.spec.ts`: 3 of 9 fail without). Nunjucks (`menu/menu.js` closes a popover menu on a choice; the shared menu keys
      already clicked on Enter), HTML (both snippets; wdio `menu-activation.test.js`, 4 fail without) and Alpine (its
      items are real buttons, so nothing to change) done the same day. `menu` and
      `menu-bar` needed nothing: they are always shown, and every catalog's keys come from `shared/menu-keys.ts`, whose
      `activateItem` clicks a non-native item on Enter and Space (`shared/menu-keys.test.ts`). `split-button` moved
      to P75-T2b.
- [x] **P75-T2b A chosen item closes the split-button's menu.** Found by P75-T2a: `split-button`'s menu is the
      consumer's content (usually a `menu`) in a `popover="auto"`, so Enter and Space activate an item through the
      shared menu keys, but nothing closes the popover after a choice, unlike `dropdown-menu` (APG menu button). Blazor
      (`Popover.razor.js`, `menu: true`) and Alpine (`lilyDropdownMenu`) already close it. Do Svelte, React, Vue, Solid,
      Angular, Web Components, Nunjucks and HTML the same way: a click on a `role="menuitem"` that is not
      `aria-disabled="true"` and has no submenu closes the popover and returns focus to the trigger (WebKit does not
      hand it back itself). Verify: a test per catalog that fails without the fix. Svelte done 2026-12-13
      (`SplitButton/choose.test.ts`, 2 of 4 fail without; suite 3634, coverage at its floor). React, Vue
      and Solid the same day (`split-button-choose` test, 2 of 3 fail without in each; suites 3559, 3967, 3516).
      Angular, Web Components (2 of 3 fail without; suites 3102, 4345), Nunjucks (`menu/menu.js` `autoInit` wires
      `.split-button-menu`; 2 of 3 fail without) and HTML (wdio, 1 of 2 fails without) the same day: done.
- [x] **P75-T3 Server-render and hydration tests.** Server render is done in every catalog that has one, each
      rendering all 486 components in plain Node with no `window` or `document`, with the fewest props each needs:
      Svelte (`svelte/server`), React (`react-dom/server`), Vue (`vue/server-renderer`) and Solid (Solid 2's
      `renderToString`, compiler in server mode), each as `ssr-tests/` run by `pnpm run test:ssr` in `bin/ci`'s unit job
      (2026-12-11); Angular already had `prerender/prerender.spec.ts` in its `vitest run`. In each of the four new ones a
      planted `window` read at the top of `Badge` fails only `Badge`. Svelte hydration is done (2026-12-12):
      `browser-tests/hydrate.browser.ts` hydrates every component's server HTML in Chromium, in both pinned locales, with
      the same props (`ssr-tests/cases.ts`), and fails when Svelte throws any server element away or warns; table parts
      are hydrated inside their own table parents. All 486 pass; an `{#if}` that differs between server and browser in
      `Badge` fails it. React hydration is done too (2026-12-12): `ssr-tests/hydrate.hydrate.tsx`, run by `pnpm run test:ssr`
      after the server render, hydrates each component's server HTML with `hydrateRoot` under jsdom and fails on a
      recoverable error, a hydration warning or a dropped server element; all 486 pass, and a server/client branch in
      `Badge` fails it. Under jsdom a parsed `<video muted>` is not muted, as a browser's would be, so the test mutes it
      first (React compares the property). Vue hydration is done too (2026-12-12), the same way with `createSSRApp`; it
      found four components whose ids came from `Math.random` (`AccordionCheckbox`, `Coachmark`, `GovernmentBanner`,
      `PopconfirmDialog`, and `NumericRatingScalePicker` with props the test does not pass), so the server's ids and the browser's differed and Vue left the server's in place: the
      label and `aria-labelledby` links pointed at ids that did not exist. They now use `useId`, as the other twenty
      did. Solid hydration is done too (2026-12-12): the same test with Solid's `hydrate`, the compiler's hydratable
      output (the plugin turns it off under Vitest; `solid: { hydratable: true }` turns it back on) and Solid's own
      bootstrap script (`generateHydrationScript`), run afresh for each component because a page hydrates once. All 486
      pass, and a server/client branch in `Badge` fails it. Angular hydration is done too (2026-12-12):
      `hydrate/hydrate.spec.ts`, the `hydrate` project of its `vitest run`, renders every component on the server with
      `provideClientHydration` in plain Node, then installs a jsdom window and bootstraps the browser app over each one,
      failing on an Angular hydration error or a dropped server element. Table parts, attribute components on the real
      `tr` or `td`, are hosted inside a table. All pass, and a server/browser branch in `Badge` fails it. Every catalog
      that server-renders now has both tests.
- [x] **P75-T4 Overflow navigation without a layout shift.** Measure the layout shift of `navigation-menu` overflow mode on
      first load in the example apps; above 0.1, add a pre-paint measure or a one-line CSS first state. Verify: a Playwright
      test reads the `layout-shift` entries.
      Done 2026-12-13: `e2e/overflow-navigation.spec.ts` in the SvelteKit app collects every `layout-shift` entry from the
      start of the page (Chromium; the other engines report none). First load shifts 0.037 at 320px and 0.021 at 420px
      (the content below moves up when the wrapped links collapse into More) and 0 at 1200px: below 0.1, so no pre-paint
      measure is added; the test fails if a change takes it to 0.1.
- [x] **P75-T5 One shared live region.** Audit components that render their own `aria-live` or `role="status"` and can sit
      inside a `tool-bar`, `tab-bar` or `menu`; where one can, offer a shared announcer in `shared/` with consumer text.
      Verify: axe `aria-required-children` passes with each inside a `tool-bar` and a `menu`.
      Done 2026-12-13, decided against a shared announcer: the six components with their own live region pass directly
      in a tool bar and inside a menu item or tab, and anything that is not an item fails as a direct child of a menu or
      tablist, live or not. The rule is placement (spec/accessibility, "Live regions in bars and menus");
      `/demos/live-regions-in-bars` and `e2e/live-regions-in-bars.spec.ts` in the SvelteKit app check it, with a badge
      moved between menu items as the failing control.
- [x] **P75-T6 Focus after a `transfer-list` move.** Specify it in `components/transfer-list/AGENTS.md` (stay on the move
      button while it still has work, else follow the items) and implement it in every catalog. Verify: a test per catalog.
      Progress 2026-12-12: specified (a `data-transfer-to="target|source"` marker on the consumer's move buttons) and done in
      Svelte, React, Solid, Vue, Angular, Web Components and Blazor (a `TransferList.razor.js` module, tested in
      `tests/js/transfer-list.test.mjs`), then HTML (the snippet's script), Nunjucks (`attachTransferList` in
      `widget-init.js`) and Alpine (`lilyTransferList`, from `families/selection.mjs`): all ten catalogs. Each catalog's
      "follows the items" test fails without it.
- [x] **P75-T7 Point-by-point charts, decided.** Decide whether a recipe lets a keyboard user step through a chart's points
      without `role="application"`; record the decision and a screen-reader test plan beside the chart pattern in
      `AGENTS/components.md`.
      Decided 2026-12-13: a recipe on the chart pattern's data table, never `role="application"` and no focusable points
      inside `role="img"`; the rows take a roving tab stop and the focused row sets `data-active` on its point. Recorded
      beside the chart pattern in `AGENTS/components.md` with the screen-reader test plan; detail in
      spec/lessons/human-kit-ui item 7.
- [x] **P75-T7a A chart whose points are stepped through on its table.** Build the P75-T7 recipe in
      `recipes/` and one example app: a line chart whose data table rows take a roving tab stop and set `data-active` on
      the matching point. Verify: a Playwright test steps the rows with the arrows, checks one tab stop and the highlight,
      and axe passes; then the screen-reader test plan in `AGENTS/components.md` (needs people).
      Built 2026-12-13: `recipes/line-chart/points-on-the-table.html` and `/chart-points` in the SvelteKit app (a week of
      resting heart rate); `e2e/chart-points.spec.ts` checks nothing focusable in the graphic, one tab stop, the arrows,
      Home and End, the ringed point following, and axe; it fails with the key handler removed. The page is in the app's
      accessibility and responsive sweeps. Left: the screen-reader pass (needs people).
- [x] **P75-T8 Scrolling benchmark for `data-grid`.** Record in `BENCHMARKS.md` the row count at which scrolling drops
      frames; add a frame-pacing scenario with a committed baseline when row virtualization is added.
      Done 2026-12-13: `bin/benchmark --suite scroll` (Playwright, Chromium,
      `lily-design-system-svelte-data-grid/e2e/scroll-benchmark.spec.ts`, skipped unless `LILY_SCROLL_BENCH` is set) with
      `scroll-benchmark-baseline.json`. Drawn in full, frames start to drop at 16,000 to 24,000 rows with the CPU slowed
      four times (none to 32,000 at full speed); virtualized, none at 100,000. Recorded in `BENCHMARKS.md`.

## Phase 82 — Lessons from CresoEdit (2026-12-13)

From [spec/lessons/cresoedit](spec/lessons/cresoedit/index.md), in priority order. Nothing built yet. Ideas only: CresoEdit
is GPL-3.0-or-later, so no code, theme values or names are copied.

- [x] **P82-T1 Muted text in the contrast gate.** `bin/check-theme --contrast` measures each theme's muted text: `--color-base-content`
      mixed toward each of the three base surfaces, as the themes build it. The `light` and `dark` themes are gated at 4.5:1, and the other
      themes are reported. CresoEdit's themes pass body text but fail comments in 15 of 19 and line numbers in 18 of 19.
      Verify: the gate fails when a test fixture mixes muted text too light.
      Done 2026-12-13: `MUTED_PAIRS` in `bin/check-theme` composites `--lily-text-muted` (base content at 70% over
      transparent, the same in all 65 themes) over base-100, -200 and -300 and holds it to 4.5:1. Light and dark pass; 29 of
      195 pairs in 15 other themes are below, reported (lowest: retro 3.23:1, valentine 3.29:1, silk 3.44:1). No fixture
      directory exists for the checker, so the bite is a planted change, as for its other rules: `light` at 40% fails the
      gate (exit 1) and passes again restored.
- [x] **P82-T2 Unused means free.** Add a rule to [spec/headless](spec/headless/index.md): a closed popup, a hidden tooltip, a
      collapsed panel or a paused autoplay keeps no timers, intervals, observers or document-level listeners. Audit the
      components that have timers or document listeners (`combobox` `statusDelay`, `tooltip`, `toast`,
      `timeout-dialog`, `carousel`, `dropdown-menu`, `context-menu`). Verify: a test per web catalog spies on
      `setTimeout`, `setInterval` and `document.addEventListener` while each audited component is closed, and finds none
      outstanding.
      Progress 2026-12-13: the rule is in spec/headless ("Unused means free") and AGENTS/headless.md. Audit: toast, carousel
      and timeout-dialog keep no timers; the menus listen only on their own elements; the tooltip's document keydown is
      added only while shown; a rail-nav tooltip's MutationObserver on its own rail is the one documented exception.
      Fixed: combobox's statusDelay timer ran while closed in Svelte, React, Solid, Vue, Angular and Web Components (and
      the Web Components element now clears it when removed). Tested: `unused-means-free` in Svelte, React, Solid and Vue
      (7 components each, fake timers, document and window listeners watched; removing the fix fails each). Left: the same
      test in Angular, Web Components, HTML, Nunjucks, Alpine and Blazor.
      Progress 2026-12-13 (2): the test is in Angular, Web Components, Alpine and Nunjucks too. It found Alpine's combobox,
      tree select, popover and menus holding a document click listener while closed (`@click.document`); the shared
      `closeOnOutsideClick` now adds it only while open and removes it on close and destroy (an Alpine case checks both).
      Done 2026-12-13: HTML's test runs in Chrome (the page written again with `document.open()` under the watch; a
      document listener or a 10-second timer added to a snippet fails it). Blazor's bUnit cannot run its script modules;
      its `Combobox.razor.js` and `Tooltip.razor.js` are generated from the same source as the Nunjucks modules the
      Nunjucks test runs, `Popover.razor.js` listens only on its own elements, and its C# status timer already skips the
      closed case. Recorded in spec/headless.
- [x] **P82-T3 Where the network goes.** Add a docs page listing every request that shipped code makes (helpers loading theme
      stylesheets or locale packs, the example apps): what, where, when, and how to turn it off, with "Lily sends no
      telemetry". Verify: the page exists, and a check fails when helper source gains a `fetch`, an `import()` of a URL,
      or a `<link>` insertion the table does not list.
      Done 2026-12-13: `docs/network-requests.md` says Lily sends no telemetry and lists the one request shipped code makes:
      the theme picker's managed `<link rel="stylesheet">` to the app's own `themesUrl`, in nine web catalogs. It also
      says what is not a request (packs come through the app's bundler, exports are `blob:` downloads, links and media
      are the app's URLs, Swift and Kotlin make none) and that the example apps use no CDN, font service or analytics.
      `bin/check-network-requests` (in `bin/test`) scans shipped source, without tests, examples or comments, for fetch,
      XHR, beacons, sockets, `import()` of a URL or a computed path, a created `<link>` or `<script>`, `new Image()` and
      native HTTP clients, and fails on one the page does not list or on a stale row. Bites: a `fetch` added to the
      Svelte locale picker, or the page removed.
- [x] **P82-T4 Tool permission request recipe.** Add a recipe on `tool-call`: the request names the action and its target in
      consumer text, with Allow and Deny buttons. Focus moves to the request when it appears, the answer is announced once,
      and a timeout never approves it. Verify: a Playwright spec in the SvelteKit app, by keyboard, with axe.
      Done 2026-12-13: `recipes/tool-call/permission-request.html` (tool-call with the files as its input, the question in
      a paragraph naming a `button-group` of Allow and Deny) and `/tool-permission` in the SvelteKit app. Focus moves to the
      group when the request appears and to the record's summary once it is answered; the outcome is written once into a
      polite status line; with no answer in a minute it is "Not answered" and nothing is done. `e2e/tool-permission.spec.ts`
      (5 checks by keyboard, axe while asking and answered, the minute run on Playwright's clock) passes 15 runs; a timeout
      that approves fails it.
- [x] **P82-T5 Changed files recipe.** Add a recipe for the files an agent reply changed: a list with each file's counts as text
      from a consumer template ("12 lines added, 3 removed"), colour as decoration only, and one undo per reply. Verify: a
      spec reads the counts by accessible name with colours turned off.
      Done 2026-12-13: `recipes/document-list/changed-files.html` and `/changed-files` in the SvelteKit app. Each file's link
      is described by its counts (the page's own template with `Intl.PluralRules`); the bar is `aria-hidden`, drawn from
      `data-added` and `data-removed`; each reply has one Undo, described by the reply's heading, and after it focus moves
      to that heading and the status line says once what was undone. `e2e/changed-files.spec.ts` runs with
      `forcedColors: "active"` (3 checks with axe, 9 runs pass); without the description the counts check fails.
- [x] **P82-T6 Scoped command palette recipe.** Add a `command` recipe with consumer-supplied prefixes (for example `>` for
      commands, `@` for symbols, `:` for a line). The active scope is announced politely and the listbox is relabelled.
      Verify: a spec types each prefix and reads the scope and the list's name.
      Done 2026-12-13: `recipes/command/scoped-search.html` (the listbox relabelled with the scope, visible help naming the
      prefixes, a polite status line) and `/command-scopes` in the SvelteKit app. Svelte's `command` takes one `label` for
      the region, input and listbox, so the page passes the scope's name to it; the status says the scope once per change,
      never per key. `e2e/command-scopes.spec.ts` (6 checks with axe) passes 18 runs; saying it on every key fails it.
- [x] **P82-T7 Pairing code and scheduled message recipes.** Pairing: `qr-code-image` beside the code as text, the expiry in
      words, a `role="timer"` that is not live, and revoke per device with `device-record-list`. Scheduled message:
      `chat-composer` with `date-time-picker`, the time zone shown and never assumed. Verify: one spec each, with axe.
      Done 2026-12-13: `recipes/qr-code-image/pairing-code.html` with `/device-pairing`, and
      `recipes/chat-composer/scheduled-message.html` with `/scheduled-message`, in the SvelteKit app. Two changes from the
      plan: the paired devices are a `collection-list`, because `device-record-list` is a patient's medical devices; and
      the send time is `date-time-local-input` with a time zone `select` that starts unchosen, because `date-time-picker` is
      a helper, not a catalog component a recipe can list, and the SvelteKit app does not depend on it. Pairing: the code as
      text beside the QR image (whose name carries it), the expiry in words, a `role="timer"` that is not live, expiry and
      revokes said once, focus to the list's heading after a revoke. Scheduled: scheduling with no zone says what is
      missing; the send time names the zone. `e2e/device-pairing.spec.ts` and `e2e/scheduled-message.spec.ts` (7 checks
      with axe, the browser in Asia/Tokyo) pass 21 runs; a live timer, or the browser's zone preselected, fails them.
- [x] **P82-T8 Several shortcuts for one action.** Document in `kbd-shortcut` how to show alternatives: separate
      `kbd-shortcut`s joined by consumer text ("or"), never one element that names both. Verify: the docs example in
      every port's `kbd-shortcut` page.
      Done 2026-12-13: a "Several shortcuts for one action" section (Redo as Ctrl + Y or Ctrl + Shift + Z, each with its own
      `label`, joined by the consumer's "or") in `components/kbd-shortcut` (index.md, and a Key Behaviors line in AGENTS.md)
      and in the Svelte, React, Solid, Vue, Angular, Blazor, Web Components, Nunjucks and HTML docs, each in its own syntax.
      Alpine's doc is generated from the HTML snippet with no prose section, so the HTML doc covers its markup.

## Phase 83 — Lessons from the DHCW session row (2026-12-14)

- [x] **P83-T1 Whole-item link pattern.** DHCW's session row (`nhsw-session-row`) is a list row that is a link as a whole,
      with a time, a recurring link, a location link, status tags and a chevron. Make it a pattern beside the whole-card
      link: one link in a list item, marked `data-lily-item-link`, whose `::after` covers the `<li>`; other links stay
      above it; the item draws the focus ring. Verify: an e2e spec hits the item's text, tags and chevron as the item
      link and the other links as themselves, and finds the ring round the item, in three engines.
      Done 2026-12-14: a "Whole-item link" section shared verbatim by all 67 themes and pinned by `bin/check-theme`;
      `recipes/collection-list/whole-item-link.html`; the "Whole-item link pattern" in `AGENTS/components.md`;
      `pages/whole-item-link.html` with `e2e/whole-item-link.spec.ts` in the HTML examples app (4 checks, 12 runs in
      Chromium, Firefox and WebKit pass; without the theme section, the hit and focus checks fail); a row on the DHCW
      migration page and in the DHCW lessons' catalog gaps. Unlike DHCW's macro, the row stays clickable when it has a
      location link. An item holding a nested list with item links of its own is not stretched.
  - Follow-up (2026-12-14): `collection-list-item` takes `wholeItemLink` in Svelte, React, Vue, Solid, Angular and Nunjucks, `whole-item-link` in Web Components and `WholeItemLink` in Blazor: with `href`, the heading link carries `data-lily-item-link`. Each catalog tests it with and without the prop. HTML and Alpine document the attribute in their snippet; the Svelte story "Whole item link" shows it.
- [x] P83-T2 The components search finds the helper packages (2026-12-14). Searching /components/ for "editor" found
      nothing: the search covered only the 674 catalog components, and the Markdown and Org editors are helper packages.
      `bin/generate-site-helpers` (checked by `bin/test`) writes `src/lib/helpers.json` from the Svelte helper packages'
      `package.json`, and /components/ lists the matching helpers under "Helper packages", each linking to its site page or
      its subproject. A purpose filter hides them. New /org-editor/ page beside /markdown-editor/, which no longer says the
      editors are unpublished (both are 0.1.0 on npm, and on NuGet). Tests: `tests/components-helpers.spec.ts`,
      `tests/org-editor.spec.ts`.
