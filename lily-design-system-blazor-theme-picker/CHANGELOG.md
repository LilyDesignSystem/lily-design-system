# Changelog — ThemePicker (Blazor)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## 0.8.0 — 2026-12-31

- **Fixed: a choice made in the first moments is kept** (tasks.md P108-T1). The picker reads the stored value after its first
  render; a choice made before that read came back was replaced on the page, and in `Value`, by the default.
- **Fixed: works under a Content Security Policy without `'unsafe-eval'`** (tasks.md P108-T1). The browser code is now a script
  file of the package, `_content/LilyDesignSystem.Blazor.ThemePicker/ThemePicker.razor.js`, instead of text run through `eval`,
  which such a policy stopped without a word. Your app must serve static web assets, as the Blazor templates do. A script that
  cannot be loaded, or that fails, now raises a `JSException` instead of being ignored.
- A bUnit test that stubbed `eval` stubs the module instead: `JSInterop.SetupModule(...)`, or loose mode.

## 0.7.0 — 2026-12-16

- Released to NuGet with the changes made in `lily-design-system-blazor-theme-picker/` since 0.6.0; see the monorepo history for this directory.

## 0.6.0 — 2026-11-24

- **Behaviour change:** the theme cookie is off by default (tasks.md P41-T5c). With `CookieName` unset, a choice is kept in `localStorage` under `lily-{name}` and in no cookie; name one, such as `CookieName="lily-theme"`, to keep it in a first-party cookie too, for a server-rendered page. From 2026-11-16 both were on by default. An app that reads the `lily-theme` cookie on its server must now set `CookieName`.

## 0.5.1 — 2026-11-24

- Targets .NET 11 (`net11.0`); the previous release targeted .NET 10.

## 0.5.0 — 2026-11-16

- **Behaviour change:** the choice is kept in both `localStorage` and the cookie by default, under `lily-{Name}`
  (`lily-theme`); an empty `StorageKey` or `CookieName` turns one off. Neither is written on the first load, only when
  the choice changes (before, `StorageKey` also wrote on every apply).
- "Follow this device" and the theme cookie, ported from the Svelte reference. Parameters: `SystemLabel`, `SystemThemes`
  (`ThemePickerSystemThemes(Light, Dark)`) and `CookieName`. `Value` holds the choice (`"system"` or the slug) and
  `OnChange` the theme applied. While following, a `matchMedia` listener calls `OnColorSchemeChanged` (`[JSInvokable]`);
  the component is now `IAsyncDisposable` and removes it. New statics `ResolveTheme`, `ThemeCookie`, `ReadThemeCookie`
  (a server reads the cookie with it) and the constants `SystemTheme`, `ThemeCookieMaxAge`.
- `variant="select"` renders a native `<select>` instead of the icon button and listbox (RFC 3 prototype, ported from
  the Svelte reference 2026-10-30). Opt-in; the default is unchanged. See `spec/index.md`, "Native select variant".

## 0.4.0 — 2026-10-16

- Added `Open` (bindable: `@bind-Open`, with `OpenChanged`) and `Disabled`, ported from the Svelte package's `open`, `onOpenChange` and `disabled` (spec "Open state and disabled"). `OpenChanged` is raised with the new state whenever the picker changes it (the user's action, or `Disabled` closing it); changing `Open` from the parent opens or closes the popup without moving focus; `Disabled` disables the button.

## 0.3.0 — 2026-10-04

**Added (minor, additive): picker tooltip.** A new `.theme-picker-tooltip` element
(`<div role="tooltip">`, a sibling right after the icon button, always rendered, `hidden` at rest)
holding the button's `Label` text, shown on pointer hover (hoverable) and keyboard focus, dismissed
by `Escape`, never shown while the popup is open. No new parameters, no new English text, no
`aria-describedby`. Blazor deviation: keyboard focus is told from pointer focus via
`@onmousedown` + `@onfocus` rather than `:focus-visible` (no JS interop). 6 new tests.

**Tooltip Escape works wherever focus is inside the picker.** `@onkeydown` on the root and tooltip dismisses a visible tooltip, not just on the button (WCAG 1.4.13). Blazor deviation: no document-level listener without JS interop, so Escape with focus entirely outside the picker (hover only) is not supported. 2 new tests.

## 0.1.1 — 2026-09-21

**Internal refactor: now depends on `LilyDesignSystem.Blazor.Headless`'s
`IconButton` and `Listbox` instead of hand-rolling their equivalents.**
No change to the public API, rendered markup (class names, ids, ARIA
attributes), or keyboard contract — the full existing test suite
(39 tests) passes unchanged. `Listbox` in this catalog was built from
scratch (unlike the JS catalogs, it had no prior keyboard logic to
extend) and deliberately does not query a live DOM for its options —
Blazor has no synchronous DOM access without JS interop — instead
taking `OptionCount`/`OptionId`/`OptionLabel` as parameters, mirroring
this component's own pre-refactor `ActiveDescendantId`/`OptionId`
pattern. See `LilyBlazorHeadless`'s own CHANGELOG (root CHANGELOG.md)
for the full extension.

## 0.2.0 — 2026-09-16

### Changed (BREAKING)

- **Default icon changed from a Unicode glyph to a bundled SVG.** The
  button now renders an inline `<svg viewBox="0 0 16 16" aria-hidden="true">`
  (contrast/half-circle design, `stroke="currentColor"`, `stroke-width="1.6"`,
  round caps/joins, explicit `width="1.05rem" height="1.05rem"`) instead
  of a text glyph. Renders identically on every platform and font
  stack — no missing-glyph "tofu" risk, no per-glyph optical-scale correction to
  maintain. The public constant **`CircleWithRightHalfBlack`** (◑
  U+25D1) is **removed, not renamed** — there is no longer a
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
  tab stop after the picker; the divergence is recorded in spec §6.4.
- **Typeahead follows the APG single-character rule** (canonical
  §7.22). A single character advances to the _next_ matching option,
  and repeating that character cycles through the matches; only a
  buffer of differing characters refines the match anchored on the
  active option. Previously a character that matched the active option
  went nowhere.

#### Added

- **`PageUp` / `PageDown`** move the active option by ten, clamped —
  an APG-optional key for long lists (canonical §7.23).
- Internal `ButtonReferenceId` / `ListReferenceId` test seams
  (InternalsVisibleTo), so the bUnit suite can compare recorded
  `FocusAsync` interop targets the way the DateTimePicker suite does.

#### Fixed

- Opening with an empty option list no longer refuses to open (and, as
  in the canonical fix, never points `aria-activedescendant` at an id
  that does not exist): the active index is `-1` and the attribute is
  simply absent (canonical §7.24).

### Initial entry — 2026-07-21

Renamed from `lily-design-system-blazor-theme-select` to
`lily-design-system-blazor-theme-picker`. The NuGet package is now
`LilyDesignSystem.Blazor.ThemePicker`.

The rename is the whole change: no behaviour, no API semantics and no
DOM structure moved. This release ships the code exactly as it stood
under the old name, including everything previously listed as
Unreleased there.

Renamed in this package:

- Component and context: `ThemePicker` -> `ThemePicker`,
  `ThemeSelectContext` -> `ThemePickerContext`.
- Class hooks: `.theme-picker`, `-button`, `-icon`, `-list`, `-option`
  -> `.theme-picker`, `-button`, `-icon`, `-list`, `-option`.
- The managed `<link>` discriminator: `data-lily-theme-select` ->
  `data-lily-theme-picker`.
- Generated element ids: `theme-picker-{n}` -> `theme-picker-{n}`.
- Files: `ThemePicker.razor{,.cs}` -> `ThemePicker.razor{,.cs}`,
  `ThemeSelectTests.cs` -> `ThemePickerTests.cs`,
  `examples/MultipleSelects.razor` -> `examples/MultiplePickers.razor`.

`ThemeName`, `ThemesUrl`, `MatchSystemTheme` and every parameter name
are unchanged — they never said "select".

**Version reset to 0.1.0.** Nothing has ever been published under the
new package id, so a `0.4.0` here would imply releases that never
existed. The history below belongs to `lily-design-system-blazor-theme-select`
and is kept for provenance.

Upgrading: rename the package reference, the component tag, and the CSS
selectors. Nothing else moves.

---

## Prior history — released in-tree as `lily-design-system-blazor-theme-select`

#### Unreleased

##### Added

- **`ThemePicker.ThemeName(string slug)` — public static.** The single
  implementation of the default label rule (`"high-contrast"` ->
  `"High Contrast"`). The private instance `LabelFor` now delegates to
  it, so there is exactly one copy of the rule; `ThemeLabels` still
  overrides. Previously the rule lived only in a private method, which
  forced every example across the seven catalogs to hand-duplicate the
  title-casing. Mirrors `Locales.LocaleName` on LocalePicker.
- **`DetectFromSystem` parameter (`bool`, default `false`).** Opt in to
  resolving `prefers-color-scheme` on first visit. Slots into the
  resolution order in the position navigator detection occupies for
  LocalePicker:

  ```
  Value > StorageKey > DetectFromSystem > DefaultValue > "light" > Themes[0]
  ```

  A returning visitor's stored choice therefore always beats the OS
  preference; detection only ever decides the first visit. Off by
  default, so no existing behaviour changes.

- **`ThemePicker.MatchSystemTheme(bool? prefersDark, themes)` — public
  static.** The pure decision behind `DetectFromSystem`: maps an OS
  colour-scheme preference onto a supported slug, returning `""` when
  the slug is not offered **or when `prefersDark` is null**, which is
  how "matchMedia unavailable" (prerender, static SSR, a host without
  the API) is represented. Mirrors
  `Locales.MatchNavigatorLanguage(navLangs, locales)`, which takes its
  browser-read input the same way — the interop probe reads the
  browser, the pure function makes the decision and is separately
  testable.

##### Changed

- `examples/SystemPreference.razor` and the "Follow the OS colour
  scheme on first visit" recipe now use `DetectFromSystem` instead of
  hand-resolving the media query in `OnAfterRenderAsync` and passing
  the result as `DefaultValue`. The old approach still works but gets
  the precedence subtly wrong.
- `spec/index.md` §8 no longer lists "a `prefers-color-scheme`
  integration" as out of scope. A _live_ subscription remains out of
  scope: re-theming a page when the OS flips while the tab is open
  would fight a selection the user made by hand.

##### Changed (BREAKING)

- **The control is no longer a native `<select>`.** It is now an icon
  button that opens a dropdown listbox, built to the WAI-ARIA APG
  listbox pattern. The root element changes from `<select>` to `<div>`:

  ```html
  <div class="theme-picker {CssClass}">
    <input
      type="hidden"
      name="{Name}"
      value="{Value}"
    />
    <button
      type="button"
      class="theme-picker-button"
      aria-label="{Label}"
      aria-haspopup="listbox"
      aria-expanded="false"
      aria-controls="{listId}"
    >
      <span
        class="theme-picker-icon"
        aria-hidden="true"
        >&#9681;</span
      >
    </button>
    <ul
      class="theme-picker-list"
      id="{listId}"
      role="listbox"
      aria-label="{Label}"
      tabindex="-1"
      hidden
      aria-activedescendant="{active option id, open only}"
    >
      <li
        class="theme-picker-option"
        id="{optionId}"
        role="option"
        aria-selected="true|false"
        data-active
      >
        {LabelFor(slug)}
      </li>
    </ul>
  </div>
  ```

  Consumers must update: any CSS or test selector targeting
  `select.theme-picker` or `option.theme-picker-option`;
  `AdditionalAttributes` and `CssClass` now land on the root `<div>`,
  not on a form control.

- **`Placeholder` is removed.** It existed only to pin the native
  `<select>`'s closed display to a short word. There is no `<select>`
  left to pin, so the parameter is gone and passing it is a compile
  error. The closed control is an icon button; to show the active
  theme, render a status region beside it — see
  [`docs/accessibility.md`](./docs/accessibility.md#the-status-region-is-still-the-recommended-pattern).

- **The 0.3.0 snap-back interop write is removed.** The component no
  longer calls `Object.assign(el, { value: "" })` through `IJSRuntime`
  after a change. There is no `<select>` DOM value to reset.

- **`ThemePickerContext` is narrowed, and `ChildContent` changes
  meaning.** The fragment now **replaces the glyph inside the button**
  rather than rendering the options; options are always
  component-owned, so the listbox semantics cannot be broken by a
  consumer override. The context drops `Themes`, `SetTheme` and
  `Name`, keeping `{ Value, Open, LabelFor }` to mirror the canonical
  Svelte `ChildArgs`. To drive selection imperatively, call the public
  `SetThemeAsync(string)` on a `@ref` to the component.

- **The `.theme-picker-placeholder` CSS hook is gone.** The hooks are
  now `.theme-picker`, `.theme-picker-button`, `.theme-picker-icon`,
  `.theme-picker-list`, `.theme-picker-option`, plus the
  `[data-active]` and `[aria-selected]` state selectors.

##### Added

- Full WAI-ARIA APG listbox keyboard contract, implemented by the
  component: `ArrowDown` / `Enter` / `Space` open on the selected
  option and `ArrowUp` opens on the last; arrows move and **clamp**
  (no wrapping); `Home` / `End` jump; `Enter` / `Space` select-apply-
  close-and-refocus; `Escape` closes without changing the value; `Tab`
  closes without stealing focus; printable characters run a 500 ms
  typeahead over the labels. Clicking an option selects it; focus
  leaving the root closes the listbox.
- Focus management via `ElementReference.FocusAsync()` — opening moves
  focus to the `<ul>`, selecting or escaping returns it to the button.
- `ThemePicker.CircleWithRightHalfBlack` — the default glyph constant,
  `"◑"` (U+25D1).
- A hidden `<input>` carrying `Name` / `Value` so the control still
  participates in form submission. `Name` continues to discriminate the
  managed `<link data-lily-theme-picker="{Name}">`.
- Stable, SSR-safe element ids from a monotonic process-wide counter
  (`theme-picker-{n}-list`, `theme-picker-{n}-option-{i}`) — no
  randomness and no clock reads.

##### Unchanged

The managed `<link>` swap, `data-theme`, `localStorage` persistence,
`OnChange` / `ValueChanged`, initial-value resolution, SSR safety, and
the static `NormaliseThemesUrl` / `ThemeHref` helpers all behave
exactly as before.

##### Known deviations from the canonical Svelte implementation

- No `preventDefault` on keydown: Blazor evaluates
  `@onkeydown:preventDefault` at render time, not per event, so it
  cannot spare `Tab`. Arrow keys and `Space` therefore still scroll the
  page. A suppress-next-click flag stops `Enter` / `Space` toggling the
  listbox twice.
- No document-level click listener (this package ships no JavaScript);
  outside interaction closes the listbox via the root's `focusout`
  instead.

#### 0.3.0 — 2026-07-20

##### Changed (BREAKING)

- The closed `<select>` now always reads a placeholder word instead of
  the active theme name, so the control stays narrow regardless of how
  long theme names are. Two parts of the DOM contract change:
  - **Option count and ordering.** A component-owned placeholder
    `<option class="theme-picker-option theme-picker-placeholder"
value="" selected>` is now the FIRST child of the `<select>`, in
    both the default and the `ChildContent` code paths. Consumers and
    tests that count options or index into them must account for it
    (`Themes.Count + 1`; real slugs start at index 1).
  - **The `<select>`'s own value no longer tracks the selection.** The
    placeholder is the only option ever marked `selected`; after every
    change the component resets the live element's value back to `""`
    via `IJSRuntime`. Read the selection from `Value` (still two-way
    bindable via `@bind-Value`) or from `data-theme` on the document
    root — never from the `<select>` element.

  Everything downstream is unchanged: the managed `<link>` swap,
  `data-theme`, `localStorage` persistence, `OnChange` /
  `ValueChanged`, and initial-value resolution all behave as before.

##### Added

- `Placeholder` parameter (`string?`, defaults to `Label`) — the text
  of the always-displayed placeholder option. Like every other
  user-facing string in this package it is consumer-supplied, so no
  hardcoded English is emitted.
- New `.theme-picker-placeholder` class hook, and a width recipe
  (`field-sizing: content` with a `max-width` fallback) in
  [`docs/styling.md`](docs/styling.md).

##### Accessibility

- Documented tradeoff: because the closed control always reads the
  placeholder, screen-reader users no longer hear the active theme
  announced as the combobox value. Consumers who need it announced
  should surface the active theme in visible text or a polite live
  region — see [`docs/accessibility.md`](docs/accessibility.md).

##### Added (examples & docs)

- The compensating status region is now the **default pattern**, not a
  suggestion: the basic example and the `index.md` quick-start both ship
  a visible `<p class="theme-picker-status" aria-live="polite">` showing
  the active theme. `aria-live="polite"` announces mutations only, so it
  stays silent on first paint and speaks on each change.
  `docs/accessibility.md` reframes opting _out_ as the deliberate choice
  and keeps an explicit "what this does and does not fix" note — the
  region announces transitions, it does not restore combobox value
  semantics.

#### 0.2.0 — 2026-07-03

##### Changed (BREAKING)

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

##### Unchanged

- The behaviour contract: DOM application (`data-theme` + managed `<link>` swap), optional
  `localStorage` persistence, SSR safety, and the no-hardcoded-strings
  i18n rule are as in 0.1.0.

#### 0.1.0 — 2026-06-05

Initial release.

##### Added

- `ThemePicker.razor` + `ThemePicker.razor.cs` — partial-class Blazor
  component in namespace `LilyDesignSystem.Blazor.Helpers`. Implements
  the full Svelte canonical contract:
  - Renders `<select aria-label="…" name="…">` with one `<option>`
    per theme slug.
  - Manages a single
    `<link rel="stylesheet" data-lily-theme-picker="{Name}">` in
    `document.head` and swaps its `href` on each apply via
    `IJSRuntime.InvokeVoidAsync("eval", …)`.
  - Sets `data-theme="{slug}"` on `document.documentElement`.
  - Optional `StorageKey` persistence to `localStorage` with
    private-mode-safe try/catch.
  - Two-way binding via `@bind-Value`.
  - `OnChange` `EventCallback<string>` for post-apply side effects.
  - `RenderFragment<ThemePickerContext>` for custom rendering with
    `{ Themes, Value, SetTheme, Name, LabelFor }`.
  - `[Parameter(CaptureUnmatchedValues = true)] AdditionalAttributes`
    for attribute spread (`@attributes="AdditionalAttributes"`).
- `ThemePicker.NormaliseThemesUrl`, `ThemePicker.ThemeHref` — public
  static helpers for URL construction.
- `ThemePicker.BuildApplyScript` — `internal static` for tests.
- `ThemePickerTests.cs` — bUnit + xUnit suite asserting every
  numbered acceptance criterion in `spec/index.md` §7 (13 items).
- `spec/index.md` — spec-driven contract, version 0.1.0.
- `AGENTS/` subdirectory with `api.md`, `lifecycle.md`,
  `accessibility.md`, `testing.md`, `ssr.md`.
- `docs/` subdirectory with topic guides: `accessibility.md`,
  `custom-rendering.md`, `preloading.md`, `parameters-reference.md`,
  `recipes.md`, `ssr.md`, `styling.md`, `troubleshooting.md`.
- `examples/` subdirectory: `Basic.razor`, `TwoWayBinding.razor`,
  `Persistence.razor`, `CustomLabels.razor`, `CustomRendering.razor`,
  `Preloaded.razor`, `MultipleSelects.razor`, `SystemPreference.razor`,
  `LilyThemes.razor`, plus `BlazorServerCookie/` with `App.razor`,
  `SettingsPage.razor`, and a `Program.snippet.cs` outline.

##### Conventions

- Blazor 10 / .NET 10, `Nullable enable`, `ImplicitUsings enable`.
- Partial class split between `.razor` and `.razor.cs`.
- Namespace: `LilyDesignSystem.Blazor.Helpers`.
- `[Parameter, EditorRequired]` for required parameters.
- `EventCallback<T>` for events; `{Name}` + `{Name}Changed` for
  `@bind-{Name}`.
- `RenderFragment<TContext>` for custom rendering.
- All DOM writes go through `IJSRuntime` inside
  `OnAfterRenderAsync` so the component is SSR / prerender safe.
- Tested under bUnit + xUnit.

##### Parity

This is a direct port of the Svelte canonical
`@lilydesignsystem/svelte-theme-picker` v0.1.0. The DOM contract,
managed-link discriminator, initial-value resolution, and apply
order match clause-for-clause.

##### Notes

- The `onChange` callback prop from the Svelte canonical maps to the
  `OnChange` Blazor `EventCallback<string>`. Use
  `OnChange="HandlerMethod"` in markup.
- The `children` snippet from Svelte maps to the
  `ChildContent` `RenderFragment<ThemePickerContext>` in Blazor.
  Use `<ChildContent Context="ctx">` in consumer markup.
- The bindable model name is `Value`, accessed via `@bind-Value`.
- The select requires an interactive render mode
  (`InteractiveServer`, `InteractiveWebAssembly`, or
  `InteractiveAuto`) for its `OnAfterRenderAsync` lifecycle hook to
  fire. Static SSR renders the markup but doesn't mutate the DOM.

[Unreleased]: https://github.com/lilydesignsystem/lily-design-system
[0.3.0]: https://github.com/lilydesignsystem/lily-design-system
[0.1.0]: https://github.com/lilydesignsystem/lily-design-system
