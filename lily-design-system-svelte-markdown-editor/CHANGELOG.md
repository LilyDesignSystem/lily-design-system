# Changelog — @lilydesignsystem/svelte-markdown-editor

Changes to this package, newest first. The monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) records every change to the whole
system, with its reasoning.

## Unreleased

- **Fixed:** the built files name each file they import in full (`./search-text.js`). Without the extension webpack and Node refused them; Vite did not (tasks.md P73-T2).

## 0.2.2 — 2026-12-29

- The code is unchanged from 0.2.1. Released straight to npm `latest`.

## 0.2.1 — 2026-12-27

- **Fixed:** Modified toolbar navigation keys remain available to the browser.

- **Added:** a development warning when `labels` is passed: the prop is now `messages`. It used to land on the root element in silence.

## 0.2.0 — 2026-12-16

- **Breaking:** the `labels` prop is renamed `messages`, and its type `Labels` → `Messages` (tasks.md P87-T5). The words a component shows are messages in ICU, FormatJS and Paraglide terms, and `labels` read as visible labels only. No alias: change `labels={…}` to `messages={…}`.
- **Fixed, breaking:** ids come from `$props.id()`, so a server-rendered editor hydrates with the same ids (a module counter gave the server and the browser different ones, P86-T1). `nextMarkdownEditorId()` is removed (P87-T4).
- **Breaking:** the `svelte` peer is `^5.29.0` (was `^5.0.0`). The packages use `$props.id()` (5.20) and `{@attach}` (5.29), so an older Svelte 5 never worked; the range now says so (P87-T11).

## 0.1.0 — 2026-10-24

- First release. Svelte 5 Markdown editor: a textarea with a toolbar of rich-text buttons (bold, italic, link, headings, lists, quote, code) that write Markdown. Headless, SSR-safe, no CSS.

---

Lily™ and Lily Design System™ are trademarks.
