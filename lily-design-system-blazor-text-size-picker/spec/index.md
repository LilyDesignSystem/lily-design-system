# TextSizePicker — Specification (Blazor)

Single source of truth for the
`lily-design-system-blazor-text-size-picker` Blazor helper. This file
drives implementation, testing, and documentation in the
spec-driven-development style: anything not in this spec is out of
scope; anything in this spec must be exercised by a test.

This is a one-to-one port of the canonical Svelte helper
`@lilydesignsystem/svelte-text-size-picker`; when the two disagree,
the Svelte side wins and the Blazor side is patched.

Sibling files in this directory:

- `TextSizePicker.razor` — Razor markup
- `TextSizePicker.razor.cs` — C# code-behind (partial class)
- `TextSizePickerTests.cs` — bUnit + xUnit spec exercising every clause in §4–§7
- `index.md` — user-facing readme
- `docs/` — accessibility and styling guides
- `examples/` — copy-pasteable Razor snippets

The Blazor headless library does not include a canonical
`TextSizePicker`; this helper is the opinionated, reusable counterpart
that owns the text-size-application lifecycle (the `data-text-size`
attribute on the document root) and the persistence choice.

---

## 1. Goal

Give a Blazor application a drop-in, headless text-size picker that:

1. Renders an **icon button that opens a dropdown listbox** of the
   available text-size slugs, built to the WAI-ARIA APG listbox
   pattern.
2. **Applies the chosen size** by setting `data-text-size="{slug}"` on
   the document root.
3. Optionally persists the chosen size to `localStorage` so the choice
   survives reload.
4. Ships zero CSS — the consumer styles every visual aspect via the
   `text-size-picker`, `text-size-picker-button`, `text-size-picker-icon`,
   `text-size-picker-list`, and `text-size-picker-option` class hooks,
   and maps each `[data-text-size="{slug}"]` to real typography.

## 2. Non-goals

- **Typography**. This component does not declare `font-size` or a
  type scale. It only signals the chosen slug via `data-text-size`,
  the `OnChange` callback, and the bindable `Value`. The CSS that maps
  a slug to a size is the consumer's job.
- **Picking default sizes**. The consumer always supplies the list of
  available size slugs.
- **Detecting an OS preference.** There is no "preferred text size"
  media query equivalent to `prefers-color-scheme` or
  `navigator.languages`, so this helper deliberately ships **no**
  `DetectFromSystem` parameter. Users who scale text at the OS level
  are already served by the browser's own zoom / minimum-font-size,
  which this helper must not fight.
- **`lang` / `dir`**. Out of scope here — see `LocalePicker`.
- **A `<link>` swap**. No managed stylesheet element is created — see
  `ThemePicker`.

## 3. Architectural decisions

- **`data-text-size` on the document root is the source of truth.**
  Consumer CSS keys off `[data-text-size="{slug}"]`.
- **Icon button plus a custom listbox, not a native `<select>`.** This
  matches `ThemePicker` and `LocalePicker`, so all three helpers are one
  shape. The tradeoffs are stated plainly in
  [`docs/accessibility.md`](../docs/accessibility.md).
- **The button icon is a bundled SVG (a stroke-drawn "A"), not a
  Unicode character** (reversed 2026-09-16 from U+0041 LATIN CAPITAL
  LETTER A, exposed as `TextSizePicker.LatinCapitalLetterA` — removed,
  not renamed). It renders identically on every platform and matches
  the other four picker icons as one monochrome family.
- **A hidden `<input>` preserves form participation.** The listbox is
  not a form control, so `Name` / `Value` ride a hidden input.
- **Ids come from a monotonic process-wide counter**
  (`text-size-picker-{n}`) — stable and SSR-safe, never `Random` or a
  clock read.
- **`IJSRuntime` for all DOM writes.** The `data-text-size` attribute
  is set by `applySize` in `TextSizePicker.razor.js`, the package's own
  script file.
- **SSR-safe**. No DOM access occurs before `OnAfterRenderAsync`.

## 4. Public API

### 4.1 Parameters

| Parameter              | Type                                     | Required | Default                                                 | Purpose                                                              |
| ---------------------- | ---------------------------------------- | -------- | ------------------------------------------------------- | -------------------------------------------------------------------- |
| `Label`                | `string`                                 | yes      | —                                                       | Accessible name for the button **and** the listbox.                  |
| `Sizes`                | `IReadOnlyList<string>`                  | yes      | —                                                       | Available size slugs.                                                |
| `Value`                | `string`                                 | no       | `""`                                                    | Currently selected size slug. Two-way bindable via `@bind-Value`.    |
| `ValueChanged`         | `EventCallback<string>`                  | no       | —                                                       | Two-way binding callback.                                            |
| `DefaultValue`         | `string?`                                | no       | `"medium"`, else `"normal"`, else first non-user-chosen | Initial size when nothing else is supplied.                          |
| `StorageKey`           | `string?`                                | no       | `null`                                                  | If set, persist selection to `localStorage`.                         |
| `Name`                 | `string`                                 | no       | `"text-size"`                                           | `name` set on the hidden `<input>`.                                  |
| `SizeLabels`           | `IReadOnlyDictionary<string,string>`     | no       | empty                                                   | Optional pretty labels per size slug.                                |
| `ChildContent`         | `RenderFragment<TextSizePickerContext>?` | no       | the default SVG icon                                    | **Replaces the icon inside the button.** It does not render options. |
| `OnChange`             | `EventCallback<string>`                  | no       | —                                                       | Fires after the control applies a new size.                          |
| `CssClass`             | `string`                                 | no       | `""`                                                    | Extra CSS class merged into the root `<div>`.                        |
| `AdditionalAttributes` | `Dictionary<string,object>?`             | no       | —                                                       | Captures unmatched attributes; spread onto the root `<div>`.         |

### 4.2 `TextSizePickerContext`

`ChildContent` replaces the icon, so the context is narrowed to what an
icon needs. Options are component-owned and cannot be overridden — the
listbox semantics therefore cannot be broken by a consumer.

```csharp
public sealed class TextSizePickerContext
{
    public required string Value { get; init; }
    public required bool Open { get; init; }
    public required Func<string, string> LabelFor { get; init; }
}
```

### 4.3 Statics

No public glyph constant — the default icon is inline SVG markup
in the component, not a separately-exported swappable character
value (reversed 2026-09-16 from `TextSizePicker.LatinCapitalLetterA`,
`"A"`, U+0041 — removed, not renamed).

- `TextSizePicker.SizeName(string slug)` — the ONE title-casing rule
  (`"x-large"` → `"X Large"`). The private instance `LabelFor`
  delegates to it, so consumers rendering their own UI never duplicate
  it. Mirrors `ThemePicker.ThemeName` and `Locales.LocaleName`.
- `TextSizePicker.SetSizeAsync(string slug)` — apply a size
  imperatively via a `@ref`.

### 4.4 DOM contract

```html
<div
  class="text-size-picker {CssClass}"
  ...AdditionalAttributes
>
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
  <div
    class="text-size-picker-tooltip"
    role="tooltip"
    id="{tooltipId}"
    hidden
  >
    {Label}
  </div>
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

**Tooltip.** `.text-size-picker-tooltip` is a sibling of the button, always in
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

`data-text-size="{slug}"` is set on `document.documentElement` via JS
interop on every apply.

## 5. Behaviour

### 5.1 Initial value resolution

On first `OnAfterRenderAsync(firstRender: true)`, the initial size is
the first non-empty value of:

1. `Value` (if a consumer supplied a non-empty string).
2. `localStorage.getItem(StorageKey)` (only if `StorageKey` is set).
3. `DefaultValue`.
4. `"medium"` if present in `Sizes`, else `"normal"` if present, else
   the first size not in `UserChosenSizes`.
5. `""` (no apply happens — the browser's own size stays).

The user-chosen steps (`tiny`, `tinier`, `tiniest`, tasks.md P96-T40) are
below `1rem`: a person may choose one, and a stored or bound choice is
kept, but they are never the default. A `DefaultValue` among them throws an `ArgumentOutOfRangeException` in `OnParametersSet`, on the server as in the browser. `TextSizeSteps` (the ten-step scale, `largest` to `tiniest`), `UserChosenSizes` and `InitialSize(sizes, defaultValue)` are exported.

There is no detection step: see §2.

### 5.2 Labels

`LabelFor(slug)` returns `SizeLabels[slug]` if present, else
`SizeName(slug)` — the slug title-cased per hyphen-word (`x-large` →
`X Large`).

### 5.3 Applying a size

Applying a size `slug` performs, in order:

1. Set `data-text-size="{slug}"` on `document.documentElement`.
2. If `StorageKey` is set, write `slug` to `localStorage` inside a
   try/catch.
3. Invoke `OnChange` and `ValueChanged` with the chosen slug.

### 5.4 Keyboard (WAI-ARIA APG listbox)

On the **button**:

| Key                 | Action                                                 |
| ------------------- | ------------------------------------------------------ |
| `Tab` / `Shift+Tab` | Move focus to / away from the button (one stop).       |
| `Arrow Down`        | Open, active option = the selected one (else index 0). |
| `Enter` / `Space`   | Open, active option = the selected one (else index 0). |
| `Arrow Up`          | Open with the **last** option active.                  |

Opening moves focus to the `<ul>`; the cursor is carried by
`aria-activedescendant` and mirrored onto the active `<li>` as
`data-active`.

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
| `Tab`             | Close and move on: the browser's default Tab proceeds from the picker's position (see §5.6 for why this port must not refocus the button).                                                                                                                                    |
| Printable chars   | Typeahead over the option _labels_, 500 ms buffer reset. A single character advances to the **next** match and repeating it cycles onward; a buffer of differing characters refines the match anchored on the active option. Search wraps once, even though the arrows clamp. |

Clicking an option selects it; focus leaving the root closes the
listbox without changing the value.

### 5.5 Prerender / SSR

During static SSR or Blazor Server prerender, no JS interop is
attempted and no DOM is touched. Focus moves are deferred to
`OnAfterRenderAsync` — the `<ul>` cannot take focus while it still
carries `hidden`.

### 5.6 Blazor deviations from the canonical Svelte implementation

Two clauses of the canonical keyboard contract could not be implemented
identically. Both are shared with `ThemePicker` and `LocalePicker`.

- **No `preventDefault` on keydown.** Blazor evaluates
  `@onkeydown:preventDefault` at render time, not per event, so it
  cannot be applied to the arrow keys while sparing `Tab` (suppressing
  `Tab` would trap focus). A `_suppressNextClick` flag instead stops the
  click a `<button>` synthesises for `Enter` / `Space` from toggling the
  listbox a second time.
- **No document-level click listener.** This package ships no
  JavaScript, so the root's `focusout` closes the listbox instead of an
  outside-click listener. Blazor's `FocusEventArgs` has no
  `relatedTarget`, so the component flags focus moves it makes itself
  and ignores the matching `focusout`.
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

`@onmousedown:preventDefault` **is** applied to the `<ul>`, so clicking
an option does not blur the listbox before the click handler runs.

- **Tooltip keyboard focus has no `:focus-visible`.** The canonical Svelte
  `text-size-picker` asks the browser `button.matches(":focus-visible")`; Blazor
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

## 6. Accessibility

- WCAG 2.2 AAA target; directly supports 1.4.4 (Resize Text).
- WAI-ARIA APG listbox pattern with `aria-activedescendant`; focus
  stays on the `<ul>` while open.
- `aria-label` is the button's **entire** accessible name — the button
  is icon-only and the icon is `aria-hidden="true"`.
- Option labels default to title-cased slugs; the component emits no
  hardcoded natural-language strings.
- Known tradeoffs (icon-only naming, custom-listbox AT support, icon
  font coverage) are documented in
  [`docs/accessibility.md`](../docs/accessibility.md).

## 7. Testing acceptance criteria

`TextSizePickerTests.cs` must assert every numbered item below, one
`[Fact]` per clause. Tests run under bUnit + xUnit.

### Markup contract

1. §7.1 — The root is a `<div class="text-size-picker">` containing a
   `<button type="button" class="text-size-picker-button">` with
   `aria-haspopup="listbox"`, `aria-expanded`, and `aria-controls`
   pointing at a `<ul role="listbox" tabindex="-1">`. No `<select>`.
2. §7.2 — The button renders the default SVG icon in
   `svg.text-size-picker-icon` (a stroke-drawn "A") with
   `aria-hidden="true"`.
3. §7.3 — `aria-label` equals `Label` on both the button and the list.
4. §7.4 — One `<li role="option">` per size; the hidden input carries
   `Name` (default `"text-size"`) and the resolved `Value`.
5. §7.5 — The `<ul>` is `hidden` until the button is activated;
   `aria-expanded` tracks the open state and toggling closes it.
6. §7.6 — Exactly one option is `aria-selected="true"`; while open,
   `aria-activedescendant` points at the active option, which also
   carries `data-active`; while closed there is no
   `aria-activedescendant`.
7. §7.7 — Default labels title-case the slug (`x-large` → `X Large`);
   `SizeLabels` overrides.
8. §7.8 — List and option ids are stable across re-render and unique
   across instances, prefixed `text-size-picker-`.

### Keyboard contract

9. §7.9 — `ArrowDown`, `Enter` and `Space` on the button open the
   listbox with the selected option active.
10. §7.10 — `ArrowUp` on the button opens with the **last** option
    active.
11. §7.11 — Arrows move the active option and **clamp** at both ends.
12. §7.12 — `Home` / `End` jump to the first / last option.
13. §7.13 — `Enter` selects the active option, applies it, and closes;
    `Space` behaves identically.
14. §7.14 — `Escape` closes without changing the value or applying.
15. §7.15 — Printable characters run a typeahead over the labels.
16. §7.16 — Clicking an option selects it, applies it, and closes.
17. §7.17 — Focus leaving the root closes the listbox without changing
    the value.

### Application and lifecycle

18. §7.18 — Initial value resolves to `"medium"` if present, else
    `"normal"`, else the first size that is not user-chosen, and
    `ValueChanged` fires with it (P96-T40).
19. §7.19 — `data-text-size` is applied on first render;
    `applySize` is called with the slug.
20. §7.20 — When `StorageKey` is set, `applySize` writes to
    `localStorage`; without it there is no `setItem`.
21. §7.21 — An explicit `Value` wins over storage and defaults.
22. §7.22 — `SizeName` is the single public title-casing rule and the
    rendered labels come from it; `SizeLabels` still overrides.

### Spread and custom rendering

23. §7.23 — Extra attributes captured by `AdditionalAttributes` spread
    onto the root `<div>`.
24. §7.24 — `ChildContent` **replaces** the icon inside the button and
    receives `Value`, `Open`, and `LabelFor`.

### Accessibility hardening

Mirrors the canonical Svelte clauses §7.14–§7.17; this port's list was
already numbered through §7.24, so the new clauses continue from §7.25.

25. §7.25 — `Tab` from the open list closes it and issues **no** focus
    call: the browser's default Tab — which Blazor can neither cancel
    nor precede — has already proceeded from the still-visible list,
    the picker's own position (canonical §7.14; see §5.6 for why the
    canonical button-refocus must not be mirrored here).
26. §7.26 — A repeated typeahead character cycles through its matches;
    a multi-character buffer of differing characters refines the match
    anchored at the active option (canonical §7.15).
27. §7.27 — `PageUp` / `PageDown` move the cursor by ten, clamped
    (canonical §7.16).
28. §7.28 — An empty list opens without `aria-activedescendant`
    (canonical §7.17).

**Tooltip** (mirrors the canonical Svelte clauses §7.25–§7.30)

29. §7.29 — The component renders a `<div class="text-size-picker-tooltip" role="tooltip">` as a sibling right after the icon button, always in the DOM, `hidden` at rest, with an `id` and text equal to the button's `Label`; the button carries no `aria-describedby`.
30. §7.30 — Pointer over the button shows the tooltip; leaving hides it.
31. §7.31 — The tooltip stays visible while the pointer is over the tooltip itself (hoverable); leaving it hides it.
32. §7.32 — Keyboard focus on the button shows the tooltip and blur hides it; a focus immediately preceded by a `mousedown` on the button (pointer-induced focus) does not show it, and the mark is consumed so the next focus is a keyboard focus (Blazor stand-in for `:focus-visible` — §9).
33. §7.33 — `Escape` on the button dismisses a visible tooltip without moving focus (no focus request); re-entering the button with the pointer shows it again.
34. §7.34 — The tooltip is never shown while the listbox is open, whether by hover or focus.
35. §7.35 — While the tooltip is visible, `Escape` pressed anywhere inside the picker root dismisses it (pointer hover with focus on another child of the root; no focus request, default not prevented). Blazor deviation (no JS interop, so no document-level listener): Escape with focus entirely outside the root is not handled. Escape while the tooltip is hidden is a no-op and does not pre-dismiss the next show.

## 8. Out-of-scope (future, not implemented here)

- A complementary `TextSizeView` helper.
- A `DetectFromSystem` parameter — see §2, there is nothing to detect.

## 9. Tracking

- Package directory:
  `lily-design-system-blazor-text-size-picker/` (top-level subproject; until 2026-10-10 inside `lily-design-system-blazor-helpers/`)
- Spec version: 0.1.0
- Created: 2026-06-17
- Updated: 2026-07-20
- License: MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or GPL-3.0 or BSD-3-Clause or CECILL-B (or
  contact for other terms)
- Contact: Joel Parker Henderson &lt;joel@joelparkerhenderson.com&gt;
- **2026-09-16**: default icon changed from the Unicode glyph U+0041 LATIN CAPITAL LETTER A (exposed as `TextSizePicker.LatinCapitalLetterA`) to a bundled outline SVG. Maintainer-directed, applied to all five page-header pickers the same day. The constant was removed, not renamed.
- Canonical contract:
  [`../../lily-design-system-svelte-helpers/lily-design-system-svelte-text-size-picker/spec/index.md`](../../lily-design-system-svelte-text-size-picker/spec/index.md)

---

Lily™ and Lily Design System™ are trademarks.

## Open state and disabled (2026-10-16)

`Open` (`bool`, with `OpenChanged` so `@bind-Open` works) and `Disabled` (`bool`), ported from the Svelte canonical's `open`, `onOpenChange` and `disabled`. `OpenChanged` is raised for each change the picker itself makes — a click, a key, an outside click, `Disabled` closing it — and not for the initial value; a parent changing `Open` is applied in `OnParametersSet` as state only (no focus move, no echo). `Disabled` reaches the real `<button>` through the headless `IconButton`'s attribute passthrough and an open popup closes when it becomes true. Tests: `*OpenStateTests`.

## First visit (tasks.md P48-T14b)

With `storageKey`, nothing is written to `localStorage` until the person chooses: the starting value (stored, detected or default) is
not stored, as the theme picker. A stored choice is still restored.
