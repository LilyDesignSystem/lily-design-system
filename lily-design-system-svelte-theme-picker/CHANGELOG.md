# Changelog — ThemePicker (Svelte)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** the built files name each file they import in full (`./search-text.js`). Without the extension webpack and Node refused them; Vite did not (tasks.md P73-T2).

## 0.7.0 — 2026-12-16

- **Breaking:** `nextThemePickerId()` is removed (deprecated in the previous release). Ids come from `$props.id()`; pass `id` where a fixed one is needed (P87-T4).
- **Breaking:** the `svelte` peer is `^5.29.0` (was `^5.0.0`). The packages use `$props.id()` (5.20) and `{@attach}` (5.29), so an older Svelte 5 never worked; the range now says so (P87-T11).

## 0.6.1 — 2026-12-15

- **Docs:** styling says to position `.theme-picker` and take `.theme-picker-tooltip` and `.theme-picker-list` out of the layout; left in the flow, showing the tooltip widened the picker in a flex bar and moved the button from under the pointer before the click (reported 2026-12-15).
- **Fixed:** `ThemePicker`'s element ids come from `$props.id()`, so they are the same on the server and in the browser and hydrate. A module-level counter ran on across server requests while the browser started again at 1, breaking `id`, `aria-controls` and `aria-activedescendant` from the second request on (tasks.md P86-T1). The exported `next…Id()` function is deprecated and no longer used by the component.

## 0.6.0 — 2026-11-24

- **Behaviour change:** the theme cookie is off by default (tasks.md P41-T5c). With `cookieName` unset, a choice is kept in `localStorage` under `lily-{name}` and in no cookie; name one, such as `cookieName="lily-theme"`, to keep it in a first-party cookie too, for a server-rendered page. From 2026-11-16 both were on by default. An app that reads the `lily-theme` cookie on its server must now set `cookieName`.

## 0.5.0 — 2026-11-22

- **Order change:** the themes are listed in one list sorted by the name shown (`sortThemes`, default on; turn it off to keep the order given), compared with the page's language from `<html lang>`, so "NHS England (patients)" is under N.

## 0.4.0 — 2026-11-16

- Added `systemLabel` and `systemThemes`: a first option, value `"system"` (`SYSTEM_THEME`), that follows the device's
  `prefers-color-scheme` and switches with it, with the `theme-picker-option-system` class hook for the line below it
  (`<hr class="theme-picker-separator">` in the select variant). With `systemLabel` and nothing kept, the picker starts there.
- Added `cookieName`: the choice is kept in a first-party cookie (`Path=/`, `SameSite=Lax`, `Secure` on https, 400 days),
  read before `localStorage`, so a server can send the page in the right theme. New exports `readThemeCookie`, `themeCookie`,
  `THEME_COOKIE_MAX_AGE`, `resolveTheme`, `prefersDarkScheme`, `watchColorScheme`, `themeChoices`; the barrel now exports `themeName` and `matchSystemTheme` too.
- Storage and the cookie keep the choice, once per change of choice; `onChange` still fires once per applied theme, and now
  also receives the choice: `onChange(theme, choice)`.
- The helpers live in `theme-choice.ts`, copied from `shared/theme-choice.ts`, so every TypeScript port shares them.
- `examples/sveltekit-cookie/` uses `cookieName` and needs no endpoint.
- **Behaviour change:** the choice is now kept in both `localStorage` and the cookie by default, under `lily-{name}`
  (`lily-theme`). Pass `storageKey=""` or `cookieName=""` to turn one off. Neither is written on the first load, only
  when the choice changes (before, `storageKey` also wrote the starting value).

## 0.3.2 — 2026-11-06

- Depends on `svelte-headless` ^0.8.0.

## 0.3.1 — 2026-11-05

- Depends on `svelte-headless` ^0.7.0.

## 0.3.0 — 2026-10-16

- Added `open` (bindable), `onOpenChange` and `disabled`. `open` starts or drives the popup from outside (mounting open is not a change); `onOpenChange(open)` fires once for every change, by the user or from outside; `disabled` disables the button and closes an open popup.

## 0.2.0 — 2026-10-04

**Added: a hover/keyboard-focus tooltip on the icon button (minor, additive).**
A new `<div class="theme-picker-tooltip" role="tooltip" id="{baseId}-tooltip" hidden>`
sits right after the button, always in the DOM, holding the button's
existing `label` text (no new props, no new English text). It is shown
while the pointer is over the button or the tooltip, or while the button
has keyboard focus (`:focus-visible`); `Escape` dismisses it without
moving focus; it is never shown while the listbox is open. It is
deliberately not linked with `aria-describedby` (it duplicates the
`aria-label`). New class hook `.theme-picker-tooltip`; the 45 reference
themes already style it. Mirrors `search-picker`'s tooltip (§7.25–§7.30
there); this picker's clauses are §7.27–§7.32.

**Fix: the tooltip's `Escape` dismissal now works wherever focus is (WCAG 1.4.13).** It was bound to the button's keydown only, so a tooltip shown by pointer hover alone could not be dismissed. While the tooltip is visible a document `keydown` listener (added once, removed on hide/unmount; no `preventDefault`, no focus move) sets it dismissed. New clauses §7.33–§7.34.

## 0.1.2 — 2026-09-25

**Fix: dependency range on `@lilydesignsystem/svelte-headless` widened
from `^0.1.0` to `^0.2.0`.** 0.1.1 (below) started passing `baseClass`,
`as`, and `navigation="active-descendant"` to `Listbox`, and `IconButton`
similarly — props that only exist in `svelte-headless` 0.2.0. Because
`^0.1.0` never resolves to a 0.2.x release, every consumer installing
this package fresh got 0.1.x's `Listbox`, which does not recognise those
props and spreads them onto the rendered element as inert HTML
attributes (`baseclass="..."`, `as="ul"`, `navigation="..."`, ...)
instead of applying them. The practical symptom: the popup's intended
`class` (e.g. `theme-picker-list`) was never actually set, so a
consumer's positioning CSS (`position: absolute`, ...) never matched
anything, and the listbox rendered in normal document flow — pushing
the whole page down and sideways the instant it opened. No code change
here; the component's own implementation was already correct — only
the manifest was wrong.

## 0.1.1 — 2026-09-21

**Internal refactor: now depends on `@lilydesignsystem/svelte-headless`'s
`IconButton` and `Listbox` (new `navigation="active-descendant"` mode)
instead of hand-rolling their equivalents.** No change to the public
API, rendered markup (class names, ids, ARIA attributes), or keyboard
contract — the full existing test suite passes unchanged, run against
the refactored component with no test edits. See
`@lilydesignsystem/svelte-motion-picker`'s changelog (the pilot for
this migration) and the headless catalog's own CHANGELOG for the full
extension `Listbox`/`IconButton` gained to make it possible.

## 0.1.0 — 2026-09-16

**Package renamed: `lily-design-system-svelte-theme-picker` → `@lilydesignsystem/svelte-theme-picker`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-svelte-theme-picker`'s last published version (`0.2.0`);
its full changelog continues below, now read as history prior to the
rescope. The old unscoped name is deprecated on the registry (never
unpublished), pointing consumers here.

---

## 0.2.0 — 2026-09-16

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

## 0.1.1 — 2026-08-26

Metadata-only patch; no behaviour change. Ships the corrected package
metadata to the registry: the project SPDX license menu (`MIT OR
Apache-2.0 OR GPL-2.0-only OR GPL-3.0-only OR BSD-3-Clause`) replacing
the single-license field that contradicted the repository's
LICENSE.md, `repository`/`homepage`/`bugs` URLs, a named author, and a
description that says what the package does.

Also fixed: `@sveltejs/kit` was declared as a runtime dependency,
pulling a framework into every consumer's install tree — nothing
shipped imports it (only a type-only import in an example excluded
from the package). It is now a devDependency.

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

### Idempotent apply (2026-07-31)

#### Fixed

- **Applying the same theme twice is now a no-op**, so `onChange` fires
  once per changed value rather than once per apply. The apply effect
  can run for reasons other than a theme change; when it did, it
  re-invoked `onChange`, and a consumer whose callback writes reactive
  state re-entered the effect until Svelte abandoned updating the
  component (`effect_update_depth_exceeded`). The visible symptom was a
  picker frozen mid-open: internal state kept toggling, but the DOM
  stopped, so `aria-expanded` stayed `true` over a hidden list and every
  later click missed. Sibling catalogs (html, nunjucks, react) carried
  the same defect and take the same guard.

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

#### Changed (BREAKING)

- Renamed from `lily-design-system-svelte-theme-select`. Directory,
  component (`ThemePicker.svelte`), exported symbols (`ThemePicker`,
  `nextThemePickerId`), class hooks (`theme-picker`,
  `theme-picker-button`, `theme-picker-icon`, `theme-picker-list`,
  `theme-picker-option`, `theme-picker-option-label`,
  `theme-picker-placeholder`, `theme-picker-status`,
  `theme-picker-swatch`, `theme-picker-text`) and the managed-link
  data attribute (`data-lily-theme-picker`, `data-lily-theme-picker-value`)
  all carry the new name. The old `theme-picker` hook collided with the
  catalog component of the same name; that collision is now gone.
- A headless Svelte 5 theme picker: an icon button (`◑`) that opens a
  WAI-ARIA APG listbox, loads theme stylesheets at runtime from a
  developer-specified directory by swapping a managed
  `<link data-lily-theme-picker>`, and sets `data-theme` on the
  document root. Optional `localStorage` persistence, SSR-safe, ships
  no CSS.

#### Versioning

- Version reset to `0.1.0`. Nothing has been published under the name
  `@lilydesignsystem/svelte-theme-picker`, so continuing the old
  number line would imply releases that never existed under this name.

---

## Prior history — released in-tree as `lily-design-system-svelte-theme-select`

Previously released in-tree as `lily-design-system-svelte-theme-select`. Everything below happened
under that name. Identifiers in these entries (class hooks, symbols, data
attributes) have been updated to their current spellings so the document
reads coherently; the events they describe are unchanged.

#### Changed (BREAKING)

- **The control is no longer a native `<select>`.** It is now an icon
  button that opens a WAI-ARIA APG listbox. The root is a `<div
class="theme-picker">` containing a hidden input, a `<button
class="theme-picker-button">` showing the glyph `◑` (U+25D1 CIRCLE
  WITH RIGHT HALF BLACK, `&#9681;`), and a `<ul class="theme-picker-list"
role="listbox">` of `<li class="theme-picker-option" role="option">`
  children.
- **`placeholder` prop removed.** It existed in 0.3.0 to name the
  pinned option of the native `<select>`. There is no `<select>` and no
  pinned option, so the prop is gone; passing it now falls through
  `restProps` onto the root `<div>` as a stray attribute. This
  supersedes the whole 0.3.0 placeholder-pinning design.
- **`ChildArgs` changed shape, and `children` changed meaning.** It was
  `{ themes, value, setTheme, name, labelFor }` and rendered `<option>`
  elements. It is now `{ value, open, labelFor }` and **replaces the
  glyph inside the trigger button**. The listbox and its options are
  component-owned. Any consumer snippet rendering options must be
  rewritten.
- **Class hooks changed.** `theme-picker` now names the root `<div>`,
  not a `<select>`. Added: `theme-picker-button`, `theme-picker-icon`,
  `theme-picker-list`. Removed: `theme-picker-placeholder`.
  `theme-picker-option` survives but now names an `<li>`, not an
  `<option>`.
- **Keyboard interaction is implemented by the component**, not
  inherited from the platform. See `spec/index.md` §6.2 — button keys
  (`Enter` / `Space` / `ArrowDown` open, `ArrowUp` opens at the last
  option) and listbox keys (arrows clamp rather than wrap, `Home` /
  `End`, `Enter` / `Space` select-and-close, `Escape` closes without
  changing, `Tab` closes without stealing focus, 500 ms typeahead over
  the labels).
- **Consumers must now ship positioning CSS** for
  `.theme-picker-list`, including a `[hidden] { display: none }`
  reset. The package still ships zero CSS, so an unstyled listbox
  renders in normal flow and shifts the page when it opens. See
  `docs/styling.md`.
- The `field-sizing: content` width recipe is obsolete along with the
  `<select>` it sized.

#### Added

- `detectFromSystem` prop (boolean, default `false`) — resolves
  `prefers-color-scheme` to a supported theme on first visit. It sits
  below storage in the resolution order (`value > storage >
detectFromSystem > defaultValue > "light" > themes[0]`), matching the
  slot `detectFromNavigator` occupies in `locale-picker`.
- `matchSystemTheme(themes)` exported pure helper. Returns `"dark"` /
  `"light"` when that slug is in `themes`, and `""` when it is not or
  when `matchMedia` is unavailable (SSR, jsdom). Mirrors
  `matchNavigatorLanguage` in `locale-picker`.
- `themeName(theme)` exported pure helper — title-cases each
  hyphen-separated word (`"high-contrast"` → `"High Contrast"`). The
  internal `labelFor` delegates to it, so there is exactly one
  implementation, and examples no longer hand-duplicate the rule.
  Mirrors `localeName` in `locale-picker`.
- `CIRCLE_WITH_RIGHT_HALF_BLACK` glyph constant and
  `nextThemePickerId()` (an SSR-safe incrementing id generator).
- A hidden `<input type="hidden" name="{name}">` preserving form
  participation now that there is no native form control.

#### Changed (accessibility)

- **The 0.3.0 placeholder tradeoff is gone.** There is no pinned
  select, and the listbox marks the active option with
  `aria-selected="true"`, so the selection _is_ exposed to assistive
  technology.
- Three new tradeoffs are documented honestly in
  `docs/accessibility.md`: (a) an icon-only control's accessible name
  rests entirely on `aria-label`, with no visible-text fallback;
  (b) a hand-rolled listbox has weaker assistive-technology and mobile
  support than a native `<select>` — **for some audiences a native
  `<select>` is the better choice**, and the headless `ThemePicker`
  container upstream is one; (c) the glyph is a font-dependent
  character that may substitute, render as "tofu", or not render at
  all.
- The `.theme-picker-status` live region is still recommended, but for
  a different reason: it no longer compensates for missing semantics,
  it compensates for the _closed_ control showing only a glyph.

#### Unchanged

- Everything downstream: the managed `<link>` swap, `data-theme`,
  `localStorage` persistence, `onChange`, initial-value resolution
  (apart from the new detection step), SSR safety, and the
  `normaliseThemesUrl` / `themeHref` helpers.
- Still ships zero CSS, no fonts, no icons, no images.

#### Known gap

- `index.ts` does not yet re-export `themeName`, `matchSystemTheme`, or
  `CIRCLE_WITH_RIGHT_HALF_BLACK`; import them from
  `./ThemePicker.svelte` directly. Widening the barrel to match
  `locale-picker`'s is a pending follow-up.

### 0.3.0 — 2026-07-20

#### Changed (BREAKING)

- The closed `<select>` now always displays a placeholder word ("Theme")
  instead of the active theme name, so the control is only ever as wide
  as that word rather than as wide as the longest theme name. A leading
  `<option class="theme-picker-option theme-picker-placeholder" value="">`
  is always rendered, and the element's own selection snaps back to it
  after every change.
- DOM contract changes accordingly: the option count is now
  `themes.length + 1`, the first option's `value` is `""`, and the
  `<select>` element's own `value` no longer tracks the active theme —
  it stays `""`. Consumers reading `selectEl.value` must read the
  bindable `value` prop instead.
- Accessibility tradeoff: the active theme is no longer announced as the
  combobox value. See [docs/accessibility.md](./docs/accessibility.md)
  for how to surface it separately.

#### Added

- `placeholder` prop (optional, string, defaults to `label`) — the text
  of the placeholder option.

#### Unchanged

- `value` remains the single source of truth and stays two-way bindable;
  link swapping, `data-theme`, `localStorage` persistence, `onChange`,
  and initial-value resolution all behave exactly as before.
- Still ships zero CSS. The width recipe lives in
  [docs/styling.md](./docs/styling.md) and in the root `themes/`
  stylesheets.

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

Initial release. This is the **canonical reference implementation**
for Lily's theme select; the Vue, React, Angular, Blazor, Nunjucks,
and HTML ports port from this contract clause-for-clause.

#### Added

- `ThemePicker.svelte` — Svelte 5 component using runes throughout
  (`$props`, `$bindable`, `$effect`). Implements:
  - Renders a native `<select aria-label="…" name="…">` with one
    `<option>` per theme slug.
  - Manages a single `<link rel="stylesheet" data-lily-theme-picker="{name}">`
    in `document.head` and swaps its `href` on each apply.
  - Sets `data-theme="{slug}"` on the resolved target element
    (defaults to `document.documentElement`).
  - Optional `storageKey` persistence to `localStorage` with
    private-mode-safe try/catch.
  - Two-way binding via `bind:value` on a `$bindable("")` prop.
  - `onChange` callback for post-apply side effects.
  - `children` snippet for custom rendering with
    `{ themes, value, setTheme, name, labelFor }`.
- `index.ts` barrel re-exporting `default`, `ThemePicker`,
  `normaliseThemesUrl`, `themeHref`, and the `Props` + `ChildArgs`
  types.
- `ThemePicker.test.ts` — vitest suite asserting every numbered
  acceptance criterion in `spec/index.md` §7 (13 items + extras).
- `ThemePicker.stories.svelte` — Storybook story for the select.
- `spec/index.md` — spec-driven contract, version 0.1.0.
- `AGENTS.md` — fast-index pointer for AI agents.
- `AGENTS/` subdirectory with `api.md`, `lifecycle.md`,
  `accessibility.md`, `testing.md`, `ssr.md`.
- `docs/` subdirectory with topic guides: `accessibility.md`,
  `custom-rendering.md`, `preloading.md`, `props-reference.md`,
  `recipes.md`, `ssr.md`, `styling.md`, `troubleshooting.md`.
- `examples/` subdirectory: `basic.svelte`, `custom-labels.svelte`,
  `custom-rendering.svelte`, `lily-themes.svelte`,
  `multiple-selects.svelte`, `persistence.svelte`,
  `preloaded.svelte`, `system-preference.svelte`,
  `two-way-binding.svelte`, plus a `sveltekit-cookie/` directory
  with `hooks.server.ts`, `app.html.snippet`, `+layout.server.ts`,
  `+layout.svelte`, `+page.svelte`, `api+server.ts`, `README.md`.

#### Conventions

- **Svelte 5 runes** throughout. No legacy `export let`, no `$:`,
  no `createEventDispatcher`.
- **TypeScript** on the public surface. `Props` and `ChildArgs`
  exported from a `<script lang="ts" module>` block.
- **Zero runtime dependencies** beyond `svelte`.
- **SSR-safe** — all DOM writes inside `$effect`.
- **No `<style>` block** — consumer styles the `theme-picker` class
  hook.
- **Tested** under vitest + jsdom + `@testing-library/svelte`.

#### Notes

- The canonical reference catalog for the framework-helper layer.
  Vue, React, Angular, Blazor, Nunjucks, and HTML ports adopt this
  contract; differences are documented in each port's CHANGELOG.
- The `onChange` callback prop maps to a Vue event, a React
  `onChange` prop, an Angular `(change)` output, etc.
- The `children` snippet maps to a Vue default scoped slot, a React
  `children` render prop, an Angular `*ngTemplateOutlet`-based
  pattern, etc.

[Unreleased]: https://github.com/lilydesignsystem/lily-design-system
[0.3.0]: https://github.com/lilydesignsystem/lily-design-system
[0.1.0]: https://github.com/lilydesignsystem/lily-design-system
