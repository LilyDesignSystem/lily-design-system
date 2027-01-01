# Changelog — @lilydesignsystem/solid-settings-picker

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the package follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** the type declarations name each file they import in full. Under TypeScript's `nodenext` or `node16` they could not be
  followed, and with `skipLibCheck` the props were `any` with no error (tasks.md P109-T1).

## 0.2.0 — 2026-12-16

- Released to npm `latest` with the changes made in `lily-design-system-solid-settings-picker/` since 0.1.0; see the monorepo history for this directory.

## 0.1.0 — unreleased

- First release, for Solid 2.0 (`solid-js` and `@solidjs/web` ^2.0.0 as peers): settings picker: an icon button (a cog icon) opening a dropdown of whatever the app provides. Headless, SSR-safe, no CSS.
- Ported from [`@lilydesignsystem/react-settings-picker`](../lily-design-system-react-settings-picker/) with its tests, to the contract in
  [spec/index.md](./spec/index.md); the same markup, class hooks, keyboard and ARIA as the other catalogs.
- The monorepo [CHANGELOG](../CHANGELOG.md) has the detail.

---

Lily™ and Lily Design System™ are trademarks.
