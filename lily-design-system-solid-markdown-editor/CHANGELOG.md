# Changelog — @lilydesignsystem/solid-markdown-editor

Changes to this package, newest first. The monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) records every change to the whole
system, with its reasoning.

## Unreleased

- **Fixed:** the type declarations name each file they import in full. Under TypeScript's `nodenext` or `node16` they could not be
  followed, and with `skipLibCheck` the props were `any` with no error (tasks.md P109-T1).

## 0.2.2 — 2026-12-29

- The code is unchanged from 0.2.1. Released straight to npm `latest`.

## 0.2.1 — 2026-12-27

- **Fixed:** Modified toolbar navigation keys remain available to the browser.

## 0.2.0 — 2026-12-16

- Released to npm `latest` with the changes made in `lily-design-system-solid-markdown-editor/` since 0.1.0; see the monorepo history for this directory.

## 0.1.0 — 2026-11-18

- First release. The Solid port of the Svelte helper. Solid Markdown editor: a textarea with a toolbar of rich-text buttons (bold, italic, link, headings, lists, quote, code) that write Markdown. Headless, SSR-safe, no CSS.

---

Lily™ and Lily Design System™ are trademarks.
