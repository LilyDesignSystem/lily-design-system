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

## Release handoff — 2026-12-29

See Phase 104 for 0.12.0. The maintainer has kept publishing and deployment on hold while local fixes continue. The 17 December notes below are historical.

P50-T6 now has nine runners, including Blazor, Android Compose and SwiftUI.
`bin/test-packed-clinical-transitions` also runs the suites against locally built packages.
Alpine.js ships static clinical snippets and Nunjucks renders these components on the server. Neither has an in-place client update.
HC-T6 step 3 needs a decision. An unavailable list hides its supplied entries on mobile while the web lists show them.

P12-T11 now has Blazor modules for the data grid, Kanban board and Gantt chart. The eight web calendars and Blazor now share the event placement rules. Alpine.js supports only single-day events.
The Svelte template split still needs a maintainer decision.

## Release handoff — 2026-12-30

0.13.0 (tag `v0.13.0`) and then patch versions of 85 npm packages are on npm `latest`, with the NuGet packages; the docs
site is deployed. Not released: the themes' resize-handle fix and the Solid data grid's column-width store (their
changelogs say Unreleased). Held: the two MAUI packages (first publish by hand).

**P99-T9 is complete (2026-12-29).** All 221 packages (`shared/`, all 18 Vitest/Blazor headless and identifier catalogs,
and all 202 helper packages across every framework) are measured and floored in `coverage-floor.tsv`, `docs/coverage.md`,
and `.github/workflows/ci.yml` (96.0% line coverage overall; `html-headless` and `html-headless-identifiers` are static
HTML snippets verified by WebdriverIO rather than Vitest).

**Remaining work for the next session:**

- **Release / maintainer-gated:** 0.13.0 and the patch releases are on npm `latest` (2026-12-30). Export Swift 0.3.1
  (`P104-T4` after green `bin/ci --full`); decide
  `HC-T6` step 3 (mobile vs. web unavailable list entries), `P12-T11` (Svelte DataGrid template split), `P96-T59`
  (compositions package), and `P99-T8` (`ageParts` end-of-month clinical rule).
- **Ready backlog (no maintainer decision needed):** `P95-T3` (Te Reo Māori `mi-001` draft label pack), `P95-T14`
  (editor-family themes), `P95-T15` (`--lily-theme-family` light/dark pair support), `P74-T1` / `P102` (remaining dependency migrations), and human-assisted checks
  (`P103-T4` NestNav assistive-tech focus check, `P39-T3` IME browser exercise, screen-reader matrix sessions).

## Work in progress handoff — 2026-12-17

Nothing is half-edited: every change is committed and pushed to GitHub, GitLab and the codefloe.com mirror.

**Released 2026-12-17, npm `latest`:** `@lilydesignsystem/svelte-headless` 0.22.0 (publish run 50170876191) and
`@lilydesignsystem/themes` 0.15.0 (run 50170883206), both from `9afc4daacf` after CI run 50163014817 passed, with provenance.
This is the release the Roadmaps project was waiting for (P96-T3's theme tiers). Roadmaps' own reports were written against
svelte-headless 0.15.0; the Roadmaps repository is not cloned here, so what it pins now is unchecked.

**Done this session:** P50-T6's Angular runner (`lily-design-system-angular-headless/components/clinical-transitions.spec.ts`),
six runtimes now; the generated healthcare requirements table and the hazard log's evidence name Angular.

**CodeFloe replaced Codeberg (2026-12-23).** The Forgejo mirror is `git@codefloe.com:LilyDesignSystem/lily-design-system.git`; the
Codeberg repositories no longer answer ("Cannot find repository"). Confirm each mirror with `git ls-remote` after a push. Open, for the maintainer: create
`LilyDesignSystem/lilydesignsystem.github.io` on CodeFloe, then add it to the `github-pages` push URLs.

**Next, for an agent:**

1. P50-T6, the rest: runners for Blazor (a C# reading of the table), Alpine.js, the Nunjucks client script, Swift and Kotlin; then
   running the table against the packed packages rather than source.
2. P12-T11, the Blazor port of the grid rules (C#, no shared code).

**Waiting for the maintainer:**

- **Other releases.** Only svelte-headless and themes went out on 2026-12-17; the other catalogs and the helpers carry unreleased
  changes (see each package's CHANGELOG). Each helper release wants a CHANGELOG line.
- **Deprecations** listed on 2026-12-14 for the old faulty `latest` headless versions (needs `npm login`): check
  `npm view {package} dist-tags` first; several `latest` tags have moved on since.
- **Decide** whether to split the Svelte data grid's template into sub-components (the rest of P12-T11), and P96-T59 (the
  compositions as a package) before a release Roadmaps adopts.
- The tasks marked as needing a person or a release stay as they are (P44-T2, P48-T14b, P66-T3, P67-T7, P68-T2).

**Backlog:** P77-T2 (sortable label-pack section), P78-T4, P78-T7.

## Archived phases

Phases whose every task is done are kept word for word in [tasks-archive.md](tasks-archive.md) (moved 2026-12-03, P48-T17): Phases 1, 2, 3, 4, 5, 6, 7, 13, 14, 15, 17, 18, 19, 20, 21, 26, 27, 28, 30, 31, 33, 36, 37, 40, 42, 46, 47, 54, 57, 58, 59, 61. A task's number does not change when its phase moves.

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
      (`spec/national-identifiers/national-person-identifiers.tsv`) past its current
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
  - [x] Add all 12 rows to `spec/national-identifiers/national-person-identifiers.tsv`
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
  - [x] Add all 12 rows to `spec/national-identifiers/national-person-identifiers.tsv`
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
- [x] **P12-T10 Decide on `@lilydesignsystem/core`** _(Done 2026-12-30: adopted by the maintainer; the package is built, held until its first publish. P107-T14 moves the helpers.)_ (maintainer decision; `spec/headless-improvements` Tier 2.2). The
      pure modules are copied into up to 39 packages each; a fix ships only when every package is re-released. Decide
      between a published zero-dependency core package and keeping `bin/sync-shared-modules`.
      Verify: decision recorded in `spec/headless-improvements/index.md` § Status.
- [ ] **P12-T11 Move non-rendering logic out of the big helper components.** _(2026-12-06, step 1: `shared/data-grid-pipeline.ts`
      (column order, filter, multi-key sort, paging, roving clamp, windowing, scroll-to-reveal), 36 tests at 100%; the Svelte `DataGrid` uses it
      (2,396 to 2,319 lines, its 294 tests unchanged). The other eight catalogs adopt it by copying it in, then `bin/sync-shared-modules`
      keeps it current. Step 2: the types moved to `data-grid-types.ts`, and `shared/data-grid-state.ts` (sort toggling, selection, column move, width clamp, pinned offset), 18 tests at 100%; `DataGrid.svelte` is now 1,927 lines, 312 tests green. Step 3: `shared/data-grid-editing.ts` and `shared/data-grid-export.ts`, 25 tests at 100%; `DataGrid.svelte` is 1,854 lines, 337 tests green. Step 4: `shared/data-grid-cells.ts` (widgets in cells) and `shared/data-grid-view-state.ts` (the saved view), 10 tests at 100%; 1,808 lines, 347 tests and 15 browser tests green. What is left in the script is the component's own state and event glue; getting under 1,000 now needs the 777-line template split into sub-components, which changes the package's files and is worth a maintainer's yes first. 2026-12-06: the React grid uses the same six modules (2,592 lines to 2,367; 341 tests). 2026-12-07: the Vue grid too (2,628 lines to 2,393; 337 tests). The Angular grid too (2,353 lines to 2,103; 209 specs; its runner takes `*.spec.ts` only, so the module tests run in `shared/`). The Solid grid too (2,732 lines to 2,487; 342 tests); it showed that `windowItems` read the roving row and scroll position even without virtualisation, which rebuilt Solid's rows and lost focus, so both are now getters, with a test. The Web Components, HTML and Nunjucks grids too (one element in three packages; 2,750 lines to 2,526; 206, 206 and 256 tests). Alpine, a much smaller grid, keeps its own sort and selection model (adopting the shared rules would change its behaviour), but reading it found a defect: after a filter removed the active row no cell was tabbable (§8.20). It now uses `clampRoving`, with two tests that failed first. Left: Blazor, which needs its own C# port.)_ _(2026-12-08, the kanban board, step 1: `shared/kanban-board-layout.ts` (optimistic moves, cards by column, the filtered and searched view, swimlane cells, the row and lane layout, windowing and scroll-to-reveal, the move rules: lane change, allowed columns, `canMove`, the strict WIP limit, move targets, the moving group, column reorder and the undo stack), 20 tests at 100%; `KanbanBoard.svelte` uses it (2,009 lines to 1949; its 199 tests unchanged). The other catalogs adopt it by copying it in. The React board (2,301 lines to 2,243; 195 tests), the Vue board (2,130 to 2,079; 190) and the Solid board (2,555 to 2,489; 195) use it too, the same day. The Angular board (2,089 to 2,025; 145 specs; the module's tests are copied as `kanban-board-layout.spec.ts`, since its runner takes `*.spec.ts`) and the HTML board, from which the Web Components board is generated (HTML 167 tests, Web Components 2,884 lines to 2,844 and 165 tests; the reviewed HTML-to-Web Components patch regenerated, its differences unchanged), the same day. Nunjucks' board is its own client script without this code. 2026-12-09: the Alpine board (299 lines) keeps its own model, as the Alpine grid does: it has no lanes, selection, `allowedColumns`, column reorder, undo or windowing, and its `accepts` treats a card's own column as no target, where the shared `isMoveRefused` reads staying put as not refused, so adopting the module would change what its drop and menu states show. Read for defects against the shared move rules (strict WIP count, `canMove` on drag and keyboard, the blocked announcement, the cursor following a moved card); none found. Left: Blazor, which needs its own C# port.)_ _(2026-12-09, the Gantt chart, step 1: `shared/gantt-chart-layout.ts` (UTC civil-date arithmetic, columns, the hierarchy and parents' derived spans, search and filter with ancestors, marker, today, non-working and weekend flags per column, zoom steps, Alt+Arrow and drop moves, baseline variance, windowing and scroll-to-reveal), 22 tests at 100%; `GanttChart.svelte` uses it (1,777 lines to 1,559; its 263 tests unchanged). The React chart (2,016 lines to 1,818; 255 tests) and the Vue chart (1,964 to 1,764; 253 tests; its exported `generateColumns` keeps its third argument, now unused, so existing calls still type-check) use it too, and so does the Solid chart (2,189 to 1,982; 255 tests; the windowing reads its scroll position and tab stop through getters, as before), and the Angular chart (1,825 to 1,615; 167 tests; the module's test is copied in as `gantt-chart-layout.spec.ts`, mapped in `bin/sync-shared-modules`, because Angular runs only `*.spec.ts`). The HTML chart (2,351 to 2,173; 213 tests) and the Web Components chart generated from it (2,378 to 2,188; 211 tests; its reviewed patch in `bin/sync-web-components-helpers.patches/gantt-chart/` re-based on the new source by a three-way merge) use it too. So does the Nunjucks client (1,823 to 1,729; 248 tests): its rows are rendered by the macro, so it uses the date arithmetic, columns, parents' spans, column flags, zoom, moves and windowing, and keeps its own DOM-based search and collapse. Left: Blazor, which would need a C# port.)_ `DataGrid.svelte` 1,843 lines,
      `KanbanBoard.svelte` 1,496, `GanttChart.svelte` 1,304, `CalendarView.svelte` 1,179. Extract sorting, filtering,
      selection, column state and windowing into tested pure modules in `shared/` (as `grid-navigation.ts` was), Svelte
      first, then each port.
      Verify: each Svelte component under ~1,000 lines; new `shared/*.test.ts`; all helper suites green.
      _(2026-12-28, Blazor grid: `GridPipeline.cs` now handles column order, filtering, stable sorting, paging,
      windowing and scroll-to-reveal. A regression test first reproduced stale selection ids when only `RowId`
      changed. The grid now refreshes the ids independently of its cell cache. All 417 tests passed. The remaining
      grid state and editing logic, the Blazor board and chart and the Svelte template decision stay open.)_
      _(2026-12-29) The Blazor grid now uses `GridState.cs` for sorting, selection and columns and `GridEditing.cs`
      for drafts, parsing, comparisons and validation. Tests cover select-all scope, delayed callbacks, extreme
      comparer results, unchanged dates and links, and changes to person lists while editing or undoing.
      Kanban, Gantt and calendar now share regression tests for typed dates. All 443 grid, 130 board, 167 chart
      and 113 calendar tests passed.
      _(2026-12-29)_ Blazor now uses `KanbanLayout.cs` for the board view and windowing and `KanbanMoves.cs`
      for move rules. The board keeps a tab stop after a search, and notices a reused selection list. A regression
      test caught double counting during async moves into a strict column in Svelte, Vue, Angular, HTML,
      Web Components and Blazor. All six now determine which cards fit before starting moves. React and Solid
      already passed that case.
      _(2026-12-29)_ Blazor uses `GanttLayout.cs` for the task tree, search, filtering, sibling order and windowing,
      and `GanttTimeline.cs` for columns, markers, zoom and moves. Search reveals collapsed matches and keeps
      their ancestors. Visible exports follow the displayed order and all-task exports keep the full tree.
      Moving an off-chart edge by keyboard could jump to the first column. The fix covers Blazor and all
      eight web ports. The shared layout passed 23 tests at 100% coverage and the eight web chart suites
      passed 2,485 tests. Blazor passed 183 chart tests.
      _(2026-12-29)_ The Svelte calendar uses `shared/calendar-layout.ts` for event placement, agenda days,
      marked ranges and export rows. Rendering clips long events to the shown days, including month padding.
      Invalid dates no longer stall the event or agenda loop. Six shared tests passed at 100% coverage, along
      with the 231 Svelte calendar tests, type check and package build.
      _(2026-12-29)_ React, Solid, Vue, Angular, HTML, Web Components and Nunjucks now use the same calendar
      layout as Svelte. All eight shared tests passed at 100% coverage. The web calendar suites passed 1,732
      tests. All eight packages passed type checks and builds. Blazor uses `CalendarLayout.cs` to remove the
      10,000-day cutoff and handle invalid events, custom search, filters and lists changed in place.
      All 121 Blazor calendar tests passed. Alpine.js only matches single dates. The Svelte template split
      still needs a maintainer decision.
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
- [x] **P22-T13 Decide token-only themes on `[data-theme]` with one shared component sheet (maintainer decision).** _(Done 2026-12-30: adopted by the maintainer. `components.css` and 68 `{theme}/theme.css` files beside the full themes, nested themes included; six themes keep rules of their own and stay full files. [spec/theme](spec/theme/index.md). Waits for a themes release.)_ daisyUI 1. Largest item: splits all 63 themes (component section is byte-identical across them), enables nested themes and a mode axis (Bootstrap 2b). Test the listed risks first (`color-scheme` on a subtree, default cascade, anchor-positioned popups, `bin/sync` copies); keep a standalone build for one minor release.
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
- [x] **P22-T25 Document behaviour defaults as props.** ShardsUI 3. Every behavioural option and its default, or "fixed", in each interactive component's `AGENTS.md`.
      Verify: `bin/generate-api-docs` fails when a keyboard section mentions wrapping, closing or delay without a Props entry.
      _(2026-12-05: done for the 51 components whose Keyboard section mentions wrapping, closing or delay: each has a
      `Wrapping`, `Closing` or `Delay` line under Props, saying "fixed" or naming the prop and its default, read from the
      Svelte source; `bin/generate-api-docs` fails without one (tried by removing one, and by naming a prop that does not
      exist). Type-ahead reset times that no Keyboard section mentions are listed only for `file-tree`. It found P65-T30.)_
- [ ] **P22-T26 Published positioning variables.** ShardsUI 4. Custom properties per popup component, only where the component already computes the value.
      Verify: A test per component reads the documented properties.
- [x] **P22-T27 Recipes layer.** coss 1. `recipes/{slug}/{name}.html` with front matter; the 15 "Field with X" patterns first (also P22-T9); a Recipes section per component page and a `/recipes` index.
      Verify: `bin/check-recipes` passes. _(2026-11-21: the layer and its check are built: 16 recipes in [recipes/](recipes/index.md) (coss names 16 Field examples, counting the complete form), 13 under `field/` and one each under `checkbox-group/`, `radio-group/` and `form/`, and `bin/check-recipes` in `bin/test`, shown to fail on an unknown slug, an unnamed control, a hidden description, a dangling id, an unclosed tag and a foreign class. The `/recipes` site index followed the same day.)_ _(2026-11-21: each component page now lists the recipes that use it, in its generated canonical-contract section, and its `/r/{slug}.json` manifest has a `recipes` array; `bin/generate-api-docs` reads the front matter, so a new recipe appears on every page it names. And the site has a `/recipes/` index with its `/recipes.md` twin, generated by the same script and drift-checked, listing each recipe with its components, tags, source link and markup; `tests/recipes.spec.ts` checks it lists every recipe and its content passes axe.)_
- [ ] **P22-T28 Decide where to publish the skills (maintainer decision).** coss 4. Which registries; the two entry skills first; listing is outward-facing and hard to retract, so a go-ahead per registry.
      Verify: The install snippet in each skill's `index.md` matches the root `llms.txt`.
- [ ] **P22-T29 Chat composed page.** coss 6. `/chat-interface` in every example app: a conversation, a streaming reply, a failing tool call, the composer with stop; scripted content only. _(2026-12-03: the SvelteKit reference. An invented conversation in `ChatNav`/`ChatList`/`ChatMessage`; an earlier `opening_hours` tool call that failed, open, with its input and its error as an alert; each reply streams a word at a time inside `StreamingText` (busy while it moves, announced once when it settles); `ChatComposer` sends on Enter, keeps Shift+Enter for a new line, and becomes Stop while a reply streams, and Stop keeps the words that arrived and says the reply was stopped. `e2e/chat-interface.spec.ts`, keyboard only, on Playwright's clock, in three engines (WebKit reaches Stop with Alt+Tab, as Safari does), with axe before, during and after a reply and at 320px; it fails when Stop does nothing or the stream is never busy. React, Vue, Angular, HTML, Nunjucks and Blazor the same day (Blazor's stream runs on the server, so its spec waits in real time), with the same spec (HTML's page script supplies the composer behaviour the markup-only catalog leaves to the page). Solid waits for a release: porting it found that the Solid `ChatComposer` never stopped a reply that began after its first render (an event handler chosen by `busy` when rendered), fixed in `solid-headless` (Unreleased, `7ee84b1fd`), and the example app takes the published package; the page is the React one with signals, `For` passing each item itself and no ready flag (the app renders on the client). Open: Solid, HTML, Nunjucks and Blazor; Swift and Kotlin first need the chat components themselves (`mobile/components-mobile.tsv` marks `chat-message`, `streaming-text`, `tool-call` and `chat-composer` as Lily-built, and neither package has them yet).)_ _(2026-12-04: the Alpine examples app has it too (`01e183991`), as an Alpine component with the Nunjucks spec. The same day the
      Alpine app gained every composed page the Nunjucks app has (18 composed pages and 13 older demonstrations, each with a spec of its own or the
      Nunjucks one) except `/pickers/`, which exists for the share and date-time picker helpers and has no Alpine edition of either;
      `test/names.test.js` now fails when a page's `Alpine.data` name repeats a plugin's. Open now: Solid, waiting for the
      `solid-headless` release with `7ee84b1fd` (redo its page from the React one); Swift and Kotlin, which first need the chat
      components; and MAUI, on hold with the other MAUI composed pages (P56-T6).)_ _(2026-12-08: Solid done, on the published
      `solid-headless` 0.7.0, which has `7ee84b1fd`: the React page with signals, no ready flag, and the React spec, in three
      engines and in the axe sweep (591 pass); its Stop test fails when Stop does nothing. Open now: Swift and Kotlin (the chat
      components first) and MAUI (P56-T6).)_ _(2026-12-08: Swift and Kotlin done. The chat components in LilyUI and
      lily-compose on the web contract: `StreamingText` is announced once, politely, when it settles (Swift posts the
      announcement; Compose is no live region and reads its label alone while streaming, then a polite live region with its
      words), `ToolCallError` is an assertive alert, and `ChatComposer`'s one button sends or stops, disabled not hidden. A
      hardware Return sends and Shift+Return breaks the line; the on-screen keyboard's Return breaks the line, as in the
      platforms' messaging apps. SwiftUI reports no input-method composition, so an Enter that confirms one is Compose's
      check only; that and what VoiceOver and TalkBack say need a device. A `chat-interface` screen in both example apps
      runs the web page's scripted conversation, its model tested without a clock and, in Compose, Send and Stop pressed
      under a paused clock. Each new rule's test fails with the rule removed. Open: MAUI (P56-T6).)_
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
- [x] **P24-T6 A clean-room mode.** `bin/ci --clean` runs the full gate in a fresh `git worktree` of `HEAD` with nothing carried over, and the Linux jobs in a container with `--platform linux/amd64`. _(2026-11-04: a worktree of `main` without the site's dependencies failed `bin/test` at `bin/generate-site-pages` with `MODULE_NOT_FOUND`, which a normal checkout hides.)_
      Verify: the clean run fails on a dependency missing from a lockfile that a normal run does not notice. _(2026-11-21: the worktree half is built. `bin/ci --clean [mode]` takes any mode and removes its worktree on any exit. The first runs found no lockfile gap, two misleading `bin/test` messages (fixed) and an Alpine step that made `--fast` need an install (now skipped without one); see [spec/local-ci](spec/local-ci/index.md#6-a-clean-room-mode). 2026-12-26: the container half is built and verified: root `Containerfile` (`ci` and `ci-browsers` targets) and `.containerignore`, `bin/ci --clean --container` / `bin/ci --container` with `--platform linux/amd64` default, read-only `/host-git:ro` clone at `HEAD`, regression tests in `bin/ci.test`, live Podman `linux/amd64` `--smoke` and `--job shared-tests` (130/130 files, 3,105 passed) green, and a scratch missing-dependency bite test exiting `0` in the warm outer checkout and `1` (`ERR_MODULE_NOT_FOUND`) inside the container. See [spec/containerization-with-podman](spec/containerization-with-podman/index.md).)_
- [ ] **P24-T7 Trial `act` on one job.** Run `verify` and one Playwright job with `act` (not installed); record what does not work and what the arm64 versus amd64 images change. Reported gaps (concurrency, parts of the `github` context, `workflow_dispatch` inputs, service containers) are from secondary sources and unverified. Not a gate.
      Verify: the notes in `spec/local-ci` list each failure with its job.
- [ ] **P24-T8 Trial a Forgejo runner with the unchanged `ci.yml`.** Register a Forgejo Actions runner on the Mac or a small VM against CodeFloe (the mirror moved from Codeberg 2026-12-23) and run one job from the same file.
      Verify: one job runs green on the Forgejo runner, or the notes name why it cannot.
- [ ] **P24-T9 Decide on a second forge's CI.** _(Maintainer decision.)_ Options (written for Codeberg; what CI CodeFloe offers is unchecked): Woodpecker on Codeberg by request form (hosted, "as-is and might break at any time", `linux/amd64` only), Forgejo Actions on your own runner (T8), a self-hosted GitHub runner, or none. A self-hosted runner on this public repository must run only `push` on `main`, never pull requests from forks. GitLab's open source program and the postponed GitHub self-hosted fee are unverified for 2026.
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
- [x] **P41-T9 Use the picker names in the apps.** _(2026-12-08: the eight web example apps with header pickers (SvelteKit, Next.js, Nuxt, Solid, Angular, Nunjucks, HTML, Blazor) now name them from the English pack's `pickers` section (Themes, Locales, Text Sizes) instead of "Choose a theme", "Choose a language" and "Text size": a `picker-names` module (or Eleventy data file, or `LocaleTranslations.PickerLabels("en-001")` in Blazor) throws on a missing name, never filling it. The HTML pages are static, so they hold the pack's words and `e2e/picker-names.spec.ts` fails when a page differs from the pack (seen to fail with one page changed). The apps' text is English, so the names stay English when the locale picker changes language. Alpine has no header pickers. The docs site's demo shells follow: the English health-care and EMR shells take the English pack's names through `englishPickerName`, and `/demo/svelte/` takes the chosen language's pack, its own words filling a key the pack lacks; `tests/picker-names.spec.ts` covers all three. Only the native-speaker review of the 63 draft sets is left, which needs a person.)_ _(2026-12-08: no longer blocked: the published `locale-translations` 0.7.0 (and the framework packages, 0.7.0) carry `pickerBarLabels`, `shareLabels` and the `pickers` section in every pack.)_ Docs site done 2026-11-23: the header's picker bar reads its names (and the share picker's copy words) from the language's label pack through `src/lib/picker-labels.ts`, with the site's own words filling a key the pack lacks; `tests/picker-names.spec.ts`. English becomes the pack's Themes / Locales / Text Sizes, as you chose. The demo shells (`HealthShell`, `EmrShell`, `DemoApp`) and the example apps still write theirs by hand. Original: 2026-11-22: the Nunjucks "helper" is not needed (`pickerBarLabels` and `shareLabels` are re-exported by the Nunjucks locale-translations package and their keys are the macros' own; documented there, and `picker-bar.packs.test.ts` renders the macro with six packs); C# `SortThemes` is done (P41-T7). Blocked on a release: the docs site and the example apps depend on the published `locale-translations` 0.5.0, which has no `pickers` section, so they cannot call `pickerBarLabels` until a 0.6.0 is published (a publish needs approval). Original description: The `pickers` section is in all 64 packs and loaded in TypeScript and Blazor
      (2026-11-21, [spec/label-packs](spec/label-packs/index.md#picker-names-added-2026-11-21)). Still to do: a Nunjucks macro
      helper (`nunjucksLabelsFor` does not cover pickers), the docs site and the example apps using `pickerBarLabels(pack)` and
      `shareLabels(pack)` instead of their hand-written labels, native-speaker review of the 63 draft sets (the nouns are plural
      on purpose; "Locales" is "Languages" in other languages), and the C# twin of `sortThemes` from P41-T7.
      Verify: the site's picker bar reads its labels from a pack in every language it offers; `bin/check-label-packs` and the
      locale specs pass.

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
      _(2026-12-03: `edit-history` added (20 cases: recording ends the redo chain and keeps the newest within the limit, undo and redo
      move one record between the stacks or nothing, and which key presses are undo or redo), ported to Swift (`EditHistory`, generic
      over the value) and Kotlin (commonMain); each runner fails with Shift+Ctrl+Y read as redo. 231 vectors. Still to add:
      filter-model, calendar-system, zones, intl-labels.)_
      _(2026-12-05: `zones`' locale-independent half added (43 cases: `formatOffset`, `offsetMinutes`, `isDaylightTime`, with
      half and three-quarter hour offsets, Lord Howe's half-hour daylight time, Dublin and an unknown id), ported to Swift
      (`Zones.swift`) and Kotlin (`Zones.kt`, platform lookups in `jvmMain`); both runners fail when the daylight comparison
      is reversed. 405 vectors in all. Still to add: filter-model, calendar-system, intl-labels.)_
      _(2026-12-05: `filter-model`, `calendar-system` and `intl-labels` still have no vectors, and no Swift or Kotlin
      source uses them or an equivalent. This task is for modules a mobile package uses, so add each with its first port.)_
- [ ] **P43-T4 Identifier validation, written for the first time.** Corrected 2026-11-22: there
      are no validators to move. The 94 web identifier inputs validate nothing beyond the browser: 5 carry an HTML `pattern`
      (Ireland IHI, France NIR, UK NHS number, Northern Ireland H&C number, US SSN), the rest none, and no catalog computes a check
      digit. `spec/national-identifiers/national-person-identifiers.tsv` describes one in prose for 63 identifiers (Modulus-11, Modulus-97, Luhn,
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
- [x] **P43-T7 Checked arithmetic in the shared modules: no fallback for invalid input (2026-11-22).** _(Numbered P43-T6 until 2026-12-03, the same number as the label packs task; a "P43-T6" about checked arithmetic from before then means this task.)_ An input outside its valid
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
      _(2026-12-05: the high-contrast pair (`lightHighContrast`, `darkHighContrast`, from the web's `light-high-contrast` and
      `dark-high-contrast` tokens) is generated for Swift, Kotlin and MAUI, eight themes in all, with every colour pair and
      the link tested at 7:1 in all three. An app chooses them itself: nothing follows the system's contrast setting yet.)_
- [ ] **P43-T6 Label packs as mobile resources.** A copy of `shared/label-packs/*.json` in each mobile package's resources,
      kept by `bin/sync-shared-modules`, with a loader in Swift and Kotlin; optionally generated `.xcstrings` and `strings.xml`.
      A key a pack lacks stays unset, never another language.
      Verify: `bin/sync-shared-modules --check` passes; `bin/check-label-packs` covers the mobile helpers' keys.
      _(2026-12-03: the 64 packs are in Swift `LilyCore` (bundle resource `LabelPacks`) and Kotlin `lily-core` (JVM resources), kept by `bin/sync-shared-modules` (which also removes a pack that leaves `shared/`), with `LabelPack.load(locale)` and `string(path…)` in both: no pack or no key gives nil/null, never another language, and a malformed locale throws. Four tests in each language, each proved to fail without the locale check. Open: the optional `.xcstrings` and `strings.xml`, and the label-pack check over the mobile helpers' keys once there are mobile helpers.)_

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
      _(2026-12-28: Linux run and now in CI (`bin/ci --job swift-linux`): all 52 `LilyCore` tests, every vector file read,
      pass on Swift 6.3.3. `LabelPack.locales` did not compile there and now lists the resource folder itself; the manifest
      offers only `LilyCore` on Linux, the other products being SwiftUI.)_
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
      _(2026-12-03, the identifiers begin: `shared/vectors/national-identifiers.json` (16 cases, `stripSeparators` and
      `validateNhsNumber`, ASCII digits only) replayed against the TypeScript, and the NHS number validator ported to Swift `LilyCore`
      and Kotlin `lily-core`, each vector runner failing when a full-width digit counts as a digit. Then the same day the `LilyIdentifiers`
      product: `EnglandNationalHealthServiceNumberInput` (number pad; autocorrection, capitalisation and autofill off; privacy
      sensitive; its `IdentifierInputTraits` asserted in a test) and `EnglandNationalHealthServiceNumberView` (spelled out a
      character at a time, its separators as pauses), neither validating; four tests, failing when autocorrection is on, and an
      iOS Simulator build. Next: the other validators and their inputs and views, family by family, and the same in Kotlin.)_
      _(2026-12-03, the hand-ported validators were reverted: 32 further validators had been copied into Swift `LilyCore` and Kotlin
      `lily-core`, but every national identifier is already a generated package in 15 languages, Swift and Kotlin included, in
      publicprojects-io/identifiers, built from Lily's vectors. Lily keeps the NHS number validator and its input and view, and will
      depend on those packages for the rest when the maintainer asks for the switch. The inputs and views remain Lily's work.)_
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
      each component's accessibility tree, the Dynamic Type clipping sweep, composed screens.)_ _(2026-12-08: the catalog had
      fallen behind the package. `rail-nav` and `nest-nav` (P66-T4) now have worked examples, in Swift and Kotlin alike.
      Still without one: `date-field`, `quantity-input`, `repeatable-fieldset` and `step-list` (and `disclosure` in Kotlin);
      the "every shipped component" test lists slugs by hand, so it did not notice. Next: the four, then make the test compare
      with the package's own list.)_ _(2026-12-08, later: done. `date-field`, `quantity-input`, `repeatable-fieldset` and
      `step-list` in both catalogs, and in Kotlin `disclosure` and the two NHS number components, which the new check found.
      Each catalog now has a test that reads its package's sources (Swift: every `public struct …: View` in `LilyUI`; Kotlin:
      every capitalised `@Composable public fun` in `lily-compose`) and fails when one is used in no example's code; the
      Swift one fails with "no example uses [StepList]" when that example's code is renamed. Found on the way: `lily-compose-examples`
      lint failed on six `java.time` calls in `MoreScreens.kt` and `PatientScreens.kt` that need API 26 while `minSdk` is
      24, so those screens would crash on Android 7. Fixed the same day with `java.text` (strict, UTC), no new dependency; lint
      has 0 errors, and a test that an impossible date (30 February) or month (13) is still an error fails on a lenient parse.)_
      _(2026-12-28: the catalog audit on the iPhone 18 Pro (iOS 27.2) and iPhone 17 Pro (iOS 26.1) simulators
      reports possible clipping of `UISearchBarTextField` at larger Dynamic Type sizes. The original example
      app also failed on iOS 27.2. Showing the search drawer and shortening the prompt independently failed
      to clear the report. Separate search field screenshots showed the entire original prompt at both
      `accessibility3` and `accessibility5` on both simulators. The audit still fails. No exclusions added.)_
- [x] **P44-T6 Publish through an export repository.** Done 2026-11-23: `bin/publish-swift` and `make publish-swift TAG=…` (subtree split, a never-moved tag, the receipt gate), the `LilyDesignSystem/lily-design-system-swift` repository and tag 0.1.0; a fresh SwiftPM project resolved the tag and built. The GitHub export only: the Codeberg and GitLab mirrors need repositories created there. Original: `make publish-swift` pushes the package subtree to a read-only
      `lily-design-system-swift` repository and tags it; record why in [monorepo-github-pages](spec/monorepo-github-pages/index.md)
      (SwiftPM needs `Package.swift` at a repository root). Ask before the first push.
      Verify: a fresh Xcode project adds the package from the tag and builds.
- [ ] **P44-T7 Skill, docs and `bin/ci`.** `lily-design-system-swift-skill`; a Swift tab in shipped components' usage on the
      docs site; `bin/ci --job swift`; Apple columns in `docs/screen-reader-matrix.md` (VoiceOver, Voice Control, Switch
      Control, Full Keyboard Access).
      Verify: `bin/ci --job swift` passes locally; the skill passes the skill checks in `bin/test`.
      _(2026-12-28, progress: `bin/ci --job swift` and `--job kotlin`, run by `.github/workflows/mobile.yml` when those
      packages or `shared/vectors` and `shared/label-packs` change. No workflow had run either toolchain, and the Kotlin
      line floor had fallen to 87.9% unseen. Restored to 100%: each example screen is now driven through its own controls,
      which found that after a new session the first "Stay signed in" was never answered (fixed; Swift now binds a reply to
      the session that asked). Still to do: the skill, the docs-site tab and the screen-reader columns.)_
      _(2026-12-28: `lily-design-system-swift-skill` added, its sample compiled against `main` and release 0.3.0. Still to do:
      the docs-site tab and the screen-reader columns.)_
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
      _(2026-12-03, the identifiers begin, as on Swift: `EnglandNationalHealthServiceNumberInput` (a number keyboard, nothing corrected or
      capitalised, no autofill content type; the options are `IdentifierInputs.digits`, a value the test asserts) and
      `EnglandNationalHealthServiceNumberView`, whose spoken form `spokenIdentifier` gives each digit with a pause between the
      groups ("9 4 3, 4 7 6, 5 9 1 9"), since Compose has no spell-out-characters setting. Neither validates; the app calls
      lily-core's `validateNhsNumber`. Three Robolectric tests, failing when autocorrection is on. Next: the other validators.)_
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
      _(2026-12-28: `bin/ci --job kotlin` passes and runs in CI; `lily-design-system-kotlin-skill` added, its sample compiled
      against the modules. Still to do: the docs-site tab, `--job kotlin-emulator` and the screen-reader columns.)_
- [ ] **P45-T8 Helpers and Compose Multiplatform.** `ThemePicker` (DataStore), `TimeZonePicker`, a thin per-app language
      helper over `LocaleManager`, and a `ColorPicker` (Compose has none). Run one `lily-compose` screen under Compose
      Multiplatform on iOS with VoiceOver and record the result; it is a bonus, not the Apple product.
      Verify: tests per clause; the CMP result recorded in the Android topic.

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
- [x] **P48-T14b Other pickers store their starting value on a first visit.** Found 2026-11-28 by P48-T14: before any choice, the HTML example app's text-size and locale pickers write `lily-text-size` and `lily-locale` to `localStorage`, and the Svelte reference does the same (`applySize` stores on the first apply). The theme picker stores nothing until a choice (`keepChoice`). Decide whether the text-size, locale, motion and time-zone pickers should match it in all eight catalogs (a behaviour change, released with a note); Verify: the same first-visit check in each example app, for every picker in its header. _(Decided by the maintainer 2026-11-29: yes, all match the theme picker. Svelte done the same day: each stores through a `keepChoice` that treats the starting value as kept, with a first-visit test in each package, proved to fail on the old code; React, Solid and Vue the same day, the same way (12 packages, each type-checked, the test proved to fail on the old React locale, Vue motion and Solid time-zone pickers). Angular, HTML, Web Components (regenerated from HTML; eight reviewed patches re-anchored to the moved lines) and Nunjucks the same day, the test proved to fail on the old Angular text-size, HTML locale and Nunjucks text-size pickers; the HTML example app's picker scripts rebuilt by `bin/sync`. Blazor last (the apply script carries the storage key only when the value differs from the kept one; a bUnit test, proved to fail on the old text-size picker, finds no `localStorage.setItem` before a choice). The HTML example app, whose pickers `bin/sync` builds from the catalog, checks it in a browser (`e2e/pickers-first-visit.spec.ts`: no `lily-*` key on a first visit, one after choosing a text size, restored on reload; fails on the scripts from before the change). Open: the same check in the other eight example apps, after a release of the pickers.)_ _(2026-12-08: released under `next`, prepared: text-size, locale, motion and time-zone pickers in the eight npm catalogs and the four Blazor ones (36 packages, each a minor; dry-run of all 36 passes; `bin/verify-published` misses exactly these 36). The picker-bars accept both minors (`^0.3.0 || ^0.4.0`) so their lockfiles stay green before the publish; after it, narrow them and release the picker-bars, then check the other eight example apps.)_ _(2026-12-30: checked. `e2e/pickers-first-visit.spec.ts` now runs in every example app with header pickers (Angular, React Next, Solid, SvelteKit, Vue Nuxt, Nunjucks and Blazor, beside HTML; Alpine has none). An old local Angular install, locale picker 0.3.3, failed it by storing `lily-locale` and `lily-text-size`.)_

### Releases and docs

- [x] **P48-T15 A release in dependency order (16, 17).** `bin/release` publishes the packages whose version is new, refreshes the
      dependants' lockfiles and waits for the registry between steps; `--only` in `bin/publish-headless`; a check that no
      lockfile disagrees with its `package.json`. Verify: a dry run of a theme-picker and picker-bar release.
      _(2026-11-25: `publish-helpers --only lily-design-system-themes` does nothing and exits 0, because no script publishes themes; an
      `--only` that matches no package must fail. `consumer-smoke` must refuse a checkout that already has installs. 2026-11-30: `--only` in `bin/publish-headless`, one npm or NuGet package by its directory, MAUI's two together; in both scripts an `--only` with no value, naming no package the script publishes (an Alpine helper too), or conflicting with `--npm-only` / `--nuget-only`, exits 2 before anything is built; `bin/test-publish-tag` checks each, and that one `--only` dry run publishes one package. Then `bin/check-lockfiles` (in `bin/test`): every importer of the 207 lockfiles has its `package.json`'s dependencies with the same specifier, or the lockfile's override (Angular examples pins `vite` 8.3.5 on purpose); all agree, and a changed range or an added dependency fails it. Then `consumer-smoke` refuses, before any install, a checkout where any of its 156 target projects already has `node_modules` (it deletes them when done), even with `LILY_CI_ALLOW_CONSUMER_SMOKE=1`; checked here with a failing stand-in `npm` on the PATH, so a wrong guard could not wipe this tree. Done 2026-11-30 with `bin/release`: the npm packages whose version is not on npm, in dependency order, each through its own script's `--only`; `--plan`, a dry run by default, `--publish` waiting for the registry and refreshing dependants' lockfiles; packages recorded as not yet published held with their reason. The verify: a dry run of `svelte-theme-picker` and `svelte-picker-bar` ran both scripts in order; `bin/release --plan` over all 196 finds none waiting but the six held Alpine helpers. `bin/release.test` in `bin/test`, which fails when the ordering is removed.)_
- [x] **P48-T16 A changelog for every published version (18).** A section per version, or a recorded reason for a stub. _(Done 2026-11-28: 42 npm and 4 NuGet packages had the stub at a published version; each now has a section for it, dated from the registry, and names its earlier versions as recorded only in the root changelog. `bin/check-package-metadata` fails on a version with no section; the seven not yet published (six Alpine helpers and MAUI) are listed with that reason, and leave the list with their first release.)_
      Verify: a check in `bin/check-package-metadata`.
- [x] **P48-T17 Generated counts, smaller files (19).** Counts in `spec/index.md` and `AGENTS/*.md` from the repository; finished
      phases of `tasks.md` to an archive; renumber the second Phase 43; `spec/index.md` under 40 KB, as the AGENTS files are.
      Verify: a `--check` in `bin/test`. _(2026-11-29, the counts: `bin/check-counts` (in `bin/test`) computes the components, core and national ones, themes, label packs and helper packages from the repository and fails on a stated count in `spec/index.md` or `AGENTS/*.md` that disagrees, unless a date just before it makes it a dated record. It found eight stale: 637 components, 164 national components (and 82 types), 63 themes three times, 175 helper packages; all fixed. Then `spec/index.md` from 95 KB to 59 KB, its Topics and Tooling tables made lists (Prettier padded every cell to the widest, 35 KB of spaces), no word changed. Then to 38 KB: §5's count history, §11.4's snapshots and §14.1's recent highlights moved to `spec/history/` word for word, the 18 lesson topics to a new `spec/lessons/index.md` (one line in Topics), and §9's list of scripts replaced by a pointer to `AGENTS/tools.md`, which lists every one and is loaded too; `bin/check-counts` now fails at 40 KB. Open: the archive of finished phases and the second Phase 43, both in `tasks.md`, which another session is editing. Done 2026-12-03: the second Phase 43 (national identifier validation) is Phase 63, with its references in the code, the list and the changelog; then the 32 phases whose every task was done moved word for word to `tasks-archive.md`, `tasks.md` from 689 KB to 430 KB, with an "Archived phases" list near the top and the eleven files that linked to a moved phase pointing at the archive.)_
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
      _(2026-12-09, first part: `shared/clinical-transitions.ts` holds ten transitions, HC-T1 to HC-T10 in the register (a result masked, withdrawn, corrected, replaced by another patient's, and its words gone blank four ways; a list with an entry told none known, and another patient's; an override reason after a new card, after it is no longer offered, and on the same card), each a mounted component given one complete set of props after another, with what it must and must not show in text and attributes. Runners in Svelte (rerender), React (rerender), Vue (reactive props and slot), Solid (a signal) and Web Components (attributes) apply each step through the framework's own update; all pass. Planted defects, each run in all five: a blank label taken for words (HC-T5 fails), no conflict found (HC-T6), the status read once at mount (HC-T1 and HC-T3; Vue and React also HC-T2, Web Components every transition, since its defect stops all updates) and one identity for every card (HC-T8). `bin/generate-clinical-transitions` publishes `spec/healthcare-ui/transitions.md` with each runtime's package and version; its `--check` is in `bin/test`. The worked hazard log's conflicting list (4) and stale reason (5) were already there; their evidence, and that of 2 and 6, now names the transitions. Left: runners for Blazor (a C# reading of the table), Alpine.js, the Nunjucks client script, Swift and Kotlin; and running against the packed packages rather than source. Open when saved: cspell flags "Nunjucks" in `bin/generate-clinical-transitions`, though the word is used throughout the repository; check whether the spell check covers `bin/` before rewording.)_ _(2026-12-17, Angular: `components/clinical-transitions.spec.ts` runs the table with `ComponentRef.setInput`, a prop a step leaves out set back to the input's own default, and a record list through a host whose signal holds the step and its projected entries; all ten pass. Planted defects: a blank label taken for words fails HC-T5, no conflict found HC-T6, the status read once at mount HC-T1 and HC-T2 (the plant froze the missing and withdrawn checks; the preliminary label still read the live status, so HC-T3 passed), and one identity for every card HC-T8. The shared table now reads `step.props["dismissLabel"]`, as Angular's `noPropertyAccessFromIndexSignature` requires. `bin/generate-clinical-transitions` lists six runtimes.)_
      _(2026-12-28, Blazor: bUnit runs all ten transitions on mounted components with parameter and child content updates.
      The generator exports the shared table as JSON, reads the Blazor package version and checks the fixture for drift.
      All ten passed. Four isolated mutations failed as expected. Blank words failed HC-T5, an ignored conflict HC-T6,
      status frozen on mount HC-T1 through HC-T3, and a constant card identity HC-T8. Seven runtimes now run the table.)_
      _(2026-12-28, Android: `ClinicalTransitionTest.kt` recomposes one mounted component per case under Robolectric.
      HC-T6 step 3 failed against the web expectation. The test records the existing mobile behavior for that step
      pending review. The other steps agree. Four isolated mutations failed as expected. Blank words failed HC-T5,
      a missed conflict HC-T6, status frozen on mount HC-T1 through HC-T3, and a shared card identity HC-T8.
      The Android build and `checkNoMaterial` passed. The generator checks the version, runner, case ids and JSON fixture.)_
      _(2026-12-28, local package checks: `bin/test-packed-clinical-transitions` runs the suites in isolated consumers.
      All ten tests passed for each of six npm tarballs, the Blazor NuGet package and the Android release AAR with
      its core JAR, including the Android exception above. These are local builds.)_
      _(2026-12-28, SwiftUI: all ten XCUITests passed against the local package and an isolated copy of its SwiftPM
      sources on iOS 27.2. They inspect the accessibility tree and observation style fields, operate the picker
      and verify the dismissal callback. Four isolated faults failed as expected on iOS 26.1. Blank words failed
      HC-T5, a missed conflict HC-T6, a frozen status HC-T1 to HC-T3 and a constant card identity HC-T8.
      SwiftUI shares the HC-T6 step 3 exception with Android. Keep this open pending the decision above.)_
- [x] **P50-T7 Say which published versions are affected.** Check the distributed packages for T1 to T5, and record affected and fixed
      versions in the changelogs. Verify: from the registry tarballs.
      _(2026-11-25, from the registry's tarballs. Run in Chromium: React 0.13.1 (T2, T3, T4, T5) and Web Components 0.15.1 (T1, T3).
      Found in the code of the rest, not run: every version with the clinical components, so Svelte, React, Vue from 0.9.0, Angular and
      Web Components from 0.10.0, Nunjucks from 0.9.0 (T2, T4) and Solid from 0.1.0; T5 from Svelte, React, Vue 0.11.0, Angular 0.12.0
      and Solid 0.1.0. None of them has the withheld and withdrawn rules of P49-T2 either. Blazor and Alpine not checked. Left: the
      changelogs, with the fixed versions, at the release.)_
      _(2026-12-05: the changelogs name affected and first versions since `faac44997`; the published packages were then
      read: the fixed versions carry the changes and the ones before do not, Blazor 0.11.1 against 0.12.0 included, and the
      partial-date fault was run from the Svelte and Solid tarballs. Alpine not checked. npm's `latest` still names the
      affected versions: promoting is the maintainer's call.)_

### Examples, privacy and release

- [x] **P50-T8 The patient summary names its patient.** _(2026-11-25: the banner, two similar invented patients, and a switch that drops a running request; the late-answer test fails without it, in three engines. The ward board's button waits for its script, as a press before it was lost, 1 in 8 in WebKit.)_ Compose the patient banner into `/patient-summary`.
      Verify: switching between two similar names with a request outstanding, in print too.
- [ ] **P50-T9 What replay and error tools receive.** An independent check of custom-element host attributes and DOM updates
      (`check-phi-attributes` reads Svelte only), with synthetic sentinel values through a record switch, a mask and an error.
      Verify: a value planted in each is found, or absent, as `PHI.md` says. _(A configured staging deployment needs an adopter.)_
      _(2026-12-09, the in-repository part: `lily-design-system-web-components-headless/phi-sentinels.test.ts` renders the 30 components of `phi-attributes.tsv` (copied into the package by `bin/sync`) in jsdom with a distinct sentinel in every attribute each reads, observed or read once on upgrade. A value reaches only an attribute listed for its component (relations built from the consumer's `id` aside, as in `bin/check-phi-attributes`), and listed attributes do carry them; `age-view`, `duration-view` and `date-time-view` render the value and leave none on the host; after a switch to a second record, nothing of the first is in an attribute or text; a record masked from the start or after it was shown shows only its label and status words (HC-C12, HC-C16); and no value is in a console line or an error, including `international-patient-summary`'s, which the sweep raises. Each was shown to fail with a planted defect: the host keeping `value`, an unlisted `data-phone`, a stale `data-status`, a label in an error, masking turned off. It agrees with `PHI.md`; no correction was needed. Left: the other catalogs are read from source only, and the staging deployment with a real replay and error tool needs an adopter.)_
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
- [x] **P50-T14 A visual gallery.** Thumbnails from the example apps. Verify: generated, with a `--check`. _(Done 2026-12-09: `bin/generate-gallery` serves the HTML example app's `pages/`, shoots each of the 35 composed pages its home page lists (Chromium from that app's Playwright, 1280 by 800 at half scale, reduced motion) into `lilydesignsystem.github.io/static/gallery/{slug}.jpg`, 583 KB in all, and writes `src/lib/gallery.json` with each page's title and components line from that list, its source link, and the image's size, dimensions and SHA-256. `/gallery/` on the docs site shows them as a grid of figures, linked from the site map (not from Examples, whose 64 translations would each need the link); `tests/gallery.spec.ts` checks every item, that each image loads, axe and 320px. `--check` (in `bin/test`) needs no browser, since a screenshot is not repeatable byte for byte across machines: it fails on a page added to or removed from the list, a changed title or components line, an edited, missing or left-over thumbnail, each proved. Not done: thumbnails from the other example apps, which would show the same pages in the same theme; regenerate after a composed page changes how it looks.)_
- [x] **P50-T15 More migration guides.** Bootstrap, GOV.UK and NHS UK exist; Material UI, Tailwind UI, Chakra UI, Ant Design, daisyUI do not. _(2026-11-29: Material UI done, `docs/migrating/material-ui.md`, 55 mappings, from `docs/migrating/material-ui.tsv` by `bin/generate-library-migrations` (`--check` in `bin/test`), which takes the next guide as a `.tsv`, a `.md` with markers and one line in its list; daisyUI done the same day, `docs/migrating/daisyui.md`, 57 mappings, Chakra UI, `docs/migrating/chakra-ui.md`, 64, Ant Design, `docs/migrating/ant-design.md`, 70, and Tailwind UI with Headless UI, `docs/migrating/tailwind-ui.md`, 46: 290 mappings, every Lily slug checked. Each library's side was written from memory and wants a check against its current documentation.)_
- [x] **P50-T16 Help for adopters.** A searchable FAQ and troubleshooting page, a best-practices guide, and accessibility recipes. _(Done 2026-12-09: the FAQ (`docs/faq/index.md`, `/faq/`) gains a Troubleshooting part of nine answers that Help's six do not cover (a focus ring lost to the outline shorthand, invalid-on-load fields, a dialog opened with `open`, Popover API support, blank labels from a pack, a sticky header over focus, unreachable chips, sideways scrolling, an error blanking the page), each pointing to its rule, and a search box: every typed word must match, the count is announced in a status line, parts with no match hide with their heading, and without script every answer shows. `docs/best-practices/index.md` (`/best-practices/`) is the guide: start small, markup and props, words and languages, styling, accessibility, testing, updates. `docs/accessibility-recipes/index.md` (`/accessibility-recipes/`) has eleven recipes, each with markup, a check and its WCAG 2.2 criterion. Both are copied by `bin/sync` and rendered like the FAQ, and linked from the FAQ and the site map; Help, which is translated into 64 languages, is unchanged. Rendered documents' code blocks now wrap, which axe required at 320px. `tests/adopter-help.spec.ts`; the search test was shown to fail with group hiding broken. Not done: translations of the three pages, and a native speaker's or an adopter's review of the wording.)_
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
- [x] **P50-T25 More shared behaviour.** Tabs, disclosure, dialog focus and roving tabindex, after the listbox, menu and combobox modules
      (with P12-T10 and P12-T11, which decide the core package and shrink `DataGrid.svelte`, now 2,395 lines). _(2026-11-30: tabs first. No catalog's tab bar swapped its arrows in right-to-left, and only Nunjucks knew a vertical tab bar or passed over a disabled tab. `attachTabs` in `shared/widget-keys.ts` does all three, keys only (the framework keeps tabindex on the selected tab), tested in the shared suite; Svelte's `TabBar` uses it, with tests. 2026-12-01: React, Solid, Vue, Angular and Web Components too, each with tests for a disabled tab, right-to-left and a vertical bar; Angular gains an `orientation` input for `aria-orientation`, and its and Web Components' older tests now press keys on the focused tab, as a browser does, not on the tab list. Then Blazor (TabBar now uses `attachTabs` in the generated `ActionBar.razor.js`; its own `TabBar.razor.js` is gone), HTML (the shared module inlined in `tab-bar.html` by `bin/sync-shared-modules`, tested in Chrome) and Alpine (`lilyTabs` follows the same rules), each with the three tests; Nunjucks already did all three through `roving.js`. All ten tab bars agree. Open: disclosure, dialog focus and roving tabindex.)_
      _(2026-12-06, dialog focus, modal side: the `dialog` contract now also runs on Alpine's five other overlays and on the
      Web Components and HTML `alert-dialog`. It found one fault: Alpine's `drawer`, `sheet` and `slide-out-drawer` closed on
      an Escape something inside had already handled; fixed. Not under the contract: Nunjucks, Blazor and `timeout-dialog`.
      The copies of the open-and-focus helper are not yet one shared module. Open: that, and P50-T30.)_
      _(2026-12-06, disclosure: the HTML `expander` hid collapsed content with `aria-hidden` alone, so it stayed on screen
      and its links stayed in the tab order; it now sets `hidden`, as Alpine and Nunjucks do (Svelte, React, Vue and Blazor
      leave it out of the page). Tested in Chrome. `show-more`, `government-banner`, `hamburger-menu` and
      `contextual-help` in HTML already use `hidden`; Alpine's use it too. 2026-12-06, roving tabindex: nothing to
      do. The `oneTabStop` contracts (toolbar, action group, radio group) run in all ten catalogs, and the tabs, menu, tree and
      grid contracts check tab stops too. **Done**; what is left is P50-T30 and P50-T31.)_
- [x] **P50-T32 Keep development files out of published `dist/`.** _(2026-12-07: 20 Solid helpers shipped `test-act` and
      `test-utils`; `svelte-data-grid`, `-markdown-editor` and `-org-editor` shipped `e2e-port` (the grid also its
      benchmark). Their builds leave them out, and `bin/check-package-sizes` fails on a development file. `consumer-smoke`
      never built the Solid helpers, so nothing measured them; it does now (`solid-filter` had grown 33% unrecorded).)_
- [x] **P50-T33 Import the Solid helpers in the consumer smoke test.** _(2026-12-07: `bin/smoke-packages` packs the nine
      Solid pickers and renders each from its tarball under jsdom; it fails on one that renders without its class hook.)_
- [x] **P50-T34 One copy of the headless library under the helpers.** _(2026-12-07: 82 helpers outside Svelte took their
      headless library as a dependency with a 0.x caret, which stops at the next minor: Solid's asked for `^0.1.0` with
      0.6.0 current, so an app got a second, older copy and no later fix reached it. Now a peer dependency
      `>=floor <1.0.0`, as P11-T2 did for Svelte; tested against the current versions. `bin/check-package-metadata` fails
      on a headless `dependencies` entry or a range that leaves out the version here.)_ **Published versions keep the old
      ranges until the helpers are next released, which is a person's step; each release wants a CHANGELOG line.**
- [x] **P50-T35 Measure Angular's published size.** Angular packages are published from `dist/`, but
      `bin/check-package-sizes` packs their source folder, so `package-sizes.tsv` records the wrong thing for them (its
      development-file check does read `dist/`). Verify: the recorded size is that of the tarball that is published.
      _(2026-12-08: done. A package with `ng-package.json` is packed from `dist/` and skipped until `dist/` holds its
      package.json; the 22 rows were re-recorded from fresh builds (the source folders packed 2 to 8 times larger, the
      tarball included TypeScript sources and tests). Checked against npm: angular-link-picker 0.2.2 unpacks to 53,267
      bytes on npm and 53,345 here, angular-theme-picker 0.6.0 to 136,348 and 136,357.)_
- [x] **P50-T31 Finish the dialog consolidation.** Run the `dialog` contract on Nunjucks, Blazor and `timeout-dialog` in every
      catalog, and make the copies of the open-and-focus helper (`modal.ts`, `useModalDialog`, `modalDialogRef`,
      `ModalDialog`, `ModalDialogState`, `ModalDialogBase`) one shared module where a catalog can take one. Verify: the
      contract passes everywhere, and a test fails when a copy stops returning focus.
      _(2026-12-07, the contract half: it now runs on `timeout-dialog` everywhere but HTML (a snippet with no script, covered
      by its real-keys test), on the seven Nunjucks dialogs and on Blazor's `AlertDialog` (Blazor's `TimeoutDialog` is
      always rendered, which the bUnit driver cannot read; its own tests cover it). Found and fixed: no `aria-modal` on
      `timeout-dialog` or on three Nunjucks dialogs with `modal`, and Angular's gave an app no way to hear that Escape
      had closed it. Left: one shared open-and-focus module.)_ _(2026-12-08: done. Each catalog now has one copy: Drawer, Sheet and SlideOutDrawer, which carried their own inline steps in React, Solid, Vue, Angular, Web Components and Blazor, use the helper their dialogs use (`useModalDialog`, `modalDialogRef`, Angular's `ModalDialog`, which now also closes and returns focus when it is removed while open, `ModalDialogState`, `ModalDialogBase`); Svelte's already used `Dialog/modal.ts`. With the open-attribute fallback a drawer now focuses its first focusable element, else itself, as the dialogs do; the three contracts say so. Removing the focus return from the shared helper fails the three drawers' "returns focus to the trigger" tests in each of the five TypeScript catalogs.)_
- [x] **P50-T30 Focus goes into a non-modal dialog when it opens.** With `modal={false}`, React, Vue,
      Angular and Solid move focus into the dialog; Svelte did not, so Escape did nothing until focus was moved there.
      _(2026-12-06: maintainer decided yes, move focus in. Svelte done: `modalDialog` focuses the element marked `autofocus`, else the dialog, with a test. Checked the same day: Web Components and Blazor already focus the first focusable element, else the dialog; Nunjucks (rendered in place on load), HTML (the consumer calls `show()`) and Alpine (modal only) have nothing to move. Svelte was then brought in line (it had skipped the first focusable element). The rule is in `components/dialog/AGENTS.md`.)_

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
- [x] **P53-T1a An evidence record for T1.** The worked wrong-patient hazard linked to the journey, the control, the commit, the test and
      its date, browser and locale; a manual duplicate-name result by a registrar and a screen-reader user recorded separately, or
      recorded as not yet observed. _(2026-12-05: recorded under hazard 1 of
      [docs/assurance/hazard-log-example](docs/assurance/hazard-log-example.md): the tests run in Chromium, Firefox and
      WebKit, and a planted fault failed them. Both manual results are recorded as not yet observed.)_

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
- [x] **P53-T5a Why Firefox crashes on `/registration`.** _(2026-12-26, closed: a fault in Playwright 1.65.2's Firefox 159.0, gone in 1.66.1's Firefox 162.0.1. With the labelled section back on the page, the scan after a search crashed the old one 6 times of 6 and the new one 0 of 6. The section and its name are restored in all ten web example apps, and each `registration.spec.ts` checks the name. A labelled section is safe in Firefox; "Page crashed" on a developer's machine means an old `node_modules`. One Firefox scan in the Eleventy app timed out on a busy machine, without a crash, and did not in 35 repeats.)_ Found 2026-12-01 by P53-T5: with the "Acting for someone else" block as a `<section aria-labelledby>`, Firefox's content process crashed ("Page crashed") whenever axe scanned it after the search form had been used, every time (6 of 6); eight rules each crashed it alone (`aria-allowed-attr`, `aria-conditional-attr`, `aria-prohibited-attr`, `hidden-content`, `label-content-name-mismatch`, `landmark-unique`, `nested-interactive`, `target-size`). Chromium and WebKit were fine, and the same pattern on `/community-visits` and `/report-a-streetlight` does not crash. The block is now a `<div>` with its heading. Find the cause (a minimal page, then Firefox's bug tracker if it is theirs) before trusting a labelled section in Firefox elsewhere. _(2026-12-01, first look: a minimal hand-written page with the same form, select and labelled section does not crash, with or without the NHS theme; a script-free static copy of the page's own DOM does not crash; the live page with the section swapped back in crashed after a search, and once with JavaScript off, but not on every run without a search, and removing the header or footer changed nothing reliably. Timing-dependent, so probably Firefox's own (a content-process crash during accessibility computations). Next: capture the crash report (Firefox's crash reporter, Playwright's Firefox logs) and look for a matching Firefox bug.)_ _(2026-12-03, second look: reproduced 3 of 3 with the section restored, in Playwright's Firefox (build 1572, "Mozilla Firefox 159.0"). The content process dies on signal 11; the macOS crash report of 2026-12-01 is `EXC_BAD_ACCESS`, `KERN_INVALID_ADDRESS at 0x0` (a null read) on the main thread in `XUL`, called from JIT code (axe), and Playwright's `XUL` is stripped, so its frames have no names. Running `getComputedStyle` (with `::before` and `::after`), `checkVisibility`, `getClientRects` and `elementsFromPoint` over every element after a search, and an accessibility snapshot, does not crash. With `landmark-unique` alone and the common DOM calls logged, the last calls before the crash are axe's `getAttribute` sweep over the `[role]` elements, ending at the section's `role="status"` paragraph; the crashing call is one not logged. Stock Firefox could not be tried: `/Applications/Firefox.app` here has no `firefox` binary, and Playwright installs no stock channel. Next, needs a working Firefox: a config with `use: { browserName: "firefox", channel: "moz-firefox" }` runs the same test in stock Firefox over WebDriver BiDi; no crash there means Playwright's patched build (report to Playwright), a crash means Firefox's (Bugzilla, with the crash report's signature).)_ _(2026-12-26, third look, from P92-T4: a minimal page crashes Playwright 1.65.2's Firefox 159.0 every time, and Playwright 1.66.1's Firefox 162.0.1 never. The page is `<section aria-labelledby="h"><h2 id="h">Actions</h2><button>a</button><button>b</button></section>`; the steps are `const l = page.getByRole("region", { name: "Actions" }).getByRole("button")`, `l.allTextContents()`, `l.last().evaluate(() => 1)`. Any element named by `aria-labelledby` does it (`nav`, `role="group"`), one with `aria-label` does not. The lockfiles already have 1.66.1, so CI is not affected; a crash on a developer's machine means an old `node_modules`.)_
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
      _(2026-12-05: the interim half is done: the register states which rendering modes are tested and that server HTML before
      its script does not meet the rule. Left, and needs a maintainer decision: a list cannot see its entries before they are
      rendered (a Svelte snippet and a Vue slot are opaque, and a wrapped item hides its props), so deciding on the server
      needs a new input from the app, such as a boolean "this list holds an entry" prop in each of the six catalogs.)_
- [ ] **P55-T5 A flag and a superseded value always have words.** _(2026-11-26: the development warnings already exist in all six TypeScript catalogs (`warnMissingProp`), silent in production. Pairing `previousValue` with `previousLabel` by a second union type was tried and reverted: TypeScript then refuses a `status` read from data (a non-literal union), which `type-tests/observation-view.ts` accepts today. The way to pair them by type is one prop, `previous: { value, label }`, beside the old two, in every catalog.)_ `observation-view` with an abnormal `interpretation` and no
      `flagLabel`, or a `previousValue` with no `previousLabel`, warns in development (as `bin/check-dev-warnings` does for labels) and
      the types pair them. Verify: the text copied from the page, and print, carry the flag and the earlier value's label.
- [x] **P55-T6 An empty `nameSegments` hides the medicine name.** Fixed 2026-11-26 in Svelte, React, Solid and Vue (Angular, Nunjucks,
      Web Components, Blazor, Swift and Kotlin already checked the length), with a test in each. The audit's revision of 21:37 (in
      history at the commit that deleted it) confirms the fix and asks to extend the regression to blank and valid tall-man segments.
- [x] **P55-T6a The duration recipe throws on fractional seconds.** _(Done 2026-11-27: the guide's recipe splits fractional seconds into milliseconds and returns the sign apart; `shared/duration-recipe.test.ts` runs it as written with `PT1.5S`, `PT1,5S` and `-PT90M`.)_ `Intl.DurationFormat` takes integer fields: give the recipe
      `milliseconds` (and smaller) and an explicit sign. Verify: `PT1.5S`, a decimal comma, `-PT90M`, run as written.
- [x] **P55-T7 One evidence account.** The ACR says Chromium only while Core counts cross-engine runs: generate both from the same
      evidence, configured apart from executed. Add T2 to T5 to the worked hazard log with an owner and the affected release.
      _(2026-12-05: `bin/generate-core` now writes both the report's methods line and Core's counts from the Playwright
      configs, and says that is what is configured, with no run recorded. Hazards 4 to 7 of the worked log are T2 to T5, with
      owner and affected releases.)_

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
- [ ] **P56-T6 The example app.** _(2026-11-26: `lily-design-system-maui-examples` with native, healthcare and Blazor Hybrid pages; builds for Mac Catalyst and Android with the workloads installed. Open: running it under the three screen readers, iOS and Windows builds.)_ _(2026-12-04: the composed pages the web apps have are on hold for MAUI: the app has no UI test harness and no CI job, so a page would
      have nothing to check it. When they are wanted, keep each page thin with its behaviour in plain C# classes tested with xUnit (a late
      answer cannot extend an ended session; a receipt confirms only its own visit), and add Appium as a separate step.)_ `lily-design-system-maui-examples`: a page per control with its code, a searchable catalog, and a
      Blazor Hybrid page rendering the Blazor catalog with a reference theme. Needs the MAUI workload: `dotnet workload install maui`
      (the maintainer's machine has none as of 2026-11-26). Verify: runs on Android, iOS, Mac Catalyst and Windows; a TalkBack,
      VoiceOver and Narrator session recorded in docs/screen-reader-matrix.md.
- [ ] **P56-T7 Publishing and docs.** _(2026-11-26: `bin/check-package-metadata` already covers both packages; `lily-design-system-maui-skill` added; MAUI's reading of `mobile/components-mobile.tsv` is a rule in `mobile/index.md`, not a column. Open: NuGet, the docs-site tab, the framework comparison.)_ NuGet packages from the monorepo (receipt first), `bin/check-package-metadata` covering them, a
      `lily-design-system-maui-skill`, a MAUI column in `mobile/components-mobile.tsv` (or a rule that MAUI follows the stricter of
      Apple and Android), a MAUI tab on the docs site, and the framework comparison.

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
- [ ] **P63-T5 Depend on publicprojects-io/identifiers.** Every national identifier is a generated package in 15 languages, Swift and
      Kotlin included, in publicprojects-io/identifiers, built from Lily's worked vectors. When the maintainer asks, Lily's Swift
      `LilyCore`, Kotlin `lily-core` (and, if wanted, the TypeScript and C# copies) take their validators from those packages
      instead of keeping their own. _(2026-12-04: on 2026-12-03, 32 validators were hand-ported into `LilyCore` and `lily-core` before
      this was noticed, then reverted in `259f73450`; the NHS number validator, input and view stay until the switch. The
      identifier inputs and views remain Lily's work, family by family, after the switch.)_

## Phase 64 — Post-quantum cryptography (2026-12-04)

Applying [spec/post-quantum-cryptography](spec/post-quantum-cryptography/index.md) to this repository. How it applies, and what
was measured: [project.md](spec/post-quantum-cryptography/project.md). No PostgreSQL is used here, so the request to move a
PostgreSQL older than 18 to 19 had nothing to change.

- [x] **P64-T1 Inventory, and a check that keeps it.** _(Done 2026-12-04: `inventory.tsv`, 11 uses; `bin/check-crypto-inventory`
      with its test in `bin/test`: unlisted API calls and dependencies, stale rows, pinned or weakened TLS, and claims.)_
- [x] **P64-T2 Measure the hops.** _(Done 2026-12-04: `bin/check-pqc-hops`; npm and services.gradle.org negotiate TLS 1.2,
      github.com and www.nuget.org TLS 1.3 without the hybrid; the others have a post-quantum hybrid.)_
- [x] **P64-T3 Upgrade the JDK.** _(Done 2026-12-29: OpenJDK 27.0.1 lists `X25519MLKEM768` first, the Kotlin build
      passes on it with Gradle 9.9.4 and `--rerun-tasks`, and `mobile.yml` uses Temurin 27. The maintainer's default JDK for
      publishing is theirs to set.)_
- [ ] **P64-T4 Measure where publishing runs.** (The runner's hops are measured and in `project.md`, 2026-12-29; .NET and JDK handshakes are left.) Run `bin/check-pqc-hops` on the GitHub runner (a manual workflow or a step in the
      publish dry run), and measure .NET's and the JDK's own handshakes. Verify: the results are in `project.md`.
- [ ] **P64-T5 The Central Portal token and signing key** (maintainer). The token is long-lived and the signature is classical:
      rotate the token yearly and record the OpenPGP key type in `inventory.tsv`. Verify: the row names the key type.
- [ ] **P64-T6 Yearly review**, first by 2027-12-04: rerun `bin/check-pqc-hops`, reread the dated sources in the guidance, and
      look again at npm, GitHub, NuGet and Gradle. Verify: `project.md` has the new date.

## Phase 65 — Repository audit of 3 December 2026 (2026-12-04)

An outside review (Codex) of commit `259f73450`, assessed 2026-12-04; the report file was removed after this phase was written.
**Assessment:** sound and worth doing. No finding was found to be wrong. "Reproduced" below means run here on 2026-12-04;
"read" means the source was read here and matches the report, which had run it.

**Advice:** do P65-T1 to T4 first (a wrong amount, invented clinical facts, a hung page, an unintended commit). T13 has a date:
those suites start to fail after 15 January 2027. Fix shared logic in `shared/` and run `bin/sync-shared-modules`; do Svelte first,
then the ports (React, Swift and Kotlin early). Each fix gets a test that fails without it. Published packages that carry a fix
need a changelog entry; publishing waits for the maintainer.

- [x] **P65-T1 (high) A misplaced separator changes an amount.** Reproduced: `readCurrencyText("12,50", "en-GB", "GBP")` and
      `("12.50", "de-DE", "EUR")` both give 1250 (`shared/amount-text.ts`; six web headless packages carry copies). Also a
      prefilled value is written with `String(value)`, so in `de-DE` appending 1 to 12.5 gives 1251. Check grouping positions in the
      integer part before removing them; format outside values in the input's locale. Verify: both strings are refused;
      `1,234.50` (en-GB) and `1,23,456.50` (en-IN) are read; editing a prefilled fraction keeps its size, in every port.
      Done 2026-12-04: `shared/amount-text.ts` and `AmountText` in Blazor check grouping positions; `formatAmountText` writes outside
      values in Svelte, React, Vue, Solid, Web Components and Blazor (Angular's `value` is the consumer's text). Swift and
      Kotlin have no currency input. Not changed: `de-CH` still wants its typographic apostrophe, not the typed one.
- [x] **P65-T2 (high) Patient summaries show clinical facts the record does not have.** Read: the HTML and Nunjucks scripts give
      every allergy "Severe", "High risk", "Confirmed" and "Updated 3 Nov 2026", and medicines "tablet" and "oral"; Alpine and Svelte
      templates do the same kind of thing (check the other apps too). Put the facts on each entry of `shared/demo-patients.ts`
      and render an optional field only when present. Verify: two records with different verification states and one without
      severity, route or date; switching changes the visible text and the `data-*` attributes.
      Done 2026-12-04: Svelte, React, Vue, Angular, Solid, Alpine, HTML, Nunjucks, Blazor, Swift and Kotlin. Left as they are:
      the `patient-banner` page and the MAUI control page, which each show one literal record of their own.
- [x] **P65-T3 (high) A calendar with no working weekday hangs `criticalPath`.** Reproduced: with all seven days in `weekends`
      and `lagUnit: "working-days"`, both lag 0 and lag 1 never return (`shared/critical-path.ts`; nine Gantt packages). Throw a
      `RangeError`, as a missing `weekends` does; decide the same for `unavailable` ranges that close every day in reach.
      Verify: both lags, with a time limit; `weekends: []` still schedules.
      Done 2026-12-04: both refuse an all-week `weekends` (TypeScript `RangeError`, Blazor `ArgumentException`, ported too);
      `unavailable` ranges are dated and finite, so they are walked past, not refused. The old code ran over 10 minutes on the new test.
- [x] **P65-T4 (high) `bin/commit-if-green` commits other staged files.** Read: it runs `git add -- paths` then commits the whole
      index. Commit only the named paths. Verify: the test starts with an unrelated staged change, which stays out of the commit and
      stays staged.
      Done 2026-12-04: the commit names the paths; a merge or cherry-pick now has to be committed by hand (git refuses a partial commit).
- [x] **P65-T5 React `CurrencyInput` ignores a parent's reset.** Read: value 10, type 20, parent passes 20 then 10; the field keeps
      20\. Follow changes of the prop, not the prop at the last keystroke. Verify: edit, echo and undo, and the listener-only case; check
      the other ports for the same guard.
      Done 2026-12-05: the same guard was in Vue, Solid and Blazor and is fixed there too. Svelte was right. Angular's value is
      the text itself, and Web Components has no echo of a prop.
- [x] **P65-T6 Currency input refuses the locale's own digits.** Reproduced: `١٬٢٣٤٫٥` from `ar-EG-u-nu-arab` is `not-a-number`.
      Map the locale's ten digits, taken from `Intl`, and its direction marks. Do with T1. Verify: round trips of the formatter's own
      output, ungrouped and negative included, in several numbering systems.
      Done 2026-12-04: the locale's ten digits (from `Intl`; `NativeDigits` in Blazor) and the marks U+061C, U+200E and U+200F.
- [x] **P65-T7 A disabled single-unit quantity still submits the unit.** Read: the hidden input lacks `disabled` in React, Svelte,
      Vue and Solid; check the other catalogs. Verify: `new FormData` gets both entries when enabled and none when disabled, with one
      and with two units.
      Done 2026-12-05: the same field in Angular, Blazor, Web Components and Nunjucks too, all fixed. The HTML and Alpine markup
      has no hidden field, and the Swift, Kotlin and MAUI controls submit no form.
- [x] **P65-T8 A Gantt task that depends on itself is not a cycle.** Reproduced: empty `cycle`, both tasks critical (the self edge
      is dropped). Keep it. Verify: A (on itself) and B (on A) are in `cycle`, nothing is scheduled, `finish` is null; an independent
      task still schedules.
      Done 2026-12-05: in `shared/critical-path.ts` and its copies, and in Blazor.
- [x] **P65-T9 Gantt dates are changed instead of refused.** Reproduced: `2026-02-30` finishes `2026-03-02`; `0099-01-01` becomes
      `1999-01-01`. Build the year with `setUTCFullYear` and require the parts to round-trip. Document what happens to a task with
      such a date (no fallback date). Verify: an impossible day, a leap day, a year below 100.
      Done 2026-12-05: the task is unscheduled, as with any unreadable date; Blazor already did that. The chart components are
      P65-T22.
- [x] **P65-T10 Retrying results twice throws, and the contents keep "unavailable".** Read: HTML and Nunjucks
      `patient-summary.js` allow a second retry in flight; Alpine hardcodes the contents status. One request in flight per patient;
      section and contents read one load state. Verify: two quick presses, a success, a patient switch mid-request; one result,
      matching statuses, no uncaught error.
      Done 2026-12-05: HTML, Nunjucks and Alpine. The other six web apps already cancel the request before asking again, and
      their contents list gives no status for results.
- [x] **P65-T11 A late timer lets an expired session be "extended".** Read: the reply handler in Alpine and Svelte `dialog-flow`
      checks only whether a tick has ended the session. Compare the time with the session's deadline in the handler; check every app.
      Verify: both orders of tick and reply at the boundary, with a controlled clock.
      Done 2026-12-05: eight web apps and the Swift and Kotlin examples. Solid and MAUI have no session timeout.
- [x] **P65-T12 Booking compares a local date with the UTC date.** Read: `toISOString().slice(0, 10)` in the Svelte, React, Vue,
      Angular, Alpine, HTML and Nunjucks booking pages; check Blazor, Solid and the native apps. Choose the booking's time zone and use
      its civil date for the minimum and the check; name the zone on the page if the clinic's date governs. Verify: near midnight on
      both sides of UTC.
      Done 2026-12-04: the date where the person is (their device's zone), so no zone needs naming. Blazor asks the browser.
      Solid has no booking page; the Swift, Kotlin and MAUI apps do not check a booking date.
- [x] **P65-T13 (before 2027-01-15) Booking suites use a date that expires.** Read: eight `book-an-appointment.spec.ts` files (and
      `form-validation.spec.ts` in the HTML app) name `2027-01-15`. Derive the date from the clock that validates, or freeze that
      clock. Verify: the suites pass with the clock past that date; yesterday, today and tomorrow cases.
      Done 2026-12-04: the suites take a date a month ahead of the clock; the P65-T12 cases freeze the browser clock and cover
      yesterday, today and tomorrow in zones ahead of and behind UTC.
- [x] **P65-T14 `zonedUtcTime` is an hour out near a clock change.** Reproduced: 03:30 in New York on 2026-03-08 gives 08:30, not
      07:30 (grid order and the UTC export column). Take the offset at the instant that round-trips to the wall time; say what a skipped
      or repeated time does, and replace the code comment that accepts the error. Verify: both sides of each change.
      Done 2026-12-05: `shared/cell-types.ts` and Blazor `CellTypes.cs`. A repeated time is the first of the two. A skipped time
      is left as it was, and is P65-T23.
- [x] **P65-T15 The copied MongoDB filter loses a "not contains" term.** Reproduced: `{"name":{"$not":{}}}` (a `RegExp` through
      `JSON.stringify`). Use a form that survives JSON and keeps the case flag. Verify: from rule to copied text, with punctuation.
      Done 2026-12-05: the TypeScript ports now write the form Blazor already wrote. Not run against a MongoDB server; the
      form is the one its manual documents.
- [x] **P65-T16 SQL drops rows the local predicate keeps.** Reproduced: "name not equals" matches a null name in `toPredicate`,
      and `toSql` writes only `LOWER("name") <> LOWER(?)`. One missing-value rule for negative comparisons and negated groups, in SQL,
      Mongo and OData as well as the predicate. Verify: the same rows over null, empty and filled values (SQLite).
      Done 2026-12-05: SQL run in SQLite over null, empty (text) and filled rows; MongoDB checked against a model of its
      query language and OData by exact text, neither against a server. Number, date, select and boolean columns: only
      NULL is missing.
- [x] **P65-T17 A quotation mark in a sheet name breaks the workbook.** Read: `xmlEscape` in `shared/export-data.ts` does not escape
      `"` and the name goes into an attribute. Verify: parse `xl/workbook.xml` and compare the decoded name.
      Done 2026-12-05: `shared/export-data.ts` and Blazor `ExportData.cs`; the workbook is parsed and the name compared.
- [x] **P65-T18 Currency `min` and `max` constrain nothing.** Read: they go on a `type="text"` input. Check the parsed number, give a
      range error the consumer words, and join form validation (`setCustomValidity` with that text, or `aria-invalid`); update
      `components/currency-input`. Verify: at and just outside each limit, with a decimal comma.
      Done 2026-12-05: Svelte, React, Vue, Angular, Solid and Web Components mark the input `data-amount-out-of-range` and
      take `minError` / `maxError` as custom validity (`watchAmountRange` in `shared/amount-text.ts`). Alpine does the same and
      no longer strips a decimal comma (it read "12,50" as 1250, missed by P65-T1). Blazor marks and sets `aria-invalid`,
      with no form validation. HTML and Nunjucks are markup only and check nothing. Tested in jsdom and bUnit, not in a
      browser.
- [x] **P65-T19 Escape does not close the dialog example's tooltip.** Read: no key handling in Alpine `dialog-flow`; check the other
      apps. Verify: dismissed with focus or hover still on the trigger, and shown again on a later visit.
      Done 2026-12-05: Alpine, Blazor, HTML, Nunjucks, React, Vue and Svelte, each with `e2e/dialog-flow.spec.ts` passing in
      Chromium; Angular's and Solid's apps have no such tooltip. Also found: React's and Vue's pages had no "Delete Account"
      button at all (it was passed as children of `Tooltip`, which renders none), and the HTML and Nunjucks tooltips never
      hid. `bin/ci` now runs the dialog spec.
- [x] **P65-T20 `bin/test` needs the developer's signing key.** Read: the scratch repository in `bin/commit-if-green.test` does not
      set `commit.gpgsign false`. Check `bin/release.test` too. Verify: passes with global signing on and no usable key.
      Done 2026-12-04: `commit.gpgsign false` in the scratch repository; it and `bin/release.test` pass with global signing on and a signer that fails.

- [x] **P65-T25 Find other children that are silently dropped.** The React and Vue dialog pages passed a button to
      `Tooltip`, which renders none, and nothing failed. Check the example apps and doc examples for content passed to
      components that render no children or slot. Verify: a check that fails on the old `dialog-flow` page.
      Done 2026-12-05: `bin/check-dropped-children` (in `bin/test`) fails on the old React and Vue dialog pages. It found
      four more: the Vue file upload page listed no chosen file (reproduced), the Vue task page showed no priorities
      (reproduced), and the Svelte timeline and Angular booking pages lost their character-count text (read, not run). All
      fixed. HTML, Web Components and Alpine pages are not covered: their content is ordinary markup.

- [x] **P65-T21 Two Blazor tests fail now and then under the coverage run.** Not from the audit: on 2026-12-04
      `TimerButtonTests.Pressing_fires_at_once_and_only_once` and `RangeFieldsetTests.The_lower_thumb_stops_at_the_upper_one`
      failed once in `bin/ci --job coverage-floor`, then passed 5 times alone and 3 times in the full suite. Likely timing under
      load (see `66a6215d4`). Verify: reproduce under load, then make each wait for what it asserts.
      Done 2026-12-05: reproduced both by keeping the renderer's dispatcher busy: `Click()` and `Input()` returned before the
      handler had run. The two test files now await `ClickAsync` / `InputAsync`, which hold with the dispatcher busy; the
      components are unchanged. Other Blazor tests that send events without awaiting them were not audited.

- [x] **P65-T22 The Gantt chart components also roll an impossible date over.** Not from the audit; read, not reproduced:
      found while doing T9. `parseISOToEpochDay` in `GanttChart.svelte` (and its ports) uses `Date.UTC` unchecked for moves,
      resizes, weekend shading and baseline variance. Verify: what each does with `2026-02-30` and with a year below 100.
      Done 2026-12-05 for years below 100: they are no longer read as 19xx, in `date-time-picker` (eight web catalogs; Blazor
      was right), the Gantt chart, and `isCivilDate`. The ports' Gantt charts borrow the picker's arithmetic from the published
      package, so they get it at the next picker release. Not changed: the zoned-time cells' `Date.UTC`. What an impossible
      date should do is P65-T26.
- [ ] **P65-T23 What should a skipped wall time do? (maintainer decision).** 02:30 in New York on 2026-03-08 never happened. The data
      grid still orders and exports it with the offset found at that time read as UTC, so the result differs by zone (New York
      gives 07:30 UTC, an hour after 01:30; London 01:30 on 2026-03-29 gives 00:30, which is 00:30 GMT). By the checked-arithmetic
      rule this is bad input and no result should be invented: decide whether it is invalid in the cell, blank in the UTC column,
      or something else.
- [ ] **P65-T26 What should a Gantt chart do with an impossible date? (maintainer decision).** Measured in Svelte,
      2026-12-05, task start `2026-02-30`: the bar is drawn from 1 March with no start mark; Alt+Right calls `onTaskChange` with
      the first two columns of the chart (26 and 27 February), moving the task backwards; a baseline ending `2026-02-31` reports
      variance 0; a chart range starting there skips 1 and 2 March. Blazor's moves fall back to `default` (year 1), read, not
      run. By the checked-arithmetic rule no value should be invented: choose between throwing, and treating the task as
      unscheduled with no move, as `criticalPath()` already does (P65-T9; confirm that choice too).
- [x] **P65-T27 The Vue example app shows Svelte code as Vue usage.** Found and done 2026-12-05: 182 entries in
      `lily-design-system-vue-nuxt-examples/data/component-examples.ts` were Svelte. The cause is the Vue component docs
      themselves; `bin/generate-examples` filtered the shared catalog docs by language but not each library's own. It now
      does, so those pages show the demo's HTML markup, and `bin/test` fails when a React, Vue, Angular or Solid example
      app has Svelte usage (checked: it fails on the old data). The Vue `Button` header and doc no longer describe an
      `onclick` prop. The docs themselves are P65-T28.
- [x] **P65-T28 The Vue component docs were written in Svelte.** Done 2026-12-05. All 539 usage blocks are `vue` and
      type-check against their components, which also found and corrected examples with missing required props or
      components that do not exist; the prose now describes slots, `v-model` and `@click`, with every binding claim
      matched to a real `defineModel`, and two docs no longer claim an `onclick` prop. "Deviations from Svelte" sections
      stay: they compare on purpose. `bin/check-vue-docs` (bin/test, and the Vue headless CI job) fails on a Svelte block,
      Svelte wording outside those sections, or an example its component does not accept. The Vue source files' header
      comments still use some Svelte wording.
- [x] **P65-T29 Vue `password-input-or-text-input-div` showed code as its button's text.** Found and fixed 2026-12-05: the
      template put `:toggleLabel="toggleLabel"` between the `<button>` tags, so that string was displayed; `aria-label` kept the
      accessible name right, which is why the tests passed. It shows the label now, as React and Svelte do, with a test of the
      button's text that failed first. No other Vue template has the slip. In the published package until the next release.
- [x] **P65-T30 Contracts document props that are not there (maintainer decision).** Found 2026-12-05 by P22-T25 and then
      measured: 39 props of 21 components are listed under Props in `components/{slug}/AGENTS.md` (and usually
      `index.md`) but never named by the Svelte reference. `bin/check-documented-props` (in bin/test) now stops new ones;
      the known ones are in `bin/check-documented-props.allow.json`. For each: build it, or take it out of the contract.
      In no catalog read (React, Vue, Angular, Solid, Blazor, Nunjucks): `announcement-banner` (`live`, `dismissible`,
      `dismissLabel` with an English default the i18n rules forbid, `onDismiss`), the five charts (`description`,
      `series` or `categories`), `avatar` (`src`, `initials`), `check-list-item` (`onchange`), `code-block`
      (`lineNumbers`, `highlightLines`), `related-content` and `success-panel` (`title`, `headingLevel`, `reference`),
      `section-link` (`current`), `share-page` (`url`, `title`, `services`), `task-list-item` (it has `label` and
      `checked`, not `children` and `completed`), `tile` (`interactive`, `onclick`). In some catalogs only:
      `accordion-list-item` `summary`, `contents-list` `label`, `contents-link` `current`, `phase-banner` `phase`,
      `tile-map` `data`, and `super-banner`'s dismiss button (React, Vue, Solid, Web Components; not Svelte, Angular,
      Blazor or Nunjucks). Recommended: remove the ones in no catalog where the headless rules already put the content in
      the consumer's hands (charts, avatar, headings, code lines), and correct `task-list-item`. Verify: the allow list
      empties.
      2026-12-17 (P94-T2): the five charts done, by the recommendation: their AGENTS.md and index.md now document
      `children` (the consumer's `<svg>`) and the `dataTable` snippet, with no `description`, `series` or `categories`,
      and a usage example that renders; 29 gaps left. Then `avatar` (children: `AvatarImage`, `AvatarText`; no automatic
      fallback, which the docs had claimed), `related-content` and `success-panel` (the consumer writes the heading;
      success-panel is `role="status"`, not the `role="alert"` its docs said), `share-page` (a labelled group of the
      consumer's links; no Clipboard code), `code-block` (line numbers and highlights are the consumer's markup) and
      `task-list-item` (`label`, bindable `checked`, `data-checked`): 15 gaps left. Done 2026-12-17: the last ten match the
      Svelte reference, the 1.0 contract. `accordion-list-item` takes a `<summary>` (or `AccordionSummary`) in its children;
      `announcement-banner` and `super-banner` render no dismiss button (the consumer's own button), and
      `aria-live` is a rest prop; `check-list-item` `onchange` and `contents-link` / `section-link` `aria-current` are
      rest props; `contents-list` is an `<ol>` with no landmark (`ContentsNav` is named); `phase-banner`'s tag is the
      consumer's; `tile` is never itself a control (a link or `<button>` inside, not `role="button"` on a `<div>`);
      `tile-map` takes no `data`. The allow list is empty. Left for P94-T3: the React, Vue, Solid and Web Components
      `super-banner` still render a dismiss button, and some catalogs keep `summary`, `label`, `current`, `phase` or
      `data` props the reference does not have.
- [x] **P65-T24 Other sheet names Excel may refuse.** Not from the audit and not reproduced: Excel is said to refuse a name that
      begins or ends with an apostrophe, and the name `History`. `sheetNameFor` allows both. Verify: open such files in Excel.
      _(Done 2026-12-28. The apostrophes were already dropped (P99-T11). Microsoft's "Rename a worksheet" support page lists
      `History` as a reserved name, so `sheetNameFor`, in TypeScript and in Blazor, now writes `Sheet1` for it. Checked
      against that page, not by opening a file in Excel.)_

The report also listed what it did not cover: other browsers, assistive technology and native devices.

## Phase 66 — Drill navigation, renamed nest navigation (2026-12-05)

Renamed `drill-*` to `nest-*` on 2026-12-07 (P66-T9); the entries below keep the names they were written with.

The user's request of 2026-12-05: a drawer menu whose submenus slide the drawer, built as five components, `drill-nav`,
`drill-list`, `drill-list-item`, `drill-button` and `drill-back-button`. The contract is each component's `AGENTS.md`.

- [x] **P66-T1 Svelte first.** Implement the five components in `lily-design-system-svelte-headless` with tests and stories.
      Verify: only the open level can be seen and reached; focus after going deeper and back; in a real browser inside a modal
      `drawer`.
      Done 2026-12-05: components, tests, stories and the shared controller `shared/drill-nav.ts`; SvelteKit page `/drill-nav`
      with `e2e/drill-nav.spec.ts` passing in Chromium. The levels do not slide yet (P66-T3), and no screen reader has been
      tried (P66-T5). Nothing is published.
- [x] **P66-T2 The other web libraries.** React, Vue, Angular, Solid and Web Components, then HTML, Nunjucks, Alpine and Blazor,
      replacing `bin/new-component`'s placeholders. Verify: each library's tests and `bin/test`.
      Done 2026-12-05: the drill tests pass in all of them, and the HTML snippet's browser tests passed in Chrome.
- [x] **P66-T6 `bin/new-component` is out of date.** It stops with a Node error for want of a `components-purposes.tsv` row,
      skips Solid, Web Components and Alpine, and leaves `<div>` placeholders. Verify: scaffold a trial component and run
      `bin/test`.
      Trial 2026-12-05 with the purpose row added by hand: `bin/test` still fails on class names (Solid, Alpine), Known
      limitations, component guidance, the framework matrix, Core and ARIA assessment files, the mobile catalog, special
      files, counts, generic names (HTML, Blazor), the Angular prerender, coverage and the Alpine generator; and `--revert`
      leaves `INSTALL.md`, `CITATION.cff`, Solid data and shadcn registry files changed. Several need a person's words, so
      "passes `bin/test`" may need to become "lists what is left to write".
      2026-12-05: it takes the purpose as a required `--purpose` (no default) and writes the row, so it runs to the end;
      `--revert` restores exactly what the run changed, keeping earlier edits, even after a run that stopped part way
      (`bin/new-component.test`, in the CI verify job: it takes two minutes); the run ends by listing what is left to write. Left: scaffold Solid, Web
      Components and Alpine, and the `<div>` placeholders stay by design until a person writes the component.
      _(2026-12-05: Solid, Web Components and Alpine are scaffolded too (Alpine generated from the HTML snippet; the two
      barrels written with `build.mjs --barrel`). On a trial component their tests passed and `--revert` left the tree as it
      was. `bin/test` still fails on what needs a person's words or generated assessment rows, which the run lists: the
      Verify is met only as "scaffolds and lists what is left".)_
- [x] **P66-T7 The drill-nav demonstration pages were stale and nothing noticed.** Done 2026-12-05: regenerated (the docs
      site showed a placeholder usage example and no Known limitations); `generate-examples` and `generate-site-pages`
      have `--check`, run by `bin/test` where the docs site is installed.
- [x] **P66-T8 A push from a worktree rewrote the repository's git config.** Done 2026-12-05. `git push` from a linked
      worktree ran the pre-push hook with `GIT_DIR` set, so `bin/commit-if-green.test`'s `git init` and `git config` wrote
      to the real repository (`core.bare`, a test `user.name` and `user.email`, `commit.gpgsign` off). The config was
      restored; the hook and the three tests that make repositories now drop git's local variables, and
      `commit-if-green.test` runs itself against a decoy to prove it.
- [x] **P66-T3 Update the examples to use the new drill-nav.** Where an example app has a drawer or deep navigation, show it
      built with `drill-nav` (the SvelteKit app first, then the others), with the themes sliding the levels (mirrored for
      right-to-left, immediate with reduced motion). Verify: each app's tests, and an end-to-end test of the drawer.
      2026-12-05: the themes are done (a shared "Drill navigation" section in all 65, pinned by `bin/check-theme`) and checked on
      the SvelteKit `/drill-nav` page in Chromium, both directions. Left: the same page and tests in the other example apps.
      2026-12-05: React, Vue and Angular have the page, with a browser test and axe. Solid waits: its example app installs the
      published `@lilydesignsystem/solid-headless` 0.1.1, which has no drill-nav, so add the page after the next publish.
      2026-12-05: HTML, Nunjucks, Alpine and Blazor have it too, with the same tests. Left: Solid only, after the next publish.
      Done 2026-12-08: Solid has `/nest-nav` on solid-headless 0.7.0 (`next`), with the same nest-nav and theme specs
      (tasks.md P70-T2, commit 3519ff635).
- [x] **P66-T4 Swift, Kotlin and MAUI (maintainer decision).** The native apps have their own navigation stacks: decide whether
      they get components of these names.
      Decided 2026-12-08: yes. Done 2026-12-08: `NestNav`, `NestList`, `NestListItem`, `NestButton` and `NestBackButton` in
      SwiftUI, Compose and MAUI, with `mobile/components-mobile.tsv` now `lily` for all five. The web contract holds: only the
      deepest open level is shown, a path naming a missing row shows the deepest level that exists and is kept, and focus
      moves only after a press (to the opened level's back button, or back to the button that opened it). A row that opens a
      level needs a `value` (the web generates a name). No Escape, Back, history or animation: the app's. Verify: Swift
      semantics and render tests (heights prove the other levels are not drawn), Compose semantics and focus under
      Robolectric, MAUI visibility and focus target; each new behaviour test fails with its rule removed. Not done: focus on a
      device with VoiceOver or TalkBack (P66-T5), and a native example screen.
- [ ] **P66-T5 Screen readers (needs a person).** VoiceOver and NVDA on the drawer: what is announced when a level opens.
- [x] **P66-T9 Rename drill to nest.** The user's request of 2026-12-07: `drill-*` becomes `nest-*` (`nest-nav`, `nest-list`,
      `nest-list-item`, `nest-button`, `nest-back-button`), with every class, file, route (`/nest-nav`), shared module
      (`shared/nest-nav.ts`), CSS variable (`--lily-nest-*`), keyframe and data attribute (`data-nest-hidden`). The tasks
      above keep the old names as history; "drill-down" in other pages is unrelated and unchanged. Verify: `bin/test`, the
      nest tests in the headless libraries and Blazor, and the SvelteKit `e2e/nest-nav.spec.ts`.
      Done 2026-12-07: all pass. Not published: the published packages still have `drill-*` (unreleased, experimental).

## Phase 67 — Rail navigation (2026-12-05)

The user's request of 2026-12-05. A developer declares each destination once (URL, label, icon or initials, current page),
and it works as an expanded sidebar, a folded icon rail and a labelled list in the existing `drawer`, with no focus
handler, tooltip handler or second list of their own. Routing, breakpoints, saved preferences, search logic and status
counts stay with the application. `navigation-menu`'s "Icon navigation rail" guidance (another session's, uncommitted
when this was written) should point here once these exist.

- [x] **P67-T1 Tooltip trigger.** `tooltip` takes the id of its trigger and then handles pointer entry, keyboard focus, hover
      over the tooltip itself and Escape (WCAG 1.4.13: dismissible, hoverable, persistent), in a shared module. Verify: each of
      the four, and that Escape does not also close a surrounding drawer.
      **Done 2026-12-05:** `shared/tooltip-trigger.ts`, optional `triggerId` in the ten web catalogs; unit tests in each library
      but HTML, and a browser run of the HTML snippet inside a modal `<dialog>` in Chromium, Firefox and WebKit (not a
      committed test). Alpine's `lilyTooltip` now uses it, so its hide has the 100 ms grace and its Escape stops there.
- [x] **P67-T2 `rail-nav`.** A named `<nav>`, expanded or compact, with a fold button that keeps focus, consumer-supplied
      "Expand navigation" and "Collapse navigation" words, the state exposed to theme CSS, and an `expanded` the application
      can control. Verify: focus stays on the button; the application can set the state.
- [x] **P67-T3 `rail-link`.** One native link in both states (so open-in-new-tab works), `href`, full label, icon or
      initials, current flag. Compact: the full accessible name stays and the label shows on hover or focus. Verify: name and
      role in both states; `aria-current`.
- [x] **P67-T4 Themes.** A shared rail section in the 65 themes, right-to-left and reduced motion included, with
      `bin/check-theme` holding it.
- [x] **P67-T5 One responsive example** (SvelteKit first): one destination list as sidebar, rail and, narrow, inside
      `drawer`; a search icon that expands the rail and puts the caret in the search field in one action. Verify: a browser
      test of the whole trip, keyboard included, at desktop and 320px, with axe.
      **Done 2026-12-05:** `/rail-navigation` in the SvelteKit examples, with `e2e/rail-navigation.spec.ts` in Chromium, Firefox
      and WebKit (the new-tab click is checked in Chromium only). Found on the way: the app's own list-link rule overrode
      `rail-link`'s layout, so a folded icon sat off centre (fixed in `app-shell.css`, and asserted). The same day: right-to-left
      and reduced motion asserted there, and the HTML snippet's five browser tests run and pass.
- [x] **P67-T6 The other web libraries.** React, Vue, Angular, Solid, Web Components, HTML, Nunjucks, Alpine, Blazor.
      Verify: each library's tests and `bin/test`.
      **Done 2026-12-05 (P67-T2, T3, T4, T6):** `rail-nav` and `rail-link` in the ten web catalogs, with unit tests (the HTML
      snippet's browser tests are written but not run); the reveal is `revealWhenCompact` in `shared/tooltip-trigger.ts`; a
      "Rail navigation" section in the 65 themes, pinned by `bin/check-theme`. Not yet seen in a browser with a theme: P67-T5
      does that. Found on the way: `bin/new-component` skipped four barrels (fixed; `bin/check-barrels`).
- [x] **P67-T8 Swift, Kotlin and MAUI.** `RailNav` and `RailLink` in SwiftUI, Compose and MAUI, with `mobile/components-mobile.tsv` now `lily`
      for both (it was the platform sidebar or `NavigationRail`). The fold button is one control in both states with the app's words;
      a compact link keeps its full label as its spoken name; current is selected (Swift, Compose) or the app's words after the label
      (MAUI, which has no selected state). Verify: Swift 34 tests, Compose `ComponentSemanticsTest` 27 (Robolectric), MAUI 5 new.
      **Done 2026-12-06.** Not done: a rendered-tree UI test on a device (P44-T5), a hover reveal on iPadOS and macOS beyond `.help`,
      and a screen-reader pass.
- [ ] **P67-T7 Screen readers (needs a person).**

## Phase 72 — Two Codex audits of 7 December 2026 (2026-12-10)

From `docs/audits/codex/2026-12-07.md` (ten defects, reproduced at `246069889`) and `docs/audits/codex/testing.md` (CI time,
measured at `33086ace2` and runs ending `f1e15c19a`); both files removed once copied here. Assessment, 2026-12-10: every defect's
cause is still in `origin/main` (`shared/print-open.ts` opens members of a named group one by one; `Date.UTC` on a raw year in
`shared/filter-model.ts` and `shared/zones.ts`; `Number()` before token checks in the HTML picker; the file-level drawer in
`shared/org-format.ts`). Advice: the defects first, in the order below (two can send or print the wrong clinical content); the
CI items after, each behind a comparison that proves the same cases still run. Every fix in a shared module lands in every
catalog that copies it (`bin/sync-shared-modules`), and each defect gets a test that fails first.

- [x] **P72-T1 A rejected date edit must block submission** (audit 1, high). The HTML picker leaves `checkValidity()` true
      and submits the last committed date after `31/02/2026`. Keep the committed value for Escape, and make a pending rejected
      edit fail native validation (`setCustomValidity` with the consumer's error text) in every date-time-picker catalog.
      Verify: `requestSubmit()` does not submit after an impossible day and an out-of-range day; correcting, Escape and form
      reset each clear it; Chromium, Firefox and WebKit.
      Done 2026-12-12 in all nine catalogs: while an edit is rejected, the visible field's `setCustomValidity` carries
      `labels.invalid` (else the rejected text, as no English default may ship), so `checkValidity()` is false and
      `requestSubmit()` stops; the committed value is kept for Escape. Blazor sets it through JS interop after render.
      §7.95 in each spec and suite: an impossible day and an out-of-range day fail, Escape and a correction clear it; each
      fails on the old code. Form reset clears it through the existing reset path (`invalid` false); not asserted per
      catalog, and no real-browser `requestSubmit` test yet.
- [x] **P72-T2 Print keeps a named `<details>` group whole** (audit 2, high). `keepOpenForPrint` opens members of
      `<details name>` one by one, which closes the others, and `afterprint` then leaves all closed. Snapshot names and open
      states, remove `name` while printing, restore both after. Verify: a two-member group prints both bodies (PDF text, as the
      audit did) and the DOM after print matches the DOM before.
      Done 2026-12-12: `shared/print-open.ts` (synced) and Blazor's `Details.razor.js` take a disclosure they open out of
      its group while printing and give its name back once it is closed. Every catalog's `Details` hands its own element
      to the helper, so only the ones print opens lose their name, and the reader's open member keeps it. Tests: the shared
      jsdom case, Blazor's `tests/js/element-modules.test.mjs`, and `browser-tests/print.browser.ts` in Chromium (where
      the group really is exclusive); each fails on the old code. The DOM after print is asserted; the PDF text is not.
- [x] **P72-T3 A disabled date-time picker submits nothing** (audit 3). Disable both hidden inputs (date and time zone) with the
      field, on creation and on update, in every catalog; read-only still submits. Verify: `FormData` before, while and after
      disabled, and read-only.
      Done 2026-12-12 in all nine catalogs: both hidden inputs carry `disabled` at creation and on every update (HTML and
      Web Components in `#syncState`; Nunjucks at render, as its `disabled` is a macro option). §7.94 in each spec and
      suite: the submitted entries before, while and after disabled, and read-only; each fails on the old code.
- [x] **P72-T4 Critical path: search the whole window for a late start** (audit 4). `shared/critical-path.ts` guesses a
      backward bound from the lag; a long closure hides a valid later start. Bound by the project finish and duration. Verify:
      the audit's case gives A 19 calendar days of slack and B zero; existing tests unchanged.
      Done 2026-12-13 in shared/critical-path.ts (synced to all nine TS packages) and Blazor CriticalPath.cs: the backward
      search starts at the first working day after the project finish and walks back, since any later day is cut to the finish.
      Test: B leads A by one working day, a 20-day closure, then C at the project end; A has 19 days of slack, B and C zero
      (old code: A critical, slack 0). Existing tests unchanged; shared coverage stays 100%. Also de-flaked the Svelte
      TransferList "nothing to focus" test, which assumed jsdom drops focus from a disabled button.
- [x] **P72-T5 Date parser: check year tokens before converting** (audit 5). Reject `2e3` and a five-digit year, keep
      `0099` as year 99, apply the two-digit pivot only to a two-digit token. Verify: the three inputs, the `69`/`70` pivot
      cases, and every committed date passes the picker's own ISO parser.
      Done 2026-12-12 in all nine catalogs: `parseDateInput` checks each token as written (digits only, day and month at
      most two, year at most four) before converting it, and only a two-digit year pivots, so a one- or three-digit year is
      now that year as written. Blazor also rejects the year 0, which C# cannot hold. §7.96 in each spec and suite; each
      fails on the old code.
- [x] **P72-T6 Date parser reads the picker's own display text** (audit 6). `en-US` shows `Dec 07, 2026` and rejects it.
      Strip the locale's literals (from `formatToParts`) before tokenising. Verify: a format-to-parse round trip over the
      label-pack locales, and the edit to `Dec 08, 2026` commits.
      Done 2026-12-12 in all nine catalogs. `parseDateInput` falls back to `parseDisplayDate`, which takes literals, month
      names and field order from the display format's `formatToParts` (Blazor: the culture's month names, genitive forms
      included, for its `dd MMM yyyy` display). Before: 16 of 40 probed locales rejected their own display (en-US, ja, zh,
      ko, th, ru, pt-BR, he, bn, vi, uk, hy, lv, bg, kk). After: 5,688 JS round trips over 79 locales and 4,032 Blazor ones
      over 56 cultures, short and long months, all pass. Blazor's month match also tried diacritic-stripped names first,
      which read Myanmar June as January; an exact match now comes first. §7.97 in each spec and suite (label-pack round
      trip, `Dec 08, 2026` commits); each fails on the old code. Known gap: Blazor displays `07 Dec 2026` where the JS
      ports show `Dec 07, 2026` (different formatters); both read back.
- [x] **P72-T7 Datetime mode accepts a separate AM/PM marker** (audit 7). Pass the whole time expression, day period
      included, to the time parser. Verify: `2026-12-07 4:30 PM`, a literal `T`, noon and midnight with `hour12`.
      Done 2026-12-13 in all nine catalogs: a new `parseDateTimeInput` tries each split (a run of spaces, or a `T` between
      digits) from the right and needs both halves, replacing the last-whitespace split that cut `4:30 PM` into `4:30` and
      `PM`. `parseTimeInput` now rejects a 12-hour marker with an hour outside 1 to 12 (`13:00 PM` was 13:00). §7.98 in each
      spec and suite: AM/PM, a literal T, noon, midnight, the display form with a comma, half a value refused. On old code the
      unit test fails only because the function is new; Svelte and React also have a field test (type, Enter, commits
      16:30) that fails on the old code with nothing committed.
- [x] **P72-T8 Filter: a first-century date is a date** (audit 8). Build the date with `setUTCFullYear` so 0099 is not 1999;
      a rule that fails validation must never become "match everything". Verify: equality in `0099` and `0100` for
      `toSql` and `toPredicate`, and an invalid leap day.
- [x] **P72-T9 Time zones: offsets in years 0 to 99** (audit 9, lower). Same constructor fix in `offsetMinutes` and the
      seasonal samples of `shared/zones.ts`. Verify: UTC either side of year 0100 gives 0 and the label reads `UTC`.
      Done 2026-12-12 with P72-T8: `isIsoDate` and `lastDayOfMonth` in `shared/filter-model.ts`, and `offsetMinutes` and the
      seasonal samples in `shared/zones.ts`, build dates with `setUTCFullYear`; synced to every catalog. Tests: equality in 0099
      and 0100 through `toSql` and `toPredicate`, an impossible leap day, and UTC at +00:00 either side of 0100; each fails
      on the old code. Blazor's `IsIsoDate` was already right (it gains the 0099 case); C# has no year 0, so `0000-02-29`
      is a date in the TypeScript ports only.
- [x] **P72-T10 Org editor: Property twice reuses the file-level drawer** (audit 10, lower). Verify: a second press leaves the
      text unchanged and puts the caret on the existing property; a different key goes into the same drawer.
      Done 2026-12-12: `addProperty` looks for a drawer at the top of the file as it does under a heading (one
      `intoDrawer` lookup in `shared/org-format.ts`, synced, and `IntoDrawer` in Blazor's `OrgFormat.cs`); the key is
      regex-escaped in TypeScript as it already was in C#. Tests in both fail on the old code.
- [x] **P72-T11 Eleventy: one visit per component page** (testing 1). Status and heading in one test, the slug in its title,
      distinct messages. Verify: the same slug set; a missing route and an empty heading still fail; about 666 fewer navigations.
      Done 2026-12-13: `e2e/component-pages.spec.ts` has one test per slug (`component page: {slug}`) that loads the page
      once and checks the status, then the H1, through `e2e/component-page-check.ts`, each failure naming the slug and what
      failed. The same 674 slugs; 675 tests instead of 1,349, so 674 fewer navigations; all pass in Chromium (58 s). A
      throwaway spec showed a missing route fails on the status message and a stubbed empty `<h1>` fails on the heading.
- [x] **P72-T12 Eleventy: reuse the closed axe result where nothing opens** (testing 2). Run axe again only when the opener
      changed something; keep both contrast passes and the opened-widget guard. Verify: identical findings by slug, state and
      rule on one build, including a widget whose violation shows only when open.
      Done 2026-12-13: the closed and opened sweeps are one test that loads each page once, scans it closed, opens it, and
      scans again only when the opener changed something; otherwise the closed result stands for the open state. The four
      assertions are kept (as `expect.soft`), with the opened-widget guard and both contrast passes. On one build, instrumented
      copies of the old and new specs gave identical findings (none) and opened 110 elements each, 5.5 min down to 3.0 min in
      Chromium. With planted violations (a visible `<img>` without alt on `card`, one inside a hidden panel on `button`)
      both gave `card image-alt` closed and open and `button image-alt` open only.
- [x] **P72-T13 Shared pure-function tests in Node** (testing 6). Node for the 44 measured files, jsdom for DOM files. Verify:
      the same test ids, skips and covered branches with `FAST_CHECK_SEED`.
      Done 2026-12-13: `shared/vitest.config.ts` defaults to Node; the 29 DOM test files carry `// @vitest-environment jsdom`
      (17 already did, 10 added, and their 27 package copies synced). With `FAST_CHECK_SEED=12345` the run has the same 2,253
      test ids and states (2,251 passed, 2 skipped), and the v8 coverage maps are identical statement by statement and branch
      by branch across all 65 measured files. 3.7 s down to about 2 s locally. The copies' packages pass, Angular included.
- [x] **P72-T14 One Playwright launch per example app in the accessibility job** (testing 4). Pass the spec paths to one
      invocation in `bin/ci`. Verify: `playwright test --list` matches (774 cases), and one report holds every failure.
      Done 2026-12-13: `accessibility_examples` in `bin/ci` passes the axe spec and the dialog and file-upload specs to one
      `playwright test` with no `--project`; the two extra specs are not in `crossEngineSpecs`, so they stay Chromium-only.
      `--list` is identical, case for case, to the three launches it replaces in all six apps: 816 cases (127, 129, 156, 163,
      157, 84; the task's 774 predates newer specs). The Solid app's job passed locally (84 cases, one launch); not yet run in CI.
- [x] **P72-T15 `bin/test` owns the five repeated checks; list C# projects once** (testing 5). Drop the repeats from
      `bin/ci --fast` and the verify job; `bin/check-package-metadata` finds `.csproj` files with `git ls-files`.
      Verify: the same 52 paths and diagnostics.
      Done 2026-12-13: `bin/ci`'s fast tier and verify job no longer repeat check-links, the registries, check-coverage,
      check-class-names and check-package-metadata, which `bin/test` runs. `bin/check-package-metadata` lists the C#
      projects once with `git ls-files` instead of two recursive globs: the same 52 paths, identical output, and identical
      diagnostics for a broken `<RepositoryUrl>`; 10.3 s down to 0.18 s locally.
- [x] **P72-T16 Shard the Eleventy sweeps** (testing 3), after T11 and T12. Deterministic slug batches as tests, two CI shards,
      the opened-widget threshold computed over the whole catalog. Verify: five comparable runs, the union of cases unchanged.
      Implemented 2026-12-13, open until the CI comparison: the sweeps are 8 fixed batches of consecutive slugs
      (`e2e/sweep-batches.ts`), one test each; the opened-widget guard is one test over the whole catalog; colour contrast
      moved to `wcag-contrast-sweep.spec.ts` so that Playwright's contiguous `--shard` split puts the WCAG sweep in shard 1 and
      the contrast sweep in shard 2 (Playwright 1.65 cannot weight shards, and `--shuffle` does not change the split).
      `ci.yml` runs the job as a two-shard matrix; `bin/ci --job eleventy-example 1/2` runs one shard. `--list`: 2,063 cases
      with unchanged titles, shards of 1,032 and 1,031 whose union is the full list. The 25 sweep tests pass in Chromium
      (3.5 min). Remaining: five CI runs compared with the single-job baseline (35 min 34 s in docs/ci-job-durations.md).
      Runs so far (2 of 5, 2026-12-13): bf4e8a4e0 shard 1 17 min 17 s, shard 2 16 min 9 s; cc2cdba98 shard 1 15 min 44 s,
      shard 2 16 min 25 s; b7c29452b (the first all-green run) shard 1 11 min 40 s, shard 2 16 min 6 s; 9436bf1fe shard 1 12 min 46 s, shard 2 15 min 17 s. The shards passed
      every time; consumer smoke (15 min 53 s) is now as long as the longer shard.
      Closed 2026-12-13 after six runs (table in docs/ci-job-durations.md): the longer shard took 15m 17s to 23m 39s,
      usually about 16 minutes, against 35m 34s as one job, and both shards passed every time.
- [ ] **P72-T17 Split consumer-smoke preparation by framework** (testing 7), once it finishes last. Verify: the same manifests,
      tarball contents and render results, one required smoke result.
      Measured 2026-12-13, run 49052057170: with the Eleventy job in two shards (about 16 min each), consumer smoke
      (15 min 5 s) is no longer the outlier; splitting it would shorten the run by about a minute. Held until it is the
      longest job again.
      _(2026-12-28: it was the longest again (20 min); its packages now build in parallel within the one job, P85-T29.)_
- [x] **P72-T18 css-what 6.2.2 under css-select 4 and 5** (Dependabot, GHSA-2xp8-p559-r942, medium: deeply nested selectors
      overflow the parser stack). 2026-12-10: every css-what 8.x copy moved to 8.1.0 (23 lockfiles); 6.2.2 is left in
      `angular-headless`, `angular-headless-identifiers`, `html-headless`, `html-headless-identifiers` and
      `html-css-js-examples`, pulled by dev tooling's `css-select` 4 or 5, and 6.x has no fix. Move the parent tool to a
      release that uses css-select 7, or override css-what to 8.1.0 only if that css-select still loads it. Verify: no open
      css-what alert, and those packages' tests pass.
      Done 2026-12-10: an override `"css-what@6": "8.1.0"` in those five `pnpm-workspace.yaml` files. css-select 4 and 5
      load the ESM-only 8.1.0 unchanged on Node 26 (`require(esm)`), checked first in a scratch install with cheerio and
      css-select 4. html-headless (555 WebdriverIO spec files), html-headless-identifiers (188), html-css-js-examples (13),
      angular-headless (3,078 tests) and angular-headless-identifiers (602) pass. No css-what 6 is left in any lockfile.

## Phase 73 — Antigravity audit of 30 November 2026 (2026-12-10)

From `doc/audits/antigravity.md` (22 defects, P0-1 to P3-4, at `3c7dfa724`; committed in `b12802fb9` with the fixes it
made in the same pass, and removed once copied here; read it with `git show b12802fb9:doc/audits/antigravity.md`; the theme
comments that cite its P2-3 refer to that copy). Assessment, 2026-12-10, each item checked on `origin/main`: fixed and still
fixed are P0-1 (no `CC-BY-NC-SA` in any manifest), P0-2 (the PHI answer in `SECURITY.md`), P0-3 (non-affiliation notices),
P1-2 (`bin/check-ci-green` reads the jobs), P1-3 (no `aria-query`), P1-7 (`make test` runs `bin/test`), P2-5, P2-7, P2-8 and
P3-1. P1-6 (no human screen-reader or clinical review) is already P16-T9 and P49-T9 to T12. Open: the items below. Advice: the
count check first (done), then the smoke test, because a package that does not load is the failure a consumer meets first;
the architecture decision last, as a written choice rather than a rewrite.

- [x] **P73-T1 Counts outside the files `bin/check-counts` read** (audit P1-5). Done 2026-12-10: the catalog has 674
      components (486 core, 188 national), but `llms.txt`, `llms.json`, `index.md`, `INSTALL.md`, `COMPARE.md`,
      `AGENTS/examples.md` and five spec topics said 661, 666 or 608, the site's `llms.*` said Web Components covers 631 of 666
      (it is 639 of 674: 35 core components are permanently excluded), and `llms.txt` omitted the CECILL-B licence added
      2026-12-09. All corrected. `bin/check-counts` now also reads `index.md`, `INSTALL.md`, `COMPARE.md` and the
      architecture, frameworks, components and helpers topics, and matches "N accessible components", "(N entries)" and a
      count split across a line break; a range ("100–200 components") is exempt. Verify: `bin/check-counts` OK; setting any
      one of those back to 666 fails it.
- [ ] **P73-T2 Smoke-test every published npm package** (audit P2-4). `bin/smoke-packages` installs 73 of the 196 published
      `@lilydesignsystem/*` packages (the nine headless libraries, the nine identifier add-ons and nine pickers in six catalogs).
      It does not load `search-picker`, `time-zone-picker`, `color-picker`, `picker-bar`, `data-grid`, `kanban-board`,
      `gantt-chart`, `calendar`, `filter`, `markdown-editor`, `org-editor` or `locale-translations` in any catalog. Add them,
      generated from `bin/list-helper-packages` so a new helper is covered without an edit. Verify: the script's package count
      equals the published count; a package with a broken `exports` entry fails it.
- [ ] **P73-T3 One locale-translations payload, not ten** (audit P2-2). Ten `*-locale-translations` packages each ship the same
      ~1.7 MB of JSON. Decide, in `spec/helpers`, whether they depend on one framework-neutral package or keep the copies (the
      copy model keeps each subproject publishable on its own, which the audit's 2.2 acknowledges). Verify: the decision and
      its reason are in the spec; if shared, `bin/check-package-sizes` shows the drop.
- [ ] **P73-T4 Decide the copy-sync model at its current size** (audit P2-2). `bin/sync-shared-modules` copies `shared/` into
      several hundred files, and `DataGrid` and `DateTimePicker` are each written nine or ten times. Record in `spec/tooling`
      what the copies cost (lines, sync time, drift found by `--check`) against a shared package per runtime, and which one Lily
      keeps. No code change until the decision is made. Verify: the measured numbers and the decision are in the spec.
- [ ] **P73-T5 The one-time publishing setup outside the repository** (audit P1-1, needs the maintainer). Confirm the
      `production` environment has required reviewers, that npm Trusted Publishing is bound to `publish.yml` and `production`
      for the `@lilydesignsystem` scope, that the nuget.org policy names the same environment, and that no long-lived
      `NPM_TOKEN` remains. Verify: `gh api repos/LilyDesignSystem/lily-design-system/environments/production` lists reviewers;
      the npm and NuGet settings pages show the bindings; `gh secret list` has no `NPM_TOKEN`.

## Phase 74 — Dependency follow-ups from the 2026-12-10 update

The 2026-12-10 update moved every package to its newest minor and patch releases (`--cooldown 1`, so nothing inside pnpm's
one-day minimum release age), Analog to 3 and Storybook to 11. Two releases were held back, because each broke something
that a version bump should not.

- [ ] **P74-T1 Prettier 3.10 and prettier-plugin-svelte 4.2.** Both change the formatting of about 860 files, many of them
      generated or synced copies. Pinned at `~3.9.10` and `~4.1.1` in the root `package.json`. Upgrade in its own commit:
      bump, format the sources, re-run every generator and `bin/sync`, `bin/sync-special-files` and
      `bin/sync-shared-modules`, and never pass a generated file to Prettier by path. Verify: `pnpm format:check` and every
      generator's `--check` pass.
- [x] **P74-T2 Eleventy 3.1.8 escapes every page.** (done 2026-12-24)
      Eleventy 3.1.8 and 3.2.0 use upstream `nunjucks` 3.2.4, which escapes `caller()`; an override gives Eleventy the patched
      `@11ty/nunjucks` 3.3.0 that the app itself uses. On 3.2.0 the built site is identical to the one from 3.1.7, file for file.
      Original: with 3.1.8 the Nunjucks example app's component pages render their demo
      markup as text (`&lt;h2&gt;Default` in `_site`), so the axe sweep passes on pages with no widgets in them and most
      e2e specs time out. Pinned at exactly `3.1.7` in `lily-design-system-nunjucks-eleventy-examples`; do not merge a
      Dependabot bump to 3.1.8. Find whether the change is Eleventy's (a release note or an issue) or this app's
      configuration, and fix the cause. Verify: on the new version `_site/components/button/index.html` contains
      `<h2>Default</h2>`, and the axe sweep fails when a demo button has no name.
- [ ] **P74-T3 An intermittent WebKit test.** `e2e/clinical-reflow.spec.ts` "a wide clinical table scrolls by keyboard in
      its own named region" in the SvelteKit app failed twice and passed three times on the same code on 2026-12-10
      (WebKit only: after ArrowRight the region's `scrollLeft` stayed 0). Find whether the key press races the focus or the
      layout, and fix the cause in the page or the test; do not add a retry. Verify: 50 consecutive runs pass in WebKit.
      Also seen once, on a loaded machine: `e2e/book-an-appointment.spec.ts` "Keep my answers returns to the same step"
      timed out at 30 s in Chromium, then passed on the next run.
      Seen again 2026-12-10 with the machine's load average above 90: bUnit's
      `TextAreaInputWithCharacterCounterTests.Typing_is_announced_once_after_the_pause` (twice), and 30-second timeouts in
      Firefox in the Nunjucks app's `rail-nav` and `component-pages` specs, the Blazor app's accessibility spec and the
      SvelteKit app's responsive spec. Each passed when its job ran alone. A test that waits on a real timer is the cause.
      Progress 2026-12-11: the bUnit tests no longer name two-to-four-second limits; `TestWait.cs` sets bUnit's default
      wait to 30 seconds for the whole test assembly (a wait returns as soon as its assertion holds), and
      `TestWaitTests` pins it.
      The WebKit scroll test is fixed (2026-12-11). Cause: it pressed ArrowRight before Svelte had hydrated, and WebKit
      does not scroll a focused overflow region by keyboard until then. The key event reaches the region, nothing
      cancels it, and the region is scrollable (570 px in 272 px), but `scrollLeft` stays 0; once hydrated, the same key
      scrolls it. With the app's JavaScript delayed 1.5 s the old test failed every time. The test now waits for
      `networkidle` first, as the app's other specs already do. It passed 4 of 4 runs with the JavaScript delayed and 50
      of 50 runs in WebKit.
      `book-an-appointment.spec.ts` had the same race in Chromium: "Start now" clicked before hydration was lost and the
      next step never came. Its thirteen page loads now go through one `open(page)` that waits for `networkidle`; with
      the JavaScript delayed 1.5 s the old spec fails and the new one passes, and all 18 tests pass.
      Left: the Firefox axe scans that time out at 30 s under load (nine on 2026-12-11, load average about 50). On a quiet
      machine the 38 scans take 2 to 6 s each, so this is CPU starvation, not a slow test: lower `LILY_CI_WORKERS` for the
      Firefox project in `bin/ci` when the machine is loaded, rather than raising the timeout. Also find out whether real Safari has the same pre-hydration gap; if it does,
      it is a defect for keyboard users on a slow connection, not only a test-timing problem.
      Seen once 2026-12-12 (load average about 45): the SvelteKit app's `e2e/nest-nav-theme.spec.ts` "a level slides in
      mirrored for right-to-left" read `--lily-nest-side` as 1, not -1, in Chromium; it passed 50 of 50 runs alone. Check
      whether something in the app (the locale picker restoring `dir`) resets the root's `dir` after the test sets it.
      Progress 2026-12-13: the only writer of the root's `dir` is the locale picker's first apply, at hydration (a
      setAttribute hook with stack traces; the server's `<html>` has none). In every run here it lands before
      `networkidle` (also with the CPU throttled 20 times), so the one failure was a hydration that finished later, under
      load. `nest-nav-theme.spec.ts` and `rail-nav.spec.ts` now wait for that write (`html[dir]`) before setting
      `rtl`: a condition, not a retry; 50 of 50 runs pass. And the Firefox starvation: every Playwright config with a
      Firefox project (11) takes `LILY_CI_FIREFOX_WORKERS` as that project's worker limit, which `bin/ci` sets to half
      a lane's workers when the load average is above half the cores at the start of a run; checked by the tests'
      parallel indexes (Firefox in one slot with the limit at 1, six without). Left: whether real Safari has the
      pre-hydration keyboard gap.
- [x] **P74-T4 The docs site type-checks, and CI checks it.** `pnpm run check` in `lilydesignsystem.github.io` reported one
      error, in `SitePreferences.svelte`: `sitePickerLabels` returned a partial set of names where the picker bar requires
      all of them. It is now generic in its fallback, so the site's complete strings stay complete. `bin/ci`'s lighthouse
      job runs the check before it builds. Verified 2026-12-11: the check exits 0, and 1 with a planted type error.

## Phase 76 — Lessons from human-kit design (2026-12-10)

From [spec/lessons/human-kit-design](spec/lessons/human-kit-design/index.md), in priority order. Nothing built yet.

- [ ] **P76-T1 Contrast of value-bearing fills and translucent colours.** Add the WCAG 1.4.11 non-text pairs to
      `bin/check-theme --contrast` (field and checkbox borders, `progress` and `meter` fill and track, `switch` thumb and
      track, the selected `segment-group` item) and blend each translucent value over every surface it can sit on, judging the
      worst. Gate light and dark; report the rest. Verify: a planted 2.5:1 field border fails the gate.
      Progress 2026-12-10: the gate has the field border (composited over the field's fill) and the primary fill on the
      three base surfaces. It found the border below 3:1 in 60 of 65 themes (light 2.37:1); the shared formula is now 60%
      of the content colour, and the old 40% fails the gate. Reported, not gated: 5 themes' borders and 18 themes'
      primary fills. Left: a control drawn with `--lily-border` (a rule that fails it), a track against the page, and
      the 23 reported theme pairs.
      Progress 2026-12-13: rule 23 in `bin/check-theme` fails a field hook (`-input`, `-search`, `-search-field`,
      `-textarea`) whose border is `--lily-border`. It found 195 (three rules in each of the 65 themes: the data-grid,
      kanban, Gantt and calendar search fields, the markdown and org editor text areas), now `--lily-border-strong`.
      Later the same day: rule 24 gives the switch, progress and meter tracks an inset `--lily-border-strong` line; rule 25
      fails a pseudo-element inside `:where()`, which had silently dropped six rules in every theme (dialog backdrops,
      `menu-group::before`, the progress and meter colours, reduced motion on `::before`/`::after`). Checked in Chromium:
      progress and meter now take the theme's colours. Left: Chrome draws the meter's value thinner than its track (an inner
      box the theme cannot size), and the 23 reported theme pairs.
- [x] **P76-T2 A density the page can force.** Add `data-density="touch"` (forces the 44 px targets anywhere, nearest
      wins) to the themes' shared coarse-pointer section; `compact` never goes below 44 px under a coarse pointer. Verify:
      `bin/check-theme` pins the section in all 65 themes; an example-app test measures a button in each mode.
      Done 2026-12-12: the shared section adds `@scope ([data-density="touch"]) to ([data-density]:not([data-density="touch"]))`
      with the same hooks, so a nearer `compact` (or any other value) ends a touch region and a nested `touch` starts one
      again; the `(pointer: coarse)` rule is untouched, so `compact` cannot shrink a target on a touch screen. A custom
      property would have inherited the right way, but the section is unlayered and would then override every theme's own
      control sizes. `@scope` is Baseline in current Chrome, Safari and Firefox; an older browser just does not force the
      sizes. Rule 5 keeps the section identical and the new rule 22 requires the `@scope` rule (a planted change fails
      both). The SvelteKit app's `e2e/density.spec.ts` measures a button with a mouse (under 44, then 44 with `touch` on
      the page, under 44 again with `compact` nearer, 44 with `touch` nearer still) and on a Pixel 7 with `compact` (44);
      with the old themes it fails. A Density choice in the settings picker is a separate, later task.
- [x] **P76-T3 Hover only where a pointer can hover.** Wrap the themes' `:hover` rules in `@media (hover: hover)` and keep
      the `:focus-visible` twin outside it. Verify: a `bin/check-theme` rule fails a bare `:hover`; a `hasTouch` test taps a
      button and finds no hover style. Done 2026-12-12: all 859 `:hover` rules in the 65 themes are inside the query. 195
      were split, because one `:where()` list also held a `:focus-visible` twin (quick exit, cookie banner) or a state that
      must show without a pointer (a menu item's `[aria-selected]`); those stay outside. `bin/check-theme` rule 21 fails a
      bare `:hover` (a planted one fails it). The SvelteKit app's `e2e/hover-touch.spec.ts` taps a button on a Pixel 7
      profile and finds its resting colour, and hovers it with a mouse and finds the hover colour; with the old themes the
      tap test fails.
- [x] **P76-T4 Popups opened inside a modal.** A composed page per example app with a `dialog` and a `drawer` holding
      `select`, `combobox`, `dropdown-menu`, `popover`, `tooltip` and `date-time-picker`. Verify: a Playwright spec
      operates each by keyboard and pointer; the modal stays open and focus returns inside it.
      Progress 2026-12-13: `/popups-in-a-modal` in the SvelteKit app, with `e2e/popups-in-a-modal.spec.ts` (14 checks: select,
      combobox by keyboard and pointer, dropdown menu, popover, tooltip and axe, in a dialog and a drawer). It found a
      defect: Escape with a popover open inside a modal closed the modal too, because the modal's keydown handler ran
      before the browser's light dismiss. Fixed in Svelte (`popupTakesEscape` in `Dialog/modal.ts`, used by Dialog,
      Drawer, Sheet, FileDialog and SlideOutDrawer; `Dialog/popup-escape.test.ts` fails without it). Left: the
      `date-time-picker` (not a dependency of the SvelteKit app) and the page in the other example apps.
      The React (Next) app has the page and spec too (14 checks pass in Chromium); with the Escape fix taken out of its
      Dialog the popover check fails. Left: the page in Solid.
      The date-time picker is on the Nunjucks page, the one example app that includes the helper (as `/pickers/` does):
      its calendar opens inside the dialog and the drawer, and its own Escape closes only the calendar, focus back on its
      button (2 more checks, 16 in all, 80 runs pass; without the calendar's `preventDefault()` on Escape they fail).
      The other apps do not depend on the helper; adding it to each is its own decision, not part of this task.
      The Vue (Nuxt) app has it too (14 checks pass). It found that P76-T4a had missed Vue's own Dialog: its Escape
      keydown handler closed the dialog along with the popover (Drawer, Sheet, FileDialog and SlideOutDrawer were
      fixed). Fixed in `Dialog.vue`; `popup-escape.test.ts` now covers Dialog and fails without the fix. The other
      libraries' Dialogs were checked: each has the guard (Blazor's through the shared `Drawer.razor.js` open()).
      The Angular app has it too (14 checks pass; without the Escape guard in its Dialog the popover check fails). A
      follow-up it found: Angular's `lily-menu-item` host is an inline box around the block `menuitem`, and Playwright's
      pointer click landed on the host (a real mouse click reached the item). The page sets `display: contents` on
      it; whether every Angular wrapper host should do the same, as the headless rules allow, is not yet decided.
      The Blazor app has it too (14 checks; 280 runs pass; without the Escape guard in `Drawer.razor.js` the popover check
      fails). It found a defect in Blazor's Combobox: a report from its key module, handled a round trip late, re-rendered
      `aria-expanded` and pushed the older state back, undoing keys pressed since, so Escape, Down, Down, Enter could
      choose the first option (3 of 140 runs). Fixed: the module shows or hides the list itself, and C# renders and sends
      only a change the page makes (`shared/combobox-client.js` `sync()`, `Combobox.razor`). Tests: two bUnit tests
      (one fails without the fix), `tests/js/combobox.test.mjs` (two of three fail without it). The spec waits for the
      modules to load and retries its first key, as `keyboard.spec.ts` does: a key before the module attaches is lost.
      The HTML app has it too, in the HTML library's markup, with `shared/combobox-client.js` now copied into the app (14
      checks, 70 runs pass; without the page's Escape guard the dialog checks fail). Building it found that HTML's dialog,
      drawer and sheet snippets lacked the P76-T4a check (fixed separately). Its spec reaches Save with Tab, because the
      shared tooltip trigger shows on keyboard focus or hover, not on a focus set by script.
      Nunjucks has it too, from the catalog's macros with no Escape handler of its own: the browser closes an open
      popover="auto" first and fires no `cancel`, so the modal stays open (14 checks, 70 runs pass; a page handler that
      closes on any Escape keydown fails them). The app now copies `combobox/combobox.js`.
      Alpine has it too, from the plugin's components (14 checks, 140 runs pass). Building it found the Alpine popover and
      menu Escape bug above; without that fix the menu checks fail every time.
      Done 2026-12-27: the Solid app has the page and spec (its app now installs a release with `SortableList` and the
      current Dialog). Chromium only, as in the Svelte and React apps: WebKit on macOS does not focus a clicked opener.
- [x] **P76-T4a The first Escape closes a popup inside a modal, in every catalog.** React, Vue, Solid, Angular, Web
      Components, Blazor, Nunjucks, HTML and Alpine: the modal overlays' Escape keydown handlers close the modal even while
      a `popover="auto"` inside it is open. Port Svelte's `popupTakesEscape` check to each. Verify: a test per catalog
      that fails without the check, and the popups page in that catalog's example app.
      Progress 2026-12-13: React done (`popupTakesEscape` exported from `Dialog.tsx`, used by the same five components;
      `components/popup-escape.test.tsx` fails 6 of 12 without it; suite 3550 passed). Vue and Solid done: Vue's four
      keydown handlers (Drawer, Sheet, FileDialog, SlideOutDrawer; its Dialog closes on the native `cancel` only, which the
      browser does not fire for an Escape that closes a popover) with the helper in `dialog.ts`, test fails 5 of 10
      without it, suite 3958; Solid's five with the helper in `Dialog.tsx`, fails 6 of 12, suite 3507. Angular and Web Components done: Angular's three keydown
      handlers (Dialog, Drawer, Sheet; FileDialog and SlideOutDrawer close on `cancel` only), helper in `Dialog.ts`, test
      fails 4 of 8 without it, suite 3093; Web Components' five, helper in `lib/modal-dialog.ts`, fails 6 of 12, suite 4336. Blazor, HTML and Alpine done, so every catalog: Blazor's `guardEscape`
      in `Drawer.razor.js` (shared by its modals) now also stops an Escape that closes a popover inside, before Dialog's C#
      keydown handler sees it; a Playwright test in `e2e/dialog-modality.spec.ts` fails without it. HTML's three keydown
      handlers (file-dialog, alert-dialog, slide-out-drawer) inline the check; `components/popup-escape.test.js` (wdio, a
      real browser) fails 3 of 3 without it. Alpine's `lilyDialog` and `lilyModalSurface` in `lily-alpine.js`; the
      generated tests from `families/overlays.mjs` fail 5 without it; suite 1302. Nunjucks needs nothing: its modals close
      on the native `cancel` only.
      Correction 2026-12-13: two catalogs had been missed. Vue's Dialog has a keydown handler after all (fixed with
      P76-T4 in Vue), and HTML's dialog, drawer and sheet snippets closed on any Escape keydown. They now inline the
      check; `components/popup-escape.test.js` covers all six HTML modals, and the dialog case fails without it. Nunjucks
      and Alpine have no keydown handler on their modals (checked).
      A second gap, found by Alpine's /popups-in-a-modal: a popup that closes itself on Escape must also mark the key
      handled. Alpine's lilyPopover and its menus (dropdown-menu, split-button, action-group, context-menu) closed
      without `preventDefault()`; the hide reaches the browser before the dialog's own Escape check, so the dialog
      found no open popup and closed too: always for the menus, about one Escape in seven for the popover. Both now
      call `preventDefault()`, and the shared popover tests check it. The other catalogs were swept on 2026-12-13:
      every self-closing menu already called it (`shared/menu-keys.ts` too), except HTML's contextual-help fallback
      for engines without the Popover API, now fixed and tested.
- [x] **P76-T5 Usage examples name only components their catalog has.** Done 2026-12-11. `bin/generate-examples`
      did not check. Every app it serves (Svelte, React, Solid, Vue, Angular, Blazor, Nunjucks, HTML) has all 674
      components, and Web Components, the one catalog with gaps, has no generated examples, so the live risk was a
      name no catalog has. There were four: the Gantt table docs and comments taught `GanttTableBody`, `GanttTableHead`,
      `GanttTableRow` and `GanttTableFoot` (the components are `GanttTableTbody`, `GanttTableThead`, `GanttTableTr`,
      `GanttTableTfoot`), and the `pin-input-div` doc taught `PinInput`. They are renamed in 137 files, docs and
      comments only; the code already used the right names. `bin/generate-examples` now fails, with or without
      `--check`, when a usage tag is neither a catalog component nor one of the consumer's own placeholders listed in
      `CONSUMER_TAGS`. Verified: a planted `<GanttTableHead>` exits 1; the clean tree exits 0. Chakra's `PinInput` in
      `docs/migrating` is Chakra's own name and is kept.

## Phase 77 — Lessons from svelte-sortable-list (2026-12-10)

From [spec/lessons/svelte-sortable-list](spec/lessons/svelte-sortable-list/index.md), in priority order. Nothing built yet.

- [ ] **P77-T1 Focus stays on the move button in every framework.** A Playwright spec in all ten example apps presses "Move
      down" three times and "Move up" once by keyboard and asserts focus stays on the same item's button. Where a keyed update
      moves the focused `<li>` and focus falls to `<body>`, the item restores it after the render. Verify: the spec fails
      with the restore removed.
      Progress 2026-12-10: found and fixed in Svelte. In Chromium a keyed update moved the focused `<li>` and focus sat on
      `<body>` until a zero-delay timer ran, so a second key press was lost; the item now restores focus in a microtask
      (Svelte, React, Vue, Solid, Angular; Blazor already restores after render). React was probed in three browsers and
      was never affected. `/sortable-priorities` and `e2e/sortable-priorities.spec.ts` in the SvelteKit app prove it and
      fail with the old helper. Left: the same page and spec in the other nine example apps.
      Progress 2026-12-13: the React (Next) app has `/sortable-priorities` and the same spec, run in Chromium, Firefox and
      WebKit; it passes, and fails when the page keys each item by its index, so the item mounts afresh and focus is lost.
      The Vue (Nuxt) app has it too, in all three engines; there the spec fails in all three with the item's focus restore
      removed, and it waits for hydration first (a key pressed on the server-rendered page reached no handler in WebKit).
      Angular has it too, in all three engines, and fails in all three with the item's focus restore removed. Zoneless
      Angular renders after the click, so two things the other apps got away with did not hold: the page moves a topic by
      name (a second press before the render carried the old index and moved a different topic back), and the spec's
      order checks now retry (in all four apps), because the moves can land after the key presses return.
      Left: Solid (its app installs solid-headless 0.7.0 from npm, which has no SortableList; waits for the 0.7.1
      publish), Blazor, Web Components (no example app of its own), HTML, Nunjucks and Alpine.
      The HTML app has it too (`sortable-priorities.html`), with `assets/js/sortable-list.js` generated from
      `shared/sortable-list.ts` by bin/sync-shared-modules; the list moves its own items and the page only says each move.
      The spec passes in all three engines and fails in all three when the shared mover moves the pressed item itself.
      Nunjucks has it too (`/sortable-priorities/`, the catalog's macros and its sortable-list.js, copied by
      .eleventy.js), with the same result in all three engines.
      Alpine has it too (`/sortable-priorities/`, the plugin's `lilySortableList`, the status set from its `move`
      event), in Chromium, the one engine that app runs; it fails there when the shared mover moves the pressed item.
      Blazor has it too, in all three engines, and it found two defects in WebKit, where Blazor Server applies the render
      one round trip after the press. A keyed move dropped focus to `<body>` until SortableListItem's FocusAsync came
      back, so a key pressed in between was lost. And a Space press, which clicks on keyup, lost its click when the render
      moved the button mid-press. The new SortableList.razor.js fixes both in the browser: a MutationObserver puts focus
      back on the pressed button straight after the batch, and a Space press that ends on its button with no click is
      clicked once. The page moves a topic by name, and the Blazor and Angular docs now say to. 72 of 72 runs pass; 6 of
      24 fail without the script and 4 of 24 without the Space part.
      Left: Solid, which waits for the solid-headless 0.7.1 publish (its app installs 0.7.0 from npm, which has no
      SortableList).
      Solid has it too (2026-12-27), and it found a library defect in Firefox: Solid moves a row with `moveBefore`, Firefox
      lays it out late, and a key pressed before then went to `<body>` (19 of 20 runs). `shared/sortable-focus.ts` now reads
      the button's box after restoring, in Svelte, React, Vue, Solid, Angular and Blazor; with it the Solid app passed 40 of 40. The spec fails in WebKit and Firefox with the restore removed. Left: publish the fix, then drop the Firefox
      `test.fixme` in the Solid app's `e2e/sortable-priorities.spec.ts`, which installs solid-headless from npm.
- [x] **P77-T2 The words to announce a move.** Document a position template paired with `status` (polite) in the
      component docs and every example demo; add the strings to a `sortable` section of the label packs as unreviewed drafts.
      Verify: the example-app spec reads the status after a move.
      Progress 2026-12-10: the SvelteKit `/sortable-priorities` page pairs the list with a polite status line and its spec
      reads it. Left: the component docs, the other apps and the label packs.
      Progress 2026-12-13: "Announcing a move" in `components/sortable-list` (index.md and AGENTS.md): a position template
      with the numbers through `Intl.NumberFormat`, one message per move; `/appointment-questions` also says removes. Left:
      the other apps, and a `sortable` label-pack section, which needs a labels type in every port (bin/check-label-packs
      checks pack keys against them) before 63 draft translations.
      Later the same day: the polite status after a move is in every example app but Solid's (P77-T1), each spec reading
      it. Left: the `sortable` label-pack section.
      Done 2026-12-28. All 64 packs include `sortable.moveAnnouncement` with the item, one-based position and
      count. The 63 translations outside English are unreviewed drafts. The TypeScript and Blazor loaders format
      both numbers and preserve literal text in the item name. All nine npm packages passed their tests and builds,
      all 18 Blazor tests passed, and both Chromium checks in the SvelteKit sortable priorities example passed.
- [x] **P77-T3 Move to the top and the bottom.** Optional `moveFirstLabel` and `moveLastLabel` add two buttons, aria-disabled
      at the ends, in every catalog. Verify: tests in every catalog; focus stays on the pressed button.
      Done 2026-12-13: `sortable-list-item-first` before move up and `sortable-list-item-last` after move down, each only
      when its label is given (Svelte, React, Vue, Solid, Angular, Blazor, Web Components, Nunjucks; HTML and Alpine write
      the buttons in their markup). The shared mover moves the other items, not the pressed one, so focus stays put; tests
      in the shared module and all eight rendering catalogs, two of which fail against the old Svelte item.
- [x] **P77-T4 Controls inside an item.** A demo with a text field and a "Remove" button in each item; specify focus after a
      remove in `components/sortable-list-item/AGENTS.md`. Verify: an example-app test types in the field and removes an item
      by keyboard.
      Done 2026-12-13: `/appointment-questions` in the SvelteKit app (a text field, a Remove button and the four move buttons
      in each item) and `e2e/appointment-questions.spec.ts`: typing and Home/arrow keys stay in the field; after a remove
      focus goes to the next Remove button, the new last one, then "Add a question" (the spec fails with the focus step
      removed). The rule is the "Controls inside an item" section of the item's AGENTS.md.
- [x] **P77-T5 A dragging recipe that keeps the buttons.** `recipes/sortable-list/drag.html` with Pointer Events, the
      buttons and the status kept, and the limits (stacking contexts, long press on touch, the scrolling ancestor) listed.
      Verify: `bin/check-recipes`.
      Done 2026-12-13: a handle (`sortable-list-item-handle`, `aria-hidden`, pointer only) on each item beside the
      buttons, the pointer steps and Escape to cancel in the comment, and the four limits (reduced motion as well).
      `bin/check-recipes` (21 recipes) also now matches a class to the exact slug or the longest prefix, so
      `sortable-list-item` is no longer taken for a sub-class of `sortable-list`.
- [ ] **P77-T6 Screen-reader pass (needs people).** VoiceOver on macOS and iOS and NVDA on Windows: position read on each
      item, button names, aria-disabled ends, the status after a move. Record results in both `AGENTS.md` files; lift
      "experimental" only after they pass.

## Phase 78 — Component card images (2026-12-10)

Contract: [spec/components](spec/components/index.md#card-images).

- [x] **P78-T1 An image for every component.** `bin/generate-component-images` draws
      `assets/images/components/{slug}/{slug}@600x400.svg` for all 674 components from recipes in `bin/component-images/`:
      486 core images, each different, and one shared by the 188 national identifiers. Light and dark forms. Verified:
      `--check` in `bin/test` fails on a missing recipe, a duplicate or a stale file.
- [x] **P78-T2 Cards on the components page.** The docs site's `/components/` is a grid of cards (image, name as the link,
      description) with the search and the Purpose filter kept, and the national identifiers in their own list. Verified:
      `tests/component-cards.spec.ts` (images load, empty alt, whole-card target, no overflow at 320px).
- [x] **P78-T3 Deploy the site.** Deployed 2026-12-10 with the maintainer's go-ahead: a fast-forward subtree export to the
      Pages repository on GitHub and GitLab (Codeberg rejected the key). Verified: the live page has the cards and
      `/assets/images/components/alert/alert@600x400.svg` returns 200.
- [ ] **P78-T4 A national identifier image per country or kind.** Replace the shared image: at least one per kind (health,
      tax, passport, identity card), with an `-input` and a `-view` form. Verify: `--check` then requires them unique.
- [x] **P78-T5 The images in the example apps.** Show the card image on each app's `/components` index, from the same
      `assets/` tree. Verify: each app's components-index test.
      Progress 2026-12-14 (SvelteKit): `bin/generate-component-images` also writes the tree to
      `lily-design-system-svelte-sveltekit-examples/static/assets/images/components/` (its `--check` covers the copy), and
      `/components` is a grid of cards: the image (empty `alt`, lazy), the name as the link, whose `::after` covers the card,
      and the description. Verified: `e2e/components-index.spec.ts` (every card has its image, it loads, a click on the image
      opens the component, no overflow at 320px; fails with a wrong image path). React (Next.js) the same, 2026-12-14:
      `public/assets/images/components/`, styles in `assets/css/app-shell.css`. Vue (Nuxt) the same, 2026-12-14,
      `public/assets/images/components/`. Angular (Analog) the same, styles in `src/styles/app-shell.css`. Solid the same, its old
      `component-index` list classes renamed to the shared `component-index-list` ones. HTML the same: its script builds each
      card, images in `assets/images/components/`. Nunjucks (Eleventy) the same: images in `src/assets/images/components/`,
      styles in `src/assets/css/pages/components-index.css`. Alpine the same: `build.mjs` writes each card, images in
      `assets/images/components/`, a new `e2e/components-index.spec.ts`. Blazor the same:
      `Components.razor`, `wwwroot/css/app-shell.css`, images in `wwwroot/assets/images/components/`; the filter tests now wait
      for the circuit's websocket, since the larger page connects later. Done in all nine web example apps.
- [x] **P78-T6 Firefox and Safari.** Confirm an image follows a dark theme picked on the site in Firefox and Safari, as it
      does in Chromium; where it does not, say so on the page's spec.
      Done 2026-12-13: in Playwright, Chromium and Firefox follow the page's `color-scheme` in an `<img>`; WebKit follows
      only the system setting, so Safari shows light images under a dark theme on a light system. Said so in
      [spec/components](spec/components/index.md#card-images). Not checked in Safari itself.
- [ ] **P78-T7 A second look at the drawings.** Review the 486 with a designer; redraw any that do not say what the
      component is for. Known rough ones: `candlestick-chart` (a wick leaves the axes), `framer`, `screen-reader-span`.
- [x] **P78-T8 Output options for other projects.** `bin/generate-component-images` takes `--out`, `--pattern`,
      `--catalog`, `--categories`, `--recipes`, `--only`, `--stdout`, `--allow-missing`, `--quiet` and `--help`, and its
      header documents each with examples. Verified: the default run and `--check` are unchanged (0 files written; a
      stale file still fails); each option run against a scratch catalog and recipe folder; a bad option exits 2.

## Phase 79 — Framework documentation pages (2026-12-10)

Contract: [spec/examples](spec/examples/index.md#framework-pages-on-the-docs-site).

- [x] **P79-T1 Pages per framework.** `/{framework}/components/` and `/{framework}/components/{slug}/` on the docs site for
      Svelte, React, Vue, Solid, Angular, Web Components, HTML, Nunjucks, Alpine and Blazor, from
      `bin/generate-framework-docs` (`--check` in `bin/test`), linked both ways with the catalog pages and listed in the
      sitemap. Verified: `tests/framework-pages.spec.ts` (import line per framework, own documentation, 404 for a
      component a framework leaves out, reflow at 320px).
- [ ] **P79-T2 Deploy the site (needs the maintainer).** The built site grows from about 276 MB to about 640 MB; GitHub
      Pages allows 1 GB. Verify: the live URLs answer.
- [ ] **P79-T3 Keep the site under the size limit.** Measured 2026-12-11 on `/svelte/components/alert/` (55 KB): the
      page header is 31 KB of it, because the locale picker's 124 options and the theme picker's 65 are server-rendered
      into every page; over about 10,500 pages that is roughly 315 MB of the 640 MB. The document itself is carried
      three times (HTML, hydration data, `__data.json`), about 10 KB each. Passing shorter lists from the site is not a
      fix: the theme picker checks a stored theme against its list when it mounts and would drop it. Do, in order:
      (1) in the picker helpers, render a listbox's options when it is first opened, not before, in every catalog (a
      behaviour change: tests that read options from a closed picker change); (2) a size budget for the built site in
      `bin/test` or `bin/ci`; (3) only if still needed, no framework pages for the 188 national identifiers (about
      110 MB). Verify: the built site is under 400 MB and a saved theme still restores.
- [x] **P79-T4 Written pages where a catalog has none.** Solid, Web Components, HTML and Alpine show the implementation
      in place of a page; React and Vue lack 19. Write them in the framework's own terms. Verify: the generator reports
      no component without a document.
      Progress 2026-12-13: React and Vue are complete. Their 13 missing pages each (13, not 19) are written from each
      implementation's own header comment, in that framework's terms. The props each comment lists were checked against
      the props the code declares, and none had drifted. Three stale examples were fixed in the comments as well:
      `TextInputWithSearch` in React and Vue left out its two required labels, and the Vue one bound `@search`, which
      a test showed never reaches its `onsearch` prop. Vue `BarcodeImage` had no example. Left: Solid, Web Components,
      HTML and Alpine, which have no pages at all.
      Later the same day: four Vue components took a callback prop that names no DOM event (`Banner` and
      `MedicalBanner` `onclose`, `TextInputWithSearch` `onsearch`, `EditableForm` `oncancel`), so a Vue listener
      (`@close`, `@search`, `@cancel`) fell through to the root element and never ran. Each now also emits the event
      (`vue-events.test.ts`: 4 of 5 fail without it); the prop still works. `Form`, `DataFilterForm` and `FileUpload`
      are left as they are: their names are native events that bubble to the root, and `<Form @submit>` in the Nuxt app works.
      Before writing Solid's pages, its comments were put in Solid's terms: 315 said `children` was a `ReactNode`
      (now `JSX.Element`), and 13 described React (`useState`, `useId`, `useEffect`, `dateTime`, "this React
      component"). Two of those described behaviour the code did not have: React and Solid `DropdownMenu` and
      `ContextMenu` claimed focus moves to the first menuitem on open, as the spec and the WAI-ARIA menu pattern require,
      but neither did it (focus stayed on the trigger, or on the page). Both now do (`menu-focus-on-open.test.tsx` in
      each: 2 of 2 fail without the change). Vue, Angular, HTML, Web Components, Alpine and Blazor already did.
      Solid done the same day: 486 pages, one per Solid component outside the identifier package, each generated from
      the component's header comment in Solid's terms (Props, Usage, Keyboard, Accessibility, Internationalization,
      References; "Claude rules" left out). Their 727 examples are type-checked by a new `bin/check-solid-docs` (in
      `bin/test` and the Solid CI job), which also fails on React's words in a Solid comment. It found 30 broken
      examples, fixed in the comments: required props left out (`label` on `AccordionNav`, `PaginationList`,
      `Listbox`, `Dialog`, `Menu`, `TreeNav`, `GoToTop`; `color` on `ColorRadioInput`; `text` on `AiLabel`;
      `toggleLabel`; `inputLabel` and `searchLabel`), five `GrailLayout` parts under names that do not exist
      (`GrailLayoutTop` for `GrailLayoutTopHeader`, and so on), React's `tabIndex`, a boolean `aria-selected`, and
      a placeholder `Picture`. `AddressInput`'s comment said it rendered no role, but it renders `role="group"`.
      Left: Web Components, HTML and Alpine, and the 188 Solid identifier components.
      HTML done the same day: 486 pages (`components/{slug}.md`), each from the file's header comment, with the
      file's markup under "## Markup". Before that, 58 of the files' Usage notes disagreed with the markup they head:
      54 placeholder notes showed a `<div>` for what is an `<input>`, `<span>`, `<nav>` or `<img>`, or a role the
      markup does not have; `banner-box` and `medical-banner-box` showed `role="banner"` for a region; and
      `clamp-text` and `split-view` left out `role="group"`. Each now agrees, and `signature-pad.html`, which had no
      header comment, has one. A new `bin/check-html-docs` (in `bin/test` and the HTML CI job) fails when the HTML or
      Alpine Usage note's element or role differs from the markup's, or an HTML page's Markup block is stale.
      Alpine done the same day: 486 pages from the same header comments, each with its markup and the
      "Requires" line naming the Lily Alpine plugin; `bin/check-html-docs` now checks both catalogs' pages (972) and
      runs in the Alpine CI job too. Web Components done the same day: 451 pages (every Web Component outside
      the identifier package), each from the component's header comment, with a Usage example that is the markup its
      Storybook story renders. Four components had no story (`duration-view`, `quantity-input-div`,
      `record-provenance-view`, `repeatable-fieldset`) and now have one. `components/docs-usage.test.ts` (452 tests,
      in the package's own suite) fails when a page's example no longer matches its story; changing one story's
      argument fails it. Solid identifiers done the same day: 188 pages in
      `lily-design-system-solid-headless-identifiers/components/`, from each component's header comment;
      `bin/check-solid-docs` now type-checks both Solid packages (927 tsx blocks). HTML and Alpine identifiers done the same
      day: 376 pages, checked by `bin/check-html-docs` (now 1348 pages; a changed attribute in one file fails it). Web Components identifiers done the
      same day: 188 pages, with `components/docs-usage.test.ts` (189 tests) in that package too. Writing them found
      48 HTML and 48 Web Components identifier files (24 countries) whose `Format` line was Chile's RUN ("7-8 digits
      plus a Modulus-11 check character (0-9 or K)"), copied by mistake; each now has the format from the Solid
      component. P79-T4 is complete: every component in every web catalog has a page.
- [x] **P79-T9 Vue comments written in Svelte syntax.** 63 Vue components' header comments show examples such as
      `onclose={handler}` or `value={name}`, which in a Vue template pass a literal string. The framework pages and the
      generated examples read these comments. Rewrite them as Vue (`:prop="x"`, `@event="x"`, `v-model`). Verify:
      `bin/check-vue-docs` type-checks the comments' examples too, and a check fails on `={` in a Vue comment.
      Done 2026-12-13: 108 Vue components' comments rewritten (`:prop="x"`, `@event="x"` where the component declares no
      such callback prop or the tag is native, `v-model`, `{{ x }}`, `v-if`/`v-for` for `{#if}`/`{#each}`), and
      `bin/check-vue-docs` now fails on `attr={`, `{#` or `{/` in a Vue comment (3 findings with the old `Menu.vue`).
- [x] **P79-T10 The React pages' examples type-check.** Done 2026-12-13: `bin/check-react-docs` (in `bin/test`
      and `bin/ci`) compiles the 581 `tsx` blocks of the React and React identifier pages, as `bin/check-solid-docs` does for
      Solid; a block that imports is compiled as a module, and markup with statements before it is a finding. It found 81
      pages wrong: `value + onChange` pseudo-code in 27, required props missing in 19 (often the accessible name:
      `label`, `yearLabel`, `toggleLabel`, `triggerLabel`), statements outside a component in 13, HTML attribute names
      React rejects (`tabindex`, `class`, `datetime`), a Svelte snippet in `SelectWithExtras`, and wrong callbacks
      (`Editable` takes `onValueChange`, `SlideOutDrawer` `onOpenChange`). All fixed. Bite-tested: a removed `yearLabel`
      and a bare `useState` each fail it. Limit: React props accept any other key, so a misnamed callback still passes.
- [ ] **P79-T5 A live example in the framework.** Show the component running in that framework where the site can (Svelte
      now; the others through each example app's page). Verify: a test per framework.
- [x] **P79-T6 Swift and Kotlin.** The same pages for the two mobile catalogs, from their own sources and docs. Done
      2026-12-13: `bin/generate-framework-docs` writes `swift.json` (46 components) and `kotlin.json` (47). A component is in
      when its source declares the catalog name (or Lily + name), a source header names `components/{slug}`, or the examples
      product has a worked example of it. Each page shows the platform's name for it (`LilyAlert`), the dependency line
      (SwiftPM, or Gradle from source while Kotlin is unreleased), the worked example's code (28 Swift, 31 Kotlin) and the source
      file. An example whose slug is not in the catalog fails the generator (bite-tested). `/swift/components/` and
      `/kotlin/components/` point at `mobile/components-mobile.tsv` for the rest.
- [x] **P79-T7 The packages' READMEs name imports that do not resolve.** The React and Vue READMEs imported from
      `lily-design-system-react-headless/components/Button`, a path the package does not export.
      Progress 2026-12-11: both now use the named import from the package root, as the framework pages do. Left: have
      `bin/check-tutorials` (or a new check) type-check the READMEs' code, so this cannot come back.
      Done 2026-12-12: `bin/check-readme-imports` (in `bin/test`) resolves every Lily import in the 205 packages' README
      and index.md code (327 imports): the package, the subpath against its `exports` (read from source, since `dist/` is
      built), and each named import against what the module exports. Not a full type-check, which would need every package
      built; a wrong path or a missing name is what went wrong. It found five more: the React and Solid locale pickers
      imported `GLOBE_WITH_MERIDIANS` and the React text-size picker `LATIN_CAPITAL_LETTER_A`, both removed on 2026-09-16
      for bundled SVG icons (the docs now say so); the Nunjucks locale translations imported `…/label-packs/cy-001.json`,
      which its `exports` do not map (`…/cy-001` does); and the Nunjucks filter imported `toSql` and `toPredicate`, which
      its README documents but its entry did not export. That entry now re-exports the model, as the other catalogs'
      filter packages do. A planted bad name and the old `components/Button` path both fail it.
- [ ] **P79-T8 Translate the framework pages' own words** through the site's page-translation flow.

## Phase 80 — Lessons from svelte-sheet and svelte-draw (2026-12-11)

From [spec/lessons/svelte-sheet](spec/lessons/svelte-sheet/index.md), in priority order. Nothing built yet.

- [x] **P80-T1 Numbers typed in the reader's language.** With the grid's `locale` set, the `data-grid` number editor reads
      the decimal and group symbols from `Intl.NumberFormat(locale).formatToParts` (today `Number("1,5")` is `NaN`),
      accepting `.` as well; without a `locale` it keeps today's behaviour and the docs say to pass one. One pure function
      in every port. Verify: unit tests for `de` "1,5", `fr` "1 234,5", `en` "1,234.5", `hi` "1,23,456.7"; a component test
      per port; `bin/check-port-parity` clean.
      Done 2026-12-13: `parseLocaleNumber(text, locale)` in `shared/data-grid-editing.ts` (synced to the eight TypeScript
      ports) and `CellTypes.ParseLocaleNumber` in Blazor; `parseDraft` reads a number in the column's locale, else the
      grid's. Found on the way: the editor was `<input type="number">`, which drops a "1,5" the browser's own language cannot
      read and hands the script "1.234" that a German grid would read as 1234. So with a locale the editor is a text box with
      `inputmode="decimal"` (`numberInputType`), and its draft starts with the locale's decimal sign (`draftFor`), so an
      unchanged value commits as it was; without a locale nothing changes. Direction marks are stripped (right-to-left
      locales format a minus sign with them). Verified: shared unit tests at 100% branches; a round trip of 13 values in 100
      locales; a component test per port (eight TypeScript, one bUnit), which fails on the old Svelte component;
      `bin/check-port-parity` clean. Docs: each port's README and spec.
- [x] **P80-T2 Undo never overwrites a later change.** `undoEdit` / `redoEdit` take the cell's current value and drop the
      step when it is not the value the record left, announcing `labels.undoSkipped` only if given. Write the rule in the
      data-grid spec. Verify: a pure test (edit, the row changes from outside, undo does nothing); a component test per port.
      Progress 2026-12-12: the rule is in the Svelte data-grid spec (the contract). `shared/edit-history.ts`'s `undoEdit` /
      `redoEdit` take an optional `{ current, equals }` and return a dropped step as `skipped` (default equality
      `sameValue`: dates by instant, arrays and plain objects by JSON). Pure tests, eight new shared vectors, and the Swift
      and Kotlin ports pass them (both fail on a planted wrong vector), and the module is synced into the 40 helper
      packages. Left: each port's data grid passes the cell's value now, and a component test per port.
      Svelte grid wired 2026-12-12 (`labels.undoSkipped`, tests §8.153–§8.155, which fail with the check taken out); its
      undo tests now use a consumer that writes each edit into the rows. Left: the other nine ports' grids.
      Done 2026-12-12: React, Solid, Vue, Angular, Web Components, HTML and Nunjucks wired the same way, each with tests
      §8.153–§8.155 (all three fail in every port with the check taken out) and a README line; the Alpine and Blazor grids
      have no undo, so nothing to wire. `labels.undoSkipped` is not in the label packs yet: it is optional and announced
      only when given.
- [x] **P80-T3 Type to start editing, with input methods.** Opt-in `editOnType` on editable columns: a printable key
      opens the editor with that key as the draft, `compositionstart` opens it for the composition, and type-ahead is off
      for those columns. Verify: a SvelteKit Playwright test types a letter and inserts composed text on an editable cell;
      the value arrives once.
      Done 2026-12-13 in the Svelte data grid: `editOnType` on a column with `editable` and the text editor (a number
      field cannot place its caret by script, so it is left out). A printable key opens the editor with that key, the
      caret after it; `isComposing` or the key `"Process"` opens it empty and leaves the key to the input method.
      Verified in the package's own Playwright harness (`e2e/edit-on-type.spec.ts`, `/?edit-on-type`), not the
      SvelteKit app, in Chromium, Firefox and WebKit: typed text and inserted composed text each arrive once through
      `onCellEdit`. Without the change the 6 browser tests and 4 of 6 jsdom tests fail.
- [x] **P80-T3b `editOnType` in the other nine data grids.** React, then Vue, Solid, Angular, Web Components, HTML,
      Nunjucks, Alpine and Blazor, as P80-T3 did in Svelte. Verify: each catalog's own test types a letter and a
      composition on an editable text cell; the value arrives once.
      Progress 2026-12-13: React done (`data-grid-edit-on-type.test.tsx`, 6 tests, 4 fail without the change; the
      package has no Playwright harness, so the real-browser check stays the Svelte one). Vue, Solid and Angular done the same way; HTML too, and Web Components generated from it by `bin/sync-web-components-helpers`. Nunjucks too (its own copy of `data-grid.ts`). Blazor too (`EditOnType` on `DataGridColumn`;
      bUnit, 4 tests, 2 fail without the change; keys typed while a server circuit is still answering are not queued).
      Alpine needs nothing: its data grid has no cell editing at all. Done.
- [x] **P80-T4 Kept state compared with fresh state.** A seeded model test for the Svelte `data-grid`: random sorts,
      filters, pages, selections, hidden columns, edits, undo and redo, and `rows` replaced; after each step the derived
      state equals a fresh grid's. Verify: it fails when one invalidation (the search index on a `rows` change) is removed.
      Progress 2026-12-13: `lily-design-system-svelte-data-grid/model.test.ts`, four seeds of 40 steps through the props
      (search and its field, sort and `thenBy`, page, selection, column order, `rows` replaced under the same ids),
      each step compared with a fresh grid; with the search index built once and never rebuilt, 3 of 4 seeds fail at a
      `rows` step. Later the same day: hidden columns (the visibility checkboxes, mirrored on the fresh grid), edits (F2,
      type, Enter; `onCellEdit` written into new rows, as a consumer's store would) and Ctrl+Z / Ctrl+Y join the steps,
      with a guard that edits happened. Skipping the fresh grid's hidden columns fails every seed at a hide step; the
      frozen search index now fails all four. Done.
- [x] **P80-T5 Stored grid state survives a change of shape.** Check what each port's `storageKey` does with a removed
      column, a bad width, broken JSON and an old shape; then specify a version, drop invalid entries, ignore an unreadable
      value without an error, and add an upgrade hook. Verify: those four cases tested per port.
      Done 2026-12-13. Found: the eight TypeScript ports took a saved view unchecked (a removed column's width, hide flag or
      sort, a negative or text width, a sort of any shape went into the grid, and was saved back for good); broken JSON was
      already ignored. Blazor deserialized into typed records, so one bad entry (a width of "wide", or 120.5) threw and lost
      the whole view. Now `readViewState` in `shared/data-grid-view-state.ts` (synced) and `DataGridViewStates.Read` in
      Blazor check entry by entry against the grid's column ids, the view is saved with `version: 1` (an unversioned one
      reads as version 0), and `storageUpgrade(saved, version)` (Blazor `StorageUpgrade`) takes a view from another
      version. Verified: shared unit tests at 100% branches, the same cases in C#, and in each of the nine ports a component
      test for a removed column with a bad width, broken JSON and an old shape through the hook (the removed-column and
      upgrade tests fail on the old Svelte reader). Docs: each port's README and spec.
- [x] **P80-T6 A drawn surface is never the only way.** Write the rule in `spec/accessibility` with a table of every drawn
      component and its equivalent (`signature-pad` typed name, `body-map` checkboxes, the charts' data tables); a gap
      becomes its own task. Verify: a test fails on a new `*-chart`, `*-pad` or `*-map` slug missing from the table.
      Done 2026-12-12: "Drawn surfaces" in `spec/accessibility/index.md`, 21 rows (17 charts with `dataTable`,
      `sparkline`'s label, `signature-pad`'s typed name, `body-map`'s checkboxes, and `tile-map`, a gap: P80-T9).
      `bin/check-drawn-surfaces` (in `bin/test`) fails on a drawn slug with no row (a planted `seat-map` does) or a row
      that names no component.
- [ ] **P80-T7 A picker choice follows to other open tabs (needs a decision).** If accepted, each picker applies a new
      value from the `storage` event for its own key, never writing back. Verify: a Playwright test with two pages of one
      context.
- [x] **P80-T8 Say when a data grid is not a spreadsheet.** A "When not to use" line in every port's data-grid README: for
      ranges, formulas across cells and inserted rows, use a spreadsheet library. Verify: the line in all ten READMEs.
      Done 2026-12-12: a "When not to use" section before "Usage" in all ten data-grid READMEs (each `README.md` is a
      link to its `index.md`). It names ranges, formulas that refer to other rows or a range, and inserting rows and columns
      as one types; a grid's own per-row `formula` column is not that.
- [x] **P80-T9 A tile map that can be read without the drawing** (from P80-T6). `tile-map` is `role="img"` with only a
      `label`, yet its contract also gives tiles arrow-key focus and `role="listitem"`, which `role="img"` hides. Decide
      one shape: a `dataTable` sibling as the charts have, or the tiles as a real list of places and values. Verify: a
      test per port reads every place and its value with the graphic hidden; the Drawn surfaces row says Covered.
      Done 2026-12-12: the tiles as real places. The root is `role="group"` (still `aria-roledescription="tile map"`), not
      `role="img"`, which hid the focusable tiles; each tile names its place and value in its text or `aria-label`. A test
      in all ten ports reads "North, 12" and "South, 7" from the tiles inside the labelled group, with no `img` around them.
      A `dataTable` sibling was not chosen: it would duplicate places the tiles already name, and leave the focus problem.
      Breaking for anyone who selected the map by `role="img"`.

## Phase 81 — Lessons from svelte-board (2026-12-11)

From [spec/lessons/svelte-board](spec/lessons/svelte-board/index.md), in priority order. Nothing built yet.

- [x] **P81-T1 Moving a card by touch.** A SvelteKit Playwright test with touch emulation (Chromium mobile, WebKit) moves
      a card. Where native drag fails, add a long-press pointer drag or require `labels.moveButton` (docs and a dev warning)
      whenever the board is not read-only; record the decision in the kanban-board spec. Verify: the touch test, or the
      warning in a test.
      Progress 2026-12-13: decided (Svelte spec §16) that the Move button is the touch path: native drag does not start
      from a touch on most phones, and a long-press drag would fight scrolling and still need the button. Svelte warns in
      development when a board that is not `readonly` has no `labels.moveButton` (`dev-warning.ts` now synced into the
      package); `move-by-touch.test.ts` (3 tests) fails without the check. React, Solid, Vue and Angular the same day, the same way (a `move-by-touch` test in each,
      each proved to fail without the check; full suites, builds and type checks pass), and the decision recorded in the
      Web Components, HTML, Nunjucks, Alpine and Blazor specs, which have no development-warning channel. The touch test: `/task-board` in the SvelteKit app (the published
      svelte-kanban-board 0.8.3, labels from the English pack) and `e2e/task-board.spec.ts`, with touch emulation in
      Chromium and a phone-sized WebKit (the `webkit-touch` project): a tap on the Move button, then on a column, moves the card (12 runs; fails when the button has no
      name). It found that Svelte and Angular replaced a move's announcement with the search count whenever `cards`
      changed; both fixed, each with a test that fails on the old code. After the next release, the spec also checks the
      move's announcement.
- [x] **P81-T2 Where a moved card landed, in words.** `moveAnnouncement` gets optional `position` and `total`, as
      `reorderAnnouncement` has, in every port. Verify: a test per port reads the position after a drop on a card in
      another column.
      Done 2026-12-12. Only a drop on a card names a place, so a menu move or an append leaves both undefined. Svelte, React,
      Solid, Vue, Angular, Web Components, HTML and Nunjucks: §8.149 reads "2 of 3" after a drop on a card and fails without
      the change (Nunjucks counts the server-rendered cells, and passes only two arguments for an append). Blazor's
      `Func<string, string, string>` cannot gain parameters without breaking callers, so it has a second label,
      `MoveAnnouncementAt(card, column, position, total)`, used for a drop that names a place; `MoveAnnouncement` otherwise
      (§8.149 in `KanbanBoardTests.cs`). Alpine does not apply: its cards drop on a column and always join the end, so no
      place is chosen. `bin/check-label-packs` lets a label take optional arguments after the ones the pack's SPEC names,
      so the 64 packs keep their two-argument wording.
- [x] **P81-T3 Focus and drops around a collapsed column.** Specify that collapsing the focused card's column moves focus
      to its toggle, and whether a collapsed column takes a drop at its end or is `data-drop-blocked`. Verify: a test per
      port collapses that column by keyboard and asserts focus on the toggle.
      Done 2026-12-12. Decided: focus stays on the column's toggle, and a collapsed column takes a drop at its end (no index).
      Two defects found and fixed: a drop on a collapsed column passed the index of a card it hides (Svelte, React, Solid, Vue,
      Angular, HTML, Web Components, Blazor; Nunjucks already kept hidden cards aside), and the HTML and Web Components boards
      rebuild the header, so a focused toggle was lost (focus now returns to the new toggle). §8.151 (focus) and §8.152 (drop)
      in the eight web ports, each fix failing its test when removed; Blazor has §8.152 only, as bUnit tracks no focus and
      Blazor's diff keeps the same button element. Alpine has no collapsible columns. Lane toggles in HTML and Web Components
      rebuild the same way and were left as they are; see P81-T6.
- [x] **P81-T6 Focus on a lane toggle in the HTML and Web Components boards.** Collapsing a swimlane rebuilds the body, so
      a focused `.kanban-board-lane-toggle` is lost, as the column toggle was before P81-T3. Verify: a test in both ports
      collapses a lane by its toggle and asserts focus on the new toggle.
      Done 2026-12-12: focus returns to the lane's new toggle; §8.153 in both ports fails without the fix.
- [ ] **P81-T4 Scrolling while dragging.** A Playwright test drags a card to an out-of-view column inside
      `.kanban-board-scroll`; add edge scrolling where it fails. Verify: Chromium and WebKit.
      Progress 2026-12-13: Chromium scrolls the board when a dragged card is held at its edge; WebKit and Firefox do not
      (measured on `/task-board` at 420 pixels). New `shared/drag-edge-scroll.ts` (4 unit tests) scrolls the nearest
      scrollable container from each `dragover`; the Svelte board calls it (spec §17). `e2e/task-board-drag.spec.ts`
      passes in all three engines against the Svelte source (9 runs, through a temporary Vite alias) and fails in WebKit
      and Firefox without the call; committed, it runs in Chromium against the published 0.8.3. The other nine ports the same day:
      React, Solid, Vue, Angular, Web Components, HTML, Nunjucks and Alpine call the shared module from their cell
      `dragover` (each package's tests, type check and build pass; the module's tests run in each). Blazor runs
      `dragover` on the server, so a new `KanbanBoard.razor.js`, its scrolling generated into it by
      bin/sync-shared-modules, is attached to the root after the first render; a bUnit test checks the attach and the
      detach and fails without the attach (105 pass). Only the Svelte port is checked in a real browser. Left: after a
      release, the spec in the cross-engine set, and a browser check of one more port.
- [x] **P81-T5 Order that survives two people.** A docs note in every port's README: store a fractional order key, not an
      integer index, when several people edit a board. Verify: the line in all ten READMEs.
      Done 2026-12-12: a "Storing the order of cards" section in all ten kanban-board READMEs. The Alpine board reports
      only moves between columns (`lily:move`), so its note says the key is for an order the app keeps itself.

## Phase 84 — A record editor for the Roadmaps staff editor (2026-12-14)

Source: the Roadmaps staff editor specification (draft of 2026-12-14, `spec/lily-svelte-editor/index.md`, not yet in the repository), whose
"reusable form" proposes two Lily pieces: a form with a local draft (`EditorForm`) and its surface (`EditorSurface`).

- [x] P84-T1 `@lilydesignsystem/svelte-record-editor` (2026-12-14). Named `record-editor` because Lily's `*-editor`
      names say what is edited, and `form-editor` read as a form builder; the surface is `RecordEditorDialog` by the
      suffix table. `createRecordDraft` is a framework-free draft: captured once at opening, Done returns only the
      changed fields (`""` for a deliberate clear) with their opening values as the base for conflict review, field-order
      validation with the first invalid field, validators that know whether a value changed (legacy over-limit values,
      code points, today at each confirmation). `RecordEditor` renders a closed set of field kinds (text, paragraph,
      date, choice, set, list, custom, fixed) with linked hints and errors and focus on the first invalid field; busy
      is `aria-disabled`, so focus stays. `RecordEditorDialog` is a modal `<dialog>`, centred or side, that requests
      closing with a reason, never light-dismisses, lets a nested widget keep its Escape, and returns focus to the
      opener or a fallback. Never reads or writes a data source. Tests: 35 in Vitest (one in a server environment),
      21 in Playwright (Chromium, Firefox, WebKit); five behaviours mutation-checked. Svelte only for now.
- [ ] P84-T2 Port `record-editor` to React, Vue, Solid, Angular, Web Components, HTML, Nunjucks, Alpine.js and Blazor,
      sharing `record-draft.ts` through `shared/` and `bin/sync-shared-modules` as the editors share their formatters.
      Progress: `shared/record-draft.ts` done; React, Vue, Solid, Angular and Web Components done 2026-12-14/15
      (`react-record-editor`, `vue-record-editor`, `solid-record-editor`, `angular-record-editor`,
      `web-components-record-editor`; no Playwright suite yet). Next: HTML, Nunjucks, Alpine.js, Blazor.
- [x] P84-T3 `bin/sync-special-files` writes "This is the Svelte 5 example application" into every Svelte helper
      package's `INSTALL.md` and `CITATION.cff` (the Org and record editors included): give helper packages their own text.
      Done 2026-12-17: 44 packages (markdown-editor, org-editor, record-editor, time-zone-picker and locale-translations
      in every catalog) were missing from `HELPER_PACKAGES` and fell through to the example-app text; they have entries
      now, and locale-translations says it ships data, not markup. Only the nine example apps keep that text.
- [x] P84-T4 Rename `editable-form` to `inline-edit-form` in all ten catalogs (approved 2026-12-14), with
      no alias (the maintainer dropped it the same day), a redirect from /components/editable-form/, and its
      Escape fixed so a nested widget's Escape does not cancel the whole form.

## Phase 85 — Lessons from the Roadmaps integration (2026-12-15)

Source: the Roadmaps staff editor team's `lily-integration-feedback.md` (2026-12-14). Assessment and verdicts:
[spec/lessons/roadmaps-integration](spec/lessons/roadmaps-integration/index.md). Numbers in brackets are the findings'.

- [x] P85-T1 Theme selection independent of stylesheet order [13] (2026-12-15). The planned
      `:where(:root:not([data-theme]), …)` was rejected: the theme-picker sets `data-theme` as it swaps the link, so the
      old theme would vanish before the new one loaded. Instead each theme's tokens are in two cascade layers,
      `lily-theme-default` (`:where(:root)`) and `lily-theme-selected` (`:where(:root[data-theme="<slug>"])`), written by
      `bin/generate-theme-tokens` in all 67 themes (and MAUI's own `light.css`) and pinned by `bin/check-theme` rule 4.
      `e2e/theme-order.spec.ts` in the HTML examples app: DHCW Light and Dark in both orders, data-theme switched
      between them and to none, the old theme kept during a single-stylesheet switch, consumer CSS still winning; 12
      runs in three engines pass, and the old themes fail the two order tests. The theme-picker troubleshooting pages
      and the helpers' `theme-principles.md`, which showed the old block, are corrected.
- [x] P85-T2 The shared record draft [6, 7, 14] (2026-12-15): `createRecordDraft(fields, values, { baseline })` and
      `reset(values, { baseline })` measure changes, the patch and its `base` from the baseline (Cancel still returns to
      `values`), and validators see `context.baseline`; `maxItemCodePoints(limit, message, { parse })`; `draft.reject(errors)`
      shows a refused write's errors, keeps the draft and returns the first error in field order, and throws on a key
      that is not a field. Six tests in `shared/record-draft.test.ts`, synced to all six record-editor packages (all pass,
      all type-check); seven bite checks each fail a test. Each package's guide and changelog say how to use them.
- [x] P85-T3 Svelte record editor [1, 2, 3, 4, 5, 14, 15] (2026-12-15): `record-editor-fields` wrapper; `confirm(intent)`
      and `result.intent`, Enter the primary, a click event no intent; `errorPrefix` in its own span with a space;
      option `lang`; an `adjacent` snippet; `ownLabel` custom fields (other kinds throw); function attributes read
      at render and on focus; `reject(errors)` focusing the first. 12 Vitest tests (English and Welsh prefixes) and
      4 Playwright tests in three engines (Enter while busy, the prefix in the accessible description, midnight, a
      Today button); seven bite checks each fail a test. The other five editors pass the new custom-field arguments;
      their features follow in P85-T4.
- [x] P85-T4 (done 2026-12-27: the features arrived with P86-T6 on 2026-12-18; added the missing tests for an `ownLabel`
      field and the error prefix span, and broke each of the nine P85-T3 behaviours in each of the five ports to see a test
      fail) Port P85-T3 to the React, Vue, Solid, Angular and Web Components record editors, then continue P84-T2.
- [x] P85-T5 Live regions [11, 16, 20] (2026-12-15, all ten catalogs): `Badge` `live` prop (`role="status"` only when
      live; breaking, approved: a static badge has no role, or `role="img"` with a `label`); no whitespace in an empty
      `Alert` (only Svelte's had a space; `Notification` and `Toast` were already empty); `live={null}` keeps the role and
      omits `aria-live` on `Alert`, `Notification` and `Toast` (`"none"` in Web Components, Blazor and Nunjucks, whose
      attributes cannot be null). Follow-up: Apple's and Android's Badge are still always live.
- [x] P85-T6 Visible names [29, 34]: `label` optional on `RadioInput`, `CheckboxInput`, `Form`, `TextInput` and
      `Table` when `aria-labelledby`, an associated `<label for>` or a `<caption>` names it. All catalogs.
      Done 2026-12-15: `label` optional in the typed catalogs; an empty one renders no `aria-label` in all of them (React,
      Vue, Solid, Web Components and Blazor rendered `aria-label=""`); CheckboxInput's missing-name warning runs after
      mount and counts the input's `labels`, so a `<label for>` is a name. A test in each catalog.
- [x] P85-T7 Alert heading level and actions [21]; Collapsible summary snippet [27]; Expander mounted
      `aria-controls` and focus option [9]. All catalogs.
      Alert done 2026-12-15: `headingLevel` and `actions` (`alert-heading`, `alert-actions`) in the eight catalogs that
      render it; HTML and Alpine document the classes. Collapsible and Expander done 2026-12-15: a markup summary in
      the five typed catalogs and Blazor; Expander's `aria-controls` only while the region is mounted, focus back to the
      button when the region closes around it, and `focusOnOpen` (Blazor through `Expander.razor.js`).
      Roadmaps follow-up 2026-12-16 (Svelte): Expander `trigger` (the button's content) and `actions` (controls beside
      the button, `.expander-actions`); a labelled fieldset in the region is tested. The other catalogs: P96-T75, done.
- [x] P85-T8 Menu opening focus policy and DropdownMenu trigger snippet with positioning hooks [26, 32]. All catalogs.
      Done 2026-12-15 in all ten: Enter, Space and ArrowDown open on the checked item or the first, ArrowUp on the last,
      a pointer opening focuses the menu (`tabindex="-1"`); a `trigger` snippet, slot or fragment; the
      `dropdown-menu-trigger` and `dropdown-menu-popup` hooks, Alpine's existing names. Blazor through
      `Popover.razor.js` (`openFocus`, DropdownMenu only); Nunjucks through `menu/menu.js`, which focused nothing on
      opening before. HTML tested in Chrome.
      Roadmaps follow-up 2026-12-16 (Svelte): `initialFocus: "first"` for actions before a checked radio;
      `triggerAttributes` and `popupAttributes`; an ArrowDown opening passes the trigger as `showPopover({ source })`,
      so it is anchored under the button as a click is (browser-tests/dropdown-menu-anchor, bite-checked in Chromium).
- [x] P85-T9 Splitter `step`, Home, End, Enter action and `oncommit` [33]; ClipboardCopyButton `copy` callback,
      fallback and duration [28]; TagInputDiv `inputAttributes` and `parse` [10]. All catalogs.
      Splitter done 2026-12-15: Home, End and Enter were already in `shared/widget-keys.ts`; added a pointer drag
      (capture; pointerup, pointercancel and lost capture end it; listeners only while dragging), `step` on every
      component, and `onCommit` once per moving key press and once per drag. Alpine's own drag brought in line.
      ClipboardCopyButton and TagInputDiv remain. Svelte ClipboardCopyButton done 2026-12-17: `copy` (the text at click
      time; wins over `text`; a throw copies nothing and reaches `onerror`), `fallback` (an element whose text is selected,
      a field focused, when the copy fails) and `duration`; the reset timer restarts on a second copy and is cleared on
      unmount. Eight tests, four guards bite-checked. Svelte TagInputDiv done 2026-12-17: `inputAttributes` on the field
      (keydown and paste stay the component's) and `parse` (Enter adds each tag; a paste of two or more adds them, a paste
      of one stays a paste); eight tests, three guards bite-checked. ClipboardCopyButton and `unitSize` done in React, Vue,
      Solid, Angular, Web Components and Blazor 2026-12-19 (`shared/select-text.ts`). TagInputDiv `parse` and
      `inputAttributes` done in Vue, Solid, Angular, Web Components and Blazor the same day (`pasteTags` in
      `shared/tag-entry.ts`). Still open in HTML, Nunjucks and Alpine.js: `unitSize`, the copy button's options and `parse`; in Blazor and Web
      Components a Splitter value changed from outside does not move `--splitter-position`.
      The copy button's `fallback` done in HTML, Nunjucks and Alpine.js 2026-12-27 (`data-clipboard-fallback`), so there `unitSize`
      and `parse` remain. Fixed in Blazor 2026-12-27 (rendered from C#, with the value kept in range); Web Components already moves when the
      `value` attribute changes.
      `unitSize` and `parse` done in HTML, Nunjucks and Alpine.js 2026-12-28: `data-unit-size` on the separator (Alpine.js, the sixth
      argument of `lilySplitter`); `parse` as a property of the `.tag-input-div` root (Alpine.js, `lilyTagInputDiv`'s options),
      with Enter and paste from `shared/tag-entry.ts`. That closes the task.
      Pixel units and the press offset 2026-12-16 (Roadmaps tracker): `unitSize` on the shared `attachSplitter` and
      Svelte `Splitter`; a drag with it is relative to the press. shared/splitter-drag.test.ts covers the 256 + 24 = 280
      scenario with one commit on lost capture; the other catalogs' props follow.
      React TagInputDiv `parse` done 2026-12-18; the splitting is now `shared/tag-entry.ts`, for Svelte, React and the catalogs to come.
- [x] P85-T10 Tooltip trigger attachment [17], after the tooltip's native-platform decision is recorded. Done in Svelte
      (2026-12-16): `trigger`, the element itself (with `bind:this`), wins over `triggerId`; two tests. The decision is in
      components/tooltip/AGENTS.md `## Native platform`. Done in React, Vue, Solid, Angular, Web Components and Blazor
      2026-12-19; HTML, Nunjucks and Alpine.js take the id. The same day: a tooltip showing when its trigger is taken away
      hides, in Svelte too.
- [x] P85-T11 DHCW themes in an existing application [19, 25, 30, 31]: measure which rules size bare elements; a
      documented `@layer` order; generated tokens-only files; compact form examples; a page that switches palettes,
      tested by computed colours.
      Done 2026-12-18. The measurement: 14 direct changes on elements with no Lily class, the same in all 74 themes, pinned by
      `browser-tests/bare-elements-themed.browser.ts` and listed in docs/patterns/css-layers with the layer order. The rest was
      there: each theme's `tokens.css`, `dhcw-compact-welsh-form.browser.ts`, and the scheme switch in
      `dhcw-both-schemes.browser.ts` and `palette-mapping.browser.ts`.
- [x] P85-T12 Recipes [22, 23, 24, 35, 36, 37]: joined buttons in a narrow container, card-list loading, the record
      editor with a consumer-owned dialog, responsive directory rows, dismissible feedback with a pauseable timer, rail
      tooltips in a scrolling sidebar.
      Done 2026-12-18 in Svelte and HTML: `toast/dismissible-with-a-timer`, `rail-nav/scrolling-sidebar`, and "In a dialog of
      your own" in the Svelte record editor's docs, each with a browser test. Earlier recipes cover joined buttons
      (`button-group/joined-pressed-buttons`), card-list loading (`skeleton/loading-list`) and directory rows
      (`table/narrow-cards`, `expander/expandable-rows`). The other five record editors have the
      section too (their examples are checked against each Dialog's props, not run). `RecordTable` in the SvelteKit examples
      now takes row actions and details: one set of buttons, open rows kept by id, and focus kept on the same control, tested
      in three browsers.
- [x] P85-T14 Accept part of a saved draft [39] (2026-12-15): `draft.accept(values)` moves the baseline and opening value
      of the given fields and clears their errors; a retry after one addition saved and one removal failed sends only
      the removal. Three shared tests, passing in all six packages; three bite checks each fail a test.
- [x] P85-T15 Focusable disabled Button [40]: `disabledFocusable` in all catalogs; keyboard users reach it and hear its
      description; click, Enter, Space and implicit form submission do nothing.
      Svelte done 2026-12-16: `aria-disabled="true"`, no native `disabled`, the click cancelled (so a submit or reset
      never runs); Button.test.ts and browser-tests/button-disabled-focusable.browser.ts (implicit submission in four
      browser projects), both bite-checked. The other catalogs follow.
      Checked 2026-12-19: React, Vue, Solid, Angular, Web Components, Blazor and Nunjucks have it. Left: HTML and Alpine.js.
      Done 2026-12-27: HTML (`data-disabled-focusable` and the snippet's script) and Alpine.js (`x-lily-disabled-focusable`).
      Nunjucks refused the click with a bubbling listener, so an `onclick` attribute still ran; it refuses in capture now.
- [x] P85-T16 (done 2026-12-27) Dialog `initialFocus` and `returnFocus` [43]; AlertDialog `headingLevel` [45]; opt-in `closeOnBackdrop` for
      Dialog and Drawer [44]. All catalogs; Playwright for focus return after an opener unmounts.
      Svelte done 2026-12-17: `initialFocus`, `returnFocus` and `headingLevel` (2026-12-16), and `closeOnBackdrop` on Dialog
      and Drawer: off by default, closes only when the press starts and ends outside the box (a selection dragged out does
      not), never when `dismissible` is false; `backdropDismiss` in `Dialog/modal.ts`, listeners on the dialog only. Nine
      unit tests and a three-engine browser test (backdrop click closes and focus returns to the opener; a click inside
      does not); each guard bite-checked. Left: the other nine catalogs.
      React done 2026-12-18: `AlertDialog.options.test.tsx`, `backdrop-dismiss.test.tsx` and its three-engine browser test.
      Vue, Solid, Angular and Web Components done 2026-12-19 on one shared helper, `shared/dialog-options.ts` (each guard
      bite-checked), with a `dialog-options.parity` test file in each; not yet run in a real browser there.
      Blazor done 2026-12-19: the same rules in `Drawer.razor.js`; `InitialFocus` and `ReturnFocus` are functions, because a
      reference has a value only once rendered; the backdrop asks with a `cancel` event, as Escape does
      (`tests/js/drawer-options.test.mjs` and bUnit; not yet run in a real browser).
      HTML, Nunjucks and Alpine.js done 2026-12-19 with attributes (`shared/dialog-attributes.ts`): `data-close-on-backdrop`,
      `data-return-focus`, `data-dismissible`, and the native `autofocus`; a title is the page's own heading. Checked with real
      presses in Chrome (`dialog-options.test.js` in HTML).
      Swift and Kotlin, checked 2026-12-27: nothing to add, `dialog`, `alert-dialog` and `drawer` are `native` there
      (`mobile/components-mobile.tsv`). Blazor run in a real browser the same day (`e2e/dialog-options.spec.ts`, three
      engines, five breaks of `Drawer.razor.js` each caught), which found P85-T38. The last real-browser run (for Vue,
      Solid, Angular and Web Components) was left then.
      The last real-browser run, 2026-12-27 (one-off harness; Chromium, Firefox, WebKit; 56 checks each): Solid, Angular,
      Web Components and Svelte pass; Vue ignored `returnFocus` in all three, fixed (the focus question is now asked before
      the dialog is closed).
- [ ] P85-T38 Focus after a Safari click (found 2026-12-27 by P85-T16's Blazor browser test). Safari does not focus a button
      it is clicked on, so a dialog opened that way notes `<body>` as its opener and focus is lost on closing. Svelte and
      React recover the opener from the click still being dispatched (no listener).
      Vue, Solid, Angular and Web Components done 2026-12-27 (`shared/dialog-opener.ts`). WebKit runs, with and without
      the change: Vue in `e2e/dialog-opener.spec.ts` (Nuxt examples), Solid and Web Components in a one-off harness
      (their examples apps build from the published packages or do not exist), Angular with its examples app switched to
      zone.js for the run. **A zoneless Angular app is not fixed**: it renders after the click is over, so it must pass
      `returnFocus`. Left, for a maintainer decision: zoneless Angular and Blazor, which would each need a document
      listener while dialogs are closed, which [spec/headless](spec/headless/index.md) forbids. Blazor's click test is
      skipped in WebKit.
- [x] P85-T17 (done 2026-12-27) Menu near a viewport edge [41], with P85-T8: anchor-positioning hooks with fallbacks, a `MenuGroup` heading
      hook, focus when every item is unavailable.
      Svelte done, checked 2026-12-18: `triggerAttributes` and `popupAttributes` take the anchor styles, and the popup stays whole
      and reachable without anchor positioning (`browser-tests/popup-placement-edge.browser.ts`); `.menu-group-heading`
      (`menu-group-heading.browser.ts`); with every item disabled focus goes to the menu and Escape closes it
      (`menu-open-focus.test.ts`). Left: the other catalogs.
      React done 2026-12-18, with P87-T16's `menuLabel` and Tab: `DropdownMenu.parity.test.tsx`, `browser-tests/dropdown-menu-tab.browser.tsx`.
      Vue, Solid, Angular and Web Components done 2026-12-19: `menuLabel`, `initialFocus`, `triggerAttributes`, `popupAttributes`
      and the popover's source on ArrowDown (`dropdown-menu-options` tests, jsdom only; `shared/part-attributes.ts`). Blazor
      the same; HTML, Nunjucks and Alpine.js `data-initial-focus="first"`, the rest being the consumer's own markup there.
      Real-browser runs 2026-12-27 (one-off harness; Chromium, Firefox, WebKit): `DropdownMenu` passes 56 checks in Svelte,
      Vue, Solid, Angular and Web Components. `ContextMenu` did not in any catalog: after a right-click in Firefox and
      WebKit focus was lost on closing, and Vue, Solid, Angular, Web Components, Alpine and Blazor did not focus a menu with
      every item disabled. Fixed (`shared/context-menu-release.ts` and the components); Chromium and Firefox then pass 33
      checks in Svelte, React, Vue, Solid, Angular and Web Components. Safari itself blurs the clicked element on the right
      button's press, before the menu exists, so there focus is not restored after a mouse opening.
- [x] P85-T18 Recipes [38, 42, 44, 46]: palette export from `themes/tokens/` mapped to host variables; conflict resolution
      with focus kept; drawer scroll lock and exit animation in CSS; a scrollable form dialog with a nested
      confirmation; a modal under a subtree a modal manager hid (and whether Lily offers a portal target).
      Progress 2026-12-18: done, each with a browser test in Chromium, Firefox and WebKit: `recipes/dialog/resolve-conflicts.html`,
      `recipes/drawer/scroll-lock.html` (leaving with motion is docs/patterns/motion, P85-T21) and
      `recipes/dialog/form-with-confirmation.html`. The last found that Svelte lost focus when a confirmation and the form beneath
      it closed at once; fixed in `Dialog/modal.ts`. A modal in a hidden subtree: tested and documented in the dialog's "Known
      limitations"; decided, no portal prop. The palette export: docs/patterns/palette, mapping a theme's `tokens.css` (the token JSON has no link
      or focus colour), tested in both DHCW schemes by `browser-tests/palette-mapping.browser.ts`.
- [x] P85-T34 The focus fix of P85-T18 in the other catalogs: close a confirmation and the form beneath it in one update, and
      check that focus goes to the button that opened the form (React, Vue, Solid, Angular, Web Components, Blazor; then Swift
      and Kotlin, whose platforms manage focus themselves).
      Done 2026-12-18: Vue, Angular, Web Components and Blazor had it, when the form is written before the confirmation; fixed in
      each `modal-stack` (`returnPoint`), with a test in both orders that fails on the old code. React (tested in Chromium, Firefox
      and WebKit) and Solid (jsdom) never had it: their dialogs have left the page before focus is given back. Swift and Kotlin: not checked.
- [x] P85-T35 A WebKit browser test hung in CI once: run 50391209108 (2026-12-18) stopped reporting after every file but
      `timeout-dialog-escape.browser.ts` in WebKit had finished, and the Svelte job was cancelled at its 25 minutes. Not
      reproduced: 25 runs of that file in WebKit on macOS passed. If it happens again, make the browser step end sooner and
      name the file that never finished.
      Cause found 2026-12-18, after run 50393390130 hung at the same file: the endless search for where focus goes back, fixed in
      `280a128e47` (`seen` in `Dialog/modal.ts`). WebKit reuses the stack for a call in tail position, so the search looped for
      ever there (measured: 200 million calls and still going, where Chromium raises RangeError after 8,757), and a blocked page
      cannot run the test's own timeout. Both hung runs are older than the fix. Confirmed 2026-12-18: with the fix the whole
      suite finished in runs 50405024257 and 50406623136, and the Svelte job passed in the second.
- [x] P85-T36 A folded rail's label stood 43px above its link when focus jumped to a link out of sight (CI run 50405024257,
      WebKit). Cause: the label took `position-try-fallbacks` from `.tooltip`, `flip-block` included. It is centred on its
      link, so a flip draws it a whole label too high; the browser chose the flip before the rail had scrolled, and WebKit
      kept it. Chromium and Firefox did the same for a link at the screen's edge. Done 2026-12-18: `position-try: flip-inline`
      on the rail labels in all 74 themes; `browser-tests/rail-scrolling-sidebar.browser.ts` jumps to links 9, 12, 25 and 30
      and failed in all three engines before. Not yet released: an app on themes 0.16.0 has the fault.
- [x] P85-T19 Svelte Dialog [47-51] (2026-12-15): a name change keeps it open (no `open` attribute on a modal); a late
      `close` from a removed dialog is ignored (Dialog and the six other modal overlays); focus returns only when it was
      in the dialog that closed; `dismissible={false}`; `label` optional with `aria-labelledby`. 11 tests; five bite
      checks each fail a test. `dismissible` also in Angular and Blazor (bin/check-port-logic), one test each.
- [x] P85-T20 Port P85-T19 to the other nine catalogs, and check each for the name-change defect; Playwright in three
      engines for a recovery dialog above a form (native `showModal`), and the second-Escape rule. Done 2026-12-15: React
      (focus kept on top, `dismissible`, `label` optional; no name-change defect, and no late-close guard needed since
      React detaches a deleted element's handlers, 7 regression tests keep it so; 10 tests, three bite checks), Vue and
      Solid (the same, plus the late-close guard in all seven overlays, as both keep a removed element's listeners; 10
      tests each, five bite checks each), Web Components (focus kept on top, `dismissible="false"`, no empty `aria-label`;
      no name-change or late-close defect, as the element keeps its dialog and listens for no close; 4 tests, three bite
      checks), Angular (focus kept on top; its dialogs stay mounted, so a late `close` after a quick reopen is ignored
      while the dialog is open again, in all seven overlays; 2 tests, two bite checks) and Blazor (focus kept on top in
      `Drawer.razor.js`; Blazor removes its dialog and a removed element's close never reaches its document-level
      handlers; 3 Node tests, one bite check), HTML and Nunjucks (`data-dismissible="false"`; the native `close()`
      returns focus only from a dialog holding it; 1 WebdriverIO and 2 vitest tests, two bite checks) and Alpine.js
      (`lilyDialog(open, dismissible)`; focus kept on top in `lilyModalSurface`; a late `close` after a quick reopen
      ignored in both; 5 tests, four bite checks). Playwright (Svelte browser tests, Chromium, Firefox and WebKit, 2026-12-15): a recovery dialog above a form in a
      dialog is modal on top, the first Escape closes it alone and focus goes back to Save, the second closes the form and
      focus goes back to its opener; closing the form beneath leaves focus in the recovery dialog. WebKit gap: P85-T22.
- [x] P85-T23 Theme defects from the Roadmaps analysis [53, 54, 59]: suffix selectors that miss a class list (all 67
      themes, `bin/check-theme` rule 26), the shared link rule replacing the DHCW link colour (`--lily-theme-link`), and
      the practitioner theme's 24.5px minimum. Migration guide corrected.
- [x] P85-T24 Visible names for every input [61]: the 35 Svelte inputs that still require `label` (`SearchInput`,
      `EmailInput`, `DateInput` and the rest) get P85-T6's treatment, in all catalogs.
      Svelte done 2026-12-16: 37 components whose root is the input, select or textarea; components/visible-names-inputs.test.ts
      (a `<label for>` names each with no aria-label and no warning; an empty label renders none; bite-checked). The
      nine fieldset groups 2026-12-17 (RadioGroup, CheckboxGroup and the seven rating and colour groups): a `<legend>` inside
      or `aria-labelledby` names them, `label` optional, no empty aria-label; components/visible-names-groups.test.ts
      (bite-checked). Eleven composites 2026-12-17: `inputId` on the inner control of Autosuggest, Cascader, Combobox,
      Editable, InputWithMask, MentionsInput, MultiSelectWithExtras, PasswordInputOrTextInputDiv, SelectWithExtras,
      TextAreaInputWithCharacterCounter and TreeSelect, so a `<label for>` (Field's `inputId`) names it, `label` optional;
      components/visible-names-composites.test.ts (33 tests, three bite checks). Eight composites with several controls
      2026-12-17 (AddressInput, CalendarRangePicker, DateRange, DateTimeNowInput, PinInputDiv, QuantityInputDiv, TagInputDiv,
      TextInputWithSearch): `aria-labelledby` names the group, `label` optional, no empty aria-label;
      components/visible-names-composite-groups.test.ts (33 tests, bite-checked). WheelPicker 2026-12-17: `labelledBy` on its
      listbox, `label` optional, and a warning that no longer counts root attributes (three tests, bite-checked). The eleven
      `inputId` composites 2026-12-18: `labelledBy` puts `aria-labelledby` on the inner control (rest props still land on
      the wrapper); components/visible-names-composites.test.ts, 11 more tests, bite-checked.
      The 37 inputs in React, Vue, Solid and Angular done 2026-12-18 (`visible-names-inputs` tests in each). They found that
      Angular's Select, MultiSelect, TextAreaInput and ThemeSelect left `id` on the host, so a `<label for>` named nothing;
      fixed. The nine groups in those four the same day (`visible-names-groups` tests). The eleven composites, the
      eight groups of several controls and WheelPicker in those four 2026-12-19 (`visible-names-composites` tests, 46 in
      each); in Svelte too, suggestion lists and the fields inside TagInputDiv and PinInputDiv now take the visible name.
      Blazor 2026-12-19, all 66 (`VisibleNamesAllTests.cs`); it spreads attributes, so it never had P85-T37's gap.
      Web Components 2026-12-19, all 66 (`visible-names-all.test.ts`; `nameControl` in `lib/dom-utils.ts`).
      Nunjucks 2026-12-19, all 66 (`components/visible-names.test.js`). In HTML and Alpine.js the naming attributes are in
      the markup the consumer writes, so only `editable`'s script needed a change (tested in each). Done in every web
      catalog.
- [x] P85-T37 Angular: `aria-labelledby` on a component stays on its host element, where it names nothing, because Angular
      passes no attributes to the element inside; the missing-name warning counted it as a name, so nobody was told. Found
      2026-12-19. Fixed in the 40 single inputs and the nine fieldset groups: an input aliased `aria-labelledby`, put on the
      inner element and taken off the host. The 70 other components that read it from the host done 2026-12-19, by the same
      pattern, with `components/visible-names-labelledby.spec.ts`. `aria-label` (124
      components), `aria-describedby` and `aria-invalid` (the single inputs and fieldset groups) done 2026-12-19, with
      `components/host-aria.spec.ts`, which finds the components by their inputs. Blazor and Web Components do not have
      the gap: both put the attribute on the element inside. Web Components also leaves a copy on the host, which names nothing; harmless, left as it is.
- [x] P85-T25 Theme additions [55, 56, 57]: OKLCH precision that round-trips a theme's stated hex, with a test; button
      block size and padding variables; a recipe for an inverse header and a neutral phase banner.
      Precision done 2026-12-16: the 15 Light and 3 Dark DHCW colours that drifted (navy #1b365d painted #1a355c) are
      their source hex; `bin/check-dtcg-tokens` rule 14 fails a documented colour that paints anything else (zero
      tolerance, bite-checked); the migration guide says so. Done 2026-12-16: button density variables (942e3f4fe2,
      `bin/check-theme` rule 27); an inverse header through three `--lily-header-*` variables and a neutral phase banner
      (72f847aaf1), with every link state in the header (f003117565); browser tests for each. Published in themes 0.13.0.
- [x] P85-T26 Recipes and hooks [58, 62, 63, 64]: Lily beside Tailwind (layer order, token mapping, `@source`); InsetText
      without its note role; AlertDialog `alert-dialog-title`, `-description` and `-content` classes (with P85-T10).
      Svelte AlertDialog classes done 2026-12-16 (AlertDialog.test.ts). Tailwind recipe done 2026-12-16:
      docs/patterns/tailwind, checked with Tailwind v4.3.5 in three browsers (without `layer(lily)` the theme beat
      `rounded-none`). InsetText done in Svelte 2026-12-16: `role={undefined}` removes the note role, tested. The other
      catalogs remain.
      React AlertDialog classes done 2026-12-18.
      Done 2026-12-27: InsetText's role can be replaced or removed in every catalog (Angular had it fixed, Web Components
      overwrote yours, Nunjucks wrote it twice). Vue, Solid, Angular, Web Components and Blazor render the AlertDialog
      classes; in HTML, Nunjucks and Alpine.js the dialog's contents are the consumer's markup.
- [x] P85-T31 Shared text length [Roadmaps tracker, "share the saved length calculation"]: `measureText` and
      `textLength`, one count for a field's validator and its CharacterCounter (graphemes by default; `codepoint`, or
      `utf16` to match a native maxlength; a bad limit throws). Svelte done 2026-12-16: shared/text-length.ts (tests with
      emoji, a flag, a combining mark and trailing spaces), exported from the barrel and
      `@lilydesignsystem/svelte-headless/text-length`. Done 2026-12-18 in React, Vue, Solid, Angular and Web Components: the
      module is exported from each barrel, and CharacterCounter has Svelte's `threshold` and `format` (two tests in each).
      Done 2026-12-19 in HTML, Nunjucks, Alpine.js (a `text-length` copy in each, `threshold`, `unit` and words from the app;
      their default stays `utf16`, as they follow a field with a native maxlength) and Blazor (`TextLength.cs`). Found on the
      way: the Nunjucks packages' `exports` used `"./components/"`, which Node dropped in 17, so no documented script import
      worked; fixed, with `test/package-exports.test.js`. Swift and Kotlin done 2026-12-27
      (`LilyCore`, `lily-core`; `shared/vectors/text-length.json`, each port bite-checked). Neither has a CharacterCounter.
- [ ] P85-T27 Faster CI, 1 of 4 (asked 2026-12-15: the last green run took 22 minutes, and two commits that day each
      cost a full run for a failure a local check would have caught): the pre-push hook runs `prettier --check` on the
      files the push changes, and a catalog's browser tests (`browser-tests/`) when its components change.
- [ ] P85-T28 Faster CI, 2 of 4: a first CI job maps changed paths to the affected packages (the package graph
      `bin/release` already reads) and the other jobs skip. `bin/check-ci-green` accepts a job skipped as unaffected, or a
      release commit always gets the full run, so a publish still rests on full CI for what it ships.
- [x] P85-T29 Faster CI, 3 of 4: shorten the critical path. Consumer smoke (22m) as a matrix per framework; the SvelteKit
      Playwright smoke (18m) sharded; Nunjucks in three shards (16-17m each with two); the lint job (11m) split into
      eslint, prettier (339s) and dotnet format, with `--cache` kept by `actions/cache`. Target: a full run in 10-12 minutes.
      _(2026-12-28, progress: Nunjucks runs in four parts split by browser (three shards would have left 351 Firefox and
      WebKit tests in one), and consumer smoke builds its packages several at once (`bin/build-packages`) instead of
      becoming a matrix. Measured on `2a6ea6be08`: consumer smoke 10 minutes, the slowest Nunjucks part 14. Lint took 22 on a
      slow runner, so its Prettier cache is now kept by `actions/cache` (not split into three jobs). Next longest: the
      SvelteKit smoke (14 to 17 minutes), then Nunjucks Chromium 2 of 2 and svelte-headless, which starts late.)_
      _(2026-12-28: the SvelteKit smoke runs in two parts, its specs and its axe sweep, not by `--shard`.)_
      _(Done 2026-12-28, measured on `6e620c99fd`: 16.5 minutes from first job to last, the longest job 12, Prettier 77
      seconds with its cache. The target is not reachable as things are: 14,757 job-seconds on 20 runners is 12.3 minutes
      even perfectly packed, so going further means fewer or shorter jobs, not more splits.)_
- [x] P85-T30 Faster CI, 4 of 4: check that a newer push cancels a superseded run on main, and that Playwright browsers
      and .NET packages are cached.
      Checked 2026-12-28: a started run on `main` is not cancelled, by decision (P48-T8, ci.yml); spec/testing said otherwise
      and is corrected. Browsers are cached in the example-app jobs and NuGet packages in the `dotnet test` jobs; lint,
      coverage floor and Blazor axe restore NuGet uncached, off the critical path, so no cache was added.
- [x] P85-T22 WebKit does not make a modal dialog beneath another modal dialog inert (found 2026-12-15 by the P85-T20
      browser test): script focus, and Tab past the body, reach the form field in the dialog beneath, where Chromium and
      Firefox, following the HTML standard, block both. Decide whether the modal helpers in all ten catalogs set `inert`
      on a lower open modal dialog while another is on top, and restore it after; the WebKit branch of
      `browser-tests/overlays.browser.ts` records the gap and fails when WebKit changes.
      Done 2026-12-16 (4302af1fed): every modal below the top one is `inert`, its own value restored when the top closes;
      top-modal-tab.browser.ts and the overlays test pass in WebKit.
- [x] P85-T21 Stay modal through an exit animation [52], with P85-T16: the caller finishes its exit transition before
      the modal is released; focus resolves against the updated DOM; reduced motion, an opener removed during the
      action, and a second click above an underlying action.
      Done 2026-12-18 with no new code: a function binding on `open` answers every request to close, so the app keeps the dialog
      open, and so modal, until its animation ends. Recipe "A dialog that leaves with motion" in docs/patterns/motion, held by
      `browser-tests/dialog-leaves-with-motion.browser.ts` in four browser projects (each guard bite-checked): one delete for a
      double click, nothing behind reachable, focus to the heading when the opener is gone, and no wait with reduced motion.
- [x] P85-T13 The maintainer approved both on 2026-12-15 [8, 11]: publish `svelte-record-editor` through `publish.yml`
      and add a clean-install check; make `Badge` a live region only when asked (`live`), a breaking change in all ten
      catalogs.
      Done 2026-12-16: `svelte-record-editor` 0.2.0 published through `publish.yml` (its trusted publisher needed
      "npm publish", not only "stage publish"), and `svelte-color-picker` 0.2.0 too. `bin/smoke-packages` packs both and
      server-renders a `RecordEditor` with a draft and a `ColorPicker` in the Svelte consumer build (fails when the draft's
      value is not rendered). `Badge` `live` shipped as P85-T5; its stale "role=status" comments are corrected.
- [x] P85-T32 Recover when pointer capture fails (Roadmaps component tracker, 2026-12-17): in 0.19.0 `attachSplitter` marked
      a drag active before `setPointerCapture`, so a pointer already gone threw before the end listeners attached and the
      drag stuck. Done 2026-12-17: capture first, and on failure abandon that drag; `shared/widget-keys.ts` (synced to
      every catalog) and Alpine's own Splitter. `shared/splitter-drag.test.ts`: a throwing capture attaches no listener,
      moves nothing, and the next drag works (fails with the old order).
- [x] P85-T33 Let bundles omit unused named colours (Roadmaps component tracker, 2026-12-17): importing only
      `normalizeHex` from `svelte-color-picker` 0.2.0 kept the CSS colour table. Done 2026-12-17: `CSS_NAMED_COLORS` is
      `/* @__PURE__ */ Object.freeze(...)` in `shared/colors.ts` (all seven colour-picker copies) and `svelte-color-picker`
      declares `"sideEffects": false`; a test build drops from 5,499 to 475 bytes. `tree-shaking.test.ts` builds a consumer
      bundle: no `rebeccapurple` and no component for `normalizeHex`, the table kept for `nameOfColor` (bite-checked
      without each change).

## Phase 86 — Svelte review (2026-12-15)

A review of the Svelte packages, pasted by the maintainer on 2026-12-15 in three priorities. Each claim is checked
against the code before it is fixed; the P0 claims were confirmed. Svelte first, then the other catalogs where they share
the defect.

P0, critical:

- [x] P86-T1 Svelte helpers' DOM ids: fifteen helpers count ids with a module-level `let uid = 0`, which runs on across
      server requests while the client starts again, so `id`, `aria-controls` and `aria-activedescendant` do not hydrate.
      Use `$props.id()` (as `svelte-record-editor` does), with an SSR-then-client id test over several renders.
      Done 2026-12-15: all fifteen use `$props.id()`; each has `ssr-ids.test.ts` rendering twice on the server (the old
      counter fails it: theme-picker-2 against theme-picker-1). The exported `next…Id()` functions are kept, deprecated.
- [x] P86-T2 NHS Wales for patients and for practitioners set `--lily-link` and `--lily-link-visited` in their token
      layers, which the shared unlayered link rule overrides, losing #005AA8 (P85-T23 fixed only the DHCW themes). Rename to
      `--lily-theme-link` / `--lily-theme-link-visited` in every theme, with a `bin/check-theme` rule that a layered block
      never sets a property the unlayered sections derive. OKLCH precision is P85-T25.
      Done 2026-12-15: `--lily-theme-link` in both themes and their token JSON; `bin/check-theme` rule 28. Only
      `--lily-link` was affected: no shared section sets `--lily-link-visited`.
- [x] P86-T3 TimeoutDialog: `open` not bindable and not written back on Escape, so the next session warning never opened.
      Field: `children` got no id or describedBy, and every error was `role="alert"`. Pass `{ id, describedBy, invalid }` to
      `children` and drop the role from field errors.
      Svelte done 2026-12-15 (TimeoutDialog bindable `open` and `onclose`; Field children arguments, no alert). The
      other catalogs remain: their Field errors are `role="alert"` too, and their TimeoutDialog `open` is not written back
      (Angular's `openChange` aside).
      TimeoutDialog done in all six, 2026-12-18: `open` written back (`onChange`, `v-model:open`, `OpenChanged`), `dismissible`,
      unit tests in each (bite-checked) and a real Escape in three engines for Svelte and React
      (`browser-tests/timeout-dialog-escape.browser.*`). It found a fault in Svelte's own: the late `close` event of one warning
      shut the next when that was shown at once.
      Field done in React, Vue, Solid, Angular, Blazor and Web Components, 2026-12-18 (with P86-T10's props): no `role="alert"`,
      no asterisk, `requiredText`, `optionalText`, `errorPrefix`, `errorPosition`, `describedBy`, `as` (not Web Components), and
      `data-invalid`, held by one contract test in each. It showed that the React and Vue contact forms linked neither label
      nor error to the control (no `inputId`); fixed.
- [ ] P86-T4 `svelte-headless/build.mjs` downloads the packager with `npx --yes` at build time; use the workspace's own
      devDependencies, as `svelte-record-editor` does. Add `svelte-record-editor` to the publish pipeline (P85-T13). npm:
      0.17.0 is `latest` (done 2026-12-15); deprecating versions below 0.15.0 with a clinical safety notice needs the
      maintainer's npm login.
      Done 2026-12-15: build.mjs runs the local svelte-package (exact devDependencies). svelte-record-editor was already
      published by publish.yml (`bin/publish-helpers --only`; the dry run skips 0.1.0 as published). Deprecation remains.

P1, svelte-record-editor for healthcare forms:

- [x] P86-T5 One spec: `spec/record-editor/index.md` (typed values, sections, visibleWhen, readOnly, cross-field
      validators, issue codes) and the package's own string-only `createRecordDraft` spec disagree; write one normative v1
      and a staged v1.1. Export `RecordEditorDone`, `RecordEditorInvalid`, `RecordDraftOptions`, `RecordAttributeValue` and
      `resolveAttributes`. List record-editor in README.md, AGENTS/helpers.md and spec/helpers, and correct the misfiled
      entries in AGENTS/lily.md.
      Done 2026-12-17: `spec/record-editor/index.md` is the one spec, v1 normative (what ships: string values,
      `createRecordDraft`, the minimal patch, `RecordEditorDialog`, 21 numbered rules) and v1.1 staged (the earlier unbuilt
      design under the shipped names: P86-T6, P93-T3, `RecordEditorFields`, sections, visibleWhen, readOnly, record
      validators, issue codes, typed values); the package's `spec/index.md` points to it, and spec/history records why. The
      five exports are in `index.ts`; `spec-v1.test.ts` covers them and the two v1 rules that had no test. README (the
      helper lists and a wrong "21 per framework") and AGENTS/helpers.md list `record-editor`; AGENTS/lily.md was already
      right (P94-T1).
- [x] P86-T6 Healthcare forms: `fieldId(key)` on the component and `fieldIds` in `RecordEditorInvalid`; an
      `errorSummary` snippet focused on an invalid submit; a `record-editor-control-row` wrapper and `.record-editor` rules
      in the 67 themes; a three-part date with partial precision (P29-T1), maxLength with a character count, a form-less
      `RecordEditorFields`, sections, visibleWhen, readOnly and record validators; RecordEditorDialog mounted only while open,
      a `closeIcon` snippet instead of the built-in SVG, checked radios in `focusInitial()`, and a focusable scrolling body.
      Svelte progress 2026-12-17: `fieldId(key)`, `fieldIds` and the `errorSummary` snippet (focused on an invalid submit
      and by `reject()`; five tests in `error-summary.test.ts`, three bite checks), `record-editor-control-row` (P93-T3);
      `closeIcon` and mounting only while open were already in; the 67 themes style `record-editor-control-row` and
      give `record-editor-error-summary` the error summary's look. `characterCount` with a `counter` snippet (2026-12-17). Checked radios and hidden inputs in the first focus, and the focusable scrolling body (2026-12-17, seven tests in
      `dialog-focus.test.ts`, five bite checks). `date-field` styled in all 74 themes (2026-12-18, `date-field-themed.browser.ts`); it had no rules for its boxes. The three-part date, `date-field` as a `custom` field, in all six (2026-12-18, three tests in `date-parts.test.ts`, four in `record-draft.test.ts`). Cancel and reset clear half-typed parts (`snapshot().start`). Pending confirmation in all six (2026-12-18, eight tests in Svelte's `pending.test.ts`, three in each other port's). Changing language with `draft.relabel`, in place of issue codes, in all six (2026-12-18, six tests in `record-draft.test.ts`, one in each port's `relabel` test). Typed values in all six (2026-12-18): `number`, `time`, `email`, `url`, `tel` and `checkbox` kinds with `toValues` and `toRecord` (seven tests in `record-draft.test.ts`, three in each port's `kinds` test, three in `e2e/kinds.spec.ts` in three browsers). A `group` of parts with one error between them, in Svelte only (2026-12-18; four tests in `record-draft.test.ts`, five in `group.test.ts`, one in `e2e/group.spec.ts`). All five other ports level with Svelte (2026-12-18, twelve tests in each one's `fields` test). `RecordEditorFields`, `sections` and whole-editor `readOnly` are in all six (Svelte: seven tests in `fields.test.ts`, ten in `sections.test.ts`)
      (`visibleWhen` and `readOnly` on one field done in all six 2026-12-18, nine and four tests each; record validators and errors of the form as a whole done in all six too). `readOnly` on the whole editor done 2026-12-17 (five tests in
      `read-only.test.ts`, five bite checks).
      The dialog's first focus and scrolling body are in all six too (2026-12-18): one `shared/dialog-body.ts`, seven tests
      there and one in each port's `dialog-focus` test. Done 2026-12-18. The editors other than Svelte's are tested in
      jsdom only; their browser tests are P86-T12.

P2, ergonomics and the rest of P85:

- [x] P86-T7 Generated subpath exports (`./Button`, …) beside "."; rest props typed from `svelte/elements`
      (HTMLButtonAttributes and the like) instead of `[key: string]: unknown`; `class={["button", className]}` so no
      trailing space. Then P85-T11, T15, T16, T24 and T26, and `defaultValue="normal"` on the SvelteKit example's
      TextSizePicker.
      Checked done 2026-12-16: `"./*"` exports each component (`@lilydesignsystem/svelte-headless/Button`); all 486
      components type rest props from `svelte/elements` and pass `class={["…", className]}`; the example's TextSizePicker
      has `defaultValue="medium"` (its sizes are small, medium and large). The follow-on tasks are tracked on their own.

Reported 2026-12-15 from building schematron-rust.github.io (against 0.13.1):

- [x] P86-T9 CodeBlock leaked its template's newline and indent into the `<pre>`: nothing between the tags now, with a
      test. Pickers' tooltips in the normal flow moved the button from under the pointer: every Svelte picker's styling
      docs say to position the root and take the tooltip and the popup out of the flow (the themes already do).

- [x] P86-T10 Field for bilingual forms (Roadmaps review, 2026-12-15): `errorPrefix` in a visually hidden
      `field-error-prefix` span; `errorPosition` before or after the control; `field-label`, `field-description`,
      `field-error` hooks and `data-invalid`; `describedBy` for ids from outside the field (a character counter). Svelte
      done 2026-12-15 with tests for the review's checks: label, hint and error read together; a language switch keeps
      the ids; a corrected error leaves no reference; several invalid fields make no live region; repeated fields get
      unique ids. All 67 themes hide the prefix. Focus to the first invalid control stays the `error-summary`'s job;
      the DHCW visual hierarchy is a theme check in the app. Other catalogs follow, with P86-T3. The review's fifth
      request, one accessible-field implementation shared by Field and RecordEditor, is part of P87-T1.
      Done as one contract, 2026-12-18: `field-parity.test.ts` holds RecordEditor's markup to Field's (sixteen cases, bite
      checked), without making the package depend on `svelte-headless`. It found a gap, now in all six: `required` on a
      field, with `requiredText` and `optionalText`. Field itself followed in the other six web catalogs with these props,
      2026-12-18 (P86-T3).

- [x] P86-T12 Browser tests for the React, Vue, Solid, Angular and Web Components record editors, in three engines, as
      Svelte's `e2e/` has (dialog, editor, group and kinds): modality, focus return and half-typed numbers are the parts
      jsdom cannot show.
      Done 2026-12-18: one harness page per catalog, all driven by Svelte's own four specs (`pnpm run test:e2e:ports` in the
      Svelte record editor; 225 tests). They found two faults, fixed with unit tests: Solid wiped half a number when its
      error was shown, and in React with WebKit a date's function attributes were not read again on focus, because WebKit
      sends no `focusin` for a date control. Run by hand: no helper package's `e2e/` runs in CI yet, Svelte's included.

- [ ] P86-T11 Localisation contract (Roadmaps review, 2026-12-15), keeping Lily free of any translation engine: (A) an
      optional `LocaleProvider` that gives components the consumer's `locale` and messages through context, with a
      prop on the component always winning; (B) one shared vocabulary of recurring component messages (Field error,
      required, optional; CharacterCounter remaining and over the limit; Dialog close; Pagination; DatePicker; DataGrid;
      RecordEditor; TimeoutDialog; FileUpload); (C) language packs per locale; (D) worked examples with Paraglide JS,
      Sveltia I18n, i18next and a plain TypeScript dictionary. Much of (B) and (C) exists: `shared/label-packs/` (64
      locales, `cy` included; 63 unreviewed drafts) and the `*-locale-translations` packages already feed the grids
      and the pickers (`pickerBarLabels(pack)`). Start by extending those packs to the components in (B), rather than
      a new `svelte-locales` package. Decide (A) against AGENTS/internationalization.md: a provider stays the
      consumer's choice, so components still ship no default text. Before 1.0 if it changes a prop name (P87-T5).
      Tests 2026-12-16 (maintainer's request): browser-tests/translated-dialogs.browser.ts switches nine Svelte dialogs from
      English to Welsh and back while open, in Chromium, Firefox and WebKit: the same element stays open and modal, the
      focused control keeps focus under its new name, `lang` and the dialog's name follow, typed text and the caret
      survive, and nothing closes. Bite-checked with a `{#key}` remount.
      Progress 2026-12-18: (B) and (C) for the Svelte props: date parts, search results, chosen files, the password toggle and
      pagination, in all 64 packs (63 unreviewed drafts), with five helpers tested on the real components
      (`components/label-pack-words.test.ts`). (D): the plain dictionary is in spec/label-packs. Left: (A), and worked examples
      for Paraglide JS, Sveltia I18n and i18next, each run against the library before it is published.

Clinical safety (DCB0129, DCB0160):

- [x] P86-T8 Pre-hydration conflict (HC-C17, spec/healthcare-ui/requirements.md): AllergyRecordList and
      MedicationRecordList find a "none known" beside active entries only after hydration, in an `$effect` that reads the
      DOM, so server HTML, a printed ward summary or a page whose script failed shows both with no conflict. Take an
      `entryCount` (or typed entries) prop so the server renders `conflictLabel` at once; the DOM check stays for children
      the count does not describe.
      Svelte done 2026-12-15: `entryCount` on both lists; ssr-tests/record-list-conflict.ssr.ts (bite-checked) shows the
      conflict in server HTML. The other catalogs follow with P86-T3.
      2026-12-18: the other five Svelte record lists and InternationalPatientSummarySection had the same gap and take
      `entryCount` too, each with a server test. The same day React, Vue, Solid and Angular took it on all eight, with
      server tests (bite-checked). Web Components need nothing: the script that counts the entries also writes the words.
      Blazor, checked with a static
      server render (HtmlRenderer): its lists were right, but InternationalPatientSummarySection printed "none known" above a
      list in conflict, since it was told only in OnAfterRender. Fixed, with RecordListStaticRenderTests.cs, and `EntryCount`
      added for plain `<li>` entries.

## Phase 87 — Svelte 1.0 (2026-12-15)

The maintainer asked what Svelte needs for 1.0.0 and approved the plan: freeze the contract written in
[docs/releasing.md § Stability from 1.0](docs/releasing.md#stability-from-10-decided-2026-12-15-tasksmd-phase-87), make the
breaking changes still wanted first, close the quality gaps, then a release candidate. Order matters: breaking work first.

Breaking work, before 1.0:

- [x] P87-T1 Record editor API (with P86-T5 and T6): one spec, typed values, sections, visibleWhen, readOnly, record
      validators, `fieldId` and an error summary. Its 1.0 API is whatever ships here.
      Also (P86-T10): RecordEditor's fields and Field share one contract for the label, hint, error prefix and ids, held by
      a test so the two never drift (done 2026-12-18).
- [x] P87-T2 Typed rest props: `svelte/elements` attribute types (`HTMLButtonAttributes` and the like) instead of
      `[key: string]: unknown` on every svelte-headless component (P86-T7).
      Done 2026-12-15: 487 components; `Omit<SvelteHTMLElements["tag"], own names>` on the element that receives the rest props (`HTMLAttributes<HTMLElement>` for Listbox's `as`, anchor and button attributes for CallToAction). svelte-check: 0 errors in svelte-headless and the examples app, after fixing what it found (13 stories, two `tabindex="-1"`). `bin/new-component` writes the same shape.
- [x] P87-T3 Class output: `class={["button", className]}`, no trailing space when no class is passed (P86-T7). The
      themes' `[class*="x "]` pairs (P85-T23) still match; check the class-list tests.
      Done 2026-12-15: all 486 roots use `class={["slug", className]}` (IconButton and Listbox `[baseClass, className]`); two tests that asserted the trailing space now assert none. The themes pair `[class$="-x"]` with `[class*="-x "]`, so they match either way.
- [x] P87-T4 Remove what is deprecated: the helpers' `next…Id()` exports (P86-T1) and any other `@deprecated` export.
      Done 2026-12-15: the 14 deprecated `next…Id()` exports removed, and the same counter found and replaced with `$props.id()` in color-picker, markdown-editor and org-editor, which P86-T1 had missed. The counter-equality tests became two-instance tests (no id rendered twice; bites with a fixed id). The theme-picker and locale-picker docs that called the counter "SSR-safe" are corrected.
- [ ] P87-T5 Naming pass over the 486 components and the helpers' props: renames still wanted, and the shared prop names
      in AGENTS/internationalization.md (`label`, `description`, `dismissLabel`, …) used consistently.
      Done 2026-12-15 (maintainer's decision): the helpers' `labels` prop is `messages` and each `*Labels` type
      `*Messages` in the ten Svelte packages that had it (data-grid, calendar, gantt-chart, kanban-board, filter,
      picker-bar, date-time-picker, color-picker, markdown-editor, org-editor), with no deprecated alias. The other nine
      catalogs, the example app and the site (which install the published packages) follow; `labelsFor()` keeps its name.
      Release order: date-time-picker first (0.3.0, breaking), then gantt-chart with its dependency raised to `^0.3.0`,
      since GanttChart now passes `messages` to it (CI builds against the local package, so CI cannot catch a stale range).
      Audit 2026-12-18 of every svelte-headless component's props: text props are consistent; callback names are not. About
      half are lower case as Svelte 5 and the DOM write them (`onclick`, `onclose`, `onsubmit`, `ondismiss`, `onadd`,
      `onsearch`) and half camel case (`onSelect`, `onDismiss`, `onAdd`, `onChange`, `onEscape`), and the same event has both:
      `ondismiss` on StickyPromoBanner, `onDismiss` on Coachmark and DecisionSupportCard; `onadd` on TagInputDiv, `onAdd`
      on RepeatableFieldset. Proposed: lower case throughout, before 1.0. It is breaking, so it waits for the maintainer.
- [x] P87-T13 Plurals in the label packs (maintainer, 2026-12-15): a message whose argument is a count may hold CLDR plural
      forms (`{"one": …, "other": …}`), chosen with `Intl.PluralRules` for the pack's locale by `labelsFor`, so the
      component still gets a finished string and holds no plural logic. A plain string stays valid. Blazor needs CLDR
      plural data of its own (.NET has none) and the Nunjucks macros cannot choose, so a pack holds plural forms only once
      every loader reads them. Started 2026-12-15: `shared/label-pack.ts` chooses plural forms (`isPluralForms`,
      `choosePlural`, tests in `shared/label-pack-plurals.test.ts`) and `bin/check-label-packs` validates them, but fails any
      shared pack holding one until Blazor and Nunjucks read them; then convert English and Welsh first.
      Done 2026-12-18: each pack carries its language's plural rules as a table (`pluralCategories`, held to CLDR by
      `bin/check-label-packs`), read by Blazor, the Nunjucks macros and clients, Kotlin and Swift. English (seven messages)
      and Welsh (five, drafts) are converted. It also fixed `labelsFor` for Scots and Wu Chinese, which `Intl` has no rules
      for: the form followed the machine's own language. The other 62 packs wait for drafts, best by native speakers.
- [x] P87-T6 Subpath exports (`./Button`, …) beside "." (P86-T7). Additive, but the export map is contract from 1.0.
      Done 2026-12-15: build.mjs writes one explicit entry per component (types, svelte, default) plus `./clinical-format`,
      `./ips-sections` and `./package.json`; package-exports.test.ts holds the map to the components; a scratch consumer
      resolved `/Button` to its types under TypeScript's bundler resolution and was refused an internal path.

Quality, before the release candidate:

- [ ] P87-T7 Clinical safety: P86-T8 (conflict rendered before hydration) and every open hazard in
      docs/assurance/hazard-log-example.md closed or accepted with a reason.
      2026-12-18: P86-T8 is done in Svelte, and the log has "Where each hazard stands for Svelte 1.0". Left: the maintainer
      and a clinical safety lead accept or change the proposed reasons, and hazard 2 waits for P87-T9.
- [x] P87-T8 Server rendering: an SSR test over every svelte-headless component (renders without a DOM; ids the same
      across requests), as the helpers now have. Done 2026-12-15: ssr-tests/render.ssr.ts already rendered all 487 in plain
      Node (P75-T3); a "server ids" block now renders each twice and requires equal, unique ids. It found four components
      with random ids (AccordionCheckbox, Coachmark, GovernmentBanner, PopconfirmDialog), now on `$props.id()`.
- [ ] P87-T9 Screen-reader record: VoiceOver with Safari, NVDA with Firefox and JAWS with Chrome over the composed example
      pages, per AGENTS/accessibility.md, with what was found. Checklist written 2026-12-16:
      docs/screen-reader-checklist.md (15 pages, keys, a record table); the sessions themselves need a person.
- [x] P87-T10 The other P86 items Svelte owns: P86-T3 is Svelte-complete; P85-T15, T16, T24, T26 in Svelte.
      Done 2026-12-18: each of those says when its Svelte part was done; the other catalogs keep them open.

Before the release candidate, from the Roadmaps plan A1 to A3 (2026-12-16; assessed against the code that day):

- [x] P87-T14 (A1, P0) One modal engine in `Dialog/modal.ts` for every Svelte modal. Checked in the code:
      `TimeoutDialog` stays mounted and calls `showModal()` from an `$effect`, so it has no `initialFocus`,
      `returnFocus`, opener-by-id recovery or fallback focus; `RecordEditorDialog` has its own `showModal()` path;
      `canFocus` misses `display: none` and `visibility: hidden` (add `checkVisibility`, with a fallback for jsdom);
      the opener is `document.activeElement`, which is `body` after a click in Safari (record the last activator on a
      capture-phase `pointerdown`). Then an ordered stack: a lower open modal is `inert` while one is above it, restored
      when the top closes, in any order (this is P85-T22, the WebKit gap); `isTopModal(dialog)` so a late async body
      does not take focus from a modal opened above it. Not as stated: modal.ts has no fallback that sets `inert` or
      `aria-hidden` on the page, so there is no out-of-order teardown to fix there; ref-count only if one is added.
      Tab trap: decided 2026-12-16 by the maintainer, keep the browser's behaviour (Tab at either end goes to the
      browser's toolbar, never the page behind); no script wrap, recorded in components/dialog/AGENTS.md
      `## Native platform`. Browser tests in three engines for each part.
      Progress (2026-12-16): `canFocus` checks CSS visibility (`checkVisibility`, a computed-style fallback); `isTopModal`
      exported, kept by every modal `modalDialog` opens. TimeoutDialog on `modalDialog`, and RecordEditorDialog on the stack through a
      global (it has no headless dependency) (2026-12-16). Every modal below the top one is `inert`
      (each one's own value restored), as WebKit leaves the lower modal reachable by Shift+Tab; a lower modal that holds the
      top one is left alone; the record editor's dialog joins through a global sync (2026-12-16, top-modal-tab.browser.ts,
      failed in WebKit before). The opener after a Safari click, with no listener: Svelte opens the dialog in a microtask while the click is
      still dispatched, so `window.event`'s target's nearest focusable ancestor is the opener when the active element
      is the body (dialog-click-opener.browser.ts, failed in all four engine runs before). Done 2026-12-16.
- [x] P87-T15 (A2, P0) Theme defects, all 67 themes and `bin/check-theme`. Checked: no theme styles
      `.dropdown-menu-popup` (the menu box is drawn on the outer `.dropdown-menu` wrapper, and the popup is missing from
      the `position-area` block, so an anchored menu can open in the middle of the viewport); `record-editor` has rules
      for only its label, hint, error and error prefix, none for the form, fields, actions or `record-editor-dialog` (centre
      and `data-placement="side"`). To measure in a browser before fixing: a focused link or button that is also hovered,
      visited or active in an inverse header (the tracker reports 1.00:1, white on the white focus block), because the
      `:focus-visible` rules come before the hover and visited rules at equal specificity; the collapsible summary's 5px
      first-paint shift; a pressed state under `forced-colors` that differs from a focus ring. Extend
      `--contrast` to the header link states (rest and visited, by default, hover, active, focus, focus with hover).
      Progress (2026-12-16): the dropdown menu in all 67 themes. The popup (and the Nunjucks macro's `.dropdown-menu[role="menu"]`)
      is the menu box, the wrapper draws none, and it opens under its button by anchor positioning, flipping at the
      viewport edge; browser test over every theme in every engine (it opened mid-viewport in all 268 before). A focused busy
      button (`aria-disabled`, with `disabledFocusable`) is drawn at full opacity in all 67, so its ring is not faded;
      browser test over every theme. The record editor
      in all 67: stacked fields, an error rail on `data-invalid`, fields that shrink, wrapping actions, the dialog centred or
      docked by `data-placement="side"`, a scrolling body and a 24px close; browser test over every theme at 320px and
      docked. Forced colours checked
      in all 67 (Chromium emulation): a pressed option is filled with SelectedItem, a focused one ringed and unfilled;
      forced-colors-pressed.browser.ts, which fails when the pressed rule goes. `--contrast` checks the link's hover,
      pressed and visited colours and a focused link's text on its focus fill (all pass; a 1:1 fill fails). Done
      2026-12-16. The collapsible shift was the consumer's inline-flex summary, not a theme rule: the themes' summary is
      block.
- [x] P87-T16 (A3, P1) Menus, tooltips and text areas. Checked: `DropdownMenu` does not close on Tab (the APG menu
      button does) and has no separate `menuLabel` for a trigger whose visible text is the current value (WCAG 2.5.3);
      `Tooltip` takes only `triggerId` (an element or `{@attach}` trigger is P85-T10); `TextAreaInput` has no
      `autoResize` (`field-sizing: content` where supported, else a ResizeObserver while mounted). A script positioning
      fallback (`shared/floating-position.ts`) only if docs/supported-browsers.md lists a browser without CSS anchor
      positioning; the themes require it today (with P85-T17).
      Progress (2026-12-16): `TextAreaInput` `autoResize` done in Svelte, both paths browser-tested; SearchInput's Escape
      done. DropdownMenu `menuLabel` and Tab done.
      Tooltip `trigger` done (P85-T10). Still open: the other catalogs.
      React DropdownMenu done 2026-12-18 (P85-T17).
      Menu keys done in all eight web catalogs 2026-12-18: `popupMenuKeydown` in `shared/menu-keys.ts` runs every
      DropdownMenu and ContextMenu. Before it, Enter or Space on an `aria-disabled` item ran its action (in Svelte too, in
      ContextMenu, Menu, MenuBar and trees). Tooltip done in the other catalogs 2026-12-19 (P85-T10).
      `TextAreaInput` `autoResize` done in Vue, Solid, Angular and Web Components 2026-12-19 (`shared/auto-resize.ts`; React had
      it from P96-T53); then Blazor, HTML, Nunjucks and Alpine.js.
      Fixed the same day in every catalog: `field-sizing: content` ignores `rows` and shrinks an unsized field to its text in all
      three engines, so the height is always fitted by the script (`text-area-auto-resize-rows.browser.ts`).
      Closed 2026-12-28: every item is done, and `docs/supported-browsers.md` lists no browser without CSS anchor
      positioning, so no script positioning fallback is written.

Release:

- [ ] P87-T11 Peers: every Svelte helper's `svelte-headless` peer range becomes `^1.0.0` in the same release.
      Started 2026-12-15: every Svelte package's `svelte` peer is `^5.29.0` (`$props.id()` needs 5.20, `TransferList`'s `{@attach}` 5.29). The helpers' `svelte-headless` range moves to `^1.0.0` at the RC.
- [ ] P87-T12 `1.0.0-rc.1` of every Svelte package under `next`; at least one application on it for four weeks with no
      breaking change; then 1.0.0 to `latest`, with a migration guide from 0.18.

## Phase 88 — Lessons from TanStack Table (2026-12-16)

From [spec/lessons/tanstack/table](spec/lessons/tanstack/table/index.md), in priority order. Nothing built yet. Svelte
first, then the other nine data-grid catalogs.

- [x] **P88-T1 Server-side mode for `data-grid`.** Done 2026-12-26 in Svelte (§8.180 to §8.183): `processing="server"` with `totalRows`,
      and a new `onPageChange`. One prop, not one per stage: sorting or searching one page of a larger set is a wrong answer, and a
      server that sorts and searches while the grid pages is server mode without `totalRows`. A search is announced when its rows
      arrive, not from the old ones. `DataGrid.server.test.ts`, and `e2e/server-mode.spec.ts` with a slow server in Chromium, Firefox
      and WebKit. The other nine grids are P88-T1b.
- [x] **P88-T1b Server mode in the other data grids.** Done 2026-12-26 in React, Vue, Solid, Angular, HTML, Web Components, Nunjucks,
      Blazor and Alpine, each with the tests of `DataGrid.server.test.ts`, and the non-goals in the docs and `spec/helpers` corrected.
      Found on the way: a `rowId` set after `rows` was ignored in HTML, Web Components and Nunjucks, and Alpine numbered the rows of
      every page from 2. Tried with a slow server in Chromium, Firefox and WebKit in Svelte, HTML, Web Components and Alpine; not yet
      in a real browser in React, Vue, Solid, Angular, Nunjucks and Blazor. Blazor and Alpine do not warn of a missing `rowId`.
- [ ] **P88-T2 Skills inside the packages.** Each Svelte package ships its `SKILL.md` in its npm `files`, versioned with
      it; a test fails when a skill's component count, package list or import paths differ from the catalog and the
      package's `exports`. Decide whether the separate skill packages stay as aliases. Verify: `npm pack --dry-run` lists
      the skill; the test fails on a wrong count.
- [ ] **P88-T3 Recipe: TanStack Table state with Lily markup.** `docs/patterns/tanstack-table/`: `@tanstack/svelte-table`
      for state and row models, Lily's `DataTable`, `DataTableTH` and `PaginationNav` for markup, `aria-sort` from
      TanStack's sort state. Verify in a scratch SvelteKit app with an axe test and a keyboard sort.
- [x] **P88-T4 Facets.** Done 2026-12-26 in the eight data grids with typed columns (§8.179): `columnFacets(rows, column, locale)` in
      `shared/column-facets.ts` gives each different value with its label and count, in the column's own order, how many rows have
      none, and the minimum and maximum of number and date columns. Its values can be a filter field's `options`, and a test checks
      each count against the filter's own predicate. Tested with Welsh and Swedish collation and with empty values.
- [x] **P88-T4b Facets in Blazor.** Done 2026-12-26: `DataGridFacets.Of`, with the cases of `shared/column-facets.test.ts`. Its text order
      is the grid's, and that showed that Blazor's grid ignored the locale in a column with no type; fixed. Not in Alpine: its grid
      has no column types and Alpine has no filter helper to give the choices to. Add it there when either arrives.
- [x] **P88-T4c (P1) The filter reads a real date wrongly.** Done 2026-12-26 in all nine filters. `toPredicate` compared a date object
      as text: "03/01/2026" in Blazor, "Sun Mar 01 2026" in JavaScript, where "on or after" passed every row and "before" none. A
      `Date` in a date field is now its UTC day, as in the data grid; a `DateOnly`, `DateTime` or `DateTimeOffset` its own ISO day.
      Every date operator is tested to give the same rows over each as over ISO text. The rule's own value was always ISO text.
- [x] **P88-T5 Client or server guide.** Done 2026-12-26 in the Svelte package's `index.md`, "Client, virtualized or server", with the
      measured scroll and render numbers and what each measures. No first draw was timed in a browser, and it does not claim one.
- [x] **P88-T6 Measure column resizing** at 50 columns by 1,000 rows (every row drawn, and virtualized). Done 2026-12-26 in Svelte in
      Chromium on an Apple M4 Max: every row drawn, a step of a drag takes about 103 ms (70 script, 33 layout), virtualized 2.5 ms;
      50 by 200 takes 20 ms and 10 by 1,000 takes 52 ms. Found on the way and fixed in all nine grids that resize: a resized column
      did not get wider when the columns did not all fit (§8.184).
- [x] **P88-T6b Column widths in CSS variables.** Tried in Svelte and declined, 2026-12-26: once a resized column really moves (§8.184), the
      variables took 97 ms a step in place of 113 at 50 by 1,000, because every cell inherits them and is styled again. Tracking each
      column's width on its own took 59 (11 in place of 23 at 50 by 200) with the same markup, and is what shipped (§8.185).
- [x] **P88-T6c The same in Solid, and measure React.** (done 2026-12-30) Solid keeps column widths in a store, so a step
      updates one column. Production builds, Chromium, Apple M4 Max, median of 12 keyboard steps at 1,000 rows by 50
      columns, every row drawn then virtualized: Solid 234 ms to 27 and 5.5 to 0.8; React 85 and 2.2; Vue 312 and 6.0;
      HTML 195 and 4.0. React, Vue and HTML cost less than a frame virtualized, so they are unchanged.
- [x] **P88-T6d Measure column resizing in the Angular grid.** (done 2026-12-30, as P88-T6c: 86 ms a step with every row
      drawn, 2.3 virtualized, with change detection forced after each step; unchanged)
- [x] **P88-T7 Grouping stays a non-goal; record why.** (done 2026-12-29) In the data-grid spec: a grouped or expandable grid is the APG
      treegrid pattern (`aria-level`, `aria-expanded`, `aria-setsize`, `aria-posinset`, its own keyboard model), to
      ship only with screen-reader sessions and an adopter asking. _(2026-12-29: Recorded in
      `lily-design-system-svelte-data-grid/spec/index.md` §9 alongside the EliteGrid aggregation/export rules and a link
      to `recipes/table/row-details.html`.)_

Declined, with the reason in the lessons page: cell spanning in `data-grid`, cell range selection, the worker row
model, fuzzy ranking, a feature registry with gated types, devtools.

## Phase 89 — Lessons from the MUI X Data Grid (2026-12-16)

From [spec/lessons/mui/react-data-grid](spec/lessons/mui/react-data-grid/index.md), in priority order. Nothing built
yet. Svelte first, then the other nine data-grid catalogs.

- [x] **P89-T1 A save that can fail.** `onCellEdit` may return a promise. Until it settles the cell is `aria-busy` and
      the editor stays open; a rejection keeps the draft, sets `aria-invalid`, shows the consumer's error text (from the
      rejection, or `messages.saveFailed`) and announces it; a resolution commits and closes. Undo records only saves that
      succeeded. Verify: a test where a rejected save leaves the old value in `rows` and the draft in the editor, and one
      where a slow save cannot be committed twice.
      Progress (2026-12-26): Svelte done (spec §8.170–§8.173, six tests, `e2e/slow-save.spec.ts`). Radio choices, undo and redo wait
      and can fail too. An `Error`'s message is not shown, only text. React, Solid, Vue and Angular the same day (`cellEditHandler` in Vue
      and Angular, whose events return nothing). HTML, Nunjucks and Web Components too, for the `onCellEdit` property, and Blazor with
      `CellEditHandler` (Alpine's grid does not edit). Both messages are in the 64 label
      packs, 63 of them unreviewed drafts. The kanban board, calendar and Gantt chart are P89-T1b.
- [x] **P89-T1b The same for the other boards.** The kanban board (field edits), calendar and Gantt chart also edit in place and
      do not wait for a promise. Give them the grid's behaviour (spec/data-grid §8.170 to §8.173): busy until the save settles, the
      draft or old value kept and the failure said when it does not. Svelte first, then the ports. Verify: the grid's tests, ported.
      Progress (2026-12-26): Svelte done for all three (`slow-save.test.ts` in each), kanban titles too; the logic is
      `handOverEdit` in `shared/edit-history.ts`. Checking it in Chromium showed that Tab from one field to the next closed the next
      editor, because Chromium sends a blur as the old one is removed; fixed in Svelte. React done too (it never had that blur; checked in three browsers). A field that Tab opens after a save must start
      from the record as it is then, not as it was before the save (`slow-save.test` covers it). Solid and Vue done, checked in the
      same three browsers: Vue had the blur too, and calls the props `fieldEditHandler` and `titleEditHandler`, as an event cannot be
      waited for; in Solid, new data had left the Gantt chart's typed fields unchanged and taken focus from an open kanban or
      calendar editor, both fixed. Angular done: the inputs are `fieldEditHandler` and `titleEditHandler`, and its boards had the
      same Chromium fault, fixed. HTML and Web Components done for the kanban board and calendar, through the `onFieldEdit` and
      `onTitleEdit` properties: in Chromium, new data arriving while someone typed had saved the half-typed value, fixed.
      Nunjucks done for all three, through the client options `onFieldEdit` and `onTitleEdit`: its calendar had thrown an error in
      Chromium when `setEvents` ran while someone typed, fixed. Blazor done for all three, as the grid does it:
      `FieldEditHandler` and `TitleEditHandler` save, and `OnFieldEdit` and `OnTitleEdit` follow. Checked in a Blazor Server app
      in the same three browsers: a record arriving above the one being edited took the focus, and in Chromium saved the half-typed
      value, fixed. `savingEdit`, `saveFailed`, `savingTitle` and `saveTitleFailed` are in all
      64 label packs, 63 of them unreviewed drafts.
      The HTML and Web Components Gantt charts done 2026-12-27, tests in both. `onTaskChange` is P89-T1j.
- [x] **P89-T1c A click on the next field is lost.** Clicking another field's button while an editor is open saved and closed the
      first editor but did not open the second, and focus went to the page. The press takes focus from the editor, and closing it
      moves the next field from under the pointer (every catalog) or redraws it (HTML, Web Components, the Nunjucks calendar), so by
      the release the button is elsewhere or gone. An instant click in a test hides it; a press held for 120 ms shows it.
      Done 2026-12-26 for 20 of the 27 boards: `shared/edit-press.ts` holds the save until the click arrives. Svelte, React, Vue,
      Solid, Angular and Nunjucks (all three boards), and the HTML and Web Components calendars, by mouse and touch in Chromium,
      Firefox and WebKit. A test in each board, each failing without the fix. The rest is P89-T1e.
- [x] **P89-T1d An accepted edit is announced as it is stored, not as it is shown.** `evaluateEdit` in `shared/typed-fields.ts` gives
      `text` as `String(value)`, so choosing "Bo" in a select whose option id is `b` announces "b", and a price loses its currency;
      undo and redo already use `fieldText`. The Nunjucks boards do too since 2026-12-26. Fix it in the shared function for every
      kanban board, calendar and Gantt chart. Verify: the announcement of a select's edit holds its label, in each catalog.
      Done 2026-12-26 in the shared function and Blazor's `TypedFields`, where the undo and redo said the stored value too. A test in
      every board of all nine catalogs, each failing without the fix.
- [x] **P89-T1e The same in the other seven boards.** Blazor's three are done, 2026-12-26: the commit waits on the server for the
      release, which the browser follows with the click before anything is drawn again (`FieldSaves` in `TypedFields.cs`; no script).
      By mouse in Chromium, Firefox and WebKit and by touch in Chromium and WebKit; a test for each way a press ends, each failing
      without its part of the fix. The HTML and Web
      Components kanban boards and Gantt charts done 2026-12-27, by mouse (held 120 ms) in the three browsers and by touch in
      Chromium and WebKit. The data grids are P89-T1f.
      Verify: a press held for 120 ms on the next field, with one being edited, opens its editor, in three browsers.
- [x] **P89-T1f Leaving a cell editor in the data grids.** Done 2026-12-26 in the seven JavaScript grids that edit (Alpine's has no
      editor) and Web Components. Leaving an editor pulled the focus back to its cell, so what was typed next went nowhere; a click
      made on the press was lost when the save re-sorted the rows, and always in HTML. Found on the way and fixed: in Solid, typing in
      a text cell kept only the last letter, and sorting did not move the row elements; in Solid and React, Enter after an edit that
      moved its row put the focus on another record. By mouse in Chromium, Firefox and WebKit, by touch in Chromium and WebKit; tests
      in every package and `e2e/leave-editor.spec.ts` in Svelte's.
- [x] **P89-T1g The same in Blazor's data grid.** Done 2026-12-26: the edit is saved on the release, the focus stays where the person
      went, and a focus or checkbox event finds its row by record. The last also fixed an old fault: in Firefox and WebKit, Enter
      after an edit that moved its row put the focus on another record. By mouse in Chromium, Firefox and WebKit and by touch in
      Chromium and WebKit; a test for each part, each failing without it (the checkbox's in the browser only).
- [x] **P89-T1h Focus on a control inside a cell, in four data grids.** Done 2026-12-26 (§8.178). In the HTML, Nunjucks and Web
      Components grids every redraw dropped the focus of any control in a cell to the page: a sort button, a checkbox, an app's own
      button, and the resize handle, which so took one key press at a time. In Solid's, any new rows did so for the header's
      controls. By mouse and keyboard in Chromium, Firefox and WebKit; tests in the four packages, each failing without its part.
- [x] **P89-T1i The same in Solid's boards.** Done 2026-12-26. New data dropped the focus in all three: in the kanban board from
      fields (new cards) and from nearly every control (new columns), in the calendar from every event (new events), in the Gantt
      chart from days and fields (a new range or field list). Columns, days, events and fields are now keyed by id, or by start date,
      and read their values where they are drawn. A `keep-focus.test.tsx` in each board focuses every control in turn, and fails
      without the fix; checked too in Chromium, Firefox and WebKit, with new data arriving on a focused button and mid-typing.
- [x] **P89-T1j A date or progress change that can fail, in the Gantt charts.** `onTaskChange` (bar drag and resize, the edit row's
      Save, percent) does not wait for a promise in any catalog. Give it the field edit's behaviour: busy until the save settles,
      the old dates kept and the failure said when it does not. Svelte first, then the ports. Verify: a test in each Gantt chart.
      _(Svelte, React, Vue, Angular, Solid and Blazor done 2026-12-28: edit region, drag and keyboard; the change is named by the
      chart's own Start, End or progress labels, so no label pack changes. Vue, Angular and Blazor take a
      `taskChangeHandler`. HTML, Web Components and Nunjucks done too.
      The Alpine chart does not edit or drag dates, so it has nothing to wait for.)_
- [x] **P89-T2 Keys that say themselves.** A movable column header is described by `messages.columnMoveHint` (for
      example "Alt and the arrow keys move this column"; Option on macOS, from the pack); at either end an Alt+Arrow
      announces `messages.columnMoveBlocked`. Both new keys in all 64 label packs as drafts. Verify: the description is
      on the header; the blocked move is announced once.
      Done 2026-12-26 in the nine grids that move columns (spec §8.174, §8.175); the pack says "Alt (Option on a Mac)", as a server
      cannot know the machine. The kanban board's and Gantt chart's own keys are not described yet.
- [ ] **P89-T3 A list layout for narrow screens.** Research and decide: a rendering of the same grid state as a list
      (each row an item, each value labelled by its column), chosen by the consumer, beside today's
      `horizontal-scroller` answer. Record the decision, the screen-reader behaviour of each, and a 320px test.
- Server mode per state slice is folded into P88-T1.
- Later, only if an adopter asks: keyboard row moves (Alt+Arrow Up and Down, announced), replacing the drag-to-reorder
  non-goal; pasting a copied range into editable cells as one undo step.

Declined, with the reason in the lessons page: a fetching data source, Tab between cells, header filters, pivoting,
formulas, charts integration, the AI assistant, loading-overlay variants.

## Phase 90 — Lessons from MUI (2026-12-16)

From [spec/lessons/mui](spec/lessons/mui/index.md), in priority order. Nothing built yet.

- [ ] **P90-T1 Every theme rule in a layer.** Move the top-level rules outside any layer (141 in `light.css`) into
      `@layer lily` in all 67 themes, through the shared sections and the generator; `bin/check-theme` fails an unlayered
      rule. Then the Tailwind recipe needs no `layer(lily)` import and a theme loaded by the theme-picker's `<link>`
      loses to utilities. Verify: a browser test where an unlayered consumer rule of lower specificity beats a theme
      rule; the Tailwind check from docs/patterns/tailwind passes with a plain `<link>`. A minor release with a
      changelog note: an adopter's own layered CSS may now lose to nothing it lost to before, or win where it did not.
- [x] **P90-T2 Open and close animated with CSS alone.** (done 2026-12-30: recipe, demo and three-engine tests; the premise that the page stays inert until the close finishes does not hold, and closing animates in Chromium only, both said in the recipe; P85-T21 stands on its own script recipe) A recipe in docs/patterns/motion for `<dialog>` and
      `[popover]`: `@starting-style`, `transition-behavior: allow-discrete` on `display` and `overlay`, the backdrop,
      and `prefers-reduced-motion`. Check it in three engines, including that focus returns and the page stays inert until
      the close finishes; close P85-T21 with it if it holds.
- [ ] **P90-T3 Where the focus ring goes inside.** Decide which controls draw the ring inside (`outline-offset` below 0):
      tabs, segment groups, data-grid cells, joined buttons, anything in an `overflow`-clipped container. A shared theme
      section, a `bin/check-theme` rule and a browser test that the ring is fully visible. With P87-T15's joined-button
      case.
- [ ] **P90-T4 Say what is tested where.** After P87-T9, the accessibility statement links each component's
      screen-reader results from the matrix, and says plainly which combinations have none.

Declined, with the reason in the lessons page: a Material Design theme, per-component density props.

## Phase 91 — OpenEMR, second review (2026-12-16)

From [spec/lessons/openemr](spec/lessons/openemr/index.md#second-review-2026-12-16), in priority order. Nothing built yet.

- [x] **P91-T1 Failed is not empty.** (done 2026-12-26) `data-grid` gets a state for rows that could not be loaded (a `failed` snippet,
      or `error` text, named in the P87-T5 pass): it replaces the rows and the `empty` snippet, carries `role="alert"`
      once, and keeps the toolbar so a retry control can sit there; the grid never shows `empty` while it is set. The
      healthcare guide gets the rule for any check or list: a check that failed says it failed and what to do instead,
      never "none found". Svelte first, then the nine ports. Verify: a test that `failed` and `empty` never render
      together; the guide rule with OpenEMR #15827 as its source.
      Progress (2026-12-16): Svelte done (`failed` snippet, spec §8.156–§8.157, three tests, the healthcare guide rule).
      Ports done 2026-12-26: React, Solid, Vue, Angular, HTML, Nunjucks, Web Components, Blazor and Alpine, each tested. The three grids
      that draw themselves again on every change keep the alert in the document, so a search does not repeat it. Also fixed, Svelte
      included: a key press could leave a failed grid that still held rows with no tab stop (§8.169).
- [x] **P91-T2 Patient flags in the banner.** (done 2026-12-30) In the `/patient-banner` example and the patient banner pattern: flags as
      text badges ("Interpreter needed: Welsh"), each with the staff instruction readable (not a tooltip only), an
      expired flag marked "expired" in words, colour only as a hint. Verify: the 320px test still passes; axe; the flag
      text is in the banner's accessible text.
- [x] **P91-T3 A clinical task inbox.** (done 2026-12-30: `/task-inbox`; the rule is `docs/patterns/recurring-dates`; no Lily helper repeats events, so there is no helper test) A SvelteKit example `/task-inbox`: tasks by queue with counts, status and due
      date as text, overdue in words, snooze and done as buttons with names, read and unread conveyed beyond bold. With it,
      the monthly-recurrence rule in the date patterns docs (the 31st becomes a shorter month's last day; a last day stays
      a last day) and, if any Lily helper repeats events, a test that holds it.
- [ ] **P91-T4 Lily in a server-rendered application.** A recipe for a PHP and Twig application (OpenEMR's shape):
      Lily's HTML markup (`html-headless`) and a theme stylesheet beside Bootstrap 4, scoped so neither breaks the other,
      covering the items in OpenEMR's accessibility epic (labels, landmarks, skip link, focus, error summary). Verify in a
      scratch page with axe and a keyboard pass. Contacting OpenEMR about it is the maintainer's decision.

Declined, with the reason in the lessons page: billing and integrations, task logic as components, flag storage.

## Phase 92 — Lessons from Google Material 3 Expressive (2026-12-16)

From [spec/lessons/google-material-3-expressive](spec/lessons/google-material-3-expressive/index.md), in priority order.

- [x] **P92-T1 Spring motion recipe.** (done 2026-12-30) In `docs/patterns/motion`: a spring drawn as CSS `linear()`, sampled from damping
      and stiffness, with Material's two kinds: spatial (movement and size; may overshoot) and effects (colour and opacity;
      critically damped, never overshoots). A small generator the consumer runs (not shipped in a component), the six
      standard values as examples, `prefers-reduced-motion` fallback to none. Verify: a unit test that an effects curve
      never exceeds 1 and a spatial curve with damping below 1 does; the `/motion-recipes` page and its e2e.
- [x] **P92-T2 A button group that does not clip.** (done 2026-12-30: a recipe is enough, no `tool-bar` hook; `docs/patterns/button-overflow`, `/button-overflow`) A recipe: `button-group` or `tool-bar` whose items that do not fit
      move into a "More" `dropdown-menu`, keeping their names and order; at 320px and 400% zoom nothing is clipped or
      scrolled sideways. Decide whether `tool-bar` needs an overflow hook, or the recipe is enough. Verify: an e2e at 320px.
- [x] **P92-T3 Loading indicator rule.** Done 2026-12-26: a "Loading rule" in the `loading`, `progress-spinner` and `progress-circle`
      docs (words as text inside, said once, the shape is decoration, WCAG 2.2.2). Found and fixed on the way: `loading`'s own example
      put a `ProgressSpinner`, a status region, inside a status region; the `progress` docs named a role `Progress` that does not
      exist (the code is right); and three Svelte and Angular comments said the role is not rendered when it is.
      `bin/check-documented-roles` (in `bin/test`) fails on the first two. Tests: `Loading.test.ts`, Svelte only.
- [x] **P92-T3b The `progress-spinner` demo breaks the rule.** Done 2026-12-27: every example app's demo says "Loading your
      appointments" in text, without the `⟳`, and the Nunjucks macro can take words (it could only render an empty region). The
      ARIA baseline records attribute names only, so it is unchanged.
- [x] **P92-T3c The themes turned the words.** Done 2026-12-27, found by P92-T3b: all 74 themes drew the ring on the
      `loading` and `progress-spinner` box, so words inside were squeezed into 1.5rem and rotated. The ring is now `::before`
      beside them, replaced by an adopter's `aria-hidden` shape. `browser-tests/loading-words-themed.browser.ts` checks every
      theme (592 of its 1,184 cases failed before).
- [x] **P92-T4 A toolbar that hides never hides from the keyboard.** Done 2026-12-26: the rule in `tool-bar`'s docs and
      docs/accessibility-recipes, the recipe `recipes/tool-bar/hides-on-scroll.html`, and `/hiding-tool-bar.html` in the HTML examples
      app with `e2e/hiding-tool-bar.spec.ts` (three browsers). From Compose's floating toolbar, which stays expanded under TalkBack's
      touch exploration.
- [x] **P92-T5 Shape with state, never shape alone.** Done 2026-12-26: the rule in AGENTS/theme.md and
      [spec/theme](spec/theme/index.md#shape-and-state), with Material's connected button group mapped to `segment-group` or a
      `button-group` of pressed buttons, and the split button's open state to `aria-expanded`. Checking the themes found a lone
      pressed button shown by colour alone, under 3:1 in 15 of 74: all 74 now draw the bar a joined set has
      (`pressed-button-themed.browser.ts`, three browsers). The `segment-group` and `split-button` pages no longer tell the reader
      to write the keyboard and closing behaviour the components have.
- [x] **P92-T5b Garbled usage examples.** Done 2026-12-26. The Prettier reformat of 2026-10-28 (`5668261515`) read Svelte in
      `html` fences as broken HTML: about 540 examples in 386 components' `index.md` had quoted or split expressions
      (`checked="{mode" ="" ="" ="grid" }`), and `<Dialog>` had become `<dialog>`. Each is restored from before that commit, with
      later edits merged in, and marked `svelte`, which Prettier formats correctly. The example apps had shown them: the Angular app
      on 344 component pages, Vue on 223, Solid on 221 and React on 202; an app now shows its own markup instead. The five
      `RangeFieldset` package docs that held Svelte have their framework's syntax. `bin/check-doc-examples` (in `bin/test`) fails
      on an `html` fence that is not HTML.

Declined, with the reasons in the lessons page: an M3E reference theme, shape assets and morphing, press-to-widen as
behaviour, hide-on-scroll as a component feature.

## Phase 93 — The Roadmaps adoption blueprint, assessed (2026-12-16)

From [spec/roadmaps-adoption](spec/roadmaps-adoption/index.md). The rest of the blueprint is already in P87-T14 to T16,
P88-T2, P90-T1 and P90-T3.

- [ ] **P93-T1 Tokens tier.** `@lilydesignsystem/themes/tokens/{slug}.css` for all 67 themes: the two token layers only,
      generated by `bin/generate-theme-tokens`, no fonts. `exports` gains `./tokens/*.css`. A parity test for themes that
      promise an upstream's exact colours (DHCW 1.8.0 first: stated hex against rendered). Verify: the package build, a size
      row, and a page that loads tokens only and reads `--color-primary`.
- [ ] **P93-T2 Controls tier.** `themes/controls/{slug}.css`: focus, buttons and densities, fields and search, header and
      phase banner, status surfaces, dialog and menu surfaces, in `@layer lily`, cut from the full theme by section
      markers. `bin/check-theme` fails when the full theme is not tokens plus controls plus the rest, and when a control
      rule touches a bare `<button>`. Start with DHCW Light and Dark; measure the compressed size.
- [x] **P93-T3 RecordEditor fields with Field's hooks (with P87-T1).** Each field renders `field record-editor-field`,
      `field-label record-editor-label`, `field-description record-editor-hint`, `field-error record-editor-error` and
      the error prefix pair, a `<fieldset>` for a set; `adjacent` in `record-editor-control-row`. Verify: a test of the
      classes and that a theme's Field rule styles a record-editor field.
      Done 2026-12-17 in Svelte (spec v1 rule 16): `field-hooks.test.ts` checks the classes, the `<fieldset>`, the control
      row, and that the plain Field rules of all 67 themes match a record-editor field (Vitest now loads theme CSS as
      text for it); three bite checks fail it. The React, Vue, Solid, Angular and Web Components record editors
      carry the same classes since 2026-12-18 and, with the `record-editor-fields` wrapper the themes space fields by,
      sit 16px apart as in Svelte (the prefix pair and the control row are still Svelte only).
- [x] **P93-T4 Two label helpers.** (done 2026-12-30: `timeoutDialogMessages(pack)`; the number formatter shipped earlier, P96-T68) `timeoutDialogMessages(pack)` (needs a pack section for the warning's words), and an
      optional number formatter passed to `labelsFor`, used for numeric placeholders after the plural form is chosen.
      Coverage stays at 100%.
- [x] **P93-T5 The space before ScreenReaderSpan.** Its docs and recipes keep a literal space (`{" "}`) between visible text
      and the hidden text, which Orca joined into one word without it; a test that the accessible name has the space.
      Done 2026-12-17: the space moved out of the hidden span in AGENTS/components.md (summary card), the
      screen-reader-span example and advice, the SvelteKit appointment and device-pairing pages and the Blazor appointment
      page; `accessible-name.test.ts` checks the names "Change name" and "Revoke Living room speaker" (fails without the
      space).
- [x] **P93-T6 A search field's clear button in a dialog.** A SvelteKit example: `SearchInput` with one translated clear
      button shown while there is text, the native clear icon hidden in the theme when the consumer adds their own,
      focus back on the field after clearing, checked items kept while filtering; English and Welsh; a disabled field.
- [x] **P93-T7 Two recipes.** A bilingual preview inside a one-language page (two message functions bound explicitly, a
      cold cache each way), and a skip link that works without script and shows in forced colours.
      Skip link done 2026-12-16: `recipes/skip-link/to-main-content.html`; skip-link-themed.browser.ts in all 67 themes
      (off screen at rest, on screen focused, Enter moves focus to `<main>`, outlined under forced colours) found the
      themes placing it with `left`, on the wrong side in right-to-left; now `inset-inline-start`. Multilingual preview
      done 2026-12-16 (renamed from "bilingual" by the maintainer): `/multilingual-preview` in the SvelteKit app, each
      language's catalogue its own module loaded on demand by `loadMessages(lang)`; the route in the session's language,
      the preview in its own with its own `lang`. `e2e/multilingual-preview.spec.ts` (three engines) checks, in a fresh
      context each way, that the other catalogue is not fetched until asked for and then shown; it fails when both are
      loaded eagerly. The label helpers already take an explicit pack (`fieldMessages(pack)` and the rest).

## Phase 94 — Five tracks to 1.0 (2026-12-17)

The maintainer's plan of 2026-12-17: proof and contract convergence before catalog breadth. The catalog stays at 674
components while the five tracks run, in this order.

- [x] P94-T1 Track 1, truth and AI-context hygiene. Done 2026-12-17: `bin/check-counts` now matches "N top-level helper
      packages", "N core and M national", `components.tsv`'s "N rows", "N/N components" and "N root `themes/`", and a
      date in an aside closed before a count ("(added 2026-10-21) … 666 components") no longer exempts it; the ten stale
      counts it found are fixed (spec/index.md, spec/components, spec/helpers, AGENTS/helpers.md, AGENTS/lily.md), and the
      subproject total is 231. spec/index.md lists record-editor, its dated §11.5, §11.6 and §12.1 records moved word for
      word to spec/history, and its longest topic lines are shortened: 39,077 to 37,664 bytes. P84-T3 (helper INSTALL and
      CITATION text, 667b850c69). Phases 68, 69, 70, 71, 75, 82 and 83 moved to tasks-archive.md, with links to archived
      phases pointing there. `bin/check-task-ids` now reads the plain task lines (`- [ ] P85-T1`) as well as the bold
      ones, 919 tasks instead of 849, with no duplicate found.
- [ ] P94-T2 Track 2, clinical safety and the Svelte 1.0 contract freeze: one record-editor 1.0 spec and implementation
      (P86-T5, P86-T6, P87-T1, P93-T3); `bin/check-documented-props.allow.json` drained to zero (P65-T30); P85-T16,
      P85-T9 and P93-T5. Verify with `bin/check-documented-props`, the Svelte unit, SSR and three-engine browser tests,
      and the coverage floor.
- [ ] P94-T3 Track 3, cross-catalog parity: the clinical items first (P86-T8, P50-T6), then form and dialog semantics
      (P86-T3, P86-T10, P85-T15, P85-T24, P87-T16), then helpers and plural loaders (P84-T2, P85-T4, P87-T5, P87-T13).
      Verify with the port checks and each framework's CI suite.
- [ ] P94-T4 Track 4, theme architecture: every theme rule in `@layer lily` (P90-T1), three tiers (P93-T1, P93-T2),
      inset focus rings and contrast (P90-T3, P76-T1).
- [ ] P94-T5 Track 5, CI speed and smoke coverage: P85-T27 to T30, `bin/smoke-packages` for every published npm
      package (P73-T2), the site payload (P79-T3), and `bin/` read-only git calls hardened against an external
      `include.path`.

## Phase 95 — International, United Nations and popular themes (2026-12-17)

Findings: [lessons/international-government-design-systems](spec/lessons/international-government-design-systems/index.md),
[lessons/united-nations](spec/lessons/united-nations/index.md), [lessons/popular-themes](spec/lessons/popular-themes/index.md).
The catalog stays at 674 (P94): every idea here is a theme, a recipe, a label pack or a check, not a component.

- [x] P95-T1 Seven themes from published packages. Done 2026-12-17: `australia-health-design-system`,
      `australia-queensland-government-design-system`, `australia-new-south-wales-design-system`, `italy-designers-italia`,
      `united-arab-emirates-aegov-design-system`, `argentina-poncho` and `united-nations`; tokens, provenance headers,
      `references.tsv`, `fonts.tsv` and `identity-changes.tsv` rows, every pair at least 4.5:1 and muted text passing; all
      nine picker catalogs and the site list 74 themes.
- [x] P95-T2 An Acknowledgement of Country recipe: a labelled `<aside>`, consumer-supplied words, the nation's name with
      its own `lang`. Recipe and an HTML example page; no component. _(Done 2026-12-29:
      `recipes/information-callout/acknowledgement-of-country.html`, listed in `recipes/index.md`, and
      `lily-design-system-html-css-js-examples/pages/acknowledgement-of-country.html`; verified with
      `bin/check-recipes` and `bin/generate-api-docs`.)_
- [ ] P95-T3 A Te Reo Māori label pack, `mi-001`, as an unreviewed draft in every `*-locale-translations` package; ask for
      a native-speaker review.
- [x] P95-T4 A table in spec/accessibility mapping each region's law or standard (RGAA 4.1, EN 301 549 and the Web
      Accessibility Directive, Section 508, the Accessible Canada Act, Australia's DDA, Legge Stanca, Ley 26.653) to WCAG 2.2,
      with what stays the adopter's (a statement, a feedback route). _(Done 2026-12-29: added "Regional accessibility laws
      and standards" to `spec/accessibility/index.md`, linking the EU statement recipe and Lily's self-assessed ACR.)_
- [x] P95-T5 An accessibility statement page recipe with the headings the EU directive asks for, all words the adopter's.
      Done: `recipes/article-layout/accessibility-statement.html`, the headings of the annex to Commission Implementing
      Decision (EU) 2018/1523, with a note on where else to look.
- [x] P95-T6 An "about the data" recipe under the chart pattern: source, last updated in `<time>`, a methods link and
      suppression notes, after Canada's Guidelines for health data and dashboards.
      Done: `recipes/bar-chart/about-the-data.html` (source, period, last updated, methods link and a suppression note; a
      suppressed value is a word in the table, with no bar).
- [x] P95-T7 Record each theme's transferred size with a budget, in the style of `bin/check-package-sizes`.
      Done 2026-12-28: `theme-sizes.tsv` (bytes and gzip bytes of each of the 74 themes) and `bin/check-theme-sizes` in
      `bin/test`, which fails a 5% and 1 KB gzip rise, a theme with no row and a row with no theme; five tests.
- [ ] P95-T8 The 17 Sustainable Development Goals colours as a documented chart palette recipe, with the text colour each
      needs for 4.5:1, never colour-only meaning.
- [ ] P95-T9 Native-speaker review of the six official UN languages' label packs (`ar-001`, `zh-001`, `fr-001`,
      `ru-001`, `es-001`; `en-001` is reviewed).
- [x] (checked 2026-12-18: all nine catalogs set `lang` only when the text is the language's own name, never on a consumer's label;
      nothing to fix) P95-T10 Check that `locale-picker` shows each language's endonym with `lang` on its option in all catalogs (WCAG
      3.1.2); fix where it does not.
- [x] P95-T11 Publication card and download card recipes on `card` (file type, size and language in text, the whole-card
      link pattern).
      Done 2026-12-27: `recipes/card/download-card.html` and `recipes/card/publication-card.html`; in Chromium, Firefox and
      WebKit at 320px the card's text follows its link and the other format keeps its own target. No example page.
- [x] (done 2026-12-18 as `browser-tests/rtl-mirror-themed.browser.ts`; it found the select arrow, joined fields, care card, timeline,
      slider and NHS Wales details and inset text drawn on fixed sides in the 74 themes, fixed, and kept by `bin/check-theme` rule 34)
      P95-T12 One Arabic `dir="rtl"` page in the responsive sweep, loaded in every theme.
- [ ] P95-T13 A maintainer reads https://www.un.org/styleguide/ and https://www.un.org/en/webguidelines/design.shtml in a
      browser (both refused automated reading) and re-baselines `united-nations` if UN blue or the rules differ.
- [ ] P95-T14 Editor-family themes, by evidence: One Dark, Catppuccin (Latte, Mocha), Tokyo Night, Solarized (light,
      dark), Gruvbox, Rosé Pine, Night Owl, Ayu; each licence read and each pair checked.
- [ ] P95-T15 A `--lily-theme-family` so a picker can offer a family's light and dark pair with "follow the system".
- [x] P95-T16 A documented accent-only brand overlay (primary, its content pair and the focus ring), the shadcn/ui and Radix
      "pick an accent" choice without a new theme. _(Done 2026-12-29: `brand-overlays/accent-only.css`, `--lily-focus-ring`
      support in `bin/check-theme --overlay`, and documentation in `spec/visual-identity/index.md`.)_
- [x] P95-T17 Home page theme row. Done 2026-12-17: twelve theme buttons in the site's hero (light, dark and ten from
      [lessons/popular-themes](spec/lessons/popular-themes/index.md)); a press applies the theme through the header's
      theme picker, which keeps it, and `aria-pressed` marks the current one.
- [x] P95-T18 (done 2026-12-17: the theme stylesheet is linked in the head and a small script picks the kept theme before first paint; `tests/picker-first-paint.spec.ts` checks the boxes and a header CLS under 0.01) Bug (maintainer report, 2026-12-17): on https://lilydesignsystem.com/ the header's picker buttons first paint at the
      wrong size and resize about a second later, a jarring layout shift. Find what sizes them late (the theme stylesheet
      arriving after first paint, the picker CSS loaded by script, or hydration), give the buttons their final size in the
      first paint's CSS, and add a Playwright check that their boxes do not change between first paint and hydration (no
      layout shift, CLS 0 for the header).

## Phase 96 — Roadmaps trackers of 2026-12-17: staff styling, smaller imports and administration patterns

Source: the Roadmaps repository's `docs/analysis/lily-nhs-wales-dhcw.md` and `docs/analysis/lily-design-system.md`, as
updated on 2026-12-17 (read, not edited). The editor reviewed 2,484 of its 5,371 CSS lines (46%) for transfer to Lily,
and the remaining 2,887; its stated ambition is an 80 to 85% transfer, measured by local rules a released Lily group
retires, never by moved or compressed lines. The catalog stays at 674 (P94): compositions and recipes first, a component
only when two applications write the same code.

- [x] P96-T1 Selected segments: `.segment-group-item[aria-checked="true"]` in every theme's selected-state rule
      (SegmentGroupItem is a radio), with a themed browser test. Done 2026-12-17: all 74 themes match `[aria-checked="true"]` and add a heavier weight, so the state is not colour alone; `browser-tests/segment-group-themed.browser.ts` checks every theme, and 4.5:1 in light, dark and both DHCW themes.
- [x] P96-T2 FlexStack and Grid without a `style` attribute: a mode that emits only the class hook and `data-*` layout
      attributes, for apps whose CSP forbids inline styles; the same recipe on a semantic list. Svelte first, then
      parity in the other catalogs. Done 2026-12-17 in Svelte: `inlineStyle={false}` writes no `style` and exposes `data-direction`, `data-gap`, `data-align`, `data-justify`, `data-columns` and `data-min-column-width` as names the consumer's CSS reads; recipe `recipes/grid/without-style-attribute.html`; unit, SSR and a CSP browser test in four engines.
- [x] P96-T3 (done 2026-12-17: 15 entries per theme, generated by `bin/generate-theme-entries`, checked by `bin/check-theme-entries`, exported by `@lilydesignsystem/themes` with `entry-sizes.tsv`; maintainer decision: the Roadmaps project wants these tiers, so the next release for Roadmaps waited for this task) Split theme imports (extends P93-T1): per-theme `tokens`, `foundations`, `typography`, `layout`,
      `controls`, `forms`, `navigation` and `record-editor` entries, each with its dependencies documented and its
      compressed size alone and beside its prerequisites published; a search field never pulls in an outline editor or a
      data grid; one documented cascade order (reset, defaults, selected scheme, components, app overrides, keyboard
      emphasis) with no duplicated base rules.
- [x] P96-T4 A versioned DHCW-to-role mapping (done 2026-12-17: `themes/dhcw-role-mapping.tsv`, 84 rows, checked by `bin/check-dhcw-role-mapping` in `bin/test`, with `--upstream` and `--roadmaps` drift modes): for every semantic role (surfaces, text, links, control borders, focus,
      status, header, sidebar), its DHCW source key, alias chain and fallback; Lily extensions labelled separately; the
      five values DHCW publishes only in component Sass (dashboard active colour and divider, popup shadow, timeout
      backdrop, button radius) included with provenance; the drift check flags a role change even when values match.
- [x] P96-T5 (done 2026-12-17: a "Colour scheme roles" block opens both DHCW themes and every rule after it is shared; `bin/check-theme` rule 31) Shared structure across Light and Dark: a button's spacing, icon positions and geometry declared once and
      the foreground, fill, border, shadow and focus roles switched together; each pair tested on its real surface
      (disabled controls, cards in dialogs, dark status tags).
- [x] P96-T6 (done 2026-12-17: a shared "Staff density" section, ADR-010 type, 40px buttons and 32px compact actions, `bin/check-theme` rule 28; renamed to `data-density="high"` by P96-T34) An opt-in staff density (`data-density="compact"` scope): body 16/24, largest heading 32/38, small 14/20,
      relative sizes with paired line heights; a 32px compact action beside a 40px standard one; public controls keep
      full size outside the scope; never below 44 under a coarse pointer.
- [x] P96-T7 (done 2026-12-17: a shared "Component motion" section, `--lily-duration-disclosure`, `-dialog` and `-loading`, zero under reduced motion, rule 29) Component motion tokens: shared durations for disclosure, loading and dialog transitions; with reduced
      motion an animation ends with no travelling icon, invisible dialog or stale placeholder.
- [x] P96-T8 (done 2026-12-17: a shared "Alert layout" section in all 74 themes, container query at 30rem, `.alert-icon`/`.alert-heading`/`.alert-actions`/`.alert-dismiss`, two recipes) Alert layout: one example per DHCW theme for an optional icon, heading, message, dismiss and wrapping
      actions through the existing `data-type`, `.alert-heading` and `.alert-actions` hooks; actions under the message
      at narrow widths; no gap when omitted; a long Welsh error with Retry at 320px.
- [x] P96-T9 (done 2026-12-17: a shared "Checkbox sizes" section, `data-density="compact"` 24px and `"comfortable"` 40px; checked checkboxes and radios draw a tick again in every theme, which none did) Compact and standard checkbox examples (1.125rem default, a 24px member checkbox, a 40px form choice) with a
      visible tick and focus ring under forced colours, disabled and checked together.
- [x] P96-T10 (done 2026-12-17: the `record-editor` entry; DHCW secondary actions keep their width below 40rem, `bin/check-theme` rule 33; recipe `button/secondary-action-in-a-narrow-form`) A Record Editor stylesheet with its token dependencies; secondary actions that opt out of full-width
      buttons; `.record-editor-control-row` wrapping (a date with Today, a choice with a swatch and chevron) at 320px and
      200% zoom with Welsh labels; a scrolling body with visible actions at 40rem by 500px.
- [x] P96-T11 (done 2026-12-17: `recipes/flex-stack/stack-cluster-inset.html` and `on-a-list-or-form.html`, stories, `browser-tests/layout-recipes.browser.ts`) Stack, Cluster and Inset recipes on FlexStack and Container: named spacing choices from the theme, actions
      that wrap in source order, no empty spacer for one button, plain HTML with the same classes in a list or form.
- [x] P96-T12 (done 2026-12-17: `recipes/grid/columns-by-container-width.html` and `recipes/splitter/static-and-resizable-split.html`, a real Splitter narrowing the grid in the browser test) Grid, Container and Split recipes: one to three columns by container width (sidebar drag), optional
      equal rows, a maximum column count, a long Welsh heading at the narrowest width.
- [x] P96-T13 (done 2026-12-17: compositions and `/page-header-and-sticky-footer` in the SvelteKit examples, two recipes) PageHeader and StickyFooter compositions on Header and Footer: heading, summary, primary and secondary
      actions and notices; an empty footer collapses; notices that grow scroll; short screens return to normal flow; the
      last focusable field stays visible (WCAG 2.4.11).
- [x] P96-T14 (done 2026-12-17: `/app-shell`, `recipes/sidebar/app-shell.html`) An AppShell example: skip link, Header, navigation landmark, main, collapsible Sidebar, drawer and footer;
      the app supplies the saved width and measured header and footer heights; focus kept across the desktop-to-drawer
      change.
- [x] P96-T15 (done 2026-12-17: `/expandable-rows` with ExpandableList and ClippedText, two recipes) Expandable rows and long text: a native list with a disclosure button per row and independent row actions;
      expansion offered only when text is clipped, re-measured after a language change, font load or resize.
- [x] P96-T16 (done 2026-12-17: `/inline-create`, `/tag-editor` and `/outline-editor`; Svelte InlineEditForm `closeOnSubmit` and TagInputDiv `onadd` returning false) Editing compositions: InlineEditForm as inline creation (title and focus return to the input after the full
      editor is cancelled), a controlled tag input whose draft survives a rejection, and an outline editor trial (rows
      with stable IDs, depth, allowed actions and refusal reasons; the caller accepts each request).
- [x] P96-T17 (done 2026-12-17: `/searchable-checklist` and `/people-picker` in the SvelteKit examples, recipe `recipes/check-list/searchable-checklist.html`, Playwright specs; Svelte Combobox gained `describedBy` and `invalid`) SearchableChecklist (SearchInput, CheckList, CheckboxInput: hidden choices survive a search, empty versus
      no-matches, counts for caller plurals) and a PeoplePicker example (Select for short lists, Combobox for long ones,
      two people with the same name).
- [x] P96-T18 (done 2026-12-17: `/record-comparison`, `/unsaved-changes` (a labelled region; ActionBar does not fit) and `/change-summary` in the SvelteKit examples) Review compositions: RecordComparison on Diff (two labelled values per field and a choice, stacked at narrow
      widths), an unsaved-changes footer region (test whether ActionBar's toolbar semantics fit before adding anything),
      and SummaryList with a change summary.
- [x] P96-T19 (done 2026-12-17: a recipe metadata header, checked by `bin/check-recipes` and shown on the site; six recipes carry it) Publish each example with the package versions it was built against, its public imports, its minimum theme
      groups, the expected HTML and its keyboard tests, with suggested extensions labelled apart from released props.
- [x] P96-T20 DHCW colour parity (done 2026-12-17: sourced colours stored as their source hex; the exceptional button `#f5bb6b` and the gold accent text `#231f20` corrected; the check fails on any 8-bit difference): compare each documented hex with its rendered OKLCH (the primary had been `#1a355c` for
      `#1b365d`); use the source values where parity is promised, or publish a tolerance with a conversion test.
- [x] P96-T21 (done 2026-12-17 in Svelte: two record-editor dialog examples, a parts table in spec/record-editor, `recipes/dialog/deferred-content.html`, `browser-tests/dialog-parts.browser.ts` in 74 themes) Dialog parts: one themed example with RecordEditor inside a caller-owned dialog and one with
      RecordEditorDialog; the surface, heading, scrolling body, dismiss and footer hooks shared with confirmation and
      timeout dialogs; a stacked timeout warning over an invalid, scrolled form. Plus a dialog with deferred content (Escape
      closes it while loading; Retry and Close after a failure; a late form leaves focus in a warning above it).
- [x] P96-T22 (done 2026-12-17 in Svelte: shared records in `Dialog/modal.ts`, seven tests) Out-of-order modal cleanup in the fallback without `showModal()`: open two, remove the lower first, close the
      upper; the page's original `inert` and `aria-hidden` come back only after the last closes. Tests that bite.
- [x] P96-T23 (done 2026-12-17 in Svelte: an "Actions and focus" fixture and story, `actions-and-focus.browser.ts` in three engines; DropdownMenu returns focus to its trigger on Escape in WebKit) Actions and focus example: Button, a link styled as an action and an unstyled disclosure, in compact,
      standard and icon-only sizes with leading and trailing icons; a pending action with `aria-busy`, `aria-disabled` and
      focus kept through a failed request and retry, a second activation refused.
- [x] P96-T24 (done 2026-12-17: the shared "Navigation hooks" section in 74 themes, styled from roles and states only, with the drawer edge and splitter hit area; also the tooltip width and Expander trigger defects) Navigation hooks: one set of item, group heading, separator, icon and selected-mark hooks for menus; current,
      expanded, disabled and focus states with long Welsh labels; an inverse header (staff navy `#1b365d`, public blue
      `#325083`) with visited, hover, pressed and focused links; a drawer edge against its backdrop; a Splitter with a wider
      touch target.
- [x] P96-T25 (done 2026-12-17: `/lists-and-loading` with LoadingList, RecordTable and independent actions) Lists and loading: a single-link card beside an item with independent actions, a table row and its narrow
      card, Skeleton and EmptyState with one status message for the list; reusable surface, divider and placeholder styles.
- [x] P96-T26 (done 2026-12-17: closed-height SSR and browser tests in 74 themes, TextAreaInput shrinks without field-sizing, popup placement at a viewport edge in three engines; the tooltip width defect moves to P96-T24) Collapsible with a predictable closed height (a block flex summary sized to its content, English and Welsh),
      TextAreaInput that shrinks again without CSS `field-sizing`, and menu and tooltip placement without CSS anchor
      positioning near a viewport edge, in three engines.
- [x] P96-T27 (done 2026-12-17: docs/patterns/css-layers, self-hosted-fonts and speech-separators, `recipes/screen-reader-span/speech-separators.html`, `/speech-separators` in the SvelteKit examples) Adoption docs: incremental adoption with CSS layers (where `lily-theme-default`, `lily-theme-selected` and
      `lily` sit, mapping JSON tokens to local variables), self-hosted Roboto with `font-display: swap` and no preload in
      shared components, and a speech example that keeps separators around visually hidden text.
- [x] P96-T28 (done 2026-12-17: React, Vue, Solid, Angular, Web Components, Blazor and Nunjucks props; HTML and Alpine documented; unit tests in each) Port FlexStack and Grid's `inlineStyle` (P96-T2) to React, Vue, Solid, Angular (also `data-gap`, `data-align`,
      `data-justify`), Blazor (`InlineStyle`; both write `style` today), Web Components, HTML, Nunjucks and Alpine
      (`inline-style`); then update the table in `docs/content-security-policy.md` and the Status lines in both AGENTS.md.
- [ ] P96-T29 Follow-ups to P96-T4: the NHS Wales patients and practitioners themes still cite `#F5BB66` (DHCW 1.9.0 has
      `#f5bb6b`), and many DHCW token descriptions cite old Sass key names; rewrite them from `themes/dhcw-role-mapping.tsv`.
      Progress 2026-12-18: the colour, and the five descriptions whose value is one the mapping names. Left: the longer ones, and
      three values DHCW has since changed (focus text, warning heading and warning background), which are a decision on looks.
- [x] P96-T30 (done under P96-T39; checked 2026-12-27) Port Combobox's `describedBy` and `invalid` (P96-T17) to React, Vue, Angular, Solid, Web Components,
      HTML, Nunjucks, Alpine, Blazor, Swift and Kotlin; add the two new specs to the Firefox and WebKit runs; make
      `CheckListItem`'s checkbox bindable so the searchable checklist can use it (done in Svelte and React); an HTML recipe for the
      people picker.
      Fixed 2026-12-27: in Vue, a caller's `aria-describedby`, `aria-invalid`, `aria-errormessage` and name stayed on the wrapper of eleven composite controls (Combobox, Autosuggest, Editable and eight more), as did React's Editable; they now go to the focusable control through `shared/composite-aria.ts`, as in Svelte and React. Solid followed the same day. Blazor followed (`CompositeAria.cs`). Angular followed (`aria-describedby`, `aria-invalid` and `aria-errormessage` inputs). Web Components done the same day: the host's `aria-describedby`, `aria-invalid` and `aria-errormessage` are put on the control inside the eleven composites and `lily-wheel-picker` (`describeControl` in `lib/dom-utils.ts`). Then the single controls: what a host is given after first showing is followed
      (`passThroughAttributes`), and `lily-date-field`, `lily-signature-pad` and `lily-alert-dialog` keep the host's ids beside
      their own.
- [ ] P96-T32 Follow-ups to P96-T8 and T9: framework-native `alert-dismiss` (and `alert-icon`) slots in React, Vue, Angular,
      Solid, Web Components, Blazor, Nunjucks and Alpine; a themed page and e2e test for alerts and checkbox sizes in each
      examples app; confirm `data-density="comfortable"` (40px choices), added on 2026-12-17, as a public value.
- [x] P96-T33 (done 2026-12-17: the compositions run in Chromium, Firefox and WebKit; StickyFooter scrolls a focused control clear in WebKit; AGENTS/components.md section) Follow-ups to P96-T13 and T14: run the new SvelteKit specs in Firefox and WebKit; a section in
      AGENTS/components.md for the PageHeader, StickyFooter and AppShell compositions; the same pages and tests in the other
      examples apps (React, Swift and Kotlin first).
- [x] P96-T34 (done 2026-12-17: all 74 themes, `bin/check-theme` rules 22 and 30, `density-target-size-themed.browser.ts`, `recipes/button/density-levels.html`) Density and target size (maintainer decisions 2026-12-17). `data-target-size="minimum"` (24px, WCAG 2.5.8)
      and `"enhanced"` (44px, 2.5.5) take hit-area size out of `data-density`. `data-density` takes seven values, densest
      to roomiest: `highest` (stylus or mouse; 24px, exempt from the coarse-pointer 44px floor, gives up AAA 2.5.5),
      `higher` (28px), `high` (the staff editor: 32px actions, 24px checkbox, ADR-010 type), `normal` (40px; resets a
      region), `low` (44px; the 40px form choice), `lower` (48px) and `lowest` (an accessibility level for hand
      mobility, eye and cognitive disorders: 56px targets, 1rem gaps, WCAG 1.4.12 text spacing). `touch` and `compact`
      stay as deprecated aliases until 1.0; the unreleased `comfortable` becomes `low`. Supersedes the naming question
      in P96-T32.
- [x] P96-T35 (done 2026-12-17: DropdownMenu focus return and Button `disabledFocusable` in every catalog with the code; not HTML or Alpine Button, which are markup) Port P96-T23's DropdownMenu Escape focus fix and `disabledFocusable` to React, Vue, Solid, Angular, Web
      Components, Blazor, HTML, Alpine and Nunjucks, with the matching browser tests; plus P96-T31 (modal fallback cleanup).
- [x] P96-T36 (done 2026-12-17: recipe metadata on all 41 older recipes; RecordTable renders one view) Follow-ups to P96-T18, T19 and T25: the metadata header on the 30 older recipes; the review and list
      compositions in the other examples apps; the new SvelteKit specs in Firefox and WebKit; RecordTable without CSS shows
      both views (render one); shared surface, divider and placeholder styles as a theme section.
- [x] P96-T37 (done 2026-12-17: a no-break space first inside the hidden span, in the docs, recipes and eight examples apps; `e2e/screen-reader-span-separators.spec.ts` checks the exposed text) Correct the P93-T5 ScreenReaderSpan advice: a plain space before (or inside) the hidden span is lost from the
      text Chromium exposes to Orca; only a no-break space survives (measured 2026-12-17). Update
      components/screen-reader-span/AGENTS.md, the summary-card pattern in AGENTS/components.md and the pages P93-T5
      touched, in every catalog, with a test of the exposed text, not only the accessible name; the separator example in
      the other examples apps.
- [x] P96-T38 (ports done 2026-12-17 in every catalog with the components, and Angular Button now passes `data-density`; the themed staff-density browser test for React, Swift and Kotlin is left, after P96-T34) Port InlineEditForm `closeOnSubmit` and TagInputDiv's refusing `onadd` (P96-T16) to the other catalogs; a
      staff-density themed browser test (P96-T6) for React, Swift and Kotlin first, and confirm each catalog's Button passes
      `data-density` through to the `<button>`.
      Done 2026-12-28: `react-headless/browser-tests/staff-density-themed.browser.tsx` renders React's Button in the light,
      dark and DHCW themes (Chromium, Firefox, WebKit; bite-checked). Swift and Kotlin ship no button and use no CSS
      themes, so there is nothing to test there.
- [x] P96-T39 (done 2026-12-17: Svelte CheckListItem bindable with name, value and description; `recipes/field/people-picker.html`; React layout CSP browser test; Swift and Kotlin combobox is native, covered by Field) The rest of P96-T30: Combobox `describedBy` and `invalid` in Swift and Kotlin; `CheckListItem` with a bindable
      checkbox; an HTML recipe for the people picker; browser tests under `style-src 'self'` for the non-Svelte catalogs'
      FlexStack and Grid.
- [ ] P96-T40 (themes done 2026-12-17: every theme maps the three small steps and the 0.75rem clinical floor, `bin/check-theme` rule 32; left: the steps in the picker bar defaults and the example apps, once the label packs name them) Extreme density for clinicians (maintainer decision 2026-12-17: doctors ask for text as small as 8px). The
      author never sets text below 1rem; a user may choose smaller for themselves: the text-size picker gains steps down to
      0.5rem, chosen per person, kept and never the default, with browser zoom still working (WCAG 1.4.4). Clinical values
      (`<data>`, `<time>` and the clinical view components: doses, units, dates, identifiers) never render below 0.75rem
      (12px) whatever the chosen size, because a misread dose or decimal point causes harm. Pairs with
      `data-density="highest"` (P96-T34). AGENTS/responsive.md's rule changes to match.
- [x] P96-T41 (done 2026-12-17: every catalog, the 94 identifier views, data-grid link hints, HTML and Alpine warning-text; `hidden-text-separators.browser.ts`) Component code that puts a plain space inside hidden text (found 2026-12-17 by P96-T37): the Nunjucks
      `summary-list-item` and `pagination-link` macros, and view components whose hidden label ends with a plain space
      before the visible value (`${label} `, read as "Age3 weeks"): Svelte and Solid core (AgeView, StatusTag, Kbd and
      others), Angular `KbdShortcut`, the Solid identifier views, and `france-numero-...-view` in the HTML and Alpine
      identifier packages. Use a no-break space; test the exposed text in a browser; every catalog.
- [x] P96-T42 (done 2026-12-17: all thirteen, with specs in Chromium and the nine cross-engine ones in Firefox and WebKit) Port today's SvelteKit compositions to the React examples app (catalog priority), each with its route, axe and
      responsive sweep entries and a spec: searchable checklist, people picker, page header and sticky footer, app shell,
      record comparison, unsaved changes, change summary, lists and loading, expandable rows, inline create, tag editor,
      outline editor, speech separators.
- [x] P96-T43 (CheckListItem in eight catalogs and the HTML modal stack done 2026-12-17; left: the strict `style-src` browser tests; React and Solid CheckListItem `onChange` now takes the boolean, a breaking change to confirm; no Web Components CheckListItem, which its spec §2 permanently excludes with the other interactive list items) Parity left by P96-T31, T35 and T39: CheckListItem bindable `checked`, `name`, `value` and `description` in
      React, Vue, Solid, Angular, Blazor, HTML, Nunjucks and Alpine; the strict `style-src` browser test for FlexStack and
      Grid in the catalogs with browser tests; the shared modal stack for the HTML `drawer`, `sheet` and
      `slide-out-drawer` fallbacks.
      Closed 2026-12-28: the `style-src` tests exist in both catalogs with browser tests
      (`layout-without-style.browser.*`, Svelte and React). The `onChange` change has shipped in published React releases
      (noted as breaking in their changelog), so there is nothing to hold back.
- [ ] P96-T44 Parity and follow-ups for P96-T40: the three user-chosen text-size steps (`tiny`, `tinier`, `tiniest`) and the
      never-the-default rule in Vue, Angular, Solid, HTML, Web Components, Nunjucks and Blazor; drafts of the three step
      names in the 63 other label packs (then remove them from `AWAITING_DRAFTS`); reconcile staff density's 0.875rem
      `small` text (P96-T6), set by the author, with the rule that the author never sets text below 1rem.
- [x] P96-T45 (every web catalog done 2026-12-17: SwitchButton `name`/`value`/`form`, Combobox `name`/`form`/`selected`, Web Components form-associated with ElementInternals; Nunjucks now puts `name` on a hidden input, a behaviour change; left: Swift and Kotlin) SwitchButton and Combobox send no form value, so examples add a hidden input (user report 2026-12-17). Give
      each a `name` (and `value` where it applies) so the chosen value is submitted with the form and reset by a form
      reset, Svelte first, then every catalog; remove the hidden-input workarounds from the examples.
      Closed 2026-12-28: Swift and Kotlin ship no switch or combobox (native controls first) and have no form submission.
- [x] P96-T46 (every web catalog done 2026-12-17 with `shared/field-control.ts`, HTML and Alpine through `readFieldMarkup`/`linkFieldMarkup`; Blazor's link and form reset need interactive rendering; left: Swift and Kotlin, React Field `describedBy` and `errorPrefix`) Field does not set `aria-describedby` on its input, so examples wire it by hand (user report 2026-12-17).
      Field links its description and error to the control it wraps (and `aria-invalid` with an error), keeping any
      ids the consumer already set; Svelte first, then every catalog; remove the hand wiring from the examples.
      2026-12-27: React `Field` already has `describedBy` and `errorPrefix`. Fixed in React, Vue, Solid and Blazor: a
      caller's `aria-describedby` replaced the description and error ids on a fieldset; it is now read after them, and on a
      plain field goes to the control, as in Svelte. Left: Swift and Kotlin.
      The same day, the same fault in `AlertDialog`, `Coachmark`, `PopconfirmDialog`, `DateField` and `SignaturePad` in
      those four catalogs: fixed, a test per catalog. Svelte already merged; Angular and Web Components leave the attribute on
      their host element.
      Fixed 2026-12-27: in Web Components, `lily-field` around any of the eleven composites linked nothing unless both had the same `input-id`: the generated id went to the composite's host. It goes to the composite's `input-id` now.
      Closed 2026-12-28: Swift's `Field` gives the control the label and a hint with the error and description, and Kotlin's
      gives it the description and error semantics, so both already link them; React `Field` has `describedBy` and
      `errorPrefix`.
- [x] P96-T47 (done 2026-12-17: `LilyFormControl` for 54 Angular controls, `/angular-forms` example; left: CheckboxGroup, ChatComposer, Dial, Editable, DateRange, QuantityInputDiv, RangeFieldset, the identifier inputs) An Angular form-control adapter (`ControlValueAccessor`) for Lily's form inputs, so they work with
      `formControlName` and `ngModel` (user report 2026-12-17).
- [ ] P96-T48 Follow-ups to P96-T34: themed density tests in React, Swift and Kotlin; density pages and e2e tests in the
      other examples apps, and `e2e/density.spec.ts` in Firefox and WebKit; whether `bin/generate-mobile-tokens` and the
      native catalogs need the levels; prove the "minimum never lowers the coarse floor" test bites.
      Progress 2026-12-28: React's themed test is in (P96-T38); `e2e/density.spec.ts` runs in Firefox and WebKit too
      (9 of 9 pass in the three engines); the floor test bites (moving the themes' "minimum" section after "Coarse pointer
      targets" fails it at 42px). Native: no levels recommended, since Swift and Kotlin ship no button or input of their own
      and the platforms set target sizes. Left: density pages and e2e tests in the other examples apps.
- [ ] P96-T49 National identifiers from Asia and Africa, priority 1 (research 2026-12-17, [spec/national-identifiers-research-2026-12](spec/national-identifiers-research-2026-12/index.md); the catalog is frozen
      during P94, so these start after it; each needs view and input components in every catalog, Swift and Kotlin
      `LilyIdentifiers`, a P43-T4 validator and a package in publicprojects identifiers; a native speaker checks each
      endonym slug; a check digit is only implemented where its algorithm is published):
      Philippines PhilSys Card Number (16 digits; the PSN is confidential under RA 11055); India PAN (5 letters, 4 digits,
      1 letter) and ABHA health account (14 digits); Indonesia BPJS Kesehatan participant number (13 digits); Algeria NIN
      (18 digits); Sudan National Number (11 digits); Iraq Unified National Card (12 digits); Libya National Number (12
      digits, sex, birth year, serial, check digit); Rwanda NIN (16 digits, structure only: its check digits are secret);
      Tanzania NIDA NIN (20 digits); Kenya Maisha Namba (9 digits) and KRA PIN (decide first whether one number serves
      both); Nepal NIN (10 digits); Côte d'Ivoire NNI (11 characters); Mongolia registration number (2 Cyrillic letters, 8
      digits); Georgia personal number (11 digits).
- [ ] P96-T50 National identifiers, priority 2 (same research and rules as P96-T49): Uganda NIN, Somalia NIN, Senegal
      ECOWAS card number, Jordan National Number, Kuwait Civil ID (mod 11; confirm the weights officially), Qatar QID,
      Botswana Omang, Zimbabwe national ID (mod 23 letter; the table is contested), Zambia NRC, Angola BI, Afghanistan
      e-Tazkira (high risk), Azerbaijan FİN and VÖEN, Kyrgyzstan PIN, Mozambique NUIT, Guinea NIFp. Confirm each format
      from an official source before building.
- [ ] P96-T51 National identifiers, priority 3 (same research): Bhutan, Armenia, Bahrain, Yemen, Macau, Brunei, Namibia,
      Cameroon NIU, Mozambique BI, Nigeria BVN, Ghana NHIS. Myanmar NRC needs a maintainer decision first on the
      citizenship category the number encodes. Revisit DRC, Morocco, Cambodia, Laos, Tajikistan, Turkmenistan, Lebanon,
      Maldives, Madagascar, Liberia, Sierra Leone and Malawi when their formats are published.
- [ ] P96-T52 Identifier digits beyond ASCII (fold into P43-T4): decide whether identifier inputs accept Eastern Arabic,
      Persian and Devanagari digits and store them as ASCII (a mapping, not a correction); it affects the existing Arabic
      script and Indian identifiers too. Consider an Aadhaar Virtual ID option (16 digits, Verhoeff) on `bharat-aadhaar`.
- [x] P96-T53 (done 2026-12-17: Combobox first keystroke, Dialog `open` in the same render with `returnFocus`/`initialFocus`, SearchInput Escape, Expander `trigger`/`actions`/`region`, Field render-function children and `errorPrefix`, TagInputDiv `inputAttributes`, TextAreaInput `autoResize`; the React examples drop their workarounds; ports to the other catalogs and the other React modals' late `open` are P96-T60) React headless gaps found porting the compositions (P96-T42): Combobox loses the first keystroke (the
      open-on-input render resets the controlled value); SearchInput does not clear on Escape; Field has no render-prop ids
      or `errorPrefix`; Expander has no trigger, actions or region props and does not return focus on close; Dialog's
      `open` takes effect one render late (an Escape straight after opening reaches the element behind) and has no
      `returnFocus`; TagInputDiv has no `inputAttributes`; TextAreaInput has no `autoResize`. Also
      `popups-in-a-modal` fails axe colour contrast with the modal open in the React examples app.
- [x] P96-T54 (done 2026-12-27) (Svelte done 2026-12-18: the fallback's path to `<body>` crosses shadow roots through their hosts, so the page
      around the component and its other shadow content are inert and aria-hidden; modal-focus.test.ts, bite-checked) Shadow
      DOM and the modal fallback: in `modal.ts`, a fallback modal inside a shadow root makes nothing behind it inert (found
      2026-12-17 by the coverage work). Decide and test the behaviour in every catalog's modal stack.
      2026-12-27: Vue, Solid, Angular, Web Components, HTML, Alpine.js and Blazor done; React already did it. Their seven
      hand-kept stacks are now `shared/modal-stack.ts` (taken from React's) and `shared/modal-return.ts`. The same source
      stops a nested modal that opened first being made inert, and keeps a stack per document. Tests failed 4 ways on the
      old Vue stack.
- [x] P96-T55 (done 2026-12-17: WarningText in every catalog; `/hidden-text-separators` with an exposed-text e2e in the SvelteKit, Next.js, Nuxt and Angular apps; the 82 Angular identifier views assert their hidden label; France NIR reads "Numéro d'inscription au répertoire" in HTML and Alpine; Solid waits for a solid-headless release after 0.7.0) Follow-ups to P96-T41: WarningText docs and `component-demos.ts` still show "Warning" then a plain space
      before the text (use a no-break space; the demo data is generated, so change its source); the exposed-text browser
      test for React, Vue, Solid, Angular and Web Components (each examples app's e2e with `exposed-text.ts`); assertions on
      the hidden text of the Angular views that have none; check the France NIR hidden label wording in HTML and Alpine.
- [ ] P96-T56 From the 2026-12-17 refresh of external design systems (sources in docs/migrating and spec/lessons):
      re-check the NHS themes against NHS.UK frontend v10.7.2; a "select all" checkbox recipe with `CheckboxGroup`
      (nhsuk-frontend v10.6.0; done 2026-12-18: `recipes/checkbox-group/select-all.html`, and the CheckboxGroup docs no longer claim a
      built-in "Select all", indeterminate state or binding that no catalog had); the DHCW themes' secondary navigation focus, now a yellow fill across the whole link (DHCW
      v1.9.0; checked 2026-12-18: already so in both DHCW themes, kept by `browser-tests/dhcw-header-nav-focus.browser.ts`); a recipe for DHCW's flush breadcrumb and back-link spacing (done 2026-12-18:
      `recipes/breadcrumb-nav/flush-above-the-heading.html` and `recipes/back-link/flush-above-the-heading.html`); each theme's state styles under forced colors (done 2026-12-18:
      status chips outlined and the status light's dot kept, `browser-tests/forced-colors-status-themed.browser.ts`; pressed and
      focused were already P87-T15);
      a print rule so status shown only as a background colour shows on paper (done 2026-12-18: the shared "Print status
      colours" section, `browser-tests/print-status-colours-themed.browser.ts`); a browser test that popups stay clear of
      the on-screen keyboard; a `wheel-picker` test for notched wheels and trackpads (done 2026-12-18:
      `browser-tests/wheel-picker-wheel.browser.ts`; it found Firefox's per-notch `scrollend` made the picker report every option
      it passed, fixed in `shared/wheel-picker.ts` for every catalog); compare `combobox` with Bootstrap
      6's Combobox when v6 is stable; decide on a virtualised long list or keep pointing to `data-grid`; a wizard
      composition from `step-list` and forms (done 2026-12-18: `/book-an-appointment` already was one, so the recipe
      `recipes/step-list/form-steps.html` records it; see P96-T70).
- [x] P96-T57 (done 2026-12-17: current counts read 674, or 639 for Web Components, with dated counts kept; `page-feedback` described; the compare date left as 28 October 2026, since nothing was re-read) Remaining "608 components" counts (about 13 files: why, skills, tutorials, spec topics) and the compare
      index's "Read on 28 October 2026" in all 64 languages; `components.tsv` gives `page-feedback` the description "a".
- [x] P96-T72 The wheel picker's notched-wheel browser test reported two choices once in Firefox on a heavily loaded machine. The
      picker was right: it chooses after 150 ms at rest, and the notches had arrived farther apart than that. The test now counts the
      rests the page really saw and allows one choice for each; it passes with slow notches and still fails on the P96-T56 bug (2026-12-18).
- [ ] P96-T58 Framework form contracts beyond Angular (from P96-T47): check Vue's `v-model` on every value-holding
      component; form-associated custom elements in Web Components (`ElementInternals`: `setFormValue`,
      `formDisabledCallback`, `formResetCallback`); Blazor `EditForm` with `@bind-Value` and `ValueExpression`
      (`InputBase<T>`); the Angular controls P96-T47 left out.
      Vue done 2026-12-27: `InputWithMask`, `MentionsInput` and `FloatingPanel` lacked `v-model`, and the first two
      erased typed text on a re-render; fixed. The other bindable Svelte props all have a Vue `v-model`.
      Composite text inputs done 2026-12-27: five had no `name`, so a form post left out what was typed; `name` and `form` now
      go on the inner control in all web catalogs. Web Components need no `ElementInternals` for these: their controls are in
      the light DOM. `PinInputDiv` and `Editable` followed (P103-T8).
- [ ] P96-T59 Ask the maintainer (added 2026-12-17 at their request): the eight administration compositions
      (PageHeader, StickyFooter, AppShell, SearchableChecklist, PeoplePicker, RecordComparison, UnsavedChanges, LoadingList)
      are in no npm package: they live only in the SvelteKit examples app (`src/lib/compositions/`) and the HTML recipes, so
      the Roadmaps project would have to copy them. Ask whether Roadmaps copies them, or Lily publishes them as a package
      (for example `@lilydesignsystem/svelte-compositions`), and record the decision here before any release that Roadmaps adopts.
- [x] P96-T60 (done 2026-12-27) Follow-ups to P96-T53: AlertDialog, Drawer, Sheet and the other React modals still apply a changed `open` one
      render late (only Dialog was fixed; done 2026-12-18: Drawer, Sheet, SlideOutDrawer and LightboxDialog had it, the others
      never did, `components/modal-open-timing.test.tsx`); React Field follows Svelte (done 2026-12-18, P86-T3); check Vue, Solid and
      Angular for the Combobox controlled-value race and the late Dialog `open`; port SearchInput Escape, Expander
      `trigger`/`actions`/`region` with focus return, Dialog `returnFocus`/`initialFocus`, Field ids-to-children and
      `errorPrefix`, TagInputDiv `inputAttributes` and TextAreaInput `autoResize` to the other catalogs; the SvelteKit
      `popups-in-a-modal` axe test should wait for animations as the React one now does (done 2026-12-18).
      SearchInput Escape in Vue, Solid, Angular and Web Components: done 2026-12-27 (`shared/search-escape.ts`; checked in
      a modal dialog in Playwright's three engines with the Web Components element). HTML, Nunjucks, Alpine and Blazor:
      done 2026-12-27, each with its own small script around the same module.
      The Combobox race checked 2026-12-27 by typing in three engines: Solid lost the first keystroke (P96-T77, fixed);
      Vue, Angular and Svelte did not. The late Dialog `open` in Vue, Solid and Angular,
      checked 2026-12-27 by reading their dialogs: each applies `open` in an effect of the same render, with no timer or frame.
      Solid done 2026-12-27: seven components took a changed `open`, `expanded`, `checked` or `pressed` prop never, not
      late (`components/followed-prop.test.tsx`), and `Expander` closed from outside now returns focus.
      Done 2026-12-18: thirteen more React components showed a changed value or open prop one render late (CheckboxInput, SwitchButton,
      MultiSelect, MultiSelectWithExtras, QuantityInputDiv, DateField, ShowMore, Thinking, ToolCall, ContextualHelp, DropdownMenu,
      SplitButton, ActionGroup); one hook now does it, `followed-prop.ts`, with `components/followed-prop-timing.test.tsx`.
- [x] P96-T61 (done 2026-12-17 with P96-T53, maintainer request) The React example apps no longer need their workarounds.
      When the SvelteKit compositions were ported to React (P96-T42), the React headless components lacked props or had
      bugs, so each composition patched around them with code an adopter would have had to copy. P96-T53 fixed the
      components, and the compositions now use them directly. ExpandableList wrote the Expander markup by hand and
      returned focus itself; it now uses Expander with `trigger`, `actions` and `region={false}`. InlineCreateForm moved
      focus to the field a frame after the Dialog had returned it to its opener; Dialog now takes `returnFocus`, and a
      dialog mounted open is modal at once. OutlineEditor grew each line itself; TextAreaInput now has `autoResize`. The
      fields and the people picker worked out Field's ids from its naming pattern (`{inputId}-desc`, `{inputId}-error`),
      added the error prefix themselves and pointed the label at the Combobox input after mounting; Field now hands
      `{ id, describedBy, invalid }` to a function child and takes `errorPrefix`, and Combobox takes `inputId`. PeoplePicker
      deferred the Combobox opening so the first keystroke was not lost; Combobox now opens in the same render as the new
      text. SearchableChecklist handled Escape itself because Firefox does not clear a search field; SearchInput now
      clears on Escape in every browser. TagEditor set the draft field's id, `aria-invalid` and `aria-describedby` after
      each render; TagInputDiv now takes `inputAttributes`. Why it matters: the compositions are what adopters copy (the
      Roadmaps project among them, P96-T59), so a workaround in an example becomes a workaround in every app; each fix is
      now in the library, tested in Chromium, Firefox and WebKit (`browser-tests/react-gaps.browser.tsx`). The other
      catalogs' ports are P96-T60.
- [ ] P96-T62 (scheme scoping done 2026-12-17: the "Colour scheme roles" rule also matches `:root[data-theme="{slug}"]`, `bin/check-theme` rule 31 requires it, `browser-tests/dhcw-both-schemes.browser.ts` checks 25 roles in both import orders and a rendered tag across a switch in four engines; left: the tarball size and an entries test in the HTML or React examples) Follow-ups to P96-T3: the DHCW "Colour scheme roles" rule is not scoped to `data-theme`, so with both DHCW
      token entries (or both full sheets) loaded the second one's tag, statistic and details colours apply under either
      scheme; the themes tarball grows from 2.6 MB to 5.4 MB with the entries (consider shipping only the entries, or
      dropping duplicated header comments); an entries browser test in the HTML or React examples; and, for the Roadmaps
      project to do, production builds against the entries, sign-in without the record-editor entry, the Light to Dark
      switch trial and 200% zoom checked by hand.
- [x] P96-T68 (done 2026-12-18 in `shared/label-pack.ts`, every catalog's copy) From the Roadmaps tracker's "Lily, check placeholders per plural form": a plural form may leave out `{count}` ("No matches") and keep the rest, and `labelsFor(helper, pack, { formatNumber })` lets the app write the counts after the form is chosen; identifiers and dates stay as passed. `label-pack-plurals.test.ts`, bite-checked.
- [x] P96-T69 (done 2026-12-18 in all 74 themes) From the Roadmaps DHCW tracker's compact-form items: `browser-tests/dhcw-compact-welsh-form.browser.ts` checks a Welsh record editor form in both DHCW themes at 320px and at 200% text in a 640px window (Heddiw beside a date, a long choice with its hint and error, a label beside a secondary action, the full-width submit): nothing clips, overlaps or scrolls sideways. 320px and 200% text together is beyond WCAG 1.4.10 and 1.4.4, and there "Ychwanegu sefydliadau" still runs 16px past the form body. It found the editor's `select` and `textarea` unstyled in every theme, and `.select` with no invalid or disabled look; both fixed, with `record-editor-themed.browser.ts` covering 74 themes.
- [x] P96-T73 (done 2026-12-18) Text painted with a fill colour. The site's links and headings used `--color-primary`, under 4.5:1 in 26 of the 74
      themes (reported: 3.39:1 in NHS Wales DHCW Dark); they now use `--lily-link`. The example pages' link buttons and status marks, painted with
      the secondary, success, warning and error fills, take the link colour or a status colour mixed into the text colour (a "due" mark was 1:1 in
      some dark themes). `tests/link-contrast.spec.ts` checks five pages in every theme.
- [ ] P96-T74 Ask the maintainer: the three `-for-practitioners` themes set the whole page's text to 14px (0.875rem), by design for
      dense staff tools, while AGENTS/responsive.md says no author rule puts text under 1rem (P96-T40, decided later). Either
      record them as the exception, or set them at 1rem and let staff choose `data-density="high"`.
- [x] P96-T70 (Svelte and all 74 themes done 2026-12-18) A step list's state was shown by colour alone and never said: the themes now draw a tick, an exclamation mark and a bold current step (`browser-tests/step-list-status-themed.browser.ts`), and the Svelte booking wizard puts `aria-current="step"` on the current step and "(completed)" after a finished one (`e2e/book-an-appointment.spec.ts`). The other booking pages, 2026-12-18: React, Vue, HTML, Alpine and Nunjucks now mark the current step and say "(completed)", each with the same test; Angular and Blazor already said each step's state; Solid has no booking page.
- [x] P96-T75 (done 2026-12-27) `Expander` parity (found in P96-T60): `expander-trigger` and `expander-content` in all eight
      catalogs that missed them (the HTML template also gained its button and content, which it never had; Nunjucks keeps
      `expander-button` too), and `trigger`, `actions` and `region` in Vue, Solid, Angular, Web Components and Blazor.
      HTML, Nunjucks and Alpine are markup the adopter writes.
- [ ] P96-T76 Audit the stable sub-classes of every component against rendered output, per catalog (found by P96-T75:
      `Expander` had none in six). A source scan over-reports names built at run time (`cookie-banner-${kind}`), so
      render each component and compare with the Svelte catalog's classes.
      First source scan done 2026-12-27 (45 components differed; most HTML and Alpine gaps are optional parts their snippets
      do not show). Fixed the same day: `InfoState` had no sub-classes in React and Solid; `MenuGroup` showed no heading in
      Angular and Blazor; Blazor `StatusLight` with no content was empty; `NewsletterSignup`'s email field had no name with
      `method="post"` in Vue, Solid and Web Components; `government-banner-headline`, `newsletter-signup-input`,
      `feature-photo` and Web Components `info-state` parts; Angular's patient summary `meta` and `warning`. Left:
      Web Components `byline` parts, Angular `VideoPlayer` controls and caption, Nunjucks `alert-dialog` and
      `dropdown-menu`, the HTML, Alpine and Nunjucks `field` parts, and a rendered comparison.
      Done since: `lily-byline`'s three parts, Angular `VideoPlayer` controls and caption classes, and `.alert-dialog-content`
      in Nunjucks and HTML. Nunjucks `dropdown-menu` is the popup alone, so it keeps the root class only (the headless rule).
      Form names compared too (2026-12-27): `SelectWithExtras` and `MultiSelectWithExtras` in Vue, Solid and Web
      Components put `name` and `form` on the wrapper, not the `<select>`; fixed. The Nunjucks `selectWithExtras`,
      `multiSelectWithExtras` and `dateField` had no `form`; added.
      The HTML, Alpine and Nunjucks `field` parts are optional markup the consumer writes; found 2026-12-28 that their
      wrapper never got the documented `data-invalid`, so their shared script sets it now.
      Also fixed 2026-12-28: `go-to-top` and `section-link` had no `href` default in several ports (in React, Vue and
      Solid an unfocusable `<a>`), and `section-list-item` had no `current` in React, Solid and Nunjucks.
      Svelte now renders the `description-list` label (P104-T7). `lily-file-upload` reflects `drop-zone` and clears
      `data-drag-over` when disabled. Its 12 tests and four Storybook stories passed.
- [x] P96-T77 (done 2026-12-27) Keystrokes lost when a framework drew between a component's own `input` listener and its
      handler: Solid `Combobox` (first character) and Solid and React `MentionsInput` (`@ad` became `d`), in Chromium and
      WebKit. Typed in real browsers: Svelte, Vue and Angular were right in both components, React in `Combobox`. jsdom
      cannot show it, so each new test flushes from a listener on the wrapper, which is the draw a real key press allows.
- [ ] P96-T63 Follow-ups to P96-T55 and T57: the Solid `/hidden-text-separators` e2e once a solid-headless release after
      0.7.0 is published; `bin/generate-examples` stops on "blazor check-list-item: `<Description>`"; the Alpine status
      lines still say "583 of 608"; the France component's slug and description say "identification" where INSEE says
      "inscription"; identifier labels in a local language (the NIR one) carry no `lang`.
      2026-12-28: `bin/generate-examples` runs through; the Alpine status lines, and the identifier packages' "478 other
      components", are corrected. Left: the Solid e2e, the France slug (a rename, so P87-T5) and the `lang` on labels.
- [x] P96-T64 (Svelte done 2026-12-17: Enter and a paste keep only the rejected tags, each with the separator that followed
      it, a paste's at the caret; unit tests) Refused tags on paste (Roadmaps component tracker, 2026-12-17, against
      0.22.0): with `parse`, a paste split into several tags ignored `onadd` returning `false`, so a rejected tag was lost,
      and Enter kept the whole text, so a retry added the accepted tags twice. Left: only Svelte has `parse` and the
      paste handling, so the other catalogs take this behaviour when P85-T9 ports `parse` to them.
- [x] P96-T65 (done 2026-12-17: `lily-design-system-themes/combined-sizes.tsv` and its table in the package index, from `combinedRows` in `entries.js`, checked by `bin/check-theme-entries`; the bundle of both DHCW tokens, controls, forms and record-editor is 16,713 gzip bytes, against 24,202 as separate files) Combined theme bundle sizes (DHCW tracker, "Cost of adopting theme styles", 2026-12-17): an example that
      bundles both DHCW `tokens` entries together, then one copy of `controls`, `forms` and `record-editor`, and
      publishes the extra gzip bytes at each step; `entry-sizes.tsv` measures each file alone, and a combined build
      merges and compresses shared rules together. Roadmaps' target: its workspace CSS 1,863 bytes smaller.
- [x] P96-T66 (done 2026-12-17: a shared "Joined buttons" section in 74 themes, keyed on `.button-group:has(> [aria-pressed])`, no new attribute; the caller need not report wrapping, since the joins hold when labels and rows wrap; `browser-tests/button-group-joined-themed.browser.ts` in four engines; recipe `recipes/button-group/joined-pressed-buttons.html`) Joined choices with pressed buttons (Roadmaps component tracker, P1 "Joined choices", 2026-12-17): a
      ButtonGroup of `aria-pressed` buttons beside the SegmentGroup radio, with the caller reporting wrapping; the
      themes join the edges and keep selection and focus visible when labels stack; the two keyboard models (Tab
      between toggle buttons, arrows within the radio group) stay distinct.
- [x] P96-T67 (done 2026-12-18: `bin/generate-import-sizes`, `lily-design-system-svelte-headless/import-sizes.tsv` in the
      package, `--check` in `bin/ci`'s headless job; Button 604 gzip bytes, Dialog 2,581, Combobox 2,668) Import sizes for
      Svelte (Roadmaps component tracker, "Lily maintainers — Check an upgrade against a fresh editor build": the editor
      has 1,961 of 215,000 gzip bytes left): each component's cost to an application on its own, so a release says what an
      upgrade adds. One build per component: a multi-entry build's shared chunks overstated MentionsInput threefold.
- [x] P96-T71 (done 2026-12-18, all 74 themes) Ranked buttons and success text, from the review of the DHCW theme work: `data-variant="secondary"`
      and `"warning"` were styled only by the four NHS Wales themes, so in the other 70 a Back or a Delete looked the same as
      the primary button; `--lily-success-text` replaces the success fill used as text (1.96:1 in `light`) and joins the
      contrast check; a pressed secondary button in the NHS Wales themes looks pressed.

## Phase 97 — Lessons from Cally (2026-12-18)

From [spec/lessons/wickynilliams/cally](spec/lessons/wickynilliams/cally/index.md), in priority order. Svelte first, then the
other date-time-picker and calendar catalogs.

- [x] (done in all nine catalogs, which all had the defect, and the 74 themes, 2026-12-18) **P97-T1 `date-time-picker`: paging past `min` or `max` strands the keyboard.** A defect: Page Down or the Next month
      button leaves the limits, then every arrow key is refused. Clamp the month and year steps to the nearest allowed date, mark each
      header button `aria-disabled` (not `disabled`) when it cannot move, and announce the limit through an optional message.
      Check whether each other catalog has it before fixing it there. Verify: with `max` 25 March, Page Down on 18 March lands
      on 25 March and Arrow Left then moves to 24 March; the same at `min`, for a year step, and with `calendar="persian"`.
- [x] (done in all nine catalogs, 2026-12-18) **P97-T2 `date-time-picker`: a `today` prop** (ISO), used for the marked day, the opening month and the shortcuts; the
      device's date when absent. Verify: with the device on 18 March and `today="2026-03-19"`, the 19th has
      `aria-current="date"` and the "today" shortcut picks it.
- [x] (done in all nine catalogs, 2026-12-18; checked in Chromium, Firefox and WebKit by mouse and keyboard, and in Chromium and WebKit by
      touch, in Svelte, HTML, Web Components and Blazor; Nunjucks by mouse and keyboard; React, Vue, Solid and Angular in jsdom; the
      example is in each calendar's `index.md`) **P97-T3 `calendar`: a range without Shift.** An opt-in mode where the first press sets one end and the second the other,
      in either order, with the range previewed between; the consumer's words say the first day is chosen; Escape drops it; a
      predicate can refuse a range that crosses an unavailable day. Then a `calendar-range-picker` example built on it. Verify: a
      browser test by touch, by keyboard and by mouse.
- [x] (the pickers and calendars in all nine catalogs, and the shared Gantt chart module in its eight, 2026-12-18) **P97-T4 Weekday numbers before 1.0.** Accept 7 as Sunday beside 0 in `firstDayOfWeek`, in every catalog; decided
      2026-12-18: 0 and 7 are both Sunday, and neither is deprecated. Verify: 0 and 7 draw the same grid.
- [x] (the pickers and calendars in all nine catalogs, 2026-12-18) **P97-T5 Week numbers that say "week".** The picker takes
      `messages.weekNumber(week)`, as `calendar` does. Also fixed: the row's Thursday decides the number, so a week that starts on
      Sunday no longer shows the week before's. Check both in each catalog. Verify: the row header's accessible name is the consumer's text.
- [x] (done in all nine catalogs and the 74 themes, 2026-12-18; tested in a browser in Svelte and Blazor, in jsdom elsewhere) **P97-T6 Month and year selects** in the picker's header, opt-in through their labels and limited by `min` and `max`. After T1.
- [x] **P97-T9 `date-time-picker` in view on a phone.** Found in P97-T6: a field near the far side of a phone put its dialog off the
      screen, and at 320px with 44px targets it always was. Below 40rem the themes now centre the dialog on the page, just under its
      field. Tested at 320px, and at 390px with the field at the far side, left-to-right and right-to-left, in Chromium, Firefox and
      WebKit (2026-12-18).
- [x] **P97-T10 Blazor `date-time-picker`: the dialog closed on Tab.** Found while porting P97-T6: it closed on every `focusout` it had
      not caused itself, so in Chromium and Firefox Tab from a day, or a press on the hour select, shut it, and nobody could choose a
      time. It now asks the browser whether focus has left the picker. Tested in Chromium, Firefox and WebKit (2026-12-18). The other
      Blazor popups close on Tab on purpose: theirs are lists, with one stop.
- [x] **P97-T11 HTML and Web Components `date-time-picker`: a press on the icon did not open the dialog.** Opening redraws the icon, so
      the pressed one was no longer inside the button when the click reached the document, and it was taken for a press outside. Found
      in a browser: the tests pressed the button, not the icon in it. The other 20 HTML and Web Components pickers with a button open
      in Chromium, Firefox and WebKit (2026-12-18).
- [x] **P97-T12 `date-time-picker`: Tab left the dialog in Safari.** Safari's Tab skips buttons unless the person turns that on, so it
      went from the minute select straight past the last button the focus trap watched, and out to the page, while the dialog says
      `aria-modal`. All nine catalogs now move every Tab themselves, in order, passing a control that cannot take focus. Twenty Tabs
      and twenty Shift+Tabs stay inside and reach every control in Chromium, Firefox and WebKit, checked in Svelte, HTML, Web
      Components and Blazor; the other five by tests (2026-12-18).
- [x] **P97-T13 Solid `calendar`: five change callbacks were never called.** `onViewChange`, `onAnchorDateChange`,
      `onSelectedDateChange`, `onSelectedDatesChange` and `onSelectedRangeChange` were declared and unused, so a controlled calendar
      was frozen. Found while porting P97-T3; a search of every Solid package found no other callback that is never called (2026-12-18).
- [x] **P97-T14 HTML, Web Components and Nunjucks `calendar`: a redraw lost focus.** These three replace the grid to redraw it, so a
      mouse press, or new events arriving while someone used the arrow keys, sent focus from the day to the page. The day now keeps
      it. Found in a browser while checking P97-T3 (2026-12-18).
- [x] **P97-T15 HTML and Web Components `gantt-chart` and `kanban-board`: a redraw lost focus.** The same fault as P97-T14: a mouse
      press on a Gantt cell, or new tasks or cards arriving while someone used the arrow keys, sent focus to the page. Every redraw
      now gives it back. Nunjucks updates its cells in place and `data-grid` already kept focus (2026-12-18).
- [ ] (the questions are in the script as rows 38 and 39, 2026-12-18; the sessions need a person) **P97-T7 Screen-reader sessions:** add two questions to `docs/screen-reader-session.md`: the day grid against a plain
      table of buttons, and how a date range's dash is read.
- [x] (done in all nine catalogs, 2026-12-18; Alpine's snippet was right already) **P97-T8 `calendar`: `aria-selected` follows the cursor, not the choice.** Outside `selectionMode="range"` (fixed in P97-T3),
      a day cell is `aria-selected="true"` when the cursor is on it, and a picked day has only `data-selected`, so a screen reader is
      told the wrong day is chosen, or in `"multiple"` mode none of the chosen ones. The themes' selected look follows
      `aria-selected`, so change both together, with a test per mode.

Declined, with the reason in the lessons page: Cally as a dependency, English fallback words, a Monday default, `Date` objects
in events.

## Phase 98 — Codex code audit of 14 December 2026 (2026-12-20)

From `docs/audits/codex/index.md` (audited at `2ec7b79907`, Node 26.15.0 on macOS; deleted from the tree after
triaging here, kept in history as `git show 91880e7f9f:docs/audits/codex/index.md`). Priorities are ordered by
impact on release integrity, form data safety, data correctness, keyboard access/i18n, and performance.

- [x] **P98-T1 (P0) Harden `bin/ci` receipt generation and verification beyond empty-`steps` checks.**
      Advice: `check_receipt` now rejects empty `steps: []`, but `--full` should also invalidate any prior
      `.ci/receipt.json` at startup, record both initial install results and overall exit status, compare
      completed units against the expected unit set for that run, require matching clean `HEAD` at start and
      finish, and replace the receipt atomically (`tmp` + `mv`). Verify: `bin/ci.test` covers failed install,
      missing worker result, missing `consumer-smoke` result, failed step, and complete cached/uncached runs.
      Done 2026-12-24: the receipt lists every job the run was meant to finish with its exit status, the two installs and the run's
      own exit status; it is deleted when a run starts and appears whole or not at all. Found on the way: a receipt cut short
      passed the gate, because the check that could not read it printed no problem. It is refused now, as is one in the old format.
- [x] **P98-T2 (P0) Align `date-time-picker` form submission validity across Svelte and all eight ports.**
      Advice: excluded/disabled, rejected, and unresolved drafts must never submit a stale committed value in
      hidden form inputs (`new FormData(form)` or submit event). Wire native custom validity with the
      consumer's error message, document blocking behavior when no message is supplied, and clear errors on
      correction, Escape, reset, and dialog commit. Verify: real form tests cover `required`, invalid typed
      dates (e.g. `2026-02-31`), `disabled` with zone enabled, optional fields, and submit while focused.
      Rechecked 2026-12-22: Svelte sets native validity and disables its hidden inputs. Left: confirm the ports.
      Done 2026-12-24 in all nine: the hidden inputs hold what the field says, a date as it is typed, and are disabled while
      its text is refused, so `novalidate` and a scripted `FormData` no longer send the last committed date. Spec §7.110.
- [x] **P98-T3 (P0) Keep `date-time-picker` keyboard cursor separate from valid selection when all days are blocked.**
      Advice: `nearestSelectable` returns its input after searching 366 days, letting `commit()` emit a vetoed
      day. Clamp initial cursor to distant `min`/`max` boundaries and re-verify `!dayDisabled(pendingDate)` at
      commit time (including after prop changes). Port to all nine catalogs. Verify: tests cover all days
      disabled, `min` more than a year ahead, newly blocked selection, and time-only mode.
      Done 2026-12-24 in all nine: Confirm is `aria-disabled` and commits nothing for a day the calendar refuses now; with no
      selectable day none is pending, and a limit more than a year away is the day offered. Spec §7.111.
- [x] **P98-T4 (P1) Anchor `data-grid` Shift-selection by stable row ID instead of numeric index.**
      Advice: sorting, filtering, or paging between clicks shifts numeric indices and exports the wrong
      contiguous range. Store the anchor row ID, resolve its position in the current filtered order, and reset
      when the anchor row disappears. Port across Svelte, React, and sibling catalogs. Verify: reversing sort
      between click A and Shift-click C selects `C, B, A` (not `A, D, C`) and matches exported IDs.
      Done 2026-12-24 in the nine grids with row selection by Shift (Alpine has no Shift range): `nextSelection` takes
      `anchorId`. An anchor a filter has taken away is no anchor. Spec §8.158; the tests fail on the old code in every port.
- [x] **P98-T5 (P1) Guard `data-grid` undo/redo against read-only columns, replaced records, and concurrent edits.**
      Advice: before emitting an undo/redo edit, verify the column is still editable, the record identity still
      exists, and the current value matches the expected side of the history entry; provide an invalidation hook
      for dataset replacement. Port across Svelte, React, and sibling catalogs. Verify: regression tests cover
      removed rows, changed permissions, rejected edits, concurrent updates, and normal controlled updates.
      Rechecked 2026-12-22: the current-value check is done. Left: skip a step whose column is now read-only.
      Done 2026-12-24: a step whose column is now read-only is dropped (§8.159), in all nine. Blazor had undo after all,
      with no later-change check, so it overwrote other people's edits; it now has the check and `Labels.UndoSkipped`. No
      separate hook for a replaced dataset: a step whose cell does not hold the value it left is dropped already.
      The kanban board, calendar and Gantt chart had the same fault for their typed fields in every catalog (the check of
      P80-T2 was only ever wired in the grids), so undo overwrote later changes there too, and reported edits for records that
      were gone. Fixed the same day in all nine; Nunjucks's Gantt chart owns its data, so nothing can change under it.
- [x] **P98-T6 (P1) Validate bare time-zone offsets and format DST `zoneLabel` at the resolved wall-time instant.**
      (done 2026-12-20 in `shared/cell-types.ts` and synced via `bin/sync-shared-modules`: rejected bare offsets
      with hours `> 23` or minutes `> 59`, and passed `v.time` to `zoneLabel` so `00:30` `Europe/London` on
      `2026-03-29` formats as `00:30 GMT`, agreeing with `zonedUtcTime`.) Verify: `cd shared && pnpm exec vitest run cell-types.test.ts`.
- [x] **P98-T7 (P1) Avoid injecting `dateStyle`/`timeStyle` alongside explicit `Intl.DateTimeFormat` fields.**
      (done 2026-12-20 in `shared/cell-types.ts` and synced: added `hasStyleOrFields` shared across
      `partialDateFormatter`, `resultFormatter`, and `typeDefaults` for `date`, `time`, and `time-zone`.)
      Verify: `cd shared && pnpm exec vitest run cell-types.test.ts`.
- [x] **P98-T8 (P1) Fix `shared/critical-path.ts` backward-pass upper bound across long closures and validate lags.**
      Advice: bound the search by the project's latest feasible finish rather than lag plus a fixed margin,
      solve the monotone constraint over the actual calendar, validate `lag` as a finite integer before the
      working-day loop, and compare against exhaustive search on small generated calendars (including negative
      lags, long closures, and sparse working weeks). Verify: the 2026-01-05..2026-02-05 closure repro marks
      task A movable (positive slack, non-critical).
      Rechecked 2026-12-22: the closure repro now gives task A 21 days of slack. Done 2026-12-24 with the `lag` check (P99-T10).
- [x] **P98-T9 (P1) Preserve keyboard focus in `shared/overflow-navigation.ts` in both resize directions.**
      Advice: when shrinking hides a focused link inside the closed `More` disclosure, move focus to `More` (or
      open the disclosure and retain focus); when widening hides a focused `More`, focus the first restored
      link. Leave focus outside the nav alone. Verify: Chromium, Firefox, and WebKit Playwright tests cover
      both directions alongside the existing open-list test.
      Rechecked 2026-12-22: narrowing is done. Left: widening, which drops focus to `<body>` in Chromium, Firefox and WebKit.
      Done 2026-12-24: the first link that More held takes focus. Tested in the three browsers in the SvelteKit app; the same test is
      in the Blazor app's spec.
- [x] **P98-T10 (P1) Skip disabled, hidden, and inert controls in `shared/data-grid-cells.ts` `enterCell`.**
      Advice: query only focusable enabled/visible/non-inert controls and verify `document.activeElement` moved
      before returning `true` and marking the cell entered. Verify: cross-browser tests cover first control
      disabled, all controls unavailable, hidden inputs, and Escape after entry.
      Done 2026-12-24: the grid tries each control and asks the browser which one took focus, so it needs no list of reasons. Tested
      in the three browsers with `hidden`, `inert`, `display: none` and `visibility: hidden`. Blazor's grid has no such controls.
- [x] **P98-T11 (P1) Normalize stale `activeIndex` in `shared/listbox-machine.ts` when options shrink.**
      (done 2026-12-20 in `shared/listbox-machine.ts` and synced to all six adapter libraries: normalized
      `activeIndex` against `labels.length` so `Enter`/`Space` cannot activate a missing option, stale cursors
      clear to `-1`, and typeahead never throws `findTypeaheadMatch` out of bounds.) Verify:
      `cd shared && pnpm exec vitest run listbox-machine.test.ts`.
- [x] **P98-T12 (P1) Parse localized 12-hour `datetime` suffixes and guard IME composition in `date-time-picker`.**
      Advice: splitting on only the final token drops `01:30` from `Mar 15, 2026 01:30 PM`, leaving `PM`. Parse
      a complete date prefix and time suffix preserving spaces and localized day-period words; guard Enter with
      `event.isComposing || event.keyCode === 229` across Svelte, React, Solid, Vue, Angular, HTML, and Web
      Components. Verify: round-trip tests cover midnight, noon, non-Latin digits, ISO input, single edited
      minute, and IME composition.
      Rechecked 2026-12-22: the time split is done. Left: the composition guard, which no catalog has.
      Done 2026-12-24 in all nine: composing keys are left to the input method. Spec §7.112. Not tried with a real one.
- [x] **P98-T13 (P2) Prevent `aggregateValues("range")` call-stack overflow and reuse `Intl.Collator` per column.**
      (done 2026-12-20 in `shared/cell-types.ts` and synced: replaced `Math.max(...numbers) - Math.min(...numbers)`
      with a single-pass loop and hoisted `Intl.Collator` creation outside `compare` for `text`, `link`, and
      `select` columns; also computed `rowText(i)` once per row in `shared/data-grid-pipeline.ts`
      `filterEntries`.) Verify: `cd shared && pnpm exec vitest run cell-types.test.ts data-grid-pipeline.test.ts`.
- [x] **P98-T14 (P2) Secondary sort ties on two missing values (`null` and `undefined`) fall through to next key.**
      (already fixed in `shared/data-grid-pipeline.ts`; regression test added 2026-12-20 for ascending/descending
      and `nulls: "first" | "last"`.) Verify: `cd shared && pnpm exec vitest run data-grid-pipeline.test.ts`.
- [x] **P98-T15 (P2) Reject numeric overflow (`Infinity`) in `shared/amount-text.ts`.**
      (done 2026-12-20 in `shared/amount-text.ts` and synced: checked `Number.isFinite` in `readAmount` and
      no-locale `readCurrencyText`. Cross-language `quantityProblem` + `shared/vectors/form-parts.json` overflow
      vectors are covered in P98-T16.) Verify: `cd shared && pnpm exec vitest run amount-text.test.ts`.
- [x] **P98-T16 (P2) Remaining P2 reliability, UX, and cross-language items from the Codex audit.**
      Advice: (a) `CurrencyInput`: reformat committed values when `locale` or `currencyCode` changes while
      preserving unfinished drafts in their original parsing context; (b) `shared/form-parts.ts` +
      `shared/vectors/form-parts.json`: reject positive/negative overflow and verify Swift, Kotlin, and .NET
      MAUI runners; (c) `DataGrid`: track view-persistence restore state per storage key and validate saved
      fields; (d) `DateTimePicker`: document (or stage with the date) time-zone changes on Cancel/Escape and
      update the stale `Dialog` `showModal()` rationale comment; (e) `shared/critical-path.ts`: replace queue
      shifting and linear search with a queue cursor and indegree counts; (f) add collator-reuse sorting
      benchmarks to `shared/benchmarks.bench.ts`. Verify: targeted regression tests plus benchmark output.
      (a) Done 2026-12-26. React, Solid, Vue, Angular, Web Components, Svelte and Blazor recheck typed digits when
      the currency changes. An unreadable draft keeps its original separators for parsing and range checks. For example,
      French `1,234` entered in EUR still means 1.234 after selecting English and KWD. Alpine fixes its options at startup.
      (b), (d), (e) and (f) done 2026-12-24. (b) A magnitude too large to hold is `not-a-number`, unless a limit already refuses it. (d) A
      time zone applies at once and Cancel does not undo it: now written in the spec and each `index.md`. (e) `criticalPath` walks its own
      order as the queue. (f) `bin/benchmark` times three sorts of 10,000 rows.
      (c) done 2026-12-24: a new `storageKey` loads the view saved under it, in every port that saves one (React and Solid already did;
      Alpine saves none). Its saved fields were already checked one by one (P80-T5).
- [x] **P98-T17 (hygiene) Exclude generated `coverage/` directories from Git, `bin/check-worldwide`, and `bin/check-crypto-inventory`.**
      (done 2026-12-20: added `coverage/` and `**/coverage/` to `.gitignore`, `"coverage"` to `SKIP_DIRS` in
      `bin/check-worldwide`, and `:!coverage` / `:!**/coverage` to `NOT_SCANNED` in `bin/check-crypto-inventory`;
      `bin/generate-bootstrap-migration --check` and `AGENTS/examples.md` 674 count are already current.)
      Verify: `bin/test --smoke` and `bin/check-crypto-inventory`.
- [x] **P98-T18 (deps) Review and land the open Dependabot PRs.** (done 2026-12-24, 30 PRs, #572 to #627)
      All landed as one update of the 213 lockfiles, and Eleventy straight after, as 3.2.0 (P74-T2). What changed and what to know
      next time: [spec/dependabot](spec/dependabot/index.md). Original:
      Advice: as of 2026-12-20 there are 0 open Dependabot security alerts, 9 green grouped PRs (#575, #576,
      #579, #583, #587, #590, #591, #592, #593 — 9 total), and 13 PRs with a failing check (notably `@playwright/test`
      1.66.0 triggering `bin/test` drift checks on #572/#580 and `alpine-headless` on #588; major bumps include
      `@sveltejs/adapter-auto` 10 and `@sveltejs/package` 3). Apply in one coordinated batch with
      `bin/generate-browser-support`, regenerate lockfiles, pass CI, then close superseded PRs. (Note:
      `shared/label-packs/vi-001.json` was updated on 2026-12-20 via `bin/check-label-packs --write-plurals` for CLDR 49.0.)
      Verify: `gh pr list -R LilyDesignSystem/lily-design-system --author app/dependabot --state open` is empty.

## Phase 99 — Audit of 22 December 2026 (2026-12-22)

From `git show 936f449115:docs/audits/2026-12-22.md`, audited at `7d0437b440`. Do P99-T1 and P99-T2 first, then finish the open
P0 and P1 items of Phase 98, whose state was rechecked the same day.

- [x] **P99-T1 (P0) Publish the rest of release 0.9.1 to npm.** Done 2026-12-23: the maintainer added the trusted publishers and
      made the 11 first publishes, then approved publish run 51431604739 (from `15ded43f1a`), which published the other 152 with
      provenance. All 202 packages are at the repository's version on npm `latest`, and `bin/verify-published` passes. Original:
      163 of 202 packages are behind the repository (152) or have never been published (11), because npm refuses the workflow
      without a trusted publisher. Advice: add the publishers, make the 11 first publishes, then run `publish.yml` again. Verify:
      `bin/verify-published` finds every package at its current version.
- [x] **P99-T2 (P1) `copyToClipboard` must not report a copy it did not make.** (done 2026-12-23)
      Without `navigator.clipboard`, a copy inside a modal returned `true` and left the old text on the clipboard, and a copy on
      the page dropped focus to `<body>`. Fixed in `shared/export-data.ts`, synced to the 33 packages that carry it: in place of the
      hidden text area, the text now goes on the browser's own `copy` event, which works behind a modal and moves no focus. The
      listener says whether it worked, because WebKit's `execCommand` returns `false` for a copy it made. Verify:
      `browser-tests/copy-without-clipboard-api.browser.ts` in Svelte headless pastes the text back in Chromium, Firefox and WebKit.
- [x] **P99-T3 (P1) Fix the stale weekly browser tests.** (done 2026-12-23)
      Angular and Blazor `composed-inputs.spec.ts` now expect Field's error to describe its control, after the hint, and to be no
      alert (P86-T3); Blazor `menu-popover.spec.ts` expects a click to focus the menu and a key to focus an item (P85-T8); SvelteKit
      `search-clear.spec.ts` takes its pictures with transitions finished, which showed that WebKit on Linux kept its own clear
      icon beside ours: the themes hide it with `display: none` now, not `appearance`. The Blazor spec also failed about once in 30 in
      WebKit, a real fault: a popup opened while its script was attaching said it was open and showed nothing. Fixed in the
      eight Blazor components that attach `Popover.razor.js` (`PopoverAttachRaceTests`, bite-checked). Verify: the four specs
      pass in `example-browser-suites.yml`.
- [x] **P99-T4 (P1) Tutorials: `pnpm exec vitest run` in place of `npx vitest run`.** (done 2026-12-23)
      A new SvelteKit app requires pnpm, so `npx` stopped with `EBADDEVENGINES`. Changed in `bin/check-tutorials` and the four
      project tutorial pages; `--syntax`, in `bin/test`, now fails a page that uses `npx` for anything but `sv`. Verify:
      `bin/ci --job tutorials` (all five pass, 2026-12-23).
- [x] **P99-T5 (P1) Find the cause of the other weekly failures.**
      Blazor `popups-in-a-modal.spec.ts:124` (contrast, first) and `timeout-dialog.spec.ts:91`; SvelteKit `task-board-drag.spec.ts:10` and
      `overlay-focus.spec.ts` in WebKit; Angular `focus-obscured.spec.ts` in Firefox and `angular-forms.spec.ts:24`. Verify: each has a
      fix, or a written cause, and two weekly runs in a row are green.
      `popups-in-a-modal` found (2026-12-24): axe measured the modal while it faded in; all eight copies now wait for its animations, as two already did.
      So do `funding` and `immunization-coverage`, whose button fades from disabled to enabled. About two thirds of the axe specs in the
      example apps have no such wait; add it to one that fails for contrast only sometimes.
      Run of 2026-12-23 (`57bbf8ff33`): all of Blazor passed. Still failing: SvelteKit `task-board-drag` and `overlay-focus` (WebKit),
      Angular `focus-obscured` (Firefox) and `angular-forms`. Passed on a retry: SvelteKit `axe-catalog` on `file-dialog` (WebKit) and
      Angular `sortable-priorities` (Chromium and WebKit).
      Investigated [run 51306043963](https://github.com/LilyDesignSystem/lily-design-system/actions/runs/51306043963) on 2026-12-26.
      The Blazor test advanced the SignalR clock past its 30-second server timeout. Only the session module now uses virtual time.
      Chromium selected text when the drag began between lines of a wrapped title. The test starts on the first line and checks the drop target.
      WebKit focuses a pressed button on Linux and leaves focus on the body on macOS. The overlay tests compare with a native press.
      In Firefox the last Angular link was 130px tall, partly visible above a 64px bar. Both fixtures now check the whole target is covered before Tab.
      Rapid Angular list moves could announce position 6 of 5. The page now checks bounds and renders before focus returns.
      The Angular checkbox failure did not recur locally. Check the switch update before the checkbox and verify consent across all three engines.
      Keep this open for two green weekly runs.
      Closed 2026-12-28: the weekly suite passed on 2026-12-27 and 2026-12-28. The second run had two tests that passed
      only on retry. Blazor `nest-nav` was a real bug: a bound `Path` was echoed back late and closed the level opened by
      the next press (fixed; reproduced first by delaying the server's messages). The HTML examples' WebKit `dialog`
      contrast failure has no known cause yet; its axe spec now names the failing element.
- [x] **P99-T6 (P1) Open an issue when a scheduled workflow fails.** (built 2026-12-24; watch the first real one)
      The weekly suites were red for four weeks. Advice: one open issue per workflow, updated by later failures and closed by a
      green run. Add a daily check of the repository's versions against npm and NuGet. Verify: a forced failure opens one issue.
      Done: `scheduled-results.yml` runs `bin/report-scheduled-run` after the browser suites, the security audit and the new daily
      `registry-versions.yml` (`bin/check-registry-versions`: a version still missing two days after its commit). A test with a
      stand-in `gh` forces each case; the first real failure on `main` is still to be seen. A new scheduled workflow must be added to
      the list in `scheduled-results.yml`; `bin/report-scheduled-run.test` fails when one is missing.
- [x] **P99-T7 (P1) Make `/components/` on the docs site faster.**
      Lighthouse performance is 63 against a floor of 73. Advice: measure first; the page lists all 674 components. Verify:
      `bin/check-lighthouse` passes without lowering the floor.
      Done 2026-12-27: `b9faacd629` shrank the download, and measuring showed the rest was the check itself: its server
      sent files uncompressed, where GitHub Pages sends gzip (36 KB for this page's 388 KB of HTML). Served as Pages does,
      the page scores 96 to 99 (LCP 1.9 s, not 7.9 s), and all five pages pass. The floors are unchanged.
- [ ] (needs a clinical safety decision) **P99-T8 (P1) Settle how `ageParts` counts from the end of a month.**
      Born 31 January 2025, on 28 February 2026 the result is 12 months and 28 days, but the function's comment says 13 months.
      Born 29 February 2008, on 28 February 2026 it is 17 years. Advice: choose the rule, write it in
      [spec/healthcare-ui](spec/healthcare-ui/index.md), then make the code, the comment and every port agree. Verify: shared vectors
      for 29, 30 and 31 of a month, run in every language.
- [x] **P99-T9 (P1) Measure coverage in every headless catalog and helper package.** (done 2026-12-29)
      On 2026-12-29 `bin/coverage-report` measured all 221 packages: `shared/`, all 18 Vitest/Blazor headless and
      identifier catalogs (Svelte, React, Vue, Solid, Angular, Web Components, Nunjucks, Alpine and Blazor), and all
      202 helper packages across every framework (96.0% overall line coverage; `html-headless` and
      `html-headless-identifiers` are static HTML snippets verified by WebdriverIO). Each Blazor report covers one assembly. Tests for DataGrid and DateTimePicker exposed exceptions on malformed
      stored dates and times. The fixes preserve native digits in typed input. The suites also cover text roll-ups and
      switching between noon and midnight. `docs/coverage.md` lists all 221 packages and `coverage-floor.tsv` has a row
      for each, verified against `.github/workflows/ci.yml` by `bin/coverage-report.test.mjs`.
- [x] **P99-T10 (P2) `criticalPath`: refuse a `lag` that is not a whole number.** (done 2026-12-24)
      `"2"` gives a finish in the year 7571, `NaN` is ignored, and 1.5 differs between calendar and working days. Raise a
      `RangeError`; no fallback. Verify: tests for a string, `NaN`, `Infinity` and a fraction, in both lag units.
      The error names both tasks. Blazor's `Lag` is an `int`, so it has no such value to refuse.
- [x] **P99-T11 (P2) Excel and CSV export: the edge cases of the formats.** (done 2026-12-24; not yet opened in Excel)
      In `toXlsx`, escape text that looks like `_x0041_` and a carriage return, refuse or report a cell over 32,767 characters, and
      replace an apostrophe at either end of a sheet name. In `cellText`, defuse text that starts with a line feed or a full-width `＝`.
      Verify: unit tests, and one file opened in Excel and LibreOffice.
      Too long a text throws, naming the cell; it is never cut. LibreOffice read a file with all of these back as they were.
- [x] **P99-T12 (P2) Clear the Blazor build warnings.** (done 2026-12-24)
      Malformed XML comments in the `*RecordListItem.razor` files (CS1570) and unguarded JavaScript calls (BL0016). Verify: a
      build with neither warning, then make both errors.
      The five comments are fixed. Every script call in Blazor headless that was unguarded goes through `ScriptCalls`, which ignores
      only `JSDisconnectedException`; the two editors guard theirs. Both codes are errors in all the Blazor packages, and the
      other warnings of the helpers (CS0108, BL0012) are gone.
- [x] **P99-T13 (P2) Update `http-proxy-middleware` to 4.2.2 or later and `semver` to 7.8.6 or later.** (done 2026-12-24)
      Development tools only. Do it with P98-T18. Verify: `bin/security-audit` reports neither.
- [ ] **P99-T14 (P2) Svelte: move from `use:` to `{@attach}` and from `{@const}` to declaration tags.**
      Svelte 5.62 deprecates both. `use:` is in 34 Svelte headless components, `data-grid` and `record-editor`; `{@const}` is in
      `PinInputDiv`, eight helpers, the example app and the docs site. `check` in Svelte headless ignores the two codes until then.
      Advice: `npx sv migrate const` for the second, but declaration tags need a newer Svelte than the `^5.29.0` the packages
      promise, so settle that range first. `{@attach}` works from 5.29; `fromAction` needs 5.32. An attachment reruns when what it
      reads changes, unlike an action, so test each one for focus and reset. Verify: `check` passes with no `--compiler-warnings`.
- [x] **P99-T15 (P1) Svelte: a form reset is lost when the component renders before it is applied.**
      The browser resets the fields at once, and the component puts its own state back a moment later. In `Combobox` a render in
      between, such as the page's own `onreset` changing a prop, re-ran the effect that holds the listener, which threw the
      waiting reset away: the form went on submitting the old choice. Done 2026-12-24: `BodyMap`, `CurrencyInput`, `DateField`,
      `NumericRatingScalePicker`, `QuantityInputDiv`, `RangeFieldset` and `SwitchButton` lost it in the same way. All eight derive
      the form now, so the effect runs again only when the form changes. The components that read the form from the element itself
      were not affected. Each has a test that renders between the two steps, and each test failed before. React, Vue and Angular
      keep one listener across renders already, and Solid passes the same test (kept for `SwitchButton`).
- [x] **P99-T16 (P1) The docs site must build on every push.** (done 2026-12-24)
      The dependency update of 24 December (P98-T18) moved the site to helper versions that renamed `labels` to `messages` (P87-T5).
      Every page threw while it rendered, CI was green, and the deploy failed; the live site kept the version before. Only the weekly
      jobs built the site. Fixed: ten calls pass `messages`; the calendar, grid, Gantt and kanban demos had lost their labels in
      silence, since the prop is optional there. The helpers, patient administration and worldwide tutorials (every language) and
      the Svelte label pack README taught the old prop. `bin/ci --job site-build` type-checks and prerenders the site in `ci.yml`.
- [x] **P99-T17 (P2) A renamed prop should fail loudly.** (done 2026-12-26) A Svelte helper given `labels` puts it in its rest props and renders
      `labels="[object Object]"` on the root, with no name on its controls. Advice: a development warning when `labels` is passed to
      a package that takes `messages`, for one minor release. Verify: a test per helper.
      `warnRenamedProp` in `shared/dev-warning.ts`, called by all ten Svelte helpers that take `messages`, each with a
      `renamed-prop.test.ts`. The data grid's and kanban board's own warnings still said `labels`; they say `messages` now.
- [x] **P99-T18 (P1) Every unit test file runs.** (done 2026-12-24)
      Twenty test files in five Angular packages (`calendar`, `data-grid`, `gantt-chart`, `kanban-board`, `time-zone-picker`) and one in
      Nunjucks headless were outside their vitest `include`, so they had never run there. All passed once included.
      `bin/check-tests-run` (in `bin/test`) fails for a file no `include` matches.

- [x] **P99-T19 (P1) A translated docs-site page downloads every translation.** (done 2026-12-27)
      `page-content.ts` globbed all page bodies eagerly: `/ta-001/roadmap/` fetched one 12.7 MB script (2.9 MB gzipped) and
      scored 90. Each route now imports its own file, one chunk per language: 441 KiB, 99. In the same pass the preload
      list in the app entry names stylesheets only, which took every page's entry script from 118 KB to 66 KB gzipped; a
      framework component page's image has `fetchpriority="high"`; and the Lighthouse baselines are CI's own scores, with
      two more pages. Verify: `bin/check-lighthouse`, `tests/translated-page-weight.spec.ts`.
      CI's first run with the new floors scored `/en-us/`, the first page measured, 71 where the run before gave 98 and
      `/fr-fr/`, the same template, gave 100: a page under its floor is now measured twice more and the median counts.

- [x] **P99-T20 (P3) Load only the current language's header and footer strings on the docs site.**
      `src/lib/i18n.ts` holds every language and every page downloads it (41 KB gzipped, more than the theme). The locale
      names behind the language picker are another 23 KB. A framework component page scores 93 against 96 to 100 elsewhere.
      Verify: a page fetches no other language's strings, and the Lighthouse baselines are not lower.
      Done 2026-12-27: `src/lib/i18n.ts` keeps English and loads `src/lib/ui/{language}.ts` from the root layout's
      `load`; the picker names load the same way, and each label pack is its own chunk, so the eight packs the demo
      imports no longer reach every page. A localized page downloads 65 KB less script, gzipped (`/en-us/` 222 to 156 KB).
      The 23 KB was those demo packs, not the locale names. All 124 locales resolve to the same strings as before.

## Phase 100 — Lessons from EliteGrid (2026-12-26)

From [spec/lessons/elitegrid.dev](spec/lessons/elitegrid.dev/index.md), in priority order. All built 2026-12-26, not yet
released. Svelte first, then the other data-grid catalogs. T1 to T3 were reproduced in the Svelte grid on 2026-12-26; check each port, since
`shared/data-grid-view-state.ts` is common to them. EliteGrid's licence forbids using it to develop a competing product: do not
install it, and take no code from it.

- [x] **P100-T1 (P1, defect) A saved view never hides a column the person cannot bring back.** A view saved while a column was
      `hidable` still hides it after `hidable` is removed, and no control shows it again. Advice: `readViewState` takes the ids that may
      be hidden and drops the rest; the grid passes the `hidable` columns, and none when `messages.columnVisibility` is missing.
      Verify: a test for each of the two cases, failing before the fix; a column that is still `hidable` stays hidden.
      Done 2026-12-26: `shownColumns` and the restore rule in `shared/`, in every catalog but Alpine, which saves no view. A column hidden now that stops being
      `hidable` is shown too.
- [x] **P100-T2 (P1, defect) "Selected" means every selected row.** With `exportScope="selected"` and a filter on, export and copy take
      only the selected rows the filter shows: three selected, one copied. Advice: take them all, in the current sort, since the person
      chose them; pass the number hidden by the filter to `selectionAnnouncement`. Select-all covers every page: let
      `messages.selectAll` be a function of the count, and add `selectAllScope="page"`, deciding the default before 1.0. Verify: three
      selected and two filtered out exports three; the checkbox's name can say how many rows it selects.
      Done 2026-12-26: In all ten catalogs. `selectAllScope` defaults to `"all"`, as before; Alpine keeps its own `"page"`. Select-all leaves the rows a filter
      hides as they were.
- [x] **P100-T3 (P2) Say the order when the sorted column is hidden.** The rows keep the order and no header shows it. Advice: a
      `messages.hiddenSort(header, direction)` shown with the coverage statement and read as part of the table's description; a draft in
      all 64 label packs. Verify: the text appears when the sorted column is hidden, by hand or by a saved view, and goes when it is shown.
      Done 2026-12-26: In all ten catalogs. The 64 drafts are unreviewed.
- [x] **P100-T4 (P2) Hold the order while rows arrive.** The healthcare guide says a refresh never reorders rows under the user's focus or
      pointer; the grid sorts new `rows` at once. Advice: a prop (name to settle) that keeps rows where they are while their values
      change, reports how many are waiting, and applies them when the consumer says so. With it, an example of a live waiting list:
      a pause button (WCAG 2.2.2), changes said in words as well as colour, one summary announced, never each change. Verify: a changed
      value does not move its row; the waiting count is right; releasing applies the sort and focus stays on its record.
      Done 2026-12-26: `holdOrder` and `onPendingRows`; in Alpine `hold()`, `release()` and `pendingRows`. Example: `e2e/harness/LiveWaitingList.svelte` in the Svelte
      package, with `e2e/live-waiting-list.spec.ts` in three browsers. It is there and not in the SvelteKit app because that app uses
      published packages. Testing it found that a moved row lost the focus, now fixed.
- [x] **P100-T5 (P2) `applyRowChanges(rows, { add, update, remove }, rowId)`.** A pure shared function that returns the new rows and what it
      skipped, with the reason: unknown id, duplicate id, no id. An update is merged into its row. It never throws and never drops a
      change in silence. Verify: a test per reason, and a property test that rows nobody named come back unchanged and in order.
      Done 2026-12-26: `shared/row-changes.ts`; `DataGridRowChanges.Apply` in Blazor.
- [x] **P100-T6 (P3) A restored view reports what it left out.** `readViewState` drops invalid parts in silence. Advice: an
      `onViewRestore({ applied, dropped })` callback, each dropped part with its reason. Do it with T1. Verify: a test per reason; no call
      when nothing was saved.
      Done 2026-12-26: In every catalog but Alpine. Reasons: `invalid`, `unknown-column`, `not-hidable`, `version`, `unreadable`.
- [x] **P100-T7 (P2) Benchmarks with controls.** In `bin/benchmark`: each grid case fails unless rows were drawn, the scroll moved, and
      a virtualized grid drew fewer rows than it was given; record the minimum and maximum, and mark a case whose runs differ by more
      than twice. Verify: a case pointed at an empty grid fails.
      Done 2026-12-26: `bin/benchmark-controls.mjs`, tested by `bin/benchmark.test`. With an empty grid the render and scroll suites both fail.
- [x] **P100-T8 (P3) What `data-grid` costs a page.** Extend `bin/generate-import-sizes` to the grid-like Svelte helpers, minified and
      gzipped without the Svelte runtime. Then answer the question P88 left open: whether the grid is big enough to split. Verify:
      `--check` fails when a size moves.
      Done 2026-12-26: 30.6 kB gzipped. Not split; the reason is in the Svelte spec and `BENCHMARKS.md`.
- [x] **P100-T9 (P3) "Symptom, cause, fix" in the data-grid docs.** For example: a control is missing (its label is not in `messages`);
      selection jumps after a refresh (no `rowId`); sorting is slow (`rows` in `$state`). Add a short manual check for custom cells: keyboard
      only, screen reader, 200% zoom, not colour alone. Verify: each symptom was reproduced once before it was written down.
      Done 2026-12-26: In the Svelte package's `index.md`, linked from the others. Four symptoms, each reproduced in Svelte.
- [x] **P100-T10 (P3) Recipe: row details in a table.** `recipes/table/row-details.html`: a button with `aria-expanded`, named for its row,
      and a row beneath whose cell spans every column. Not in `data-grid` until an adopter asks (P88-T7). Verify: `bin/check-recipes`, axe,
      a keyboard test, and 320px.
      Done 2026-12-26: With `pages/table-row-details.html` and `e2e/table-row-details.spec.ts` in the HTML examples app.
- Added to earlier tasks, with the detail in the lessons page: how to count a value list (P88-T4); what a new sort and a failed
  request do to the rows already loaded (P88-T1); `validate` returning a promise (P89-T1); rules for group totals and exports, if
  grouping is ever built (P88-T7); row moves in a filtered or sorted list (P89, later).

Declined, with the reason in the lessons page: a module per feature, English fallback words, announcing every focused cell,
red and green change flashes, virtualized columns, column and right-click menus, loading on scroll, fitting a column by double click,
a row-number strip, reasons for a failed copy.

## Phase 101 — December audit and regression review (2026-12-27)

From the 26 December audit (`git show 936f449115:docs/audits/2026-12-26.md`) and a review of changes from 13–26 December.
Commit IDs identify where a behavior changed. The audit also covers older defects.

- [x] **P101-T1 (P0) Fail incomplete dependency scans.** A missing scanner can produce a green weekly audit and close a tracking issue.
      Verify with offline CLI tests for missing executables, malformed reports, error responses, failed commands and mixed results.
      Require a nonzero exit and the affected target in the summary. Check clean scans and real advisory handling separately.
      Verified 2026-12-27 with `node --test bin/security-audit.test.mjs` and live React Headless and Blazor Data Grid scans.
      The audit's missing-scanner example now exits 1 and names the failed scans.
- [x] **P101-T2 (P1) Initialize each HTML Field once.** Since `56093a8572`, repeating the full snippet 20 times attaches 210 observers.
      Verify that rendering 20 snippets and repeating initialization leaves one observer per field.
      Verified 2026-12-27 in `shared/field-snippet.test.ts`. Running each snippet twice registered 20 observers on 20 distinct fields.
- [x] **P101-T3 (P1) Ignore hidden validation messages.** In `shared/field-control.ts`, a message inside a hidden container can
      mark a visible input invalid. Verify that hiding and revealing an ancestor updates both ARIA attributes across markup ports.
      Verified 2026-12-27 with hidden-group tests in shared, Alpine and Nunjucks. The HTML port uses the same generated linker.
- [x] **P101-T4 (P1) Separate release holds from changelog exceptions.** Review `fbcaa2c37c` and `3e113d8270`.
      Verify that changing a documentation exception alone neither skips a MAUI push nor silences an overdue registry alert.
      Use recording clients for both tests and preserve the intentional first-release hold.
      Verified 2026-12-27 with recording clients. Toggling the changelog exception had no effect with or without the release hold.
- [x] **P101-T5 (P1) Measure independent scroll runs and validate grid benchmark actions.** In `be990dfb9f`, one scroll
      became three samples labelled as runs. Verify three fresh runs or label the segments accurately. Disable sorting, row
      replacement and window movement in turn. Each must fail, and a missing case must prevent a baseline update.
      Verified 2026-12-27 with an untimed replay that rejected disabled sort and replacement, a 10,000-row Chromium run
      that failed when the window was frozen, and a partial report that left the saved baseline unchanged.
- [x] **P101-T6 (P1) Report an actual render latency percentile.** Verify that 99 samples at 1 ms and one at 100 ms
      give a p95 of 1 ms and a maximum of 100 ms in the Svelte benchmark.
      Verified 2026-12-27 using the 100-sample fixture in `bin/benchmark.test` and a fresh Svelte render report with separate maxima.
- [x] **P101-T7 (P1) Route a single-package dispatch to its owner.** Verify both documented examples with the default
      target in dry-run and simulated real mode. Only the matching publisher should run.
      Verified 2026-12-27 for both examples in both modes with recording clients in `bin/audit-regressions.test.mjs`.
- [x] **P101-T8 (P1) Reject contradictory registry options.** Verify that two registry-only flags, or a NuGet-only
      request for an npm helper, exit 2 before any build or publish call.
      Verified 2026-12-27 with the same recording clients. Both publishers refused conflicting switches before running a client.
- [x] **P101-T9 (P1) Fail broken package measurements.** Verify that a failed pack or malformed output names the package,
      returns failure and leaves size records untouched. CI must reject zero measurements.
      Verified 2026-12-27 by all five `bin/check-package-sizes.test.mjs` cases, including the unchanged records after a partial failure.
- [x] **P101-T10 (P1) Run helper browser regressions in CI.** Cover the 13 functional specs for the Svelte grid and
      editors plus the record editor ports. Verify a broken slow-save assertion and a broken port assertion both fail CI.
      Verified 2026-12-27 with 132 passing Chromium tests across the five matrix entries. In disposable copies the CI command
      failed on an incorrect save count and an incorrect React field value. The slow-save test explicitly releases the pending save.
- [x] **P101-T11 (P1) Honor ScrollerVideo media and translation inputs.** Verify that the inner video receives
      `preload="none"` and the inner image role receives the supplied French description in each affected port.
      Verified 2026-12-27 in Svelte, React, Vue, Solid, Angular, Nunjucks, Web Components and Blazor.
      HTML and Alpine now leave the optional role description to the author.
- [x] **P101-T12 (P1) Audit requested .NET projects and invalidate stale audit results.** Verify a Blazor directory
      reaches dotnet, unknown selections fail, and edits to project references or the audit checker invalidate the local CI cache.
      Verified 2026-12-27 with Blazor Data Grid, the CLI tests and `bin/ci.test`. The cache reused an unchanged result
      and reran the scanner after each edit.
- [x] **P101-T13 (P2) Reconcile catalog and npm counts.** Verify the manifest descriptions, Web Components exception,
      HTML snippets and benchmark package count against tracked inventories.
      Verified 2026-12-27 against 202 public npm manifests and size records, 451 core Web Components, 188 identifiers and 488 HTML files.
      The package descriptions omit counts that previously drifted.
- [x] **P101-T14 (P1) Keep regression tests with cross-package changes.** Split unrelated feature, benchmark and
      release changes into independently reviewable commits. Verify the React Field ref case from `35f05b3e78`
      (fixed in `b906be11e6`) and the site helper upgrade from `af9883062b` (fixed in `1d07ce9574`) remain covered
      by running a consumer ref test and prerendering with the locked helper versions.
      Verified 2026-12-27 with the two React consumer-ref cases and a frozen-lockfile site build through static prerendering.
- [x] **P101-T15 (P1) Verify the expanded coverage inventory.** Follow up on `75e30eafa3`. Confirm the shared
      summary includes `composite-aria.ts`, `tile-map-keys.ts` and `progress-value.ts` and a never-imported module fails the floor.
      Verified 2026-12-27 with 100% coverage of all three modules. In a disposable checkout a never-imported function
      appeared at 0% and the shared coverage floor exited 1.
- [x] **P101-T16 (P2) Reject an empty coverage selector.** Fixed in `75e30eafa3`. Verified on 27 December that
      `bin/coverage-report --floor-only --only=` returns usage exit 2.

## Phase 102 — Release and dependency follow-up (2026-12-27)

- [x] **P102-T1 Update compatible npm and NuGet dependencies.** Updated ESLint, jsdom, ChromeDriver, Nunjucks, vue-tsc,
      the .NET test SDK, coverage collector, xUnit runner, ASP.NET Core and MAUI in `8c327645ad`. Verify with
      `bin/check-lockfiles` (213 passed), frozen installs, the Vue type check, the Nunjucks Field test and
      Svelte and Web Components builds. GitHub reported no open Dependabot alerts, issues or pull requests.
- [x] **P102-T2 Migrate the test projects to bUnit 2.** _(Done 2026-12-29: bUnit 2.16.3 in all 25 test projects, 7,677 tests
      passing, and `dotnet list package --vulnerable --include-transitive` clean for the headless tests.)_ bUnit 1.40 brings in AngleSharp 1.2.0
      ([AngleSharp advisory](https://github.com/advisories/GHSA-pgww-w46g-26qg)). Overriding it to 1.5.0 breaks
      collection indexing and 1.11.4 breaks element wrappers. Update the context and rendering API together.
      Verify all Blazor tests and run `dotnet list package --vulnerable --include-transitive` for each test project.
- [x] **P102-T3 Adapt Svelte packaging to version 4.** _(Done 2026-12-31: each of the 23 builds moves `dist/src` and
      `dist/types` back into `dist/`, so no published path changes. Compared with a version 3 build of the same commit: the same
      files, every runtime file identical, and declarations that differ only in local names and union order. The Dependabot ignore
      rules are gone.)_ Keep the TypeScript constraints until Angular and Vue toolchains support the upgrade. See P74-T1 for
      formatting.
- [x] **P102-T4 Confirm the 0.10.0 package rollout.** Verify full CI and the tag dry run, obtain production approval for
      the headless and helper packages, and check all 89 npm and 10 NuGet versions with `bin/check-registry-versions --days 0`.
      Verify npm's `next` tag before promotion. The two MAUI IDs still require their first manual publication. Superseded by 0.11.0, which is published (P103-T1, P103-T2).
- [ ] **P102-T5 Finish native releases.** Verify Swift package tests and export the next SwiftPM tag from a green checkout.
      Verify the Kotlin build and publish through Maven Central with the maintainer's signing credentials.
- [ ] **P102-T6 Repeat the full grid timing suite on an idle machine.** All four cases produced three samples and passed
      functional checks on 27 December. The runner timed out under load. Verify the timing gate without relaxing the timeout.
- [ ] **P102-T7 Reconcile dependency ranges.** `pnpm deps:check` still flags the TypeScript toolchains, the Eleventy
      Nunjucks alias, Svelte packaging pins and internal dependency ranges. Preserve documented compatibility when
      reconciling them. Check frozen installs and the packed consumers before tightening any public range.
- [x] **P102-T8 Check the generated site format.** A broader Prettier check flags the generated ScrollerVideo Svelte page
      outside the normal format scope. Reconcile the generator and formatter before extending the check. Verify with
      `bin/generate-site-pages --check` and the site build.
      _(2026-12-28: Prettier now leaves the 674 generated detail routes to their generators. Verified the
      index and chooser stay eligible. A malformed example now fails regeneration before overwriting curated
      source. Both site generator checks, the golden tests including the wrapped example and `pnpm build` passed.)_

### 0.10.0 release handoff — 27 December 2026

- **P102-T4** — [Release and tag](https://github.com/LilyDesignSystem/lily-design-system/releases/tag/v0.10.0)
  verified on GitHub, tag verified on all three mirrors. [Pages](https://github.com/LilyDesignSystem/lilydesignsystem.github.io/actions/runs/52105307748)
  deployed and the live example matched. The [package dry run](https://github.com/LilyDesignSystem/lily-design-system/actions/runs/52105539220) passed.
  The only change from the tag to `aa31c5708e` is a ScrollerVideo regression test. The local gate and coverage floor passed.
  Confirm [full CI](https://github.com/LilyDesignSystem/lily-design-system/actions/runs/52105789517) before human review of
  [production](https://github.com/LilyDesignSystem/lily-design-system/actions/runs/52105928645). Coordinate with the 0.11.0
  rollout to avoid moving npm tags backwards. Verify the 89 npm and 10 NuGet versions against this checkout after approval.
- **P102-T5** — Swift tests passed and the 0.3.0 export dry run produced `97a0cff21f`. Publish and verify SwiftPM from a
  green checkout. The Android build and local Kotlin publication of four modules passed. Maven Central still needs signing
  credentials and release confirmation. MAUI remains on its separate first-publication hold.

## Phase 103 — Handoff on 27 December 2026

- [x] **P103-T1 Finish the 0.11.0 release.** Full CI passed on `cca73a2a1f` (60 jobs), with the Gantt chart 0.10.0 and
      kanban board 0.9.1 helper bumps. Tagged `v0.11.0` on all three mirrors, published the
      [GitHub release](https://github.com/LilyDesignSystem/lily-design-system/releases/tag/v0.11.0), and the
      [tag dry run](https://github.com/LilyDesignSystem/lily-design-system/actions/runs/52118784872) passed.
- [ ] **P103-T2 Promote the 0.11.0 packages to `latest`.** All 227 are published to the npm tag `next` (run
      52121001450, then 52142613405 and 52142628528 for the two Alpine editors whose trusted publishers were missing);
      `bin/check-registry-versions --days 0` passed on 2026-12-27, holding only the two MAUI IDs that need a first
      manual publication. The superseded 0.10.0 request is cancelled. Left: the maintainer says when to promote settled
      releases with `npm dist-tag add`. The `production` environment deploys only from `main`: a run dispatched from a
      tag fails without publishing.
- [x] **P103-T3 Deploy and verify the updated docs.** Deployed `cca73a2a1f` as `4497bfdcf1` on the site
      repository, with a `deploy:` commit because a subtree push is rejected. The live React and HTML NestNav
      registry files matched the commit, and the framework component pages answered.
- [ ] **P103-T4 Finish verification.** Check NestNav focus with assistive technology. Continue the coverage work in
      P99-T9 and the dependency migrations in P74-T1 and P102. No Dependabot alerts or pull requests were open.
- [ ] **P103-T5 Finish the native releases.** SwiftPM 0.3.0 is published (`97a0cff21f`, with 166 Swift tests passed
      locally; CI has no Swift job, so consider one). Kotlin still needs Maven Central signing credentials, and MAUI
      its first manual publication (see P102-T5).
      _(2026-12-28: the first Swift CI run found that 0.3.0's `LilyUIExamples` crashes the Swift 6.3.3 compiler (Xcode 26.6);
      `main` is fixed. A 0.3.1 tag (`make publish-swift TAG=0.3.1`, after a green `bin/ci --full`) would release the fix.)_
- [x] **P103-T9 Bring the site's skills page up to date in all 64 languages.** The directory links all 38 skills,
      including the Alpine.js skill covering components, helpers and the example app, the three native app skills
      and the five task playbooks. Corrected the nine-framework heading and the instructions for copying one skill.
      Regenerated the 121 Markdown copies. `bin/check-site-page-translations` checks the links against the repository
      and verifies the counts in every language, including languages that use other numerals.
- [x] **P103-T10 Finish the last stale theme counts.** Updated the install guides, package metadata, picker and
      Gantt chart documentation, and the DHCW comparison (674 components). `bin/sync-special-files` counts stylesheets in
      `themes/` for the install guides and citations. Verified 74 with `bin/check-counts`, `bin/sync-special-files --check` and
      `bin/check-site-page-translations` on 2026-12-28.
- [x] **P103-T11 Translations of the Figma page lag the English.** _(Added 2026-12-28.)_ All 63 translations of
      `lily-figma` lack the English sentences that say neither import path has been tested, and what was checked
      (Terrazzo and Style Dictionary load the token files). Translate them.
      On 2026-12-28 the English page and 63 draft translations now distinguish the untested imports from the
      2026-10-29 parser checks. The historical check makes no claim about today's file count. Verified all 121 Markdown
      copies, site extraction and the translation check, including two missing tool names in an isolated test.
- [ ] **P103-T6 Dependencies held back.** The Web Components Solid recipe is on `jsdom` 31 and `vitest` 5.
      `@testing-library/jest-dom` stays on 7 until `vite-plugin-solid` accepts 8. `npm audit` there reports high
      severity findings in the `parse5` under `babel-plugin-jsx-dom-expressions` (a test-time dependency); the
      non-forced fix did not clear them. `solid-js` 2 is a new major of a peer dependency and needs its own task.
- [x] **P103-T7 Harden two release tools.** Done 2026-12-27: `bin/check-package-sizes --update` refuses a `dist/` that
      is linked or older than its sources (181 of 202 local builds were), and `--only` records named packages; the
      pre-push hook checks only a push that carries `bin/ci`, so subtree exports and site deploys skip it.
- [x] **P103-T8 Name the two composite inputs still without `name`.** Done 2026-12-27: `PinInputDiv` and `Editable`
      submit their value in every web catalog and follow a form reset (Blazor follows no reset; Nunjucks
      `PinInputDiv` already named each box).

## Phase 104 — Handoff on 28 December 2026

Done before the handoff: `node-forge` 1.5.0 and current sibling package floors (`fbbb35dab4`), and the 0.12.0 version bumps
and changelogs (48 packages). The maintainer resumed local verification and fixes on 28 December. Publishing and
deployment remain on hold (P104-T2 through T4).

- [x] **P104-T1 (P1) Verify the 0.12.0 release commit.** [GitHub CI](https://github.com/LilyDesignSystem/lily-design-system/actions/runs/52374103138)
      succeeded on `d60b06e8a9` on 2026-12-28. Local checks also exposed two environment dependencies. `bin/sync` now
      excludes hidden settings under `AGENTS/`, and the pre-push test disables signing only in its scratch repository.
- [ ] **P104-T2 (P1) Tag and publish 0.12.0.** After CI is green: tag `v0.12.0`, then run `publish.yml` from `main` with
      `dist_tag` `next` and have the maintainer approve the `production` run (npm and NuGet; the changed versions are those
      in the release commit). Verify with `bin/check-registry-versions --days 0`. Promotion to `latest` is P103-T2.
- [x] **P104-T3 (P2) Deploy the docs site.** (Done 2026-12-29 from `de2c1350ec`: site commit `2a177e95bb`, run 52537043778.) A `git commit-tree` "deploy:" commit on `github-pages/main`, never a force push.
- [ ] **P104-T4 (P2) Release Swift 0.3.1.** `make publish-swift TAG=0.3.1` with green CI for `HEAD` (P103-T5); it fixes the
      `LilyUIExamples` compiler crash in 0.3.0.
- [x] **P104-T5 (P3) Confirm Dependabot is clear.** On 2026-12-28 GitHub reported pull requests 632 and 633
      closed and alerts 2116 and 2117 fixed. No open alerts or pull requests remained.
- [ ] **P104-T6 (P3) HTML examples dialog contrast, once in WebKit.** `e2e/accessibility.spec.ts` on
      `component.html?slug=dialog` passed only on retry in the 28 December weekly run. No cause known; the failure message
      now names the element.
      On 2026-12-28 all 30 local WebKit runs passed with retries disabled. Keep open for the next failure with node details.
- [x] **P104-T7 (P3) Decide `description-list`'s `label`.** Svelte now renders the optional label as `aria-label`
      on the native list. A caller's explicit `aria-label` takes precedence. On 2026-12-28, 21 tests passed across
      nine implementations. The list, item and dialog passed axe in Chromium, Firefox and WebKit.

## Phase 105 — Audits of 22, 25 and 26 December closed (2026-12-29)

The three reports left in `docs/audits/` are deleted from the tree and kept in history: `git show 936f449115:docs/audits/<date>.md`. Checked
against the source on 2026-12-29: the 22 December findings are Phase 99 (open: T8, T9, T14), the 26 December findings are
Phase 101 (all done), and most 25 December findings are fixed (see CHANGELOG). These are what was left, in priority order.

- [x] **P105-T1 (P1) Give the grid's column resize handle a size in every theme.** (done 2026-12-30: shared theme rule;
      `lily-design-system-svelte-data-grid/e2e/resize-handle.spec.ts`, three browsers, both directions) `data-grid-resize-handle` is an empty
      `<span>` that no theme styles, so it is 0px wide and a pointer cannot grab it. Add a shared theme section: at least
      24px wide, a visible line, `cursor: col-resize`, the focus ring, mirrored by logical properties. Verify: a browser test
      drags the handle with a reference theme in Chromium, Firefox and WebKit, left to right and right to left.
- [ ] **P105-T4 (P2) Make coverage counts the same on every run.** _(2026-12-30: `solid-locale-picker` gave 23 or 24 uncovered branches between runs, `closeList` on a closed picker being reached only by a late `focusout`; a test now takes that path, and the floor is 23.)_ A floor fails on a gain as well as a loss, so a
      branch reached only by timing turns CI red. 2026-12-30: fixed in `solid-motion-picker` and `vue-link-picker`;
      `alpine-headless` measured 1138 uncovered branches once on CI (run 52654066445) against a floor of 1137, and 1137
      on six local runs. Cause found the same day (per-file counts, now printed when a floor moves): the component tests
      reached `context-menu-release.js` only as focus fell; its shared tests now run against the copy, and the floor is 1134.
      2026-12-30: `vue-link-picker` (3 or 4) and `solid-share-picker` (11 or 12) each failed a CI run again; their
      late-close and tooltip-Escape paths now have their own tests, floors 1 and 11, and 8 and 16 loaded runs agreed.
      Still open: `lily-alpine.js` had 35 uncovered lines for 36 in one loaded local run (floor `alpine-headless` 795,
      measured 794); eight more runs all gave 36.
      Verify: three CI runs of the same commit agree.
- [x] **P105-T2 (P1) Close the "scheduled run failing" issue after a green run.** `gh issue list --app github-actions`
      matches nothing, so each failure opened a new issue and none closed (#630, #631). The script now reads each issue's
      author. Verified with `bin/report-scheduled-run.test`.
- [x] **P105-T3 (P3) Sort skipped wall times the same way everywhere.** (done 2026-12-29) A time the clocks skip takes the offset found at
      the wall time, so it sorts before 01:59 in Paris and after 03:00 in New York (`wallOffsetMinutes`,
      `shared/cell-types.ts`). Move it forward in every zone, as `Temporal`'s `compatible` rule does. Verify: shared
      vectors for both zones. _(2026-12-29: `wallOffsetMinutes` now uses `offsets[0]` — the pre-transition offset — for
      skipped wall times, synced to all helper copies via `bin/sync-shared-modules`, and verified with shared vectors for
      `Europe/Paris`, `America/New_York`, and `Australia/Sydney` in `shared/cell-types.test.ts` with 100% shared coverage.)_

Already tracked elsewhere: coverage floors (P99-T9) and the AngleSharp advisory in the Blazor test projects (P102-T2).

## Phase 106 — Sorting on the table header cells (2026-12-30)

From the maintainer: "add sorting to DataTable and siblings". `sort` sets `aria-sort`, `sortOrder` sets `data-sort-order`,
`onsort` makes the header a button that asks for ascending, descending, then none (`shared/table-sort.ts`, the data grid's
cycle). The consumer reorders the rows. [spec/headless-improvements](spec/headless-improvements/index.md) Tier 1.

- [x] **P106-T1 Svelte**: `TableTH`, `DataTableTH`, `CalendarTableTH`, `KanbanTableTH`, `GanttTableTH`; themes.
- [x] **P106-T2 React**.
- [x] **P106-T3 Vue, Solid, Angular**.
- [x] **P106-T4 Blazor**.
- [x] **P106-T5 Nunjucks** (the macros).
- [x] **P106-T6 HTML and Alpine**: `recipes/table/sortable-columns.html` (static markup; Web Components has no table parts, by design).

## Phase 107 — Codebase review (2026-12-30)

From the maintainer: "improve overall lily codebase in major ways such as architecture, integration, usability, scalability,
and refactoring". Findings, order and recommended decisions: [spec/codebase-review](spec/codebase-review/index.md). Already
open and needed by it: P22-T13, P90-T1, P93-T1 (themes); P12-T10, P73-T3, P73-T4 (shared code and data); P12-T8 (versions);
P73-T2 (smoke tests); P85-T28 (affected-only CI); P50-T27 (pause new components).

- [x] **P107-T1 (P1) A coverage gain does not fail CI.** _(Done 2026-12-31: a gain is a notice; a loss fails. The weekly
      `coverage-gains.yml` runs `--strict-gains` and fails until the gain is recorded. Tested: gain, loss, and one of each.)_
- [x] **P107-T2 (P1) Show what is waiting for release.** _(Done 2026-12-31: `bin/list-unreleased`, and daily in the summary of the
      registry versions run. First run: 24 of 227 packages, `svelte-data-grid` and `themes` among them.)_
- [x] **P107-T3 (P1) Split the theme source, same output.** _(Done 2026-12-30 with P22-T13: 68 themes are written from
      `themes/shared/components.css` by `bin/generate-theme-bodies`. 64 files are byte-identical; four moved a comment. The six
      standalone themes are still edited by hand.)_
- [ ] **P107-T4 (P2) Stop committing copied documents.** `AGENTS/*.md` and the governance files are 7,110 exact copies. Give each
      subproject a short pointer to the root, and add the files a published package needs when it is packed. Decide first
      which ones a reader of an installed package uses. Verify: `npm pack` file lists before and after match for the files
      kept; `bin/test` checks the pointer.
- [ ] **P107-T5 (P2) Stop committing theme copies.** Eight example apps and the docs site each hold all 74. Copy them from
      `themes/` before `dev`, `build` and test, into an ignored directory. Verify: each app's browser suite and the site build
      pass from a clean clone; the working tree is about 190 MB smaller.
- [x] **P107-T6 (P2) Pilot a shared core on two helpers.** _(Done 2026-12-30: `lily-design-system-core`, eleven modules. The Svelte data
      grid and kanban board on it save 15% compressed, five helpers 23%, all tests unchanged. Figures in
      [spec/headless-improvements](spec/headless-improvements/index.md).)_
- [ ] **P107-T7 (P2) One list of subprojects.** `subprojects.tsv`: directory, kind, framework, published name, what it depends on;
      written by a generator and checked by `bin/test`. Move the `bin/` scripts that hold their own patterns to it, a few at
      a time (99 name directories today). P85-T28 reads it. Verify: a new helper is picked up by every moved script without
      an edit; the subproject counts in `spec/architecture` come from it.
- [ ] **P107-T8 (P2) A shorter way in.** The first screen of `index.md`: what Lily is, one install command per framework, and a
      table "I need… / install…" for the usual cases (a form, a themed page, a data table). The rest moves to linked pages.
      Say plainly which components are proven. Verify: under 200 lines, no link lost, and P50-T12's reader test.
- [x] **P107-T9 (P2) Large components do not grow.** _(Done 2026-12-31: `component-lines.tsv` records each component file over
      1,000 lines, and `bin/check-component-lines`, in `bin/test`, fails when one is more than 2% over its record or a new one passes
      1,000.)_
- [ ] **P107-T10 (P3) Split `DateTimePicker`.** 2,407 lines in Svelte, 2,142 in Blazor. Move parsing, the calendar grid and time
      choice into tested `shared/` modules, Svelte first, as P12-T11 does for the grid. Verify: its tests unchanged and
      green; under 1,500 lines.
- [ ] **P107-T11 (P2) A page of open decisions.** `bin/list-open-decisions` writes `docs/open-decisions.md` from the tasks marked
      "(maintainer decision)": the question, the recommendation, what it blocks. Mark the ones that lack the words. Move
      finished phases to `tasks-archive.md`. Verify: `tasks.md` is under 300 KB and no open task is lost.
- [x] **P107-T12 (P3) Keep the AI context within its limit.** _(Done 2026-12-31: 78.7 KB to 59.4 KB. The long compositions moved to
      `AGENTS/compositions.md`, with their key rules still in `AGENTS/components.md`; the two reference lists are linked, not
      loaded. `bin/test` fails over 60 KB.)_
- [ ] **P107-T13 (P3) Try unreleased packages before npm.** After a green run on `main`, CI keeps the packed tarballs of the
      packages with unreleased changes as artifacts for 14 days, so an adopter can test before a release. Say that they
      carry no provenance and are not for production. Verify: one adopter installs one and reports.
- [ ] **P107-T14 (P1) Move the helpers to core.** Blocked on the maintainer publishing `@lilydesignsystem/core` 0.1.0 once by hand and
      adding its trusted publisher; then remove it from `bin/release-holds.json` and `UNPUBLISHED` in `bin/sync-special-files`.
      Svelte first, then React, then the other TypeScript catalogs, one release each. Verify: each package's tests unchanged and
      green; `npm ls @lilydesignsystem/core` shows one copy in an application with several helpers; `bin/smoke-packages` installs them.

## Phase 108 — Audit of 31 December (2026-12-31)

From [docs/audits/2026-12-31.md](docs/audits/2026-12-31.md), which has the evidence for each. Test first: each fix has a check that
fails on the old code.

- [x] **P108-T1 (P0) The Blazor helpers work without `'unsafe-eval'`.** _(Done 2026-12-31, unreleased: each helper's browser code is a
      script file it ships, called through `shared/ScriptModule.cs`; the kanban board, calendar and Gantt chart share the data grid's
      `grid-dom.js`. `bin/check-blazor-interop` keeps `eval` out, `bin/test-blazor-modules` tests the scripts, and the Blazor example
      app's `e2e/csp.spec.ts` runs them under a strict policy. The NuGet releases wait for the maintainer.)_
- [x] **P108-T2 (P1) The mobile release gate asks about the mobile tests.** _(Done 2026-12-31: `bin/check-ci-green --workflow
mobile.yml`, asked by every real `bin/publish-swift` and `bin/publish-kotlin`; `scheduled-results.yml` watches `mobile`.)_
- [x] **P108-T3 (P1) The policy page names what needs `'unsafe-eval'`.** _(Done 2026-12-31: the Blazor helpers and Alpine.)_
- [x] **P108-T4 (P2) Test Alpine under a strict policy.** _(Done 2026-12-31: every scripted component snippet and the four helpers come
      out the same on `@alpinejs/csp` under `script-src 'self'` (`e2e/csp.spec.ts`), after changing six snippets;
      `test/csp-expressions.test.js` keeps new ones readable. Unreleased on npm. Composed example pages were left.)_
- [x] **P108-T5 (P1) Every package's tests run in a CI job.** _(Done 2026-12-31: `shared-tests` runs `locale-translations` and
      `pattern-testers`, `dotnet-tests` runs MAUI's; `bin/check-tests-run` fails for a tested package that no job runs.)_
- [x] **P108-T6 (P1) Check the identifiers packages' examples.** _(Done 2026-12-31: each package's own CI job names it to its docs check,
      which fails when the type checker is missing; Vue and Svelte are covered; five Vue and six Svelte pages corrected.)_
- [x] **P108-T7 (P1) `bin/test` deletes nothing.** _(Done 2026-12-31: a stray `{Name}.md` is an error, and stays.)_
- [x] **P108-T8 (P1) A cached local pass ends when a check changes.** _(Done 2026-12-31: every lane's key includes `bin/`.)_
- [x] **P108-T9 (P2) The audit's P2 list.** _(Done 2026-12-31. ESLint's 11,425 warnings are 954, and `pnpm lint` fails if they rise. The
      `wcag21a` rules found 42 Alpine demos whose name differed from their text; fixed. Dependency actions outside the publish
      workflow still use movable tags: they hold no publishing right.)_
