# GanttChart — Specification (Nunjucks helper)

Canonical contract for `@lilydesignsystem/nunjucks-gantt-chart`. Ports
[the Svelte canonical's spec](../../lily-design-system-svelte-gantt-chart/spec/index.md)
(proposed 2026-09-21 in
[spec/helpers/index.md § gantt-chart contract](../../spec/helpers/index.md))
to this catalog's macro + client.js architecture, alongside
[kanban-board](../../lily-design-system-nunjucks-kanban-board/spec/index.md),
which this package also uses as a second local reference for the
established macro + client.js shape. The DOM contract and behaviour
match clause-for-clause where a Nunjucks macro CAN render the same
thing the Svelte canonical does; §3 explains the one place they
structurally cannot, and why.

## 1. Purpose

A headless control that renders a set of tasks against a time axis as
an interactive Gantt chart: task bars as column-spanning grid cells
(never pixel-positioned floating divs), keyboard-accessible date/
duration editing composed from `@lilydesignsystem/nunjucks-date-time-
picker` (never arrow-key drag as the only path), row hierarchy,
milestones, percent-complete, a today marker, and dependency data
exposed as text.

## 2. Scope

In scope: rendering `tasks` against a `range`/`timeUnit` time axis as
a rectangular grid, pointer drag-to-reschedule, a keyboard-accessible
edit surface built from two composed `date-time-picker` instances
(start, end), row hierarchy with collapse/expand and derived parent
date ranges, milestones (zero-duration tasks), percent-complete as a
data value, a today-column data flag, finish-to-start dependency data
exposed via `aria-describedby`, APG grid roving-tabindex keyboard
navigation, and `aria-live` change announcements.

Out of scope (v1 non-goals, not silent gaps — see §9): dependency-arrow
rendering, virtualization, critical-path calculation, dependency types
beyond finish-to-start, interactive zoom-level switching, weekend/
holiday shading, resource/assignee columns. Matches the Svelte
canonical's own non-goal list exactly — see that spec §9 for the
accessibility research behind the dependency-arrow non-goal in
particular.

## 3. Composition, and why the grid body is entirely client-built

`gantt-chart.njk` imports, unmodified, `@lilydesignsystem/nunjucks-
headless`'s gantt-table macro family (`ganttTable`, `ganttTableThead`,
`ganttTableTbody`, `ganttTableTr`, `ganttTableTh`, `ganttTableTd`) —
the same "depend on, don't vendor" rule kanban-board follows for its
own headless dependency. It ALSO imports `@lilydesignsystem/nunjucks-
date-time-picker`'s `dateTimePicker` macro, called TWICE per editable
row (start date, end date) — the first helper-to-helper macro
composition in this catalog, mirroring `picker-bar.njk`'s "import a
sibling PACKAGE's macro, don't vendor it" pattern.

**Generating the `range`/`timeUnit` column list needs real civil-date
arithmetic** — days in a month, leap years, month-end clamping — the
same class of computation `date-time-picker.njk`'s own header comment
explains Nunjucks cannot do at all (no custom filters are registered
in this catalog). Every per-cell flag that depends on those columns
(`data-in-range`, `data-milestone`, `data-today`, which cell is a
bar's "leading" cell) inherits the same limitation transitively.

So, exactly like `date-time-picker.njk` splits "the calendar's FIXED
markup" from "the Intl-dependent interior" (built by its own client.js
on first run), `gantt-chart.njk` renders every piece of markup whose
content is fixed at render time:

- the root wrapper and status region,
- the table's leading (blank) header cell,
- one `<tr>` per task in hierarchy order (row header: label, collapse
  button, dependency summary — a `parentId` tree walk needs no date
  math),
- each editable leaf task's own inline edit region, calling
  `dateTimePicker` TWICE — plain macro composition; no date math is
  needed to RENDER two date pickers, only to compute what goes IN a
  Gantt cell,

and leaves entirely to `gantt-chart.client.js`:

- the date-column `<th>` cells (one per generated column),
- every body `<td>` cell in every row (`data-in-range`/`-milestone`/
  `-today`, the task bar, its `data-percent-complete`).

**A parent task's own derived range (min start / max end across its
descendants) is the one exception that CAN, and does, run in
Nunjucks** — it is pure string min/max comparison over already-known
`start`/`end` fields (ISO date strings compare correctly
lexicographically; no day-count or month-length knowledge is needed),
computed by a small recursive macro (`_ganttChartEffectiveRange`) and
baked onto each row as `data-lily-gantt-chart-start`/`-end` at render
time. `gantt-chart.client.js` never recomputes it — see §6.

A grid with rows but no date columns or cells is what a no-JS user
sees — the same real, documented no-JS regression `date-time-
picker.njk` already accepts for its own calendar grid.

## 4. Macro parameters and Nunjucks deviations

| Svelte prop                                      | Nunjucks shape                                                                            | Rule                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `taskLabel: (task) => string`                    | not a macro param                                                                         | Always renders `task.label` — same rule as kanban-board's `cardLabel`.                                                                                                                                                                                                                                                                                                                                                                   |
| `labels.columnLabel(start, end, timeUnit)`       | `initGanttChart(root, {labels: {columnLabel}})` — stays a real function                   | Columns are entirely client-built (§3), so there is no render-time value to substitute a template string into. The Svelte fallback (`?? column.start`) is preserved client-side.                                                                                                                                                                                                                                                         |
| `labels.dateAnnouncement(taskLabel, start, end)` | `initGanttChart(root, {labels: {dateAnnouncement}})` — stays a real function              | An edit only ever completes after hydration — same reasoning as kanban-board's `moveAnnouncement`.                                                                                                                                                                                                                                                                                                                                       |
| `labels.dependencySummary(predecessorLabels)`    | `labels.dependencySummary` — template string, `{predecessors}` token                      | Unlike `columnLabel`, everything it needs (other tasks' own labels, resolved by id) is known at render time — no date math. The macro joins the resolved labels with `", "` itself before substituting.                                                                                                                                                                                                                                  |
| `labels.collapseButton(task, collapsed)`         | `labels.collapseLabel` / `labels.expandLabel` — two template strings, `{task}` token each | One callback covering two states in Svelte; a single Nunjucks template string cannot branch on `collapsed`. The macro renders the INITIAL button (every row starts expanded) using `collapseLabel`; both raw templates also ride on the button as `data-lily-gantt-chart-collapse-label`/`-expand-label` so `gantt-chart.client.js` can recompute the OTHER state's label on toggle without the consumer passing the same strings twice. |
| `labels.startLabel` / `labels.endLabel`          | plain strings, macro params                                                               | Forwarded as each composed `dateTimePicker`'s own `label`.                                                                                                                                                                                                                                                                                                                                                                               |
| `labels.dateTimePickerLabels`                    | object, macro param                                                                       | Forwarded as-is to both composed date pickers' own `labels`. Editing is gated on this being present — matches `date-time-picker`'s own "labels are required" contract.                                                                                                                                                                                                                                                                   |
| `labels.saveLabel` / `labels.cancelLabel`        | plain strings, macro params                                                               | Button text.                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `onTaskChange: (taskId, start, end) => void`     | `initGanttChart(root, {onTaskChange})` — client.js init option                            | Same reasoning as `dateAnnouncement`.                                                                                                                                                                                                                                                                                                                                                                                                    |

Params (single `opts` object):

| Param        | Type                                                                      | Required | Default                       |
| ------------ | ------------------------------------------------------------------------- | -------- | ----------------------------- |
| `label`      | `string`                                                                  | yes      | —                             |
| `range`      | `{start, end}` (ISO dates)                                                | yes      | —                             |
| `tasks`      | `array<{id, label, start, end, percentComplete?, parentId?, dependsOn?}>` | yes      | —                             |
| `caption`    | `string`                                                                  | no       | —                             |
| `timeUnit`   | `"day" \| "week" \| "month"`                                              | no       | `"day"`                       |
| `today`      | `string` (ISO date)                                                       | no       | — (no marker unless supplied) |
| `labels`     | `object` (see table above)                                                | no       | `{}`                          |
| `name`       | `string`                                                                  | no       | `"chart"`                     |
| `id`         | `string`                                                                  | no       | `"gantt-chart-{name}"`        |
| `classes`    | `string`                                                                  | no       | —                             |
| `attributes` | `object`                                                                  | no       | —                             |

`GanttTask`: `id`, `label`, `start`/`end` (ISO dates, inclusive; equal
values mean a milestone) required; `percentComplete?: number`,
`parentId?: string`, `dependsOn?: string[]` optional.

## 5. Implementation notes — Nunjucks scoping and recursion

Every nested composition is built with plain macro-call expressions
(`{{ someMacro(args) }}`), bottom-up, as `| safe`-marked HTML strings —
never nested `{% call %}` blocks — the same Nunjucks scoping trap
kanban-board's own header comment documents. Row hierarchy is walked
with a RECURSIVE macro (`_ganttChartRowsHtml`), confirmed to work in
this Nunjucks version: a macro calling itself, returning its own
output bottom-up, is how a `parentId` tree of unknown depth is
rendered in depth-first order without a `while` loop (which Nunjucks
does not have) or a mutable stack (Nunjucks arrays are immutable;
`.concat()` returns a new array, matching kanban-board's own
accumulation style).

## 6. HTML

```
<div class="gantt-chart {classes}" data-lily-gantt-chart-root
     data-lily-gantt-chart-range-start="{range.start}"
     data-lily-gantt-chart-range-end="{range.end}"
     data-lily-gantt-chart-time-unit="{timeUnit}"
     data-lily-gantt-chart-today="{today}">        <!-- only when today is supplied -->
  <table class="gantt-table" role="grid" aria-label="{label}">
    <thead class="gantt-table-thead">
      <tr class="gantt-table-tr" data-lily-gantt-chart-header-row>
        <th class="gantt-table-th" scope="col"></th>   <!-- leading blank column, SSR'd -->
        <!-- one <th scope="col"> per generated column, appended by client.js -->
      </tr>
    </thead>
    <tbody class="gantt-table-tbody">
      <tr class="gantt-table-tr" data-lily-gantt-chart-task-id data-lily-gantt-chart-depth
          data-lily-gantt-chart-start data-lily-gantt-chart-end>
        <th class="gantt-table-th" scope="row" data-depth="{depth}">
          <button class="gantt-chart-collapse-button" aria-expanded="true">…</button>  <!-- only on parent rows -->
          {task.label}
          <span class="gantt-chart-dependency-summary" hidden>{dependencySummary substituted}</span>  <!-- only when deps exist and the label is set -->
        </th>
        <!-- one <td class="gantt-table-td"> per generated column, appended by client.js -->
      </tr>
      <tr class="gantt-chart-edit-row" hidden>          <!-- only for non-parent tasks, only when dateTimePickerLabels is set -->
        <td>
          <!-- two composed dateTimePicker macro calls, seeded with the task's own start/end -->
          <button class="gantt-chart-save-button">{saveLabel}</button>
          <button class="gantt-chart-cancel-button">{cancelLabel}</button>
        </td>
      </tr>
    </tbody>
  </table>
  <p class="gantt-chart-status" aria-live="polite"></p>
</div>
```

## 7. Behaviour

**Time axis.** `gantt-chart.client.js` generates one column per day,
7-day week, or calendar month across `range`, using UTC/epoch-day
arithmetic — reusing `@lilydesignsystem/nunjucks-date-time-picker`'s
exported `addDays`/`parseIsoDate`/`formatIsoDate`/`daysInMonth`/
`toEpochDay` rather than re-deriving them, and porting only what that
package does not itself need (`compareISO`, `endOfMonth`,
`generateColumns`, `rangesOverlap`) from the Svelte canonical's
`<script module>` block.

**Task bars.** A task's `[start, end]` (or, for a parent, its DERIVED
range — see §3) is tested for overlap against every column;
overlapping cells carry `data-in-range`. A milestone (`start === end`)
marks its one cell `data-milestone`. `percentComplete` rides as
`data-percent-complete` on the task's own leading in-range cell.

**Row hierarchy.** `task.parentId` builds a tree at RENDER TIME (§3);
`gantt-chart.client.js` never re-walks it. A parent row's collapse
button toggles a contiguous run of next-sibling `<tr>` elements
(itself, and each descendant's own edit-row, if any) whose own
`data-lily-gantt-chart-depth` is greater than the parent's — REMOVED
from the DOM outright on collapse (never just hidden — the same
"remove, don't just hide" rule `data-grid` applies to hidden columns),
and re-inserted, in original order, on expand. See
[spec/helpers/index.md](../../spec/helpers/index.md) for why depth
alone is sufficient: `flattenTasks`'s depth-first order means a row's
descendants are always contiguous.

**Dependencies.** `task.dependsOn` is resolved to other tasks' own
labels AT RENDER TIME (a lookup by id, not a date computation) and
rendered as a visually-hidden summary in the row's own header cell;
every body `<td>` in that row carries `aria-describedby` pointing at
it. No dependency line is drawn — see §9.

**Date/duration edit — keyboard.** Enter/Space on a focused non-parent
row opens that row's own (always-rendered, hidden) edit region: two
composed `DateTimePicker` instances, `mode="date"`. Gated on
`labels.dateTimePickerLabels` — when absent, no edit row is rendered
at all, anywhere.

`gantt-chart.client.js` calls `initDateTimePicker` FRESH every time an
edit region opens, and `destroy()`s both controllers on close (Save or
Cancel) — `date-time-picker.client.js` exposes no imperative
"reset to this value" call, so re-seeding the underlying hidden input
and text field to the task's current `start`/`end` (read from the
task's row, so a saved edit, drag or key shows) before each fresh
`initDateTimePicker` call is how this module guarantees Cancel, or
simply re-opening, never shows a stale half-typed edit from a previous
session. Save reads both controllers' `getValue()`.

**Date/duration edit — pointer.** Native HTML5 drag-and-drop from a
task's bar reschedules it, preserving its own duration (computed via
`toEpochDay`/`parseIsoDate`, both reused from `date-time-picker`).
Supplementary, never the only path.

**Announcements.** A single `.gantt-chart-status[aria-live="polite"]`
region announces successful edits via `labels.dateAnnouncement`.

**SSR.** The macro is pure; `today` is never computed internally — no
marker renders unless the consumer supplies it. The macro-rendered
grid has rows but no date columns or cells (§3) until
`gantt-chart.client.js` runs.

## 8. Accessibility

WAI-ARIA APG Grid pattern (`role="grid"`, set explicitly). Roving-
tabindex focus management for body cells, scoped to the CURRENTLY
VISIBLE row list (collapse/expand changes it) rather than a count
baked in at render time. Row-header cells (`scope="row"`) hold each
task's label and, for parents, the collapse button; they sit outside
the roving-tabindex column index.

## 9. Acceptance criteria

- §9.1 Renders `<div class="gantt-chart">` wrapping a `<table
role="grid">` whose `aria-label` comes from `label`.
- §9.2 Generates one column per day/week/month across `range`
  according to `timeUnit`, using UTC/epoch-day arithmetic.
- §9.3 A task's `[start, end]` marks every overlapping column's cell
  `data-in-range`; a milestone (`start === end`) marks exactly one
  cell `data-milestone` instead.
- §9.4 `percentComplete` renders as `data-percent-complete` on the
  task's leading in-range cell only when set.
- §9.5 A task with `parentId` renders nested under its parent with a
  `depth`-based indentation; the parent's own `start`/`end` (rendered
  server-side, per §3) are derived (min/max of its descendants), not
  its own data.
- §9.6 A parent row's collapse button toggles `aria-expanded` and
  removes/restores descendant rows — AND their own edit rows, if any —
  from the DOM outright.
- §9.7 A task's `dependsOn` produces `aria-describedby` references (on
  every cell of that row) to a generated summary built from
  `labels.dependencySummary`; a task with no dependencies carries
  neither.
- §9.8 Exactly one body cell carries `tabindex="0"` at any time; arrow
  keys move it and clamp at the CURRENT grid's edges (accounting for
  collapse/expand) rather than wrapping.
- §9.9 Enter/Space on a focused non-parent row opens an inline edit
  region with two composed `DateTimePicker` instances, only when
  `labels.dateTimePickerLabels` is supplied (no edit row exists at all
  otherwise); a parent row's edit row never exists.
- §9.10 Saving the edit region calls `onTaskChange` with the task's id
  and the edited `start`/`end`, then closes the region. When `onTaskChange`
  returns a promise, the region closes only once that resolves (P89-T1j,
  `slow-save.test.ts`).
- §9.11 Cancelling the edit region discards changes without calling
  `onTaskChange`; re-opening (after Cancel, or fresh) always shows the
  task's current dates, as last saved, never a stale typed value from a
  previous session (§7).
- §9.12 A pointer drag-reschedule of a task's bar calls `onTaskChange`
  the same way the keyboard path does, preserving the task's own
  duration.
- §9.13 A successful edit (by either path) writes an announcement to
  `gantt-chart-status` (`aria-live="polite"`) built from
  `labels.dateAnnouncement`; no announcement fires when that label is
  absent.
- §9.14 `today`, when supplied, marks its column header AND every
  matching body cell `data-today`; when omitted, no column or cell
  carries it.
- §9.15 Extra attributes spread onto the root `<div>`.
- §9.16 No hardcoded user-facing strings: every label comes from a
  macro param, a `labels.*` template string, or a `labels.*` client.js
  init option.

**Added 2026-10-11** (canonical §8.6–§8.11, §8.16, §8.17; see the Svelte package's spec):

- Row depth is `data-depth` on the row header, never an inline style.
- A task whose `parentId` names no task renders as a top-level row; a
  `parentId` cycle does not hang; parent ranges are derived in one pass.
- Focusing a cell by pointer moves the roving cursor there; when collapsing
  removes the row under the cursor, exactly one cell stays tabbable.
- Opening the edit region moves focus to the start date's field; Save
  (disabled while a date is empty) saves a range entered end-first
  start-first; Save, Cancel and Escape return focus to the grid.
- Without their labels, the collapse button and the edit region do not
  render unnamed; `labels.taskColumnHeader` names the leading header cell.

Nunjucks note: parent ranges are derived on the server, and re-derived by the client whenever it applies a change (rows carry `data-lily-gantt-chart-parent-id` for this). The collapse button needs both `labels.collapseLabel` and `labels.expandLabel`.

## 10. Relationship to the headless layer and other helpers

`gantt-chart.njk` composes three different dependencies: the
structural gantt-table macro family (matching kanban-board's
relationship to kanban-table), `@lilydesignsystem/nunjucks-date-time-
picker`'s `dateTimePicker` macro used TWICE per edit session (the
first helper-to-helper macro composition in this catalog, mirroring
`picker-bar`'s sibling-package-import pattern), and, transitively via
`gantt-chart.client.js`, `date-time-picker`'s exported civil-date
arithmetic functions (reused, not re-derived — see §7). Follows every
other helper's established rules: headless (no bundled CSS), SSR-safe
where the underlying computation allows it (§3), i18n-clean
(label-presence gates each control), macro + client.js architecture
throughout.

## Svelte 0.2.0 parity (2026-10-14)

Ported from the Svelte canonical spec (§12 there): `readonly`, `markers` (`data-marker` plus a text label), `isNonWorking` (`data-non-working` when every day in a column is non-working), and task `type`/`critical`/`slack` as `data-*` hooks on the row.

## Svelte 0.3.0 parity (2026-10-14)

Ported from the Svelte canonical spec (§13 there): the progress field (`labels.percentLabel`, a 4th `onTaskChange` argument), baselines (`task.baseline`, `data-baseline`, `labels.baselineSummary`) and typed dependencies (`dependsOn` objects, `labels.dependencyDetail`).

## Svelte 0.3.0 parity, round 3 (2026-10-14)

Ported from the Svelte canonical spec (§14 there; clauses §14.1–§14.17): zoom (`timeUnit`, `labels.zoomIn` / `zoomOut`), drag-resize handles, task selection (`selectedTaskId`, `onTaskSelect`, the `s` key), Alt+ArrowLeft/Right shift and Alt+Shift+Arrow end move, and `taskAttrs`.

## Unscheduled tasks and collapse-all (2026-10-16)

Ported from the Svelte canonical (its spec "Unscheduled tasks and collapse-all", tests §14.18–§14.24). `start` / `end` are optional on a task: with neither, the row renders no bar and no `data-in-range` cells and carries `data-unscheduled`; the edit region opens with empty dates and Save is disabled until both are set. `effectiveRanges` skips an unscheduled child when deriving a parent's span (a parent whose children are all unscheduled has an empty range and is unscheduled itself). Drag, resize and Alt+Arrow ignore an unscheduled task, and a baseline variance with no current end is 0. `collapsedTaskIds` holds the collapsed parent ids; `labels.expandAll` / `labels.collapseAll` gate two buttons in `.gantt-chart-collapse-all` (shown only when the chart has parents), each disabled when it would change nothing. Nunjucks: collapsing removes descendant rows from the DOM, so collapse-all runs deepest-first and expand-all parents-first (each parent must be attached when it is handled); the SSR markup is always fully expanded, and `collapsedTaskIds` takes effect when the client initialises.

## 11. Typed fields, inline editing, export, virtualization (0.5.0, 2026-10-16)

Tests §14.25–§14.40. The data grid's cell types, export and windowing, applied to tasks.

- **Typed fields**: `fields` is a list of `{ id, header, type?, options?, numberFormat?, dateFormat?, parse?, exportValue?, exportable?, editable?, editLabel? }`, read from `task.values[id]`.
  Each is a column (`th scope="col"` plus a `GanttTableTD` per row, `data-field`, `data-type`) between the task name and the timeline. `type` is a data-grid cell type; `resolveColumn` fills in the
  type's `format`, `compare` and `exportValue`, once per `fields` / `locale` change. With no `locale` a value shows as stored. The field cells carry no `data-row` / `data-col`, so the roving timeline grid is unchanged.
- **Inline editing**: The macro's `editableFields` turns it on; the client option `onFieldEdit({ taskId, fieldId, value, previous })` reports each accepted edit; it applies (and not `readonly`, not `editable: false`). `text`, `number`, `link`, `date`, `time`, `select` and `radio` fields edit; the others
  display and export only. The value becomes a `.gantt-chart-field-button` (`tabindex="-1"`, named by the header plus the value); clicking it, or **F2** on a timeline cell (first editable field of the row), opens
  `.gantt-chart-field-editor` (an `<input>` of the type, or a `<select>` of `options`). **Enter** commits, **Escape** cancels, blur commits, **Tab** / **Shift+Tab** commit and move to the row's next / previous editable field.
  The editor owns its keys, and while an IME is composing (`isComposing`, or `keyCode` 229) Enter, Escape and Tab belong to the IME. A value that does not fit the type is refused (the editor stays open,
  `labels.editInvalid`); an unchanged value reports nothing; `labels.editAnnouncement(task, header, text)`. Parent tasks' fields are their own data and edit like any other.
- **Export**: `labels.exportCsv` / `exportTsv` / `exportExcel` each gate a `.gantt-chart-export-button` (`data-gantt-export-format`) in a `.gantt-chart-export` group named by `labels.export`; none renders without
  `labels.exportHeaders`. One row per task in tree order: task label, start, end (a parent's derived span; real dates in Excel, empty for an unscheduled task), then — each only when its header is named — percent
  complete, parent label, predecessors (`; ` joined), baseline start and end; then every `exportable` field. `exportScope` `"all"` (default) or `"visible"` (leaves out tasks under a collapsed parent).
  Formula-looking text is defused. the client option `onExport({ format, filename, taskCount, blob })` may return `false` to take over; otherwise the file is saved and `labels.exportAnnouncement` is announced.
- **Virtualization**: `virtualize: { rowHeight, height, overscan = 3 }` puts the table in a `.gantt-chart-scroll` area (`height` px, `overflow: auto`, the structural inline style) and renders only the rows in view plus the
  roving tab stop's row, between `.gantt-chart-spacer` rows. Rows carry `aria-rowindex`, the table `aria-rowcount`; keyboard focus scrolls the target row in. Rows are assumed `rowHeight` px tall.

  **Nunjucks idioms.** `fields`, `locale`, `editableFields`, `exportFilename`, `exportScope`, `virtualize` and the labels are macro params; the chart's data (tasks with their `values`, fields, the label templates) is written into the root's `data-lily-gantt-chart-config` attribute, which the client reads. Nothing crosses the macro boundary as a function: label functions are template strings (`labels.exportAnnouncement` with `{count}`, `{format}`, `{filename}`; `labels.editAnnouncement` with `{task}`, `{field}`, `{value}`; `labels.editInvalid` with `{task}`, `{field}`), `labels.exportHeaders` is an object of plain strings, and a field's `parse` / `exportValue` functions go through the client option `fieldHooks` (`{ [fieldId]: { parse, exportValue } }`). The server renders each value raw (a select's option label) and every row; the client formats the values by type, builds the timeline cells, and with `virtualize` keeps only the rows in view (and the roving tab stop's row) in the DOM, between `.gantt-chart-spacer` rows, building cells only for those. Collapsing a parent now works on the client's own row list rather than on DOM siblings, so it composes with the window. A macro cannot see a client listener, so `editableFields` stands in for the other catalogs' `onFieldEdit` / `field-edit` listener; the client option `onFieldEdit` and the `fieldedit` event report each accepted edit, and `onExport` / the `exportfile` event report the file (`onExport` returning `false` takes over the download). The client keeps its own copy of the data, so an accepted edit shows at once.

## 17. Weekend shading and dependency arrows (0.6.0, 2026-10-17)

Tests §17.1–§17.9. In Nunjucks both are **client options** of `initGanttChart` — `weekends` and `dependencyArrows`, like `markers` and `isNonWorking` — because the macro draws no dates; the macro itself is unchanged. Rows are found by `data-lily-gantt-chart-task-id` and the arrows read each task's `dependsOn` from the root's config data.

- **Weekend shading**: `weekends` is a list of weekdays (0 = Sunday … 6 = Saturday), for example `[0, 6]` or `[5, 6]`. A **day** column whose date falls on one gets `data-weekend` on its header and on every body cell
  (week and month columns are never marked: a column is not a day). It is never defaulted — the weekend is the consumer's locale — and it combines with `isNonWorking` (a holiday on a weekday is `data-non-working`;
  both attributes can sit on one cell). The weekday is computed from the epoch day (`weekdayOfEpochDay`), never from the browser's time zone. Shading is CSS: the 63 `themes/` tint `[data-weekend]` cells.
- **Dependency arrows**: `dependencyArrows` draws one `<path class="gantt-chart-dependency-arrow" data-from data-to data-dependency-type>` per dependency in an `<svg class="gantt-chart-dependency-arrows" aria-hidden="true">`
  laid over the scroll area (`position:absolute; pointer-events:none` — the structural inline style; the scroll area becomes `position:relative`). Edges follow the type: `e2s` predecessor end → dependent start, `s2s`,
  `s2e`, `e2e` likewise. The path is orthogonal and always arrives horizontally, with an arrowhead marker; when the dependent starts too close to the predecessor's end it goes round through the row gap
  (`dependencyPath`, a pure, unit-tested function in `dependency-arrows.ts`). Positions are **measured** from the rendered cells (first and last `td[data-in-range]` of each row), after render and whenever the
  table's size changes, so it is client-only and SSR-safe (no overlay until measured). Arrows are drawn only between rows that exist in the DOM: a collapsed parent's children and a virtualized chart's off-screen
  rows have none. The overlay is decoration: dependencies remain available as text through `labels.dependencySummary` / `dependencyDetail`, and arrows take no focus. Stroke and colour are CSS (`currentColor`).
  Lag is not drawn (no pixel-positioned bars); critical-path highlighting is still `task.critical`.

## Search, copy, keyboard, validation and undo (0.7.0)

- Added search: `labels.search` renders a field that keeps the tasks by label and field text; every typed word must appear (any order), ignoring case and diacritics; matches are marked with `<mark class="mark gantt-chart-match">`; `labels.searchAnnouncement` announces the count; Escape clears.
- Added PageUp / PageDown, type-ahead on task labels, and right-to-left arrow keys (`isRtl`, `logicalKey`; `gridMove` from `shared/`).
- Added copy to the clipboard: `labels.copy` renders a button that puts the export (header row first, tab-separated) on the clipboard; `labels.copyAnnouncement`, `labels.copyFailed`, the client option `onCopy({ text, rowCount })` (return `false` to take over) and the `copy` event.
- Added field `validate` (the editor stays open with `aria-invalid`; `labels.editRefused` announces the reason) and undo / redo of field edits (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y) reported through `onFieldEdit` and the `fieldedit` event; `labels.fieldUndoAnnouncement` / `fieldRedoAnnouncement`.
- **A save that can fail** (P89-T1b): the client option `onFieldEdit` may return a promise. Until it settles the field is `aria-busy`, its editor stays open and read-only, and `labels.savingEdit` (tokens `{task}`, `{field}`) is announced; one save runs at a time. If it rejects, the draft stays with `labels.saveFailed` (tokens `{task}`, `{field}`) beside it, or your own text if you reject with a string, and Enter tries again. An `Error`'s message is never shown. An undo or redo waits and can fail too, and stays on its stack until it has succeeded. **Dates and progress** (P89-T1j): `onTaskChange` may return a promise too, whether the change came from the edit region, a drag or a key. The row goes back to its old dates until it settles, the row is `aria-busy`, and no other change is saved; the edit region stays open with Save `aria-disabled`, and Cancel and Escape wait. The messages name the change by your own `startLabel` and `endLabel` (or your `percentLabel` when only the progress changed). If it rejects, the region stays with your drafts and the failure beside Save, or, for a drag or a key, the task's name cell says it. Focus that has moved on stays where it is. A listener for the `fieldedit` event cannot return anything, so an app that saves slowly sets the option. Tests: `slow-save.test.ts`.
- **A click while editing** (P89-T1c): pressing another control of the component with a mouse or a finger leaves the editor, but the edit is saved, and the editor closed, only when that click arrives, just before the control acts on it. So nothing moves under the pointer and the click is not lost. A press that ends without a click (a drag, a context menu, a release elsewhere) saves straight after; Tab, or a press elsewhere on the page, saves at once.
- The task label is now wrapped in `<span class="gantt-chart-task-label" data-lily-gantt-chart-task-label-text>` (search marks inside it).
- Not yet ported from the Svelte package: the headless `SearchInput` / `Mark` composition (the client builds the same markup by hand), filter, sort, unavailable days.
