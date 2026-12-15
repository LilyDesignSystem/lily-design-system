# Changelog — ColorPicker (Svelte)

All notable changes to this helper are documented in this file. The format is loosely based on
[Keep a Changelog](https://keepachangelog.com/) and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed, breaking:** ids come from `$props.id()`, so a server-rendered picker hydrates with the same ids (a module counter gave the server and the browser different ones, P86-T1). `nextColorPickerId()` is removed (P87-T4).
- **Breaking:** the `svelte` peer is `^5.29.0` (was `^5.0.0`). The packages use `$props.id()` (5.20) and `{@attach}` (5.29), so an older Svelte 5 never worked; the range now says so (P87-T11).

## 0.1.0 — 2026-11-15

- First version: recent colours, a separator, a palette of 8 rows of 10 swatches with a Transparent button, a separator, and
  entry by hex, CSS (X11) colour name, and HSL, HSB, RGB and CMYK groups. Native radios, Up and Down by row, form submission and
  reset, no English, no CSS.
