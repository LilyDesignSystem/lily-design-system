# Changelog — ColorPicker (Svelte)

All notable changes to this helper are documented in this file. The format is loosely based on
[Keep a Changelog](https://keepachangelog.com/) and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** the built files name each file they import in full (`./search-text.js`). Without the extension webpack and Node refused them; Vite did not (tasks.md P73-T2).

## 0.2.3 — 2026-12-29

- The code is unchanged from 0.2.2. Released straight to npm `latest`.

## 0.2.2 — 2026-12-27

- **Added:** a development warning when `labels` is passed: the prop is now `messages`. It used to land on the root element in silence.

## 0.2.1 — 2026-12-17

- **Fixed:** a bundle that imports only a hex helper such as `normalizeHex` no longer carries the CSS named-colour table or the component: `CSS_NAMED_COLORS` is marked pure and the package declares `"sideEffects": false`. In a test build the import drops from 5,499 to 475 bytes. `tree-shaking.test.ts` builds a consumer bundle and checks `rebeccapurple` is absent (tasks.md P85-T33).

## 0.2.0 — 2026-12-16

- **Breaking:** the `labels` prop is renamed `messages`, and its type `Labels` → `Messages` (tasks.md P87-T5). The words a component shows are messages in ICU, FormatJS and Paraglide terms, and `labels` read as visible labels only. No alias: change `labels={…}` to `messages={…}`.
- **Fixed, breaking:** ids come from `$props.id()`, so a server-rendered picker hydrates with the same ids (a module counter gave the server and the browser different ones, P86-T1). `nextColorPickerId()` is removed (P87-T4).
- **Breaking:** the `svelte` peer is `^5.29.0` (was `^5.0.0`). The packages use `$props.id()` (5.20) and `{@attach}` (5.29), so an older Svelte 5 never worked; the range now says so (P87-T11).

## 0.1.0 — 2026-11-15

- First version: recent colours, a separator, a palette of 8 rows of 10 swatches with a Transparent button, a separator, and
  entry by hex, CSS (X11) colour name, and HSL, HSB, RGB and CMYK groups. Native radios, Up and Down by row, form submission and
  reset, no English, no CSS.
