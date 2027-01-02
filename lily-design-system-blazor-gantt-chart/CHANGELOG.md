# Changelog — GanttChart (Blazor)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** a number, date or time box is no longer written over while you type in it. Removing one part of a date wiped all three, and a half-typed number such as "-5" could leave "5".

## 0.12.0 — 2026-12-31

- **Fixed:** the chart works under a Content Security Policy without `'unsafe-eval'`. Moving focus, virtual scrolling, the dependency arrows and saving a file run from script files, not `eval`: it needs `LilyDesignSystem.Blazor.DataGrid` 0.13.0, which has `grid-dom.js` (tasks.md P108-T1).

## 0.11.0 — 2026-12-29

- Added `Filter`, `Compare` and `SearchText`. Search shows matching tasks with their ancestors, including tasks under collapsed parents. Clearing the search restores collapse. Copy and export include all tasks by default and follow the chart order.
- Fixed keyboard moves from outside the chart, final-day overflow, weekend shading for short weeks and months, and stale virtual rows after filtering. Day columns accept Sunday as 0 or 7. The working calendar is evaluated once per column across all rows.

- Native date fields open on the stored day for `DateOnly` and `DateTime`. Leaving that day unchanged preserves the original value without reporting an edit.

## 0.10.0 — 2026-12-28

- **Added:** a date or progress change that can fail. With a `TaskChangeHandler`, the task is `aria-busy` and the edit region stays open until its task settles; `OnTaskPercentChange` and `OnTaskChange` are raised once it succeeds, and a failure keeps the drafts and says so (`Labels.SavingEdit`, `Labels.SaveFailed`; tasks.md P89-T1j). No new label is needed.

## 0.9.0 — 2026-12-27

- **Added:** a save that can fail. `FieldEditHandler` saves an edit; the field is `aria-busy` and its editor stays open until its task ends, and a task that faults or is cancelled keeps the draft and shows `Labels.SaveFailed`, or your own reason from a `DataGridSaveException`. `OnFieldEdit` is raised once the save has succeeded, and `Labels.SavingEdit` is announced meanwhile. All 64 label packs have the words (unreviewed drafts except English) (tasks.md P89-T1b).
- **Fixed:** new tasks arriving above the one being edited took the focus from its editor, and in Chromium saved the half-typed value. The editor keeps its draft and its focus (P89-T1b).
- **Fixed:** an accepted field edit is announced as it is shown, not as it is stored: `Labels.EditAnnouncement` gets the option's label ("Bo", not its id "b") and a value with its own format, and so do the undo and redo announcements (tasks.md P89-T1d).
- **Fixed:** a mouse click on another field or button while a field is being edited was lost: saving on the press moved the control before the button was released. The edit is saved on the release, just before the control acts. The component listens for this on its root element only while an editor is open, and not where you set your own `@onmousedown`, `@onmouseup`, `@onmouseleave`, `@oncontextmenu` or `@ondragstart` on it (tasks.md P89-T1e).

## 0.8.3 — 2026-12-24

- **Fixed:** undo and redo overwrote a field someone else had changed since the edit, wrote to one that could no longer be edited, and reported an edit for a task that was gone. Such a step is now dropped, and `Labels.FieldUndoSkipped` announced when given (tasks.md P98-T5).

## 0.8.2 — 2026-12-10

- Fixed: `criticalPath()` dropped a task's dependency on itself, so it was scheduled as critical; it is now reported in `cycle`, with whatever follows it (tasks.md P65-T8).
- Fixed: `CriticalPath` with `LagUnit` `WorkingDays` and all seven days in `Weekends` never returned; it now throws `ArgumentException`.

## 0.8.1 — 2026-11-24

- Targets .NET 11 (`net11.0`); the previous release targeted .NET 10.

## 0.8.0 — 2026-10-18

- Added `CriticalPath.Compute()` and `CriticalPath.Apply()` (all four dependency kinds, lags and leads in calendar or working days), a line-for-line port of the Svelte `critical-path.ts` with the same test cases. Ported from the Svelte package.
- `ToGanttLabels()` builds `GanttLabels` from a label pack.
- New `GanttLabels.CriticalLabel`: visible text (`.gantt-chart-critical-label`) beside the label of a `Critical` task.

## 0.7.0 — 2026-10-17

- Added search: `Labels.Search` renders a field and `SearchValue` (bindable) keeps the tasks whose label and field text contain every typed word, in any order, ignoring case and diacritics; Escape clears it; `Labels.SearchAnnouncement`. The field carries the headless `search-input` class (written by hand, not composed).
- Added copy to the clipboard: `Labels.Copy` (needs `ExportHeaders`), `Labels.CopyAnnouncement`, `Labels.CopyFailed`, `OnCopy`, `CopyHandler` (return `false` to take over).
- Added PageUp / PageDown, type-ahead on task labels, and right-to-left arrow keys through the `Direction` parameter (Blazor cannot read the DOM's `dir` without JS interop, so the consumer says). Movement uses the new public `GridMotion` from the data-grid package.
- Added field `Validate` messages (`Labels.EditRefused`, `aria-invalid` on the open editor, cleared when the person types) and undo / redo of field edits (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y) through `OnFieldEdit`, with `Labels.FieldUndoAnnouncement` / `FieldRedoAnnouncement`.
- Not yet ported from the Svelte package: filter, sort, unavailable days, composition from the headless layer.

## 0.6.0 — 2026-10-17

- Added weekend shading: `weekends` (weekdays, 0 = Sunday … 6 = Saturday; never defaulted) marks day columns `data-weekend` on the header and every cell. The 57 reference themes tint them.
- Added dependency arrows: `dependencyArrows` draws an `aria-hidden` SVG arrow per dependency by its type (`e2s`, `s2s`, `s2e`, `e2e`), measured from the rendered cells; the text description remains.
- Exports `dependencyPath` and `weekdayOfEpochDay` (pure, tested).

## 0.5.0 — 2026-10-16

- Added typed task fields (`Fields` as `DataGridColumn`s, `task.Values`, `Locale`), using the data grid's cell types, shown as a column between the task name and the timeline.
- Added inline field editing (`OnFieldEdit`, each field's `Editable`): click a value or press F2; typed editors, Enter / Escape / blur, IME-safe, refused when invalid for the type, announced.
- Added export to CSV, TSV and Excel (`Labels.ExportCsv` etc., `Labels.ExportHeaders`, `ExportScope`, `ExportFilename`, `OnExport` / `ExportHandler`); dates are real dates in Excel.
- Added `Virtualize` (windowed rows with spacers, `aria-rowcount` / `aria-rowindex`).
- The package now references `LilyDesignSystem.Blazor.DataGrid`.

## 0.4.0 — 2026-10-16

- Added unscheduled tasks, ported from the Svelte 0.4.0: a task with no `start` / `end` renders its row with no bar (`data-unscheduled`); Enter opens the edit region with empty dates and Save stays disabled until both are set, which schedules it through `onTaskChange`. An unscheduled child does not shape its parent's span; drag and Alt+Arrow do nothing for it.
- Added `@bind-CollapsedTaskIds` and `Labels.ExpandAll` / `Labels.CollapseAll` buttons that expand or collapse every parent task.

## 0.3.0 — 2026-10-14

- Added a progress field in the edit region, baselines and typed dependencies, ported from the Svelte 0.3.0.
- Added a zoom control, drag-resize handles, task selection, Alt+Arrow shift and resize, and `taskAttrs`, ported from the Svelte 0.3.0.

## 0.2.0 — 2026-10-14

- Added `readonly`, `markers`, `isNonWorking`, and task `type`, `critical` and `slack` data hooks, ported from the Svelte 0.2.0.

## Unreleased — 2026-10-11

Fixed: row depth is `data-depth`, not an inline style; orphaned `parentId`s render as top-level rows and cycles no longer
hang; the edit region takes focus on open and returns it to the grid on Save/Cancel (Escape is not wired in Blazor; see spec); a range entered end-first is
saved start-first and Save is disabled while a date is empty; collapse and edit controls do not render unnamed. Added
`Labels.TaskColumnHeader` and `EffectiveRanges`. See the repository CHANGELOG (2026-10-11) and `spec/index.md` §8.

## 0.1.0 — 2026-09-22

Initial release. Ported from the canonical
[Svelte package](../lily-design-system-svelte-gantt-chart/)
to this catalog's own idioms. Composes this catalog's own headless
`GanttTable` family (`LilyBlazorHeadless.Components`, unmodified) and
the **sibling** `LilyDesignSystem.Blazor.DateTimePicker` package — used
twice per edit session, for a task's start and end date — as the
keyboard-accessible editing surface, following the same
`ProjectReference`-to-a-sibling-package pattern `PickerBar` established
for composing other _helpers_ (not just headless components). Per WCAG
2.5.7, editing is never arrow-key-drag-only: pointer drag-to-resize/
reschedule is supplementary to the composed `DateTimePicker` edit path.
Also ships row hierarchy with derived parent date ranges and
collapse/expand, milestones, percent-complete as a data value, a
today-column data flag, and finish-to-start dependency data exposed via
`aria-describedby` (never a rendered arrow). Civil-date arithmetic
reuses `DateTimePicker`'s own public static, `DateOnly`-backed helpers
(`ParseIsoDate`, `FormatIsoDate`, `AddDays`, `DaysInMonth`,
`CivilDate`) rather than re-deriving epoch-day math from scratch.

### Important finding: the task brief's `GanttTableTD.Active` concern does not apply to this catalog

The brief anticipated (based on the Svelte reference's own headless
`GanttTableTD` — whose `active` prop is documented for "cell is within
the task's span" but implemented as the roving-tabindex cursor) that
this catalog's `GanttTableTD` might have the same overload, and warned
to check carefully before reusing `Active` for anything. On inspection,
`GanttTableTD.razor` in this catalog has **no `Active` parameter at
all** — its only parameters are `Label`, `CssClass`, `ChildContent`,
`AdditionalAttributes`. There is no overload to avoid: `data-in-range`
(span membership) and `tabindex`/`aria-selected` (the roving-tabindex
cursor) are simply two ordinary attributes passed through
`AdditionalAttributes`, exactly as distinct as the Svelte contract
requires, with nothing to resolve.

### Real finding: `GanttTableTD` hardcodes an invalid `role="grid"` on its own `<td>`

A grid cell's role should be `"gridcell"`, not another `"grid"` nested
inside the outer one. Not modified (out of scope for this port);
overridden per-cell to `role="gridcell"` via `AdditionalAttributes`
splatting — the same last-attribute-wins mechanism `KanbanBoard` uses
for `KanbanTable`'s own role defaults, and verified against the actual
rendered DOM (`GanttChartTests.cs`,
`Section_8_1_Cells_Carry_Gridcell_Role_Not_The_Headless_Default_Of_Grid`),
not assumed from reading the source.

### Other deviations from the Svelte reference

- **Grid keydown stands down while the edit region is open.** Same
  Blazor `KeyboardEventArgs` target-introspection limitation
  `KanbanBoard` documents: the handler cannot tell "key pressed on the
  cell" from "key pressed inside the two composed `DateTimePicker`s or
  the Save/Cancel buttons" by target alone, so it bails out entirely
  while an edit region is open.
- **`@ondragover` cannot carry both a handler and `:preventDefault` on
  a component tag** (`RZ10010`, same finding as `KanbanBoard`) — the
  dragover-accepts-drop behaviour is unconditional rather than gated on
  "a task drag is in progress"; harmless, since the drop handler still
  only acts when it can resolve a real dragged `GanttTask`.
- **Cell focus.** No component in the headless `GanttTable` family
  exposes an `ElementReference` for its `<td>`. Grid-cell focus uses
  `IJSRuntime.InvokeVoidAsync("eval", …)` against a per-cell `id`,
  deferred to `OnAfterRenderAsync` — the same idiom `KanbanBoard` and
  `DateTimePicker` already use for this situation.

### Testing note

bUnit has no live browser focus model (see `KanbanBoard`'s own
CHANGELOG note on the same limitation, and the project memory note on a
prior picker bug "invisible to jsdom/bUnit"). This package's suite
still exercises every real behavioural clause of §8, including the
pure civil-date/hierarchy helpers directly (mirroring the canonical
Svelte suite's own unit tests for `compareISO`/`addDays`/`endOfMonth`/
`generateColumns`/`flattenTasks`/`effectiveRange`). 28 tests, one or
more per §8 acceptance clause plus the pure-helper unit tests, all
passing.

---

Lily™ and Lily Design System™ are trademarks.
