# Changelog — MenuPicker (Blazor)

All notable changes to this helper are documented in this file. The format is loosely based on
[Keep a Changelog](https://keepachangelog.com/) and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

## 0.2.1 — 2026-12-28

- **Fixed:** a dropped server circuit is no longer an unhandled script error (tasks.md P99-T12).

## 0.2.0 — 2026-12-16

- Released to NuGet with the changes made in `lily-design-system-blazor-menu-picker/` since 0.1.1; see the monorepo history for this directory.

## 0.1.1 — 2026-11-24

- Targets .NET 11 (`net11.0`); the previous release targeted .NET 10.

## 0.1.0 — 2026-10-08

**First release.** An icon button (a bundled three-line hamburger SVG) opening a disclosure panel that holds whatever the
app provides. Props: `label`, `open` (bindable), `closeOnSelect`, `onOpenChange`, `children({ open, close })`, `icon`.
A named `role="group"` panel (not an ARIA menu), closes on select / Escape / Tab / outside click / focus leaving,
hover/keyboard-focus tooltip. No default content and no English. Spec §7 has 21 acceptance clauses; the suite has one test
each.
