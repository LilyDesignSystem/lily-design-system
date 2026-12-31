# ThemePicker — Specification (Blazor)

Single source of truth for the `lily-design-system-blazor-theme-picker`
Blazor helper. This file drives implementation, testing, and
documentation in the spec-driven-development style: anything not in
this spec is out of scope; anything in this spec must be exercised by
a test.

Sibling files in this directory:

- `ThemePicker.razor` — Razor markup
- `ThemePicker.razor.cs` — C# code-behind (partial class)
- `ThemePickerTests.cs` — bUnit + xUnit spec exercising every clause in §4–§7
- `index.md` — user-facing readme

The companion headless catalog entry
(`lily-design-system-blazor-headless/.../ThemePicker.razor`) is a pure
container. This helper is the opinionated, reusable counterpart that
owns the dynamic loading lifecycle.

The canonical cross-framework reference is
`lily-design-system-svelte-helpers/@lilydesignsystem/svelte-theme-picker`;
where the two disagree, the Svelte side wins.

---

## 1. Goal

Give a Blazor application a drop-in, headless theme select that:

1. Renders an accessible icon button that opens a dropdown listbox of
   available themes (WAI-ARIA APG listbox pattern).
2. **Loads themes dynamically at runtime** from a developer-specified
   directory URL (e.g. `/assets/themes/`).
3. Applies the chosen theme by injecting / swapping one
   `<link rel="stylesheet">` in `document.head` and by setting a
   `data-theme="…"` attribute on the document root.
4. Optionally persists the chosen theme to `localStorage` so the choice
   survives reload.
5. Ships zero CSS — the consumer styles every visual aspect via the
   `theme-picker` class hook.

## 2. Non-goals

- Bundling theme CSS files inside the component. Themes are author-owned
  static assets the consumer drops into their `wwwroot/` directory.
- Auto-discovering themes via directory listing. The consumer always
  supplies the list of available theme slugs.
- Providing colour, spacing, or typography values. Theme tokens live
  inside each theme CSS file.
- A `ThemeProvider` style wrapper. Theme application happens at the
  document root, not in a wrapping element.
- Blazor-Server-only or WebAssembly-only features. The component runs
  in both hosting models and is safe under static SSR (no DOM is
  touched until `OnAfterRenderAsync`).

## 3. Architectural decisions

- **One `<link>` per select name.** Switching themes mutates `href` on
  a single `<link rel="stylesheet" data-lily-theme-picker="{Name}">`.
  Only the active theme is fetched; previously-active CSS is unloaded
  when the href changes. Multiple selects can coexist by passing
  distinct `Name` parameters.
- **`data-theme` attribute is the activation switch.** Theme CSS files
  scope their `:root[data-theme="slug"]` rules so that authors can
  preload multiple themes and switch between them with only the
  attribute change.
- **`IJSRuntime` for all DOM writes.** Blazor cannot mutate
  `document.head` directly; the component calls
  its own JavaScript module, which works under `script-src 'self'`.
- **SSR-safe.** No DOM access occurs before `OnAfterRenderAsync`. The
  component renders its markup during prerender; the link swap and
  `data-theme` set only happen client-side after the first interactive
  render.
- **Two-way bindable `Value`.** Consumers can `@bind-Value` to the
  selected theme slug. The component is fully controlled when `Value`
  is provided as a non-empty string.

## 4. Public API

### 4.1 Parameters

| Parameter              | Type                                  | Required | Default                                | Purpose                                                                                                                  |
| ---------------------- | ------------------------------------- | -------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `Label`                | `string`                              | yes      | —                                      | Accessible name for the button AND the listbox. The button is icon-only, so this is its entire accessible name.          |
| `ThemesUrl`            | `string`                              | yes      | —                                      | Base URL of the themes directory. Trailing `/` is auto-normalised.                                                       |
| `Themes`               | `IReadOnlyList<string>`               | yes      | —                                      | Available theme slugs.                                                                                                   |
| `Value`                | `string`                              | no       | `""`                                   | Currently selected theme slug. Two-way bindable via `@bind-Value`.                                                       |
| `ValueChanged`         | `EventCallback<string>`               | no       | —                                      | Fires when the selected slug changes.                                                                                    |
| `DefaultValue`         | `string?`                             | no       | `"light"` if present, else `Themes[0]` | Initial theme when nothing else is supplied.                                                                             |
| `StorageKey`           | `string?`                             | no       | `null`                                 | If set, persist selection to `localStorage` under this key.                                                              |
| `DetectFromSystem`     | `bool`                                | no       | `false`                                | Resolve `prefers-color-scheme` to a supported theme on first visit. Mirrors `DetectFromNavigator` on LocalePicker.       |
| `Name`                 | `string`                              | no       | `"theme"`                              | `name` on the hidden input AND the `data-lily-theme-picker` discriminator on the managed `<link>`.                       |
| `Extension`            | `string`                              | no       | `".css"`                               | File extension appended to each slug when constructing the URL.                                                          |
| `ThemeLabels`          | `IReadOnlyDictionary<string,string>`  | no       | empty                                  | Optional pretty labels per slug.                                                                                         |
| `SortThemes`           | `bool`                                | no       | `true`                                 | Alphabetical by the name shown, in one list (spec/theme-picker, "Order of themes"); `false` keeps the order of `Themes`. |
| `Language`             | `string?`                             | no       | current UI culture                     | Culture the names are sorted in; an unknown name falls back to the UI culture.                                           |
| `ChildContent`         | `RenderFragment<ThemePickerContext>?` | no       | the default SVG icon                   | **Replaces the icon inside the button.** It does not render options.                                                     |
| `OnChange`             | `EventCallback<string>`               | no       | —                                      | Fires after the control applies a new theme. Mirrors `ValueChanged`.                                                     |
| `CssClass`             | `string`                              | no       | `""`                                   | Extra CSS class merged into the root `<div>`.                                                                            |
| `AdditionalAttributes` | `Dictionary<string,object>?`          | no       | —                                      | Captures all unmatched attributes; spread onto the root `<div>`.                                                         |

There is **no `Placeholder` parameter**. It existed only to pin a native
`<select>`'s closed display; there is no `<select>` any more.

`ThemePickerContext` shape — mirrors the canonical Svelte `ChildArgs`:

```csharp
public sealed class ThemePickerContext
{
    /// Currently selected theme slug.
    public required string Value { get; init; }
    /// Is the listbox open?
    public required bool Open { get; init; }
    /// Resolve a slug to its display label.
    public required Func<string, string> LabelFor { get; init; }
}
```

No public glyph constant — the default icon is inline SVG markup
in the component, not a separately-exported swappable character
value (reversed 2026-09-16 from `ThemePicker.CircleWithRightHalfBlack`,
`"◑"`, U+25D1 — removed, not renamed).

Public method: `Task SetThemeAsync(string slug)` — apply a theme
imperatively, for consumers driving the control from their own UI.

### 4.2 DOM contract

The control is an icon button plus a dropdown listbox:

```html
<div
  class="theme-picker {CssClass}"
  ...AdditionalAttributes
>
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
    <svg
      class="theme-picker-icon"
      viewBox="0 0 16 16"
      aria-hidden="true"
    >
      …
    </svg>
  </button>
  <div
    class="theme-picker-tooltip"
    role="tooltip"
    id="{tooltipId}"
    hidden
  >
    {Label}
  </div>
  <ul
    class="theme-picker-list"
    id="{listId}"
    role="listbox"
    aria-label="{Label}"
    tabindex="-1"
    hidden
    aria-activedescendant="{optionId of active, only while open}"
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

**Tooltip.** `.theme-picker-tooltip` is a sibling of the button, always in
the DOM, `hidden` at rest, holding the button's `Label` text. It is shown
while the pointer is over the button or over the tooltip itself
(hoverable) and while the button has keyboard focus; `Escape` dismisses
it without moving focus, wherever focus is inside the picker while the tooltip is visible (until the pointer or focus re-enters); it is
never shown while the listbox is open. It is purely visual: the text
duplicates the button's `aria-label`, so it is deliberately **not**
linked with `aria-describedby` (that would announce the name twice).
Position and appearance are consumer/theme CSS, via the `hidden`
attribute. Keyboard-versus-pointer focus is the one Blazor deviation —
see the deviations section.

- The root is a `<div>` carrying the `theme-picker` class hook plus
  `CssClass`; `AdditionalAttributes` spread onto it.
- The icon is a bundled SVG (contrast/half-circle, `viewBox="0 0 16
16"`), not a Unicode character (reversed 2026-09-16), wrapped in
  `aria-hidden="true"`. The accessible name comes from the button's
  `aria-label` — never from the icon.
- `ChildContent` **replaces the icon inside the button** and receives
  `{ Value, Open, LabelFor }`. It no longer renders options.
- The hidden input preserves form participation and the `Name`
  parameter. `Name` ALSO still discriminates the managed
  `<link data-lily-theme-picker="{Name}">`.
- `hidden` is present on the `<ul>` while closed and absent while open;
  `aria-expanded` on the button tracks the same state.
- `aria-activedescendant` is emitted only while open and only when it
  points at a real option. The active option additionally carries a
  `data-active` attribute as a styling hook.
- Option ids are `{instance}-option-{index}` and the list id is
  `{instance}-list`, where `{instance}` is `theme-picker-{n}` from a
  monotonic process-wide counter. Stable and SSR-safe — never
  `Random` or a clock read.
- `LabelFor(slug)` returns `ThemeLabels[slug]` when supplied; otherwise
  each hyphen-separated word of the slug title-cased. The control never
  emits the word "default".
- There is no `<select>`, no placeholder option, and no snap-back
  interop write. The real selection lives in `Value`, which remains
  two-way bindable.
- A single managed
  `<link rel="stylesheet" data-lily-theme-picker="{Name}">` in
  `document.head`. Created on first apply, reused thereafter.
- `data-theme="{slug}"` is set on `document.documentElement` on every
  apply.

## 5. Behaviour

### 5.1 URL construction

For a theme slug `slug`, the loaded URL is exactly:

```
Normalise(ThemesUrl) + slug + Extension
```

`Normalise` ensures exactly one trailing `/`. The component does not
URL-encode the slug; consumers must pick slugs that are safe URL path
segments (kebab-case ASCII is recommended).

### 5.2 Initial value resolution

On first `OnAfterRenderAsync(firstRender: true)` in the browser, the
initial theme is the first non-empty value of:

1. `Value` (if a consumer supplied a non-empty string).
2. `localStorage.getItem(StorageKey)` (only if `StorageKey` is set and
   the read does not throw).
3. `DefaultValue`.
4. `"light"` if present in `Themes`, else `Themes[0]`.
5. `""` (no apply happens — the select waits for user interaction).

Resolution writes back to `Value` via the `ValueChanged` callback so
consumers `@bind-Value`-ing the variable see the resolved value.

### 5.3 Applying a theme

Applying a theme `slug` performs, in order:

1. Locate or create the managed `<link>` (matched by
   `data-lily-theme-picker="{Name}"`).
2. Set `link.href = Normalise(ThemesUrl) + slug + Extension`.
3. Set `data-theme="{slug}"` on `document.documentElement`.
4. If `StorageKey` is set, write the slug to `localStorage` inside a
   try/catch (so private-mode / quota errors are silently swallowed).
5. Invoke `OnChange` and `ValueChanged` with the new slug.

All four DOM-touching steps are performed by one call of `applyTheme` in
`ThemePicker.razor.js`, a static web asset the component imports on first
use. The component never uses `eval` (tasks.md P108-T1).

### 5.4 Reactivity

Parameter changes that alter `Value` re-trigger the apply effect.
Other parameter changes (`ThemesUrl`, `Extension`, `Name`) take effect
on the next theme change, not retroactively.

### 5.5 Prerender / SSR

During static SSR or Blazor Server prerender, no JS interop is
attempted and no DOM is touched. The markup renders with the
consumer-supplied `Value` (if any). The apply step runs on the first
`OnAfterRenderAsync(true)` after the component becomes interactive.

## 6. Accessibility

### 6.1 Roles and properties

- The `<button type="button">` is the trigger. It carries
  `aria-haspopup="listbox"`, `aria-expanded`, and `aria-controls`
  pointing at the list id.
- `aria-label={Label}` supplies the accessible name for the button and
  the listbox. The button is icon-only, so `Label` is load-bearing:
  without it the control is unnameable.
- The `<ul role="listbox" tabindex="-1">` receives focus while open;
  the active option is conveyed by `aria-activedescendant`, per the
  APG listbox pattern (focus stays on the list, not on the options).
- Each `<li role="option">` carries `aria-selected`. Exactly one option
  is `aria-selected="true"` whenever `Value` matches a slug.
- The icon is `aria-hidden="true"` and never contributes to the name.
- `name={Name}` is carried by the hidden input, not by an ARIA
  attribute.

### 6.2 Keyboard contract

Implemented by the component, following the WAI-ARIA APG listbox
pattern.

On the **button**:

| Key                 | Action                                                 |
| ------------------- | ------------------------------------------------------ |
| `Tab` / `Shift+Tab` | Move focus to / away from the button (one stop).       |
| `Arrow Down`        | Open, active option = the selected one (else index 0). |
| `Enter` / `Space`   | Open, active option = the selected one (else index 0). |
| `Arrow Up`          | Open with the **last** option active.                  |

Opening moves focus to the `<ul>`.

On the **listbox**:

| Key               | Action                                                                                                                                                                                                                                                                        |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Arrow Down`      | Move the active option down one; **clamps** at the last (no wrap).                                                                                                                                                                                                            |
| `Arrow Up`        | Move the active option up one; **clamps** at the first (no wrap).                                                                                                                                                                                                             |
| `Home`            | Jump to the first option.                                                                                                                                                                                                                                                     |
| `End`             | Jump to the last option.                                                                                                                                                                                                                                                      |
| `Enter` / `Space` | Select the active option, apply it, close, return focus to the button.                                                                                                                                                                                                        |
| `Escape`          | Close and return focus **without** changing the value.                                                                                                                                                                                                                        |
| `PageUp`          | Move the active option up ten; clamps at the first.                                                                                                                                                                                                                           |
| `PageDown`        | Move the active option down ten; clamps at the last.                                                                                                                                                                                                                          |
| `Tab`             | Close and move on: the browser's default Tab proceeds from the picker's position (see §6.4 for why this port must not refocus the button).                                                                                                                                    |
| Printable chars   | Typeahead over the option _labels_, 500 ms buffer reset. A single character advances to the **next** match and repeating it cycles onward; a buffer of differing characters refines the match anchored on the active option. Search wraps once, even though the arrows clamp. |

Pointer and focus:

- Clicking an option selects it, applies it, and closes.
- Focus leaving the root closes the listbox without changing the value.

### 6.4 Framework deviations

Two clauses cannot be met faithfully with Blazor's declarative event
bindings; both are behavioural refinements, not contract breaks.

- **No `preventDefault` on keydown.** Blazor evaluates
  `@onkeydown:preventDefault` at render time, not per event, so it
  cannot be applied to arrow keys while leaving `Tab` alone. Arrow keys
  and `Space` therefore also scroll the page in their default way. To
  keep `Enter` / `Space` from toggling the listbox twice (a `<button>`
  synthesises a click for both), the component swallows the click that
  follows a keydown it already handled.
- **No document-level click listener.** The Svelte reference closes on
  any outside click via `<svelte:document onclick>`. Blazor has no
  declarative equivalent and this package ships no JavaScript, so
  closing on outside interaction is driven by the root's `focusout`
  instead. Because Blazor's `FocusEventArgs` does not expose
  `relatedTarget`, the component flags focus moves it makes itself and
  ignores the matching `focusout`.
- **`Tab` from the open list does not refocus the button.** The
  canonical Svelte fix moves focus to the button _before_ hiding the
  list, because there the hide is synchronous and would otherwise
  precede the browser's default Tab — dropping focus to `<body>` and
  restarting Tab from the top of the document. Blazor cannot reproduce
  that bug: the default Tab always runs before the async handler, so it
  proceeds from the still-visible list (the picker's own position), and
  focus has already landed on the next tab stop by the time the list
  hides. Issuing a button-focus request here would run _after_ the
  default Tab and yank the user back to the trigger they just left.
  Both implementations end with focus on the tab stop after the picker.

`@onmousedown:preventDefault` **is** applied to the `<ul>`: that one is
unconditional and correct, and it stops a click on an option from
blurring the listbox before the click handler runs.

- **Tooltip keyboard focus has no `:focus-visible`.** The canonical Svelte
  `theme-picker` asks the browser `button.matches(":focus-visible")`; Blazor
  cannot without JS interop, and this package ships none for the tooltip.
  Instead the button's `@onfocus` shows the tooltip unless a `@onmousedown`
  on the same button immediately preceded it (pointer focus), a mark that
  the focus, any button keydown, or blur consumes. Consequences: a
  programmatic refocus of the button after the popup closes (e.g. after
  a pointer pick) counts as keyboard focus and shows the tooltip until blur,
  and focus arriving by Tab after a pointer interaction elsewhere is
  correctly keyboard focus. Hover, Escape-dismissal and the never-while-open
  rule are identical to the canonical behaviour. Each tooltip event is a
  Blazor event callback (a server round trip under Blazor Server).
- **No document-level Escape listener.** The canonical picker listens for `Escape` on the
  document while the tooltip is visible, so a hover-shown tooltip dismisses with focus anywhere. Blazor
  cannot add one without JS interop, which this package does not use for the tooltip. Instead
  `@onkeydown` on the root wrapper and on the tooltip dismisses it (keydown from any focused child
  bubbles to the root). **Not supported:** Escape pressed while hovering with focus entirely outside
  the picker. The handler never moves focus and never prevents default.

### 6.3 Internationalisation

- `Label` and entries of `ThemeLabels` are passed through verbatim.
- No user-facing strings are hardcoded.
- `dir` and writing direction inherit from the document.

## 7. Testing acceptance criteria

`ThemePickerTests.cs` must assert every numbered item below. Tests
run under bUnit + xUnit.

**Markup contract**

1. The root is a `<div class="theme-picker">` containing a
   `<button type="button" class="theme-picker-button">` with
   `aria-haspopup="listbox"`, `aria-expanded="false"`, and
   `aria-controls` pointing at a `<ul role="listbox" tabindex="-1">`.
   No `<select>` is rendered.
2. The button renders `<svg class="theme-picker-icon"
viewBox="0 0 16 16" aria-hidden="true">` (a bundled contrast/
   half-circle icon, not a Unicode character).
3. `aria-label` is the supplied `Label` on BOTH the button and the
   listbox.
4. One `<li class="theme-picker-option" role="option">` per entry in
   `Themes`; the hidden input carries the supplied `Name` and the
   resolved `Value`.
5. The listbox carries `hidden` until the button is activated;
   activating toggles both `hidden` and `aria-expanded`.
6. Exactly one option is `aria-selected="true"` — the active theme.
   While closed there is no `aria-activedescendant`; opening points it
   at the active option, which also carries `data-active`.
7. The default rendering shows `ThemeLabels[slug]` when supplied, or
   each hyphen-separated word title-cased otherwise (`"light"` →
   `"Light"`). The word `"default"` never appears in an option label.
8. List and option ids are stable across re-render and unique across
   instances, prefixed `theme-picker-`.

**Keyboard contract (WAI-ARIA APG listbox)**

9. `ArrowDown`, `Enter` and `Space` on the button each open the listbox
   with the currently-selected option active.
10. `ArrowUp` on the button opens with the **last** option active.
11. `ArrowDown` / `ArrowUp` inside the listbox move the active option
    and **clamp** at both ends (no wrapping).
12. `Home` / `End` jump to the first / last option.
13. `Enter` and `Space` inside the listbox select the active option,
    apply it, and close the listbox.
14. `Escape` closes the listbox **without** changing the value and
    without applying anything.
15. Printable characters run a typeahead over the option labels; a
    buffer that matches nothing leaves the active option unmoved.
16. Clicking an option selects it, applies it, and closes the listbox.
17. Focus leaving the root closes the listbox without changing the
    value.

**Dynamic loading and lifecycle**

18. After the first render, the resolved initial value is `"light"`
    when present in `Themes`, otherwise `Themes[0]`, and `ValueChanged`
    fires with that value.
19. After the first render, the JS interop call is invoked with the
    constructed href
    `${Normalise(ThemesUrl)}${initial}${Extension}`.
20. When `StorageKey` is set, the apply script carries the storage key;
    when it is not set, the script contains no `localStorage` write.
    The managed `<link>` selector is discriminated by `Name`.
21. When `Value` is supplied as a non-empty parameter, the
    initial-value resolution skips storage, detection, and defaults.
    The public `ThemeName(slug)` static is the ONE title-casing rule —
    the instance label resolution delegates to it, and `ThemeLabels`
    still overrides it.
22. When `ThemesUrl` does not end with `/`, the constructed URL still
    has exactly one `/` between the directory and the slug.

**Spread and custom rendering**

23. Extra attributes captured by `AdditionalAttributes` spread through
    onto the root `<div>` (e.g. `data-testid`).
24. A custom `ChildContent` render fragment **replaces** the icon
    inside the button (the default `.theme-picker-icon` is absent) and
    receives `Value`, `Open`, and `LabelFor`.

**System-preference detection**

25. The pure `MatchSystemTheme(bool? prefersDark, themes)` helper
    resolves `"dark"` when `prefersDark` is true and `"dark"` is in
    `themes`, `"light"` when it is false and `"light"` is in `themes`,
    `""` when the resolved slug is not in `themes`, and `""` when
    `prefersDark` is null (matchMedia unavailable — prerender / static
    SSR / a host without the API). With `DetectFromSystem` set, the
    probe result resolves the initial theme; `StorageKey` and a
    non-empty `Value` both still beat it; and with `DetectFromSystem`
    unset the media query is never probed.

**Accessibility hardening** (mirrors the canonical Svelte clauses
§7.21–§7.24; this port's list was already numbered through §7.25, so
the new clauses continue from §7.26)

26. `Tab` from the open list closes it and issues **no** focus call:
    the browser's default Tab — which Blazor can neither cancel nor
    precede — has already proceeded from the still-visible list, the
    picker's own position (canonical §7.21; see §6.4 for why the
    canonical button-refocus must not be mirrored here).
27. A repeated typeahead character cycles through its matches; a
    multi-character buffer of differing characters refines the match
    anchored at the active option (canonical §7.22).
28. `PageUp` / `PageDown` move the cursor by ten, clamped
    (canonical §7.23).
29. An empty list opens without `aria-activedescendant`
    (canonical §7.24).

**Tooltip** (mirrors the canonical Svelte clauses §7.25–§7.30)

30. The component renders a `<div class="theme-picker-tooltip" role="tooltip">` as a sibling right after the icon button, always in the DOM, `hidden` at rest, with an `id` and text equal to the button's `Label`; the button carries no `aria-describedby`.
31. Pointer over the button shows the tooltip; leaving hides it.
32. The tooltip stays visible while the pointer is over the tooltip itself (hoverable); leaving it hides it.
33. Keyboard focus on the button shows the tooltip and blur hides it; a focus immediately preceded by a `mousedown` on the button (pointer-induced focus) does not show it, and the mark is consumed so the next focus is a keyboard focus (Blazor stand-in for `:focus-visible` — §9).
34. `Escape` on the button dismisses a visible tooltip without moving focus (no focus request); re-entering the button with the pointer shows it again.
35. The tooltip is never shown while the listbox is open, whether by hover or focus.
36. While the tooltip is visible, `Escape` pressed anywhere inside the picker root dismisses it (pointer hover with focus on another child of the root; no focus request, default not prevented). Blazor deviation (no JS interop, so no document-level listener): Escape with focus entirely outside the root is not handled. Escape while the tooltip is hidden is a no-op and does not pre-dismiss the next show.

## 8. Out-of-scope (future, not implemented here)

- A complementary `ThemeView` helper that displays the active theme.
- A live `prefers-color-scheme` subscription. First-visit detection
  shipped as `DetectFromSystem` (§4, §7.25); re-theming a page when the
  OS flips _while the tab is open_ is deliberately not implemented,
  because it would fight a selection the user made by hand. Consumers
  who want it can add a listener and call `SetThemeAsync`.
- A non-`<link>` loader that injects a `<style>` block.
- A `Preload` parameter that adds `<link rel="preload" as="style">`
  tags for every available theme.

## 9. Tracking

- Package directory:
  `lily-design-system-blazor-theme-picker/` (top-level subproject; until 2026-10-10 inside `lily-design-system-blazor-helpers/`)
- Spec version: 0.1.0
- Created: 2026-06-05
- License: MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or GPL-3.0 or BSD-3-Clause or CECILL-B (or
  contact for other terms)
- Contact: Joel Parker Henderson &lt;joel@joelparkerhenderson.com&gt;
- **2026-09-16**: default icon changed from the Unicode glyph U+25D1
  CIRCLE WITH RIGHT HALF BLACK (exposed as `ThemePicker.CircleWithRightHalfBlack`)
  to a bundled outline SVG. Maintainer-directed, applied to all five
  page-header pickers the same day. The constant was removed, not
  renamed.

## Open state and disabled (2026-10-16)

`Open` (`bool`, with `OpenChanged` so `@bind-Open` works) and `Disabled` (`bool`), ported from the Svelte canonical's `open`, `onOpenChange` and `disabled`. `OpenChanged` is raised for each change the picker itself makes — a click, a key, an outside click, `Disabled` closing it — and not for the initial value; a parent changing `Open` is applied in `OnParametersSet` as state only (no focus move, no echo). `Disabled` reaches the real `<button>` through the headless `IconButton`'s attribute passthrough and an open popup closes when it becomes true. Tests: `*OpenStateTests`.

## Native select variant (2026-10-30, RFC 3 prototype; ported from Svelte)

`[Parameter] public string Variant` (`"listbox"` or `"select"`, default `"listbox"`). With `"select"` the root is `<div class="theme-picker {class}" data-variant="select">` holding one
`<select class="theme-picker-select" name="{name}" aria-label="{label}" disabled?>` and one
`<option class="theme-picker-option" value="{slug}" selected?>{label for slug}</option>` per theme; no button,
listbox, tooltip or hidden input. Initial value resolution (§5.2) and applying (§5.3) are unchanged. Each option carries `selected` from `Value`, so prerendered markup is correct; `@onchange` calls the same `SetThemeAsync` as a listbox choice (`ValueChanged`, then `OnChange` once). `Open` does not apply. Keyboard,
typeahead and the mobile picker are the platform's: the component adds no key handlers. Styling with
`appearance: base-select` belongs in theme CSS behind `@supports (appearance: base-select)` (see the Svelte package's
`docs/styling.md`). Tests: `ThemePickerTests.cs (class ThemePickerSelectVariantTests)`, 'variant="select"'.

## Follow this device, kept in a cookie (2026-11-16)

Ported from the Svelte reference ([spec §5.6 and §5.7](../../lily-design-system-svelte-theme-picker/spec/index.md#56-follow-this-device-2026-11-16)). Parameters: `SystemLabel`, `SystemThemes` and `CookieName`; `@bind-Value` holds the choice and `OnChange` the theme applied. Following the device uses a `matchMedia` listener that calls `OnColorSchemeChanged` (`[JSInvokable]`), removed on dispose.

- With the system label set, the options are `"system"` (`SYSTEM_THEME`) first, then the themes; that option also carries
  `theme-picker-option-system`, the hook the themes draw the line under. The select variant puts
  `<hr class="theme-picker-separator">` after it.
- While `"system"` is chosen the picker applies the light or dark theme from `prefers-color-scheme`, and follows the device
  when it switches. With the label set and nothing kept, the picker starts there.
- The change callback also receives the choice (`"system"` or the slug), so a controlled consumer keeps following the device.
- With a cookie name, the choice (not the theme it applied) is kept in a first-party cookie: `Path=/`, `SameSite=Lax`,
  `Secure` on https, 400 days. It is read before `localStorage`; a value that is not one of the choices is ignored.
- The helpers are C#, mirroring `shared/theme-choice.ts`: `ResolveTheme`, `ThemeCookie`, `ReadThemeCookie`. Tests:
  `ThemePickerSystemTests.cs`.

## Where the choice is kept (2026-11-16; cookie opt-in 2026-11-24)

Ported from the Svelte reference ([spec §5.8](../../lily-design-system-svelte-theme-picker/spec/index.md#58-where-the-choice-is-kept-2026-11-16-cookie-opt-in-2026-11-24)).
With `StorageKey` / `CookieName` not given (`null`), the choice is kept in both `localStorage` and a first-party cookie,
under `lily-{Name}` (`lily-theme`); an empty string turns a store off. Nothing is written on the first load, nor when the
device switches while following it, only when the choice changes.

## Order of themes (2026-11-21)

`ThemePicker.SortThemeSlugs(themes, labelOf, language)` is the C# twin of `sortThemes` in `shared/theme-choice.ts`: it orders by
the name shown with `CompareInfo` (ignoring case and accents, numbers read as numbers), ties by slug, in `Language` or the current
UI culture. Blazor has no `<html lang>` to read without script, so the culture is the app's own, the language it already renders
in. The picker sorts when `SortThemes` is `true`, "Follow this device" first, and caches the result until the themes, labels,
language or culture change. Tests: `ThemePickerOrderTests.cs`.
