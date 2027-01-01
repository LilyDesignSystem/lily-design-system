# Changelog — @lilydesignsystem/solid-filter

Changes to this package, newest first. The monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) records every change to the whole
system, with its reasoning.

## Unreleased

- **Fixed:** the type declarations name each file they import in full. Under TypeScript's `nodenext` or `node16` they could not be
  followed, and with `skipLibCheck` the props were `any` with no error (tasks.md P109-T1).

## 0.3.2 — 2026-12-29

- The code is unchanged from 0.3.1. Released straight to npm `latest`.

## 0.3.1 — 2026-12-27

- Fixed: `toPredicate` compared a `Date` cell as its English text ("Sun Mar 01 2026 …"), so "on or after" passed every row and "before" none. A `Date` in a `date` or `partial-date` field is now its UTC day, and an invalid `Date` is no value (tasks.md P88-T4c). ISO text is read as before.

## 0.3.0 — 2026-12-10

- Fixed: SQL dropped rows with a missing value that the local predicate keeps, for negative conditions (such as "not equals")
  and negated groups; MongoDB did the same for "not between", and OData for "not contains", "not between" and negated string
  matches (P65-T16). The generated text changes: negative conditions gain `IS NULL OR`, and conditions under a `NOT` gain
  `IS NOT NULL AND`.
- Fixed: a `not-contains` rule was lost from the MongoDB output as text (it came out as `{ "$not": {} }`), because it held a
  `RegExp`. It is now `{ $not: { $regex, $options: "i" } }`, which needs MongoDB 4.0.7 or later (P65-T15).
- **Added:** undo for remove all (tasks.md P48-T11), as in the Svelte reference: `labels.undoClearAll` shows `button.filter-undo-clear-all` in the remove-all button's place after a remove all; it puts the filter back, announces `labels.allRestored` and returns focus to remove all. One level; the next edit, or a different filter from the app, ends it.
- **Changed:** the partial-date conditions refuse what no output can write (tasks.md P48-T13): `PartialDateAtom.relations` is one or two relations and an `any` or `all` list is never empty, in the types (`PartialDateRelations`, `NonEmptyList`), and `partialDateHolds` and every writer throw `FilterError` for a value the types rule out, instead of writing it wrongly.

## 0.2.0 — 2026-11-24

- A summary line and a remove-all button (`labels.summary`, `clearAll`, `allRemoved`; tasks.md P40-T10).
- The `partial-date` field type, three-valued in every output (P47-T5).

## Earlier versions

0.1.0: recorded only in the monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md), not here.

---

Lily™ and Lily Design System™ are trademarks.
