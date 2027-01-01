# Changelog — Filter (Vue 3)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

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

- **Added:** a summary line and a remove-all button (tasks.md P40-T10). `labels.summary(count)` shows `p.filter-summary` above the builder ("Conditions: 3"); `labels.clearAll` shows `button.filter-clear-all`, which removes every condition and group and the top level's _Not_, keeps its _and_ / _or_, announces `labels.allRemoved`, and moves focus to _Add condition_. It is hidden when there is nothing to remove and when `readonly`. The model gains `clearFilter`. The 64 label packs carry all three (`summary` as a `{count}` template).
- **Added:** a `partial-date` field type (a year, a month or a day), compared three-valued: a comparison its precision cannot decide matches neither the rule nor its negation, in the predicate and every output (spec/lessons/openehr-rust item 5).

## 0.1.0 — 2026-10-17

- First release, ported from the Svelte `svelte-filter` 0.1.0: `Filter`, a headless filter builder (conditions and groups over text, number, date, choice and yes/no fields; upper and lower limits, ranges, lists, empty checks; and / or / not; nesting to `maxDepth`; `readonly`).
- Output as JSON (`toJson`, `fromJson`), SQL (`toSql`: parameterised, `ansi`, `postgres`, `mysql`, `sqlite`, `mssql`, identifier allow-list, escaped `LIKE`, `inline` for display), MongoDB (`toMongo`), OData (`toOData`) and a predicate (`toPredicate`); `formatFilter` for display.
- Incomplete conditions are shown but left out of every output until finished.
- The pure model comes from `shared/filter-model.ts` (`bin/sync-shared-modules`).
