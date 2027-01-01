# Changelog

This subproject is a directory of the canonical Lily Design System™ monorepo,
and does not keep a separate change history.

**The canonical changelog is
[CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md).** It records every change to
this subproject, with reasoning, alongside the rest of the system.

Release highlights and project news: [NEWS.md](NEWS.md).

---

Lily™ and Lily Design System™ are trademarks.

## Unreleased

- **Fixed:** the type declarations name each file they import in full. Under TypeScript's `nodenext` or `node16` they could not be
  followed, and with `skipLibCheck` the props were `any` with no error (tasks.md P109-T1).

## 0.6.0 — 2026-12-14

- **Added:** the default `themes` list has 67 entries: it gains "NHS Wales DHCW Light" (`united-kingdom-national-health-service-wales-dhcw-design-system`), the DHCW Design System theme, and "NHS Wales DHCW Dark" (`united-kingdom-national-health-service-wales-dhcw-design-system-dark`), its dark companion from the dark theme of DHCW's roadmaps app, sorted with the rest by the name shown. Their stylesheets are in `@lilydesignsystem/themes` 0.13.0. Pickers: `theme-picker`.

## 0.5.0 — 2026-11-24

- **Behaviour change**, from `@lilydesignsystem/solid-theme-picker` 0.3.0: the theme cookie is off by default (tasks.md P41-T5c). Pass the cookie name through `themeProps` (for example `cookieName: "lily-theme"`) to keep it for a server-rendered page.

## 0.4.0 — 2026-11-23

- **Changed:** the default `themes` list has 65 entries: it gains "Light High-Contrast" and "Dark High-Contrast" (WCAG 2.2 AAA), sorted with the rest by the name shown. Pickers: `theme-picker`.
