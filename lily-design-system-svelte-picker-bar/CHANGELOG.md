# Changelog — @lilydesignsystem/svelte-picker-bar

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/) and the package follows
[Semantic Versioning](https://semver.org/). Each entry names the pickers and props that changed, and marks anything that can
change what a page shows. The monorepo's root
[CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) has the reasoning behind each change.

## Unreleased

- **Fixed:** the built files name each file they import in full (`./search-text.js`). Without the extension webpack and Node refused them; Vite did not (tasks.md P73-T2).

## 0.13.2 — 2026-12-29

- The code is unchanged from 0.13.1. Released straight to npm `latest`.

## 0.13.1 — 2026-12-27

- **Added:** a development warning when `labels` is passed: the prop is now `messages`. It used to land on the root element in silence.

## 0.13.0 — 2026-12-16

- **Breaking:** the `labels` prop is renamed `messages`, and its type `PickerBarLabels` → `PickerBarMessages` (tasks.md P87-T5). The words a component shows are messages in ICU, FormatJS and Paraglide terms, and `labels` read as visible labels only. No alias: change `labels={…}` to `messages={…}`.
- **Breaking:** the `svelte` peer is `^5.29.0` (was `^5.0.0`). The packages use `$props.id()` (5.20) and `{@attach}` (5.29), so an older Svelte 5 never worked; the range now says so (P87-T11).

## 0.12.0 — 2026-12-14

- **Added:** the default `themes` list has 67 entries: it gains "NHS Wales DHCW Light" (`united-kingdom-national-health-service-wales-dhcw-design-system`), the DHCW Design System theme, and "NHS Wales DHCW Dark" (`united-kingdom-national-health-service-wales-dhcw-design-system-dark`), its dark companion from the dark theme of DHCW's roadmaps app, sorted with the rest by the name shown. Their stylesheets are in `@lilydesignsystem/themes` 0.13.0. Pickers: `theme-picker`.

## 0.11.0 — 2026-11-24

- **Behaviour change**, from `@lilydesignsystem/svelte-theme-picker` 0.6.0: the theme cookie is off by default (tasks.md P41-T5c). Pass the cookie name through `themeProps` (for example `cookieName: "lily-theme"`) to keep it for a server-rendered page.

## 0.10.0 — 2026-11-23

- **Changed:** the default `themes` list has 65 entries: it gains "Light High-Contrast" and "Dark High-Contrast" (WCAG 2.2 AAA), sorted with the rest by the name shown. Pickers: `theme-picker`.

## 0.9.0 — 2026-11-22

- **Changed (order):** the default `themes` are one list sorted alphabetically by the name shown, not the 36 generic themes first
  and then the 27 company and public-sector ones. The theme picker inside sorts the same way whatever order it is given
  (`sortThemes`, default on; `sortThemes={false}` keeps the order of `themes`). Pickers: `theme-picker`.
- **Order change:** the default `themes` are one list sorted by the name shown, not the 36 generic themes first and then the 27 company and public-sector ones; the theme picker inside sorts the same way whatever order it is given (`sortThemes`, default on). Depends on the theme picker's new release.

## 0.8.0 — 2026-11-21

- **Changed (order):** the default `themes` list the 36 generic themes first, then the 27 company and public-sector themes
  alphabetically by label. **Fixed:** `DEFAULT_THEME_LABELS` spells the names title-casing got wrong ("IBM Carbon", "SAP Fiori",
  "CMYK", "GitHub Primer", "GOV.UK Design System" and the six "NHS …" themes); a consumer's own `themeLabels` win. Pickers:
  `theme-picker`.

## 0.7.0 and earlier

See the root [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md). Versions 0.7.0
(2026-11-16) and before were published without an entry here.
