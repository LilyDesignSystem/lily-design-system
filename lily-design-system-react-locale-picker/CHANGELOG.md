# CHANGELOG — @lilydesignsystem/react-locale-picker

## 0.4.0 — 2026-12-08

- **Behaviour change (tasks.md P48-T14b):** with `storageKey`, the starting value is no longer written to `localStorage`: nothing
  is stored on a first visit until the person chooses, as the theme picker already does. A stored choice is still restored.
- **Install change (tasks.md P50-T34):** `@lilydesignsystem/react-headless` is a peer dependency, `>=0.12.0 <1.0.0`, no longer a dependency:
  install it beside this package, so the app and the helper share one copy.
- Licence: OGL-UK-3.0 and CC-BY-SA-4.0 join the licences you may choose from.

## 0.3.3 — 2026-11-06

- Depends on `react-headless` ^0.8.0.

## 0.3.2 — 2026-11-05

- Depends on `react-headless` ^0.7.0.

## 0.3.0 — 2026-10-16

- Added `open`, `onOpenChange` and `disabled`, ported from the Svelte package (spec "Open state and disabled"). `open` makes the popup controlled (`defaultOpen` starts an uncontrolled one); `onOpenChange(open)` is called once for each change the picker makes, and not for the initial value; `disabled` disables the button and closes an open popup.

## 0.2.0 — 2026-10-04

**Added (minor, additive): a picker tooltip.** A new `.locale-picker-tooltip` element (`role="tooltip"`, `hidden` at rest) follows the icon button and shows the button's existing `label` on pointer hover, on the tooltip itself (hoverable), and on keyboard focus (`:focus-visible`); `Escape` dismisses it without moving focus, and it is never shown while the listbox is open. No new props and no new text; deliberately not linked by `aria-describedby`, since it duplicates the button's `aria-label`. Position and appearance are theme CSS keyed on `hidden`.

**Fix: tooltip `Escape` now works wherever focus is.** While the tooltip is visible, a `document` `keydown` listener (added only while visible, removed on hide/unmount) dismisses it, so a pointer-hover-only tooltip is dismissable without moving pointer or focus (WCAG 1.4.13). Does not prevent default, stop propagation, or move focus.

## 0.1.3 — 2026-10-01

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

## 0.1.2 — 2026-10-01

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

## 0.1.1 — 2026-09-21

**Internal refactor: now depends on `@lilydesignsystem/react-headless`'s
`IconButton` and `Listbox` (new `navigation="active-descendant"` mode)
instead of hand-rolling their equivalents.** No change to the public
API, rendered markup (class names, ids, ARIA attributes), or keyboard
contract — the full existing test suite (60 tests) passes unchanged, run against
the refactored component with no test edits. See
`@lilydesignsystem/react-theme-picker`'s changelog (the pilot for this
catalog's migration) and the headless catalog's own CHANGELOG for the
full extension `Listbox`/`IconButton` gained to make it possible.

## 0.1.0 — 2026-09-16

**Package renamed: `lily-design-system-react-locale-picker` → `@lilydesignsystem/react-locale-picker`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-react-locale-picker`'s last published version (`0.2.0`);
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

Initial release under this name.

`LocalePicker` is a headless React 19 locale control: an icon button that
opens a WAI-ARIA APG listbox of BCP 47 locale tags. Choosing one sets
`lang` and `dir` on the target element (script-aware RTL detection),
optionally persists to `localStorage`, and calls `onChange`. It translates
nothing — that is the consumer's i18n library's job. It ships no CSS; the
consumer styles the `locale-picker`, `locale-picker-button`,
`locale-picker-icon`, `locale-picker-list` and `locale-picker-option`
class hooks. All DOM writes happen inside `useEffect`, so it is SSR-safe.

Public surface: `LocalePicker` (default and named), `localeName`,
`matchNavigatorLanguage`, and the direction/normalisation helpers, plus
the `Props` and `ChildArgs` types. Required props are `label` and
`locales`.

#### Renamed

- Previously released in-tree as `lily-design-system-react-locale-select`.
  The rename to `-locale-picker` also renames the `LocalePicker` symbol
  to `LocalePicker`, the `locale-picker*` class hooks to
  `locale-picker*`, and the `data-lily-locale-select*` attributes to
  `data-lily-locale-picker*`. It brings the helper into line with the
  catalog-wide `*-picker` naming and keeps the `-select` suffix reserved
  for components that really are a `<select>`. Nothing was ever published
  under the old name, so the version restarts at `0.1.0` rather than
  continuing the in-tree numbering; the entries below record that earlier
  history.

#### Changed (harmonization with theme-picker)

- **The default globe glyph gains U+FE0E VARIATION SELECTOR-15.**
  `GLOBE_WITH_MERIDIANS` is now `"\u{1F310}\uFE0E"` rather than
  `"\u{1F310}"`. VS15 requests text presentation; without it browsers
  pick the colour-emoji font and the globe renders blue, which did not
  match theme-picker's monochrome `\u25D1` when the two controls sit
  together in a page header. Verified in Chromium. Consumers who
  hard-coded the old single-codepoint string in a `children` override
  should import the constant instead.
- **Examples renamed** from the radio-group era to descriptive names
  matching theme-picker's convention — none of them had rendered
  radios, a select, or a button group since the listbox port:
  `01-radios` → `basic`, `02-select` → `custom-rendering`,
  `03-buttons` → `compact-glyph`, `04-rtl-demo` → `rtl-demo`,
  `05-nhs-style` → `nhs-style`, `06-with-react-intl` →
  `with-react-intl`, `07-with-react-i18next` → `with-react-i18next`,
  `08-ssr-cookie` → `ssr-cookie`, `09-scoped-target` → `scoped-target`,
  `10-combobox` → `all-locales`. All inbound links updated.

#### Added (harmonization with theme-picker)

- **`docs/props-reference.md`, `docs/styling.md`,
  `docs/custom-rendering.md`, `docs/recipes.md`,
  `docs/troubleshooting.md`** — the five topic guides theme-picker
  already shipped, written for locale-picker. The package's
  topic-specific docs (`bcp47`, `rtl`, `i18n-integration`, `concepts`)
  are unchanged; `preloading` has no locale counterpart and is
  deliberately absent.
- `index.md` no longer claims the package ships no `docs/styling.md`.

#### Changed (BREAKING — DOM contract and API)

- **The control is no longer a native `<select>`.** It is now an icon
  button that opens a dropdown listbox, following the WAI-ARIA APG
  Listbox pattern. The root element is a
  `<div class="locale-picker {className}">` — rest props spread onto
  that div — containing a hidden input, a
  `<button class="locale-picker-button">` with `aria-haspopup="listbox"`,
  `aria-expanded`, and `aria-controls`, and a
  `<ul class="locale-picker-list" role="listbox">` of
  `<li class="locale-picker-option" role="option">` children. The
  button holds `<span class="locale-picker-icon" aria-hidden="true">`
  carrying U+1F310 GLOBE WITH MERIDIANS (`🌐`), exported as the new
  `GLOBE_WITH_MERIDIANS` constant.
- **The `placeholder` prop is REMOVED**, along with the whole 0.3.0
  placeholder-pinning design and the `locale-picker-placeholder` class
  hook. There is no `<select>` left to pin: the option count is now
  exactly `locales.length`, and the closed control shows a glyph rather
  than a word.
- **`children` changed meaning entirely.** It was a render prop that
  rendered the `<option>` elements and received
  `{ locales, value, setLocale, name, labelFor, tagFor, isRtl }`. It
  now **replaces the glyph inside the button** and receives only
  `{ value, open, labelFor }`. It no longer renders options — the
  component owns them, along with the keyboard contract. Consumers who
  used it to render a custom `<select>`, a button group, or a combobox
  must compose a different primitive.
- `name` is now the `name` of the hidden input rather than of the
  `<select>`.
- Class-hook contract: `locale-picker` names the root `<div>`; the new
  hooks are `locale-picker-button`, `locale-picker-icon`,
  `locale-picker-list`, and `locale-picker-option`, plus the
  `[data-active]` and `[aria-selected]` attribute hooks.

#### Added

- Full APG Listbox keyboard contract, implemented by the component
  (nothing comes from the platform now). Button: `ArrowDown` / `Enter` /
  `Space` open with the selected option active, `ArrowUp` opens with
  the last option active, and opening moves focus to the list. List:
  `ArrowDown` / `ArrowUp` move the active option and **clamp** rather
  than wrap, `Home` / `End` jump to the ends, `Enter` / `Space` select
  and return focus to the button, `Escape` closes without changing the
  value, `Tab` closes without stealing focus back, and printable
  characters run a typeahead over the option labels with a 500 ms
  buffer reset. Clicking an option selects it; clicking outside or
  moving focus out closes the list.
- `GLOBE_WITH_MERIDIANS` export (U+1F310, the default button glyph).
- Option and list ids derive from React's `useId`, so they are stable
  across server and client render and hydration-safe.

#### Unchanged

- The behaviour contract: `lang` + `dir` application to the target,
  RTL / bidi detection, `localStorage` persistence,
  `navigator.languages` detection, `onChange` (still called with the
  consumer-form code, not the BCP 47 form), initial-value resolution
  (`value` > storage > navigator > `defaultValue` > `"en"` >
  `locales[0]`), `applyDir`, `target`, and SSR safety.
- The exported pure helpers `bcp47LocaleTag`, `isRtlLocale`,
  `localeName`, `matchNavigatorLanguage`, `defaultLocaleLabels`,
  `RTL_LANGUAGE_TAGS`, and `RTL_SCRIPT_SUBTAGS`.
- Per-option `lang` in BCP 47 hyphen form, for WCAG 3.1.2 (Language of
  Parts). The button and the list carry no `lang` of their own.

#### Accessibility note

- The tradeoffs changed rather than disappeared. An icon-only button
  depends entirely on `aria-label` (the `label` prop) for its
  accessible name; a custom listbox has weaker assistive-technology
  support than a native `<select>`, since it depends on correct
  `aria-activedescendant` handling rather than platform-level
  treatment; and the globe glyph is font-dependent (it may render
  differently, as a box, or not at all) as well as culturally loaded,
  since a globe is not a universal symbol for "language". Consumers
  who need certainty should supply their own `children` glyph or an
  SVG.
- The status-region pattern is retained and is arguably more important
  now: the closed button shows only a glyph and never announces the
  active language. `docs/accessibility.md` carries the full discussion.

---

## Prior history — released in-tree as `lily-design-system-react-locale-select`

The releases below were never published to npm under any name; they are
the in-tree development history of this package before the rename.

### 0.3.0 — 2026-07-20

#### Added

- `placeholder` prop (optional, `string`, defaults to `label`): the text
  of the always-displayed placeholder option. Keeps the package
  i18n-clean — no hardcoded user-facing string is ever emitted.
- `locale-picker-placeholder` class hook on the placeholder `<option>`
  (alongside `locale-picker-option`).

#### Changed (BREAKING — DOM contract)

- The `<select>` now renders a placeholder `<option value="">` as its
  **first child**, in both the default and the custom-`children` code
  paths. Option count is therefore `locales.length + 1` and the option
  value list is `["", ...locales]`. Consumers asserting on option
  counts or indices must account for the leading placeholder — notably,
  the per-option `lang` attributes now start at index 1.
- The `<select>`'s own `value` is pinned to `""` and no longer tracks
  the active locale. After every change the DOM selection snaps back to
  the placeholder, so the closed control always reads
  `placeholder ?? label` and stays as narrow as that word.

#### Unchanged

- The behaviour contract: the resolved selection still lives in `value`
  / internal state, and `lang` / `dir` application, optional
  `localStorage` persistence, `navigator.language` detection,
  `onChange`, initial-value resolution, and SSR safety are all as in
  0.2.0. The placeholder carries no `lang` — it is not a locale.

#### Accessibility note

- Because the closed control always reads the placeholder,
  screen-reader users no longer hear the active locale announced as the
  combobox value. The document root's `lang` still reflects it, so
  voice switching is unaffected. Consumers who need the selection
  announced should surface it separately — as visible text or via a
  polite live region. See `docs/accessibility.md`.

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

### [0.1.0] — 2026-06-05

#### Added

- Initial implementation of `LocalePicker` for React 19.
- `LocalePicker.tsx` — function component with hooks
  (`useState`, `useEffect`, `useRef`). Carries the `"use client"`
  directive. Writes `lang` (BCP 47 hyphen form) and `dir` (`"rtl"` /
  `"ltr"`) to a target element (defaults to `document.documentElement`).
- `LocalePicker.test.tsx` — vitest spec with one assertion per
  acceptance criterion in `spec/index.md §7`. Covers pure helpers, the
  markup contract, the DOM apply contract, persistence, custom
  `target`, `applyDir={false}`, `children` render prop, navigator
  detection, and rest-prop spread.
- `locales.ts` — 436-row built-in table mapping locale code →
  English name. Also exports `RTL_LANGUAGE_TAGS` and
  `RTL_SCRIPT_SUBTAGS` for the RTL detection algorithm. Byte-identical
  to the Svelte counterpart.
- `locales.tsv` — canonical 436-row source for `locales.ts`. Byte-
  identical to the Svelte counterpart.
- `index.ts` — barrel re-export of `LocalePicker`, the pure helpers
  (`bcp47LocaleTag`, `isRtlLocale`, `localeName`,
  `matchNavigatorLanguage`), the static data exports
  (`defaultLocaleLabels`, `RTL_LANGUAGE_TAGS`, `RTL_SCRIPT_SUBTAGS`),
  the `Props` and `ChildArgs` types, and the default export.
- `spec/index.md` — canonical specification mirroring the Svelte
  counterpart's contract; spec version 0.1.0.
- `index.md` — comprehensive user guide with table of contents,
  quick start, props, custom rendering, persistence, navigator
  detection, RTL, accessibility, SSR, i18n integration, recipes,
  troubleshooting.
- `AGENTS.md` — AI-coding entrypoint.
- `AGENTS/` — five topic files for AI agents:
  `api.md`, `lifecycle.md`, `accessibility.md`, `ssr.md`, `testing.md`.
- `docs/` — six topic guides for humans:
  `accessibility.md`, `bcp47.md`, `concepts.md`,
  `i18n-integration.md`, `rtl.md`, `ssr.md`.
- `examples/` — ten runnable examples plus a `README.md` index:
  `01-radios.tsx`, `02-select.tsx`, `03-buttons.tsx`,
  `04-rtl-demo.tsx`, `05-nhs-style.tsx`, `06-with-react-intl.tsx`,
  `07-with-react-i18next.tsx`, `08-ssr-cookie.tsx`,
  `09-scoped-target.tsx`, `10-combobox.tsx`.

#### Parity with Svelte counterpart

This helper mirrors
`lily-design-system-svelte-helpers/@lilydesignsystem/svelte-locale-picker`:

- Same native `<select>` DOM contract.
- Same per-option `<option lang={tagFor(locale)}>` for WCAG 3.1.2.
- Same `lang` + `dir` apply target (default `document.documentElement`).
- Same BCP 47 hyphen-form normalisation on the wire.
- Same RTL detection algorithm (`RTL_LANGUAGE_TAGS` ∪ `RTL_SCRIPT_SUBTAGS`).
- Same initial-value resolution order (`value` > storage > navigator >
  `defaultValue` > `"en"` > `locales[0]`).
- Same `localStorage` try/catch persistence with silent error
  swallowing.
- Same `onChange(code)` callback firing after every apply, with
  consumer-form code (not BCP 47-normalised).
- Same `ChildArgs` shape passed to the render prop:
  `{ locales, value, setLocale, name, labelFor, tagFor, isRtl }`.
- Same `defaultLocaleLabels` 436-row table (byte-identical
  `locales.tsv`).

#### Differences from the Svelte counterpart

- `value` is a controlled prop paired with `onChange`, not a
  `$bindable()` two-way binding.
- `children` is a render prop function `(args: ChildArgs) => ReactNode`,
  not a `Snippet`.
- `className` not `class`.
- The select carries `"use client"` for the React Server Components
  boundary.
- SSR recipe uses Next.js App Router `cookies()` + a client component
  wrapper, not SvelteKit's `transformPageChunk`.
- Hooks (`useState`, `useEffect`, `useRef`) replace runes (`$state`,
  `$effect`, `$bindable`).
- `i18n-integration.md` covers the four common React i18n stacks
  (`react-intl`, `react-i18next`, Lingui, raw `Intl.*`) rather than the
  Svelte-specific four (`svelte-i18n`, Paraglide, Tolgee, raw `Intl.*`).

#### Tracking

- Package directory:
  `lily-design-system-react-helpers/lily-design-system-react-locale-picker/`
- Spec version: 0.1.0
- Created: 2026-06-05
- License: MIT or Apache-2.0 or GPL-2.0 or GPL-3.0 or BSD-3-Clause
- Contact: Joel Parker Henderson <joel@joelparkerhenderson.com>
