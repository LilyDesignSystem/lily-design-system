# Changelog — ThemePicker (Nunjucks)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

## 0.7.0 — 2026-12-16

- Released to npm `latest` with the changes made in `lily-design-system-nunjucks-theme-picker/` since 0.6.0; see the monorepo history for this directory.

## 0.6.0 — 2026-11-24

- **Behaviour change:** the theme cookie is off by default (tasks.md P41-T5c). With `cookieName` unset, a choice is kept in `localStorage` under `lily-{name}` and in no cookie; name one, such as `cookieName="lily-theme"`, to keep it in a first-party cookie too, for a server-rendered page. From 2026-11-16 both were on by default. An app that reads the `lily-theme` cookie on its server must now set `cookieName`.

## 0.5.0 — 2026-11-21

- `fallbackLabels`: a label per slug used when `themeLabels` has none, before the title-cased slug. A template cannot merge
  two objects, so `picker-bar` passes its default labels ("IBM Carbon") here and the consumer's `themeLabels` still win.

## 0.4.0 — 2026-11-16

- **Behaviour change:** the choice is kept in both `localStorage` and the cookie by default, under `lily-{name}`
  (`lily-theme`); an empty option turns one off. Neither is written on the first load, only when the choice changes.
- "Follow this device" and the theme cookie, ported from the Svelte reference. Macro options: `systemLabel`, `systemThemes` and `cookieName`; the macro renders the `"system"` option and marks it selected when nothing else is given, and a server passes the cookie back as `value`. `onChange(theme, choice)`.
- The change callback also receives the choice, `"system"` or the slug.
- New exports from `theme-choice.ts` (copied from `shared/`): `SYSTEM_THEME`, `resolveTheme`, `readThemeCookie`,
  `themeCookie`, `THEME_COOKIE_MAX_AGE` and the rest.

## 0.3.0 — 2026-10-16

- Added macro params `open` and `disabled`, client option `onOpenChange`, a bubbling `openchange` event and the client methods `isOpen()`, `setOpen(next)` and `setDisabled(next)`, ported from the Svelte package's `open`, `onOpenChange` and `disabled` (spec "Open state and disabled"). A popup rendered open starts open (and is not reported); `setOpen` changes it from outside without moving focus; `disabled` disables the button and closes an open popup.

## 0.2.0 — 2026-10-04

**Added: picker tooltip (minor, additive).** The macro now renders `<div class="theme-picker-tooltip" role="tooltip" id="{id}-tooltip" hidden>{label}</div>` as a sibling right after the icon button — the button's existing `label`, no new macro argument, no new English text, deliberately not linked with `aria-describedby`. The client wires it: shown on pointer hover (over the button or the tooltip itself) or keyboard focus (`:focus-visible`); `Escape` on the button dismisses it without moving focus; never shown while the popup is open; idempotent across repeated init. New class hook `.theme-picker-tooltip`; theme CSS for it already ships in `themes/`. Ports the canonical Svelte change.

**Fixed: tooltip Escape now works wherever focus is.** While the tooltip is visible, `client.js` listens for `Escape` on the document (added only while visible, removed on hide, `destroy()` and re-init), so a tooltip shown by pointer hover alone with focus elsewhere can be dismissed (WCAG 1.4.13). It never calls `preventDefault`/`stopPropagation` and never moves focus.

## 0.1.1 — 2026-09-21

**Internal refactor: keyboard/typeahead logic now comes from the new
`@lilydesignsystem/nunjucks-listbox-behavior` shared module instead of
being hand-rolled here.** No change to the public API, rendered
markup, or keyboard contract — the existing test suite passes
unchanged. Porting the same headless-composition refactor already
done for the other seven catalogs; the real duplication problem in
this one was six `*.client.js` files each hand-rolling the same
~150-line APG listbox implementation with no shared module to point
them at.

## 0.1.0 — 2026-09-16

**Package renamed: `lily-design-system-nunjucks-theme-picker` → `@lilydesignsystem/nunjucks-theme-picker`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-nunjucks-theme-picker`'s last published version (`0.2.0`);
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
  once per changed value rather than once per apply. `setTheme` on the
  returned controller is the apply function itself, so a consumer that
  mirrored the value back from `onChange` re-entered it without limit.
  Ported from the canonical Svelte helper, which had the same defect
  through its reactive effect.

### Accessibility hardening (2026-07-29/30)

Accessibility hardening, ported from the canonical Svelte helper.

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

First release under the name `@lilydesignsystem/nunjucks-theme-picker`.
The package was renamed from `lily-design-system-nunjucks-theme-select`;
because no release has ever been published under the new name, the
version restarts at 0.1.0 rather than continuing the old 0.4.0 line.

The rename also retires a real collision: `theme-picker` is the slug of
a catalog component in `components.tsv`, and the helper shared its
`.theme-picker` class hook while being a completely different control.
`theme-picker` is unambiguous.

#### The package as it stands

- **`theme-picker.njk`** — the `themePicker(opts)` macro. Renders a
  `<div class="theme-picker">` root containing a hidden `<input>`, a
  glyph-only `<button class="theme-picker-button">` (U+25D1), and a
  `<ul class="theme-picker-list" role="listbox" hidden>` of
  `<li class="theme-picker-option" role="option">`. Ids default to
  `theme-picker-{name}`; every server-rendered instance marks exactly
  one option `aria-selected="true"`.
- **`theme-picker.client.js`** — the runtime. Owns open/close, focus,
  the keyboard contract, `localStorage` persistence, system
  colour-scheme detection, and swapping the managed
  `<link data-lily-theme-picker="{name}">`. Exports
  `initThemePicker`, `autoInit`, `themeName`, `matchSystemTheme`,
  `normaliseThemesUrl`, `themeHref`, and
  `CIRCLE_WITH_RIGHT_HALF_BLACK`.
- **DOM hooks** — `data-lily-theme-picker-root`, `-name`, `-themes-url`,
  `-extension`, `-storage-key`, `-default-value`, `-detect-from-system`,
  `-value`, `-input`, `-button`, `-list`.
- **`theme-picker.test.ts`** — 61 vitest cases mapped onto the clauses
  of `spec/index.md`.

---

## Prior history — released in-tree as `lily-design-system-nunjucks-theme-select`

The entries below record this package's development under its
former name. Nothing was ever published under the
`@lilydesignsystem/nunjucks-theme-picker` name before 0.1.0 above,
so these version numbers do not describe releases of the current
package. They are kept because the DOM contract, keyboard
behaviour and breaking changes they describe are still the ones
in force.

### Unreleased

- `variant="select"` renders a native `<select>` instead of the icon button and listbox (RFC 3 prototype, ported from
  the Svelte reference 2026-10-30). Opt-in; the default is unchanged. See `spec/index.md`, "Native select variant".

#### Added

- A one-time `console.warn` when `value` and a stored theme disagree,
  naming both and the version the precedence reversed in. The order flip
  below is otherwise silent for exactly the consumers it affects — those
  setting both `value` and `storageKey` — so it is surfaced at runtime
  rather than left to be discovered. No warning when the two agree, when
  only one is set, or on any other path.

#### Changed (BREAKING — initial-value resolution order)

- **`opts.value` now beats `localStorage`.** The initial-theme
  resolution order changes from

  ```
  storage > value > defaultValue > "light" > first
  ```

  to

  ```
  value > storage > system detection > defaultValue > "light" > first
  ```

  **Who is affected.** Any consumer that passes `opts.value` _and_
  sets `storageKey`. If you set only one of the two, nothing changes
  for you.

  **What was wrong.** `opts.value` is how a Nunjucks consumer passes a
  theme they already resolved on the server — from a cookie, a
  session, a signed-in user's stored preference. That is precisely the
  case this catalog exists to serve. Storage-first silently overrode
  it with whatever was left in `localStorage`, so a user who changed
  their theme on another device, or whose account preference was
  updated server-side, got the stale local value and the consumer had
  no way to win short of clearing storage themselves. Every other Lily
  helper — the canonical Svelte one, and every locale-picker in every
  catalog — already resolved value-first; nunjucks-theme-picker was
  the lone outlier.

  **Migration.** If you relied on storage outranking a passed value,
  make it explicit at the call site: read `localStorage` in your own
  page script and pass the result as `opts.value`. Consumers who set
  `storageKey` and pass no `opts.value` need no change — storage is
  still the next input consulted, so a returning visitor with a saved
  choice and no server-resolved theme lands exactly where they did
  before.

  The old rationale in `AGENTS/lifecycle.md` ("a user who picked dark
  two weeks ago should land on dark today") has been rewritten rather
  than left contradicting the code.

#### Changed (BREAKING — DOM contract)

- **The control is no longer a native `<select>`.** It is now an icon
  `<button>` that opens a `<ul role="listbox">`. The root element
  changes from a `<select>` to a
  `<div>`, both carrying the `theme-picker` hook. Every consumer selector, test, and
  stylesheet that assumed a `<select>` / `<option>` DOM must be
  updated.
- **`placeholder` opt removed.** This supersedes the 0.3.0
  placeholder-pinning work: there is no `<select>` left to pin, and
  the closed control now shows a glyph rather than a word. The
  `.theme-picker-placeholder` class hook is removed with it.
- The `name` opt now names a hidden `<input>` inside the root rather
  than the `<select>` itself. It still discriminates the managed
  `<link data-lily-theme-picker="{name}">`, and it is now also the
  default id prefix.
- The `{% call %}` block body now replaces the button's **glyph**
  rather than the control's options.

#### Added

- `themeName(slug)` export on `theme-picker.client.js`:
  `"high-contrast"` → `"High Contrast"`. Mirrors locale-picker's
  `localeName(code)`, and replaces the title-casing rule that examples
  across the catalogs had been hand-duplicating. The macro applies the
  same rule in template syntax — a Nunjucks macro cannot call into the
  client module — and a test asserts the two agree for every slug.
- `detectFromSystem` opt (boolean, default `false`) plus the
  `matchSystemTheme(themes)` export. Mirrors locale-picker's
  `detectFromNavigator` / `matchNavigatorLanguage`. Reads
  `matchMedia("(prefers-color-scheme: dark)")`, maps to `"dark"` /
  `"light"`, and returns `""` when that slug is not among the rendered
  options or when `matchMedia` is unavailable. It resolves in the
  client only — there is no `matchMedia` at Nunjucks render time — so
  the macro emits `data-lily-theme-picker-detect-from-system` and its
  server-rendered `aria-selected` continues to resolve from
  `value or defaultValue or "light" or themes[0]`. See spec §5.8.
- Icon button rendering U+25D1 CIRCLE WITH RIGHT HALF BLACK
  (`&#9681;`) inside an `aria-hidden="true"` span, named solely by
  `aria-label`.
- Full WAI-ARIA APG listbox keyboard contract in
  `theme-picker.client.js`: `ArrowDown` / `Enter` / `Space` open (
  `ArrowUp` opens on the last option); arrows move the active option
  and clamp without wrapping; `Home` / `End` jump; `Enter` / `Space`
  select, apply, close, and return focus; `Escape` closes without
  changing the value; `Tab` closes without stealing focus back;
  printable characters run a typeahead over the labels with a 500 ms
  buffer reset. Click-to-select, click-outside-to-close, and
  focus-out-to-close are wired too.
- Hidden `<input type="hidden" name="{name}">`, pre-filled
  server-side, preserving form participation.
- `id` opt (optional, string): id prefix for the listbox
  (`{id}-list`) and its options (`{id}-option-{i}`). Defaults to
  `theme-picker-{name}`. Ids are deterministic and SSR-safe — no
  `Math.random`, no `Date.now`. Pass an explicit `id` when two
  instances share a `name`.
- `CIRCLE_WITH_RIGHT_HALF_BLACK` export from the client module.
- New class hooks: `.theme-picker-button`, `.theme-picker-icon`,
  `.theme-picker-list`, `.theme-picker-option`, plus the
  `[data-active]` and `[aria-selected]` state hooks. Positioning CSS
  for the listbox is the consumer's job; the package ships none. See
  [docs/styling.md](./docs/styling.md).
- Server-side selected resolution: the macro marks exactly one option
  `aria-selected="true"` (`value or defaultValue or "light" or
themes[0]`) and pre-fills the hidden input to match.

#### Regression (documented, not fixed)

- **The control does not work without JavaScript.** The button has no
  handler and the listbox renders `hidden`, so with JS disabled there
  is no way to change the theme. The previous native `<select>` was
  fully operable with no JS. The only surviving no-JS affordance is
  the pre-filled hidden input, which lets a form submit carry a theme.
  Stated plainly in [docs/ssr.md](./docs/ssr.md); consumers who need
  no-JS operability should use the headless catalog's plain
  `theme-picker` `<select>` container instead.

#### Unchanged

- `data-lily-theme-picker-value` remains the sole channel by which
  `opts.value` reaches the client, and still prevents a pre-hydration
  flash.
- `data-theme` application, the managed `<link>` swap, `localStorage`
  persistence, `onChange`, initial-value resolution order, SSR safety,
  and the exported pure helpers `normaliseThemesUrl` / `themeHref`.
- `initThemePicker(root, opts?)` and `autoInit(opts?)` keep their
  signatures and still return `{setTheme, destroy}`. `destroy()` now
  also detaches the `document` click listener.

#### Documentation

- `docs/accessibility.md` rewritten. The 0.3.0 placeholder tradeoff is
  gone; three new tradeoffs are stated honestly: the accessible name
  rests entirely on `aria-label`, a custom listbox has weaker AT
  support than a native `<select>`, and the glyph may render
  differently or be missing depending on platform fonts. The
  status-region guidance is kept — the closed button shows only a
  glyph, so it matters more than before.

### 0.3.0 — 2026-07-20

#### Changed (BREAKING — DOM contract)

- The `<select>` now always displays a component-owned placeholder
  option, so the closed control reads the literal placeholder word
  ("Theme") instead of the active theme's name. This keeps the
  control's width constant regardless of theme-name length.
- The macro renders a new leading
  `<option class="theme-picker-option theme-picker-placeholder"
value="" selected>` as the FIRST child of the `<select>`. **Option
  count is now `themes.length + 1`** and the first option value is
  `""`. Consumers asserting on option count or index will need to
  account for it.
- **The `<select>`'s own `value` no longer tracks the selection.**
  The client snaps `select.value` back to `""` after every apply. A
  consumer `change` listener reading `event.target.value` now sees
  `""`; use the `onChange(slug)` callback or read `data-theme` from
  the target instead.

#### Added

- `placeholder` macro opt (optional, string): text of the placeholder
  option. Defaults to `label`, so no hardcoded user-facing string is
  ever emitted. Supply it when you want a long descriptive
  `aria-label` but a short visible word.
- `.theme-picker-placeholder` class hook, plus a width recipe
  (`field-sizing: content` / `max-width`) in
  [docs/styling.md](./docs/styling.md).

#### Unchanged

- `data-theme` application, the managed `<link>` swap, `localStorage`
  persistence, `onChange`, initial-value resolution, and SSR safety
  all behave exactly as before.

#### Accessibility note

- Because the closed control always reads the placeholder, a
  screen-reader user no longer hears the active theme announced as the
  combobox value. Consumers who need that should surface the active
  theme in visible text or a polite live region — see
  [docs/accessibility.md](./docs/accessibility.md).

#### Added (examples & docs)

- The compensating status region is now the **default pattern**, not a
  suggestion: the basic example and the `index.md` quick-start both ship
  a visible `<p class="theme-picker-status" aria-live="polite">` wired
  through the existing `autoInit({ onChange })` callback.
  `docs/accessibility.md` reframes opting _out_ as the deliberate choice
  and keeps an explicit note that focusing the closed control still
  announces only the placeholder.

#### Fixed

- Pre-hydration flash. The macro previously signalled `opts.value` by
  server-rendering `selected` on the matching real option; the browser
  honoured that over the placeholder, so the real theme name flashed
  before the client snapped it back. The initial value now travels as a
  `data-lily-theme-picker-value` attribute on the `<select>` root
  (emitted only when `opts.value` is set), and the placeholder is the
  only `selected` option in the server-rendered HTML. Initial-value
  resolution order is unchanged.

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

- `theme-picker.njk` — Nunjucks 3 macro emitting a native
  `<select class="theme-picker">` with one
  `<option class="theme-picker-option">` per theme slug. Single
  `opts` parameter; required keys are `label`, `themesUrl`, `themes`.
  Renders deterministic markup with `data-lily-theme-picker-*`
  configuration attributes for the client.js to read.
- `theme-picker.client.js` — vanilla ES module owning the runtime
  lifecycle:
  - `initThemePicker(root, opts)` — wires one `<select>`; returns a
    `{setTheme, destroy}` controller.
  - `autoInit(opts)` — finds every
    `[data-lily-theme-picker-root]` on the page and wires it.
  - `normaliseThemesUrl(url)` and
    `themeHref(url, slug, extension)` — pure URL helpers.
  - Manages a single
    `<link rel="stylesheet" data-lily-theme-picker="{name}">` in
    `document.head` and swaps its `href` on each apply.
  - Sets `data-theme="{slug}"` on the resolved target element
    (defaults to `document.documentElement`).
  - Optional `storageKey` persistence to `localStorage` with
    private-mode-safe try/catch.
  - `onChange(slug)` callback for post-apply side effects.
- `theme-picker.test.ts` — vitest suite asserting every numbered
  acceptance criterion in `spec/index.md` §7 (13 items + extras).
- `spec/index.md` — spec-driven contract, version 0.1.0.
- `AGENTS/` subdirectory with `api.md`, `lifecycle.md`,
  `accessibility.md`, `testing.md`, `ssr.md`.
- `docs/` subdirectory with topic guides:
  - `accessibility.md`
  - `custom-rendering.md`
  - `preloading.md`
  - `macro-opts-reference.md`
  - `recipes.md`
  - `ssr.md` (Eleventy / Express / Workers notes)
  - `styling.md`
  - `troubleshooting.md`
- `examples/` subdirectory:
  - `01-basic.njk`
  - `02-custom-labels.njk`
  - `03-multiple-selects.njk`
  - `04-persistence.njk`
  - `05-preloaded.njk`
  - `06-system-preference.njk`
  - `07-two-way-binding.njk`
  - `08-lily-themes.njk`
  - `09-custom-rendering.njk` (with companion
    `themePickerCustom.njk`)
  - `eleventy-cookie/` end-to-end recipe with
    `_includes/base.njk`, `_data/site.js`, `index.njk`,
    `functions/_middleware.js`, `functions/api/theme.js`.

#### Conventions

- Nunjucks 3 macro syntax with a single `opts` parameter object.
- camelCase macro name (`themePicker`); kebab-case file path
  (`theme-picker.njk`) and CSS class (`theme-picker`).
- Companion ES-module runtime, framework-agnostic.
- Zero runtime dependencies beyond `nunjucks` server-side and DOM
  APIs client-side.
- SSR-safe: the macro is pure; the client.js guards every DOM
  access behind `typeof document !== "undefined"`.
- Tested under vitest + jsdom; macro rendered via
  `nunjucks.renderString`.

#### Parity

This is a direct port of the Svelte canonical
`@lilydesignsystem/svelte-theme-picker` v0.1.0 and the Vue port
`@lilydesignsystem/vue-theme-picker` v0.1.0. The DOM contract,
managed-link discriminator, initial-value resolution, and apply
order match clause-for-clause.

#### Notes

- The `onChange` callback prop from the Svelte canonical maps to
  the `onChange` field on the client.js init opts.
- The `children` snippet from Svelte (and the default scoped slot
  from Vue) maps to the Nunjucks `{% call %}` caller block. The
  shipped macro does not currently inspect `caller`; see
  [`docs/custom-rendering.md`](./docs/custom-rendering.md) for the
  fork pattern.
