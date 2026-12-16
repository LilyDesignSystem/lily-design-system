# Changelog — `<theme-picker>` (HTML helper)

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

## 0.7.0 — 2026-12-16

- Released to npm `latest` with the changes made in `lily-design-system-html-theme-picker/` since 0.6.0; see the monorepo history for this directory.

## 0.6.0 — 2026-11-24

- **Behaviour change:** the theme cookie is off by default (tasks.md P41-T5c). With the `cookie-name` attribute unset, a choice is kept in `localStorage` under `lily-{name}` and in no cookie; name one, such as `cookie-name="lily-theme"`, to keep it in a first-party cookie too, for a server-rendered page. From 2026-11-16 both were on by default. An app that reads the `lily-theme` cookie on its server must now set `cookie-name`.

## 0.5.0 — 2026-11-22

- **Order change:** the themes are listed in one list sorted by the name shown (`sortThemes`, default on; turn it off to keep the order given), compared with the page's language from `<html lang>`, so "NHS England (patients)" is under N.

## 0.4.0 — 2026-11-16

- **Behaviour change:** the choice is kept in both `localStorage` and the cookie by default, under `lily-{name}`
  (`lily-theme`); an empty attribute turns one off. Neither is written on the first load, only when the choice changes.
- "Follow this device" and the theme cookie, ported from the Svelte reference. Attributes: `system-label`, `system-themes="light,dark"` and `cookie-name` (properties `systemLabel`, `systemThemes`, `cookieName`); the `themechange` detail is `{ theme, choice }`.
- The change callback also receives the choice, `"system"` or the slug.
- New exports from `theme-choice.ts` (copied from `shared/`): `SYSTEM_THEME`, `resolveTheme`, `readThemeCookie`,
  `themeCookie`, `THEME_COOKIE_MAX_AGE` and the rest.

## 0.3.2 — 2026-11-06

- Depends on `html-headless` ^0.10.0.

## 0.3.1 — 2026-11-05

- Depends on `html-headless` ^0.9.0.

## 0.3.0 — 2026-10-16

- Added `open` (property and attribute), `disabled` (property and attribute), an `openchange` event and an `onOpenChange` property, ported from the Svelte package's `open`, `onOpenChange` and `disabled` (spec "Open state and disabled"). `openchange` (detail: the new state) fires once for each change, from the user or from `open`, and not for an initial `open` attribute; opening from outside does not move focus; `disabled` disables the button and closes an open popup.

## 0.2.0 — 2026-10-04

**Added: picker tooltip (minor, additive).** The button now has a purely visual `<div class="theme-picker-tooltip" role="tooltip" hidden>` sibling holding its `label` text, shown on pointer hover (hoverable, WCAG 1.4.13) or keyboard focus, dismissible with `Escape`, never shown while the listbox is open, and deliberately not linked with `aria-describedby`. New `.theme-picker-tooltip` class hook; no new attributes or text. Spec clauses 26-31.

**Fixed: tooltip `Escape` now works wherever focus is (WCAG 1.4.13).** The `Escape` handler was on the button only, so a tooltip shown by pointer hover alone could not be dismissed. While visible, the tooltip now listens for `Escape` on the document (no `preventDefault`, no focus move); the listener is added only while visible and removed on hide, re-render and disconnect. Spec clause 32.

## 0.1.2 — 2026-10-01

**Dependency: `@lilydesignsystem/html-headless` widened to `^0.3.0`.**
This package imports `@lilydesignsystem/html-headless/components/listbox-controller.js`,
which no html-headless release before 0.3.0 actually delivered (0.1.x
lacks the module; 0.2.0 omitted it from the tarball and blocked it in
`exports`), so every earlier version of this package failed to import
from a real npm install with `ERR_PACKAGE_PATH_NOT_EXPORTED`. No source
change.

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

**Package renamed: `lily-design-system-html-theme-picker` → `@lilydesignsystem/html-theme-picker`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-html-theme-picker`'s last published version (`0.2.0`);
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

- **Applying the same theme twice is now a no-op**, so `themechange` fires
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

### Initial entry — 2026-07-21

First release under the name `@lilydesignsystem/html-theme-picker`.
The version resets to 0.1.0 because this package name has never been
published; a renamed package carries no release history.

#### Added

- `<theme-picker>` custom element: a headless, runtime theme-CSS
  loader. It renders an icon button (◑, U+25D1, exported as
  `CIRCLE_WITH_RIGHT_HALF_BLACK`) that opens a WAI-ARIA APG listbox of
  themes. Light DOM only; ships no CSS.
- On each applied theme it sets the `href` of one managed
  `<link rel="stylesheet" data-lily-theme-picker="{name}">` in
  `document.head`, sets `data-theme` on `target` (default
  `document.documentElement`), optionally persists to
  `localStorage[storageKey]`, and dispatches a `themechange`
  `CustomEvent`.
- Observed attributes `label`, `themes-url`, `themes`, `value`,
  `default-value`, `storage-key`, `detect-from-system`, `name`,
  `extension`, `theme-labels`, `class`, each with a mirrored property.
- Class hooks `theme-picker`, `theme-picker-button`,
  `theme-picker-icon`, `theme-picker-list`, `theme-picker-option`.
- Named exports `ThemePicker`, `themeName`, `matchSystemTheme`,
  `normalizeThemesUrl`, `themeHref`, `nextThemePickerId`,
  `CIRCLE_WITH_RIGHT_HALF_BLACK`; types `ThemePickerProps`,
  `ThemePickerChangeDetail`.

#### Changed

- Renamed from `lily-design-system-html-theme-select`. The custom
  element is `<theme-picker>` (was `<theme-picker>`), the class is
  `ThemePicker` (was `ThemePicker`), the class hooks are
  `theme-picker*` (were `theme-picker*`), and the managed link's
  attribute is `data-lily-theme-picker` (was
  `data-lily-theme-select`). The rename removes the collision with the
  Lily catalog component of the same old name. Behaviour is unchanged.

Previously released in-tree as `lily-design-system-html-theme-select`;
that history is preserved below and did not ship under the current
package name.

---

## Prior history — released in-tree as `lily-design-system-html-theme-select`

### Unreleased

- `variant="select"` renders a native `<select>` instead of the icon button and listbox (RFC 3 prototype, ported from
  the Svelte reference 2026-10-30). Opt-in; the default is unchanged. See `spec/index.md`, "Native select variant".

#### Changed (BREAKING)

- **`<theme-picker>` is no longer a native `<select>`.** It now
  renders an **icon button that opens a dropdown listbox**, following
  the WAI-ARIA APG listbox pattern. The rendered root is a
  `<div class="theme-picker {class}">` containing a hidden
  `<input>`, a `<button class="theme-picker-button">` with
  `aria-haspopup="listbox"` / `aria-expanded` / `aria-controls`, and a
  `<ul class="theme-picker-list" role="listbox">` with one
  `<li class="theme-picker-option" role="option">` per theme. Light
  DOM as before.
- **The `placeholder` attribute / property is REMOVED.** It existed
  in 0.3.0 only to pin the displayed text of the native `<select>`;
  there is no `<select>` left to pin. The
  `theme-picker-placeholder` class hook is removed with it, as is
  the "closed control always reads the placeholder word" tradeoff.
- **Class-hook contract changed.** `theme-picker` now names the root
  `<div>`. Added: `theme-picker-button`, `theme-picker-icon`,
  `theme-picker-list`. Kept: `theme-picker-option` (now on an
  `<li>`, not an `<option>`). Removed: `theme-picker-placeholder`.
  New state selectors: `[data-active]` for the
  keyboard-highlighted option and `[aria-selected]` for the chosen
  one — they are different things and should be styled differently.
- **Consumers must now supply positioning CSS.** The package still
  ships no CSS, and that now includes the dropdown: the `<ul>`
  renders in normal flow and pushes content down until the consumer
  gives the root `position: relative` and the list
  `position: absolute`. A `display` rule on `.theme-picker-list`
  also overrides the UA `[hidden] { display: none }`, so it must be
  re-asserted or scoped with `:not([hidden])`. Worked example in
  `docs/styling.md`.
- **New keyboard contract**, implemented in JS rather than inherited
  from the platform. Button: `ArrowDown` / `Enter` / `Space` open on
  the selected option, `ArrowUp` opens on the last. List (which
  holds focus while open): arrows move the active option and clamp
  without wrapping, `Home` / `End` jump to the ends, `Enter` /
  `Space` select and return focus to the button, `Escape` closes
  without changing the value, `Tab` closes without stealing focus,
  and printable characters run a typeahead over the option labels
  with a 500 ms buffer. Clicking outside the root, or focus leaving
  it, closes the list.
- **Focus model changed.** Focus sits on the `<ul>` while open, never
  on an `<li>`; the highlighted option is conveyed by
  `aria-activedescendant`, present only while open. Consumer CSS
  must style `.theme-picker-option[data-active]` — `:focus` never
  matches an option — and `.theme-picker-list:focus-visible`.
- **Form participation moved to a hidden `<input>`.** A listbox is
  not a form control, so `name` now lands on
  `<input type="hidden">`. It still doubles as the managed
  `<link data-lily-theme-picker="{name}">` discriminator.
- **Accessibility tradeoffs changed.** The old placeholder tradeoff
  is gone. Three new ones replace it, documented in
  `spec/index.md` §6.5 and `docs/accessibility.md`: the control is
  icon-only, so `aria-label` is the entire accessible name and the
  control fails WCAG 2.5.3 Label in Name without a consumer-supplied
  visible label; a hand-rolled APG listbox has weaker and more
  variable AT support than a native `<select>` and gets no mobile OS
  picker; and the button's Unicode glyph renders differently per
  platform (no font is bundled) and can come out as tofu.

#### Added

- **`themeName(theme)` — exported label resolver.** Title-cases each
  hyphen-separated word of a slug (`"high-contrast"` →
  `"High Contrast"`). This is the mirror of locale-picker's
  `localeName(code)`; examples across the catalogs had been
  hand-duplicating the rule. `labelFor()` now delegates to it, so
  there is exactly one implementation. Exported from
  `theme-picker.ts` and the `index.ts` barrel.
- **`detect-from-system` — system colour-scheme detection.** New
  boolean observed attribute with a mirrored `el.detectFromSystem`
  property, following the same convention as locale-picker's
  `detect-from-navigator` (absent → false; present → true;
  `="false"` → false). When set, and only when `value` is empty and
  storage is empty, the initial theme is resolved from
  `prefers-color-scheme`.
- **`matchSystemTheme(themes)` — exported pure helper.** The mirror
  of `matchNavigatorLanguage(navLangs, locales)`. Reads
  `matchMedia("(prefers-color-scheme: dark)")` and maps it to the
  `"dark"` / `"light"` slug. Returns `""` when that slug is not in
  `themes`, **or when `matchMedia` is unavailable** — the SSR case,
  and also jsdom, which does not implement it either.
- Initial-value resolution now reads
  `value > storage > detection > default-value > "light" > themes[0]`,
  placing detection in the same slot navigator detection occupies for
  locale-picker. An explicit `value` and a stored past choice both
  still outrank the OS preference.
- `renderButtonContent(): Node` — the overridable rendering hook,
  and this framework's stand-in for the `children` snippet / render
  prop / slot the Svelte, React, and Vue siblings expose. Whatever
  `Node` it returns replaces the default glyph inside the button;
  `this.value`, `this.open`, and `this.labelFor(...)` stand in for
  the `ChildArgs` the other frameworks pass, and the hook re-runs on
  every structural rebuild _and_ every state sync (a `value` change,
  each open and close) so derived content tracks state the same way
  a reactive snippet would. The base class keeps
  building the button and listbox, so all the aria wiring and the
  whole keyboard contract survive. This is the recommended
  customisation path — the only one that cannot break accessibility.
- Public listbox API: `get open()`, `get listId()`,
  `optionId(index)`, `openList(startIndex?)`, and
  `closeList(refocus = true)`.
- `labelFor(code)` is now public (was the private `#labelFor`), so
  status regions and subclasses can resolve a slug to its display
  label with `theme-labels` applied.
- `CIRCLE_WITH_RIGHT_HALF_BLACK` — the default button glyph, U+25D1
  (`&#9681;`), exported from `theme-picker.ts` and `index.ts`.
- `nextThemePickerId()` — the module-level id counter behind
  `listId` / `optionId`, exported. Ids are stable and SSR-safe: no
  `Math.random()`, no `Date.now()`.
- `docs/styling.md` documents the new hooks, the `[data-active]` vs
  `[aria-selected]` distinction, the positioning requirement, the
  `[hidden]` trap, and a complete worked example.
- `docs/custom-rendering.md` rewritten around the two customisation
  tiers, with the invariants a structure-replacing subclass must
  preserve.
- Examples 1 and 9 now ship the minimum dropdown CSS; example 9
  demonstrates `renderButtonContent()` with an inline SVG and with a
  glyph-plus-theme-name button.

#### Unchanged

- Every other attribute, the `themechange` `CustomEvent` (same
  detail shape, still `bubbles: true, composed: true`), the managed
  `<link>` swap, `data-theme` application, `localStorage`
  persistence, initial-value resolution, SSR safety, the
  no-hardcoded-strings i18n rule, and the pure helpers
  `normalizeThemesUrl` / `themeHref`.
- The sibling `<text-size-picker>` keeps its native `<select>` and
  is unaffected by this change.

### 0.3.0 — 2026-07-20

#### Changed (BREAKING)

- The closed `<select>` now always reads a placeholder word instead
  of the active theme name, so the control stays as narrow as that
  word. The element renders a component-owned placeholder
  `<option class="theme-picker-option theme-picker-placeholder" value="" selected>`
  as the first child of the `<select>`, before the real options and
  before any consumer-supplied custom option rendering.
- **DOM contract change**: the `<select>` now has
  `themes.length + 1` options (was `themes.length`), and the option
  `value` list is `["", ...themes]` (was `themes`).
- **DOM contract change**: the rendered `<select>`'s own `value` is
  always `""` and no longer tracks the selection. On `change` the
  element reads the chosen slug, snaps `select.value` back to `""`,
  and assigns the host's `value`. Read the selection from
  `el.value` or the `themechange` detail — never from the rendered
  `<select>`.
- **Accessibility tradeoff**: a screen-reader user no longer hears
  the active theme announced as the combobox value. Consumers who
  need it should surface the active theme in visible text or a
  polite live region — see `docs/accessibility.md`.

#### Added

- `placeholder` attribute / property (optional, string). Text of the
  placeholder option; defaults to `label`, keeping the package free
  of hardcoded user-facing strings. Observed, so changing it
  re-renders.
- `docs/styling.md` documents the `.theme-picker-placeholder` class
  hook and a `field-sizing: content` / `max-width` width recipe.

#### Unchanged

- `value` remains the real selection; `data-theme` application, the
  managed `<link>` href swap, `localStorage` persistence, the
  `themechange` event, and initial-value resolution all behave
  exactly as before.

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

Initial release. Ported from the Svelte canonical
`@lilydesignsystem/svelte-theme-picker`. The DOM contract,
behaviour, and acceptance criteria match the canonical clause-for-
clause.

#### Added

- `<theme-picker>` custom element extending `HTMLElement`.
- Side-effectful registration in `index.ts`, guarded by
  `customElements.get("theme-picker")` for idempotence.
- Required attributes: `label`, `themes-url`, `themes` (CSV).
- Optional attributes: `value`, `default-value`, `storage-key`,
  `name`, `extension`, `theme-labels` (JSON), `class`.
- Mirroring JS properties for every observed attribute.
- `el.themes`: `string[]` getter / setter — CSV-encoded in the
  attribute.
- `el.themeLabels`: `Record<string, string>` getter / setter —
  JSON-encoded in the attribute.
- `el.target`: `HTMLElement | null` — JS-only (no attribute form).
- `themechange` `CustomEvent` (`bubbles: true, composed: true`)
  with `detail: { theme: string }`.
- Pure exports: `normalizeThemesUrl`, `themeHref`.
- Type exports: `ThemePickerProps`, `ThemePickerChangeDetail`.
- 13 acceptance criteria in `spec/index.md` §7; one vitest test per
  clause in `theme-picker.test.ts`.

#### Conventions

- Light DOM rendering — no Shadow DOM.
- One managed `<link rel="stylesheet" data-lily-theme-picker="{name}">`
  per select; reused across theme changes, garbage-collected when
  no select with the same `name` remains in the document.
- `data-theme="{slug}"` on `el.target ?? document.documentElement`
  on every successful apply.
- `localStorage` persistence opt-in via `storage-key`;
  read/write errors silently swallowed.
- Initial value resolves from
  `value > localStorage > default-value > "light" > themes[0]`.

#### Spelling note

The HTML catalog uses `normalizeThemesUrl` (American `z`) to match
DOM-API convention. The Svelte canonical uses `normaliseThemesUrl`
(British `s`). Consumers porting between frameworks rename the
import.

#### Subclassing for custom rendering

Custom rendering happens by extending the `ThemePicker` class and
overriding `connectedCallback` / `attributeChangedCallback` (private
methods cannot be overridden). The base class keeps owning the
lifecycle (managed `<link>`, `data-theme` write, `themechange`
event). See `docs/custom-rendering.md`.

(Superseded in Unreleased: `renderButtonContent()` is now the
supported hook for custom button content.)

[Unreleased]: https://github.com/lilydesignsystem/lily-design-system
[0.3.0]: https://github.com/lilydesignsystem/lily-design-system
[0.1.0]: https://github.com/lilydesignsystem/lily-design-system
