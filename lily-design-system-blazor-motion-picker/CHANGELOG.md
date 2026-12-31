# Changelog — motion-picker (Blazor)

All notable changes to this helper are documented in this file.

## 0.5.0 — 2026-12-31

- **Fixed: a choice made in the first moments is kept** (tasks.md P108-T1). The picker reads the stored value after its first
  render; a choice made before that read came back was replaced on the page, and in `Value`, by the default.
- **Fixed: works under a Content Security Policy without `'unsafe-eval'`** (tasks.md P108-T1). The browser code is now a script
  file of the package, `_content/LilyDesignSystem.Blazor.MotionPicker/MotionPicker.razor.js`, instead of text run through `eval`, which
  such a policy stopped without a word. Your app must serve static web assets, as the Blazor templates do. A script that cannot be
  loaded, or that fails, now raises a `JSException` instead of being ignored.

## 0.4.0 — 2026-12-08

- **Behaviour change (tasks.md P48-T14b):** with `storageKey`, the starting value is no longer written to `localStorage`: nothing
  is stored on a first visit until the person chooses, as the theme picker already does. A stored choice is still restored.
- The package licence expression is the five software licences (MIT, Apache-2.0, GPL-2.0-only, GPL-3.0-only,
  BSD-3-Clause); OGL-UK-3.0 and CC-BY-NC-SA-4.0 are no longer named in it.

## 0.3.1 — 2026-11-24

- Targets .NET 11 (`net11.0`); the previous release targeted .NET 10.

## 0.3.0 — 2026-10-16

- Added `Open` (bindable: `@bind-Open`, with `OpenChanged`) and `Disabled`, ported from the Svelte package's `open`, `onOpenChange` and `disabled` (spec "Open state and disabled"). `OpenChanged` is raised with the new state whenever the picker changes it (the user's action, or `Disabled` closing it); changing `Open` from the parent opens or closes the popup without moving focus; `Disabled` disables the button.

## 0.2.0 — 2026-10-04

**Added (minor, additive): picker tooltip.** A new `.motion-picker-tooltip` element
(`<div role="tooltip">`, a sibling right after the icon button, always rendered, `hidden` at rest)
holding the button's `Label` text, shown on pointer hover (hoverable) and keyboard focus, dismissed
by `Escape`, never shown while the popup is open. No new parameters, no new English text, no
`aria-describedby`. Blazor deviation: keyboard focus is told from pointer focus via
`@onmousedown` + `@onfocus` rather than `:focus-visible` (no JS interop). 6 new tests.

**Tooltip Escape works wherever focus is inside the picker.** `@onkeydown` on the root and tooltip dismisses a visible tooltip, not just on the button (WCAG 1.4.13). Blazor deviation: no document-level listener without JS interop, so Escape with focus entirely outside the picker (hover only) is not supported. 2 new tests.
