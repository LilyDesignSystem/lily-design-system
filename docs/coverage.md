# Test coverage

<!-- Written by bin/coverage-report; run it again rather than editing. -->

Measured 2026-12-29 by `bin/coverage-report`. The badge in `index.md` shows the percentage of measured lines covered across these packages.

| Package                     | Lines                        | Branches                | Functions               | Statements                |
| --------------------------- | ---------------------------- | ----------------------- | ----------------------- | ------------------------- |
| shared/ (pure modules)      | 100.0% (8,769 of 8,769)      | 100.0% (8,542 of 8,542) | 100.0% (1,900 of 1,900) | 100.0% (10,526 of 10,526) |
| Svelte headless             | 100.0% (6,402 of 6,402)      | 100.0% (2,860 of 2,860) | 100.0% (2,694 of 2,694) | 100.0% (8,992 of 8,992)   |
| React headless              | 98.7% (2,673 of 2,707)       | 95.6% (3,813 of 3,989)  | 98.5% (978 of 993)      | 97.5% (2,956 of 3,031)    |
| Vue headless                | 96.9% (2,422 of 2,500)       | 92.2% (2,174 of 2,357)  | 94.7% (613 of 647)      | 95.4% (2,717 of 2,847)    |
| Solid headless              | 98.4% (7,778 of 7,906)       | 91.4% (2,612 of 2,858)  | 98.0% (4,301 of 4,389)  | 97.7% (10,018 of 10,250)  |
| Web Components headless     | 98.4% (11,623 of 11,806)     | 85.9% (5,640 of 6,562)  | 98.5% (2,053 of 2,085)  | 96.3% (13,134 of 13,632)  |
| Blazor headless             | 100.0% (7,402 of 7,402)      | 100.0% (3,752 of 3,752) | —                       | —                         |
| Blazor headless identifiers | 99.6% (1,361 of 1,366)       | 79.8% (816 of 1,022)    | —                       | —                         |
| Blazor Calendar             | 93.4% (1,133 of 1,213)       | 84.4% (879 of 1,042)    | —                       | —                         |
| Blazor ColorPicker          | 96.9% (568 of 586)           | 81.8% (193 of 236)      | —                       | —                         |
| Blazor DataGrid             | 98.6% (5,483 of 5,562)       | 85.5% (2,338 of 2,735)  | —                       | —                         |
| Blazor DateTimePicker       | 95.3% (1,275 of 1,338)       | 86.2% (798 of 926)      | —                       | —                         |
| Blazor Filter               | 96.2% (1,224 of 1,272)       | 79.5% (821 of 1,033)    | —                       | —                         |
| Blazor GanttChart           | 94.6% (1,444 of 1,526)       | 85.7% (1,201 of 1,401)  | —                       | —                         |
| Blazor KanbanBoard          | 91.7% (1,433 of 1,562)       | 83.4% (1,218 of 1,461)  | —                       | —                         |
| Blazor LinkPicker           | 85.9% (176 of 205)           | 90.2% (83 of 92)        | —                       | —                         |
| Blazor LocalePicker         | 95.9% (809 of 844)           | 82.1% (156 of 190)      | —                       | —                         |
| Blazor LocaleTranslations   | 100.0% (93 of 93)            | 70.6% (48 of 68)        | —                       | —                         |
| Blazor MarkdownEditor       | 98.1% (210 of 214)           | 87.5% (119 of 136)      | —                       | —                         |
| Blazor MenuPicker           | 79.5% (101 of 127)           | 86.5% (45 of 52)        | —                       | —                         |
| Blazor MotionPicker         | 92.5% (272 of 294)           | 87.0% (120 of 138)      | —                       | —                         |
| Blazor OrgEditor            | 98.8% (497 of 503)           | 89.5% (290 of 324)      | —                       | —                         |
| Blazor PickerBar            | 100.0% (156 of 156)          | 90.9% (20 of 22)        | —                       | —                         |
| Blazor SearchPicker         | 97.6% (205 of 210)           | 86.9% (73 of 84)        | —                       | —                         |
| Blazor SettingsPicker       | 79.5% (101 of 127)           | 86.5% (45 of 52)        | —                       | —                         |
| Blazor SharePicker          | 89.9% (311 of 346)           | 87.3% (110 of 126)      | —                       | —                         |
| Blazor TextSizePicker       | 93.6% (278 of 297)           | 88.6% (124 of 140)      | —                       | —                         |
| Blazor ThemePicker          | 92.0% (448 of 487)           | 91.1% (215 of 236)      | —                       | —                         |
| Blazor TimeZonePicker       | 87.9% (376 of 428)           | 82.2% (148 of 180)      | —                       | —                         |
| **All measured packages**   | **98.2%** (65,023 of 66,248) |                         |                         |                           |

Vitest with `@vitest/coverage-v8` measures the shared modules and the source files under each web catalog's `components/`.
Each shared module is counted once. The runner includes modules even when no test imports them and checks each
source against the shared coverage summary. Catalog copies stay in the measurement if they differ from the original.
The Web Components suite also tests its built entry point. Blazor uses `dotnet test` with Coverlet.
Each Blazor suite measures lines and branches in its own assembly, excluding referenced packages.

`coverage-floor.tsv` records the maximum number of uncovered lines and branches per package. Check a single package
with `bin/coverage-report --floor-only --only react-headless`. After improving coverage, run
`bin/coverage-report --update-floor` to refresh the table, badge and floors. The command refuses increases in either
uncovered count. [Testing](../spec/testing/index.md) describes the remaining catalogs and helpers.

The shared suite exercises `pattern-tester.ts` directly through the same framework-neutral handlers that catalogs
ship, and hands each of its runners broken and sabotaged widgets to check it rejects them. It also tests
`cell-types.ts` directly, including links, civil dates and times, zones, aggregates and formulas.
Its Vitest configuration enforces 100 percent line, branch, function and statement coverage whenever coverage is measured.

To check how well the tests detect defects, use the mutation tests (`bin/mutation-test`) and
the property tests (`shared/*.property.test.ts`) in `shared/`.

---

Lily™ and Lily Design System™ are trademarks.
