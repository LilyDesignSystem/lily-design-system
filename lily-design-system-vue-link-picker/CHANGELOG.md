# Changelog — LinkPicker (Vue)

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/); the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** the type declarations name each file they import in full. Under TypeScript's `nodenext` or `node16` they could not be
  followed, and with `skipLibCheck` the props were `any` with no error (tasks.md P109-T1).

## 0.3.0 — 2026-12-16

- Released to npm `latest` with the changes made in `lily-design-system-vue-link-picker/` since 0.2.2; see the monorepo history for this directory.

## 0.2.2 — 2026-11-06

- Depends on `vue-headless` ^0.8.0.

## 0.2.1 — 2026-11-05

- Depends on `vue-headless` ^0.7.0.

## 0.2.0 — 2026-10-16

- Added `v-model:open` and `disabled`, ported from the Svelte package's `open`, `onOpenChange` and `disabled` (spec "Open state and disabled"). `update:open` is emitted once for each change the picker makes (the Vue form of `onOpenChange`); `disabled` disables the button and closes an open popup.

## 0.1.0 — 2026-10-07

**First release.** A home-icon button opening a disclosure of app-defined page links. Real `<a>` links (not a menu), `aria-current="page"`,
hover/keyboard-focus tooltip, full keyboard support, no default links and no English. 24 tests, one per spec clause.
