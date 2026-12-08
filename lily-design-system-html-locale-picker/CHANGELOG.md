# Changelog — `<locale-picker>` (HTML helper)

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## 0.4.0 — 2026-12-08

- **Behaviour change (tasks.md P48-T14b):** with `storageKey`, the starting value is no longer written to `localStorage`: nothing
  is stored on a first visit until the person chooses, as the theme picker already does. A stored choice is still restored.
- **Install change (tasks.md P50-T34):** `@lilydesignsystem/html-headless` is a peer dependency, `>=0.13.0 <1.0.0`, no longer a dependency:
  install it beside this package, so the app and the helper share one copy.
- Licence: OGL-UK-3.0 and CC-BY-SA-4.0 join the licences you may choose from.

## 0.3.3 — 2026-11-06

- Depends on `html-headless` ^0.10.0.

## 0.3.2 — 2026-11-05

- Depends on `html-headless` ^0.9.0.

## 0.3.0 — 2026-10-16

- Added `open` (property and attribute), `disabled` (property and attribute), an `openchange` event and an `onOpenChange` property, ported from the Svelte package's `open`, `onOpenChange` and `disabled` (spec "Open state and disabled"). `openchange` (detail: the new state) fires once for each change, from the user or from `open`, and not for an initial `open` attribute; opening from outside does not move focus; `disabled` disables the button and closes an open popup.

## 0.2.0 — 2026-10-04

**Added: picker tooltip (minor, additive).** The button now has a purely visual `<div class="locale-picker-tooltip" role="tooltip" hidden>` sibling holding its `label` text, shown on pointer hover (hoverable, WCAG 1.4.13) or keyboard focus, dismissible with `Escape`, never shown while the listbox is open, and deliberately not linked with `aria-describedby`. New `.locale-picker-tooltip` class hook; no new attributes or text. Spec clauses 37-42.

**Fixed: tooltip `Escape` now works wherever focus is (WCAG 1.4.13).** The `Escape` handler was on the button only, so a tooltip shown by pointer hover alone could not be dismissed. While visible, the tooltip now listens for `Escape` on the document (no `preventDefault`, no focus move); the listener is added only while visible and removed on hide, re-render and disconnect. Spec clause 43.

## 0.1.2 — 2026-10-01

**Dependency: `@lilydesignsystem/html-headless` widened to `^0.3.0`.**
This package imports `@lilydesignsystem/html-headless/components/listbox-controller.js`,
which no html-headless release before 0.3.0 actually delivered (0.1.x
lacks the module; 0.2.0 omitted it from the tarball and blocked it in
`exports`), so every earlier version of this package failed to import
from a real npm install with `ERR_PACKAGE_PATH_NOT_EXPORTED`.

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

**Internal refactor: now depends on `@lilydesignsystem/html-headless`'s
new `ListboxController` (`components/listbox-controller.js`) instead of
hand-rolling its own keyboard logic.** No change to the public API,
rendered markup, or keyboard contract — the full existing test suite
passes unchanged. See `@lilydesignsystem/html-headless`'s own
CHANGELOG for the module this depends on and why it had to be built
from scratch rather than extended (this catalog's headless `listbox`
was a markup-only stub with no working behaviour).

## 0.1.0 — 2026-09-16

**Package renamed: `lily-design-system-html-locale-picker` → `@lilydesignsystem/html-locale-picker`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-html-locale-picker`'s last published version (`0.2.0`);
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

Fixed: **a pointer click on the button opened and instantly closed the
popup**, making it unusable with a mouse. A trusted click targets the
icon `<span>`; opening runs the state sync, whose `replaceChildren()`
on the button content detaches that span mid-event, so when the same
click bubbled to the document, the outside-click containment check saw
a detached target, judged the click "outside", and closed the popup on
the very click that opened it. Synthetic `button.click()` targets the
button element, which survives the swap — which is why the whole suite
stayed green over it. The handler now judges the click by its
`composedPath()` snapshot, which is immune to mid-event re-renders,
and a regression test clicks the icon span and asserts the popup
stays open (confirmed to fail without the fix).

## 0.1.0 — 2026-07-30

First published release. Nothing earlier shipped, so the
accessibility hardening completed after the initial entry below is
part of 0.1.0 rather than a later version.

### Pointer-selection close audited (2026-07-31)

#### Unchanged

- The pointer-selection contract was audited across all seven catalogs
  after a report that a selection might leave the listbox open. This
  catalog already specified _and_ asserted the close (`§7.4` — "clicking
  an option selects it, applies it, and closes the listbox", with both
  `hidden` and `aria-expanded` checked), so it needed no change; the
  other six were brought up to it.

### Idempotent apply (2026-07-31)

#### Fixed

- **Applying the same locale twice is now a no-op**, so `localechange` fires
  once per changed value rather than once per apply.
  `attributeChangedCallback` runs on every `setAttribute("value", …)` —
  unchanged value included — so a listener that mirrored the value back
  onto the element re-entered apply without limit, re-writing the DOM and
  re-dispatching until the stack blew. Disconnecting clears the record,
  so a re-connected element applies again. Ported from the canonical
  Svelte helper, which had the same defect through its reactive effect.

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
  `aria-activedescendant` at an id that does not exist. (`openList()`
  used to refuse to open at all with zero options; it now opens an
  empty listbox with no active descendant, matching the canonical
  Svelte helper.)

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

First release under the name `@lilydesignsystem/html-locale-picker`.
The version resets to 0.1.0 because this package name has never been
published; a renamed package carries no release history.

#### Added

- `<locale-picker>` custom element: a headless BCP 47 locale control.
  It renders an icon button (🌐, U+1F310 GLOBE WITH MERIDIANS) that
  opens a WAI-ARIA APG listbox of locales. Light DOM only; ships no CSS.
- On each applied locale it sets `lang` (hyphenated BCP 47) and `dir`
  (`ltr`/`rtl`, auto-detected per script) on `target` (default
  `document.documentElement`), optionally persists to
  `localStorage[storageKey]`, and dispatches a `localechange`
  `CustomEvent`. It performs no translation.
- Class hooks `locale-picker`, `locale-picker-button`,
  `locale-picker-icon`, `locale-picker-list`,
  `locale-picker-option`.
- Named exports including `LocalePicker`, `localeName`,
  `matchNavigatorLanguage`, `nextLocalePickerId`; types
  `LocalePickerProps`, `LocalePickerChangeDetail`.

#### Changed

- Renamed from `lily-design-system-html-locale-select`. The custom
  element is `<locale-picker>` (was `<locale-picker>`), the class is
  `LocalePicker` (was `LocalePicker`), and the class hooks are
  `locale-picker*` (were `locale-picker*`). Behaviour is unchanged.

Previously released in-tree as `lily-design-system-html-locale-select`;
that history is preserved below and did not ship under the current
package name.

---

## Prior history — released in-tree as `lily-design-system-html-locale-select`

### Unreleased

#### Changed (BREAKING)

- **The control is no longer a native `<select>`.** It is now an
  **icon button that opens a dropdown listbox**, implementing the
  WAI-ARIA APG listbox pattern. The rendered root is a
  `<div class="locale-picker {class}">` containing a hidden
  `<input>`, a `<button class="locale-picker-button">` whose content
  defaults to `<span class="locale-picker-icon" aria-hidden="true">`
  carrying U+1F310 GLOBE WITH MERIDIANS, and a
  `<ul class="locale-picker-list" role="listbox" tabindex="-1"
hidden>` with one `<li class="locale-picker-option" role="option"
aria-selected lang="{tag}">` per locale.
- **`placeholder` is REMOVED** — attribute, property, and the
  `locale-picker-placeholder` class hook. It was a 0.3.0 mechanism
  for pinning a native `<select>`'s displayed text; there is no
  `<select>` left to pin. The "closed control always reads the
  placeholder word" tradeoff is gone with it.
- **Class hooks changed.** Added: `locale-picker-button`,
  `locale-picker-icon`, `locale-picker-list`. Removed:
  `locale-picker-placeholder`. `locale-picker` now names the `<div>`
  root (was the `<select>`); `locale-picker-option` now names an
  `<li>` (was an `<option>`).
- **Consumers must now supply positioning CSS.** The package ships
  no CSS, so the `<ul>` renders in normal flow until the root gets
  `position: relative` and the list `position: absolute`. Without it
  the dropdown pushes page content around every time it opens. All
  examples carry the minimum block; `examples/02-styling.html` is
  the reference.
- **New keyboard contract**, implemented in JS rather than inherited
  from the platform. Button: `ArrowDown` / `Enter` / `Space` open
  with the selected option active, `ArrowUp` opens with the last
  option active, and opening moves focus to the `<ul>`. List: arrows
  move the active option and **clamp** (no wrapping), `Home` / `End`
  jump to the ends, `Enter` / `Space` select and return focus to the
  button, `Escape` closes without changing the value, `Tab` closes
  without stealing focus back, and printable characters run a 500 ms
  typeahead over the option labels. Clicking outside the root, or
  focus leaving it, closes the list.
- **Reactivity change**: a `value` change no longer rebuilds the
  rendered DOM. Rebuilding while the listbox is open would destroy
  focus and the active descendant, so `value` only syncs the
  state-carrying attributes and re-applies. Structural attributes
  (`locales`, `locale-labels`, `label`, `name`, `class`) still
  rebuild, and close the list first.
- **Accessibility tradeoffs changed shape.** Three now apply, and
  they are documented in full in `docs/accessibility.md`: the
  control is icon-only, so `label` is the only accessible name it
  has and WCAG 2.5.3 Label in Name needs a visible label of the
  consumer's own; a hand-rolled listbox has weaker and more variable
  assistive-technology support than the native `<select>` it
  replaced and gets no native mobile picker; and the Unicode glyph
  renders as colour emoji, a monochrome glyph, or tofu depending on
  platform fonts. The compensating status region is more useful than
  before, not less — the closed button shows only a glyph.

#### Added

- **The default glyph gains U+FE0E VARIATION SELECTOR-15.**
  `GLOBE_WITH_MERIDIANS` is now `"\u{1F310}\uFE0E"` (two codepoints,
  was one). VS15 requests the _text_ presentation; without it
  browsers select the colour-emoji font and the globe renders blue,
  which did not match theme-picker's monochrome ◑. Verified in
  Chromium. Consumers comparing against the constant are unaffected;
  consumers hardcoding `"\u{1F310}"` in an equality check should
  import the constant instead.
- `renderButtonContent(): Node` — the overridable rendering hook,
  and this framework's stand-in for the `children` snippet / render
  prop / `ChildContent` the other Lily helpers accept. Whatever it
  returns replaces the default glyph inside the button; `this.value`,
  `this.open`, and `this.labelFor(...)` stand in for `ChildArgs`, and
  the hook re-runs on every structural rebuild _and_ every state sync
  (a `value` change, each open and close) so derived content tracks
  state the same way a reactive snippet would. The
  base class keeps the aria wiring and the whole keyboard contract,
  making this the only customisation path that cannot break
  accessibility. Note it re-runs on structural rebuilds only, not on
  a bare `value` change.
- Public listbox surface on the class: `open` (getter), `listId`
  (getter), `optionId(index)`, `openList(startIndex?)`,
  `closeList(refocus = true)`, plus `labelFor(code)` and
  `tagFor(locale)` promoted from private.
- New exports from `index.ts`: `GLOBE_WITH_MERIDIANS` (the default
  button glyph) and `nextLocalePickerId()` (the module-level id
  counter behind `listId` / `optionId`, deterministic and SSR-safe —
  no `Math.random()` or `Date.now()`).
- `data-active` on the keyboard-highlighted option, distinct from
  `aria-selected` on the applied one, and `aria-activedescendant` on
  the `<ul>` while open.
- A hidden `<input type="hidden" name="{name}">` inside the rendered
  root, preserving form participation now that there is no
  `<select>`.
- `docs/custom-rendering.md` — the two subclassing tiers, the
  `renderButtonContent()` recipes (SVG icon, visible text for WCAG
  2.5.3, live-updating button label), and the eight invariants a
  tier-2 subclass must preserve.

#### Unchanged

- Every attribute except `placeholder`; the `localechange`
  `CustomEvent` (same `{ locale }` detail, still `bubbles: true,
composed: true`); `lang` / `dir` application; BCP 47 normalisation;
  RTL detection; `localStorage` persistence; navigator detection;
  initial-value resolution; the exported pure helpers; per-option
  `lang` for WCAG 3.1.2; and SSR safety.

#### Renamed (examples)

- `examples/01-default.html` → `examples/01-basic.html`, matching
  theme-picker's `01-basic.html` so the two helpers offer the same
  entry-point example under the same name. Inbound links in
  `examples/README.md` and `docs/accessibility.md` updated.
- `examples/01-radios.html` → `examples/01-default.html`.
- `examples/02-select.html` → `examples/02-styling.html`.

The last two were named for rendering models the element no longer
uses. (`03-buttons.html` keeps its name: it is a tier-2 subclass that
really does render a button group.)

#### Added (docs)

Docs brought to parity with theme-picker, so the two helpers offer
the same file shape. Written for locale-picker rather than
copy-pasted:

- `docs/attributes-reference.md` — field-by-field reference for every
  attribute and property, including the inverted `apply-dir` boolean
  and the four-step label fall-through.
- `docs/styling.md` — the five class hooks, the
  `[data-active]` vs `[aria-selected]` distinction, the `hidden`
  trap, per-script font tuning keyed off the `lang` each option
  carries, and why logical properties are mandatory in a control that
  writes `dir` to its own container.
- `docs/recipes.md` — task-shaped snippets: server-side
  `Accept-Language` negotiation reusing the exported
  `matchNavigatorLanguage`, cookie persistence, endonym labels,
  scoped `target` preview, cross-tab sync.
- `docs/troubleshooting.md` — symptom-first fixes, including the
  RTL-positioning failure unique to this control.

theme-picker's topic-specific docs (`preloading.md`) have no locale
counterpart and were not invented; locale-picker's
(`bcp47.md`, `rtl.md`, `concepts.md`, `i18n-integration.md`) stay.

### 0.3.0 — 2026-07-20

#### Changed (BREAKING)

- The closed `<select>` now always reads a placeholder word instead
  of the active locale name, so the control stays as narrow as that
  word. The element renders a component-owned placeholder
  `<option class="locale-picker-option locale-picker-placeholder" value="" selected>`
  as the first child of the `<select>`, before the real options and
  before any consumer-supplied custom option rendering. The
  placeholder carries no `lang` — it is not a locale.
- **DOM contract change**: the `<select>` now has
  `locales.length + 1` options (was `locales.length`), and the
  option `value` list is `["", ...locales]` (was `locales`).
  Per-option `lang` assertions shift by one index.
- **DOM contract change**: the rendered `<select>`'s own `value` is
  always `""` and no longer tracks the selection. On `change` the
  element reads the chosen code, snaps `select.value` back to `""`,
  and assigns the host's `value`. Read the selection from
  `el.value` or the `localechange` detail — never from the rendered
  `<select>`.
- **Accessibility tradeoff**: a screen-reader user no longer hears
  the active locale announced as the combobox value. Consumers who
  need it should surface the active locale in visible text or a
  polite live region — see `docs/accessibility.md`. The target's
  `lang` / `dir` are still written, so AT pronunciation is
  unaffected.

#### Added

- `placeholder` attribute / property (optional, string). Text of the
  placeholder option; defaults to `label`, keeping the package free
  of hardcoded user-facing strings. Observed, so changing it
  re-renders.
- `index.md` documents the `.locale-picker-placeholder` class hook
  and a `field-sizing: content` / `max-width` width recipe.

#### Unchanged

- `value` remains the real selection; `lang` / `dir` application,
  `localStorage` persistence, navigator detection, the
  `localechange` event, and initial-value resolution all behave
  exactly as before.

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

Initial release. Ported from the Svelte canonical
`@lilydesignsystem/svelte-locale-picker`. The DOM contract,
behaviour, and acceptance criteria match the canonical clause-for-
clause.

#### Added

- `<locale-picker>` custom element extending `HTMLElement`.
- Side-effectful registration in `index.ts`, guarded by
  `customElements.get("locale-picker")` for idempotence.
- Required attributes: `label`, `locales` (CSV).
- Optional attributes: `value`, `default-value`, `storage-key`,
  `detect-from-navigator`, `name`, `apply-dir`, `locale-labels`
  (JSON), `class`.
- Mirroring JS properties for every observed attribute.
- `el.locales`: `string[]` getter / setter — CSV-encoded in the
  attribute.
- `el.localeLabels`: `Record<string, string>` getter / setter —
  JSON-encoded in the attribute.
- `el.target`: `HTMLElement | null` — JS-only (no attribute form).
- `localechange` `CustomEvent` (`bubbles: true, composed: true`)
  with `detail: { locale: string }`.
- Pure exports: `bcp47LocaleTag`, `isRtlLocale`, `localeName`,
  `matchNavigatorLanguage`.
- Reference exports: `defaultLocaleLabels`, `RTL_LANGUAGE_TAGS`,
  `RTL_SCRIPT_SUBTAGS`.
- Type exports: `LocalePickerProps`, `LocalePickerChangeDetail`.
- Built-in 436-row English-name table (`locales.ts`, sourced from
  `locales.tsv`).
- Acceptance criteria in `spec/index.md` §7; one vitest test per clause
  in `locale-picker.test.ts`.
- Documentation: `docs/concepts.md`, `docs/accessibility.md`,
  `docs/bcp47.md`, `docs/rtl.md`, `docs/ssr.md`,
  `docs/i18n-integration.md`.
- Examples: 10 self-contained `.html` files under `examples/`
  covering the default `<select>`, custom `<select>` styling,
  buttons, RTL, NHS-style banner, FormatJS, native `Intl.*`, SSR
  cookie pre-seed, scoped target, and combobox.

#### Conventions

- Light DOM rendering — no Shadow DOM.
- One rendered `<select class="locale-picker {class}"
aria-label="{label}" name="{name}">` per select.
- Each `<option>` carries its own `lang` for WCAG 3.1.2 (Language of
  Parts) pronunciation hints.
- `<html lang="{tag}">` (BCP 47 hyphen form) on
  `el.target ?? document.documentElement` on every successful
  apply.
- `<html dir="{ltr|rtl}">` written by default; suppressed when
  `apply-dir="false"`.
- `localStorage` persistence opt-in via `storage-key`; read / write
  errors silently swallowed.
- Navigator detection opt-in via `detect-from-navigator`; simple
  exact-then-language match, not RFC 4647 best-fit.
- Initial value resolves from
  `value > localStorage > navigator > default-value > "en" >
locales[0]`.

#### Spelling note

The HTML catalog uses `bcp47LocaleTag` (American style, no
hyphenated capitalisation) to match DOM-API convention. The Svelte
canonical uses `bcp47LocaleTag` too — both packages agree on this
one. Other helper names mirror the Svelte canonical exactly:
`isRtlLocale`, `localeName`, `matchNavigatorLanguage`.

#### Subclassing for custom rendering

Custom rendering happens by extending the `LocalePicker` class and
overriding `connectedCallback` / `attributeChangedCallback`
(private methods cannot be overridden). The base class keeps
owning the lifecycle (`lang` / `dir` writes, `localStorage`,
`localechange` event).

> Superseded: the Unreleased entry above adds
> `renderButtonContent()` as a safer tier-1 hook, and the current
> guide is [`docs/custom-rendering.md`](./docs/custom-rendering.md).
> Examples [03-buttons.html](./examples/03-buttons.html),
> [05-nhs-style.html](./examples/05-nhs-style.html), and
> [10-combobox.html](./examples/10-combobox.html) remain the
> post-processing (tier-2) demonstrations.

[Unreleased]: https://github.com/lilydesignsystem/lily-design-system
[0.3.0]: https://github.com/lilydesignsystem/lily-design-system
[0.1.0]: https://github.com/lilydesignsystem/lily-design-system
