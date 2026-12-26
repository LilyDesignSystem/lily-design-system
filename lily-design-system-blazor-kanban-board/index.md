# Lily Design System™ — Blazor KanbanBoard

A headless, keyboard-accessible kanban board: cards move between
columns by pointer drag-and-drop or, independently, by a per-card
"Move to…" menu — never by arrow-key dragging alone. Composes this
catalog's own headless `KanbanTable` family plus `IconButton`/`Listbox`
(the same components every `*-picker` helper composes for its own
popup) for the move menu.

## Typed fields, editing and export

- **Typed fields and editing** (0.6.0): `Fields` (`DataGridColumn`s) + `card.Values` show typed values; a field's `Editable` with an `OnFieldEdit` handler edits it in place. See the spec's "Typed" section.
- **Export** (0.6.0): `Labels.ExportCsv` / `ExportTsv` / `ExportExcel` plus `Labels.ExportHeaders` add CSV, TSV and Excel buttons.

## Install

```sh
dotnet add package LilyDesignSystem.Blazor.KanbanBoard
```

`LilyBlazorHeadless` installs automatically as a regular NuGet
dependency — `KanbanBoard` composes its `KanbanTable` family and its
`IconButton`/`Listbox`, never vendoring their markup.

## Usage

```razor
@using LilyDesignSystem.Blazor.Helpers

<KanbanBoard
    Label="Sprint board"
    Columns="@Columns"
    Cards="@Cards"
    Labels="@(new KanbanLabels
    {
        CardCount = count => $"{count} cards",
        OverLimit = (count, limit) => $"Over limit: {count}/{limit}",
        MoveButton = card => $"Move {card.Title}",
        MoveMenuLabel = "Move to column",
        MoveAnnouncement = (title, column) => $"{title} moved to {column}",
    })"
    OnMove="@HandleMove" />

@code {
    private IReadOnlyList<KanbanColumn> Columns { get; } = new[]
    {
        new KanbanColumn { Id = "todo", Title = "To Do" },
        new KanbanColumn { Id = "doing", Title = "In Progress", WipLimit = 3 },
        new KanbanColumn { Id = "done", Title = "Done" },
    };

    private IReadOnlyList<KanbanCard> Cards { get; set; } = new[]
    {
        new KanbanCard { Id = "c1", ColumnId = "todo", Title = "Write the spec" },
    };

    private void HandleMove((string CardId, string ToColumnId) move)
    {
        Cards = Cards
            .Select(c => c.Id == move.CardId
                ? new KanbanCard { Id = c.Id, ColumnId = move.ToColumnId, Title = c.Title }
                : c)
            .ToList();
    }
}
```

## Keyboard

WAI-ARIA APG Grid roving-tabindex: exactly one card cell carries
`tabindex="0"`. Arrow keys move within/across columns and clamp at the
edges; `Home`/`End` move within the current column; `Ctrl+Home`/
`Ctrl+End` jump to the grid's first/last cell; `Enter`/`Space` opens
the focused card's move menu (a `Listbox` of destination columns);
`Escape` closes it without moving; choosing a destination calls
`OnMove` and returns focus to the move button.

Native HTML5 drag-and-drop is supplementary: dragging a card's title
onto another column's cell calls the same `OnMove` callback. It is
never the only way to move a card — per WCAG 2.5.7 and the Pragmatic
Drag and Drop accessibility research cited in `spec/index.md §6`.

## WIP limits

`KanbanColumn.WipLimit`, once a column's card count exceeds it, marks
that column's header `data-over-limit` and renders
`Labels.OverLimit`'s text. This is a **styling hook, not an enforced
block** — nothing stops a caller from moving a card into an
over-limit column; style `[data-over-limit]` however your design
system flags it.

## Styling

`KanbanBoard` renders no CSS of its own beyond kebab-case class hooks:
`kanban-board`, `kanban-board-count`, `kanban-board-wip-warning`,
`kanban-board-card-title`, `kanban-board-move-button`,
`kanban-board-move-list`, `kanban-board-move-option`,
`kanban-board-status` — plus the headless `KanbanTable` family's own
`kanban-table*` classes.

## Accessibility

- WAI-ARIA APG Grid pattern. Every user-facing string comes from
  `Labels` — a label's absence disables the control it names (no
  English fallback).
- One `aria-live="polite"` region announces every successful move.
- bUnit has no live browser focus model; this package's own test suite
  verifies focus _intent_ (which `ElementReference`/element id the
  component asked to focus) rather than that the browser actually
  moved focus — see `AGENTS.md`.

## Full contract

See [`spec/index.md`](./spec/index.md).

## Search, copy, keyboard, validation and undo (0.7.0)

- Added search that matches every typed word in any order, ignoring case and diacritics, and looks in typed field text too; Escape in the field clears it; `Labels.SearchAnnouncement`. The field carries the headless `search-input` class (written by hand, not composed).
- Added copy to the clipboard: `Labels.Copy` (needs `ExportHeaders`), `Labels.CopyAnnouncement`, `Labels.CopyFailed`, `OnCopy`, `CopyHandler` (return `false` to take over).
- Added PageUp / PageDown, type-ahead on card titles in the focused column, and right-to-left arrow keys through the `Direction` parameter (Blazor cannot read the DOM's `dir` without JS interop, so the consumer says). Movement uses the new public `GridMotion` from the data-grid package.
- Added field `Validate` messages (`Labels.EditRefused`, `aria-invalid` on the open editor, cleared when the person types) and undo / redo of field edits (Ctrl/Cmd+Z once no move is left to undo, Ctrl/Cmd+Shift+Z / Ctrl+Y) through `OnFieldEdit`, with `Labels.FieldUndoAnnouncement` / `FieldRedoAnnouncement`.
- **Never over a later change** (P98-T5): undo applies only while the card still holds what the edit left and the field can still be edited (its card locked, for one), and redo only while it holds what the undo left. Otherwise the step is dropped, `OnFieldEdit` is not called, and `Labels.FieldUndoSkipped(card, field)` is announced when you give it. Write each edit into your cards, as the value now is read from them.
- **A save that can fail** (P89-T1b): give the board a `FieldEditHandler` (a `Func<KanbanFieldEdit, Task>`) and a `TitleEditHandler` (a `Func<KanbanTitleEdit, Task>`) that save the edit. While its task runs the field or title is `aria-busy`, its editor stays open and read-only, and `Labels.SavingEdit(card, header)` is announced; one save runs at a time. `OnFieldEdit` or `OnTitleEdit` is raised once it has succeeded, and is where to update your cards. A task that faults or is cancelled keeps the draft with `Labels.SaveFailed(card, header)` beside it, or your own reason if you throw a `DataGridSaveException`, and Enter tries again. Other exceptions' text is never shown. An undo or redo waits and can fail too, and stays on its stack until it has succeeded. A title uses `Labels.SavingTitle(title)` and `Labels.SaveTitleFailed(title)`.
- Added a live drop cue: the cell a dragged card is over carries `data-drop-blocked` (not `data-drop-target`) when `CanMove`, `AllowedColumns` or a strict WIP limit would refuse it. Blazor cannot conditionally cancel `dragover`, so the browser's not-allowed cursor is not shown.

## Storing the order of cards

When a card is reordered, the board reports the card and its new index, and your app stores the order. When more than one
person can edit a board, store a fractional order key, not an integer index: give the moved card a key that sorts between
its new neighbours' keys (a number halfway between them, or a string that sorts between them). A move then writes one
record, so two people can reorder cards at the same time without overwriting each other's moves. Renumber the keys now and
then if they grow long.

---

Lily™ and Lily Design System™ are trademarks.
