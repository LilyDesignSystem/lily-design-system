// The public types of the data grid: columns, rows, sort, labels and props. Types only, so the component file holds the
// rendering and this holds the vocabulary (tasks.md P12-T11). `DataGrid.svelte` re-exports every name.
import type { Snippet } from "svelte";
import type { ExportFormat } from "./export-data";
import type { PendingRows } from "./data-grid-hold";
import type { DataGridProcessing } from "./data-grid-pipeline";
import type { ViewStateReport, ViewStateUpgrade } from "./data-grid-view-state";
import type {
    DataGridAggregate,
    DataGridCellType,
    DataGridFile,
    DataGridOption,
    DataGridPerson,
} from "./cell-types";

export type DataGridSortDirection = "ascending" | "descending" | "none";

export type DataGridSort = {
    columnId: string;
    direction: DataGridSortDirection;
};

export type DataGridSelectionMode = "none" | "single" | "multiple";

export type DataGridRow = Record<string, unknown>;

/** What `onExport` receives, before the file is saved. */
export type DataGridExport = {
    format: ExportFormat;
    /** The file name, with its extension. */
    filename: string;
    /** How many data rows (the header is not counted). */
    rowCount: number;
    /** The file. */
    blob: Blob;
};

/** Arguments a column's `cell` snippet receives. See spec/index.md §5. */
export type DataGridCellContext = {
    value: unknown;
    formatted: string;
    row: DataGridRow;
    column: DataGridColumn;
};

/** What `onCellEdit` receives after a cell edit is committed. */
export type DataGridCellEdit = {
    rowId: string;
    row: DataGridRow;
    columnId: string;
    /** The parsed new value (a number for the `"number"` editor, the text otherwise). */
    value: unknown;
    /** The cell's value before the edit. */
    previous: unknown;
};

export type DataGridColumn = {
    /** Stable column identifier; also the default property read from each row. */
    id: string;
    /** Accessible + visible column header text. */
    header: string;
    /** Reads this column's raw value from a row. Defaults to `row[id]`. */
    accessor?: (row: DataGridRow) => unknown;
    /** Formats a raw value for display. Defaults to `String(value)` (`""` for null/undefined). */
    format?: (value: unknown, row: DataGridRow) => string;
    /** Column participates in sorting. */
    sortable?: boolean;
    /**
     * Orders two raw values when sorting (negative, zero, positive),
     * e.g. a consumer's `Intl.Collator#compare`. Defaults to `<`/`>`.
     * `null`/`undefined` always sort last, before `compare` is called.
     */
    compare?: (a: unknown, b: unknown) => number;
    /** Column participates in the text filter. Default true. */
    filterable?: boolean;
    /** Column can be resized (pointer + keyboard). */
    resizable?: boolean;
    /** Column can be reordered: Alt+ArrowLeft/Right on its focused header, or dragging the header onto another. */
    movable?: boolean;
    /** Pins the column to one side: its header and cells get `data-pinned="start"` / `"end"` for the consumer's `position: sticky` CSS. Lily sets no position; when the widths of the pinned columns before it are known it sets `--data-grid-pinned-offset` (px) for `inset-inline-start` / `-end`. */
    pinned?: "start" | "end";
    /** Set `false` to leave the column out of an export (an actions column, say). Default true. */
    exportable?: boolean;
    /** The value this column exports for a row. Default: a number, boolean or `Date` as itself, anything else as its displayed text (so `format` applies). */
    exportValue?: (row: DataGridRow) => unknown;
    /** Column can be hidden via the column-visibility control. */
    hidable?: boolean;
    /** Initial pixel width, meaningful only when `resizable`. */
    width?: number;
    /** Custom cell renderer. Defaults to the formatted value as text. */
    cell?: Snippet<[DataGridCellContext]>;
    /** The header's content in place of the `header` text. `header` stays the accessible name. */
    headerCell?: Snippet<[{ column: DataGridColumn }]>;
    /** Cells can be edited in place: F2 or Enter on a focused cell, a double click, or the button `labels.editCell` gates. Enter commits, Escape cancels, leaving the field commits. */
    editable?: boolean;
    /**
     * With `editable` and the text editor: a printable key on a focused cell opens the editor with that key as
     * its draft, as a spreadsheet does, and a key an input method is composing (`isComposing`, or the key `"Process"`)
     * opens it empty and leaves the key to the input method, so the composition lands in the field. Type-ahead is off
     * for the column. Off by default (tasks.md P80-T3).
     */
    editOnType?: boolean;
    /** The editor's control. Default `"text"`; a `type` sets its own (`"number"`, `"link"`, `"date"`, `"time"`, `"time-zone"`, `"select"`, `"radio"`, `"person"`, `"formula"`). */
    editor?:
        | "text"
        | "number"
        | "link"
        | "date"
        | "time"
        | "time-zone"
        | "select"
        | "radio"
        | "person"
        | "formula";
    /** `time-zone`: the zones the editor's select offers. */
    timeZones?: DataGridOption[];
    /** `time-zone`: the date (ISO) that orders zoned times and names a zone. Never computed by the grid. */
    referenceDate?: string;
    /** `time-zone`: an export adds a second column holding the UTC time of day at `referenceDate`, headed by `labels.exportUtcHeader`. */
    exportUtc?: boolean;
    /** `rollup`: how the related values are reduced. */
    aggregate?:
        | "count"
        | "countUnique"
        | "sum"
        | "avg"
        | "median"
        | "min"
        | "max"
        | "range"
        | "percentTrue"
        | "percentEmpty";
    /** `rollup`: a reduction the named aggregates do not cover. */
    reduce?: (values: unknown[], row: DataGridRow) => unknown;
    /** `rollup`: reads the related values. Defaults to the row's own array at the column id. */
    relation?: (row: DataGridRow) => unknown[];
    /** `rollup` and `formula`: the result's type, so it formats and sorts like one. */
    resultType?: "number" | "date" | "text";
    /** `formula`: evaluates an expression. Lily ships no engine and never evaluates a string itself. */
    evaluate?: (
        expression: string,
        context: { row: DataGridRow; rows: DataGridRow[]; columnId: string },
    ) => { value: unknown } | { error: string };
    /** `person`: how many people show before "+N" (`labels.morePeople`). */
    maxPeople?: number;
    /** `person`: an avatar beside the name. Decorative: the name is always shown as text. */
    avatar?: Snippet<[{ person: DataGridPerson }]>;
    /** `person`: the editor, given `{ value, commit, cancel }`. Lily cannot look people up; the consumer builds the combobox. Without it a person cell is read-only. */
    personEditor?: Snippet<
        [{ value: unknown; commit: (value: unknown) => void; cancel: () => void }]
    >;
    /** `file`: formats a size in bytes (no unit strings are bundled). */
    formatSize?: (bytes: number) => string;
    /** `file`: the `accept` of the file input. */
    accept?: string;
    /** `file`: whether the input takes several files. Default true. */
    multiple?: boolean;
    /** Set for a `formula` column: reads the expression a row holds. */
    source?: (row: DataGridRow) => unknown;
    /** Set for a `formula` column: the error message for a row, if any. */
    errorOf?: (row: DataGridRow) => string | undefined;
    /** The kind of value in this column: a bundle of defaults for `format`, `compare`, `filterText`, `exportValue`, `align` and `editor`, plus the cell's markup. Your own props win. See spec/cell-types/index.md. */
    type?: DataGridCellType;
    /** Shown instead of nothing when this column's value is missing (`null`, `undefined` or `""`). Overrides the grid's `emptyValue`. A missing value always carries `data-empty` on its cell. */
    emptyValue?: string;
    /** BCP 47 locale for this column's formatting, collation and the numbers typed into a number editor. Falls back to the grid's `locale`; with neither, values show as stored. */
    locale?: string;
    /** `select` and `radio`: the choices. The label is displayed, the id is stored. */
    options?: DataGridOption[];
    /** `select`: sort by option label (default) or by option order. (`radio` always sorts by order.) */
    sortBy?: "label" | "order";
    /** `select` and `radio`: export the option's `"label"` (default) or its `"id"`. */
    exportAs?: "label" | "id" | "email";
    /** `number`: options for `Intl.NumberFormat`. */
    numberFormat?: Intl.NumberFormatOptions;
    /** `date`: options for `Intl.DateTimeFormat` (the zone is always UTC: a civil date does not shift). */
    dateFormat?: Intl.DateTimeFormatOptions;
    /** `time`: options for `Intl.DateTimeFormat`. */
    timeFormat?: Intl.DateTimeFormatOptions;
    /** The text the grid's filter matches for a value. Default: the displayed text. */
    filterText?: (value: unknown, row: DataGridRow) => string;
    /** Turns the editor's text into the committed value. Defaults to the text (`Number(text)`, or `null` when empty, for `"number"`). */
    parse?: (draft: string, row: DataGridRow) => unknown;
    /** Refuses a value: return a message and the cell stays in edit mode with `aria-invalid`; return nothing to accept. */
    validate?: (value: unknown, row: DataGridRow) => string | undefined;
    /** Body cells of this column are `<th scope="row" role="rowheader">`. */
    rowHeader?: boolean;
    /** Horizontal alignment of the column's cells (`data-align` and `text-align`). */
    align?: "start" | "center" | "end";
    /** Extra class on each body cell of this column. */
    cellClass?: string | ((ctx: DataGridCellContext) => string);
    /** Extra attributes on each body cell of this column. */
    cellAttrs?: (ctx: DataGridCellContext) => Record<string, unknown>;
};

/**
 * Every field is optional, but its presence gates the control it
 * names — no baked-in English fallback, matching share-picker's
 * `copyLabel` and date-time-picker's `labels`. See spec/index.md §5.
 */
export type DataGridMessages = {
    search?: string;
    /** Accessible name of the select that limits the search to one column. Gates the select (needs `searchAllFields` too). */
    searchField?: string;
    /** The select's first option: search every column. */
    searchAllFields?: string;
    columnVisibility?: string;
    columnVisibilityOption?: (header: string) => string;
    resizeHandle?: (header: string) => string;
    /** Accessible name of the select-all checkbox. As a function it is given how many rows the checkbox covers, so the name can say so: "Select all 240 rows". */
    selectAll?: string | ((rowCount: number) => string);
    selectionColumn?: string;
    selectRow?: (rowLabel: string) => string;
    /** Accessible name of the pager. When given, the pager is a labelled `<nav>` landmark (the headless `PaginationNav`); without it the pager is a plain `<div>`, as before. */
    pagination?: string;
    previousPage?: string;
    nextPage?: string;
    pageStatus?: (page: number, pageCount: number, rowCount: number) => string;
    pageAnnouncement?: (page: number, pageCount: number) => string;
    sortAnnouncement?: (header: string, direction: DataGridSortDirection) => string;
    filterAnnouncement?: (matchCount: number, totalCount: number) => string;
    /** Announced after a selection change: (how many rows are selected, how many of them a filter hides). */
    selectionAnnouncement?: (selectedCount: number, hiddenCount: number) => string;
    /** Shown above the rows, and read with the table's description, while a column that orders the rows is hidden: (column header, direction). Without it no text says what orders them. */
    hiddenSort?: (header: string, direction: DataGridSortDirection) => string;
    /** Announced after a column moves: (header, 1-based position among the visible columns, how many are visible). */
    columnMoveAnnouncement?: (header: string, position: number, count: number) => string;
    /** Says which keys move a column, read with each movable header (in grid mode, where the keys work): "Alt (Option on a Mac) and the left or right arrow key move this column". Without it nothing says so. */
    columnMoveHint?: string;
    /** Announced when a column is already at the end it was asked to move past: (header). */
    columnMoveBlocked?: (header: string) => string;
    /** Accessible name of a cell's edit button: (column header, row label). Gates the button (for pointer and table-mode use). */
    editCell?: (header: string, rowLabel: string) => string;
    /** Accessible name of the cell editor's field. Defaults to the column header. */
    cellEditor?: (header: string) => string;
    /** Announced after a committed edit: (column header, formatted new value). */
    editAnnouncement?: (header: string, value: string) => string;
    /** Accessible name of the export button group. Gates the group (with at least one of the three buttons). */
    export?: string;
    /** Visible text of the CSV button. Gates the button. */
    exportCsv?: string;
    /** Visible text of the TSV button. Gates the button. */
    exportTsv?: string;
    /** Visible text of the Excel (.xlsx) button. Gates the button. */
    exportExcel?: string;
    /** Announced after an export: (format, how many rows, file name). */
    exportAnnouncement?: (format: ExportFormat, rowCount: number, filename: string) => string;
    /** Visible text of the copy button, which puts the export (header row first, tab-separated) on the clipboard for pasting into a spreadsheet. Gates the button. */
    copy?: string;
    /** Announced after a copy: (how many rows). */
    copyAnnouncement?: (rowCount: number) => string;
    /** Announced when the clipboard could not be written. */
    copyFailed?: string;
    /** Why a typed value was refused: (column header, the column's type). Gates the message; the cell stays in edit mode with `aria-invalid` either way. */
    invalidValue?: (header: string, type: string) => string;
    /** Appended, visually hidden, to a link that opens a new tab: (link text). */
    opensInNewTab?: (text: string) => string;
    /** Accessible name of a radio group in a cell: (column header, row label). Default the header. */
    radioGroup?: (header: string, rowLabel: string) => string;
    /** Accessible name of a `time-zone` editor's zone select. Defaults to the column header. */
    timeZone?: (header: string) => string;
    /** `time-zone`: the header of the extra UTC export column: (column header). Gates the column (with `exportUtc` and a `referenceDate`). */
    exportUtcHeader?: (header: string) => string;
    /** `person`: "+N more" text: (how many are hidden). Gates the text. */
    morePeople?: (count: number) => string;
    /** `file`: accessible name of a remove button: (file name). Gates the button. */
    removeFile?: (name: string) => string;
    /** `file`: accessible name of the file input: (column header, row label). Defaults to the header. */
    fileInput?: (header: string, rowLabel: string) => string;
    /** `formula`: accessible name of the expression editor. Defaults to the column header. */
    formulaEditor?: (header: string) => string;
    /** `rollup`: says what the derived number is ("Sum of hours"): read with the header. Gates the description. */
    rollupDescription?: (header: string) => string;
    /** Announced after an edit is cancelled with Escape. */
    editCancelAnnouncement?: (header: string) => string;
    /** A newer value replaced the one being edited. Defaults to the cancellation announcement. */
    editConflict?: (header: string) => string;
    /** Announced after Ctrl/Cmd+Z puts an earlier value back: (column header, the restored text). */
    undoAnnouncement?: (header: string, text: string) => string;
    /** Announced after Ctrl/Cmd+Shift+Z (or Ctrl+Y) re-applies an edit: (column header, the text). */
    redoAnnouncement?: (header: string, text: string) => string;
    /**
     * Announced when an undo or redo is dropped because the cell changed since (by someone else, or from outside): (column
     * header). Without it the step is dropped silently. P80-T2.
     */
    undoSkipped?: (header: string) => string;
    /** Announced when `onCellEdit` returns a promise, and again when something is tried that has to wait for it: (column header). */
    savingEdit?: (header: string) => string;
    /** Shown in the cell and announced when that promise rejects with no text of its own: (column header). */
    saveFailed?: (header: string) => string;
    /** Announced when `validate` refuses a value, or a save fails with its own reason: (column header, the message). */
    editError?: (header: string, message: string) => string;
};

export type Props = {
    /** Accessible name for the grid, passed through to DataTable. */
    label: string;
    /** Optional visible caption, passed through to DataTable. */
    caption?: string;
    /** Column definitions. */
    columns: DataGridColumn[];
    /** Row data. */
    rows: DataGridRow[];
    /** BCP 47 locale for the typed columns' formatting, collation and the numbers typed into a number editor, and for sorting plain text: with a locale, text sorts with `Intl.Collator(locale, { numeric: true })` ("Item 2" before "Item 10", "ä" with "a"). Never defaulted: with none, values show as stored and text sorts by code point. */
    locale?: string;
    /** What a cell shows when its value is missing (`null`, `undefined` or `""`), for example `"—"`. A column's own `emptyValue` wins. No default: Lily ships no text. The cell always carries `data-empty`, so CSS can style it, and an export is unaffected. */
    emptyValue?: string;
    /** In development, log (once per grid) the labels the grid's features call for but `labels` leaves out — a control with no name, an announcement never made. Default `true`; it never logs in production. See `requiredLabels` / `missingLabels` to check a locale's bundle in a test. */
    warnMissingLabels?: boolean;
    /** Where missing values sort: `"last"` (default, in both directions) or `"first"`. */
    nulls?: "first" | "last";
    /** Derives a stable id per row. Defaults to the row's index in `rows`. */
    rowId?: (row: DataGridRow, index: number) => string;
    /** Row selection mode. */
    selectionMode?: DataGridSelectionMode;
    /** Selected row ids. Two-way bindable. */
    selected?: string[];
    /** What the select-all checkbox covers: `"all"` (default) is every row the filter leaves, on every page; `"page"` is the rows on this page. */
    selectAllScope?: "all" | "page";
    /** Called with the new id list after every selection change. */
    onSelectionChange?: (ids: string[]) => void;
    /** Text filter. Two-way bindable. */
    filter?: string;
    /** Make every column movable (Alt+Arrow on its header, or drag it) unless its own `movable` is `false`. Default `false`. */
    movableColumns?: boolean;
    /** Limits the text filter to one column: a column id, or `""` (default) for every filterable column. Two-way bindable. The field select shows when `labels.searchField` names it. */
    filterField?: string;
    /** Called with the new `filterField` after every change. */
    onFilterFieldChange?: (columnId: string) => void;
    /** Hides rows for which it returns false (a status or date-range filter). Combines with `filter`; both must pass. */
    rowFilter?: (row: DataGridRow) => boolean;
    /** Further sort keys after `sort`, for ties: Shift+click on another sortable header adds it (ascending, then descending, then off); a plain click sets `sort` alone and clears these. Two-way bindable. Headers carry `data-sort-order` (1 = primary) while more than one key is set. */
    thenBy?: DataGridSort[];
    /** Called with `thenBy` after every change. */
    onThenByChange?: (thenBy: DataGridSort[]) => void;
    /** Called with the new filter text after every change. */
    onFilterChange?: (filter: string) => void;
    /** Current sort. Two-way bindable. */
    sort?: DataGridSort;
    /** Called with the new sort after every change. */
    onSortChange?: (sort: DataGridSort) => void;
    /** Column ids in display order. Two-way bindable; columns it does not name follow in their `columns` order. */
    columnOrder?: string[];
    /** Called with the new order after a column moves. */
    onColumnOrderChange?: (order: string[]) => void;
    /** Rows per page. Unset disables pagination. */
    pageSize?: number;
    /** Current 1-indexed page. Two-way bindable. */
    page?: number;
    /** Called with the new page after every change the grid makes, including the return to page 1 when the search changes. */
    onPageChange?: (page: number) => void;
    /**
     * Who filters, sorts and pages. `"client"` (default): the grid, over every row in `rows`. `"server"`: your server. The grid shows
     * `rows` as given and in that order; the search, headers and pager only change `filter`, `filterField`, `sort`, `thenBy` and
     * `page`, for you to load by. `rowFilter`, a column's `compare`, `nulls` and `holdOrder` then do nothing, and a selection,
     * footer total or export covers only the rows loaded. Needs a `rowId` that reads a real key (§8.180).
     */
    processing?: DataGridProcessing;
    /**
     * In server mode, how many rows the server found on every page. It sets the pager and `aria-rowcount`, and says that `rows` is
     * one page. Leave it out when `rows` is everything the server found: the grid then pages them itself.
     */
    totalRows?: number;
    /** If set, persist column widths / hidden columns / sort to localStorage. */
    storageKey?: string;
    /** A view saved by another version: return it in today's shape, or null to ignore it (see `ViewStateUpgrade`). */
    storageUpgrade?: ViewStateUpgrade;
    /** Called when a saved view was found: which parts of it are now in force, and what was left out with the reason. */
    onViewRestore?: (report: ViewStateReport) => void;
    /**
     * Keep every row where it is while `rows` changes: values change in place, and rows that arrive, would move or no longer pass
     * the filter wait until this is `false` again. A sort or search the person makes still applies at once; a new `rowFilter`
     * waits. Needs a `rowId` that reads a real key. Default `false`.
     */
    holdOrder?: boolean;
    /** Called when what is waiting behind `holdOrder` changes: how many rows would appear, move and leave. All 0 when the hold ends. */
    onPendingRows?: (pending: PendingRows) => void;
    /** User-facing strings. See DataGridMessages — presence gates each control. */
    messages?: DataGridMessages;
    /** `"grid"` (default): roving-tabindex grid. `"table"`: a plain table with ordinary tab stops. */
    mode?: "grid" | "table";
    /** Extra class on each body row. */
    rowClass?: (row: DataGridRow) => string;
    /** Extra attributes on each body row. */
    rowAttrs?: (row: DataGridRow) => Record<string, unknown>;
    /** Enter on a body cell with no widget, or a click outside any widget. */
    onRowActivate?: (row: DataGridRow, id: string) => void;
    /** Shown in one row spanning every column when no row is to be shown. */
    empty?: Snippet;
    /**
     * The consumer's words when the rows could not be loaded (§8.156). It replaces every row and `empty`, so a load
     * that failed is never read as "no rows", and is announced once (`role="alert"`). The table gets `data-failed`.
     */
    failed?: Snippet;
    /** Rendered inside a `<tfoot>`. */
    footer?: Snippet<
        [
            {
                columns: DataGridColumn[];
                rows: DataGridRow[];
                allRows: DataGridRow[];
                aggregate: (columnId: string, kind: DataGridAggregate) => unknown;
            },
        ]
    >;
    /** Sets `aria-busy` on the table. */
    busy?: boolean;
    /** Wrap the table in a scrollable `data-grid-scroll` region. Default true. */
    scroll?: boolean;
    /** `.xlsx` only: a `formula` column's cells keep the live expression with the result cached, so a spreadsheet user keeps the formula. CSV and TSV always carry the result. */
    exportFormulas?: boolean;
    /** The file name without its extension. Default `"data-grid"`. */
    exportFilename?: string;
    /** What an export holds: `"view"` (default) is every row the filter leaves, in the current sort and not just the shown page; `"selected"` is every selected row and no other, also those the filter hides, in the current sort. Hidden columns are never exported. */
    exportScope?: "view" | "selected";
    /** Called before a copy puts text on the clipboard. Return `false` to take over (the grid then copies nothing). */
    onCopy?: (copy: { text: string; rowCount: number }) => boolean | void;
    /** Called with the file before it is saved. Return `false` to keep the grid from saving it (to upload it, say). */
    onExport?: (file: DataGridExport) => boolean | void;
    /** `file` columns: called with the `File` objects the person chose. Lily does not upload: the consumer does, then updates `rows`. */
    onFilesSelected?: (event: {
        rowId: string;
        row: DataGridRow;
        columnId: string;
        files: File[];
    }) => void;
    /** `file` columns: called when a file's remove button is pressed. The consumer updates `rows`. */
    onFileRemove?: (event: {
        rowId: string;
        row: DataGridRow;
        columnId: string;
        fileId: string;
    }) => void;
    /**
     * Called when a cell edit is committed. The consumer updates `rows`; the grid never mutates them. Return a promise when the
     * save can fail: the cell is `aria-busy` and its editor stays open until it settles, and one that rejects keeps the draft
     * and says so (§8.170). Reject with text to give the person your own reason.
     */
    onCellEdit?: (edit: DataGridCellEdit) => unknown;
    /**
     * Renders only the rows in view, in a scroll region of `height` px (needs `scroll`). Every row is assumed
     * `rowHeight` px tall; Lily measures nothing. `aria-rowcount` and every row's `aria-rowindex` are always set,
     * so assistive technology still sees the whole grid.
     */
    virtualize?: { rowHeight: number; height: number; overscan?: number };
    /**
     * The rows are part of a larger set whose size the consumer does not know (a server that did not say): the grid
     * sets `aria-rowcount="-1"`, so assistive technology does not announce the rows on screen as the whole set (§8.151).
     */
    rowCountUnknown?: boolean;
    /**
     * What the rows are a view of, in your words: the window and order, what is hidden and why, and which sources did not
     * answer ("Results from the last 12 months, newest first. The laboratory system did not answer."). Shown above the
     * rows as `.data-grid-coverage` and read as the table's description (`aria-describedby`); an empty grid from a source
     * that did not answer must say so here (spec/lessons/zoblocks, §8.152).
     */
    coverageLabel?: string;
    /** Extra CSS class on the root. */
    class?: string;
    [key: string]: unknown;
};
