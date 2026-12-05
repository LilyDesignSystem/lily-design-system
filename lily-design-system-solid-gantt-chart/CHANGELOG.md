# Changelog — @lilydesignsystem/solid-gantt-chart

Changes to this package, newest first. The monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) records every change to the whole
system, with its reasoning.

## Unreleased

- Fixed: `criticalPath()` dropped a task's dependency on itself, so it was scheduled as critical; it is now reported in `cycle`, with whatever follows it (tasks.md P65-T8).
- Fixed: `criticalPath()` with `lagUnit: "working-days"` and all seven days in `weekends` never returned; it now throws a `RangeError`.

## 0.1.0 — 2026-11-18

- First release. The Solid port of the Svelte helper. Solid Gantt chart: composes the headless GanttTable family plus two composed date-time-picker instances for keyboard-accessible task editing. Headless, SSR-safe, no CSS.

---

Lily™ and Lily Design System™ are trademarks.
