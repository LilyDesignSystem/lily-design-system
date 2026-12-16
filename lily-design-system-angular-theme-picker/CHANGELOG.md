# Changelog — ThemePicker (Angular)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

## 0.7.0 — 2026-12-16

- Released to npm `latest` with the changes made in `lily-design-system-angular-theme-picker/` since 0.6.0; see the monorepo history for this directory.

## 0.6.0 — 2026-11-24

- **Behaviour change:** the theme cookie is off by default (tasks.md P41-T5c). With `cookieName` unset, a choice is kept in `localStorage` under `lily-{name}` and in no cookie; name one, such as `cookieName="lily-theme"`, to keep it in a first-party cookie too, for a server-rendered page. From 2026-11-16 both were on by default. An app that reads the `lily-theme` cookie on its server must now set `cookieName`.

## 0.4.0 — 2026-11-16

- **Behaviour change:** the choice is kept in both `localStorage` and the cookie by default, under `lily-{name}`
  (`lily-theme`); an empty input turns one off. Neither is written on the first load, only when the choice changes.
- "Follow this device" and the theme cookie, ported from the Svelte reference. Inputs: `systemLabel`, `systemThemes` and `cookieName`; the `[(value)]` model holds the choice and `themeChange` emits the theme applied.
- `themeChange` emits the theme applied; `[(value)]` holds the choice, `"system"` or the slug.
- New exports from `theme-choice.ts` (copied from `shared/`): `SYSTEM_THEME`, `resolveTheme`, `readThemeCookie`,
  `themeCookie`, `THEME_COOKIE_MAX_AGE` and the rest.

## 0.3.2 — 2026-11-06

- Depends on `angular-headless` ^0.9.0.

## 0.3.1 — 2026-11-05

- Depends on `angular-headless` ^0.8.0.

## 0.5.0 — 2026-11-22

- `variant="select"` renders a native `<select>` instead of the icon button and listbox (RFC 3 prototype, ported from
  the Svelte reference 2026-10-30). Opt-in; the default is unchanged. See `spec/index.md`, "Native select variant".
- **Order change:** the themes are listed in one list sorted by the name shown (`sortThemes`, default on; turn it off to keep the order given), compared with the page's language from `<html lang>`, so "NHS England (patients)" is under N.

## 0.3.0 — 2026-10-16

- Added `[(open)]` (a `model`, with `openChange`) and `disabled`, ported from the Svelte package's `open`, `onOpenChange` and `disabled` (spec "Open state and disabled"). `openChange` fires once for each change, by the user or from outside, and not for the initial value; `disabled` disables the button and closes an open popup.

## 0.2.0 — 2026-10-04

**Added: picker tooltip (minor, additive).** A new
`.theme-picker-tooltip` element (`role="tooltip"`, `hidden` at rest) follows the
icon button inside the root and shows the button's existing `label` on
pointer hover (hoverable), on keyboard focus (`:focus-visible`), and is dismissed by
`Escape` or hidden while the list is open. No new inputs, no new English
text, not linked by `aria-describedby`. New class hook: `theme-picker-tooltip`.

**Fixed: tooltip `Escape` works wherever focus is.** While the tooltip is visible a `document` `keydown` listener (added/removed by an `effect()` on `tooltipVisible`, SSR-safe, no leak) dismisses it, so a hover-only tooltip is dismissable without moving the pointer or focus (WCAG 1.4.13). New spec clause §7.31.

## 0.1.2 — 2026-10-01

**Fix: dependency range on `@lilydesignsystem/angular-headless` widened
from `^0.1.0` to `^0.2.0`.** This package composes the headless `IconButton` (plus, for the listbox pickers and
kanban-board, `Listbox`) with props (`baseClass`, the active-descendant
`navigation` mode, …) that only exist in
angular-headless 0.2.0, but `^0.1.0` never resolves to a 0.2.x release,
so a fresh install got 0.1.0 and those props were dropped: Escape left
`aria-expanded="true"` and option selection never applied. Found when
the angular example app's picker e2e tests failed against the published
packages, and confirmed by forcing angular-headless 0.2.0, which made every
one pass. The same defect and fix as the Svelte catalog's 0.1.2. No
source change.

## 0.1.1 — 2026-09-21

**Internal refactor: now depends on `@lilydesignsystem/angular-headless`'s
`IconButton` and `Listbox` (new `navigation="active-descendant"` mode)
instead of hand-rolling their equivalents.** No change to the public
API, rendered markup (class names, ids, ARIA attributes), or keyboard
contract — the full existing test suite (61 tests) passes unchanged.
Composing a component from a separate top-level catalog (rather than a
nested sibling like `picker-bar`'s four dependencies) surfaced a real
Angular DI issue: two independently pnpm-installed copies of
`@angular/core` don't share injection-context tracking, so
instantiating a headless component as a child threw `NG0203`. Fixed in
the catalog's shared `vitest.config.ts` via `resolve.dedupe` — see its
comment for the full explanation. Real installs are unaffected (a
single npm/pnpm install tree normally dedupes a shared peer dependency
on its own); this was a local dev/test-harness-only issue.

## 0.1.0 — 2026-09-16

**Package renamed: `lily-design-system-angular-theme-picker` → `@lilydesignsystem/angular-theme-picker`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-angular-theme-picker`'s last published version (`0.3.0`);
its full changelog continues below, now read as history prior to the
rescope. The old unscoped name is deprecated on the registry (never
unpublished), pointing consumers here.

---

## 0.3.0 — 2026-09-16

### Changed (BREAKING)

- **Default icon changed from a Unicode glyph to a bundled SVG.** The
  button's `theme-picker-icon` now renders an inline
  `<svg viewBox="0 0 16 16" aria-hidden="true">` (contrast/half-circle design,
  `stroke="currentColor"`, `stroke-width="1.6"`, round caps/joins,
  explicit `width="1.05rem" height="1.05rem"`) instead of a text glyph
  in a `<span>`. Renders identically on every platform and font stack —
  no missing-glyph "tofu" risk, no per-glyph optical-scale correction to maintain (the
  45 root `themes/*.css` files' `--lily-picker-icon-scale` rule is
  dropped for this icon; an SVG's ink fills its own `viewBox` by
  construction). The exported glyph constant **`CIRCLE_WITH_RIGHT_HALF_BLACK`**
  (◑ U+25D1) is **removed, not renamed** — there is
  no longer a single swappable character value to export. `children`
  still overrides the icon exactly as before.

### Fixed

- **Opening the popup no longer scrolls the page.** The `.focus()`
  calls this component makes on itself — moving focus onto the open
  panel, and back to the trigger button on close — now pass
  `{ preventScroll: true }`. Without it, a popup rendered partly
  off-screen (the shipped default CSS anchors to the left edge and
  grows rightward, which overflows a right-aligned header picker
  unless the consumer adds an `inset-inline-end` override) triggered
  the browser's default scroll-into-view, which read as the whole page
  jumping sideways the instant the picker opened.

## 0.2.0 — 2026-08-26

Angular 22 support: peer range widens to `>=20.0.0 <23.0.0`; built and
tested on Angular 22.1 (ng-packagr 22.1, TypeScript 6.0, vitest 4).
No behaviour change beyond 0.1.1.

## 0.1.1 — 2026-08-26

Fixed: under zoneless change detection, opening the listbox focused a
still-hidden list — the signal write that removes `hidden` had not
reached the DOM when the focus microtask ran — so focus stayed on the
button and Escape (handled by the list, not the button) could not close
the picker. `ChangeDetectorRef.detectChanges()` now flushes before the
focus, the same fix the date-time-picker port recorded for paging
focus. Invisible to the TestBed suite (whose helpers flush detection);
caught by, and regression-guarded with, the example app's real-browser
Playwright theme-switching spec.

## 0.1.0 — 2026-07-30

First published release. Nothing earlier shipped, so the
accessibility hardening completed after the initial entry below is
part of 0.1.0 rather than a later version.

### Pointer-selection close is now part of the contract (2026-07-31)

#### Changed

- **Clicking an option is specified to close the listbox**, not just to
  select and apply. The behaviour was already correct — and is now
  asserted: the pointer test checks `aria-expanded="false"` and the
  list's `hidden` alongside the applied value. Only `Enter` promised the
  close before, and an untested asymmetry is one refactor away from
  becoming real: a selection that leaves `aria-expanded="true"` over a
  hidden list reports an open popup to assistive technology and makes
  every later click miss the options.

### Accessibility hardening (2026-07-29/30)

#### Changed

- **`Tab` from the open list no longer strands keyboard focus.** The
  handler hid the list while it had focus; the browser then moved focus
  to `<body>` and the default Tab restarted from the top of the
  document. Focus now goes to the trigger button first — without
  cancelling the key — so the default Tab proceeds from the picker's
  own position.
- **Typeahead follows the APG single-character rule.** A single
  character advances to the _next_ matching option, and repeating that
  character cycles through the matches; only a buffer of differing
  characters refines the match anchored on the active option.
  Previously a character that matched the active option went nowhere.

#### Added

- **`PageUp` / `PageDown`** move the active option by ten, clamped —
  an APG-optional key for long lists.

#### Fixed

- Opening with an empty option list no longer points
  `aria-activedescendant` at an id that does not exist.

### Initial entry — 2026-07-21

#### Added

- Initial release under this name. `ThemePicker` is an Angular 20
  headless theme loader: a single-glyph button (◑, U+25D1) that opens a
  WAI-ARIA APG listbox of themes, swaps `href` on a managed
  `<link rel="stylesheet" data-lily-theme-picker="{name}">` in
  `document.head`, and sets `data-theme="{slug}"` on the document root
  (or on a consumer-supplied `target`). Standalone, signal-based,
  `OnPush`, `@for` control flow, zero CSS.
- Initial selection resolves `value > storage > detection >
defaultValue > "light" > first theme`, with optional `localStorage`
  persistence via `storageKey` and optional `prefers-color-scheme`
  detection via `detectFromSystem`.
- Public surface: `ThemePicker` (selector `lily-theme-picker`),
  `ThemePickerIcon` (`ng-template[lilyThemePickerIcon]`),
  `nextThemePickerId`, `themeName`, `matchSystemTheme`,
  `normaliseThemesUrl`, `themeHref`, `CIRCLE_WITH_RIGHT_HALF_BLACK`,
  and the `ChildArgs` type.
- Class hooks: `.theme-picker`, `-button`, `-icon`, `-list`,
  `-option`. Every user-facing string is an input; the glyph is
  `aria-hidden` and the accessible name comes from `label`.

#### Renamed

- **Previously released in-tree as
  `lily-design-system-angular-theme-select`** (last in-tree version
  0.4.0). The package name, directory, component class, selector,
  marker directive, class hooks and the `data-lily-theme-picker`
  attribute all changed with it. The version resets to 0.1.0 because
  nothing has ever been published under the new name.
- The catalog component `theme-picker` in `components.tsv` is a
  different thing entirely and is untouched — removing that collision is
  why this rename happened.

The entries below record this package's history under its former name.

---

## Prior history — released in-tree as `lily-design-system-angular-theme-select`

These entries describe the package before the July 2026 rename. Their
version numbers were never published under the current name.

#### Unreleased (pre-rename)

#### Added (symmetry with locale-picker)

- **`themeName(theme)` is exported.** locale-picker has exported
  `localeName(code)` all along; theme-picker had no equivalent, so
  examples across the catalogs hand-duplicated its title-casing rule.
  `themeName("high-contrast")` returns `"High Contrast"`. The
  component's own `labelFor` now delegates to it, so there is exactly
  one implementation of the rule. `themeLabels` entries still override
  it.
- **`detectFromSystem` input and the exported `matchSystemTheme`
  helper**, mirroring locale-picker's `detectFromNavigator` /
  `matchNavigatorLanguage`. `matchSystemTheme(themes)` reads
  `matchMedia("(prefers-color-scheme: dark)")`, maps it to `"dark"` /
  `"light"`, and returns `""` when that slug is not in `themes` **or
  when `matchMedia` is unavailable** — the SSR guard, which also
  covers jsdom, since jsdom does not implement `matchMedia`.

  Detection slots into the resolution order in the same position
  navigator detection occupies for locale-picker:

  ```
  value > storage > detection > defaultValue > "light"/"en" > first
  ```

  It is a first-visit default, not an override: storage and an
  explicit `value` still win, and nothing runs unless
  `detectFromSystem` is set, so existing behaviour is unchanged.
  `examples/system-preference.component.ts` now uses the input
  instead of hand-rolling the media query.

#### Changed (BREAKING — the control is no longer a `<select>`)

- **`<select>` → icon button + WAI-ARIA APG listbox.** The rendered
  control is now a root `<div class="theme-picker">` containing a
  `<button class="theme-picker-button">` that toggles a
  `<ul class="theme-picker-list" role="listbox">` of
  `<li class="theme-picker-option" role="option">` children. The
  button carries `aria-haspopup="listbox"`, `aria-expanded`, and
  `aria-controls`; the listbox carries `aria-activedescendant` while
  open; each option carries `aria-selected` plus a `data-active`
  styling hook for the keyboard highlight. Nothing is inherited from
  a native control any more — the component owns every role, state,
  focus move, and keystroke.
- **A hidden `<input type="hidden">` carries the value**, so the
  control still participates in a surrounding `<form>` now that no
  native form control remains. It takes the `name` input, which
  _also_ still discriminates the managed
  `<link data-lily-theme-picker="{name}">`.
- **The `placeholder` input is removed.** There is no `<select>` left
  to pin an option in, so the "pinned placeholder keeps the control
  narrow" tradeoff introduced in 0.3.0 no longer exists. The
  `.theme-picker-placeholder` class hook and the `field-sizing`
  width recipe that served it are gone with it. Consumers passing
  `placeholder` must delete the binding.
- **Class hooks changed.** `theme-picker` now names the root `<div>`
  (and is where `className` lands). New: `theme-picker-button`,
  `theme-picker-icon`, `theme-picker-list`. `theme-picker-option`
  now names an `<li>`, not an `<option>`. Removed:
  `theme-picker-placeholder`. New state selectors:
  `[data-active]` (keyboard highlight) and `[aria-selected="true"]`
  (theme in effect) — different states, usually on different options.
- **The package now needs consumer positioning CSS.** The listbox is
  in normal document flow until styled, so it displaces page content
  when it opens. The package still ships zero CSS; the minimum recipe
  (`position: relative` on the root, `position: absolute` on the
  list) is in `docs/styling.md`.
- **New keyboard contract**, implemented by the component per the APG
  listbox pattern. On the button: `ArrowDown` / `Enter` / `Space`
  open with the selected option active; `ArrowUp` opens with the last
  option active; opening moves focus to the `<ul>`. On the listbox:
  `ArrowDown` / `ArrowUp` move the active option and **clamp** rather
  than wrap; `Home` / `End` jump to the ends; `Enter` / `Space`
  select, apply, close, and return focus to the button; `Escape`
  closes and refocuses without changing the value; `Tab` closes
  without stealing focus back; printable characters run a typeahead
  over the display **labels** with a 500 ms buffer reset. Clicking an
  option selects it; clicking outside or moving focus out closes.
- **Custom rendering is now a projected `<ng-template>` that replaces
  the button glyph** — it no longer renders options, and there is no
  per-option template. The component queries any projected template
  via `contentChild(TemplateRef)` and stamps it with the `ChildArgs`
  context `{ $implicit, value, open, labelFor }`. The previously
  documented "future option-projection slot" is not happening; the
  listbox stays component-owned so the ARIA contract cannot be
  broken by a consumer.
- Default option labels now title-case **each** hyphen-separated word
  and join with spaces (`"high-contrast"` → `"High Contrast"`),
  rather than upper-casing only the first character.

#### Added

- `ThemePickerIcon` — optional exported marker directive
  (`ng-template[lilyThemePickerIcon]`) giving typed `let-` variables
  for the icon template via `ngTemplateContextGuard`. Purely a
  type-checking aid; the component's query does not require it.
- `CIRCLE_WITH_RIGHT_HALF_BLACK` — the default button glyph, `◑`
  U+25D1 CIRCLE WITH RIGHT HALF BLACK (`&#9681;`), exported so
  consumers can reuse it without hardcoding the code point.
- `nextThemePickerId` — the per-instance id generator. An
  incrementing module counter rather than `Math.random()` /
  `Date.now()`, which is what makes the `id` / `aria-controls` /
  `aria-activedescendant` wiring stable across server and client
  renders.
- `ChildArgs` — type-only export describing the icon template's
  context.

#### Unchanged

Everything downstream of the selection: the managed `<link>` swap,
`data-theme` application, optional `localStorage` persistence, the
`themeChange` output, `[(value)]` two-way binding, initial-value
resolution (`value` > storage > `defaultValue` > `"light"` >
`themes[0]`), SSR safety, and the pure helpers `normaliseThemesUrl` /
`themeHref`.

#### Accessibility (docs)

`docs/accessibility.md` replaces the removed 0.3.0 placeholder
tradeoff with the three this change introduces, stated without spin:
an icon-only button depends entirely on `aria-label` for its
accessible name; a custom listbox has weaker and less consistent
assistive-technology support than a native `<select>`, which gets
platform behaviour (including the mobile picker) for free — a real
regression, not a neutral difference; and the glyph may render at an
odd weight, render as tofu, or be missing depending on platform font
coverage. The status-region pattern is retained and still the
default: the closed button shows only a glyph and never names the
active theme.

### 0.3.0 — 2026-07-20

#### Added

- `placeholder` input (optional, `string`). Sets the text of the new
  leading placeholder option. Defaults to the `label` value, so the
  package still emits no hardcoded user-facing string.
- `.theme-picker-placeholder` class hook on the placeholder option, and
  a width recipe (`field-sizing: content` + `max-width`) in
  `docs/styling.md`. The package still ships zero CSS.

#### Changed (BREAKING — DOM contract)

- The `<select>` now renders a leading
  `<option class="theme-picker-option theme-picker-placeholder" value="" selected>`
  before the theme options. **Option count is one greater than
  `themes.length`**, and the first option's `value` is `""`. Consumers
  asserting on option count or index will need to account for it.
- **The `<select>`'s own `value` no longer tracks the selection.** It
  stays pinned to the placeholder, so the closed control always reads
  the placeholder word rather than the active theme name — keeping the
  control as narrow as that word instead of as wide as the longest
  theme name. No real option carries a `selected` binding any more.
  Read the active theme from `[(value)]` or the `themeChange` output;
  reading `selectElement.value` now always yields `""`.
- Accessibility tradeoff, documented in `docs/accessibility.md`: the
  closed control no longer announces the active theme to screen-reader
  users. Consumers who need that should surface the active selection
  in visible text or a polite live region.

Downstream behaviour is otherwise unchanged: the managed `<link>`
swap, `data-theme` application, `localStorage` persistence,
`themeChange`, and initial-value resolution all behave exactly as
before, and `value` remains the two-way bindable source of truth.

#### Added (examples & docs)

- The compensating status region is now the **default pattern**, not a
  suggestion: the basic example and the `index.md` quick-start both ship
  a visible `<p class="theme-picker-status" aria-live="polite">` showing
  the active theme. `aria-live="polite"` announces mutations only, so it
  stays silent on first paint and speaks on each change.
  `docs/accessibility.md` reframes opting _out_ as the deliberate choice
  and keeps an explicit "what this does and does not fix" note — the
  region announces transitions, it does not restore combobox value
  semantics.

### 0.2.0 — 2026-07-03

#### Changed (BREAKING)

- Migrated from the radio-group "picker" rendering to a native
  `<select>` (landed in-tree 2026-06-17): the root element is now
  `<select class="theme-picker">` with one `<option class="theme-picker-option">`
  per choice, replacing the former `<fieldset role="radiogroup">` with
  `<input type="radio">` children. The package was renamed from the
  `*-picker` name to `*-select` accordingly.
- Class-hook contract changed: `theme-picker` now names the `<select>` root
  and `theme-picker-option` is the only sub-class; the radio/label sub-class
  hooks are gone.
- Keyboard interaction is the native `<select>` contract (Arrow keys,
  Home / End, first-letter typeahead) instead of radio-group cycling.
- Custom rendering (snippet / render prop / slot / template) now renders
  `<option>` elements inside the `<select>`.

#### Unchanged

- The behaviour contract: DOM application (`data-theme` + managed `<link>` swap), optional
  `localStorage` persistence, SSR safety, and the no-hardcoded-strings
  i18n rule are as in 0.1.0.

### 0.1.0 — 2026-06-05

Initial release.

#### Added

- `theme-picker.component.ts` — Angular 20 standalone component.
  Implements the full Svelte canonical contract:
  - Renders `<select class="theme-picker …" [attr.aria-label]="…"
[name]="…">` with one `<option class="theme-picker-option">`
    per theme slug.
  - Manages a single `<link rel="stylesheet"
data-lily-theme-picker="{name}">` in `document.head` and swaps
    its `href` on each apply.
  - Sets `data-theme="{slug}"` on the resolved target element
    (defaults to `document.documentElement`).
  - Optional `storageKey` persistence to `localStorage` with
    private-mode-safe try/catch.
  - Two-way binding via `[(value)]` (model signal).
  - `themeChange` output for post-apply side effects.
  - `className` input for the consumer's CSS hook on the root
    `<select>`.
- `index.ts` barrel re-exporting `ThemePicker`, `normaliseThemesUrl`,
  `themeHref`.
- `theme-picker.component.spec.ts` — vitest suite asserting every
  numbered acceptance criterion in `spec/index.md` §7 (13 items + extras).
- `spec/index.md` — spec-driven contract, version 0.1.0.
- `AGENTS/` subdirectory with `api.md`, `lifecycle.md`,
  `accessibility.md`, `testing.md`, `ssr.md`.
- `docs/` subdirectory with topic guides: `accessibility.md`,
  `custom-rendering.md`, `preloading.md`, `props-reference.md`,
  `recipes.md`, `ssr.md` (Analog notes), `styling.md`,
  `troubleshooting.md`.
- `examples/` subdirectory: `basic.component.ts`,
  `custom-labels.component.ts`, `custom-rendering.component.ts`,
  `lily-themes.component.ts`, `multiple-selects.component.ts`,
  `persistence.component.ts`, `preloaded.component.ts`,
  `system-preference.component.ts`, `two-way-binding.component.ts`,
  plus `analog-cookie/` with `app.component.ts`,
  `app.config.server.ts`, `tokens/initial-theme.ts`,
  `server/middleware/theme.ts`, `server/routes/api/theme.post.ts`.

#### Conventions

- Angular 20 standalone component, `OnPush`, `@for` control flow.
- Signal inputs (`input<T>()`, `input.required<T>()`), model signal
  for `value`, signal output for `themeChange`.
- Template-inline only (no `templateUrl`, `styles`, `styleUrls`).
- Template-cast pattern: `$any($event.target).value`.
- Zero runtime dependencies beyond `@angular/core` and
  `@angular/common`.
- SSR-safe: all DOM writes inside `effect()` and guarded by
  `typeof document !== "undefined"`.
- Tested under vitest + jsdom + `@angular/core/testing` `TestBed`.

#### Parity

This is a direct port of the Svelte canonical
`@lilydesignsystem/svelte-theme-picker` v0.1.0. The DOM contract,
managed-link discriminator, initial-value resolution, and apply
order match clause-for-clause.

#### Notes

- The `onChange` callback prop from the Svelte canonical maps to
  the `themeChange` Angular output. Use `(themeChange)="..."` in
  templates.
- The `children` snippet from Svelte does not yet have an Angular
  equivalent — content projection via `<ng-content>` and
  `@ContentChild(TemplateRef)` is planned. See
  `docs/custom-rendering.md`.
- The `class` consumer hook from Svelte maps to the `className`
  input in Angular (Angular has no implicit attribute
  fall-through).

[Unreleased]: https://github.com/lilydesignsystem/lily-design-system
[0.3.0]: https://github.com/lilydesignsystem/lily-design-system
[0.1.0]: https://github.com/lilydesignsystem/lily-design-system
