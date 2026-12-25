# CHANGELOG — @lilydesignsystem/react-time-zone-picker

## 0.2.1 — 2026-12-25

- **Fixed:** Time zone offsets now account for the era of ISO year zero and treat midnight as hour zero.

## 0.2.0 — 2026-12-08

- **Behaviour change (tasks.md P48-T14b):** with `storageKey`, the starting value is no longer written to `localStorage`: nothing
  is stored on a first visit until the person chooses, as the theme picker already does. A stored choice is still restored.
- **Install change (tasks.md P50-T34):** `@lilydesignsystem/react-headless` is a peer dependency, `>=0.8.0 <1.0.0`, no longer a dependency:
  install it beside this package, so the app and the helper share one copy.
- Licence: OGL-UK-3.0 and CC-BY-SA-4.0 join the licences you may choose from.

## 0.1.2 — 2026-11-06

- Depends on `react-headless` ^0.8.0.

## 0.1.1 — 2026-11-05

- Depends on `react-headless` ^0.7.0.

## 0.3.0 — 2026-10-16

- Added `open`, `onOpenChange` and `disabled`, ported from the Svelte package (spec "Open state and disabled"). `open` makes the popup controlled (`defaultOpen` starts an uncontrolled one); `onOpenChange(open)` is called once for each change the picker makes, and not for the initial value; `disabled` disables the button and closes an open popup.

## 0.2.0 — 2026-10-04

**Added (minor, additive): a picker tooltip.** A new `.time-zone-picker-tooltip` element (`role="tooltip"`, `hidden` at rest) follows the icon button and shows the button's existing `label` on pointer hover, on the tooltip itself (hoverable), and on keyboard focus (`:focus-visible`); `Escape` dismisses it without moving focus, and it is never shown while the listbox is open. No new props and no new text; deliberately not linked by `aria-describedby`, since it duplicates the button's `aria-label`. Position and appearance are theme CSS keyed on `hidden`.

**Fix: tooltip `Escape` now works wherever focus is.** While the tooltip is visible, a `document` `keydown` listener (added only while visible, removed on hide/unmount) dismisses it, so a pointer-hover-only tooltip is dismissable without moving pointer or focus (WCAG 1.4.13). Does not prevent default, stop propagation, or move focus.

## 0.1.2 — 2026-10-01

**Fix: dependency range on `@lilydesignsystem/react-headless` widened
from `^0.1.0` to `^0.2.0`.** This package composes the headless `IconButton` (plus, for the listbox pickers and
kanban-board, `Listbox`) with props (`baseClass`, the active-descendant
`navigation` mode, …) that only exist in
react-headless 0.2.0, but `^0.1.0` never resolves to a 0.2.x release,
so a fresh install got 0.1.0 and those props were dropped: Escape left
`aria-expanded="true"` and option selection never applied. Found when
the react example app's picker e2e tests failed against the published
packages, and confirmed by forcing react-headless 0.2.0, which made every
one pass. The same defect and fix as the Svelte catalog's 0.1.2. No
source change.

## 0.1.1 — 2026-09-21

**Internal refactor: now depends on `@lilydesignsystem/react-headless`'s
`IconButton` and `Listbox` (new `navigation="active-descendant"` mode)
instead of hand-rolling their equivalents.** No change to the public
API, rendered markup (class names, ids, ARIA attributes), or keyboard
contract — the full existing test suite (47 tests) passes unchanged, run against
the refactored component with no test edits. See
`@lilydesignsystem/react-theme-picker`'s changelog (the pilot for this
catalog's migration) and the headless catalog's own CHANGELOG for the
full extension `Listbox`/`IconButton` gained to make it possible.

## 0.1.0 — 2026-09-16

**Package renamed: `lily-design-system-react-time-zone-picker` → `@lilydesignsystem/react-time-zone-picker`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-react-time-zone-picker`'s last published version (`0.2.0`);
its full changelog continues below, now read as history prior to the
rescope. The old unscoped name is deprecated on the registry (never
unpublished), pointing consumers here.

---

## 0.2.0 — 2026-09-16

### Changed (BREAKING)

- **Default icon changed from a Unicode glyph to a bundled SVG.** The
  button's `time-zone-picker-icon` now renders an inline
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
  once per changed value rather than twice. In controlled mode the
  component applies on selection and the consumer's `onChange` writes
  the value back, which re-ran the apply effect: two `onChange` calls,
  two `localStorage` writes, two DOM writes per selection — and the same
  at mount. Ported from the canonical Svelte helper, where the same
  defect froze the component outright.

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

Initial release under this name.

`TimeZonePicker` is a headless React 19 time-zone control: an icon button
("A", U+0041) that opens a WAI-ARIA APG listbox of size slugs. Choosing one
sets `data-time-zone` on the target element, optionally persists to
`localStorage`, and calls `onChange`; the consumer's CSS maps each value to
actual sizing. It ships no CSS; the consumer styles the `time-zone-picker`,
`time-zone-picker-button`, `time-zone-picker-icon`,
`time-zone-picker-list` and `time-zone-picker-option` class hooks. All DOM
writes happen inside `useEffect`, so it is SSR-safe.

Public surface: `TimeZonePicker` (default and named), `sizeName`,
`LATIN_CAPITAL_LETTER_A`, plus the `Props` and `ChildArgs` types. Required
props are `label` and `sizes`.

#### Renamed

- Previously released in-tree as
  `lily-design-system-react-time-zone-select`. The rename to
  `-time-zone-picker` also renames the `TimeZonePicker` symbol to
  `TimeZonePicker`, the `time-zone-picker*` class hooks to
  `time-zone-picker*`, and the `data-lily-time-zone-select*` attributes to
  `data-lily-time-zone-picker*`. It brings the helper into line with the
  catalog-wide `*-picker` naming and keeps the `-select` suffix reserved
  for components that really are a `<select>`. Nothing was ever published
  under the old name, so the version restarts at `0.1.0` rather than
  continuing the in-tree numbering; the entries below record that earlier
  history.

#### Changed (BREAKING — DOM contract and public API)

- **The control is no longer a native `<select>`.** It is now an icon
  button that opens a dropdown listbox, following the WAI-ARIA APG
  listbox pattern — the shape `theme-picker` and `locale-picker` already
  moved to. All three helpers are now structurally identical, so a row
  of Lily™ preference controls in one banner is uniform. The root is a
  `<div class="time-zone-picker {className}">` — rest props spread onto
  that `<div>`, not onto a `<select>` — containing:
  - `<input type="hidden" name="{name}" value="{value}">`, so the
    control still submits with a surrounding form;
  - `<button type="button" class="time-zone-picker-button" aria-label
aria-haspopup="listbox" aria-expanded aria-controls>` holding
    `<span class="time-zone-picker-icon" aria-hidden="true">A</span>`;
  - `<ul class="time-zone-picker-list" role="listbox" aria-label
tabindex="-1" hidden>` with one
    `<li class="time-zone-picker-option" role="option" aria-selected>`
    per slug, plus `data-active` on the keyboard-active option and
    `aria-activedescendant` on the list while open.

  Option and list ids come from React's `useId`, so they are stable and
  hydration-safe.

- **The glyph is `"A"` (U+0041 LATIN CAPITAL LETTER A)**, exported from
  `TimeZonePicker.tsx` and the barrel as `LATIN_CAPITAL_LETTER_A`. It is
  a plain letter, not a pictograph, deliberately: U+1F5DB DECREASE FONT
  SIZE SYMBOL has no real glyph in common font stacks — it falls back to
  a crude bitmap shape — and it means _decrease_ rather than _size_. "A"
  renders in the page's own font everywhere and stays monochrome like
  theme-picker's ◑.
- **`titleCaseSize` is renamed `sizeName`.** Same behaviour
  (`"x-large"` → `"X Large"`), harmonised with `themeName` in
  theme-picker and `localeName` in locale-picker so all three catalogs
  expose the label rule under a parallel name. The internal `labelFor`
  delegates to it. Update imports; `titleCaseSize` is gone.
- **`children` changed meaning entirely.** It no longer renders the
  `<option>` elements — the component owns the options. It now replaces
  the glyph **inside the button** and receives
  `{ value, open, labelFor }`. The former `sizes`, `setSize`, and `name`
  fields of `ChildArgs` are gone; consumers who drove the selection from
  the render prop should use controlled `value` + `onChange` instead.
- `Props` now extends `HTMLAttributes<HTMLDivElement>` minus `onChange`,
  `children`, and `defaultValue`. `<select>`-only attributes
  (`required`, `disabled`, `form`, …) are no longer part of the surface.

#### Added

- A component-implemented keyboard contract, replacing the platform
  semantics the native `<select>` used to supply. On the button:
  `ArrowDown` / `Enter` / `Space` open with the selected option active
  (or the first), `ArrowUp` opens with the last option active, and
  opening moves focus to the listbox. On the listbox: `ArrowDown` /
  `ArrowUp` move the active option and clamp rather than wrap,
  `Home` / `End` jump to the ends, `Enter` / `Space` select and apply
  and close and return focus to the button, `Escape` closes and
  refocuses without changing the value, `Tab` closes without stealing
  focus back, and printable characters run a typeahead over the option
  labels with a 500 ms buffer reset.
- Pointer behaviour: clicking an option selects it; clicking the button
  again, clicking outside the root, or focus leaving the root closes
  without changing the value.
- New class hooks: `time-zone-picker-button`, `time-zone-picker-icon`,
  `time-zone-picker-list`. New attribute hooks for styling:
  `[data-active]` and `[aria-selected]` on the options,
  `[aria-expanded]` on the button, `[hidden]` on the list.
- `docs/accessibility.md`, documenting the roles, the keyboard contract,
  the three tradeoffs this pattern accepts, the status-region pattern,
  and the WCAG 1.4.4 / 1.4.12 obligations specific to a time-zone
  control.
- A keyboard test suite mirroring the canonical Svelte one (§7.14–§7.18).

#### Unchanged

- The behaviour contract: `data-time-zone` on the target, optional
  `localStorage` persistence, `onChange`, initial-value resolution
  (`value` > storage > `defaultValue` > `"medium"` > `sizes[0]`), and
  SSR safety.
- `name` still names the value in a surrounding form — it now rides on
  the hidden input rather than on the `<select>`.
- The no-hardcoded-strings i18n rule: every user-facing string still
  comes from props, and the word "default" is still never emitted.
- **No detection prop was added.** Unlike `theme-picker`
  (`prefers-color-scheme`) and `locale-picker` (`navigator.languages`),
  no platform signal exposes a preferred text size, so there is nothing
  to detect.

#### Accessibility notes

- The glyph is `aria-hidden`, so `label` is now the **only** accessible
  name the control has. It is not optional.
- A custom listbox does not receive the platform-level assistive-tech
  treatment a native `<select>` gets; `aria-activedescendant` support
  varies across screen reader and browser combinations. A native
  `<select>` remains the better control for some audiences — this
  package traded that away for footprint and cross-helper consistency,
  and `docs/accessibility.md` says so plainly. Manual screen-reader
  passes matter more than they did before.
- The glyph depends on the user's installed fonts, but "A" is the safe
  case: U+0041 exists in every font, unlike the pictograph it replaced
  in the design. Consumers who need certainty can still supply their own
  `children` glyph or an SVG.
- The status-region pattern used by the sibling helpers now applies
  here too: the closed button shows only a glyph and never announces
  the active size. The quick start pairs the control with a visible
  `aria-live="polite"` line.
- WCAG 1.4.4 (Resize Text) guidance is retained and expanded: the
  control must remain operable at every size it offers, and the
  consumer's CSS must scale in relative units for the attribute to mean
  anything.

#### Styling

- The package still ships no CSS, which now includes no positioning: the
  listbox renders in normal flow until the consumer supplies the
  `position: relative` / `position: absolute` pair. Open and close are
  driven by the `hidden` attribute.

---

## Prior history — released in-tree as `lily-design-system-react-time-zone-select`

The releases below were never published to npm under any name; they are
the in-tree development history of this package before the rename.

### 0.1.0 — 2026-06-05

#### Added

- Initial release: a native `<select>` of time-zone slugs that applies
  `data-time-zone` to the document root, with optional `localStorage`
  persistence, controlled/uncontrolled `value`, `sizeLabels`, a
  `children` render prop for the options, and SSR safety.

---

Lily™ and Lily Design System™ are trademarks.
