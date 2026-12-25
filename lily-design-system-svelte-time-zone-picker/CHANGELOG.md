# Changelog — @lilydesignsystem/svelte-time-zone-picker

Changes to this package, newest first. The monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) records every change to the whole
system, with its reasoning.

## Unreleased

## 0.4.1 — 2026-12-25

- **Fixed:** Time zone offsets now account for the era of ISO year zero and treat midnight as hour zero.

## 0.4.0 — 2026-12-16

- **Breaking:** `nextTimeZonePickerId()` is removed (deprecated in the previous release). Ids come from `$props.id()`; pass `id` where a fixed one is needed (P87-T4).
- **Breaking:** the `svelte` peer is `^5.29.0` (was `^5.0.0`). The packages use `$props.id()` (5.20) and `{@attach}` (5.29), so an older Svelte 5 never worked; the range now says so (P87-T11).

## 0.3.1 — 2026-12-15

- **Docs:** styling says to position `.time-zone-picker` and take `.time-zone-picker-tooltip` and `.time-zone-picker-list` out of the layout; left in the flow, showing the tooltip widened the picker in a flex bar and moved the button from under the pointer before the click (reported 2026-12-15).
- **Fixed:** `TimeZonePicker`'s element ids come from `$props.id()`, so they are the same on the server and in the browser and hydrate. A module-level counter ran on across server requests while the browser started again at 1, breaking `id`, `aria-controls` and `aria-activedescendant` from the second request on (tasks.md P86-T1). The exported `next…Id()` function is deprecated and no longer used by the component.

## 0.3.0 — 2026-12-08

- **Behaviour change (tasks.md P48-T14b):** with `storageKey`, the starting value is no longer written to `localStorage`: nothing
  is stored on a first visit until the person chooses, as the theme picker already does. A stored choice is still restored.
- Licence: OGL-UK-3.0 and CC-BY-SA-4.0 join the licences you may choose from.

## 0.2.2 — 2026-11-06

- Depends on `svelte-headless` ^0.8.0.

## Earlier versions

0.1.0, 0.2.0, 0.2.1: recorded only in the monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md), not here.

---

Lily™ and Lily Design System™ are trademarks.
