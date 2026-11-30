# Changelog — @lilydesignsystem/solid-filter

Changes to this package, newest first. The monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) records every change to the whole
system, with its reasoning.

## Unreleased

- **Changed:** the partial-date conditions refuse what no output can write (tasks.md P48-T13): `PartialDateAtom.relations` is one or two relations and an `any` or `all` list is never empty, in the types (`PartialDateRelations`, `NonEmptyList`), and `partialDateHolds` and every writer throw `FilterError` for a value the types rule out, instead of writing it wrongly.

## 0.2.0 — 2026-11-24

- A summary line and a remove-all button (`labels.summary`, `clearAll`, `allRemoved`; tasks.md P40-T10).
- The `partial-date` field type, three-valued in every output (P47-T5).

## Earlier versions

0.1.0: recorded only in the monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md), not here.

---

Lily™ and Lily Design System™ are trademarks.
