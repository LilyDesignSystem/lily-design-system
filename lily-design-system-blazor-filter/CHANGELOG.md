# Changelog — Filter (Blazor)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** a number, date or time box is no longer written over while you type in it. Removing one part of a date wiped all three, and a half-typed number such as "-5" could leave "5".

## 0.5.0 — 2026-12-31

- **Fixed: works under a Content Security Policy without `'unsafe-eval'`** (tasks.md P108-T1). The browser code is now a script
  file of the package, `_content/LilyDesignSystem.Blazor.Filter/FilterBuilder.razor.js`, instead of text run through `eval`,
  which such a policy stopped. Your app must serve static web assets, as the Blazor templates do. A script that cannot be loaded,
  or that fails, now raises a `JSException` instead of being ignored.

## 0.4.1 — 2026-12-27

- Fixed: `FilterModel.ToPredicate` compared a `DateOnly`, `DateTime` or `DateTimeOffset` cell as "03/01/2026", so "on or after 1 January 2026" rejected 1 March 2026. It now compares the ISO date (tasks.md P88-T4c). ISO text is read as before.

## 0.4.0 — 2026-12-10

- Fixed: SQL dropped rows with a missing value that the local predicate keeps, for negative conditions (such as "not equals")
  and negated groups; MongoDB did the same for "not between", and OData for "not contains", "not between" and negated string
  matches (P65-T16). The generated text changes: negative conditions gain `IS NULL OR`, and conditions under a `NOT` gain
  `IS NOT NULL AND`.
- **Added:** undo for remove all (tasks.md P48-T11), as in the Svelte reference: `labels.undoClearAll` shows `button.filter-undo-clear-all` in the remove-all button's place after a remove all; it puts the filter back, announces `labels.allRestored` and returns focus to remove all. One level; the next edit, or a different filter from the app, ends it.
- **Changed:** the partial-date conditions refuse what no output can write (tasks.md P48-T13): `PartialDateAtom` throws `FilterException` for a length other than 4, 7 or 10 or relations other than one of the six operators, `AnyCondition` and `AllCondition` for an empty list, and `PartialDateCondition` has no public constructor; the writers no longer fall back to `<>` for an unknown relation.

## 0.3.0 — 2026-11-24

- **Added:** a summary line and a remove-all button (tasks.md P40-T10): `FilterLabels.Summary`, `ClearAll` and `AllRemoved`, from `ToFilterLabels()` too; `FilterModel.ClearFilter`.

## 0.2.0 — 2026-11-24

- `ToFilterLabels()` builds `FilterLabels` from a label pack.

## 0.1.0 — 2026-10-17

- First release, ported from the Svelte `svelte-filter` 0.1.0: `FilterBuilder`, a headless filter builder (conditions and groups over text, number, date, choice and yes/no fields; upper and lower limits, ranges, lists, empty checks; and / or / not; nesting to `maxDepth`; `readonly`).
- Output as JSON (`toJson`, `fromJson`), SQL (`toSql`: parameterised, `ansi`, `postgres`, `mysql`, `sqlite`, `mssql`, identifier allow-list, escaped `LIKE`, `inline` for display), MongoDB (`toMongo`), OData (`toOData`) and a predicate (`toPredicate`); `formatFilter` for display.
- Incomplete conditions are shown but left out of every output until finished.
- The pure model comes from `shared/filter-model.ts` (`bin/sync-shared-modules`).
