# Changelog — SharePicker (Blazor)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## 0.6.0 — 2026-12-31

- **Fixed: works under a Content Security Policy without `'unsafe-eval'`** (tasks.md P108-T1). The browser code is now a script
  file of the package, `_content/LilyDesignSystem.Blazor.SharePicker/SharePicker.razor.js`, instead of text run through `eval`,
  which such a policy stopped. Your app must serve static web assets, as the Blazor templates do. A script that cannot be loaded,
  or that fails, now raises a `JSException` instead of being ignored.

## 0.5.0 — 2026-12-16

- Released to NuGet with the changes made in `lily-design-system-blazor-share-picker/` since 0.4.1; see the monorepo history for this directory.

## 0.4.1 — 2026-11-24

- Targets .NET 11 (`net11.0`); the previous release targeted .NET 10.

## 0.4.0 — 2026-10-16

- Added `Open` (bindable: `@bind-Open`, with `OpenChanged`) and `Disabled`, ported from the Svelte package's `open`, `onOpenChange` and `disabled` (spec "Open state and disabled"). `OpenChanged` is raised with the new state whenever the picker changes it (the user's action, or `Disabled` closing it); changing `Open` from the parent opens or closes the popup without moving focus; `Disabled` disables the button.

## 0.3.0 — 2026-10-04

**Added (minor, additive): picker tooltip.** A new `.share-picker-tooltip` element
(`<div role="tooltip">`, a sibling right after the icon button, always rendered, `hidden` at rest)
holding the button's `Label` text, shown on pointer hover (hoverable) and keyboard focus, dismissed
by `Escape`, never shown while the popup is open. No new parameters, no new English text, no
`aria-describedby`. Blazor deviation: keyboard focus is told from pointer focus via
`@onmousedown` + `@onfocus` rather than `:focus-visible` (no JS interop). 6 new tests.

**Tooltip Escape works wherever focus is inside the picker.** `@onkeydown` on the root and tooltip dismisses a visible tooltip, not just on the button (WCAG 1.4.13). Blazor deviation: no document-level listener without JS interop, so Escape with focus entirely outside the picker (hover only) is not supported. 2 new tests.

## 0.1.1 — 2026-09-21

**Internal refactor: the trigger button now depends on
`LilyDesignSystem.Blazor.Headless`'s `IconButton` instead of
hand-rolling one.** No change to the public API, rendered markup, or
keyboard contract — the full existing test suite passes unchanged.
The destination/copy list stays self-built: it is a real disclosure of
`<a>`/`<button>` elements with a roving-focus pattern, not an ARIA
listbox, so headless `Listbox` (which always renders `role="listbox"`
over `role="option"` children) is the wrong widget for it, not merely
an unmigrated one.

## 0.2.0 — 2026-09-16

### Changed (BREAKING)

- **Default icon changed from a Unicode glyph to a bundled SVG.** The
  button now renders an inline `<svg viewBox="0 0 16 16" aria-hidden="true">`
  (outline right arrow (matching https://testingexamples.github.io/) design, `stroke="currentColor"`, `stroke-width="1.6"`,
  round caps/joins, explicit `width="1.05rem" height="1.05rem"`) instead
  of a text glyph. Renders identically on every platform and font
  stack — no missing-glyph risk, no per-glyph optical-scale correction to
  maintain. The public constant **`BlackRightwardsArrowhead`** (➤
  U+27A4) is **removed, not renamed** — there is no longer a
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

### Accessibility hardening (2026-07-29/30)

#### Changed

- **`Tab` from the open list no longer strands keyboard focus.** The
  focused element is a real list item, so the browser's default Tab —
  which Blazor can neither cancel nor precede — lands on the next item
  just as the list hides, dropping focus to `<body>` and restarting the
  user's following Tab from the top of the document. Focus is now
  parked on the trigger button when the list closes on `Tab`, so the
  next Tab proceeds from the picker's own position — the same end state
  as the canonical Svelte fix. (The sibling listbox pickers deliberately
  do NOT mirror this refocus: their focused `<ul>` has no tabbable
  children, so the default Tab already exits cleanly; see their
  changelogs.)

#### Added

- The list carries the picker's accessible name (`aria-label` =
  `Label`), matching the sibling pickers' listboxes: a screen reader
  entering the list hears what it is for, not just "list, three items".

### Initial entry — 2026-07-21

Initial release. A Blazor 10 port of the canonical Svelte helper
[`@lilydesignsystem/svelte-share-picker`](../lily-design-system-svelte-share-picker/).

Developed in-tree as `lily-design-system-blazor-share-button` and
renamed to `lily-design-system-blazor-share-picker` before its first
release, so this 0.1.0 is the only version that has ever existed. The
NuGet package is `LilyDesignSystem.Blazor.SharePicker`.

#### Added

- **`SharePicker`** — a headless share control. A single-glyph button
  (➤, U+27A4) that opens the **native share sheet** where the browser
  provides one, and otherwise a **disclosure list** of consumer-supplied
  destinations plus a built-in **copy the page URL** action.

  ```html
  <div class="share-picker {CssClass}">
    <button
      type="button"
      class="share-picker-button"
      aria-label="{Label}"
      aria-expanded="false"
      aria-controls="{listId}"
    >
      <span
        class="share-picker-icon"
        aria-hidden="true"
        >&#10148;</span
      >
    </button>
    <ul
      class="share-picker-list"
      id="{listId}"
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

- **The first helper that owns an action, not a preference.** The three
  `*-select` helpers own _selection + DOM application + optional
  persistence_. This one applies nothing to the document and persists
  nothing: no `localStorage`, no `data-*` on the document root, no
  `StorageKey` parameter.

- **A disclosure with real links, not a menu.** Destinations are real
  `<a>` elements with no `role` override. `role="menuitem"` would strip
  middle-click, open-in-new-tab and copy-link-address — affordances users
  genuinely reach for on a share list — and the WAI-ARIA APG itself
  suggests a disclosure when the items are links. Copy is a genuine
  action, so it is a `<button>`.

- **The trigger class is `share-picker-button`**, following the
  `{helper}-button` convention the sibling helpers use.

- **`ShareTarget`** — `{ Id, Label, Href, NewTab = true }`, where `Href`
  is `(url, title, text) => string`. A function, not a template string,
  so the consumer owns the whole URL and its encoding.

- **`ShareStrategy`** — `Auto` (default), `Native`, `List`. `Auto`
  attempts the native sheet and falls back to the list; `List` never even
  asks.

- **Three distinct native-share outcomes.** The injected script resolves
  a sentinel (`"shared"` / `"dismissed"` / `"unsupported"`) and never
  rejects, so the .NET side can tell "this browser has no share sheet"
  (fall back to the list) from "the user dismissed the sheet" (stop). A
  bare try/catch around the interop call would collapse the two.
  **A dismissed sheet ends the interaction** — falling through to the
  list would resurrect UI the user just dismissed.

- **`CopyAsync`** — `navigator.clipboard.writeText(url)`. Success fires
  `OnCopy` and announces `CopiedLabel`; failure, including a browser with
  no clipboard API at all, announces `CopyFailedLabel` and **never
  throws**. Either way the list closes.

- **No default `CopyLabel`.** The copy item renders only when the label
  is supplied, because a default would be a hardcoded English string —
  see `AGENTS/internationalization.md`.

- **No social-network endpoints.** No URL templates for X / Facebook /
  LinkedIn / Reddit ship with this package. Which networks exist is an
  editorial and privacy decision belonging to the consumer, the URLs
  change, and networks die.

- **Keyboard**, to the WAI-ARIA APG disclosure pattern: `ArrowDown` /
  `ArrowUp` on the closed trigger open focused on the first / last item;
  in the list arrows move focus and **clamp** (no wrapping), `Home` /
  `End` jump, `Escape` closes and returns focus to the trigger, `Tab`
  closes without stealing focus back. Items are real focusable elements,
  so focus moves for real — no `aria-activedescendant`.

- **Public instance methods** `ActivateAsync()`, `CopyAsync()`,
  `ShareNativelyAsync()`, so consumers can drive the control from their
  own UI via a `@ref`.

- **Static helpers** `BlackRightwardsArrowhead`, `NextSharePickerId()`,
  `CanShareNativelyAsync(IJSRuntime)`, `CanCopyAsync(IJSRuntime)` — the
  C# equivalents of the Svelte package's module re-exports. The two
  capability probes are async because the browser is only reachable over
  interop, and both return `false` during prerender rather than throwing.

- **Ships no JS file.** Every browser call goes through `IJSRuntime`
  `eval` from an event handler; focus moves are deferred to
  `OnAfterRenderAsync`. No static web asset, no `_content/` path, no
  module for consumers to wire up.

- **34 bUnit + xUnit cases**, one or more per `spec/index.md` §7 clause,
  mapped 1:1 onto the canonical Svelte suite's clause numbering. Catalog
  total rises to 122.

- Documentation: `spec/index.md` (the contract), `index.md` (user guide),
  `AGENTS.md`, `docs/accessibility.md`, and four runnable
  `examples/*.razor`.

#### Blazor deviations from the canonical Svelte implementation

Each is forced by the framework, not chosen. Full list in
[`spec/index.md` §9](./spec/index.md#9-blazor-deviations-from-the-canonical-svelte-implementation).

- **No document-level click listener.** The package ships no JS, so the
  root's `focusout` closes the list rather than a document click. §7
  clause 19 is stated as "focus leaving the root closes the list"
  accordingly. Pointer dismissal still works, because clicking away moves
  focus away.
- **`FocusEventArgs` has no `relatedTarget`**, so the component flags the
  focus moves it makes itself and ignores the next `focusout` instead of
  asking whether focus landed inside it.
- **No `preventDefault` on keydown.** Blazor evaluates
  `@onkeydown:preventDefault` at render time, so it cannot be applied per
  key — and applying it unconditionally would trap `Tab`. A
  suppress-next-click flag stops the arrow keys' synthesised click from
  toggling the list twice.
- **`class` is `CssClass`** (C# keyword); **`children` is
  `ChildContent`**, typed `RenderFragment<SharePickerContext>`;
  **`OnShare` carries a `ShareEventArgs`** rather than two positional
  arguments, because `EventCallback<T>` is single-argument.

---

Lily™ and Lily Design System™ are trademarks.
