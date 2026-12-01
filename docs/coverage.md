# Test coverage

<!-- Written by bin/coverage-report; run it again rather than editing. -->

Measured 2026-11-30 by `bin/coverage-report`, which runs each suite with coverage on: Vitest with
`@vitest/coverage-v8` for `shared/` and the Svelte headless catalog (its `components/`), and `dotnet test` with
coverlet for the Blazor catalog. The badge in `index.md` is the lines figure over all three. The Svelte figure
leaves out its byte-identical copies of `shared/` modules (15 files, such as `search-text.ts` and
`widget-keys.ts`): they are measured once, in `shared/`, where their tests are.

| Package                | Lines                         | Branches                | Functions               | Statements              |
| ---------------------- | ----------------------------- | ----------------------- | ----------------------- | ----------------------- |
| shared/ (pure modules) | 100.0% (4,333 of 4,333)       | 100.0% (4,648 of 4,648) | 100.0% (955 of 955)     | 100.0% (5,300 of 5,300) |
| Svelte headless        | 100.0% (4,683 of 4,683)       | 100.0% (1,586 of 1,586) | 100.0% (1,846 of 1,846) | 100.0% (6,591 of 6,591) |
| Blazor headless        | 100.0% (6,117 of 6,117)       | 100.0% (2,582 of 2,582) | —                       | —                       |
| **All three**          | **100.0%** (15,133 of 15,133) |                         |                         |                         |

Why these three: `shared/` holds the logic every package copies (search, filter, export, keyboard machines,
calendars), Svelte is the canonical catalog the others port, and Blazor is the one catalog in another language. The
other catalogs run the same tests in their own framework (each catalog's suite counts are in
[spec/testing](../spec/testing/index.md)); coverage for them is not measured yet.

The shared suite exercises `pattern-tester.ts` directly through the same framework-neutral handlers that catalogs
ship, and hands each of its runners broken and sabotaged widgets to check it rejects them. It also tests
`cell-types.ts` directly, including links, civil dates and times, zones, aggregates and formulas.
Its Vitest configuration enforces 100 percent line, branch, function and statement coverage whenever coverage is measured.

Coverage says which lines a test ran, not that the test checked them: the mutation tests (`bin/mutation-test`) and
the property tests (`shared/*.property.test.ts`) are the measure of how well `shared/` is checked.

---

Lily™ and Lily Design System™ are trademarks.
