# Changelog — SearchPicker (Blazor)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## 0.4.0 — 2026-12-31

- **Fixed: works under a Content Security Policy without `'unsafe-eval'`** (tasks.md P108-T1). The browser code is now a script
  file of the package, `_content/LilyDesignSystem.Blazor.SearchPicker/SearchPicker.razor.js`, instead of text run through `eval`,
  which such a policy stopped. Your app must serve static web assets, as the Blazor templates do. A script that cannot be loaded,
  or that fails, now raises a `JSException` instead of being ignored.

## 0.3.0 — 2026-12-16

- Released to NuGet with the changes made in `lily-design-system-blazor-search-picker/` since 0.2.1; see the monorepo history for this directory.

## 0.2.1 — 2026-11-24

- Targets .NET 11 (`net11.0`); the previous release targeted .NET 10.

## 0.2.0 — 2026-10-16

- Added `Open` (bindable: `@bind-Open`, with `OpenChanged`) and `Disabled`, ported from the Svelte package's `open`, `onOpenChange` and `disabled` (spec "Open state and disabled"). `OpenChanged` is raised with the new state whenever the picker changes it (the user's action, or `Disabled` closing it); changing `Open` from the parent opens or closes the popup without moving focus; `Disabled` disables the button.

## 0.1.0 — 2026-10-02, additions before first publication

**Added (minor, additive): picker tooltip.** A new `.search-picker-tooltip` element
(`<div role="tooltip">`, a sibling right after the icon button, always rendered, `hidden` at rest)
holding the button's `Label` text, shown on pointer hover (hoverable) and keyboard focus, dismissed
by `Escape`, never shown while the popup is open. No new parameters, no new English text, no
`aria-describedby`. Blazor deviation: keyboard focus is told from pointer focus via
`@onmousedown` + `@onfocus` rather than `:focus-visible` (no JS interop). 6 new tests.

**Tooltip Escape works wherever focus is inside the picker.** `@onkeydown` on the root and tooltip dismisses a visible tooltip, not just on the button (WCAG 1.4.13). Blazor deviation: no document-level listener without JS interop, so Escape with focus entirely outside the picker (hover only) is not supported. 2 new tests.

## 0.1.0 — 2026-10-02

**New helper (maintainer-directed)**, ported from the canonical
`@lilydesignsystem/svelte-search-picker` the same day. A
magnifying-glass icon button that opens a dropdown holding a search
field and a `⏎` submit button at its right. Return in the field, or the
`⏎` button, navigates to `/?<query>` (`foo` → `/?foo`). The query is
trimmed and encoded exactly as `encodeURIComponent` would; an empty
query goes nowhere. `Action` changes the path, `Navigate` replaces the
default `NavigationManager.NavigateTo(href, forceLoad: true)`,
`OnSearch` observes the query. Required labels, no English defaults.
The trigger composes the headless `IconButton`. 26 tests, one per spec
§7 clause. Blazor deviations are recorded in spec §9. Not yet published.

**Safari focus fix (before release).** Clicking the icon button with
the panel open in Safari — which does not focus a button on click —
blurred the field to `<body>`; the focusout check read that as "focus
left", closed the panel, and the click then re-opened it, so the toggle
never closed. The check now follows the canonical rule (spec §7.18,
§7.24): only focus confirmed to have moved outside the root, or a click
confirmed to have landed outside it, closes the panel; a blur to
`<body>` with the click landing inside — or an interop failure — leaves
it open. `FocusInsideScript` became `FocusLeftScript`. Two §7.24 tests
added.
