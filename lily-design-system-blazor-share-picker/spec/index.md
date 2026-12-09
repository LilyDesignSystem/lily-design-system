# SharePicker — Specification

Single source of truth for the `lily-design-system-blazor-share-picker`
Blazor helper. This file drives implementation, testing, and
documentation: anything not in this spec is out of scope; anything in
this spec must be exercised by a test.

This package is a port of the canonical Svelte helper
[`@lilydesignsystem/svelte-share-picker`](../../lily-design-system-svelte-share-picker/spec/index.md).
Per [`AGENTS/helpers.md`](../../AGENTS/helpers.md), Svelte is
canonical: the behaviour contract below is the Svelte contract, and the
§7 clause numbering is deliberately identical so the two suites can be
read side by side. Where Blazor forces a difference it is called out in
§9 rather than quietly absorbed.

Sibling files:

- `SharePicker.razor` — Razor markup
- `SharePicker.razor.cs` — C# code-behind (partial class)
- `SharePickerTests.cs` — bUnit + xUnit spec exercising every clause in §7
- `index.md` — user-facing guide
- `docs/accessibility.md` — tradeoffs, stated plainly

---

## 1. Goal

Give a Blazor 10 application a drop-in, headless share control that:

1. Renders an icon button (a bundled outline-arrow SVG, not a Unicode
   character) matching the other Lily helpers.
2. Uses the **native share sheet** where the browser provides one.
3. Otherwise opens a list of consumer-supplied destinations, plus a
   built-in **copy the page URL** action.
4. Ships zero CSS, zero JS files, and zero third-party endpoints.

## 2. Non-goals

- **Shipping a built-in set of social networks.** No URL templates for
  X / Facebook / LinkedIn / Reddit ship with this package. Which
  networks exist is an editorial and privacy decision belonging to the
  consumer, the URLs change, and networks die. The consumer supplies
  `Targets`.
- **Bundling brand icons.** `AGENTS/headless.md` forbids bundled icon
  assets; destination labels are text supplied by the consumer.
- **Share counts, analytics, or tracking.** The component reports what
  the user chose via `OnShare`; what you do with that is yours.
- **Persistence.** Unlike the `*-select` helpers, this control has no
  state to remember. Nothing is written to `localStorage`.
- **Shipping a JS file.** Everything the browser must do is reached
  through `IJSRuntime` `eval` from event handlers. No static web asset,
  no `_content/` path, no module import for consumers to wire up.

## 3. Architectural decisions

- **A helper, but not a preference lifecycle.** The other helpers own
  _selection + DOM application + optional persistence_. This one owns an
  _action_: it applies nothing to the document and persists nothing. It
  is a helper because it owns a complete interaction end to end and
  ships the same headless contract. See `AGENTS/helpers.md`.
- **Disclosure + real links, not a menu.** Share destinations are
  navigation, so they render as real `<a>` elements. `role="menuitem"`
  would strip middle-click, open-in-new-tab and copy-link-address — real
  affordances users rely on for exactly this kind of list. The WAI-ARIA
  APG itself suggests a disclosure when the items are links. Copy is a
  genuine action, so it is a `<button>`.
- **`Href` is a function, not a template string.** The consumer builds
  the whole URL and owns any encoding, so no endpoint or query-parameter
  convention is baked in.
- **No default copy label.** The copy item renders only when `CopyLabel`
  is supplied, because a default would be a hardcoded English string —
  see `AGENTS/internationalization.md`.
- **A dismissed native sheet is not a failure.** `navigator.share()`
  rejects when the user dismisses the sheet. Falling back to the list
  there would resurrect UI the user just dismissed, so a rejection ends
  the interaction.
- **The share script resolves a sentinel; it never rejects.** A single
  try/catch around the interop call would conflate "this browser has no
  share sheet" (fall back to the list) with "the user dismissed the
  sheet" (stop). Those must stay distinct, so the injected script
  resolves to `"shared"`, `"dismissed"` or `"unsupported"` and the .NET
  side switches on it. This is the Blazor-specific mechanism behind §5.1.
- **The URL is resolved from `NavigationManager`, not the browser.**
  `NavigationManager.Uri` is server-known, so the default URL works
  during prerender without touching `location`.

## 4. Public API

### 4.1 Parameters

| Parameter              | Type                                  | Required | Default          | Purpose                                                                                   |
| ---------------------- | ------------------------------------- | -------- | ---------------- | ----------------------------------------------------------------------------------------- |
| `Label`                | `string`                              | yes      | —                | Accessible name for the button.                                                           |
| `Targets`              | `IReadOnlyList<ShareTarget>`          | no       | empty            | Destinations to offer. Empty is valid when `CopyLabel` is set.                            |
| `Url`                  | `string?`                             | no       | current page URL | URL to share. Resolved lazily from `NavigationManager`, so the default is prerender-safe. |
| `Title`                | `string`                              | no       | `""`             | Passed to `Href(...)` and the native sheet.                                               |
| `Text`                 | `string`                              | no       | `""`             | Passed to `Href(...)` and the native sheet.                                               |
| `CopyLabel`            | `string?`                             | no       | `null`           | Label for the copy item. Omit it and no copy item renders.                                |
| `CopiedLabel`          | `string?`                             | no       | `null`           | Announced in the status region after a successful copy.                                   |
| `CopyFailedLabel`      | `string?`                             | no       | `null`           | Announced when the clipboard write fails.                                                 |
| `Strategy`             | `ShareStrategy`                       | no       | `Auto`           | Whether to prefer the native sheet.                                                       |
| `ChildContent`         | `RenderFragment<SharePickerContext>?` | no       | the arrow icon   | Replaces the button icon.                                                                 |
| `OnShare`              | `EventCallback<ShareEventArgs>`       | no       | —                | Fires when a destination is chosen.                                                       |
| `OnCopy`               | `EventCallback<string>`               | no       | —                | Fires after a successful copy, with the URL.                                              |
| `OnNativeShare`        | `EventCallback<string>`               | no       | —                | Fires when the native sheet was used instead of the list.                                 |
| `CssClass`             | `string`                              | no       | `""`             | Extra class on the root.                                                                  |
| `AdditionalAttributes` | unmatched attributes                  | no       | —                | Spread onto the root `<div>`.                                                             |

```csharp
public sealed class ShareTarget
{
    public required string Id { get; init; }
    public required string Label { get; init; }
    public required Func<string, string, string, string> Href { get; init; }
    public bool NewTab { get; init; } = true;
}

public enum ShareStrategy { Auto, Native, List }

public sealed class SharePickerContext
{
    public required bool Open { get; init; }
    public required string Url { get; init; }
}

public sealed class ShareEventArgs
{
    public required string TargetId { get; init; }
    public required string Url { get; init; }
}
```

### 4.2 DOM contract

```html
<div
  class="share-picker {CssClass}"
  ...AdditionalAttributes
>
  <button
    type="button"
    class="share-picker-button"
    aria-label="{Label}"
    aria-expanded
    aria-controls="{listId}"
  >
    <svg
      class="share-picker-icon"
      viewBox="0 0 16 16"
      aria-hidden="true"
      width="1.05rem"
      height="1.05rem"
    >
      …
    </svg>
  </button>
  <div
    class="share-picker-tooltip"
    role="tooltip"
    id="{tooltipId}"
    hidden
  >
    {Label}
  </div>
  <ul
    class="share-picker-list"
    id="{listId}"
    aria-label="{Label}"
    hidden
  >
    <li class="share-picker-list-item">
      <a
        class="share-picker-target"
        data-target-id="{Id}"
        href="{Href(...)}"
        target="_blank"
        rel="noopener noreferrer"
        >{Label}</a
      >
    </li>
    <li class="share-picker-list-item">
      <button
        type="button"
        class="share-picker-copy"
      >
        {CopyLabel}
      </button>
    </li>
  </ul>
  <p
    class="share-picker-status"
    aria-live="polite"
  ></p>
</div>
```

**Tooltip.** `.share-picker-tooltip` is a sibling of the button, always in
the DOM, `hidden` at rest, holding the button's `Label` text. It is shown
while the pointer is over the button or over the tooltip itself
(hoverable) and while the button has keyboard focus; `Escape` dismisses
it without moving focus, wherever focus is inside the picker while the tooltip is visible (until the pointer or focus re-enters); it is
never shown while the disclosure list is open. It is purely visual: the text
duplicates the button's `aria-label`, so it is deliberately **not**
linked with `aria-describedby` (that would announce the name twice).
Position and appearance are consumer/theme CSS, via the `hidden`
attribute. Keyboard-versus-pointer focus is the one Blazor deviation —
see the deviations section.

The trigger's class is `share-picker-button`, following the
`{helper}-button` convention the sibling helpers use.

The list carries the picker's accessible name (`aria-label` =
`Label`), matching the sibling pickers' listboxes: a screen reader
entering the list hears what it is for, not just "list, three items".

`target="_blank"` is omitted for a destination with `NewTab = false`.
Ids come from a monotonic process-wide counter
(`share-picker-{n}-list`), so they are stable and prerender-safe.

### 4.3 Public surface

Component `SharePicker` in namespace `LilyDesignSystem.Blazor.Helpers`,
plus the types `ShareTarget`, `ShareStrategy`, `SharePickerContext`,
`ShareEventArgs`, `NativeShareOutcome`.

Blazor has no module barrel, so the Svelte package's re-exports become
`public static` members — the C# equivalent named in the port contract:

| Svelte export         | Blazor equivalent                               |
| --------------------- | ----------------------------------------------- |
| `nextSharePickerId()` | `SharePicker.NextSharePickerId()`               |
| `canShareNatively()`  | `SharePicker.CanShareNativelyAsync(IJSRuntime)` |
| `canCopy()`           | `SharePicker.CanCopyAsync(IJSRuntime)`          |

The two capability probes are **async** because the browser is only
reachable over JS interop; both return `false` during prerender rather
than throwing.

Public instance methods `ActivateAsync()`, `CopyAsync()` and
`ShareNativelyAsync()` let a consumer drive the control from its own UI.

Internal statics, visible to the test project: `CanShareScript`,
`CanCopyScript`, `BuildNativeShareScript(url, title, text)`,
`BuildCopyScript(url)`, and the `SharedSentinel` / `DismissedSentinel` /
`UnsupportedSentinel` constants.

## 5. Behaviour

### 5.1 Activation

`Strategy.Auto` (default) attempts `navigator.share({ url, title, text })`
and opens the list only when the browser reports no sheet.
`Strategy.Native` always attempts the sheet. `Strategy.List` never does,
and never even asks. When the sheet is used the list does not open.

The injected script resolves one of three sentinels:

| Sentinel        | Meaning                       | Result                                        |
| --------------- | ----------------------------- | --------------------------------------------- |
| `"shared"`      | The user completed the share. | `OnNativeShare` fires; the list stays closed. |
| `"dismissed"`   | The user dismissed the sheet. | The interaction ends; the list stays closed.  |
| `"unsupported"` | No `navigator.share`.         | Fall back to the list.                        |

A failure of the interop call itself — prerender, JS disabled — is
treated as `"unsupported"`, so the list still works.

### 5.2 Copying

`navigator.clipboard.writeText(url)`. Success fires `OnCopy` and, if
supplied, announces `CopiedLabel`. Failure — including a browser with no
clipboard API at all — announces `CopyFailedLabel` and never throws.
Either way the list closes.

### 5.3 Keyboard

| Key               | On the button                        | In the list                                                                                                 |
| ----------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `Enter` / `Space` | Activates (native browser behaviour) | Activates the focused item                                                                                  |
| `ArrowDown`       | Opens, focuses the first item        | Moves focus down, clamping                                                                                  |
| `ArrowUp`         | Opens, focuses the last item         | Moves focus up, clamping                                                                                    |
| `Home` / `End`    | —                                    | First / last item                                                                                           |
| `Escape`          | —                                    | Closes and returns focus to the button                                                                      |
| `Tab`             | Moves on                             | Closes — focus is parked on the button, so the user's next Tab proceeds from the picker's position (see §9) |

Items are real focusable elements, so focus moves for real rather than
via `aria-activedescendant`. Focus moves are deferred to
`OnAfterRenderAsync`: an item cannot take focus while the list still
carries `hidden`, and the trigger cannot be refocused until the close
has been painted.

The `Tab` refocus matters because the focused element is a list item:
the browser's default Tab — which Blazor can neither cancel nor
precede — lands on the _next_ item just as the list hides, dropping
focus to `<body>`, so the user's following Tab would restart from the
top of the document. Parking focus on the trigger instead means Tab
proceeds from the picker's own position. (The sibling listbox pickers
deliberately do NOT refocus: their focused `<ul>` has no tabbable
children, so the default Tab already exits the picker cleanly and a
refocus would yank the user back.)

Focus leaving the root closes the list.

## 6. Accessibility

WCAG 2.2 AAA target. The icon is `aria-hidden`; the accessible name is
the button's `aria-label`, which is consumer-supplied and localisable.
The status region is `aria-live="polite"` and empty on load, so it
announces the copy outcome and nothing else. Destinations keep native
link semantics.

Known costs, stated rather than glossed: the control's name rests
**entirely** on `aria-label`, with no visible text fallback; and the
native-sheet path means behaviour differs by platform, so what a user
sees on a phone is not what they see on a desktop. Full treatment in
[`docs/accessibility.md`](../docs/accessibility.md).

## 7. Testing acceptance criteria

`SharePickerTests.cs` asserts every clause below. Clause numbering
matches the canonical Svelte spec one-for-one.

1. Renders a disclosure `<button>` with `aria-expanded` controlling a `<ul>`.
2. The list is hidden until the button is activated.
3. Destinations are real `<a>` elements with no `role` override, `target="_blank"` and `rel="noopener noreferrer"`.
4. Each destination's `href` comes from its own `Href()`.
5. The copy item renders only when `CopyLabel` is supplied.
6. The status region is present, polite, and empty on load.
7. Copying writes the URL and fires `OnCopy`.
8. A successful copy announces `CopiedLabel` and closes the list.
9. A failed copy announces `CopyFailedLabel` and does not throw.
10. An absent clipboard API is a failure, not a crash.
11. `CanShareNativelyAsync()` reflects `navigator.share`.
12. `Strategy.Auto` uses the sheet when available and does not open the list.
13. `Strategy.Auto` falls back to the list with no sheet; `Strategy.List` ignores an available sheet.
14. A dismissed (rejected) sheet does not fall through to the list.
15. Opening focuses the first item; `ArrowDown` / `ArrowUp` on the closed button open focused on first / last.
16. Arrows move focus and clamp; `Home` / `End` jump.
17. `Escape` closes and returns focus to the button.
18. Choosing a destination fires `OnShare` with its `Id` and closes the list.
19. Focus leaving the root closes the list.
20. An explicit `Url` parameter wins.
21. With no `Url`, the current page URL is used.
22. `ChildContent` replaces the icon and receives `SharePickerContext`.
23. `Tab` from an open item puts focus on the button before closing, so
    the user's next Tab proceeds from the picker's position instead of
    restarting from `<body>` after the browser's default Tab lands on a
    just-hidden item. (bUnit cannot run the real default-Tab move, so
    the test asserts the observable state: list hidden plus a recorded
    focus request for the trigger.)
24. The list carries the picker's accessible name (`aria-label` =
    `Label`).
25. The component renders a `<div class="share-picker-tooltip" role="tooltip">` as a sibling right after the icon button, always in the DOM, `hidden` at rest, with an `id` and text equal to the button's `Label`; the button carries no `aria-describedby`.
26. Pointer over the button shows the tooltip; leaving hides it.
27. The tooltip stays visible while the pointer is over the tooltip itself (hoverable); leaving it hides it.
28. Keyboard focus on the button shows the tooltip and blur hides it; a focus immediately preceded by a `mousedown` on the button (pointer-induced focus) does not show it, and the mark is consumed so the next focus is a keyboard focus (Blazor stand-in for `:focus-visible` — §9).
29. `Escape` on the button dismisses a visible tooltip without moving focus (no focus request); re-entering the button with the pointer shows it again.
30. The tooltip is never shown while the disclosure list is open, whether by hover or focus.
31. While the tooltip is visible, `Escape` pressed anywhere inside the picker root dismisses it (pointer hover with focus on another child of the root; no focus request, default not prevented). Blazor deviation (no JS interop, so no document-level listener): Escape with focus entirely outside the root is not handled. Escape while the tooltip is hidden is a no-op and does not pre-dismiss the next show.

### 7.1 How focus is asserted

bUnit has no live focus model, so `document.activeElement` has no
equivalent. Real focus moves are still observable:
`ElementReference.FocusAsync()` goes out over JS interop as
`Blazor._internal.domWrapper.focus`, carrying the `ElementReference` of
its target, and bUnit stamps every `@ref`'d element with a
`blazor:elementReference` GUID in the first render's markup. Those GUIDs
stay stable across re-renders, so the suite maps GUID → element once, up
front, and then asserts exactly which element the component asked the
browser to focus. Clauses 15, 16 and 17 rest on this.

### 7.2 How the browser APIs are stubbed

`navigator.share` and `navigator.clipboard` are reached through
`IJSRuntime` `eval`. bUnit's Loose mode returns `default(T)` for any
unmatched call, so the no-setup baseline is `null` (→ `Unsupported`) for
the share script and `false` for the copy script: a browser with neither
API. That is deliberately the same baseline the Svelte suite establishes
by deleting both off `navigator` in `beforeEach`.

## 8. Verification

From this package's own `tests/` directory:

```sh
dotnet test
```

The whole catalog suite must be green. This package contributes 34
cases; the catalog total is 122.

## 9. Blazor deviations from the canonical Svelte implementation

Each of these is forced by the framework, not chosen.

- **No document-level click listener.** The Svelte version closes on an
  outside click via `<svelte:document onclick>`. This package ships no
  JS and adds no document listener, so the root's `focusout` closes the
  list instead — the same deviation `TextSizePicker` documents. Clause
  19 is therefore stated as "focus leaving the root closes the list"
  rather than "clicking outside closes the list". Pointer dismissal
  still works, because clicking away moves focus away.
- **`FocusEventArgs` has no `relatedTarget`.** Blazor does not surface
  it, so the component cannot ask "did focus land inside me?". Instead
  it flags focus moves it makes itself and ignores the next `focusout`.
- **No `preventDefault` on keydown.** Blazor evaluates
  `@onkeydown:preventDefault` at render time, so it cannot be applied
  conditionally per key — and applying it unconditionally would break
  `Tab`. A suppress-next-click flag stops the arrow keys' synthesised
  click from toggling the list a second time; it is cleared whenever the
  trigger regains focus, so it can never swallow a genuine later click.
- **The capability probes are async.** `canShareNatively()` and
  `canCopy()` are synchronous in Svelte. Their Blazor equivalents take
  an `IJSRuntime` and return `Task<bool>`, since the browser is only
  reachable over interop.
- **`class` is `CssClass`.** `class` is a C# keyword.
- **`children` is `ChildContent`**, typed
  `RenderFragment<SharePickerContext>` rather than a Svelte snippet.
- **`OnShare` carries a `ShareEventArgs`** rather than two positional
  arguments, because `EventCallback<T>` is single-argument.
- **Tooltip keyboard focus has no `:focus-visible`.** The canonical Svelte
  `share-picker` asks the browser `button.matches(":focus-visible")`; Blazor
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

## 10. Tracking

- Package: lily-design-system-blazor-share-picker
- Assembly / NuGet id: LilyDesignSystem.Blazor.SharePicker
- Version: 0.1.0
- License: MIT OR Apache-2.0 OR GPL-2.0-only OR GPL-3.0-only OR BSD-3-Clause OR OGL-UK-3.0 OR CC-BY-SA-4.0 OR CECILL-B

### 10.1 Changelog

- **2026-09-16**: default icon changed from the Unicode glyph U+27A4
  BLACK RIGHTWARDS ARROWHEAD (exposed as the constant
  `SharePicker.BlackRightwardsArrowhead`) to a bundled outline SVG.
  Maintainer-directed, applied to all five page-header pickers the
  same day. The constant was removed, not renamed.

---

Lily™ and Lily Design System™ are trademarks.

## Open state and disabled (2026-10-16)

`Open` (`bool`, with `OpenChanged` so `@bind-Open` works) and `Disabled` (`bool`), ported from the Svelte canonical's `open`, `onOpenChange` and `disabled`. `OpenChanged` is raised for each change the picker itself makes — a click, a key, an outside click, `Disabled` closing it — and not for the initial value; a parent changing `Open` is applied in `OnParametersSet` as state only (no focus move, no echo). `Disabled` reaches the real `<button>` through the headless `IconButton`'s attribute passthrough and an open popup closes when it becomes true. Tests: `*OpenStateTests`.
