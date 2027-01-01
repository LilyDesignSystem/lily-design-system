# Changelog — @lilydesignsystem/solid-motion-picker

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the package follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** the type declarations name each file they import in full. Under TypeScript's `nodenext` or `node16` they could not be
  followed, and with `skipLibCheck` the props were `any` with no error (tasks.md P109-T1).

## 0.2.0 — 2026-12-08

- **Behaviour change (tasks.md P48-T14b):** with `storageKey`, the starting value is no longer written to `localStorage`: nothing
  is stored on a first visit until the person chooses, as the theme picker already does. A stored choice is still restored.
- **Install change (tasks.md P50-T34):** `@lilydesignsystem/solid-headless` is a peer dependency, `>=0.1.0 <1.0.0`, no longer a dependency:
  install it beside this package, so the app and the helper share one copy.
- Licence: OGL-UK-3.0 and CC-BY-SA-4.0 join the licences you may choose from.

## 0.1.0 — unreleased

- First release, for Solid 2.0 (`solid-js` and `@solidjs/web` ^2.0.0 as peers): motion (reduced-motion) picker: an icon button opening an APG listbox that sets data-motion on the document, defaulting to the OS's own prefers-reduced-motion signal. Headless, SSR-safe, no CSS.
- Ported from [`@lilydesignsystem/react-motion-picker`](../lily-design-system-react-motion-picker/) with its tests, to the contract in
  [spec/index.md](./spec/index.md); the same markup, class hooks, keyboard and ARIA as the other catalogs.
- The monorepo [CHANGELOG](../CHANGELOG.md) has the detail.

---

Lily™ and Lily Design System™ are trademarks.
