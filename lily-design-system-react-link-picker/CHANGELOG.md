# Changelog — LinkPicker (React)

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/); the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

## 0.3.0 — 2026-12-16

- Released to npm `latest` with the changes made in `lily-design-system-react-link-picker/` since 0.2.2; see the monorepo history for this directory.

## 0.2.2 — 2026-11-06

- Depends on `react-headless` ^0.8.0.

## 0.2.1 — 2026-11-05

- Depends on `react-headless` ^0.7.0.

## 0.2.0 — 2026-10-16

- Added `open`, `onOpenChange` and `disabled`, ported from the Svelte package (spec "Open state and disabled"). `open` makes the popup controlled (`defaultOpen` starts an uncontrolled one); `onOpenChange(open)` is called once for each change the picker makes, and not for the initial value; `disabled` disables the button and closes an open popup.

## 0.1.0 — 2026-10-07

**First release.** A home-icon button opening a disclosure of app-defined page links. Real `<a>` links (not a menu), `aria-current="page"`,
hover/keyboard-focus tooltip, full keyboard support, no default links and no English. 24 tests, one per spec clause.
