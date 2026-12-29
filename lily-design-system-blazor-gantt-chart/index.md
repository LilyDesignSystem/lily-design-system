# Lily Design System™ — Blazor GanttChart

A headless, keyboard-accessible Gantt chart: task bars render as
column-spanning grid cells (never pixel-positioned floating divs), and
editing a task's dates opens an inline region built from two composed
`DateTimePicker` instances — never by arrow-key dragging alone. Row
hierarchy with collapse/expand, milestones, percent-complete, a today
marker, and finish-to-start dependency data exposed as text.

## Typed fields, editing and export

- **Typed fields and editing** (0.5.0): `Fields` (`DataGridColumn`s) + `task.Values` show typed values; a field's `Editable` with an `OnFieldEdit` handler edits it in place. See the spec's "Typed" section.
- **Export** (0.5.0): `Labels.ExportCsv` / `ExportTsv` / `ExportExcel` plus `Labels.ExportHeaders` add CSV, TSV and Excel buttons.

## Install

```sh
dotnet add package LilyDesignSystem.Blazor.GanttChart
```

`LilyBlazorHeadless` and `LilyDesignSystem.Blazor.DateTimePicker`
install automatically as regular NuGet dependencies — `GanttChart`
composes the headless `GanttTable` family and the sibling
`DateTimePicker` helper, never vendoring their markup.

## Usage

```razor
@using LilyDesignSystem.Blazor.Helpers

<GanttChart
    Label="Q4 plan"
    Range="@(new GanttRange { Start = "2026-10-01", End = "2026-10-31" })"
    Tasks="@Tasks"
    Today="2026-10-05"
    Labels="@(new GanttLabels
    {
        ColumnLabel = (start, _, _) => start,
        StartLabel = "Start date",
        EndLabel = "End date",
        DateTimePickerLabels = MyDateTimePickerLabels,
        SaveLabel = "Save",
        CancelLabel = "Cancel",
        DependencySummary = preds => $"Blocked by: {string.Join(", ", preds)}",
        DateAnnouncement = (title, start, end) => $"{title} moved to {start} - {end}",
        CollapseButton = (task, collapsed) => collapsed ? $"Expand {task.Label}" : $"Collapse {task.Label}",
    })"
    OnTaskChange="@HandleTaskChange" />

@code {
    private IReadOnlyList<GanttTask> Tasks { get; set; } = new[]
    {
        new GanttTask { Id = "design", Label = "Design", Start = "2026-10-01", End = "2026-10-03" },
        new GanttTask { Id = "build", Label = "Build", Start = "2026-10-04", End = "2026-10-06", DependsOn = new[] { "design" }, PercentComplete = 40 },
    };

    private void HandleTaskChange((string TaskId, string Start, string End) change)
    {
        Tasks = Tasks
            .Select(t => t.Id == change.TaskId
                ? new GanttTask { Id = t.Id, Label = t.Label, Start = change.Start, End = change.End, PercentComplete = t.PercentComplete, ParentId = t.ParentId, DependsOn = t.DependsOn }
                : t)
            .ToList();
    }
}
```

Editing requires `Labels.DateTimePickerLabels` (a
`DateTimePickerLabels` record from the sibling `DateTimePicker`
package) — without it, Enter/Space on a task row does nothing, per this
catalog's label-presence-gates-control convention.

## Weekend shading and dependency arrows (0.6.0)

- **`weekends`** (weekdays, 0 or 7 = Sunday, 1 = Monday … 6 = Saturday, never defaulted) marks day columns `data-weekend` on the header and every cell; the 74 `themes/` tint them. Week and month columns are not marked.
- **`dependencyArrows`** draws an `aria-hidden` SVG arrow (`.gantt-chart-dependency-arrow`, `data-from`, `data-to`, `data-dependency-type`) per dependency by its type (`e2s`, `s2s`, `s2e`, `e2e`), measured from the rendered cells; the text description (`labels.dependencySummary`) remains. See spec §17.

## Keyboard

WAI-ARIA APG Grid roving-tabindex, the same model `KanbanBoard` uses.
Arrow keys move within/across rows and columns and clamp; `Home`/`End`
move within the current row; `Ctrl+Home`/`Ctrl+End` jump to the grid's
first/last cell; `Enter`/`Space` on a non-parent row opens an inline
edit region with two `DateTimePicker`s (start, end); Save calls
`OnTaskChange`; Cancel discards.

Native HTML5 drag-and-drop resize/reschedule is supplementary: dropping
a task's bar onto another column calls the same `OnTaskChange`
callback, preserving the task's original duration.

## Row hierarchy

`GanttTask.ParentId` builds a tree. A parent row's `Start`/`End` are
**derived** (min start / max end across its descendants) — editing a
parent directly is not supported; edit its children. The row header's
collapse button (`aria-expanded`) removes/restores descendant rows
from the DOM outright when toggled.

## Dependencies

Supply `Labels.DependencySummary` to describe predecessors to screen
readers. Each cell in the task row references the summary through
`aria-describedby`. You can also turn on `DependencyArrows` to draw
connections between rendered rows.

## Styling

`GanttChart` renders no CSS of its own beyond kebab-case class hooks:
`gantt-chart`, `gantt-chart-collapse-button`,
`gantt-chart-dependency-summary`, `gantt-chart-bar`,
`gantt-chart-edit-row`, `gantt-chart-save-button`,
`gantt-chart-cancel-button`, `gantt-chart-status` — plus the headless
`GanttTable` family's own `gantt-table*` classes and `data-in-range`/
`data-milestone`/`data-today`/`data-percent-complete` data hooks.

## Accessibility

- WAI-ARIA APG Grid pattern. Every user-facing string comes from
  `Labels` — a label's absence disables the control it names.
- One `aria-live="polite"` region announces every successful edit.
- bUnit has no live browser focus model; this package's own test suite
  verifies focus _intent_ rather than that the browser actually moved
  focus — see `AGENTS.md`.

## Full contract

See [`spec/index.md`](./spec/index.md).

## Search, copy, keyboard, validation and undo (0.7.0)

- `Labels.Search` names the search field. Bind `SearchValue` to search labels and typed field text. Every word must appear, in any order, ignoring case and diacritics. Supply `SearchText` to replace the default text. Escape clears the query.
- `Filter` and search must both pass. Results include ancestors and temporarily ignore saved collapse. `Labels.SearchAnnouncement` counts direct matches. Parent dates still include all descendants.
- `Compare` orders siblings and preserves the input order for ties. Keyboard navigation, copy and export follow that order. `GanttExportScope.All` includes the whole hierarchy by default. Choose `GanttExportScope.Visible` for the current results, including rows outside the virtual viewport.

- Added copy to the clipboard: `Labels.Copy` (needs `ExportHeaders`), `Labels.CopyAnnouncement`, `Labels.CopyFailed`, `OnCopy`, `CopyHandler` (return `false` to take over).
- Added PageUp / PageDown, type-ahead on task labels, and right-to-left arrow keys through the `Direction` parameter (Blazor cannot read the DOM's `dir` without JS interop, so the consumer says). Movement uses the new public `GridMotion` from the data-grid package.
- Added field `Validate` messages (`Labels.EditRefused`, `aria-invalid` on the open editor, cleared when the person types) and undo / redo of field edits (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y) through `OnFieldEdit`, with `Labels.FieldUndoAnnouncement` / `FieldRedoAnnouncement`.
- **Never over a later change** (P98-T5): undo applies only while the task still holds what the edit left and the field can still be edited, and redo only while it holds what the undo left. Otherwise the step is dropped, `OnFieldEdit` is not called, and `Labels.FieldUndoSkipped(task, field)` is announced when you give it. Write each edit into your tasks, as the value now is read from them.
- **A save that can fail** (P89-T1b): give the chart a `FieldEditHandler` (a `Func<GanttFieldEdit, Task>`) that saves the edit. While its task runs the field is `aria-busy`, its editor stays open and read-only, and `Labels.SavingEdit(task, header)` is announced; one save runs at a time. `OnFieldEdit` is raised once it has succeeded, and is where to update your tasks. A task that faults or is cancelled keeps the draft with `Labels.SaveFailed(task, header)` beside it, or your own reason if you throw a `DataGridSaveException`, and Enter tries again. Other exceptions' text is never shown. An undo or redo waits and can fail too, and stays on its stack until it has succeeded. **Dates and progress** (P89-T1j): give the chart a `TaskChangeHandler` (a `Func<(string TaskId, string Start, string End, int? PercentComplete), Task>`) to save a change from the edit region, a drag or a key; `OnTaskPercentChange` and `OnTaskChange` are then raised once it has succeeded. While its task runs the task's row is `aria-busy` and no other change is saved; the edit region stays open with Save `aria-disabled`, and Cancel waits. The messages name the change by your own `StartLabel` and `EndLabel` (or your `PercentLabel` when only the progress changed). If it fails, the region stays with your drafts and the failure beside Save, or, for a drag or a key, the task's name cell says it. What is typed while a save runs is not thrown away, and focus that has moved on stays where it is.

---

Lily™ and Lily Design System™ are trademarks.

## Critical path (optional helper)

The chart renders `Critical` and `Slack`; it computes nothing. `CriticalPath.Apply(tasks)` (or `CriticalPath.Compute(tasks)` for the raw result) fills them in: a forward and backward pass over leaf tasks, all four dependency kinds (`e2s`, `s2s`, `e2e`, `s2e`) with lags and leads in calendar days. A task's own `Start` is a floor, so dependencies only push tasks later; summary rows, unscheduled tasks (including one whose date is not a real day, such as `2026-02-30`) and unknown ids are ignored; a dependency cycle is reported in `Cycle` and left out. Show it with `Labels.CriticalLabel`.

Lag is in calendar days by default. For schedules that count business days, pass `new CriticalPathOptions { LagUnit = CriticalPathLagUnit.WorkingDays, Weekends = ..., Unavailable = ... }`: a lag of N then moves N working days, skipping the `Weekends` you pass (required, never defaulted: weekends differ by country; omitting it, or naming all seven days, throws `ArgumentException`) and the listed closures, and the backward pass keeps a predecessor off non-working days so a weekend is never reported as slack. Task spans stay as dated; only the gaps between tasks change.

```csharp
var tasks = CriticalPath.Apply(rawTasks); // each scheduled leaf task gains Critical / Slack
```
