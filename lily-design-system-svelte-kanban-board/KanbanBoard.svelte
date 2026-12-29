<script
    lang="ts"
    module
>
    import {
        IconButton,
        KanbanTable,
        KanbanTableBody,
        KanbanTableHead,
        KanbanTableRow,
        KanbanTableTD,
        KanbanTableTH,
        Listbox,
        Mark,
        SearchInput,
    } from "@lilydesignsystem/svelte-headless";
    import {
        copyToClipboard,
        downloadBlob,
        exportBlob,
        exportFilename,
        toClipboardText,
        type ExportFormat,
    } from "./export-data";
    import { highlightSegments } from "./search-text";
    import { createEditPress } from "./edit-press";
    import { warnMissingProp, warnRenamedProp } from "./dev-warning";
    import { edgeScroll } from "./drag-edge-scroll";
    import {
        applyOptimistic,
        cellKey,
        groupByColumn,
        groupCells,
        isMoveRefused,
        layoutSlots,
        moveTargets as moveTargetsFor,
        movingGroup as movingGroupFor,
        pushUndo,
        reorderColumns,
        revealOffset,
        viewByColumn,
        windowSlots,
        type BoardSlot,
    } from "./kanban-board-layout";
    import { isRtl, logicalKey } from "./direction";
    import { gridMove, pageStepFor } from "./grid-navigation";
    import {
        EMPTY_HISTORY,
        handOverEdit,
        historyKey,
        recordEdit,
        redoEdit,
        undoEdit,
        sameValue,
        saveErrorText,
        type EditHistory,
    } from "./edit-history";
    import {
        findTypeaheadMatch,
        isTypeaheadKey,
        nextTypeaheadState,
        type TypeaheadState,
    } from "./typeahead";
    import {
        draftOf as fieldDraft,
        evaluateEdit,
        exportFieldCell,
        exportableFields,
        fieldText as fieldTextOf,
        editorKind,
        isEditableField,
        neighbourField,
        resolveFields,
        fieldValue,
        type Draft,
        type FieldDef,
        type ResolvedField,
    } from "./typed-fields";

    /**
     * A typed field a card carries (an owner, a due date, an estimate): a bundle of display, sort and export defaults from
     * the data grid's cell types, read from `card.values[id]`. Plain data; the board shows it as text.
     */
    export type KanbanField = FieldDef;

    export type KanbanColumn = {
        /** Stable column identifier. */
        id: string;
        /** Visible column title. */
        title: string;
        /** Work-in-progress limit; the column warns when its card count exceeds this. */
        wipLimit?: number;
        /** A hard limit: a move into this column is refused once it holds `wipLimit` cards. */
        strictLimit?: boolean;
        /** A non-colour status for the column (for example "Over capacity"): shown as visible text in its header and as `data-flag`. */
        flag?: string;
        /** A hook for per-column colour: becomes `data-accent` on the header and every cell. Lily sets no colour. */
        accent?: string;
    };

    export type KanbanCard = {
        /** Stable card identifier. */
        id: string;
        /** The column this card currently belongs to. */
        columnId: string;
        /** Visible card title. */
        title: string;
        /** A locked card cannot be moved, dragged or reordered (`data-locked` on its cell); it still counts toward WIP limits and can be navigated to. */
        locked?: boolean;
        /** A second line under the title (a priority, "source · score", an amount). */
        subtitle?: string;
        /** Short labels shown under the subtitle (each a `.kanban-board-card-badge`). */
        badges?: string[];
        /** A non-colour status (for example "SLA breached"): shown as visible text, set as `data-flag` and linked to the cell with `aria-describedby`, so a screen reader announces it. */
        flag?: string;
        /** Makes the title a link to the record (`<a href>`). */
        href?: string;
        /** `false` stops pointer dragging this card while keeping the move menu and keyboard moves. */
        draggable?: boolean;
        /** The swimlane this card sits in (an id from `lanes`); the first lane when absent. */
        laneId?: string;
        /** Values of the board's `fields`, by field id. */
        values?: Record<string, unknown>;
    };

    /** A swimlane: a horizontal band of rows (an owner, an account) that cards are grouped into. */
    export type KanbanLane = {
        /** Stable lane identifier. */
        id: string;
        /** Visible lane title. */
        title: string;
    };

    /** What the `card` snippet receives. */
    export type KanbanCardContext = {
        card: KanbanCard;
        label: string;
        column: KanbanColumn;
        pending: boolean;
    };

    /** What the `columnHeader` / `columnFooter` snippets receive: the column and every card in it (unfiltered). */
    export type KanbanColumnContext = { column: KanbanColumn; cards: KanbanCard[]; count: number };

    /**
     * Every field is optional, but its presence gates the control it
     * names — no baked-in English fallback, matching share-picker's
     * `copyLabel` and data-grid's label-gated toolbar. See spec/index.md §5.
     */
    export type KanbanMessages = {
        /** Accessible name of a card's title editor: (the card's current title). Defaults to the title. */
        titleEditor?: (cardTitle: string) => string;
        /** Announced after a title edit: (previous title, new title). */
        titleEditAnnouncement?: (previous: string, title: string) => string;
        /** Announced when `onTitleEdit` returns a promise, and again when something is tried that has to wait for it: (the title it had). */
        savingTitle?: (cardTitle: string) => string;
        /** Shown by the title and announced when that promise rejects with no text of its own: (the title it had). */
        saveTitleFailed?: (cardTitle: string) => string;
        cardCount?: (count: number) => string;
        overLimit?: (count: number, limit: number) => string;
        moveButton?: (card: KanbanCard) => string;
        moveMenuLabel?: string;
        /**
         * Announced after a card moves to another column. `position` and `total` (1-based, the cards shown where it landed) are
         * given when the drop named a place, a drop on a card; otherwise they are undefined. P81-T2.
         */
        moveAnnouncement?: (
            cardTitle: string,
            columnTitle: string,
            position?: number,
            total?: number,
        ) => string;
        /** Announced when `canMove` refuses a move. */
        moveBlocked?: (cardTitle: string, columnTitle: string) => string;
        /** Announced after Alt+ArrowUp/Down reorders a card; `position` is 1-based. */
        reorderAnnouncement?: (cardTitle: string, position: number, total: number) => string;
        /** Accessible name for a column's collapse toggle. Gates the toggle. */
        collapseColumn?: (column: KanbanColumn, collapsed: boolean) => string;
        /** Accessible name for a column's add-card button. Gates the button. */
        addCard?: (column: KanbanColumn) => string;
        /** Message shown in an empty column (a column with no cards to show). Gates the message. */
        emptyColumn?: (column: KanbanColumn) => string;
        /** Announced while an async `onMove` is pending: (card title, column title). */
        movePending?: (cardTitle: string, columnTitle: string) => string;
        /** Announced when an async `onMove` rejects and the card goes back: (card title, column title, the rejection). */
        moveFailed?: (cardTitle: string, columnTitle: string, error: unknown) => string;
        /** Accessible name of the board's search field. Gates the field. */
        search?: string;
        /** Announced after the search changes: (matching cards, all cards). */
        searchAnnouncement?: (matchCount: number, totalCount: number) => string;
        /** Accessible name for a lane's collapse toggle: (lane, collapsed). Gates the toggle. */
        collapseLane?: (lane: KanbanLane, collapsed: boolean) => string;
        /** Visible card count in a lane header: (lane, how many cards). Gates the count. */
        laneCount?: (lane: KanbanLane, count: number) => string;
        /** Announced after several selected cards move together: (how many moved, destination column title). */
        moveManyAnnouncement?: (count: number, columnTitle: string) => string;
        /** Visible text of the undo button. Gates the button (with `undoable`). */
        undo?: string;
        /** Announced after an undo: (card title, column it went back to). For a group, the first card's title and the group size is in `undoManyAnnouncement`. */
        undoAnnouncement?: (cardTitle: string, columnTitle: string) => string;
        /** Announced after undoing a group of moves: (how many, ). */
        undoManyAnnouncement?: (count: number) => string;
        /** Announced after a column moves: (column title, 1-based position, how many columns). */
        columnMoveAnnouncement?: (columnTitle: string, position: number, count: number) => string;
        /** Accessible name of the export button group. Gates the group (with at least one of the three buttons). */
        export?: string;
        /** Visible text of the CSV, TSV and Excel export buttons. Each gates its button. */
        exportCsv?: string;
        exportTsv?: string;
        exportExcel?: string;
        /** Announced after an export: (format, how many cards, file name). */
        exportAnnouncement?: (format: ExportFormat, cardCount: number, filename: string) => string;
        /** Visible text of the copy button, which puts the export (header row first, tab-separated) on the clipboard for pasting into a spreadsheet. Gates the button (with `exportHeaders`). */
        copy?: string;
        /** Announced after a copy: (how many rows). */
        copyAnnouncement?: (rowCount: number) => string;
        /** Announced when the clipboard could not be written. */
        copyFailed?: string;
        /** Headers of the export's own columns (card title, column, lane, subtitle, badges, flag). An export needs `exportHeaders`; there is no English default. */
        exportHeaders?: {
            title: string;
            column: string;
            lane?: string;
            subtitle?: string;
            badges?: string;
            flag?: string;
        };
        /** Announced after a field edit: (card title, field header, the new text). */
        editAnnouncement?: (cardTitle: string, fieldHeader: string, text: string) => string;
        /** Announced when an edit is refused as invalid for the field's type: (card title, field header). */
        editInvalid?: (cardTitle: string, fieldHeader: string) => string;
        /** Announced when a field's `validate` refuses a value: (card title, field header, the reason). Falls back to `editInvalid`. */
        editRefused?: (cardTitle: string, fieldHeader: string, message: string) => string;
        /** Announced when `onFieldEdit` returns a promise, and again when something is tried that has to wait for it: (card title, field header). */
        savingEdit?: (cardTitle: string, fieldHeader: string) => string;
        /** Shown by the field and announced when that promise rejects with no text of its own: (card title, field header). */
        saveFailed?: (cardTitle: string, fieldHeader: string) => string;
        /** Announced after Ctrl/Cmd+Z puts an earlier field value back: (card title, field header, the restored text). */
        fieldUndoAnnouncement?: (cardTitle: string, fieldHeader: string, text: string) => string;
        /** Announced after Ctrl/Cmd+Shift+Z (or Ctrl+Y) re-applies a field edit: (card title, field header, the text). */
        fieldRedoAnnouncement?: (cardTitle: string, fieldHeader: string, text: string) => string;
        /** Announced when an undo or redo is dropped, because the field changed since or can no longer be edited: (card title, field header). */
        fieldUndoSkipped?: (cardTitle: string, fieldHeader: string) => string;
    };

    /** What `onExport` receives. Return `false` to take over the download. */
    export type KanbanExport = {
        format: ExportFormat;
        filename: string;
        cardCount: number;
        blob: Blob;
    };

    /** What `onTitleEdit` receives: the card, its new title, and the title it had. */
    export type KanbanTitleEdit = { cardId: string; title: string; previous: string };

    /** What `onFieldEdit` receives. */
    export type KanbanFieldEdit = {
        cardId: string;
        fieldId: string;
        value: unknown;
        previous: unknown;
    };

    export type Props = {
        /** Accessible name for the board, passed through to KanbanTable. */
        label: string;
        /** Optional visible caption, passed through to KanbanTable. */
        caption?: string;
        /** Column definitions. */
        columns: KanbanColumn[];
        /** Card data. */
        cards: KanbanCard[];
        /** Hides cards for which it returns false (a search or label filter). Counts, WIP limits and over-limit warnings still use every card; a filtered column carries `data-hidden-count`. */
        filter?: (card: KanbanCard) => boolean;
        /** Orders the cards shown within each column (a stable sort; the `cards` order is kept when absent). */
        compare?: (a: KanbanCard, b: KanbanCard) => number;
        /** Resolves a card to its display label. Defaults to `card.title`. */
        cardLabel?: (card: KanbanCard) => string;
        /** Extra attributes on each card's cell (for example `data-priority`); merged after Lily's own. */
        cardAttrs?: (card: KanbanCard) => Record<string, unknown>;
        /**
         * Called when a card moves to a new column, by pointer or the move menu. `toIndex` (0-based, in the visible column) is given only
         * when a pointer drop landed on a card. May return a promise: the card shows in its new column at once with `data-pending`
         * and `aria-busy`, and goes back (announcing `messages.moveFailed`, calling `onMoveError`) if the promise rejects.
         */
        onMove?: (
            cardId: string,
            toColumnId: string,
            toIndex?: number,
            toLaneId?: string,
        ) => void | Promise<unknown>;
        /** Called when an async `onMove` rejects, after the card has gone back. */
        onMoveError?: (cardId: string, toColumnId: string, error: unknown) => void;
        /** The columns a card may move to (its own column is always shown). The move menu offers only these; drops and keyboard moves elsewhere are refused. */
        allowedColumns?: (card: KanbanCard) => string[];
        /** Board-level search, bindable: shows only cards whose text contains every word of it (any order, ignoring case and diacritics) and wraps matches in the card's title in `<mark class="kanban-board-match">`. Combines with `filter`. Escape in the field clears it. */
        search?: string;
        /** The text `search` looks in. Defaults to the label, subtitle, badges and every field's text. */
        searchText?: (card: KanbanCard) => string;
        /** Ids of collapsed swimlanes. Two-way bindable. A collapsed lane keeps its header row (and count) but renders no card rows. */
        collapsedLanes?: string[];
        /** Swimlanes: horizontal bands of rows. Each card sits in the lane named by `card.laneId` (the first lane when absent). A drop into another lane's cell changes the lane: `onMove` gets the lane id as its fourth argument. */
        lanes?: KanbanLane[];
        /** Several cards can be selected and moved together: Ctrl/Cmd+click or the `x` key toggles the card under the cursor; moving one selected card moves them all. Bindable ids. */
        selectable?: boolean;
        selected?: string[];
        /** Called with the new selection after every change. */
        onSelectionChange?: (selected: string[]) => void;
        /** Text for the drag preview shown while dragging (one card, or the whole selection): `setDragImage` gets an element with this text (class `kanban-board-drag-preview`). */
        dragPreviewText?: (cards: KanbanCard[]) => string;
        /** Remember successful moves so Ctrl/Cmd+Z (and `messages.undo`'s button) can take them back. A move that took several cards back out is one undo step. The undo calls `onMove` with the column the card came from. */
        undoable?: boolean;
        /** Columns can be reordered: drag a header onto another, or Alt+Shift+ArrowLeft/Right on any cell of the column. */
        movableColumns?: boolean;
        /** Column ids in display order, bindable; columns it does not name follow in their own order. */
        columnOrder?: string[];
        /** Called with the new order after a column moves. */
        onColumnOrderChange?: (order: string[]) => void;
        /** Renders only the rows in view (windowing). The board gets a scroll area of `height` px; every row is assumed `rowHeight` px tall (lane headers count as a row). */
        virtualize?: { rowHeight: number; height: number; overscan?: number };
        /** Called when Alt+ArrowUp/Down moves a card within its column; `toIndex` is 0-based. The consumer reorders `cards`. */
        onReorder?: (cardId: string, toIndex: number) => void;
        /** Veto a move (a hard WIP limit, a workflow rule). Refused columns show `aria-disabled` in the move menu. `toLane` is the swimlane the card would land in (the card's own lane unless it is dropped into another), so a rule can depend on the owner as well as the column. */
        canMove?: (card: KanbanCard, toColumn: KanbanColumn, toLane?: KanbanLane) => boolean;
        /** With swimlanes: may a card be dropped into another lane? Default true. False refuses every cross-lane drop (the cue shows "not allowed"), whatever `canMove` says. */
        allowLaneChange?: boolean;
        /** Ids of collapsed columns, bindable. A collapsed column keeps its header and count but shows no cards. */
        collapsedColumns?: string[];
        /** Fired when a column's add-card button is pressed. The consumer adds the card (Lily ships no editor). */
        onAddCard?: (columnId: string) => void;
        /** Disable every mutating interaction: move menu, drag and reorder. Navigation still works. */
        readonly?: boolean;
        /** Show `messages.search` as visible text beside the search field (`.kanban-board-search-label`), not only as its accessible name. The text is the same string, so the visible label is part of the name (WCAG 2.5.3). */
        showSearchLabel?: boolean;
        /** How typed fields sit under a card's title. `compact` sets `data-field-layout="compact"` on the board so CSS can put each field's name and value on one line; the markup is the same either way. Default stacked. */
        fieldLayout?: "stacked" | "compact";
        /** User-facing strings. See KanbanMessages — presence gates each control. */
        messages?: KanbanMessages;
        /** Typed fields shown under each card's title, read from `card.values`. Editable types edit in place (click the value, or F2 on the card for the first editable field). */
        fields?: KanbanField[];
        /** Locale for number and date fields. Never defaulted. */
        locale?: string;
        /** Called with each accepted field edit. The consumer updates `cards`. A field is editable only when this is set (and the board is not `readonly`). Return a promise when the save can fail: the field is `aria-busy` and its editor stays open until it settles, and one that rejects keeps the draft and says so. Reject with text to give the person your own reason. */
        onFieldEdit?: (edit: KanbanFieldEdit) => unknown;
        /** Makes card titles editable in place (double-click, or F2 on the card): Enter or leaving the field commits, Escape cancels, an empty title is refused. Lily changes nothing itself; the consumer renames the card. Not for cards with a link (`href`) or a `card` snippet, whose title is not plain text. Return a promise when the save can fail, as for `onFieldEdit`. */
        onTitleEdit?: (edit: KanbanTitleEdit) => unknown;
        /** Base of an export's file name (`.csv`, `.tsv` or `.xlsx` is added). Default `"kanban-board"`. */
        exportFilename?: string;
        /** What an export holds: `"view"` (default) is every card the search and filter leave, column by column; `"selected"` is only the selected cards. */
        exportScope?: "view" | "selected";
        /** Called before a copy puts text on the clipboard. Return `false` to take over (nothing is copied). */
        onCopy?: (copy: { text: string; rowCount: number }) => boolean | void;
        /** Called before the download with the finished file. Return `false` to skip the built-in download. */
        onExport?: (info: KanbanExport) => boolean | void;
        /** Extra CSS class on the root. */
        class?: string;
        [key: string]: unknown;
    };
</script>

<script lang="ts">
    import { tick, untrack, type Snippet } from "svelte";

    let {
        class: className = "",
        label,
        caption,
        columns: columnsProp,
        cards,
        lanes = undefined,
        collapsedLanes = $bindable([]),
        selectable = false,
        selected = $bindable([]),
        onSelectionChange = undefined,
        dragPreviewText = undefined,
        undoable = false,
        movableColumns = false,
        columnOrder = $bindable([]),
        onColumnOrderChange = undefined,
        virtualize = undefined,
        filter = undefined,
        compare = undefined,
        cardLabel = (card: KanbanCard) => card.title,
        cardAttrs = undefined,
        onMove,
        onMoveError = undefined,
        allowedColumns = undefined,
        search = $bindable(""),
        searchText = undefined,
        card: cardSnippet = undefined,
        columnHeader = undefined,
        columnFooter = undefined,
        onReorder,
        canMove,
        allowLaneChange = true,
        collapsedColumns = $bindable([]),
        onAddCard,
        readonly = false,
        showSearchLabel = false,
        fieldLayout = "stacked",
        messages: labels = {},
        fields = undefined,
        locale = undefined,
        onFieldEdit = undefined,
        onTitleEdit = undefined,
        exportFilename: exportBase = "kanban-board",
        exportScope = "view",
        onCopy = undefined,
        onExport = undefined,
        ...restProps
    }: Props & {
        card?: Snippet<[KanbanCardContext]>;
        columnHeader?: Snippet<[KanbanColumnContext]>;
        columnFooter?: Snippet<[KanbanColumnContext]>;
    } = $props();

    // `labels` is now `messages` (tasks.md P87-T5, P99-T17). Said before anything reads `messages`, which may be missing.
    untrack(() => warnRenamedProp("KanbanBoard", "labels", "messages", restProps));

    // Moving a card by touch (P81-T1, spec §16): native drag and drop does not start from a touch on most phones, and a
    // phone has no keyboard for Enter on the cell, so the Move button is the touch way to move a card. A board that can
    // move cards must name it.
    $effect(() => {
        if (!readonly)
            warnMissingProp(
                "KanbanBoard",
                "messages.moveButton",
                labels.moveButton,
                "Without it there is no Move button, and on a touch screen a card cannot be moved: native drag and drop does not start from a touch on most phones. Set messages.moveButton, or set readonly.",
            );
    });

    // Columns in display order: those named in `columnOrder` first, the rest after in their own order.
    const columns = $derived.by(() => {
        if (columnOrder.length === 0) return columnsProp;
        const rank = (id: string) => {
            const i = columnOrder.indexOf(id);
            return i === -1 ? columnOrder.length : i;
        };
        return columnsProp
            .map((c, i) => ({ c, i }))
            .sort((a, b) => rank(a.c.id) - rank(b.c.id) || a.i - b.i)
            .map((x) => x.c);
    });

    // $props.id() is the same on the server and in the browser, so the ids hydrate; a module-level counter ran on
    // across server requests while the browser started again at 1 (P86-T1).
    const instanceId = $props.id();
    const baseId = `kanban-board-${instanceId}`;
    const moveOptionId = (i: number) => `${baseId}-move-option-${i}`;
    const moveListId = `${baseId}-move-list`;

    let rootEl: HTMLDivElement | undefined = $state();
    let statusMessage = $state("");
    let focusedRow = $state(0);
    let focusedCol = $state(0);

    /** The card whose move menu is open, if any. */
    let openCardId = $state<string | null>(null);
    let moveActiveIndex = $state(-1);
    let moveListEl: HTMLElement | undefined = $state();

    /** Cards moved optimistically by an async `onMove` that has not settled: id → destination column. */
    let optimistic = $state<Record<string, string>>({});
    const isPending = (cardId: string) => cardId in optimistic;
    const effectiveCards = $derived(applyOptimistic(cards, optimistic));

    const cardsByColumn = $derived(groupByColumn(columns, effectiveCards));

    const searching = $derived(search.trim() !== "");
    const defaultSearchText = (c: KanbanCard): string =>
        [
            cardLabel(c),
            c.subtitle ?? "",
            ...(c.badges ?? []),
            ...resolvedFields.map((f) => fieldText(f, c)),
        ].join(" ");
    let searchAnnounced = $state(false);
    $effect(() => {
        void search;
        // Only a change of search announces. Reading the cards untracked keeps a move (which changes `cards`) from
        // replacing its own announcement with the match count (found 2026-12-13 by P81-T1).
        untrack(() => {
            const matched = [...shownByColumn.values()].reduce((n, list) => n + list.length, 0);
            if (!searchAnnounced) {
                searchAnnounced = true;
                return;
            }
            announce(labels.searchAnnouncement?.(matched, cards.length));
        });
    });

    // What the grid shows: the filtered, sorted view. Counts and WIP limits use `cardsByColumn` (every card).
    const shownByColumn = $derived(
        viewByColumn(cardsByColumn, {
            filter,
            search,
            text: searchText ?? defaultSearchText,
            compare,
        }),
    );

    const isCollapsed = (columnId: string) => collapsedColumns.includes(columnId);

    // A collapsed column shows no cards, so it does not count towards the board's height.
    const isEmptyColumn = (column: KanbanColumn) =>
        !isCollapsed(column.id) && (shownByColumn.get(column.id)?.length ?? 0) === 0;

    // ---- Rows: one band per lane (a single anonymous band without `lanes`) ----
    const hasLanes = $derived(!!lanes && lanes.length > 0);
    const laneOf = (card: KanbanCard) => (hasLanes ? (card.laneId ?? lanes![0].id) : "");

    /** Shown cards per (column, lane) cell group, in column order. */
    const cellCards = $derived(groupCells(shownByColumn, laneOf));

    /** The grid's rows and lane headers, flattened: `row` slots carry the global (data-row) index. */
    type Slot = BoardSlot<KanbanLane>;
    // A collapsed lane keeps its header and shows no card rows; a lane keeps at least one row so a card can be dropped
    // into it; without lanes a row exists for an empty column's message even when no column has a card to show.
    const slots = $derived(
        layoutSlots({
            lanes: hasLanes ? lanes! : [],
            columnIds: columns.map((c) => c.id),
            collapsedLanes,
            collapsedColumns,
            cells: cellCards,
            keepEmptyRow: !!labels.emptyColumn && columns.some(isEmptyColumn),
        }),
    );
    const rowSlots = $derived(
        slots.filter((x): x is Extract<Slot, { kind: "row" }> => x.kind === "row"),
    );
    const maxRows = $derived(rowSlots.length);

    const isLaneCollapsed = (laneId: string) => collapsedLanes.includes(laneId);
    /** Every card in a lane (unfiltered by collapse; the search/filter view still applies). */
    const laneCardCount = (laneId: string) => {
        let n = 0;
        for (const column of columns) n += cellCards.get(cellKey(column.id, laneId))?.length ?? 0;
        return n;
    };
    function toggleLane(lane: KanbanLane): void {
        collapsedLanes = isLaneCollapsed(lane.id)
            ? collapsedLanes.filter((id) => id !== lane.id)
            : [...collapsedLanes, lane.id];
    }

    function toggleCollapsed(column: KanbanColumn): void {
        collapsedColumns = isCollapsed(column.id)
            ? collapsedColumns.filter((id) => id !== column.id)
            : [...collapsedColumns, column.id];
    }

    // The roving cursor, clamped to the cells that exist now: a move can shrink
    // the board, and a cursor left on a vanished row would take the grid out of
    // the tab order altogether.
    const activeRow = $derived(Math.min(focusedRow, maxRows - 1));
    const activeCol = $derived(Math.min(focusedCol, columns.length - 1));

    function cardAt(colIndex: number, rowIndex: number): KanbanCard | undefined {
        const column = columns[colIndex];
        const slot = rowSlots[rowIndex];
        if (!column || !slot || isCollapsed(column.id)) return undefined;
        return cellCards.get(cellKey(column.id, slot.laneId))?.[slot.laneRow];
    }

    // ---- Windowing (virtualize) ----
    let scrollTop = $state(0);
    let scrollEl: HTMLDivElement | undefined = $state();
    // Row index → slot index, built once per layout so a render does not scan `slots` for every row.
    const slotIndexByRow = $derived.by(() => {
        const map = new Map<number, number>();
        slots.forEach((x, i) => {
            if (x.kind === "row") map.set(x.rowIndex, i);
        });
        return map;
    });
    const slotIndexOfRow = (rowIndex: number) => slotIndexByRow.get(rowIndex) ?? -1;
    type RenderItem =
        { kind: "spacer"; height: number; key: string } | { kind: "slot"; slot: Slot; key: string };
    /** What renders: the slots in view plus the roving tab stop's row (so the grid never leaves the tab order), with spacers for the gaps. */
    const renderItems = $derived(
        windowSlots(
            slots.length,
            () => slotIndexOfRow(activeRow),
            () => scrollTop,
            virtualize,
        ).map((item): RenderItem => {
            if (item.kind === "spacer") return item;
            const slot = slots[item.index];
            return {
                kind: "slot",
                slot,
                key: slot.kind === "lane" ? `lane:${slot.lane.id}` : `row:${slot.rowIndex}`,
            };
        }),
    );

    /** Bring a row into the scroll area (virtualized boards render only what is in view). */
    function revealRow(rowIndex: number): void {
        if (!virtualize) return;
        const slotIndex = slotIndexOfRow(rowIndex);
        if (slotIndex < 0) return;
        scrollTop = revealOffset(slotIndex, scrollTop, virtualize);
        if (scrollEl) scrollEl.scrollTop = scrollTop;
    }

    function announce(message: string | undefined): void {
        if (message) statusMessage = message;
    }

    // ---------------------------------------------------------------
    // Typed fields, inline editing, export
    // ---------------------------------------------------------------

    // Type defaults (format, compare, export value) resolved once per `fields` / `locale` change, never per card or keystroke.
    const resolvedFields = $derived(resolveFields(fields, locale));
    const isFieldEditable = (f: KanbanField, card: KanbanCard) =>
        !!onFieldEdit && !readonly && !card.locked && isEditableField(f);
    const fieldText = (f: ResolvedField, card: KanbanCard): string => fieldTextOf(f, card.values);

    /** The field being edited, if any: the draft is the editor's text. */
    let editing = $state<{
        cardId: string;
        fieldId: string;
        draft: Draft;
        invalid?: boolean;
        error?: string;
    } | null>(null);
    // One save at a time, so its answer always has a field to go back to (P89-T1b).
    let saving = $state<{ cardId: string; fieldId: string } | null>(null);
    /** What a field with no editor open says when its save failed (an undo). */
    let saveError = $state<{ cardId: string; fieldId: string; text: string } | null>(null);
    /** Accepted field edits, for Ctrl/Cmd+Z once there is no move left to undo. The consumer owns the data, so an undo is reported through `onFieldEdit`. */
    let history: EditHistory = EMPTY_HISTORY;

    /** Whether an edit has to wait for the save under way; says which one it waits for. */
    function waitsForSave(): boolean {
        if (!saving) return false;
        const { cardId, fieldId } = saving;
        const card = effectiveCards.find((x) => x.id === cardId);
        const f = resolvedFields.find((x) => x.id === fieldId);
        if (card && f) announce(labels.savingEdit?.(cardLabel(card), f.header));
        else if (card) announce(labels.savingTitle?.(cardLabel(card)));
        return true;
    }

    /**
     * Hands an edit to `onFieldEdit`. `saved` runs once the edit is certain, and then `after`, unless the person has moved on from
     * the editor while the save ran.
     */
    function report(
        card: KanbanCard,
        f: ResolvedField,
        value: unknown,
        previous: unknown,
        saved: () => void,
        after?: () => void,
    ): void {
        const at = { cardId: card.id, fieldId: f.id };
        saveError = null;
        const certain = handOverEdit(() => onFieldEdit?.({ ...at, value, previous }), {
            busy: (on) => (saving = on ? at : null),
            // Cleared first, so the same failure twice is announced twice.
            waiting: () => (statusMessage = labels.savingEdit?.(cardLabel(card), f.header) ?? ""),
            settle: (finish) => settle(".kanban-board-field-editor", finish, after),
            saved,
            refused: (reason) => {
                const text = saveErrorText(reason, labels.saveFailed?.(cardLabel(card), f.header));
                if (editing?.cardId === at.cardId && editing.fieldId === at.fieldId)
                    editing = { ...editing, error: text, invalid: true };
                else saveError = { ...at, text };
                announce(
                    text === reason
                        ? (labels.editRefused?.(cardLabel(card), f.header, text) ?? text)
                        : text,
                );
                warnMissingProp(
                    "KanbanBoard",
                    "messages.saveFailed",
                    text,
                    "A save failed and nothing says so.",
                );
            },
        });
        if (certain) after?.();
    }

    /** What a settled save does: nothing once the component is gone, and `after` only if the person is still in the editor. */
    function settle(editor: string, finish: () => void, after?: () => void): void {
        if (!rootEl) return;
        const inEditor = rootEl.querySelector(editor) === document.activeElement;
        finish();
        if (inEditor && !editing && !editingTitle) after?.();
    }

    /** A choice commits at once. A select has no read-only state, so one made during a save is put back. */
    function onSelectChange(event: Event): void {
        if (editing && waitsForSave())
            (event.currentTarget as HTMLSelectElement).value = String(editing.draft ?? "");
        else commitAndFocus();
    }

    /** A press on another control of this component leaves the editor; the edit is saved once its click has arrived (P89-T1c). */
    const press = createEditPress();
    $effect(() => {
        if (rootEl) return press.watch(rootEl);
    });

    /** Leaving the editor commits it. Chromium also sends a blur when the editor is removed, by when another field may be open. */
    function onEditorBlur(cardId: string, fieldId: string): void {
        press.left(() => {
            if (editing?.cardId === cardId && editing.fieldId === fieldId) commitFieldEdit();
        });
    }

    /** Typing in the editor answers its message. */
    function clearInvalid(): void {
        if (!editing || saving) return;
        editing.invalid = false;
        editing.error = undefined;
    }

    async function startFieldEdit(card: KanbanCard, f: ResolvedField): Promise<void> {
        if (!isFieldEditable(f, card) || waitsForSave()) return;
        saveError = null;
        closeMoveMenu(card.id, false);
        editing = { cardId: card.id, fieldId: f.id, draft: fieldDraft(f, card.values) };
        await tick();
        const editor = rootEl?.querySelector<HTMLInputElement>(".kanban-board-field-editor");
        editor?.focus({ preventScroll: true });
        if (
            editor &&
            "select" in editor &&
            editor.type !== "number" &&
            editor.type !== "date" &&
            editor.type !== "time"
        )
            editor.select();
    }

    /** Accept the edit and go back to the card. */
    function commitAndFocus(): void {
        if (!editing) return;
        const { cardId } = editing;
        commitFieldEdit(() => void focusCard(cardId));
    }

    /** Accept the edit, or refuse it (keeping the editor open) when the value does not fit the field's type. `after` runs once it is accepted or unchanged. */
    function commitFieldEdit(after?: () => void): void {
        if (waitsForSave()) return;
        if (!editing) return after?.();
        const { cardId, fieldId, draft } = editing;
        const card = effectiveCards.find((c) => c.id === cardId);
        const f = resolvedFields.find((x) => x.id === fieldId);
        if (!card || !f) {
            editing = null;
            return after?.();
        }
        const outcome = evaluateEdit(f, card.values, draft);
        if (outcome.invalid) {
            editing.invalid = true;
            announce(
                (outcome.message
                    ? labels.editRefused?.(cardLabel(card), f.header, outcome.message)
                    : undefined) ?? labels.editInvalid?.(cardLabel(card), f.header),
            );
            return;
        }
        if (!outcome.changed) {
            editing = null;
            return after?.();
        }
        const { value, previous, text } = outcome;
        report(
            card,
            f,
            value,
            previous,
            () => {
                editing = null;
                history = recordEdit(history, { ownerId: cardId, fieldId, value, previous });
                announce(labels.editAnnouncement?.(cardLabel(card), f.header, text));
            },
            after,
        );
    }

    /** Put an earlier field value back, or re-apply it, through `onFieldEdit`. */
    function stepHistory(direction: "undo" | "redo"): void {
        // Never over a later change (P80-T2): the field must still hold what the step left, and still be editable
        // (P98-T5), or the step is dropped.
        if (waitsForSave()) return;
        const stack = direction === "undo" ? history.undo : history.redo;
        const top = stack[stack.length - 1];
        if (!top) return;
        const card = effectiveCards.find((c) => c.id === top.ownerId);
        const f = resolvedFields.find((x) => x.id === top.fieldId);
        const now =
            card && f
                ? {
                      current: fieldValue(f, card.values),
                      equals: isFieldEditable(f, card) ? sameValue : () => false,
                  }
                : undefined;
        const step = direction === "undo" ? undoEdit(history, now) : redoEdit(history, now);
        if (step.skipped) {
            history = step.history;
            if (card && f) announce(labels.fieldUndoSkipped?.(cardLabel(card), f.header));
            return;
        }
        if (!step.record || !card || !f) return;
        const { fieldId, value, previous } = step.record;
        const restored = direction === "undo" ? previous : value;
        const replaced = direction === "undo" ? value : previous;
        const text =
            restored === null || restored === undefined
                ? ""
                : f.format
                  ? f.format(restored, { ...(card.values ?? {}), [fieldId]: restored })
                  : String(restored);
        report(card, f, restored, replaced, () => {
            // A step whose save failed is still there to try again.
            history = step.history;
            announce(
                (direction === "undo"
                    ? labels.fieldUndoAnnouncement
                    : labels.fieldRedoAnnouncement)?.(cardLabel(card), f.header, text),
            );
        });
    }

    // ---- In-place title editing (`onTitleEdit`) ----

    const isTitleEditable = (card: KanbanCard) =>
        !!onTitleEdit && !readonly && !card.locked && !card.href && !cardSnippet;
    let editingTitle = $state<{ cardId: string; draft: string; error?: string } | null>(null);
    /** What `saving` holds in place of a field's id while a title is saved. */
    const TITLE = "";

    async function startTitleEdit(card: KanbanCard): Promise<void> {
        if (!isTitleEditable(card) || waitsForSave()) return;
        closeMoveMenu(card.id, false);
        editingTitle = { cardId: card.id, draft: cardLabel(card) };
        await tick();
        const editor = rootEl?.querySelector<HTMLInputElement>(".kanban-board-title-editor");
        editor?.focus({ preventScroll: true });
        editor?.select();
    }

    function commitTitleEdit(refocus = true): void {
        if (!editingTitle || waitsForSave()) return;
        const { cardId, draft } = editingTitle;
        const card = effectiveCards.find((c) => c.id === cardId);
        const title = draft.trim();
        const after = refocus ? () => void focusCard(cardId) : undefined;
        const previous = card ? cardLabel(card) : title;
        if (title === "" || title === previous) {
            editingTitle = null;
            return after?.();
        }
        saveError = null;
        const certain = handOverEdit(() => onTitleEdit?.({ cardId, title, previous }), {
            busy: (on) => (saving = on ? { cardId, fieldId: TITLE } : null),
            waiting: () => (statusMessage = labels.savingTitle?.(previous) ?? ""),
            settle: (finish) => settle(".kanban-board-title-editor", finish, after),
            saved: () => {
                editingTitle = null;
                announce(labels.titleEditAnnouncement?.(previous, title));
            },
            refused: (reason) => {
                const text = saveErrorText(reason, labels.saveTitleFailed?.(previous));
                if (editingTitle?.cardId === cardId) editingTitle.error = text;
                announce(text);
                warnMissingProp(
                    "KanbanBoard",
                    "messages.saveTitleFailed",
                    text,
                    "A save failed and nothing says so.",
                );
            },
        });
        if (certain) after?.();
    }

    function onTitleEditorKeydown(event: KeyboardEvent): void {
        event.stopPropagation();
        if (event.isComposing || event.keyCode === 229) return;
        if (event.key === "Enter") {
            event.preventDefault();
            commitTitleEdit();
        } else if (event.key === "Escape") {
            event.preventDefault();
            if (waitsForSave()) return;
            const { cardId } = editingTitle ?? { cardId: "" };
            editingTitle = null;
            if (cardId) void focusCard(cardId);
        }
    }

    function cancelFieldEdit(): void {
        // A save under way cannot be called back, so its editor waits for the answer.
        if (!editing || waitsForSave()) return;
        const { cardId } = editing;
        editing = null;
        void focusCard(cardId);
    }

    function onEditorKeydown(event: KeyboardEvent): void {
        // The editor owns its keys. While an IME composes, Enter and Escape belong to the IME: some browsers
        // report the confirming Enter with `isComposing` already false but keyCode 229.
        event.stopPropagation();
        if (event.isComposing || event.keyCode === 229) return;
        if (event.key === "Enter") {
            event.preventDefault();
            commitAndFocus();
        } else if (event.key === "Escape") {
            event.preventDefault();
            cancelFieldEdit();
        } else if (event.key === "Tab" && editing) {
            // Tab commits and moves to the card's next (Shift+Tab: previous) editable field; past the last, it moves on.
            const card = effectiveCards.find((c) => c.id === editing!.cardId);
            const next = card
                ? neighbourField(
                      resolvedFields.filter((x) => isFieldEditable(x, card)),
                      editing.fieldId,
                      event.shiftKey,
                  )
                : undefined;
            if (card && next) {
                event.preventDefault();
                commitFieldEdit(() => {
                    // Looked up again: it starts from what the save left, not from what it began with.
                    const now = effectiveCards.find((c) => c.id === card.id);
                    if (now) void startFieldEdit(now, next);
                });
            } else {
                commitFieldEdit();
            }
        }
    }

    const exportCards = $derived.by(() => {
        const out: KanbanCard[] = [];
        for (const column of columns)
            for (const card of shownByColumn.get(column.id) ?? [])
                if (exportScope !== "selected" || isSelected(card.id)) out.push(card);
        return out;
    });
    const exportFieldList = $derived(exportableFields(resolvedFields));
    const hasExportButtons = $derived(
        !!labels.exportHeaders &&
            !!(labels.copy || labels.exportCsv || labels.exportTsv || labels.exportExcel),
    );

    async function finishCopy(table: { headers: string[]; rows: unknown[][] }): Promise<void> {
        const text = toClipboardText(table);
        if (onCopy?.({ text, rowCount: table.rows.length }) === false) return;
        const ok = await copyToClipboard(text);
        const message = ok ? labels.copyAnnouncement?.(table.rows.length) : labels.copyFailed;
        announce(message);
    }

    function runExport(format: ExportFormat | "copy"): void {
        const h = labels.exportHeaders;
        if (!h) return;
        const headers = [h.title, h.column];
        if (hasLanes && h.lane) headers.push(h.lane);
        if (h.subtitle) headers.push(h.subtitle);
        if (h.badges) headers.push(h.badges);
        if (h.flag) headers.push(h.flag);
        for (const f of exportFieldList) headers.push(f.header);
        const columnTitle = new Map(columnsProp.map((c) => [c.id, c.title]));
        const laneTitle = new Map((lanes ?? []).map((l) => [l.id, l.title]));
        const rows = exportCards.map((card) => {
            const cells: unknown[] = [
                cardLabel(card),
                columnTitle.get(card.columnId) ?? card.columnId,
            ];
            if (hasLanes && h.lane) cells.push(laneTitle.get(laneOf(card)) ?? "");
            if (h.subtitle) cells.push(card.subtitle ?? null);
            if (h.badges) cells.push((card.badges ?? []).join("; "));
            if (h.flag) cells.push(card.flag ?? null);
            for (const f of exportFieldList) cells.push(exportFieldCell(f, card.values));
            return cells;
        });
        if (format === "copy") {
            void finishCopy({ headers, rows });
            return;
        }
        const filename = exportFilename(exportBase, format);
        const blob = exportBlob({ headers, rows }, format, { sheetName: exportBase });
        if (onExport?.({ format, filename, cardCount: rows.length, blob }) === false) return;
        downloadBlob(blob, filename);
        announce(labels.exportAnnouncement?.(format, rows.length, filename));
    }

    // ---------------------------------------------------------------
    // Move menu (keyboard + pointer share this)
    // ---------------------------------------------------------------

    /** Choosing the card's own column is not a move: the menu just closes. */
    /** A move is refused by the consumer's `canMove`, or by the destination's hard limit. */
    function isRefused(
        card: KanbanCard,
        toColumn: KanbanColumn,
        extra = 0,
        toLaneId?: string,
    ): boolean {
        return isMoveRefused(card, toColumn, {
            lanes: hasLanes ? lanes! : [],
            laneOf,
            countIn: (id) => cardsByColumn.get(id)?.length ?? 0,
            extra,
            toLaneId,
            allowLaneChange,
            allowedColumns,
            canMove,
        });
    }

    /** The columns the move menu offers for `card`: its own, and the ones it may move to. */
    function moveTargets(card: KanbanCard): KanbanColumn[] {
        return moveTargetsFor(card, columns, allowedColumns);
    }

    /** Successful moves, newest last; one entry is one undo step (a group moves back together). */
    let undoStack = $state<{ cardId: string; fromColumnId: string; toColumnId: string }[][]>([]);

    function recordUndo(
        group: { cardId: string; fromColumnId: string; toColumnId: string }[],
    ): void {
        if (!undoable || group.length === 0) return;
        undoStack = pushUndo(undoStack, group);
    }

    /** Resolves true when the move went through (a synchronous `onMove`, or a promise that resolved). */
    async function runMove(
        card: KanbanCard,
        toColumn: KanbanColumn,
        toIndex?: number,
        toLaneId?: string,
        silent = false,
    ): Promise<boolean> {
        const fromColumnId = card.columnId;
        // Where it lands, in words (P81-T2): only when the drop named a place; an append has no position to report here.
        let position: number | undefined;
        let total: number | undefined;
        if (toIndex !== undefined) {
            const landing =
                (hasLanes && toLaneId !== undefined
                    ? cellCards.get(cellKey(toColumn.id, toLaneId))
                    : shownByColumn.get(toColumn.id)) ?? [];
            total = landing.length + (landing.some((c) => c.id === card.id) ? 0 : 1);
            position = Math.min(toIndex + 1, total);
        }
        const result =
            toLaneId !== undefined
                ? onMove?.(card.id, toColumn.id, toIndex, toLaneId)
                : toIndex === undefined
                  ? onMove?.(card.id, toColumn.id)
                  : onMove?.(card.id, toColumn.id, toIndex);
        if (!result || typeof (result as Promise<unknown>).then !== "function") {
            if (!silent)
                announce(
                    labels.moveAnnouncement?.(cardLabel(card), toColumn.title, position, total),
                );
            return true;
        }
        optimistic = { ...optimistic, [card.id]: toColumn.id };
        if (!silent) announce(labels.movePending?.(cardLabel(card), toColumn.title));
        try {
            await result;
            if (!silent)
                announce(
                    labels.moveAnnouncement?.(cardLabel(card), toColumn.title, position, total),
                );
            return true;
        } catch (error) {
            announce(labels.moveFailed?.(cardLabel(card), toColumn.title, error));
            onMoveError?.(card.id, toColumn.id, error);
            return false;
        } finally {
            const { [card.id]: _settled, ...rest } = optimistic;
            optimistic = rest;
            void fromColumnId;
        }
    }

    // ---- Selection: several cards move together ----
    const selectedSet = $derived(new Set(selected));
    const isSelected = (cardId: string) => selectedSet.has(cardId);

    function toggleSelected(cardId: string): void {
        selected = isSelected(cardId)
            ? selected.filter((id) => id !== cardId)
            : [...selected, cardId];
        onSelectionChange?.(selected);
    }

    function setSelection(next: string[]): void {
        selected = next;
        onSelectionChange?.(selected);
    }

    /** The cards that move when `card` moves: the whole selection when `card` is in it, else just `card`. */
    function movingGroup(card: KanbanCard): KanbanCard[] {
        return movingGroupFor(card, effectiveCards, selectedSet, selectable);
    }

    async function moveGroup(group: KanbanCard[], toColumn: KanbanColumn): Promise<void> {
        const moved: { cardId: string; fromColumnId: string; toColumnId: string }[] = [];
        // Decide who fits before any optimistic move changes the destination count.
        const admitted: KanbanCard[] = [];
        for (const member of group) {
            if (member.locked || isPending(member.id) || member.columnId === toColumn.id) continue;
            if (isRefused(member, toColumn, admitted.length)) {
                announce(labels.moveBlocked?.(cardLabel(member), toColumn.title));
                continue;
            }
            admitted.push(member);
        }
        const runs: Promise<boolean>[] = [];
        for (const member of admitted) {
            const from = member.columnId;
            runs.push(
                runMove(member, toColumn, undefined, undefined, true).then((ok) => {
                    if (ok)
                        moved.push({
                            cardId: member.id,
                            fromColumnId: from,
                            toColumnId: toColumn.id,
                        });
                    return ok;
                }),
            );
        }
        if (runs.length === 0) return;
        announce(labels.moveManyAnnouncement?.(runs.length, toColumn.title));
        setSelection([]);
        await Promise.all(runs);
        recordUndo(moved);
    }

    // ---- Undo ----
    async function undo(): Promise<void> {
        if (!undoable || readonly) return;
        while (undoStack.length > 0) {
            const group = undoStack[undoStack.length - 1];
            undoStack = undoStack.slice(0, -1);
            const live = group
                .map((m) => ({ m, card: effectiveCards.find((c) => c.id === m.cardId) }))
                .filter(
                    (x): x is { m: (typeof group)[number]; card: KanbanCard } =>
                        !!x.card && x.card.columnId === x.m.toColumnId && !x.card.locked,
                );
            if (live.length === 0) continue; // nothing of this step is where it was left: try the one before
            for (const { m, card } of live) {
                const back = columns.find((c) => c.id === m.fromColumnId);
                if (back) await runMove(card, back, undefined, undefined, true);
            }
            if (live.length === 1) {
                const back = columns.find((c) => c.id === live[0].m.fromColumnId);
                announce(labels.undoAnnouncement?.(cardLabel(live[0].card), back?.title ?? ""));
            } else {
                announce(labels.undoManyAnnouncement?.(live.length));
            }
            return;
        }
    }

    function moveCard(
        card: KanbanCard,
        toColumn: KanbanColumn,
        toIndex?: number,
        toLaneId?: string,
    ): void {
        if (readonly || card.locked || isPending(card.id)) return;
        const group = movingGroup(card);
        if (group.length > 1) {
            void moveGroup(group, toColumn);
            closeMoveMenu(card.id);
            return;
        }
        if (isRefused(card, toColumn, 0, toLaneId)) {
            announce(labels.moveBlocked?.(cardLabel(card), toColumn.title));
            closeMoveMenu(card.id);
            return;
        }
        if (
            toColumn.id !== card.columnId ||
            (toLaneId !== undefined && toLaneId !== laneOf(card))
        ) {
            const from = card.columnId;
            void runMove(card, toColumn, toIndex, toLaneId).then((ok) => {
                if (ok && toColumn.id !== from)
                    recordUndo([{ cardId: card.id, fromColumnId: from, toColumnId: toColumn.id }]);
            });
        }
        closeMoveMenu(card.id);
    }

    async function openMoveMenu(card: KanbanCard): Promise<void> {
        if (readonly || card.locked) return;
        openCardId = card.id;
        const currentIndex = moveTargets(card).findIndex((c) => c.id === card.columnId);
        moveActiveIndex = currentIndex >= 0 ? currentIndex : 0;
        await tick();
        moveListEl?.focus({ preventScroll: true });
    }

    function closeMoveMenu(cardId: string, refocus = true): void {
        if (openCardId === null) return;
        openCardId = null;
        moveActiveIndex = -1;
        if (refocus) void focusCard(cardId);
    }

    /**
     * Focus a card wherever it is after the next render — after a move the
     * consumer's `cards` has put it in another column. The roving cursor
     * follows it there, and focus lands on its move button, or on its cell
     * when there is no button.
     */
    async function focusCard(cardId: string): Promise<void> {
        await tick();
        const cell = Array.from(rootEl?.querySelectorAll<HTMLElement>("[data-card-id]") ?? []).find(
            (el) => el.dataset.cardId === cardId,
        );
        if (!cell) return;
        focusedRow = Number(cell.dataset.row);
        focusedCol = Number(cell.dataset.col);
        await tick();
        const target = cell.querySelector<HTMLElement>(".kanban-board-move-button") ?? cell;
        target.focus({ preventScroll: true });
    }

    // ---------------------------------------------------------------
    // Pointer drag-and-drop (supplementary, never the only path)
    // ---------------------------------------------------------------

    let draggingCardId: string | null = null;
    let draggingColumnId: string | null = null;

    function onCardDragStart(card: KanbanCard, event: DragEvent): void {
        if (card.locked) {
            event.preventDefault();
            return;
        }
        draggingCardId = card.id;
        event.dataTransfer?.setData("text/plain", card.id);
        draggingGroup = movingGroup(card).map((c) => c.id);
        if (dragPreviewText && event.dataTransfer?.setDragImage && rootEl) {
            const preview = document.createElement("div");
            preview.className = "kanban-board-drag-preview";
            preview.textContent = dragPreviewText(movingGroup(card));
            preview.style.position = "absolute";
            preview.style.top = "-1000px";
            rootEl.appendChild(preview);
            event.dataTransfer.setDragImage(preview, 0, 0);
            setTimeout(() => preview.remove(), 0);
        }
    }

    /** The ids being dragged (the card, or the whole selection), for `data-dragging`. */
    let draggingGroup = $state<string[]>([]);

    /** The cell a dragged card is over, for `data-drop-target` styling. */
    let dropTarget = $state<string | null>(null);

    /** Whether the cell a dragged card is over would refuse it (`canMove`, `allowedColumns`, a strict WIP limit): the live "can't drop here" cue. */
    let dropBlocked = $state(false);

    function onColumnDragOver(
        event: DragEvent,
        column: KanbanColumn,
        rowIndex: number,
        colIndex: number,
    ): void {
        if (!draggingCardId || readonly) return;
        // Scroll a container the card is held near the edge of: WebKit and Firefox do not (P81-T4, spec §17).
        edgeScroll(event, scrollEl);
        const card = cards.find((c) => c.id === draggingCardId);
        const slot = rowSlots[rowIndex];
        const blocked =
            !!card &&
            isRefused(
                card,
                column,
                Math.max(0, draggingGroup.length - 1),
                hasLanes && slot ? slot.laneId : undefined,
            );
        dropBlocked = blocked;
        dropTarget = `${rowIndex}-${colIndex}`;
        // A refused drop is not a drop target: leaving dragover un-prevented makes the browser show its "not allowed" cursor.
        if (blocked) {
            if (event.dataTransfer) event.dataTransfer.dropEffect = "none";
            return;
        }
        event.preventDefault();
        if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
    }

    function onColumnDrop(column: KanbanColumn, rowIndex: number, event: DragEvent): void {
        event.preventDefault();
        const cardId = draggingCardId ?? event.dataTransfer?.getData("text/plain");
        draggingCardId = null;
        draggingGroup = [];
        dropTarget = null;
        dropBlocked = false;
        if (readonly) return;
        const card = cards.find((c) => c.id === cardId);
        if (!card) return;
        const slot = rowSlots[rowIndex];
        const dropLane = hasLanes && slot ? slot.laneId : undefined;
        const shown =
            (slot
                ? cellCards.get(cellKey(column.id, slot.laneId))
                : shownByColumn.get(column.id)) ?? [];
        // A collapsed column shows no cards, so a drop there names no place: it joins the end (P81-T3).
        const overCard = isCollapsed(column.id)
            ? undefined
            : slot
              ? shown[slot.laneRow]
              : shown[rowIndex];
        const dropIndex = slot ? slot.laneRow : rowIndex;
        if (
            card.columnId === column.id &&
            hasLanes &&
            dropLane !== undefined &&
            dropLane !== laneOf(card)
        ) {
            // Dropped into another lane of its own column: only the lane changes.
            moveCard(card, column, undefined, dropLane);
            return;
        }
        if (card.columnId === column.id) {
            // Dropped on another card of its own column: reorder to that position.
            const from = shown.findIndex((c) => c.id === card.id);
            if (overCard && from >= 0 && from !== dropIndex) {
                onReorder?.(card.id, dropIndex);
                announce(
                    labels.reorderAnnouncement?.(cardLabel(card), dropIndex + 1, shown.length),
                );
            }
            return;
        }
        moveCard(card, column, overCard ? dropIndex : undefined, dropLane);
    }

    function onCardDragEnd(): void {
        draggingGroup = [];
        dropTarget = null;
        dropBlocked = false;
    }

    // ---- Column reordering ----
    function moveColumnTo(columnId: string, toIndex: number): boolean {
        const moved = reorderColumns(
            columns.map((c) => c.id),
            columnId,
            toIndex,
        );
        if (!moved) return false;
        const { ids, to } = moved;
        columnOrder = ids;
        onColumnOrderChange?.(ids);
        const column = columnsProp.find((c) => c.id === columnId);
        if (column) announce(labels.columnMoveAnnouncement?.(column.title, to + 1, ids.length));
        return true;
    }

    function onHeaderDrop(targetId: string, event: DragEvent): void {
        event.preventDefault();
        const id = draggingColumnId;
        draggingColumnId = null;
        if (!id || id === targetId) return;
        const to = columns.findIndex((c) => c.id === targetId);
        if (to >= 0) moveColumnTo(id, to);
    }

    // ---------------------------------------------------------------
    // Roving-tabindex grid keyboard navigation (WAI-ARIA APG Grid pattern)
    // ---------------------------------------------------------------

    async function focusActiveCell(): Promise<void> {
        await tick();
        rootEl
            ?.querySelector<HTMLElement>('.kanban-table-td[tabindex="0"]')
            ?.focus({ preventScroll: true });
    }

    /** The cursor follows focus however it arrives — a click, or a consumer's own focus(). */
    function onGridFocusin(event: FocusEvent): void {
        const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        focusedRow = Number(cell.dataset.row);
        focusedCol = Number(cell.dataset.col);
    }

    const TYPEAHEAD_WINDOW_MS = 700;
    let typeahead: TypeaheadState = { prefix: "", at: 0 };

    function moveFocus(row: number, col: number): void {
        focusedCol = Math.min(Math.max(col, 0), columns.length - 1);
        focusedRow = Math.min(Math.max(row, 0), maxRows - 1);
        revealRow(focusedRow);
        void focusActiveCell();
    }

    function reorderCard(delta: 1 | -1): void {
        if (readonly) return;
        const card = cardAt(activeCol, activeRow);
        if (!card || card.locked) return;
        const slot = rowSlots[activeRow];
        const total =
            (slot
                ? cellCards.get(cellKey(card.columnId, slot.laneId))
                : shownByColumn.get(card.columnId)
            )?.length ?? 0;
        const laneRow = slot ? slot.laneRow : activeRow;
        const toIndex = laneRow + delta;
        if (toIndex < 0 || toIndex >= total) return;
        onReorder?.(card.id, toIndex);
        announce(labels.reorderAnnouncement?.(cardLabel(card), toIndex + 1, total));
        void focusCard(card.id);
    }

    function onGridKeydown(event: KeyboardEvent): void {
        const target = event.target as HTMLElement;
        // The open move menu owns its own keys; letting them bubble here moved the
        // grid cursor (and focus) out of the menu, and Enter reopened it after a move.
        if (target.closest(".kanban-board-move-list")) return;
        if (target.closest(".kanban-board-field-editor")) return;
        const cell = target.closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        const ctrlOrMeta = event.ctrlKey || event.metaKey;
        // The horizontal arrows are visual: in a right-to-left layout the next column is on the left, so ArrowLeft goes forward.
        const key = logicalKey(event.key, isRtl(cell));
        // Ctrl/Cmd+Z undoes the last move while there is one (`undoable`), then the last field edit; Ctrl/Cmd+Shift+Z and Ctrl+Y redo field edits.
        const historyAction = onFieldEdit && !readonly ? historyKey(event) : null;
        if (
            undoable &&
            ctrlOrMeta &&
            !event.altKey &&
            !event.shiftKey &&
            (event.key === "z" || event.key === "Z") &&
            undoStack.length > 0
        ) {
            event.preventDefault();
            void undo();
            return;
        }
        if (historyAction) {
            event.preventDefault();
            stepHistory(historyAction);
            return;
        }
        if (
            undoable &&
            ctrlOrMeta &&
            !event.altKey &&
            !event.shiftKey &&
            (event.key === "z" || event.key === "Z")
        ) {
            event.preventDefault();
            void undo();
            return;
        }
        if (
            movableColumns &&
            event.altKey &&
            event.shiftKey &&
            (key === "ArrowLeft" || key === "ArrowRight")
        ) {
            // Alt+Shift+ArrowLeft/Right: move this cell's column (the keyboard twin of dragging its header).
            event.preventDefault();
            const column = columns[activeCol];
            const to = activeCol + (key === "ArrowLeft" ? -1 : 1);
            if (column && moveColumnTo(column.id, to)) {
                focusedCol = to;
                void focusActiveCell();
            }
            return;
        }
        if (event.altKey && (key === "ArrowLeft" || key === "ArrowRight")) {
            // Alt+ArrowLeft/Right: move the card to the neighbouring column (the keyboard twin of dragging it there).
            event.preventDefault();
            const card = cardAt(activeCol, activeRow);
            const destination = columns[activeCol + (key === "ArrowLeft" ? -1 : 1)];
            if (card && destination) moveCard(card, destination);
            return;
        }
        if (event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
            event.preventDefault();
            reorderCard(event.key === "ArrowUp" ? -1 : 1);
            return;
        }
        // Type-ahead in the focused column: letters typed in quick succession move to the next card whose label starts with them.
        // A lone "x" stays the select shortcut when cards are selectable; it joins a prefix already in progress.
        if (isTypeaheadKey(event)) {
            const now = Date.now();
            const continuing = typeahead.prefix !== "" && now - typeahead.at <= TYPEAHEAD_WINDOW_MS;
            const isSelectKey = selectable && (event.key === "x" || event.key === "X");
            if (continuing || !isSelectKey) {
                const state = nextTypeaheadState(typeahead, event.key, now, TYPEAHEAD_WINDOW_MS);
                const labelsInColumn = Array.from({ length: maxRows }, (_, row) => {
                    const card = cardAt(activeCol, row);
                    return card ? cardLabel(card) : "";
                });
                const hit = findTypeaheadMatch(labelsInColumn, activeRow, state.prefix);
                if (hit !== -1) {
                    typeahead = state;
                    event.preventDefault();
                    moveFocus(hit, activeCol);
                    return;
                }
            }
        }
        if (
            selectable &&
            !ctrlOrMeta &&
            !event.altKey &&
            (event.key === "x" || event.key === "X")
        ) {
            const card = cardAt(activeCol, activeRow);
            if (card && !readonly) {
                event.preventDefault();
                toggleSelected(card.id);
            }
            return;
        }
        if (event.key === "F2" && onTitleEdit) {
            // F2 with title editing on: rename the card (its fields are edited by clicking them or Tab from the title).
            const card = cardAt(activeCol, activeRow);
            if (card && isTitleEditable(card)) {
                event.preventDefault();
                void startTitleEdit(card);
                return;
            }
        }
        if (event.key === "F2" && onFieldEdit) {
            // F2: edit the card's first editable field (the keyboard twin of clicking its value).
            const card = cardAt(activeCol, activeRow);
            const first = card ? resolvedFields.find((f) => isFieldEditable(f, card)) : undefined;
            if (card && first) {
                event.preventDefault();
                void startFieldEdit(card, first);
            }
            return;
        }
        const move = gridMove(
            event,
            { row: activeRow, col: activeCol },
            {
                firstRow: 0,
                lastRow: maxRows - 1,
                lastCol: columns.length - 1,
                pageStep: pageStepFor(virtualize),
                homeEnd: "column",
                rtl: isRtl(cell),
            },
        );
        if (move) {
            event.preventDefault();
            moveFocus(move.row, move.col);
            return;
        }
        switch (key) {
            case "Enter":
            case " ": {
                event.preventDefault();
                const card = cardAt(activeCol, activeRow);
                if (card) void openMoveMenu(card);
                break;
            }
        }
    }
</script>

{#snippet titleText(
    card: KanbanCard,
)}{#if searching}{#each highlightSegments(cardLabel(card), search) as part, i (i)}{#if part.match}<Mark
                    class="kanban-board-match">{part.text}</Mark
                >{:else}{part.text}{/if}{/each}{:else}{cardLabel(card)}{/if}{/snippet}

<div
    bind:this={rootEl}
    class={`kanban-board ${className}`.trim()}
    data-readonly={readonly ? "" : undefined}
    data-field-layout={fieldLayout === "compact" ? "compact" : undefined}
    {...restProps}
>
    {#if labels.search}
        {#if showSearchLabel}<label
                class="kanban-board-search-label"
                for={`${baseId}-search`}>{labels.search}</label
            >{/if}
        <SearchInput
            id={`${baseId}-search`}
            class="kanban-board-search"
            label={labels.search}
            bind:value={search}
            onkeydown={(e: KeyboardEvent) => {
                if (e.key === "Escape" && search !== "") {
                    e.preventDefault();
                    search = "";
                }
            }}
        />
    {/if}
    {#if hasExportButtons}
        <div
            class="kanban-board-export"
            role="group"
            aria-label={labels.export}
        >
            {#if labels.copy}
                <button
                    type="button"
                    class="kanban-board-export-button"
                    data-kanban-export-format="copy"
                    disabled={exportCards.length === 0}
                    onclick={() => runExport("copy")}>{labels.copy}</button
                >
            {/if}
            {#if labels.exportCsv}
                <button
                    type="button"
                    class="kanban-board-export-button"
                    data-kanban-export-format="csv"
                    disabled={exportCards.length === 0}
                    onclick={() => runExport("csv")}>{labels.exportCsv}</button
                >
            {/if}
            {#if labels.exportTsv}
                <button
                    type="button"
                    class="kanban-board-export-button"
                    data-kanban-export-format="tsv"
                    disabled={exportCards.length === 0}
                    onclick={() => runExport("tsv")}>{labels.exportTsv}</button
                >
            {/if}
            {#if labels.exportExcel}
                <button
                    type="button"
                    class="kanban-board-export-button"
                    data-kanban-export-format="xlsx"
                    disabled={exportCards.length === 0}
                    onclick={() => runExport("xlsx")}>{labels.exportExcel}</button
                >
            {/if}
        </div>
    {/if}
    {#if undoable && labels.undo && !readonly}
        <button
            type="button"
            class="kanban-board-undo-button"
            disabled={undoStack.length === 0}
            onclick={() => void undo()}>{labels.undo}</button
        >
    {/if}
    <!-- The scroll area is structural: a virtualized board renders only the rows in view inside it. -->
    <div
        bind:this={scrollEl}
        class={virtualize ? "kanban-board-scroll" : "kanban-board-body"}
        style={virtualize ? `height:${virtualize.height}px;overflow:auto` : undefined}
        onscroll={virtualize
            ? (e) => (scrollTop = (e.currentTarget as HTMLElement).scrollTop)
            : undefined}
    >
        <KanbanTable
            {label}
            {caption}
            data-consumer-keys="true"
            onkeydown={onGridKeydown}
            onfocusin={onGridFocusin}
            aria-multiselectable={selectable ? "true" : undefined}
            aria-rowcount={virtualize ? slots.length + 1 : undefined}
        >
            <KanbanTableHead>
                <KanbanTableRow>
                    {#each columns as column (column.id)}
                        {@const count = cardsByColumn.get(column.id)?.length ?? 0}
                        {@const overLimit = column.wipLimit != null && count > column.wipLimit}
                        <KanbanTableTH
                            draggable={movableColumns ? "true" : undefined}
                            ondragstart={movableColumns
                                ? (e: DragEvent) => {
                                      draggingColumnId = column.id;
                                      e.dataTransfer?.setData("text/plain", column.id);
                                  }
                                : undefined}
                            ondragover={movableColumns
                                ? (e: DragEvent) => {
                                      if (draggingColumnId) e.preventDefault();
                                  }
                                : undefined}
                            ondrop={movableColumns
                                ? (e: DragEvent) => onHeaderDrop(column.id, e)
                                : undefined}
                            data-over-limit={overLimit ? "" : undefined}
                            data-hidden-count={count - (shownByColumn.get(column.id)?.length ?? 0) >
                            0
                                ? count - (shownByColumn.get(column.id)?.length ?? 0)
                                : undefined}
                            data-collapsed={isCollapsed(column.id) ? "" : undefined}
                            data-flag={column.flag}
                            data-accent={column.accent}
                        >
                            {#if labels.collapseColumn}
                                <button
                                    type="button"
                                    class="kanban-board-collapse-button"
                                    aria-expanded={!isCollapsed(column.id)}
                                    aria-label={labels.collapseColumn(
                                        column,
                                        isCollapsed(column.id),
                                    )}
                                    onclick={() => toggleCollapsed(column)}
                                    >{isCollapsed(column.id) ? "▸" : "▾"}</button
                                >
                            {/if}
                            {column.title}
                            {#if column.flag}
                                <span class="kanban-board-column-flag">{column.flag}</span>
                            {/if}
                            {#if columnHeader}
                                {@render columnHeader({
                                    column,
                                    cards: cardsByColumn.get(column.id) ?? [],
                                    count,
                                })}
                            {/if}
                            {#if labels.cardCount}
                                <span class="kanban-board-count">{labels.cardCount(count)}</span>
                            {/if}
                            {#if overLimit && labels.overLimit}
                                <span class="kanban-board-wip-warning"
                                    >{labels.overLimit(count, column.wipLimit ?? 0)}</span
                                >
                            {/if}
                            {#if labels.addCard && !readonly}
                                <button
                                    type="button"
                                    class="kanban-board-add-button"
                                    aria-label={labels.addCard(column)}
                                    onclick={() => onAddCard?.(column.id)}>+</button
                                >
                            {/if}
                        </KanbanTableTH>
                    {/each}
                </KanbanTableRow>
            </KanbanTableHead>
            <KanbanTableBody>
                {#each renderItems as item (item.key)}
                    {#if item.kind === "spacer"}
                        <tr
                            class="kanban-board-spacer"
                            aria-hidden="true"
                            style={`height:${item.height}px`}><td colspan={columns.length}></td></tr
                        >
                    {:else}
                        {@const slot = item.slot}
                        {#if slot.kind === "lane"}
                            <KanbanTableRow data-lane-row>
                                <th
                                    class="kanban-board-lane"
                                    scope="rowgroup"
                                    colspan={columns.length}
                                    data-lane-id={slot.lane.id}
                                    data-collapsed={isLaneCollapsed(slot.lane.id) ? "" : undefined}
                                >
                                    {#if labels.collapseLane}
                                        <button
                                            type="button"
                                            class="kanban-board-lane-toggle"
                                            aria-expanded={!isLaneCollapsed(slot.lane.id)}
                                            aria-label={labels.collapseLane(
                                                slot.lane,
                                                isLaneCollapsed(slot.lane.id),
                                            )}
                                            onclick={() => toggleLane(slot.lane)}
                                            >{isLaneCollapsed(slot.lane.id) ? "▸" : "▾"}</button
                                        >
                                    {/if}
                                    <span class="kanban-board-lane-title">{slot.lane.title}</span>
                                    {#if labels.laneCount}
                                        <span class="kanban-board-lane-count"
                                            >{labels.laneCount(
                                                slot.lane,
                                                laneCardCount(slot.lane.id),
                                            )}</span
                                        >
                                    {/if}
                                </th>
                            </KanbanTableRow>
                        {:else}
                            {@const rowIndex = slot.rowIndex}
                            <KanbanTableRow
                                aria-rowindex={virtualize
                                    ? slotIndexOfRow(rowIndex) + 2
                                    : undefined}
                                data-lane-id={hasLanes ? slot.laneId : undefined}
                            >
                                {#each columns as column, colIndex (column.id)}
                                    {@const card = cardAt(colIndex, rowIndex)}
                                    <KanbanTableTD
                                        data-row={rowIndex}
                                        data-selected={card && selectable && isSelected(card.id)
                                            ? ""
                                            : undefined}
                                        aria-selected={card && selectable && isSelected(card.id)
                                            ? "true"
                                            : undefined}
                                        data-dragging={card && draggingGroup.includes(card.id)
                                            ? ""
                                            : undefined}
                                        onclick={selectable
                                            ? (e: MouseEvent) => {
                                                  if (
                                                      (e.ctrlKey || e.metaKey) &&
                                                      card &&
                                                      !readonly
                                                  ) {
                                                      e.preventDefault();
                                                      toggleSelected(card.id);
                                                  }
                                              }
                                            : undefined}
                                        data-col={colIndex}
                                        data-card-id={card?.id}
                                        data-locked={card?.locked ? "" : undefined}
                                        data-pending={card && isPending(card.id) ? "" : undefined}
                                        aria-busy={card && isPending(card.id) ? "true" : undefined}
                                        data-flag={card?.flag}
                                        data-accent={column.accent}
                                        data-empty={!card &&
                                        !hasLanes &&
                                        rowIndex === 0 &&
                                        labels.emptyColumn &&
                                        isEmptyColumn(column)
                                            ? ""
                                            : undefined}
                                        aria-describedby={card?.flag
                                            ? `${baseId}-flag-${card.id}`
                                            : undefined}
                                        {...card ? (cardAttrs?.(card) ?? {}) : {}}
                                        data-collapsed={isCollapsed(column.id) ? "" : undefined}
                                        active={activeRow === rowIndex && activeCol === colIndex}
                                        data-drop-target={dropTarget ===
                                            `${rowIndex}-${colIndex}` && !dropBlocked
                                            ? ""
                                            : undefined}
                                        data-drop-blocked={dropTarget ===
                                            `${rowIndex}-${colIndex}` && dropBlocked
                                            ? ""
                                            : undefined}
                                        ondragover={(e: DragEvent) =>
                                            onColumnDragOver(e, column, rowIndex, colIndex)}
                                        ondragleave={() => {
                                            dropTarget = null;
                                            dropBlocked = false;
                                        }}
                                        ondrop={(e: DragEvent) => onColumnDrop(column, rowIndex, e)}
                                    >
                                        {#if card}
                                            <!-- The card title is a supplementary pointer-drag handle inside
                                     an already-interactive gridcell (role comes from the parent
                                     KanbanTableTD); dragstart here is one of two equally-real move
                                     paths, not the accessible one — see the move-button/listbox
                                     below for that. No separate role fits a drag handle that isn't
                                     itself a widget. -->
                                            <!-- svelte-ignore a11y_no_static_element_interactions -->
                                            <span
                                                class="kanban-board-card-title"
                                                draggable={readonly ||
                                                card.locked ||
                                                card.draggable === false ||
                                                editingTitle?.cardId === card.id
                                                    ? undefined
                                                    : "true"}
                                                ondragstart={(e: DragEvent) =>
                                                    onCardDragStart(card, e)}
                                                ondragend={onCardDragEnd}
                                                ondblclick={() => void startTitleEdit(card)}
                                            >
                                                {#if editingTitle?.cardId === card.id}
                                                    <input
                                                        class="kanban-board-title-editor"
                                                        type="text"
                                                        aria-label={labels.titleEditor
                                                            ? labels.titleEditor(cardLabel(card))
                                                            : cardLabel(card)}
                                                        aria-invalid={editingTitle.error
                                                            ? "true"
                                                            : undefined}
                                                        aria-describedby={editingTitle.error
                                                            ? `${baseId}-title-error`
                                                            : undefined}
                                                        aria-busy={saving?.cardId === card.id &&
                                                        saving.fieldId === TITLE
                                                            ? "true"
                                                            : undefined}
                                                        readonly={!!saving}
                                                        bind:value={editingTitle.draft}
                                                        oninput={() => {
                                                            if (editingTitle)
                                                                editingTitle.error = undefined;
                                                        }}
                                                        onkeydown={onTitleEditorKeydown}
                                                        onblur={() =>
                                                            press.left(() =>
                                                                commitTitleEdit(false),
                                                            )}
                                                    />
                                                    {#if editingTitle.error}
                                                        <span
                                                            class="kanban-board-title-error"
                                                            id={`${baseId}-title-error`}
                                                            >{editingTitle.error}</span
                                                        >
                                                    {/if}
                                                {:else if cardSnippet}
                                                    {@render cardSnippet({
                                                        card,
                                                        label: cardLabel(card),
                                                        column,
                                                        pending: isPending(card.id),
                                                    })}
                                                {:else if card.href}
                                                    <a
                                                        class="kanban-board-card-link"
                                                        href={card.href}
                                                        >{@render titleText(card)}</a
                                                    >
                                                {:else}
                                                    {@render titleText(card)}
                                                {/if}
                                            </span>
                                            {#if !cardSnippet}
                                                {#if card.subtitle}
                                                    <span class="kanban-board-card-subtitle"
                                                        >{card.subtitle}</span
                                                    >
                                                {/if}
                                                {#if card.badges?.length}
                                                    <span class="kanban-board-card-badges">
                                                        {#each card.badges as badge (badge)}
                                                            <span class="kanban-board-card-badge"
                                                                >{badge}</span
                                                            >
                                                        {/each}
                                                    </span>
                                                {/if}
                                                {#if resolvedFields.length > 0}
                                                    <span class="kanban-board-card-fields">
                                                        {#each resolvedFields as f (f.id)}
                                                            {@const text = fieldText(f, card)}
                                                            {@const editable = isFieldEditable(
                                                                f,
                                                                card,
                                                            )}
                                                            {@const nameId = `${baseId}-fn-${card.id}-${f.id}`}
                                                            {@const valueId = `${baseId}-fv-${card.id}-${f.id}`}
                                                            {#if editing && editing.cardId === card.id && editing.fieldId === f.id}
                                                                <span
                                                                    class="kanban-board-card-field"
                                                                    data-field={f.id}
                                                                    aria-busy={saving?.cardId ===
                                                                        card.id &&
                                                                    saving.fieldId === f.id
                                                                        ? "true"
                                                                        : undefined}
                                                                    data-editing=""
                                                                >
                                                                    <span
                                                                        class="kanban-board-card-field-name"
                                                                        id={nameId}>{f.header}</span
                                                                    >
                                                                    {#if editorKind(f) === "select" || editorKind(f) === "radio"}
                                                                        <select
                                                                            class="kanban-board-field-editor"
                                                                            aria-label={f.editLabel ??
                                                                                f.header}
                                                                            aria-invalid={editing.invalid
                                                                                ? "true"
                                                                                : undefined}
                                                                            oninput={clearInvalid}
                                                                            aria-describedby={editing.error
                                                                                ? `${baseId}-field-error`
                                                                                : undefined}
                                                                            aria-disabled={saving
                                                                                ? "true"
                                                                                : undefined}
                                                                            bind:value={
                                                                                () =>
                                                                                    editing?.draft,
                                                                                (draft) => {
                                                                                    if (
                                                                                        editing &&
                                                                                        !saving
                                                                                    )
                                                                                        editing.draft =
                                                                                            draft ??
                                                                                            null;
                                                                                }
                                                                            }
                                                                            onkeydown={onEditorKeydown}
                                                                            onchange={onSelectChange}
                                                                            onblur={() =>
                                                                                onEditorBlur(
                                                                                    card.id,
                                                                                    f.id,
                                                                                )}
                                                                        >
                                                                            <option value=""
                                                                            ></option>
                                                                            {#each f.options ?? [] as option (option.id)}
                                                                                <option
                                                                                    value={option.id}
                                                                                    disabled={option.disabled}
                                                                                    >{option.label}</option
                                                                                >
                                                                            {/each}
                                                                        </select>
                                                                    {:else}
                                                                        <input
                                                                            class="kanban-board-field-editor"
                                                                            aria-describedby={editing.error
                                                                                ? `${baseId}-field-error`
                                                                                : undefined}
                                                                            readonly={!!saving}
                                                                            aria-invalid={editing.invalid
                                                                                ? "true"
                                                                                : undefined}
                                                                            oninput={clearInvalid}
                                                                            aria-label={f.editLabel ??
                                                                                f.header}
                                                                            type={editorKind(f) ===
                                                                            "number"
                                                                                ? "number"
                                                                                : editorKind(f) ===
                                                                                    "date"
                                                                                  ? "date"
                                                                                  : editorKind(
                                                                                          f,
                                                                                      ) === "time"
                                                                                    ? "time"
                                                                                    : "text"}
                                                                            inputmode={editorKind(
                                                                                f,
                                                                            ) === "number"
                                                                                ? "decimal"
                                                                                : undefined}
                                                                            bind:value={
                                                                                editing.draft
                                                                            }
                                                                            onkeydown={onEditorKeydown}
                                                                            onblur={() =>
                                                                                onEditorBlur(
                                                                                    card.id,
                                                                                    f.id,
                                                                                )}
                                                                        />
                                                                    {/if}
                                                                    {#if editing.error}
                                                                        <span
                                                                            class="kanban-board-field-error"
                                                                            id={`${baseId}-field-error`}
                                                                            >{editing.error}</span
                                                                        >
                                                                    {/if}
                                                                </span>
                                                            {:else if text !== "" || editable}
                                                                <span
                                                                    class="kanban-board-card-field"
                                                                    data-field={f.id}
                                                                    aria-busy={saving?.cardId ===
                                                                        card.id &&
                                                                    saving.fieldId === f.id
                                                                        ? "true"
                                                                        : undefined}
                                                                    data-type={f.type ?? "text"}
                                                                >
                                                                    <span
                                                                        class="kanban-board-card-field-name"
                                                                        id={nameId}>{f.header}</span
                                                                    >
                                                                    {#if editable}
                                                                        <button
                                                                            type="button"
                                                                            class="kanban-board-field-button"
                                                                            id={valueId}
                                                                            tabindex="-1"
                                                                            aria-labelledby={`${nameId} ${valueId}`}
                                                                            onclick={() =>
                                                                                void startFieldEdit(
                                                                                    card,
                                                                                    f,
                                                                                )}>{text}</button
                                                                        >
                                                                    {:else}
                                                                        <span
                                                                            class="kanban-board-card-field-value"
                                                                            >{text}</span
                                                                        >
                                                                    {/if}
                                                                    {#if saveError?.text && saveError.cardId === card.id && saveError.fieldId === f.id}
                                                                        <span
                                                                            class="kanban-board-field-error"
                                                                            >{saveError.text}</span
                                                                        >
                                                                    {/if}
                                                                </span>
                                                            {/if}
                                                        {/each}
                                                    </span>
                                                {/if}
                                            {/if}
                                            {#if card.flag}
                                                <span
                                                    class="kanban-board-card-flag"
                                                    id={`${baseId}-flag-${card.id}`}
                                                    >{card.flag}</span
                                                >
                                            {/if}
                                            <!-- Gated on messages.moveButton: an unnamed button is worse than
                                     none, and Enter/Space on the cell opens the menu either way. -->
                                            {#if labels.moveButton && !readonly && !card.locked}
                                                <IconButton
                                                    baseClass="kanban-board-move-button"
                                                    label={labels.moveButton(card)}
                                                    tabindex={-1}
                                                    aria-haspopup="listbox"
                                                    aria-expanded={openCardId === card.id}
                                                    aria-controls={openCardId === card.id
                                                        ? moveListId
                                                        : undefined}
                                                    onclick={() =>
                                                        openCardId === card.id
                                                            ? closeMoveMenu(card.id)
                                                            : openMoveMenu(card)}
                                                >
                                                    ⇄
                                                </IconButton>
                                            {/if}
                                            {#if openCardId === card.id}
                                                <Listbox
                                                    bind:ref={moveListEl}
                                                    as="ul"
                                                    id={moveListId}
                                                    baseClass="kanban-board-move-list"
                                                    label={labels.moveMenuLabel ?? cardLabel(card)}
                                                    navigation="active-descendant"
                                                    clamp
                                                    bind:activeIndex={moveActiveIndex}
                                                    onActivate={(i: number) =>
                                                        moveCard(card, moveTargets(card)[i])}
                                                    onEscape={() => closeMoveMenu(card.id)}
                                                    onTabOut={() => closeMoveMenu(card.id, false)}
                                                >
                                                    {#each moveTargets(card) as destination, i (destination.id)}
                                                        <!-- svelte-ignore a11y_click_events_have_key_events -->
                                                        <li
                                                            class="kanban-board-move-option"
                                                            id={moveOptionId(i)}
                                                            role="option"
                                                            aria-selected={destination.id ===
                                                                card.columnId}
                                                            aria-disabled={isRefused(
                                                                card,
                                                                destination,
                                                            )
                                                                ? true
                                                                : undefined}
                                                            data-active={i === moveActiveIndex
                                                                ? ""
                                                                : undefined}
                                                            onclick={() =>
                                                                moveCard(card, destination)}
                                                        >
                                                            {destination.title}
                                                        </li>
                                                    {/each}
                                                </Listbox>
                                            {/if}
                                        {:else if !hasLanes && rowIndex === 0 && labels.emptyColumn && isEmptyColumn(column)}
                                            <span class="kanban-board-empty"
                                                >{labels.emptyColumn(column)}</span
                                            >
                                        {/if}
                                    </KanbanTableTD>
                                {/each}
                            </KanbanTableRow>
                        {/if}
                    {/if}
                {/each}
            </KanbanTableBody>
            {#if columnFooter}
                <tfoot class="kanban-table-foot">
                    <tr class="kanban-table-row">
                        {#each columns as column (column.id)}
                            <td
                                class="kanban-table-td kanban-board-column-footer"
                                data-accent={column.accent}
                            >
                                {@render columnFooter({
                                    column,
                                    cards: cardsByColumn.get(column.id) ?? [],
                                    count: cardsByColumn.get(column.id)?.length ?? 0,
                                })}
                            </td>
                        {/each}
                    </tr>
                </tfoot>
            {/if}
        </KanbanTable>
    </div>

    <p
        class="kanban-board-status"
        aria-live="polite"
    >
        {statusMessage}
    </p>
</div>
