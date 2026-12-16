# Changelog — LinkPicker (Svelte)

All notable changes to this helper are documented in this file. The format is loosely based on
[Keep a Changelog](https://keepachangelog.com/) and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

## 0.3.0 — 2026-12-16

- **Breaking:** `nextLinkPickerId()` is removed (deprecated in the previous release). Ids come from `$props.id()`; pass `id` where a fixed one is needed (P87-T4).
- **Breaking:** the `svelte` peer is `^5.29.0` (was `^5.0.0`). The packages use `$props.id()` (5.20) and `{@attach}` (5.29), so an older Svelte 5 never worked; the range now says so (P87-T11).

## 0.2.3 — 2026-12-15

- **Docs:** styling says to position `.link-picker` and take `.link-picker-tooltip` and `.link-picker-list` out of the layout; left in the flow, showing the tooltip widened the picker in a flex bar and moved the button from under the pointer before the click (reported 2026-12-15).
- **Fixed:** `LinkPicker`'s element ids come from `$props.id()`, so they are the same on the server and in the browser and hydrate. A module-level counter ran on across server requests while the browser started again at 1, breaking `id`, `aria-controls` and `aria-activedescendant` from the second request on (tasks.md P86-T1). The exported `next…Id()` function is deprecated and no longer used by the component.

## 0.2.2 — 2026-11-06

- Depends on `svelte-headless` ^0.8.0.

## 0.2.1 — 2026-11-05

- Depends on `svelte-headless` ^0.7.0.

## 0.2.0 — 2026-10-16

- Added `open` (bindable), `onOpenChange` and `disabled`. `open` starts or drives the popup from outside (mounting open is not a change); `onOpenChange(open)` fires once for every change, by the user or from outside; `disabled` disables the button and closes an open popup.

## 0.1.0 — 2026-10-07

**First release.** An icon button (a bundled home SVG) opening a disclosure of page links the app defines. Props:
`label`, `links` (`{ id?, label, href, current?, newTab? }`), `navigate?`, `onNavigate?`, `children?`. Real `<a>` links
(not a menu), `aria-current="page"`, hover/keyboard-focus tooltip, full keyboard support. No default links and no English.
Spec §7 has 24 acceptance clauses; the suite has one test each. Ships with examples for Home, About Us, Contact Us and
Privacy Policy.
