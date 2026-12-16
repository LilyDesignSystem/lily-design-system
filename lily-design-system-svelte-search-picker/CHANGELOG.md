# Changelog — SearchPicker (Svelte)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

## 0.3.0 — 2026-12-16

- **Breaking:** `nextSearchPickerId()` is removed (deprecated in the previous release). Ids come from `$props.id()`; pass `id` where a fixed one is needed (P87-T4).
- **Breaking:** the `svelte` peer is `^5.29.0` (was `^5.0.0`). The packages use `$props.id()` (5.20) and `{@attach}` (5.29), so an older Svelte 5 never worked; the range now says so (P87-T11).

## 0.2.3 — 2026-12-15

- **Docs:** styling says to position `.search-picker` and take `.search-picker-tooltip` and `.search-picker-panel` out of the layout; left in the flow, showing the tooltip widened the picker in a flex bar and moved the button from under the pointer before the click (reported 2026-12-15).
- **Fixed:** `SearchPicker`'s element ids come from `$props.id()`, so they are the same on the server and in the browser and hydrate. A module-level counter ran on across server requests while the browser started again at 1, breaking `id`, `aria-controls` and `aria-activedescendant` from the second request on (tasks.md P86-T1). The exported `next…Id()` function is deprecated and no longer used by the component.

## 0.2.2 — 2026-11-06

- Depends on `svelte-headless` ^0.8.0.

## 0.2.1 — 2026-11-05

- Depends on `svelte-headless` ^0.7.0.

## 0.2.0 — 2026-10-16

- Added `open` (bindable), `onOpenChange` and `disabled`. `open` starts or drives the popup from outside (mounting open is not a change); `onOpenChange(open)` fires once for every change, by the user or from outside; `disabled` disables the button and closes an open popup.

## 0.1.0 — 2026-10-02

**New helper (maintainer-directed).** A magnifying-glass icon button that
opens a dropdown holding a search field and a `⏎` submit button at its
right. Return in the field, or the `⏎` button, navigates to `/?<query>`
(`foo` → `/?foo`). The query is trimmed and URI-encoded; an empty query
goes nowhere. `action` changes the path, `navigate` swaps in a client-side
router, `onSearch` observes the query. Required labels, no English
defaults. 24 tests, one per spec §7 clause. Not yet published.

Safari-safe before release: a focusout with no `relatedTarget` (Safari
does not focus a `<button>` on click) no longer closes the panel —
reproduced in real WebKit, where clicking `⏎` closed the panel before
the click landed and the search never ran (§7.24).

**Fix: the tooltip's `Escape` dismissal now works wherever focus is (WCAG 1.4.13).** It was bound to the button's keydown only, so a tooltip shown by pointer hover alone could not be dismissed. While the tooltip is visible a document `keydown` listener (added once, removed on hide/unmount; no `preventDefault`, no focus move) sets it dismissed. New clauses §7.31–§7.32.
