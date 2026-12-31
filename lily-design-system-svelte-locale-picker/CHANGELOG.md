# Changelog — LocalePicker (Svelte)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** the built files name each file they import in full (`./search-text.js`). Without the extension webpack and Node refused them; Vite did not (tasks.md P73-T2).

## 0.5.0 — 2026-12-16

- **Breaking:** `nextLocalePickerId()` is removed (deprecated in the previous release). Ids come from `$props.id()`; pass `id` where a fixed one is needed (P87-T4).
- **Breaking:** the `svelte` peer is `^5.29.0` (was `^5.0.0`). The packages use `$props.id()` (5.20) and `{@attach}` (5.29), so an older Svelte 5 never worked; the range now says so (P87-T11).

## 0.4.1 — 2026-12-15

- **Docs:** styling says to position `.locale-picker` and take `.locale-picker-tooltip` and `.locale-picker-list` out of the layout; left in the flow, showing the tooltip widened the picker in a flex bar and moved the button from under the pointer before the click (reported 2026-12-15).
- **Fixed:** `LocalePicker`'s element ids come from `$props.id()`, so they are the same on the server and in the browser and hydrate. A module-level counter ran on across server requests while the browser started again at 1, breaking `id`, `aria-controls` and `aria-activedescendant` from the second request on (tasks.md P86-T1). The exported `next…Id()` function is deprecated and no longer used by the component.

## 0.4.0 — 2026-12-08

- **Behaviour change (tasks.md P48-T14b):** with `storageKey`, the starting value is no longer written to `localStorage`: nothing
  is stored on a first visit until the person chooses, as the theme picker already does. A stored choice is still restored.
- Licence: OGL-UK-3.0 and CC-BY-SA-4.0 join the licences you may choose from.

## 0.3.3 — 2026-11-06

- Depends on `svelte-headless` ^0.8.0.

## 0.3.2 — 2026-11-05

- Depends on `svelte-headless` ^0.7.0.

## 0.3.0 — 2026-10-16

- Added `open` (bindable), `onOpenChange` and `disabled`. `open` starts or drives the popup from outside (mounting open is not a change); `onOpenChange(open)` fires once for every change, by the user or from outside; `disabled` disables the button and closes an open popup.

## 0.2.0 — 2026-10-04

**Added: a hover/keyboard-focus tooltip on the icon button (minor, additive).**
A new `<div class="locale-picker-tooltip" role="tooltip" id="{baseId}-tooltip" hidden>`
sits right after the button, always in the DOM, holding the button's
existing `label` text (no new props, no new English text). It is shown
while the pointer is over the button or the tooltip, or while the button
has keyboard focus (`:focus-visible`); `Escape` dismisses it without
moving focus; it is never shown while the listbox is open. It is
deliberately not linked with `aria-describedby` (it duplicates the
`aria-label`). New class hook `.locale-picker-tooltip`; the 45 reference
themes already style it. Mirrors `search-picker`'s tooltip (§7.25–§7.30
there); this picker's clauses are §7.35–§7.40.

**Fix: the tooltip's `Escape` dismissal now works wherever focus is (WCAG 1.4.13).** It was bound to the button's keydown only, so a tooltip shown by pointer hover alone could not be dismissed. While the tooltip is visible a document `keydown` listener (added once, removed on hide/unmount; no `preventDefault`, no focus move) sets it dismissed. New clauses §7.41–§7.42.

## 0.1.3 — 2026-10-01

**Icon: the default globe now follows
[Wikimedia Commons' Globe_icon.svg](https://commons.wikimedia.org/wiki/File:Globe_icon.svg).**
The old single-ellipse meridian plus equator is replaced by a full
graticule — equator, central meridian, two curved meridians, two curved
parallels — scaled onto the same `viewBox="0 0 16 16"`, `r="6"` circle
as the other page-header icons. The graticule path carries
`stroke-width="1.1"` under the circle's inherited `1.6`, keeping the
source icon's outline-to-interior weight ratio (26:18); at 1.6
throughout, six interior lines fill in at 1.05rem. Still one
`<circle>`, still `aria-hidden`, still replaced wholesale by
`children`. No API change.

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
`class` (e.g. `locale-picker-list`) was never actually set, so a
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

**Package renamed: `lily-design-system-svelte-locale-picker` → `@lilydesignsystem/svelte-locale-picker`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-svelte-locale-picker`'s last published version (`0.2.0`);
its full changelog continues below, now read as history prior to the
rescope. The old unscoped name is deprecated on the registry (never
unpublished), pointing consumers here.

---

## 0.2.0 — 2026-09-16

### Changed (BREAKING)

- **Default icon changed from a Unicode glyph to a bundled SVG.** The
  button's `locale-picker-icon` now renders an inline
  `<svg viewBox="0 0 16 16" aria-hidden="true">` (globe (outline circle, equator, one meridian) design,
  `stroke="currentColor"`, `stroke-width="1.6"`, round caps/joins,
  explicit `width="1.05rem" height="1.05rem"`) instead of a text glyph
  in a `<span>`. Renders identically on every platform and font stack —
  no colour-emoji fallback risk (the globe could render as a blue colour emoji without VS15), no per-glyph optical-scale correction to maintain (the
  45 root `themes/*.css` files' `--lily-picker-icon-scale` rule is
  dropped for this icon; an SVG's ink fills its own `viewBox` by
  construction). The exported glyph constant **`GLOBE_WITH_MERIDIANS`**
  (🌐 U+1F310 + U+FE0E) is **removed, not renamed** — there is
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

- **Applying the same locale twice is now a no-op**, so `onChange` fires
  once per changed value rather than once per apply. The apply effect
  can run for reasons other than a locale change; when it did, it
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

#### Changed (labels)

- **Default option labels are endonyms** — each language named in
  itself, "Cymraeg" not "Welsh" — via the new exported
  `localeEndonym()` (`Intl.DisplayNames` asked _in that language_,
  deterministic, no `navigator` dependency). The English table in
  `locales.ts` becomes a fallback for runtimes without the data. The
  user who needs a language menu is the one who cannot read the page's
  language, and the exonym means nothing to them.
- **`lang` on an option is now a claim we can stand behind.** It is set
  only when the label is the derived endonym. Previously every option
  carried `lang` while showing an English label, sending screen-reader
  speech engines to the wrong voice — the English word "Arabic" read
  out by an Arabic synthesizer.

### Initial entry — 2026-07-21

#### Changed (BREAKING)

- Renamed from `lily-design-system-svelte-locale-select`. Directory,
  component (`LocalePicker.svelte`), exported symbols (`LocalePicker`,
  `nextLocalePickerId`) and class hooks (`locale-picker`,
  `locale-picker-button`, `locale-picker-icon`, `locale-picker-list`,
  `locale-picker-option`, `locale-picker-option-label`,
  `locale-picker-placeholder`, `locale-picker-status`,
  `locale-picker-text`) all carry the new name.
- A headless Svelte 5 locale picker: an icon button that opens a
  WAI-ARIA APG listbox and applies the chosen locale to the document
  root via `lang` (BCP 47, hyphenated) and `dir` (auto-detected per
  script). Optional `localStorage` persistence and `navigator.languages`
  detection. Translates nothing; ships no CSS.

#### Versioning

- Version reset to `0.1.0`. Nothing has been published under the name
  `@lilydesignsystem/svelte-locale-picker`, so continuing the old
  number line would imply releases that never existed under this name.

---

## Prior history — released in-tree as `lily-design-system-svelte-locale-select`

Previously released in-tree as `lily-design-system-svelte-locale-select`. Everything below happened
under that name. Identifiers in these entries (class hooks, symbols, data
attributes) have been updated to their current spellings so the document
reads coherently; the events they describe are unchanged.

### Unreleased

#### Changed (BREAKING)

- **The control is no longer a native `<select>`.** It is now an icon
  button that opens a WAI-ARIA APG listbox. The root is a `<div
class="locale-picker">` containing a hidden input, a `<button
class="locale-picker-button">` showing a globe glyph, and a `<ul
class="locale-picker-list" role="listbox">` of `<li
class="locale-picker-option" role="option">` children.
- **`placeholder` prop removed.** It existed in 0.3.0 to name the
  pinned option of the native `<select>`. There is no `<select>` and no
  pinned option, so the prop is gone; passing it now falls through
  `restProps` onto the root `<div>` as a stray attribute. This
  supersedes the whole 0.3.0 placeholder-pinning design.
- **`ChildArgs` changed shape, and `children` changed meaning.** It was
  `{ locales, value, setLocale, name, labelFor, tagFor, isRtl }` and
  rendered `<option>` elements. It is now `{ value, open, labelFor }`
  and **replaces the glyph inside the trigger button**. The listbox and
  its options are component-owned. `tagFor` and `isRtl` live on as the
  exported pure helpers `bcp47LocaleTag` and `isRtlLocale`.

  This removes a capability, not just an API: the snippet's output now
  lives inside a `<button>`, so the radio-group, button-group, custom
  `<select>`, and `<datalist>`-combobox patterns the old examples built
  are no longer possible. Consumers wanting those read `value` and
  drive their own controls.

- **Class hooks changed.** `locale-picker` now names the root `<div>`,
  not a `<select>`. Added: `locale-picker-button`,
  `locale-picker-icon`, `locale-picker-list`. Removed:
  `locale-picker-placeholder`. `locale-picker-option` survives but now
  names an `<li>`, not an `<option>`.
- **Keyboard interaction is implemented by the component**, not
  inherited from the platform. See `spec/index.md` §6.2 — button keys
  (`Enter` / `Space` / `ArrowDown` open, `ArrowUp` opens at the last
  option) and listbox keys (arrows clamp rather than wrap, `Home` /
  `End`, `Enter` / `Space` select-and-close, `Escape` closes without
  changing, `Tab` closes without stealing focus, 500 ms typeahead over
  the labels).
- **Consumers must now ship positioning CSS** for
  `.locale-picker-list`, including a `[hidden] { display: none }`
  reset, and it must use **logical properties** — this control flips
  the page to RTL, so a popup pinned with `left: 0` lands on the wrong
  edge exactly when the feature is exercised. See `docs/styling.md`.
- The `field-sizing: content` width recipe is obsolete along with the
  `<select>` it sized.

#### Changed

- **The globe glyph gains U+FE0E VARIATION SELECTOR-15.**
  `GLOBE_WITH_MERIDIANS` is now `"\u{1F310}︎"`, not
  `"\u{1F310}"`. VS15 requests text presentation; without it browsers
  pick the colour-emoji font and the globe renders blue, which does not
  match `theme-picker`'s monochrome `◑` when the two sit together in a
  page header. Verified in Chromium. Tests assert the full
  two-codepoint sequence.

#### Added

- A hidden `<input type="hidden" name="{name}">` preserving form
  participation now that there is no native form control. It carries
  the consumer-form code, not the BCP 47 tag.
- `GLOBE_WITH_MERIDIANS` glyph constant and `nextLocalePickerId()` (an
  SSR-safe incrementing id generator) on the module script.

#### Added (docs and examples)

- Five shared topic guides, so this package offers the same doc set as
  `theme-picker` rather than a subset: `docs/props-reference.md`,
  `docs/styling.md`, `docs/custom-rendering.md`, `docs/recipes.md`,
  `docs/troubleshooting.md`. Each is written for locale-picker — RTL-safe
  CSS, endonyms, BCP 47 round-tripping, the typeahead-matches-labels
  trap — rather than adapted from the theme-picker copy. The
  locale-specific guides (`bcp47`, `concepts`, `i18n-integration`,
  `rtl`) are unchanged in scope; `theme-picker`'s `preloading.md` has
  no counterpart here and none was invented.
- **Examples renamed off the radio-group era.** `01-radios`,
  `02-select`, and `03-buttons` had not rendered radios, a `<select>`,
  or a button group for some time; the numeric prefixes had stopped
  describing anything. They now use descriptive names matching
  `theme-picker`'s convention:

  | Old                          | New                       |
  | ---------------------------- | ------------------------- |
  | `01-radios.svelte`           | `basic.svelte`            |
  | `02-select.svelte`           | `many-locales.svelte`     |
  | `03-buttons.svelte`          | `custom-rendering.svelte` |
  | `04-rtl-demo.svelte`         | `rtl-demo.svelte`         |
  | `05-nhs-style.svelte`        | `nhs-style.svelte`        |
  | `06-with-svelte-i18n.svelte` | `with-svelte-i18n.svelte` |
  | `07-with-paraglide.svelte`   | `with-paraglide.svelte`   |
  | `08-ssr-cookie.svelte`       | `ssr-cookie.svelte`       |
  | `09-scoped-target.svelte`    | `scoped-target.svelte`    |
  | `10-combobox.svelte`         | `persistence.svelte`      |

  Four were rewritten rather than merely renamed, because the pattern
  each demonstrated is no longer possible: `many-locales` now shows a
  long list in the default listbox, `custom-rendering` shows the glyph
  override, `nhs-style` uses the default listbox with a `class` hook,
  and `persistence` replaces the `<datalist>` combobox with
  `storageKey` + `detectFromNavigator`.

#### Changed (accessibility)

- **The 0.3.0 placeholder tradeoff is gone.** There is no pinned
  select, and the listbox marks the active option with
  `aria-selected="true"`, so the selection _is_ exposed to assistive
  technology.
- Three new tradeoffs are documented honestly in
  `docs/accessibility.md`: (a) an icon-only control's accessible name
  rests entirely on `aria-label` — which for a _locale_ select is
  circular, since the label is written in one language and this is the
  control a user reaches for when they cannot read the page;
  (b) a hand-rolled listbox has weaker assistive-technology and mobile
  support than a native `<select>` — **for some audiences, public-service
  ones especially, a native `<select>` is the better choice**, and a
  hand-written one is about fifteen lines; (c) the glyph is a
  font-dependent character that may render in colour despite VS15,
  substitute, or not render at all.
- The `.locale-picker-status` live region is still recommended, but for
  a different reason: it no longer compensates for missing semantics,
  it compensates for the _closed_ control showing only a glyph — which
  matters more here than for a theme select, because the active locale
  is only self-evident to someone who can already read the page.

#### Unchanged

- Everything downstream: `lang` / `dir` application, RTL detection,
  `localStorage` persistence, `navigator.languages` detection,
  `onChange`, initial-value resolution, SSR safety, and all the
  exported pure helpers (`bcp47LocaleTag`, `isRtlLocale`, `localeName`,
  `matchNavigatorLanguage`, `defaultLocaleLabels`, `RTL_LANGUAGE_TAGS`,
  `RTL_SCRIPT_SUBTAGS`).
- Per-option `lang` attributes, now on the `<li role="option">`
  elements.
- `locales.ts` / `locales.tsv` are untouched and remain byte-identical
  across every port.
- Still ships zero CSS, no fonts, no icons, no images.

### 0.3.0 — 2026-07-20

#### Changed (BREAKING)

- The closed `<select>` now always displays a placeholder word ("Locale")
  instead of the active locale name, so the control is only ever as wide
  as that word rather than as wide as the longest locale name. A leading
  `<option class="locale-picker-option locale-picker-placeholder" value="">`
  is always rendered, and the element's own selection snaps back to it
  after every change.
- DOM contract changes accordingly: the option count is now
  `locales.length + 1`, the first option's `value` is `""` and it carries
  no `lang` attribute, and the `<select>` element's own `value` no longer
  tracks the active locale — it stays `""`. Consumers reading
  `selectEl.value` must read the bindable `value` prop instead.
- Accessibility tradeoff: the active locale is no longer announced as the
  combobox value. See [docs/accessibility.md](./docs/accessibility.md)
  for how to surface it separately — this matters more for locale than
  for most controls.

#### Added

- `placeholder` prop (optional, string, defaults to `label`) — the text
  of the placeholder option.

#### Unchanged

- `value` remains the single source of truth and stays two-way bindable;
  `lang` / `dir` application, `localStorage` persistence,
  `navigator.languages` detection, `onChange`, and initial-value
  resolution all behave exactly as before.
- Per-option `lang` attributes are unchanged on the locale options.
- Still ships zero CSS. The width recipe lives in the root `themes/`
  stylesheets.

#### Added (examples & docs)

- The compensating status region is now the **default pattern**, not a
  suggestion: the entry-point example and the `index.md` quick-start both
  ship a visible `<p class="locale-picker-status" aria-live="polite">`
  showing the active locale via the exported `localeName`.
  `aria-live="polite"` announces mutations only, so it stays silent on
  first paint and speaks on each change. `docs/accessibility.md`
  reframes opting _out_ as the deliberate choice and keeps an explicit
  "what this does and does not fix" note — the region announces
  transitions, it does not restore combobox value semantics.

### 0.2.0 — 2026-07-03

#### Changed (BREAKING)

- Migrated from the radio-group "picker" rendering to a native
  `<select>` (landed in-tree 2026-06-17): the root element is now
  `<select class="locale-picker">` with one `<option class="locale-picker-option">`
  per choice, replacing the former `<fieldset role="radiogroup">` with
  `<input type="radio">` children. The package was renamed from the
  `*-picker` name to `*-select` accordingly.
- Class-hook contract changed: `locale-picker` now names the `<select>` root
  and `locale-picker-option` is the only sub-class; the radio/label sub-class
  hooks are gone.
- Keyboard interaction is the native `<select>` contract (Arrow keys,
  Home / End, first-letter typeahead) instead of radio-group cycling.
- Custom rendering (snippet / render prop / slot / template) now renders
  `<option>` elements inside the `<select>`.

#### Unchanged

- The behaviour contract: DOM application (`lang` / `dir`), optional
  `localStorage` persistence, SSR safety, and the no-hardcoded-strings
  i18n rule are as in 0.1.0.

### 0.1.0 — 2026-06-05

Initial release. This is the **canonical reference implementation**
for Lily's locale select; the Vue, React, Angular, Blazor, Nunjucks,
and HTML ports port from this contract clause-for-clause.

#### Added

- `LocalePicker.svelte` — Svelte 5 component using runes throughout
  (`$props`, `$bindable`, `$effect`). Implements:
  - Renders `<select aria-label="…" name="…">` with one
    `<option lang="{tagFor(locale)}">` per locale code per WCAG 3.1.2
    (Language of Parts).
  - Sets `lang="{bcp47LocaleTag(code)}"` on the resolved target
    element (defaults to `document.documentElement`).
  - Sets `dir="rtl"` / `dir="ltr"` on the target element via
    `isRtlLocale()` auto-detection. Opt-out via `applyDir={false}`.
  - Optional `storageKey` persistence to `localStorage` with
    private-mode-safe try/catch.
  - Optional `detectFromNavigator` first-visit fallback via
    `navigator.languages`.
  - Two-way binding via `bind:value` on a `$bindable("")` prop.
  - `onChange` callback for post-apply side effects.
  - `children` snippet for custom rendering with
    `{ locales, value, setLocale, name, labelFor, tagFor, isRtl }`.
- `locales.ts` — 436-row built-in locale-code → English-name table
  plus RTL language and script subtag sets.
- `locales.tsv` — canonical source for `locales.ts`.
- `index.ts` barrel re-exporting `default`, `LocalePicker`,
  `bcp47LocaleTag`, `isRtlLocale`, `localeName`,
  `matchNavigatorLanguage`, `defaultLocaleLabels`,
  `RTL_LANGUAGE_TAGS`, `RTL_SCRIPT_SUBTAGS`, and the `Props` +
  `ChildArgs` types.
- `LocalePicker.test.ts` — vitest suite asserting every numbered
  acceptance criterion in `spec/index.md` §7 (23 items). The markup-contract
  tests assert a `<select>` with `<option>` children.
- `spec/index.md` — spec-driven contract, version 0.1.0.
- `AGENTS.md` — fast-index pointer for AI agents.
- `AGENTS/` subdirectory with `api.md`, `lifecycle.md`,
  `accessibility.md`, `ssr.md`, `testing.md`.
- `docs/` subdirectory with topic guides: `accessibility.md`,
  `bcp47.md`, `concepts.md`, `i18n-integration.md`, `rtl.md`,
  `ssr.md`.
- `examples/` subdirectory: `01-radios.svelte`, `02-select.svelte`,
  `03-buttons.svelte`, `04-rtl-demo.svelte`,
  `05-nhs-style.svelte`, `06-with-svelte-i18n.svelte`,
  `07-with-paraglide.svelte`, `08-ssr-cookie.svelte`,
  `09-scoped-target.svelte`, `10-combobox.svelte`, plus a
  `README.md` index.

#### Conventions

- **Svelte 5 runes** throughout. No legacy `export let`, no `$:`,
  no `createEventDispatcher`.
- **TypeScript** on the public surface. `Props` and `ChildArgs`
  exported from a `<script lang="ts" module>` block.
- **Zero runtime dependencies** beyond `svelte`.
- **SSR-safe** — all DOM writes inside `$effect`.
- **No `<style>` block** — consumer styles the `locale-picker`
  class hook.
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
- The `locales.ts` / `locales.tsv` files are framework-agnostic and
  are byte-identical across every port.

[Unreleased]: https://github.com/lilydesignsystem/lily-design-system
[0.3.0]: https://github.com/lilydesignsystem/lily-design-system
[0.1.0]: https://github.com/lilydesignsystem/lily-design-system
