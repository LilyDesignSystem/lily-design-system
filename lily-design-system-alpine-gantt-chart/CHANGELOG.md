# Changelog

This subproject is a directory of the canonical Lily Design System™ monorepo,
and does not keep a separate change history.

**The canonical changelog is
[CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md).** It records every change to
this subproject, with reasoning, alongside the rest of the system.

Release highlights and project news: [NEWS.md](NEWS.md).

---

Lily™ and Lily Design System™ are trademarks.

## 0.2.0 — 2026-12-31

- **Added:** the snippet runs on `@alpinejs/csp`, Alpine's build for a policy without `'unsafe-eval'`: `slack` and `percentComplete` are methods of the plugin. Paste the new `snippet.html` together with this version; the old snippet still works. How to pass the options: [Content Security Policy](https://github.com/LilyDesignSystem/lily-design-system/blob/main/docs/content-security-policy.md) (tasks.md P108-T4).

## 0.1.1 — 2026-12-24

- **Fixed:** `criticalPath` throws a `RangeError` for a `lag` that is not a whole number; `"2"` gave a finish in the year 7571 and `NaN` was ignored (tasks.md P99-T10).

## 0.1.0 — 2026-12-16

- First release on npm.
