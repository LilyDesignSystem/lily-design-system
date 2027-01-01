# Changelog — MenuPicker (Vue)

All notable changes to this helper are documented in this file. The format is loosely based on
[Keep a Changelog](https://keepachangelog.com/) and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** the type declarations name each file they import in full. Under TypeScript's `nodenext` or `node16` they could not be
  followed, and with `skipLibCheck` the props were `any` with no error (tasks.md P109-T1).

## 0.2.0 — 2026-12-16

- Released to npm `latest` with the changes made in `lily-design-system-vue-menu-picker/` since 0.1.2; see the monorepo history for this directory.

## 0.1.2 — 2026-11-06

- Depends on `vue-headless` ^0.8.0.

## 0.1.1 — 2026-11-05

- Depends on `vue-headless` ^0.7.0.

## 0.1.0 — 2026-10-08

**First release.** An icon button (a bundled three-line hamburger SVG) opening a disclosure panel that holds whatever the
app provides. Props: `label`, `open` (bindable), `closeOnSelect`, `onOpenChange`, `children({ open, close })`, `icon`.
A named `role="group"` panel (not an ARIA menu), closes on select / Escape / Tab / outside click / focus leaving,
hover/keyboard-focus tooltip. No default content and no English. Spec §7 has 21 acceptance clauses; the suite has one test
each.
