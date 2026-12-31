# Changelog — TextSizePicker (Blazor)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## 0.7.0 — 2026-12-31

- **Fixed: a choice made in the first moments is kept** (tasks.md P108-T1). The picker reads the stored value after its first
  render; a choice made before that read came back was replaced on the page, and in `Value`, by the default.
- **Fixed: works under a Content Security Policy without `'unsafe-eval'`** (tasks.md P108-T1). The browser code is now a script
  file of the package, `_content/LilyDesignSystem.Blazor.TextSizePicker/TextSizePicker.razor.js`, instead of text run through `eval`, which
  such a policy stopped without a word. Your app must serve static web assets, as the Blazor templates do. A script that cannot be
  loaded, or that fails, now raises a `JSException` instead of being ignored.

## 0.6.0 — 2026-12-24

- **Added:** `TextSizeSteps`, the themes' ten steps, and `UserChosenSizes`, the three below 75% (`tiny`, `tinier`, `tiniest`), which a person may choose and an author may not make the default (tasks.md P96-T40).
- **Changed:** a `DefaultValue` among `UserChosenSizes` throws an `ArgumentOutOfRangeException`. With no choice and no `DefaultValue`, the size is `medium`, then `normal`, then the first that is not user-chosen; it was the first in the list.

## 0.5.0 — 2026-12-08

- **Behaviour change (tasks.md P48-T14b):** with `storageKey`, the starting value is no longer written to `localStorage`: nothing
  is stored on a first visit until the person chooses, as the theme picker already does. A stored choice is still restored.
- The package licence expression is the five software licences (MIT, Apache-2.0, GPL-2.0-only, GPL-3.0-only,
  BSD-3-Clause); OGL-UK-3.0 and CC-BY-NC-SA-4.0 are no longer named in it.

## 0.4.1 — 2026-11-24

- Targets .NET 11 (`net11.0`); the previous release targeted .NET 10.

## 0.4.0 — 2026-10-16

- Added `Open` (bindable: `@bind-Open`, with `OpenChanged`) and `Disabled`, ported from the Svelte package's `open`, `onOpenChange` and `disabled` (spec "Open state and disabled"). `OpenChanged` is raised with the new state whenever the picker changes it (the user's action, or `Disabled` closing it); changing `Open` from the parent opens or closes the popup without moving focus; `Disabled` disables the button.

## 0.3.0 — 2026-10-04

**Added (minor, additive): picker tooltip.** A new `.text-size-picker-tooltip` element
(`<div role="tooltip">`, a sibling right after the icon button, always rendered, `hidden` at rest)
holding the button's `Label` text, shown on pointer hover (hoverable) and keyboard focus, dismissed
by `Escape`, never shown while the popup is open. No new parameters, no new English text, no
`aria-describedby`. Blazor deviation: keyboard focus is told from pointer focus via
`@onmousedown` + `@onfocus` rather than `:focus-visible` (no JS interop). 6 new tests.

**Tooltip Escape works wherever focus is inside the picker.** `@onkeydown` on the root and tooltip dismisses a visible tooltip, not just on the button (WCAG 1.4.13). Blazor deviation: no document-level listener without JS interop, so Escape with focus entirely outside the picker (hover only) is not supported. 2 new tests.

## 0.1.1 — 2026-09-21

**Internal refactor: now depends on `LilyDesignSystem.Blazor.Headless`'s
`IconButton` and `Listbox` instead of hand-rolling their equivalents.**
No change to the public API, rendered markup, or keyboard contract —
the full existing test suite passes unchanged. See
`LilyDesignSystem.Blazor.ThemePicker`'s changelog (the pilot for this
migration) and `LilyBlazorHeadless`'s own CHANGELOG (root CHANGELOG.md)
for the full extension.

## 0.2.0 — 2026-09-16

### Changed (BREAKING)

- **Default icon changed from a Unicode glyph to a bundled SVG.** The
  button now renders an inline `<svg viewBox="0 0 16 16" aria-hidden="true">`
  (stroke-drawn "A" design, `stroke="currentColor"`, `stroke-width="1.6"`,
  round caps/joins, explicit `width="1.05rem" height="1.05rem"`) instead
  of a text glyph. Renders identically on every platform and font
  stack — no missing-glyph risk, no per-glyph optical-scale correction to
  maintain. The public constant **`LatinCapitalLetterA`** (A
  U+0041) is **removed, not renamed** — there is no longer a
  single swappable character value to expose. `ChildContent` still
  overrides the icon exactly as before.

### Fixed

- **Opening the popup no longer scrolls the page.** Every programmatic
  focus move this component makes on itself now goes through the
  shared `TryFocusAsync` helper with `preventScroll: true`. Without it,
  a popup rendered partly off-screen (the shipped default CSS anchors
  to the left edge and grows rightward, which overflows a right-aligned
  header picker unless the consumer adds an `inset-inline-end`
  override) triggered the browser's default scroll-into-view, which
  read as the whole page jumping sideways the instant the picker
  opened.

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

- **`Tab` from the open list is documented — and deliberately NOT given
  the canonical Svelte button-refocus.** The canonical fix moves focus
  to the trigger before hiding the list, because Svelte hides
  synchronously, ahead of the browser's default Tab, which otherwise
  restarts from the top of the document. Blazor cannot reproduce that
  bug — the default Tab always runs before the async handler, so it
  proceeds from the still-visible list — and mirroring the refocus
  would run _after_ the default Tab and yank the user back to the
  trigger they just left. Both implementations end with focus on the
  tab stop after the picker; the divergence is recorded in spec §5.6.
- **Typeahead follows the APG single-character rule** (canonical
  §7.15). A single character advances to the _next_ matching option,
  and repeating that character cycles through the matches; only a
  buffer of differing characters refines the match anchored on the
  active option. Previously a character that matched the active option
  went nowhere.

#### Added

- **`PageUp` / `PageDown`** move the active option by ten, clamped —
  an APG-optional key for long lists (canonical §7.16).
- Internal `ButtonReferenceId` / `ListReferenceId` test seams
  (InternalsVisibleTo), so the bUnit suite can compare recorded
  `FocusAsync` interop targets the way the DateTimePicker suite does.

#### Fixed

- Opening with an empty option list no longer refuses to open (and, as
  in the canonical fix, never points `aria-activedescendant` at an id
  that does not exist): the active index is `-1` and the attribute is
  simply absent (canonical §7.17).

#### Docs

- `spec/index.md`, `index.md` and `AGENTS.md` still called the control
  a "text-size select" in a few places — the same native-`<select>`-era
  drift the canonical package fixed; all now say "picker" and document
  the icon-button + APG-listbox contract.

### Initial entry — 2026-07-21

Renamed from `lily-design-system-blazor-text-size-select` to
`lily-design-system-blazor-text-size-picker`. The NuGet package is now
`LilyDesignSystem.Blazor.TextSizePicker`.

The rename is the whole change: no behaviour, no API semantics and no
DOM structure moved. This release ships the code exactly as it stood
under the old name, including everything previously listed as
Unreleased there.

Renamed in this package:

- Component and context: `TextSizePicker` -> `TextSizePicker`,
  `TextSizeSelectContext` -> `TextSizePickerContext`.
- Class hooks: `.text-size-picker*` -> `.text-size-picker*`.
- Generated element ids: `text-size-picker-{n}` ->
  `text-size-picker-{n}`.
- Files: `TextSizePicker.razor{,.cs}` -> `TextSizePicker.razor{,.cs}`,
  `TextSizeSelectTests.cs` -> `TextSizePickerTests.cs`.

The applied attribute stays `data-text-size`, and `sizeName` and every
parameter name are unchanged — they never said "select".

**Version reset to 0.1.0.** Nothing has ever been published under the
new package id, so a `0.2.0` here would imply releases that never
existed. The history below belongs to `lily-design-system-blazor-text-size-select`
and is kept for provenance.

Upgrading: rename the package reference, the component tag, and the CSS
selectors. Nothing else moves.

---

## Prior history — released in-tree as `lily-design-system-blazor-text-size-select`

#### 0.2.0 — 2026-07-21

##### Changed (BREAKING)

- **The control is no longer a native `<select>`.** It is now an **icon
  button that opens a dropdown listbox**, built to the WAI-ARIA APG
  listbox pattern, matching `ThemePicker` and `LocalePicker` so all
  three helpers are one shape:

  ```html
  <div class="text-size-picker {CssClass}">
    <input
      type="hidden"
      name="{Name}"
      value="{Value}"
    />
    <button
      type="button"
      class="text-size-picker-button"
      aria-label="{Label}"
      aria-haspopup="listbox"
      aria-expanded="false"
      aria-controls="{listId}"
    >
      <span
        class="text-size-picker-icon"
        aria-hidden="true"
        >A</span
      >
    </button>
    <ul
      class="text-size-picker-list"
      id="{listId}"
      role="listbox"
      aria-label="{Label}"
      tabindex="-1"
      hidden
      aria-activedescendant="{active option id, only while open}"
    >
      <li
        class="text-size-picker-option"
        id="{optionId}"
        role="option"
        aria-selected="true|false"
        data-active
      >
        Medium
      </li>
    </ul>
  </div>
  ```

- **The button glyph is `"A"` (U+0041 LATIN CAPITAL LETTER A).** A
  letter, not a pictograph. U+1F5DB DECREASE FONT SIZE SYMBOL was the
  first choice but has no real glyph in common font stacks — it falls
  back to a crude bitmap shape — and it means _decrease_ rather than
  _size_. `"A"` renders in the page's own font everywhere, stays
  monochrome like `◑`, and is the conventional text-size affordance.
- **`ChildContent` changes meaning.** It now **replaces the glyph inside
  the button** and receives a narrowed context of
  `{ Value, Open, LabelFor }`. It no longer renders options — those are
  component-owned, so the listbox semantics cannot be broken by a
  consumer override. `TextSizePickerContext` drops `Sizes`, `SetSize`
  and `Name`; imperative selection is now `SetSizeAsync` via a `@ref`.
- **`CssClass` and `AdditionalAttributes` now land on the root `<div>`**,
  not on a form control. `Name` moves to the hidden `<input>`.
- Consumers must update any CSS or test selector targeting
  `select.text-size-picker` or `option.text-size-picker-option`.
- **`TitleCase` is replaced by the public `SizeName`.** The new rule no
  longer strips the word "default" from a slug: `"default-large"` now
  renders as `"Default Large"`, not `"Large"`. This harmonises with
  `ThemePicker.ThemeName` and `Locales.LocaleName`, which never had the
  special case — and with the canonical Svelte `sizeName`, which does
  not have it either. Supply a `SizeLabels` entry if you relied on the
  old stripping.

##### Added

- The full APG listbox keyboard contract, implemented by the component
  rather than inherited from the browser: `ArrowDown` / `Enter` /
  `Space` open on the selected option and `ArrowUp` opens on the last;
  arrows move and **clamp** (no wrapping); `Home` / `End` jump;
  `Enter` / `Space` select-apply-close-and-refocus; `Escape` closes
  without changing the value; `Tab` closes without stealing focus;
  printable characters run a 500 ms typeahead over the labels. Clicking
  an option selects it; focus leaving the root closes.
- Focus management via `ElementReference.FocusAsync()`, deferred to
  `OnAfterRenderAsync` because the `<ul>` cannot take focus while it
  still carries `hidden`.
- **`TextSizePicker.SizeName(string slug)` — public static.** The single
  implementation of the default label rule (`"x-large"` -> `"X Large"`).
  The private instance `LabelFor` delegates to it, so there is exactly
  one copy of the rule; `SizeLabels` still overrides.
- **`TextSizePicker.LatinCapitalLetterA`** — the public glyph constant.
- Stable, SSR-safe element ids from a monotonic process-wide counter
  (`text-size-picker-{n}`) — no randomness and no clock reads.
- A hidden `<input>` preserving `Name` / `Value` form participation.
- `docs/accessibility.md` and `docs/styling.md`, plus an `examples/`
  set (`Basic`, `Persistence`, `CustomLabels`, `CustomRendering`,
  `ExternalButtons`), matching the other two helpers.

##### Not added, deliberately

- **No `DetectFromSystem` parameter.** ThemePicker detects
  `prefers-color-scheme` and LocalePicker detects `navigator.languages`,
  but there is no OS "preferred text size" signal to detect — no media
  query equivalent exists. Users who scale text at the OS level are
  already served by browser zoom and the browser's own
  minimum-font-size, which this helper must not fight.

##### Unchanged

- `data-text-size` application on the document root, `localStorage`
  persistence, `OnChange` / `ValueChanged`, the initial-value resolution
  order (`Value` > storage > `DefaultValue` > `"medium"` > `Sizes[0]`),
  and SSR / prerender safety.

##### Notes

- The status-region pattern stays the recommendation, but for a
  different reason: the selection _is_ now readable off the control
  (one option carries `aria-selected="true"`), so the status region
  compensates for the closed button being a bare glyph rather than for
  missing semantics.
- `docs/accessibility.md` states the three tradeoffs of this shape
  plainly — the accessible name rests entirely on `aria-label`; a
  hand-rolled listbox has weaker assistive-technology support than a
  native `<select>` (which remains the better control for some
  audiences); and the glyph is font-dependent, though `"A"` is
  materially safer than a pictograph there. The WCAG 1.4.4 (Resize
  Text) guidance specific to this helper is retained and expanded.
- Two clauses of the canonical Svelte contract could not be ported
  faithfully to Blazor, exactly as for the other two helpers: no
  `preventDefault` on keydown (Blazor evaluates it at render time and so
  cannot spare `Tab`; a suppress-next-click flag stops `Enter` /
  `Space` double-toggling), and no document-level click listener (this
  package ships no JavaScript; the root's `focusout` closes instead).
  Both are recorded in `spec/index.md §5.6` and in
  `docs/accessibility.md`.
- Test count for this helper goes from 12 to 23 `[Fact]`s, one per
  `spec/index.md §7` clause; the catalog suite goes from 77 to 88.

#### 0.1.0 — 2026-06-17

##### Added

- Initial release: a headless Blazor text-size select rendering a native
  `<select>` of size slugs, applying `data-text-size` to the document
  root, with optional `localStorage` persistence, `@bind-Value`
  two-way binding, `SizeLabels` overrides, and SSR / prerender safety.

---

Lily™ and Lily Design System™ are trademarks.
