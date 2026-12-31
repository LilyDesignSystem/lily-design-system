# Lessons from TanStack Table (planned work)

## Summary

A review on 2026-12-16 of [TanStack Table](https://github.com/TanStack/table) v9 (`@tanstack/table-core` 9.3.1,
`@tanstack/svelte-table` 9.3.2, MIT, about 28,700 stars, last pushed 2026-12-09): a headless table and data-grid state
engine with one framework-neutral core and adapters for React, Preact, Vue, Solid, Svelte, Angular, Lit, Alpine, Ember
and Octane. Read from the repository's `docs/` (the feature, row-model, state, composable-table, cell-selection,
cell-spanning, pinning, virtualization, worker and migration guides) and the Svelte examples.

It is the closest project to Lily's `data-grid` helper in shape: both keep the data rules (order, filter, sort, page) as
pure functions shared by every framework, and both leave the look to the consumer. They differ in what they hand over.
TanStack hands over **state and row models, and no markup**: the consumer writes every `<table>`, `<th>` and button,
and with them every ARIA attribute. Its basic Svelte sorting example renders a plain table with no `aria-sort`, no
sort button and no caption; `aria-sort` appears only in the larger examples (the realtime-trading demo and the
Material UI, Mantine, Chakra and React Aria wrappers). Lily hands over **markup, ARIA, keyboard and announcements**:
the grid pattern, a roving tab stop, `aria-sort`, `aria-rowcount`, announced sorts and searches, all words from
label packs. Neither replaces the other, so the lessons are about state, scope and packaging, not about the grid's
markup.

Nothing here is built yet. The tasks are in [tasks.md](../../../../tasks.md#phase-88--lessons-from-tanstack-table-2026-12-16).

## What TanStack Table does well

1. **Server-side processing is a flag, not a different component.** With the `manual*` options the table keeps the
   state of sorting, filters and pagination and emits each change, and the consumer's server returns the rows already
   processed, with a row count. The library stays headless: it never fetches. Its client-side vs server-side guide says
   when to choose which.
2. **Each slice of state is controllable on its own**: `state` plus `on[Slice]Change` for sorting, filters,
   pagination, visibility, order, pinning, sizing and selection, or left to the table.
3. **Features are opt-in, and their APIs exist only when registered** (`tableFeatures({ rowSortingFeature, … })`);
   the types fail when a row model lacks its feature. Total size rose from about 14 kB (v8) to 25 kB (v9), but a table
   ships only what it registers.
4. **Facets**: per column, the unique values with their counts and the minimum and maximum, for building filter menus.
5. **Grouping, aggregation and expanding** (sub-rows), **row pinning** across pages, **cell range selection** (rectangles,
   Shift and Ctrl), and **cell spanning** (stateless, recomputed from the rows drawn; blanks never merge).
6. **Logical pinning**: `start` and `end`, not left and right, so right-to-left needs nothing extra.
7. **Agent skills inside the npm packages** (TanStack Intent): each adapter package carries `SKILL.md` files that
   version with the library, so a coding agent's guidance matches the installed version, not its training data.
8. **A worker row model** (experimental) for 100,000 rows or more on the client, with a clear warning to try server
   processing, pagination and virtualization first.

## Where Lily already stands

| TanStack Table                          | Lily `data-grid`                                                                  |
| --------------------------------------- | --------------------------------------------------------------------------------- |
| `state` + `on[Slice]Change`             | `sort`, `thenBy`, `filter`, `columnOrder`, `page` bindable, each with `on…Change` |
| Sorting, multi-sort                     | Yes; Shift+click adds `thenBy` keys                                               |
| Column filters, global filter           | Search, `filterField`, `rowFilter`, and the `filter` helper                       |
| Pagination                              | Yes, with a pager landmark                                                        |
| Visibility, order, sizing, pinning      | Yes; pinning as `data-pinned="start" \| "end"`, logical like TanStack's           |
| Row selection                           | Single and multiple, Shift and Ctrl                                               |
| Virtualization (TanStack Virtual)       | Built in (`virtualize`), with exact `aria-rowcount` and `aria-rowindex`           |
| Markup, ARIA, keyboard, announcements   | **Lily only**                                                                     |
| Editing, undo, export (CSV, TSV, Excel) | **Lily only**                                                                     |
| Words in 64 languages                   | **Lily only** (label packs)                                                       |
| Server-side processing                  | **TanStack only**; a Lily non-goal                                                |
| Facets                                  | Yes, `columnFacets` in the typed grids (P88-T4, 2026-12-26)                       |
| Grouping, aggregation, expanding        | **TanStack only**; a Lily non-goal                                                |
| Cell range selection, cell spanning     | **TanStack only**                                                                 |
| Agent skills versioned in the package   | **TanStack only**; Lily's skills are separate packages                            |

## Advice

### Adopt

1. **A server-side mode for `data-grid` (P88-T1).** Lily already has every state slice bindable with a change callback,
   so server processing needs only a flag that stops the grid sorting, filtering and paging the rows itself, and a
   `totalRows` for `aria-rowcount` and the pager. The consumer fetches, as headless.md requires; the grid keeps the
   markup, focus and announcements. This takes "server-side sort, filter and pagination" off the non-goals list: the
   reason given there, layout and scroll ownership, does not apply to it. It matters for healthcare lists (results,
   worklists, audit logs) that are too big to send whole.
2. **Skills shipped inside each package (P88-T2).** This session found the Svelte skill packages stale (a wrong
   component count, old imports): guidance kept apart from the code drifts. Put each package's `SKILL.md` in its own
   npm `files`, versioned with it, and test it against the catalog.
3. **A recipe: TanStack Table state with Lily markup (P88-T3; [written](../../../../docs/patterns/tanstack-table/index.md)).** Teams already on TanStack Table can render its rows with
   Lily's `DataTable` parts and get `aria-sort`, the caption, the labelled region and the pager nav that TanStack
   leaves to them. It positions Lily as the accessible half rather than a rival.
4. **Facets in the shared pipeline (P88-T4)**: unique values with counts (sorted with `Intl.Collator` in the grid's
   locale) and the numeric or date range per column, as a pure function the `filter` helper can use.
5. **A client or server guide (P88-T5)** in the data-grid docs, with Lily's own measured render and scroll baselines
   instead of TanStack's.

### Measure first

6. **Column resizing cost (P88-T6).** TanStack's "performant" resizing example writes widths as CSS variables once on the
   table and resizes on release. Measure Lily's resize at 50 columns by 1,000 rows before changing anything.

### Keep as non-goals, with the reason recorded

7. **Grouping, aggregation and expanding (P88-T7)** stay out until an adopter asks: a grouped grid is the APG
   _treegrid_ pattern (`aria-level`, `aria-expanded`, `aria-setsize`, `aria-posinset` on rows), a different keyboard
   model, to be tested with screen readers before it ships. Record the requirements now.

### Decline

- **Cell spanning in `data-grid`.** Spanned cells in an interactive grid break row and column navigation and are read
  inconsistently by screen readers; a static `Table` can already use `rowspan` and `colspan`.
- **Cell range selection.** Spreadsheet scope, with a heavy ARIA cost (`aria-multiselectable`, a selected state per cell)
  and no adopter asking.
- **The worker row model.** Experimental upstream; server-side processing (P88-T1) is the answer for big data.
- **Fuzzy ranking (match-sorter).** Ranking rules are language-specific; the consumer's `rowFilter` can use any library.
- **A feature registry with gated types.** Lily's grid already turns each control on by the presence of its prop or
  label and keeps unused parts free; revisit only if `package-sizes` shows the grid is too big.
- **Devtools packages.** Out of scope for a headless library.

## Sources

- Repository: https://github.com/TanStack/table (read 2026-12-16 through the GitHub API; nothing installed or run)
- Guides read: `docs/guide/features.md`, `row-models.md`, `client-side-vs-server-side.md`, `worker-row-models.md`;
  `docs/framework/svelte/guide/table-state.md`, `composable-tables.md`, `custom-features.md`, `cell-selection.md`,
  `cell-spanning.md`, `column-pinning.md`, `virtualization.md`, `migrating.md`; `docs/agent-skills.md`
- Examples read: `examples/svelte/sorting`, `examples/svelte/spreadsheet`, and a code search for `aria-sort`

---

Lily™ and Lily Design System™ are trademarks.
