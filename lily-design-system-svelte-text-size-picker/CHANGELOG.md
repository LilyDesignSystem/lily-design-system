# Changelog — TextSizePicker (Svelte)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** the built files name each file they import in full (`./search-text.js`). Without the extension webpack and Node refused them; Vite did not (tasks.md P73-T2).

## 0.5.0 — 2026-12-16

- **Breaking:** `nextTextSizePickerId()` is removed (deprecated in the previous release). Ids come from `$props.id()`; pass `id` where a fixed one is needed (P87-T4).
- **Breaking:** the `svelte` peer is `^5.29.0` (was `^5.0.0`). The packages use `$props.id()` (5.20) and `{@attach}` (5.29), so an older Svelte 5 never worked; the range now says so (P87-T11).

## 0.4.1 — 2026-12-15

- **Docs:** styling says to position `.text-size-picker` and take `.text-size-picker-tooltip` and `.text-size-picker-list` out of the layout; left in the flow, showing the tooltip widened the picker in a flex bar and moved the button from under the pointer before the click (reported 2026-12-15).
- **Fixed:** `TextSizePicker`'s element ids come from `$props.id()`, so they are the same on the server and in the browser and hydrate. A module-level counter ran on across server requests while the browser started again at 1, breaking `id`, `aria-controls` and `aria-activedescendant` from the second request on (tasks.md P86-T1). The exported `next…Id()` function is deprecated and no longer used by the component.

## 0.4.0 — 2026-12-08

- **Behaviour change (tasks.md P48-T14b):** with `storageKey`, the starting value is no longer written to `localStorage`: nothing
  is stored on a first visit until the person chooses, as the theme picker already does. A stored choice is still restored.
- Licence: OGL-UK-3.0 and CC-BY-SA-4.0 join the licences you may choose from.

## 0.3.2 — 2026-11-06

- Depends on `svelte-headless` ^0.8.0.

## 0.3.1 — 2026-11-05

- Depends on `svelte-headless` ^0.7.0.

## 0.3.0 — 2026-10-16

- Added `open` (bindable), `onOpenChange` and `disabled`. `open` starts or drives the popup from outside (mounting open is not a change); `onOpenChange(open)` fires once for every change, by the user or from outside; `disabled` disables the button and closes an open popup.

## 0.2.0 — 2026-10-04

**Added: a hover/keyboard-focus tooltip on the icon button (minor, additive).**
A new `<div class="text-size-picker-tooltip" role="tooltip" id="{baseId}-tooltip" hidden>`
sits right after the button, always in the DOM, holding the button's
existing `label` text (no new props, no new English text). It is shown
while the pointer is over the button or the tooltip, or while the button
has keyboard focus (`:focus-visible`); `Escape` dismisses it without
moving focus; it is never shown while the listbox is open. It is
deliberately not linked with `aria-describedby` (it duplicates the
`aria-label`). New class hook `.text-size-picker-tooltip`; the 45 reference
themes already style it. Mirrors `search-picker`'s tooltip (§7.25–§7.30
there); this picker's clauses are §7.20–§7.25.

**Fix: the tooltip's `Escape` dismissal now works wherever focus is (WCAG 1.4.13).** It was bound to the button's keydown only, so a tooltip shown by pointer hover alone could not be dismissed. While the tooltip is visible a document `keydown` listener (added once, removed on hide/unmount; no `preventDefault`, no focus move) sets it dismissed. New clauses §7.26–§7.27.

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
`class` (e.g. `text-size-picker-list`) was never actually set, so a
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

**Package renamed: `lily-design-system-svelte-text-size-picker` → `@lilydesignsystem/svelte-text-size-picker`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-svelte-text-size-picker`'s last published version (`0.2.0`);
its full changelog continues below, now read as history prior to the
rescope. The old unscoped name is deprecated on the registry (never
unpublished), pointing consumers here.

---

## 0.2.0 — 2026-09-16

### Changed (BREAKING)

- **Default icon changed from a Unicode glyph to a bundled SVG.** The
  button's `text-size-picker-icon` now renders an inline
  `<svg viewBox="0 0 16 16" aria-hidden="true">` (stroke-drawn "A" design,
  `stroke="currentColor"`, `stroke-width="1.6"`, round caps/joins,
  explicit `width="1.05rem" height="1.05rem"`) instead of a text glyph
  in a `<span>`. Renders identically on every platform and font stack —
  no missing-glyph risk, no per-glyph optical-scale correction to maintain (the
  45 root `themes/*.css` files' `--lily-picker-icon-scale` rule is
  dropped for this icon; an SVG's ink fills its own `viewBox` by
  construction). The exported glyph constant **`LATIN_CAPITAL_LETTER_A`**
  (A U+0041) is **removed, not renamed** — there is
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

- **Applying the same size twice is now a no-op**, so `onChange` fires
  once per changed value rather than once per apply. The apply effect
  can run for reasons other than a size change; when it did, it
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

#### Docs

- `spec/index.md` and `index.md` still described the native-`<select>`
  era; both now document the icon-button + APG-listbox contract the
  0.2.0 migration actually shipped.

### Initial entry — 2026-07-21

#### Changed (BREAKING)

- Renamed from `lily-design-system-svelte-text-size-select`. Directory,
  component (`TextSizePicker.svelte`), exported symbols
  (`TextSizePicker`, `nextTextSizePickerId`) and class hooks
  (`text-size-picker`, `text-size-picker-button`,
  `text-size-picker-icon`, `text-size-picker-list`,
  `text-size-picker-option`) all carry the new name.
- A headless Svelte 5 text-size picker: an icon button that opens a
  WAI-ARIA APG listbox of text-size slugs and sets
  `data-text-size="{slug}"` on a target element (default
  `document.documentElement`). Optional `localStorage` persistence.
  Ships no CSS — the consumer maps each slug to real typography.

#### Versioning

- Version reset to `0.1.0`. Nothing has been published under the name
  `@lilydesignsystem/svelte-text-size-picker`, so continuing the old
  number line would imply releases that never existed under this name.

---

## Prior history — released in-tree as `lily-design-system-svelte-text-size-select`

Previously released in-tree as `lily-design-system-svelte-text-size-select`. Everything below happened
under that name. Identifiers in these entries (class hooks, symbols, data
attributes) have been updated to their current spellings so the document
reads coherently; the events they describe are unchanged.

### 0.2.0 — 2026-07-21

#### Changed (BREAKING)

- **No longer a native `<select>`.** This helper is now an icon button
  that opens a WAI-ARIA APG listbox, matching `theme-picker` and
  `locale-picker`; it was the last native `<select>` among the helpers.
  Root is `<div class="text-size-picker">` wrapping a hidden input
  (form participation, carries `name`), a
  `<button class="text-size-picker-button">` whose only content is an
  `aria-hidden` glyph span, and a
  `<ul class="text-size-picker-list" role="listbox" hidden>` of
  `<li role="option">`.
- Option count, option elements, and any assertion against a `<select>`
  or `<option>` all change. The `children` slot now overrides the
  **glyph**, not the options.
- Keyboard is hand-rolled to the APG listbox contract rather than
  inherited from the platform: ArrowDown / ArrowUp / Enter / Space open
  (ArrowUp starts on the last option), arrows clamp rather than wrap,
  Home / End jump, printable characters typeahead over labels, Enter /
  Space select and return focus to the button, Escape closes without
  changing the value, Tab closes and moves on.

#### Added

- Button glyph `"A"` (U+0041). The obvious candidate, U+1F5DB DECREASE
  FONT SIZE SYMBOL, has no real glyph in common font stacks and falls
  back to a crude bitmap shape — and it means _decrease_ rather than
  _size_. A plain in-font letter renders everywhere and stays
  monochrome alongside the sibling glyphs.
- `sizeName` exported, mirroring `themeName` / `localeName`; the
  internal `labelFor` delegates to it.

#### Unchanged

- `data-text-size` application, `localStorage` persistence, `onChange`,
  and initial-value resolution (`value` > storage > `defaultValue` >
  `"medium"` > `sizes[0]`).
- No first-visit detection prop: unlike `prefers-color-scheme` and
  `navigator.languages`, the platform exposes no preferred text size.

#### Accessibility

- The tradeoffs are documented in `docs/accessibility.md` rather than
  glossed: the accessible name now rests entirely on `aria-label`; a
  hand-rolled listbox has weaker assistive-tech support than a native
  `<select>`, which remains the better choice for some audiences; and
  the glyph is font-dependent, though `"A"` is materially safer than a
  pictograph. WCAG 1.4.4 (Resize Text) guidance is retained.
