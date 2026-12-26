# Test coverage

<!-- Written by bin/coverage-report; run it again rather than editing. -->

Measured 2026-12-26 by `bin/coverage-report`. The badge in `index.md` shows the percentage of measured lines covered across these packages.

| Package                   | Lines                        | Branches                | Functions               | Statements                |
| ------------------------- | ---------------------------- | ----------------------- | ----------------------- | ------------------------- |
| shared/ (pure modules)    | 100.0% (8,523 of 8,523)      | 100.0% (8,370 of 8,370) | 100.0% (1,868 of 1,868) | 100.0% (10,238 of 10,238) |
| Svelte headless           | 100.0% (6,368 of 6,368)      | 100.0% (2,846 of 2,846) | 100.0% (2,684 of 2,684) | 100.0% (8,942 of 8,942)   |
| React headless            | 98.7% (2,716 of 2,751)       | 95.3% (3,830 of 4,017)  | 98.5% (980 of 995)      | 97.4% (3,012 of 3,091)    |
| Vue headless              | 96.8% (2,412 of 2,491)       | 92.1% (2,177 of 2,364)  | 94.2% (596 of 633)      | 95.2% (2,708 of 2,844)    |
| Solid headless            | 98.4% (7,720 of 7,849)       | 91.1% (2,770 of 3,041)  | 97.8% (4,155 of 4,247)  | 97.7% (9,972 of 10,211)   |
| Web Components headless   | 98.4% (11,473 of 11,657)     | 85.5% (5,517 of 6,450)  | 98.5% (2,035 of 2,067)  | 96.2% (12,943 of 13,448)  |
| Blazor headless           | 100.0% (7,272 of 7,272)      | 100.0% (3,688 of 3,688) | —                       | —                         |
| **All measured packages** | **99.1%** (46,484 of 46,911) |                         |                         |                           |

Vitest with `@vitest/coverage-v8` measures the shared modules and the source files under each web catalog's `components/`.
Each shared module is counted once. The runner includes modules even when no test imports them and checks each
source against the shared coverage summary. Catalog copies stay in the measurement if they differ from the original.
The Web Components suite also tests its built entry point. Blazor uses `dotnet test` with coverlet, which reports lines and branches.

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
