import { liveValue } from "./live-value";
import type { JSX } from "@solidjs/web";
import {
    children as resolveChildren,
    omit,
    createEffect,
    createSignal,
    createStore,
    createUniqueId,
    flush,
    For,
    onSettled,
    untrack,
    createMemo,
} from "solid-js";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
import {
    DataTable,
    DataTableBody,
    DataTableFoot,
    DataTableHead,
    DataTableRow,
    DataTableTD,
    DataTableTH,
    PaginationNav,
    SearchInput,
} from "@lilydesignsystem/solid-headless";
import {
    copyToClipboard,
    downloadBlob,
    exportBlob,
    exportFilename,
    toClipboardText,
    type ExportFormat,
} from "./export-data";
import { foldText, searchTerms } from "./search-text";
import { isRtl, logicalKey } from "./direction";
import { gridMove } from "./grid-navigation";
import { createGridColumnDrag } from "./grid-column-drag";
import { createGridResize, resizeByKey } from "./grid-resize";
import { missingLabels, type LabelFeatures } from "./label-coverage";
import {
    EMPTY_HISTORY,
    historyKey,
    recordEdit,
    redoEdit,
    undoEdit,
    type EditHistory,
} from "./edit-history";
import {
    findTypeaheadMatch,
    isTypeaheadKey,
    nextTypeaheadState,
    type TypeaheadState,
} from "./typeahead";
import {
    aggregateValues,
    linkParts,
    resolveColumn,
    filesOf,
    peopleOf,
    personName,
    safeHref,
    type DataGridAggregate,
    type DataGridCellType,
    type DataGridOption,
    type DataGridPerson,
} from "./cell-types";
import {
    clampRoving,
    filterEntries as filterRows,
    orderColumns,
    pagePlan,
    resolveSortKeys,
    rowTotal,
    scrollToReveal,
    shownColumns,
    sortEntries,
    unseenSortKeys,
    windowItems,
    type DataGridProcessing,
    type RenderItem,
} from "./data-grid-pipeline";
import {
    clampWidth,
    hiddenSelectionCount,
    moveColumnOrder,
    nextSelectAll,
    nextSelection,
    nextSort,
    pinnedOffset,
    toggled,
} from "./data-grid-state";
import {
    beginEdit,
    type CellDraft,
    personActions,
    numberInputType,
    heldValue,
    usesCellEditor,
    isEditableColumn,
    isInvalidEdit,
    isHalfFilled,
    parseEdit,
    sameValue,
    isPendingSave,
    saveErrorText,
} from "./data-grid-editing";
import { createEditPress } from "./edit-press";
import { warnMissingProp } from "./dev-warning";
import { buildExportRows } from "./data-grid-export";
import {
    chooseRadio,
    radioGroupName,
    enterCell,
    leaveCell,
    markEntered,
    normaliseWidgets,
    WIDGET_SELECTOR,
} from "./data-grid-cells";
import { holdEntries, NOTHING_PENDING, type HeldOrder, type PendingRows } from "./data-grid-hold";
import {
    restoreViewState,
    saveViewState,
    viewStateColumns,
    type ViewStateReport,
    type ViewStateUpgrade,
} from "./data-grid-view-state";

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

/** Arguments a column's `cell` render prop receives. See spec/index.md §5. */
export type DataGridCellContext = {
    value: unknown;
    formatted: string;
    row: DataGridRow;
    column: DataGridColumn;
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
    cell?: (ctx: DataGridCellContext) => JSX.Element;
    /** The header's content in place of the `header` text. `header` stays the accessible name. */
    headerCell?: (ctx: { column: DataGridColumn }) => JSX.Element;
    /** Cells can be edited in place: F2 or Enter on a focused cell, a double click, or the button `labels.editCell` gates. Enter commits, Escape cancels, leaving the field commits. */
    editable?: boolean;
    /**
     * With `editable` and the text editor: a printable key on a focused cell opens the editor with that key as its
     * draft, as a spreadsheet does, and a key an input method is composing (`isComposing`, or the key `"Process"`)
     * opens it empty and leaves the key to the input method, so the composition lands in the field. Type-ahead is off
     * for the column. Off by default (tasks.md P80-T3).
     */
    editOnType?: boolean;
    /** The editor's control. Default `"text"`; a `type` sets its own (`"number"`, `"link"`, `"date"`, `"time"`, `"select"`, `"radio"`). */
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
    avatar?: (ctx: { person: DataGridPerson }) => JSX.Element;
    /** `person`: the editor, given `{ value, commit, cancel }`. Lily cannot look people up; the consumer builds the combobox. Without it a person cell is read-only. */
    personEditor?: (ctx: {
        value: unknown;
        commit: (value: unknown) => void;
        cancel: () => void;
    }) => JSX.Element;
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
    /** `select` and `radio`: export the option's `"label"` (default) or its `"id"`. `person`: `"email"` exports the emails. */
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
export type DataGridLabels = {
    search?: string;
    columnVisibility?: string;
    columnVisibilityOption?: (header: string) => string;
    resizeHandle?: (header: string) => string;
    /** Accessible name of the pager. When given, the pager is a labelled `<nav>` landmark (the headless `PaginationNav`); without it the pager is a plain `<div>`, as before. */
    pagination?: string;
    /** Accessible name of the select that limits the search to one column. Gates the select (needs `searchAllFields` too). */
    searchField?: string;
    /** The select's first option: search every column. */
    searchAllFields?: string;
    /** Accessible name of the select-all checkbox. As a function it is given how many rows the checkbox covers, so the name can say so: "Select all 240 rows". */
    selectAll?: string | ((rowCount: number) => string);
    selectionColumn?: string;
    selectRow?: (rowLabel: string) => string;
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

/** Public props for DataGrid. See `spec/index.md` §5 for the contract. */
export type Props = Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> & {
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
    /** In development, log (once per grid) the labels the grid's features call for but `labels` leaves out. Default `true`; it never logs in production. See `requiredLabels` / `missingLabels` to check a locale's bundle in a test. */
    warnMissingLabels?: boolean;
    /** Where missing values sort: `"last"` (default, in both directions) or `"first"`. */
    nulls?: "first" | "last";
    /** Make every column movable (Alt+Arrow on its header, or drag it) unless its own `movable` is `false`. Default `false`. */
    movableColumns?: boolean;
    /** Limits the text filter to one column: a column id, or `""` (default) for every filterable column. Controlled when given. The field select shows when `labels.searchField` names it. */
    filterField?: string;
    /** Initial `filterField` when uncontrolled. */
    defaultFilterField?: string;
    /** Called with the new `filterField` after every change. */
    onFilterFieldChange?: (columnId: string) => void;
    /** Derives a stable id per row. Defaults to the row's index in `rows`. */
    rowId?: (row: DataGridRow, index: number) => string;
    /** Row selection mode. */
    selectionMode?: DataGridSelectionMode;
    /** Selected row ids. When supplied, selection is controlled. */
    selected?: string[];
    /** Initial selection when uncontrolled. */
    defaultSelected?: string[];
    /** What the select-all checkbox covers: `"all"` (default) is every row the filter leaves, on every page; `"page"` is the rows on this page. */
    selectAllScope?: "all" | "page";
    /** Called with the new id list after every selection change. */
    onSelectionChange?: (ids: string[]) => void;
    /** Text filter. When supplied, the filter is controlled. */
    filter?: string;
    /** Initial filter when uncontrolled. */
    defaultFilter?: string;
    /** Called with the new filter text after every change. */
    onFilterChange?: (filter: string) => void;
    /** Hides rows for which it returns false (a status or date-range filter). Combines with `filter`; both must pass. */
    rowFilter?: (row: DataGridRow) => boolean;
    /** Further sort keys after `sort`, for ties: Shift+click on another sortable header adds it (ascending, then descending, then off); a plain click sets `sort` alone and clears these. Controlled when given. Headers carry `data-sort-order` (1 = primary) while more than one key is set. */
    thenBy?: DataGridSort[];
    /** Initial `thenBy` when uncontrolled. */
    defaultThenBy?: DataGridSort[];
    /** Called with `thenBy` after every change. */
    onThenByChange?: (thenBy: DataGridSort[]) => void;
    /** Current sort. When supplied, the sort is controlled. */
    sort?: DataGridSort;
    /** Initial sort when uncontrolled. */
    defaultSort?: DataGridSort;
    /** Called with the new sort after every change. */
    onSortChange?: (sort: DataGridSort) => void;
    /** Column ids in display order. Controlled when given; columns it does not name follow in their `columns` order. */
    columnOrder?: string[];
    defaultColumnOrder?: string[];
    /** Called with the new order after a column moves. */
    onColumnOrderChange?: (order: string[]) => void;
    /** Rows per page. Unset disables pagination. */
    pageSize?: number;
    /** Current 1-indexed page. When supplied, the page is controlled. */
    page?: number;
    /** Initial page when uncontrolled. */
    defaultPage?: number;
    /** Called with the new page after every change the grid makes (including the return to 1 when the filter changes). */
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
    /** User-facing strings. See DataGridLabels — presence gates each control. */
    labels?: DataGridLabels;
    /** `"grid"` (default): roving-tabindex grid. `"table"`: a plain table with ordinary tab stops. */
    mode?: "grid" | "table";
    /** Extra class on each body row. */
    rowClass?: (row: DataGridRow) => string;
    /** Extra attributes on each body row. */
    rowAttrs?: (row: DataGridRow) => Record<string, unknown>;
    /** Enter on a body cell with no widget, or a click outside any widget. */
    onRowActivate?: (row: DataGridRow, id: string) => void;
    /** Shown in one row spanning every column when no row is to be shown. */
    empty?: JSX.Element;
    /**
     * The consumer's words when the rows could not be loaded. They replace every row and `empty`, in one `role="alert"`:
     * a load that failed is never shown as "no rows" (§8.156).
     */
    failed?: JSX.Element;
    /** Rendered inside a `<tfoot>`. `rows` is the current page; `allRows` is every row that passes the filter, and `aggregate(columnId, kind)` reduces one column over `allRows` (a footer total that does not change with the page). */
    footer?: (ctx: {
        columns: DataGridColumn[];
        rows: DataGridRow[];
        allRows: DataGridRow[];
        aggregate: (columnId: string, kind: DataGridAggregate) => unknown;
    }) => JSX.Element;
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
    /** Called with the file before it is saved. Return `false` to keep the grid from saving it (to upload it, say). */
    onExport?: (file: DataGridExport) => boolean | void;
    /** Called before a copy puts text on the clipboard. Return `false` to take over (the grid then copies nothing). */
    onCopy?: (copy: { text: string; rowCount: number }) => boolean | void;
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
    /** The rows are part of a set whose size the consumer does not know: `aria-rowcount="-1"` (§8.151). */
    rowCountUnknown?: boolean;
    /** What the rows are a view of, in your words: the window and order, what is hidden and why, which sources did not answer. Shown above the rows as `.data-grid-coverage` and read as the table's description (§8.152). */
    coverageLabel?: string;
    /** Extra CSS class on the root. */
    class?: string;
};

const MIN_COLUMN_WIDTH = 40;

const DEFAULT_SORT: DataGridSort = { columnId: "", direction: "none" };
const NO_ROWS: string[] = [];

/** Default row id: the row's position in `rows`. */
const positionId = (_row: DataGridRow, index: number): string => String(index);

/** Default cell value reader: `row[column.id]`. */
function defaultAccessor(column: DataGridColumn, row: DataGridRow): unknown {
    return column.accessor ? column.accessor(row) : row[column.id];
}

/** Default cell formatter: `String(value)`, `""` for null/undefined. */
/** A missing value: `null`, `undefined` or an empty string. */
const isMissing = (value: unknown): boolean =>
    value === null || value === undefined || value === "";

function formatCell(column: DataGridColumn, row: DataGridRow): string {
    const value = defaultAccessor(column, row);
    if (column.format) return column.format(value, row);
    return value === null || value === undefined ? "" : String(value);
}

/** A value the consumer may control (`value` supplied) or leave to the component (`defaultValue`). */
const NO_SORTS: DataGridSort[] = [];

type Entry = { row: DataGridRow; id: string };

export function DataGrid(props: Props) {
    const p = withDefaults(
        {
            class: "" as const,
            nulls: "last" as const,
            warnMissingLabels: true,
            movableColumns: false,
            defaultFilterField: "" as const,
            rowId: positionId,
            processing: "client" as const,
            selectionMode: "none" as const,
            defaultSelected: NO_ROWS,
            defaultFilter: "" as const,
            defaultThenBy: NO_SORTS,
            defaultSort: DEFAULT_SORT,
            defaultPage: 1,
            labels: {} as DataGridLabels,
            mode: "grid" as const,
            busy: false,
            scroll: true,
            rowCountUnknown: false,
            exportFilename: "data-grid" as const,
            exportScope: "view" as const,
            exportFormulas: false,
        },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "label",
        "caption",
        "columns",
        "rows",
        "locale",
        "emptyValue",
        "nulls",
        "warnMissingLabels",
        "movableColumns",
        "filterField",
        "defaultFilterField",
        "onFilterFieldChange",
        "rowId",
        "selectionMode",
        "selected",
        "defaultSelected",
        "onSelectionChange",
        "filter",
        "defaultFilter",
        "onFilterChange",
        "rowFilter",
        "thenBy",
        "defaultThenBy",
        "onThenByChange",
        "sort",
        "defaultSort",
        "onSortChange",
        "columnOrder",
        "defaultColumnOrder",
        "onColumnOrderChange",
        "pageSize",
        "page",
        "defaultPage",
        "onPageChange",
        "processing",
        "totalRows",
        "storageKey",
        "storageUpgrade",
        "onViewRestore",
        "holdOrder",
        "onPendingRows",
        "selectAllScope",
        "labels",
        "mode",
        "rowClass",
        "rowAttrs",
        "onRowActivate",
        "empty",
        "failed",
        "footer",
        "busy",
        "scroll",
        "onCellEdit",
        "onFilesSelected",
        "onFileRemove",
        "virtualize",
        "rowCountUnknown",
        "coverageLabel",
        "exportFilename",
        "exportScope",
        "exportFormulas",
        "onExport",
        "onCopy",
    );
    // Each column with its type's defaults filled in under its own props.
    const columns = createMemo(() => p.columns.map((c) => resolveColumn(c, p.locale, p.rows)));

    const gridId = createUniqueId();

    const isGrid = () => p.mode === "grid";

    const rootRef: { current: HTMLDivElement | null | null } = { current: null };
    const [statusMessage, setStatusMessage] = createSignal("");
    const [hiddenColumnIds, setHiddenColumnIds] = createSignal<Set<string>>(new Set());
    // A store, not a signal: a step of a resize then updates only the cells of that column (tasks.md P88-T6c).
    const [columnWidths, setColumnWidths] = createStore<Record<string, number>>({});
    const [focusedRow, setFocusedRow] = createSignal(-1); // -1 = header row
    const [focusedCol, setFocusedCol] = createSignal(0);
    const anchorIdRef: { current: string | null } = { current: null }; // the row a Shift range runs from: an id, so sorting or filtering does not move it (P98-T4)
    // A focus request is a signal, so the effect below runs once the DOM has updated (the new tab stop exists). Each
    // request is a new object, so asking twice still runs.
    const [focusRequest, setFocusRequest] = createSignal<object | null>(null);
    const pendingFocusRef = {
        set current(want: boolean) {
            setFocusRequest(want ? {} : null);
        },
        get current(): boolean {
            return untrack(focusRequest) !== null;
        },
    };
    // The id of the row the roving position is on, so a sort, a filter or new rows keep it on the same record (§8.150).
    const focusedRowIdRef: { current: string | null | null } = { current: null };

    const [selectedInner, setSelectedState] = createSignal(untrack(() => p.defaultSelected));
    const selected = () => (p.selected !== undefined ? p.selected : selectedInner());
    const [filterInner, setFilterState] = createSignal(untrack(() => p.defaultFilter));
    const filter = () => (p.filter !== undefined ? p.filter : filterInner());
    const [filterFieldInner, setFilterFieldState] = createSignal(
        untrack(() => p.defaultFilterField),
    );
    const filterField = () => (p.filterField !== undefined ? p.filterField : filterFieldInner());
    const [sortInner, setSortState] = createSignal(untrack(() => p.defaultSort));
    const sort = () => (p.sort !== undefined ? p.sort : sortInner());
    const [thenByInner, setThenByState] = createSignal(untrack(() => p.defaultThenBy));
    const thenBy = () => (p.thenBy !== undefined ? p.thenBy : thenByInner());
    const [pageInner, setPageState] = createSignal(untrack(() => p.defaultPage));
    const page = () => (p.page !== undefined ? p.page : pageInner());

    const hasSelection = () => p.selectionMode !== "none";
    // The rows are filtered, sorted and paged by the application's server; the grid only asks (P88-T1).
    const server = () => p.processing === "server";
    createEffect(
        () => server() && p.rowId === positionId && (hasSelection() || !!p.onCellEdit),
        (needsRowId) => {
            if (needsRowId)
                warnMissingProp(
                    "DataGrid",
                    "rowId",
                    undefined,
                    'With processing="server", a row\'s position names another record on each page, so a selection or an edit would move to it.',
                );
        },
    );
    // What the grid renders, as far as labels go, so a missing one can be named in development.
    const labelFeatures = (): LabelFeatures => ({
        selection: p.selectionMode !== "none",
        pagination: !!p.pageSize,
        hidableColumns: columns().some((c) => c.hidable),
        hiddenSort: columns().some((c) => c.hidable && c.sortable),
        resizableColumns: columns().some((c) => c.resizable),
        editing: !!p.onCellEdit,
        sorting: columns().some((c) => c.sortable),
        search: !!p.labels.search,
        exporting: !!(
            p.labels.exportCsv ||
            p.labels.exportTsv ||
            p.labels.exportExcel ||
            p.labels.copy
        ),
    });
    const reportedLabels = { current: new Set<string>() };
    createEffect(
        () => [labelFeatures(), p.labels, p.warnMissingLabels],
        () =>
            untrack(() => {
                const env = (
                    globalThis as { process?: { env?: Record<string, string | undefined> } }
                ).process?.env;
                if (!p.warnMissingLabels || env?.NODE_ENV === "production") return;
                const fresh = missingLabels(
                    labelFeatures(),
                    p.labels as Record<string, unknown>,
                ).filter((m) => !reportedLabels.current.has(m.key));
                if (fresh.length === 0) return;
                for (const m of fresh) reportedLabels.current.add(m.key);
                const controls = fresh.filter((m) => m.kind === "control").map((m) => m.key);
                const announcements = fresh
                    .filter((m) => m.kind === "announcement")
                    .map((m) => m.key);
                console.warn(
                    `[data-grid] "${p.label}": labels left out — ` +
                        [
                            controls.length ? `controls with no name: ${controls.join(", ")}` : "",
                            announcements.length
                                ? `silent announcements: ${announcements.join(", ")}`
                                : "",
                        ]
                            .filter(Boolean)
                            .join("; "),
                );
            }),
    );

    const colOffset = () => (hasSelection() ? 1 : 0);

    const [columnOrderInner, setColumnOrderState] = createSignal<string[]>(
        untrack(() => p.defaultColumnOrder ?? []),
    );
    const columnOrder = () => (p.columnOrder !== undefined ? p.columnOrder : columnOrderInner());
    // Columns in display order: those named in `columnOrder` first, the rest after in their own order.
    const orderedColumns = createMemo(() => orderColumns(columns(), columnOrder()));
    // A hidden column is drawn anyway while nothing on screen could bring it back (P100-T1).
    const visibleColumns = createMemo(() =>
        shownColumns(orderedColumns(), hiddenColumnIds(), !!p.labels.columnVisibility),
    );
    /** A column the user can move: its own `movable`, else the grid's `movableColumns`. */
    const isMovable = (column: DataGridColumn): boolean => column.movable ?? p.movableColumns;

    const hidableColumns = createMemo(() => columns().filter((c) => c.hidable));

    // Each row's id is derived once, from its position in `rows`, so it
    // survives sorting, filtering and paging (spec/index.md §6 "Row identity").
    // `rowId` is read at call time, so an inline arrow does not defeat the memo.
    const rowIdRef = { current: p.rowId };
    rowIdRef.current = p.rowId;
    const entries = createMemo<Entry[]>(() =>
        p.rows.map((row, index) => ({ row, id: rowIdRef.current(row, index) })),
    );

    // Each cell's value and formatted text, read once per row object and column
    // (React re-renders every cell on every state change; the accessor and
    // formatter are the consumer's code and may be costly). Reset when `columns`
    // changes, so a new accessor or formatter is picked up.
    const cellCache = createMemo(() => {
        // A new cache whenever the columns change; rows are keys, so a replaced row object misses on its own.
        columns();
        return new WeakMap<DataGridRow, Map<string, DataGridCellContext>>();
    });
    function cellFor(column: DataGridColumn, row: DataGridRow): DataGridCellContext {
        let perRow = cellCache().get(row);
        if (!perRow) {
            perRow = new Map();
            cellCache().set(row, perRow);
        }
        let ctx = perRow.get(column.id);
        if (!ctx) {
            ctx = {
                value: defaultAccessor(column, row),
                formatted: formatCell(column, row),
                row,
                column,
            };
            perRow.set(column.id, ctx);
        }
        return ctx;
    }

    // One folded (lower-case, no diacritics) text per filterable cell, built once per rows/columns change
    // rather than reformatting every cell on every keystroke. Read only when a filter is active.
    const filterableColumns = createMemo(() => columns().filter((c) => c.filterable !== false));
    const searchIndexRef: { current: { key: unknown[]; index: string[][] } | null } = {
        current: null,
    };
    function searchIndex(): string[][] {
        const cached = searchIndexRef.current;
        if (cached && cached.key[0] === entries() && cached.key[1] === columns())
            return cached.index;
        const index = entries().map((entry) =>
            filterableColumns().map((column) =>
                foldText(
                    column.filterText
                        ? column.filterText(defaultAccessor(column, entry.row), entry.row)
                        : cellFor(column, entry.row).formatted,
                ),
            ),
        );
        searchIndexRef.current = { key: [entries(), columns()], index };
        return index;
    }

    // Every word of the filter must appear somewhere in the row (any order, any cells), ignoring case and diacritics.
    // With a field chosen, every word must be in that field's cell.
    function filterEntries(text: string, field: string = filterField()): Entry[] {
        if (server()) return entries();
        return filterRows(entries(), {
            terms: searchTerms(text),
            index: searchIndex,
            columnIds: filterableColumns().map((c) => c.id),
            field,
            rowFilter: p.rowFilter,
        });
    }

    const filteredEntries = createMemo(() => filterEntries(filter()));

    /** The sort keys in order: the primary, then `thenBy`, each with a real column and a direction. */
    const sortKeys = createMemo(() => resolveSortKeys(sort(), thenBy(), columns()));

    const sortRows = (list: Entry[]): Entry[] =>
        server()
            ? list
            : sortEntries(list, sortKeys(), {
                  read: (column, row) => cellFor(column, row).value,
                  locale: p.locale,
                  nulls: p.nulls,
              });
    const liveEntries = createMemo(() => sortRows(filteredEntries()));

    // `holdOrder`: the rows stay where they are while their data changes (P100-T4). The held order is remembered from one
    // reading to the next, and is not reactive: it follows the rows, it does not drive them.
    const heldRef: { current: HeldOrder | null } = { current: null };
    const shown = createMemo(() => {
        const next = holdEntries({
            // A server's new order is an answer to what the person asked for, so it is never held back.
            hold: (p.holdOrder ?? false) && !server(),
            key: JSON.stringify([sort(), thenBy(), filter(), filterField()]),
            held: heldRef.current,
            live: liveEntries(),
            all: entries(),
        });
        heldRef.current = next.held;
        return next;
    });
    const sortedEntries = () => shown().entries;
    const reportedPending = { current: NOTHING_PENDING };
    createEffect(
        () => shown().pending,
        (pending) =>
            untrack(() => {
                const last = reportedPending.current;
                if (
                    pending.added === last.added &&
                    pending.moved === last.moved &&
                    pending.leaving === last.leaving
                )
                    return;
                reportedPending.current = pending;
                p.onPendingRows?.(pending);
            }),
    );

    /** What orders the rows but has no header on screen to say so (P100-T3). */
    const hiddenSorts = createMemo(() =>
        p.labels.hiddenSort
            ? unseenSortKeys(sortKeys(), visibleColumns()).map((key) => ({
                  id: `${gridId}-hidden-sort-${key.column.id}`,
                  text: p.labels.hiddenSort!(key.column.header, key.direction),
              }))
            : [],
    );
    const describedBy = () =>
        [
            ...(p.coverageLabel ? [`${gridId}-coverage`] : []),
            ...hiddenSorts().map((s) => s.id),
        ].join(" ") || undefined;

    /** The id of the words that say which keys move a column, when there are such words and a column to move (P89-T2). */
    const moveHintId = () =>
        isGrid() &&
        p.labels.columnMoveHint &&
        visibleColumns().length > 1 &&
        visibleColumns().some(isMovable)
            ? `${gridId}-column-move-hint`
            : undefined;
    /** What a header is read with: what its rollup is, and which keys move it. */
    function headerDescription(column: DataGridColumn): string | undefined {
        const ids: string[] = [];
        if (column.type === "rollup" && p.labels.rollupDescription)
            ids.push(`${gridId}-${column.id}-description`);
        const moveHint = moveHintId();
        if (moveHint && isMovable(column)) ids.push(moveHint);
        return ids.join(" ") || undefined;
    }

    const count = () => rowTotal(sortedEntries().length, p.processing, p.totalRows);
    const plan = () => pagePlan(count().total, page(), p.pageSize);
    const pageCount = () => plan().pageCount;
    const clampedPage = () => plan().page;
    const pageStart = () => plan().start;
    // Where this page starts in `sortedEntries`: at the first, when the rows are one page already.
    const sliceStart = () => (count().onePage ? 0 : pageStart());
    const pageEntries = createMemo(() =>
        p.pageSize && !count().onePage
            ? sortedEntries().slice(sliceStart(), sliceStart() + p.pageSize)
            : sortedEntries(),
    );

    const lastCol = () => colOffset() + visibleColumns().length - 1;

    // Resolved once: reading a JSX prop builds its elements again.
    const failed = resolveChildren(() => p.failed);
    const hasFailed = createMemo(() => {
        const words = failed();
        return words !== undefined && words !== null && words !== false && words !== "";
    });
    // A grid whose rows could not be loaded shows none of them, whatever `rows` still holds.
    const shownRows = () => (hasFailed() ? 0 : pageEntries().length);

    // The roving position clamped to the cells that exist now. Filtering,
    // paging, or hiding a column can remove the cell focusedRow/focusedCol
    // name; without the clamp no cell would be tabbable and the grid would
    // drop out of the tab order (spec/index.md §8.20).
    const roving = () => clampRoving(focusedRow(), focusedCol(), shownRows(), lastCol());
    const activeRow = () => roving().row;
    const activeCol = () => roving().col;

    // Row position for assistive technology, only when pagination means the
    // DOM holds a subset of the rows (spec/index.md §8.21). Header row is 1.
    const rowCount = () =>
        hasFailed() && (p.rowCountUnknown || indexed())
            ? 1
            : p.rowCountUnknown
              ? -1
              : indexed()
                ? count().total + 1
                : undefined;
    const indexed = () => !!p.pageSize || !!p.virtualize || count().onePage;

    // ---- Windowing (virtualize): only the rows in view, plus the roving tab stop's row ----
    const [scrollTop, setScrollTop] = createSignal(0);
    const scrollRef: { current: HTMLDivElement | null | null } = { current: null };
    const renderItems = createMemo(() =>
        windowItems(shownRows(), activeRow, scrollTop, p.virtualize),
    );
    // The key is kept in the item: `For` also works out the key of the item it drew before, and an index alone would by then
    // name the record that has taken its place, so the rows would never move.
    const keyedItems = createMemo(() =>
        renderItems().map((item) =>
            item.kind === "row" ? { ...item, key: `row:${pageEntries()[item.index]?.id}` } : item,
        ),
    );

    /** Bring a body row into the scroll region. */
    function revealRow(index: number): void {
        if (!p.virtualize || index < 0) return;
        const next = scrollToReveal(index, scrollTop(), p.virtualize);
        if (next === scrollTop()) return;
        setScrollTop(next);
        if (scrollRef.current) scrollRef.current.scrollTop = next;
    }

    // O(1) membership instead of `selected.includes` per row.
    const selectedSet = createMemo(() => new Set(selected()));
    // The rows the select-all checkbox covers: every page of what the filter leaves, or this page.
    const selectAllEntries = () => (p.selectAllScope === "page" ? pageEntries() : sortedEntries());
    const allSelected = () =>
        selectAllEntries().length > 0 &&
        selectAllEntries().every((entry) => selectedSet().has(entry.id));
    const someSelected = () =>
        !allSelected() && selectAllEntries().some((entry) => selectedSet().has(entry.id));

    function announce(message: string | undefined): void {
        if (message) setStatusMessage(message);
    }

    function setSort(next: DataGridSort): void {
        setSortState(next);
        p.onSortChange?.(next);
    }

    function setPage(next: number): void {
        if (next === page()) return;
        setPageState(next);
        p.onPageChange?.(next);
    }

    /** A search was asked of the server, whose rows are not here yet, so nothing true can be said of it. */
    let awaitingRows = false;

    /** Say what the search found: at once, or in server mode when the rows arrive (§8.182). */
    function announceFilter(matches: () => number): void {
        if (server()) awaitingRows = true;
        else announce(p.labels.filterAnnouncement?.(matches(), p.rows.length));
    }
    // New rows are known by their ids: an application may well build a new array of the same rows each time it draws.
    const answer = createMemo(() =>
        JSON.stringify([
            server() ? entries().map((entry) => entry.id) : [],
            p.totalRows,
            p.busy,
            hasFailed(),
        ]),
    );
    createEffect(
        () => answer(),
        () =>
            untrack(() => {
                if (p.busy || hasFailed() || !awaitingRows) return;
                awaitingRows = false;
                announce(p.labels.pageStatus?.(clampedPage(), pageCount(), count().total));
            }),
    );

    // ---------------------------------------------------------------
    // Sorting
    // ---------------------------------------------------------------

    function ariaSortFor(column: DataGridColumn): DataGridSortDirection | undefined {
        if (!column.sortable) return undefined;
        if (sort().columnId === column.id) return sort().direction;
        return thenBy().find((k) => k.columnId === column.id)?.direction ?? "none";
    }

    /** 1 for the primary key, 2… for `thenBy`, only while more than one key is in force. */
    function sortOrderFor(column: DataGridColumn): number | undefined {
        if (sortKeys().length < 2) return undefined;
        const at = sortKeys().findIndex((k) => k.column.id === column.id);
        return at === -1 ? undefined : at + 1;
    }

    function setThenBy(next: DataGridSort[]): void {
        setThenByState(next);
        p.onThenByChange?.(next);
    }

    function toggleSort(column: DataGridColumn, additive = false): void {
        if (!column.sortable) return;
        const next = nextSort(sort(), thenBy(), column.id, additive);
        if (next.kind === "then") {
            setThenBy(next.thenBy);
            announce(p.labels.sortAnnouncement?.(column.header, next.direction));
            return;
        }
        if (next.clearsThenBy) setThenBy([]);
        setSort(next.sort);
        announce(p.labels.sortAnnouncement?.(column.header, next.sort.direction));
    }

    // ---------------------------------------------------------------
    // Filtering
    // ---------------------------------------------------------------

    function onFilterFieldChangeEvent(event: Event): void {
        const next = (event.currentTarget as HTMLSelectElement).value;
        setFilterFieldState(next);
        setPage(1);
        p.onFilterFieldChange?.(next);
        announceFilter(() => filterEntries(filter(), next).length);
    }

    function setFilter(next: string): void {
        setFilterState(next);
        setPage(1);
        p.onFilterChange?.(next);
        announceFilter(() => filterEntries(next).length);
    }

    /** Escape in the search field clears it. */
    function onFilterKeydown(event: KeyboardEvent): void {
        if (event.key === "Escape" && filter() !== "") {
            event.preventDefault();
            setFilter("");
        }
    }

    // ---------------------------------------------------------------
    // Selection
    // ---------------------------------------------------------------

    function isSelected(id: string): boolean {
        return selectedSet().has(id);
    }

    function setSelected(next: string[]): void {
        setSelectedState(next);
        p.onSelectionChange?.(next);
        announce(
            p.labels.selectionAnnouncement?.(
                next.length,
                hiddenSelectionCount(
                    next,
                    entries().map((entry) => entry.id),
                    sortedEntries().map((entry) => entry.id),
                ),
            ),
        );
    }

    /** `index` is the row's position in `sortedEntries`: `sliceStart` plus its place on the page. */
    function toggleRow(
        index: number,
        event?: { shiftKey?: boolean; ctrlKey?: boolean; metaKey?: boolean },
    ): void {
        const next = nextSelection({
            mode: p.selectionMode,
            selected: selected(),
            ids: sortedEntries().map((entry) => entry.id),
            index,
            anchorId: anchorIdRef.current,
            shift: event?.shiftKey,
            ctrl: event?.ctrlKey,
            meta: event?.metaKey,
        });
        if (next) setSelected(next);
        anchorIdRef.current = sortedEntries()[index].id;
    }

    function toggleSelectAll(): void {
        setSelected(
            nextSelectAll(
                selected(),
                selectAllEntries().map((entry) => entry.id),
            ),
        );
    }

    // ---------------------------------------------------------------
    // Column resize
    // ---------------------------------------------------------------

    function widthFor(column: DataGridColumn): number | undefined {
        return columnWidths[column.id] ?? column.width;
    }

    /** Inline style of a column's cells: its width, and its alignment where one is set. */
    function cellStyle(column: DataGridColumn): JSX.CSSProperties | undefined {
        const style: Record<string, string> = {};
        const width = widthFor(column);
        if (width) style.width = `${width}px`;
        // A width is only a wish to the browser, which squeezes a table whose columns do not all fit. One the person chose is kept.
        if (columnWidths[column.id]) style["min-width"] = `${width}px`;
        if (column.align) style["text-align"] = column.align;
        // A pinned column's distance from its edge: the widths of the pinned columns before it (start) or after it (end), once all are known.
        const offset = pinnedOffset(visibleColumns(), column, widthFor);
        if (offset !== undefined) style["--data-grid-pinned-offset"] = `${offset}px`;
        return Object.keys(style).length > 0 ? (style as JSX.CSSProperties) : undefined;
    }

    /** A reduction of one column over every row that passes the filter (not only the current page), for a footer total. */
    function footerAggregate(columnId: string, kind: DataGridAggregate): unknown {
        const column = columns().find((c) => c.id === columnId);
        if (!column) return undefined;
        return aggregateValues(
            kind,
            sortedEntries().map((e) => defaultAccessor(column, e.row)),
        );
    }

    function setWidth(column: DataGridColumn, width: number): void {
        setColumnWidths((draft) => {
            draft[column.id] = clampWidth(width, MIN_COLUMN_WIDTH);
        });
    }

    function onResizeKeydown(column: DataGridColumn, event: KeyboardEvent): void {
        resizeByKey(event, widthFor(column), (width) => setWidth(column, width));
    }

    const resize = createGridResize();
    onSettled(() => resize.stop);

    /** A press on another control of the grid leaves the editor; the edit is saved once its click has arrived (P89-T1f). */
    const press = createEditPress();
    onSettled(() => press.watch(rootRef.current!));

    function onResizePointerDown(column: DataGridColumn, event: PointerEvent): void {
        resize.start(event, event.currentTarget as HTMLElement, widthFor(column), (width) =>
            setWidth(column, width),
        );
    }

    // ---------------------------------------------------------------
    // Column visibility
    // ---------------------------------------------------------------

    function toggleColumnVisibility(columnId: string): void {
        setHiddenColumnIds((current) => toggled(current, columnId));
    }

    // ---------------------------------------------------------------
    // Pagination
    // ---------------------------------------------------------------

    function goToPage(next: number): void {
        const target = Math.min(Math.max(next, 1), pageCount());
        if (target === clampedPage()) return;
        setPage(target);
        announce(p.labels.pageAnnouncement?.(target, pageCount()));
    }

    // ---------------------------------------------------------------
    // Roving-tabindex grid keyboard navigation (WAI-ARIA APG Grid pattern)
    // ---------------------------------------------------------------

    // Focus is moved after the commit that makes the target cell the tab stop,
    // and only after a user action — mounting the grid never takes focus.
    let focusWaits = false; // the record that is to have the focus has moved, and the roving position has yet to follow it
    createEffect(focusRequest, (request) => {
        if (!request) return;
        untrack(() => {
            const at = pageEntries().findIndex((entry) => entry.id === focusedRowIdRef.current);
            focusWaits = at >= 0 && at !== focusedRow();
            if (focusWaits) return;
            rootRef.current
                ?.querySelector<HTMLElement>(
                    '.data-table-th[tabindex="0"], .data-table-td[tabindex="0"]',
                )
                ?.focus({ preventScroll: true });
        });
    });

    // When the rows on the page change, the roving position follows its record by id; a record that has left the page
    // leaves the position where it is, clamped (§8.150). Declared after the focus effect above, so the focus it asks for
    // is taken on the next commit, once the record's cell is the tab stop.
    createEffect(
        () => {
            pageEntries();
            // Read before the rows move: moving a row in the document drops the focus inside it.
            const active = document.activeElement;
            // A new object each time: an effect given the same value again does not run.
            return {
                rowHadFocus:
                    !!rootRef.current?.contains(active) && !!active?.closest(".data-table-body"),
            };
        },
        ({ rowHadFocus }) =>
            untrack(() => {
                const id = focusedRowIdRef.current;
                if (id === null) return;
                const index = pageEntries().findIndex((entry) => entry.id === id);
                if (index < 0) return;
                // A changed row's cells are drawn again, so its focus can be gone though it kept its place.
                const lost = !rootRef.current?.contains(document.activeElement);
                if (focusWaits || (rowHadFocus && (lost || index !== focusedRow())))
                    pendingFocusRef.current = true;
                focusWaits = false;
                if (index === focusedRow()) return;
                setFocusedRow(index);
            }),
    );

    /** Move `columnId` to sit at `toVisibleIndex` among the visible columns. Returns whether it moved. */
    function moveColumn(columnId: string, toVisibleIndex: number): boolean {
        const moved = moveColumnOrder(
            visibleColumns().map((c) => c.id),
            orderedColumns().map((c) => c.id),
            columnId,
            toVisibleIndex,
        );
        if (!moved) return false;
        setColumnOrderState(moved.order);
        p.onColumnOrderChange?.(moved.order);
        const column = columns().find((c) => c.id === columnId)!;
        announce(p.labels.columnMoveAnnouncement?.(column.header, moved.to + 1, moved.count));
        return true;
    }

    const columnDrag = createGridColumnDrag();
    onSettled(() => columnDrag.stop);

    function onHeaderDrop(targetId: string, event: DragEvent): void {
        const id = columnDrag.drop(event);
        if (id === undefined || id === targetId) return;
        const to = visibleColumns().findIndex((c) => c.id === targetId);
        if (to >= 0) moveColumn(id, to);
    }

    function moveFocus(row: number, col: number): void {
        const nextRow = Math.min(Math.max(row, -1), pageEntries().length - 1);
        setFocusedRow(nextRow);
        focusedRowIdRef.current = nextRow >= 0 ? (pageEntries()[nextRow]?.id ?? null) : null;
        setFocusedCol(Math.min(Math.max(col, 0), lastCol()));
        revealRow(nextRow);
        pendingFocusRef.current = true;
    }

    // ---------------------------------------------------------------
    // Export (CSV / TSV / Excel)
    // ---------------------------------------------------------------

    const exportColumns = () => visibleColumns().filter((c) => c.exportable !== false);
    // "selected" is what the person chose, also when a filter hides some of it (P100-T2).
    const exportEntries = () =>
        p.exportScope === "selected"
            ? sortRows(entries().filter((entry) => selectedSet().has(entry.id)))
            : sortedEntries();
    const hasExportButtons = () =>
        !!(p.labels.exportCsv || p.labels.exportTsv || p.labels.exportExcel || p.labels.copy);

    function buildExportTable(format: ExportFormat) {
        return buildExportRows({
            columns: exportColumns(),
            rows: exportEntries().map((entry) => entry.row),
            formulas: format === "xlsx" && p.exportFormulas,
            utcHeader: p.labels.exportUtcHeader,
            read: defaultAccessor,
            text: formatCell,
        });
    }

    /** Copy the export (what a download would hold) to the clipboard as tab-separated text. `onCopy` may return false to take over. */
    async function runCopy(): Promise<void> {
        const table = buildExportTable("tsv");
        const text = toClipboardText(table);
        if (p.onCopy?.({ text, rowCount: table.rows.length }) === false) return;
        const ok = await copyToClipboard(text);
        announce(ok ? p.labels.copyAnnouncement?.(table.rows.length) : p.labels.copyFailed);
    }

    function runExport(format: ExportFormat): void {
        const table = buildExportTable(format);
        const filename = exportFilename(p.exportFilename, format);
        const blob = exportBlob(table, format, { sheetName: p.exportFilename });
        const count = table.rows.length;
        if (p.onExport?.({ format, filename, rowCount: count, blob }) === false) return;
        downloadBlob(blob, filename);
        announce(p.labels.exportAnnouncement?.(format, count, filename));
    }

    // ---------------------------------------------------------------
    // Cell editing
    // ---------------------------------------------------------------

    type Editing = CellDraft & {
        rowId: string;
        columnId: string;
        error?: string;
        invalid?: boolean;
    };

    const [editing, setEditingState] = createSignal<Editing | null>(null);
    // Mirrors `editing` synchronously, so a blur that follows a commit in the same tick sees it already closed.
    const editingRef: { current: Editing | null | null } = { current: null };
    function setEditing(next: Editing | null): void {
        editingRef.current = next;
        setEditingState(next);
    }

    /** A cell, and what it says when a save failed with no editor open (a radio choice, an undo). */
    type SaveAt = { rowId: string; columnId: string; text?: string };

    // One save at a time, so its answer always has a cell to go back to (§8.170). Handlers read the ref; the state draws.
    const savingRef = { current: null as SaveAt | null };
    const [saving, setSavingState] = createSignal<SaveAt | null>(null);
    const [saveError, setSaveError] = createSignal<SaveAt | null>(null);
    function setSaving(next: SaveAt | null): void {
        savingRef.current = next;
        setSavingState(next);
    }

    // Set when the grid is disposed, so the answer to a save no longer reaches it.
    let gone = false;
    onSettled(() => () => {
        gone = true;
    });

    const isAt = (at: SaveAt | Editing | null, rowId: string, columnId: string): boolean =>
        at?.rowId === rowId && at.columnId === columnId;

    /** Whether an edit has to wait for the save under way; says which one it waits for. */
    function waitsForSave(): boolean {
        const at = savingRef.current;
        if (!at) return false;
        const column = columns().find((c) => c.id === at.columnId);
        if (column) announce(p.labels.savingEdit?.(column.header));
        return true;
    }

    /**
     * Hands an edit to `onCellEdit`. `saved` runs once the edit is certain: at once, or when the promise it returned resolves.
     * Until then the cell is busy, and a rejection keeps the draft and says so. Returns whether it is certain already.
     */
    function report(edit: DataGridCellEdit, column: DataGridColumn, saved: () => void): boolean {
        const at = { rowId: edit.rowId, columnId: edit.columnId };
        setSaveError(null);
        // Set before the call: whatever it does (a dialog that takes the focus, say) must not commit the edit again.
        setSaving(at);
        let result: unknown;
        try {
            result = p.onCellEdit?.(edit);
        } finally {
            if (!isPendingSave(result)) setSaving(null);
        }
        if (!isPendingSave(result)) {
            saved();
            return true;
        }
        // Cleared first, so the same failure twice is announced twice.
        setStatusMessage(p.labels.savingEdit?.(column.header) ?? "");
        const settle = (finish: () => void): void => {
            const root = rootRef.current;
            if (gone || !root) return;
            const inEditor = !!root
                .querySelector("[data-editing]")
                ?.contains(document.activeElement);
            setSaving(null);
            finish();
            if (inEditor && !editingRef.current) pendingFocusRef.current = true;
        };
        result.then(
            () => settle(saved),
            (reason: unknown) => settle(() => refuseSave(at, column, reason)),
        );
        return false;
    }

    function refuseSave(at: SaveAt, column: DataGridColumn, reason: unknown): void {
        const text = saveErrorText(reason, p.labels.saveFailed?.(column.header));
        const current = editingRef.current;
        if (current && isAt(current, at.rowId, at.columnId))
            setEditing({ ...current, error: text || undefined, invalid: true });
        else setSaveError({ ...at, text });
        announce(text === reason ? (p.labels.editError?.(column.header, text) ?? text) : text);
        warnMissingProp(
            "DataGrid",
            "labels.saveFailed",
            text,
            "A save failed and nothing says so.",
        );
    }

    // Set when typing opened the editor (`editOnType`), so the caret goes after the typed key instead of selecting it.
    let openedByTyping = false;

    function startEdit(entry: Entry, column: DataGridColumn, typed?: string): void {
        if (!usesCellEditor(column) || waitsForSave()) return;
        setSaveError(null);
        openedByTyping = typed !== undefined;
        setEditing({
            rowId: entry.id,
            columnId: column.id,
            ...beginEdit(column, heldValue(column, entry.row, defaultAccessor), p.locale),
            ...(typed !== undefined ? { draft: typed } : {}),
        });
    }

    /** Accepted cell edits, for Ctrl/Cmd+Z. The consumer owns the data, so an undo is reported through `onCellEdit` like any edit. */
    const historyRef: { current: EditHistory } = { current: EMPTY_HISTORY };

    /** Put an earlier cell value back, or re-apply it, through `onCellEdit`. */
    function stepHistory(direction: "undo" | "redo"): void {
        if (waitsForSave()) return;
        // Never over a later change (P80-T2): the cell must still hold what the step left, and its column still be
        // editable (P98-T5), or the step is dropped.
        const stack = direction === "undo" ? historyRef.current.undo : historyRef.current.redo;
        const top = stack[stack.length - 1];
        if (!top) return;
        const entry = entries().find((e) => e.id === top.ownerId);
        const column = columns().find((c) => c.id === top.fieldId);
        const now =
            entry && column
                ? {
                      current: heldValue(column, entry.row, defaultAccessor),
                      equals: isEditableColumn(column) ? sameValue : () => false,
                  }
                : undefined;
        const step =
            direction === "undo"
                ? undoEdit(historyRef.current, now)
                : redoEdit(historyRef.current, now);
        if (step.skipped) {
            historyRef.current = step.history;
            if (column) announce(p.labels.undoSkipped?.(column.header));
            return;
        }
        if (!step.record || !entry || !column) return;
        const { value, previous } = step.record;
        const restored = direction === "undo" ? previous : value;
        const replaced = direction === "undo" ? value : previous;
        report(
            {
                rowId: entry.id,
                row: entry.row,
                columnId: column.id,
                value: restored,
                previous: replaced,
            },
            column,
            () => {
                // Only now: a step whose save failed is still there to try again.
                historyRef.current = step.history;
                const text = column.format
                    ? column.format(restored, entry.row)
                    : String(restored ?? "");
                announce(
                    (direction === "undo"
                        ? p.labels.undoAnnouncement
                        : p.labels.redoAnnouncement)?.(column.header, text),
                );
            },
        );
    }

    /** Validate and report one new value for a cell. Returns false (and keeps editing, if the editor is open) when it is refused or still being saved. */
    function commitValue(entry: Entry, column: DataGridColumn, value: unknown): boolean {
        if (waitsForSave()) return false;
        // A half-filled number or date reads as blank: it is refused, never saved over the value.
        const open = editingRef.current;
        const half =
            open?.rowId === entry.id &&
            open.columnId === column.id &&
            isHalfFilled(rootRef.current);
        const message = half ? undefined : column.validate?.(value, entry.row);
        const previous = heldValue(column, entry.row, defaultAccessor);
        const invalidType = isInvalidEdit(column, value, previous);
        if (half || message || invalidType) {
            const text = message ?? p.labels.invalidValue?.(column.header, column.type ?? "") ?? "";
            const current = editingRef.current;
            if (current) setEditing({ ...current, error: text || undefined, invalid: true });
            announce(p.labels.editError?.(column.header, text));
            return false;
        }
        if (sameValue(value, previous)) {
            setEditing(null);
            return true;
        }
        return report(
            { rowId: entry.id, row: entry.row, columnId: column.id, value, previous },
            column,
            () => {
                setEditing(null);
                historyRef.current = recordEdit(historyRef.current, {
                    ownerId: entry.id,
                    fieldId: column.id,
                    value,
                    previous,
                });
                announce(
                    p.labels.editAnnouncement?.(
                        column.header,
                        column.format ? column.format(value, entry.row) : String(value ?? ""),
                    ),
                );
            },
        );
    }

    function commitEdit(choice?: { value: unknown }, refocus = true): void {
        const current = editingRef.current;
        if (!current) return;
        const entry = entries().find((e) => e.id === current.rowId);
        const column = columns().find((c) => c.id === current.columnId);
        if (!entry || !column) {
            setEditing(null);
            return;
        }
        if (!usesCellEditor(column)) {
            cancelEdit(false, refocus);
            return;
        }
        const original = heldValue(column, entry.row, defaultAccessor);
        if (!current.matchesOriginal(original)) {
            cancelEdit(true, refocus);
            return;
        }
        const value = choice ? choice.value : parseEdit(column, entry.row, current, original);
        if (commitValue(entry, column, value) && refocus) pendingFocusRef.current = true;
    }

    function cancelEdit(conflict = false, refocus = true): void {
        const current = editingRef.current;
        // A save under way cannot be called back, so its editor waits for the answer.
        if (!current || waitsForSave()) return;
        setEditing(null);
        const column = columns().find((c) => c.id === current.columnId);
        if (column)
            announce(
                (conflict ? p.labels.editConflict?.(column.header) : undefined) ??
                    p.labels.editCancelAnnouncement?.(column.header),
            );
        if (refocus) pendingFocusRef.current = true;
    }

    /** The person has left the editor: the edit is saved, and the focus stays where they went. When another window took it, it goes to the cell. */
    function onEditorLeave(event: FocusEvent): void {
        const to = event.relatedTarget as Node | null;
        // The time-zone editor is two controls: moving between them is not leaving.
        if (!editingRef.current || (event.currentTarget as HTMLElement).contains(to)) return;
        const { session } = editingRef.current;
        const refocus = !to && document.activeElement === event.target;
        press.left(() => {
            if (editingRef.current?.session === session) commitEdit(undefined, refocus);
        });
    }

    function onEditorKeydown(event: KeyboardEvent): void {
        // The editor owns its keys; none may reach the grid's own handler.
        event.stopPropagation();
        // While an input method is composing (a candidate list is open), Enter picks the candidate and
        // Escape cancels the composition: neither commits nor cancels the edit. Some browsers report
        // the confirming Enter with `isComposing` already false, but keyCode 229.
        if (event.isComposing || event.keyCode === 229) return;
        if (event.key === "Enter") {
            event.preventDefault();
            commitEdit();
        } else if (event.key === "Escape") {
            event.preventDefault();
            cancelEdit();
        }
    }

    function setDraft(draft: string): void {
        const current = editingRef.current;
        if (current && !savingRef.current)
            setEditing({ ...current, draft, error: undefined, invalid: false });
    }

    /** Focus and select the editor's text as it appears (a stable callback ref: it runs on mount only). */
    // The editor's element, set by its ref. A ref runs before the element is in the document, where focus() does
    // nothing, so the effect below focuses it once the edit has opened and the DOM is up to date.
    let editorEl: HTMLInputElement | HTMLSelectElement | null = null;
    const focusEditor = (node: HTMLInputElement | HTMLSelectElement | null): void => {
        editorEl = node;
    };
    // A memo, so the effect runs when another cell opens and not on every key typed or error shown.
    const editingKey = createMemo(() => {
        const e = editing();
        return e ? `${e.rowId}\u0000${e.columnId}` : null;
    });
    createEffect(editingKey, (key) => {
        const node = editorEl;
        if (!key || !node?.isConnected) return;
        node.focus();
        if (openedByTyping && node instanceof HTMLInputElement && node.type === "text") {
            node.setSelectionRange(node.value.length, node.value.length);
        } else if (node instanceof HTMLInputElement && node.type === "text") node.select();
        openedByTyping = false;
    });

    function activateFocusedCell(): void {
        if (activeCol() === 0 && hasSelection()) {
            if (activeRow() === -1) {
                if (p.selectionMode === "multiple") toggleSelectAll();
            } else {
                toggleRow(sliceStart() + activeRow());
            }
            return;
        }
        const column = visibleColumns()[activeCol() - colOffset()];
        if (!column) return;
        if (activeRow() === -1) {
            toggleSort(column);
        }
    }

    // ---------------------------------------------------------------
    // Widgets inside cells (APG grid: interactive cell contents)
    // ---------------------------------------------------------------

    // Widgets in body cells are not tab stops, so Tab leaves the grid in one step.
    // Re-run whenever what is on screen could have changed.
    createEffect(
        () => [pageEntries(), visibleColumns(), isGrid(), scrollTop()],
        () =>
            untrack(() => {
                const root = rootRef.current;
                if (!root || !isGrid()) return;
                normaliseWidgets(root);
            }),
    );

    /** Pointer or programmatic focus on a cell moves the roving position to it. */
    function onGridFocus(event: FocusEvent): void {
        const target = event.target as HTMLElement;
        const cell = target.closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        setFocusedRow(Number(cell.dataset.row));
        focusedRowIdRef.current =
            Number(cell.dataset.row) >= 0
                ? (pageEntries()[Number(cell.dataset.row)]?.id ?? null)
                : null;
        setFocusedCol(Number(cell.dataset.col));
        // Focus arriving on a widget (a click, or Tab inside the cell) makes the cell's widgets tab stops.
        if (
            target !== cell &&
            !target.closest("[data-grid-own]") &&
            cell.closest(".data-table-body")
        ) {
            markEntered(cell);
        }
    }

    function onGridBlur(event: FocusEvent): void {
        const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        const next = event.relatedTarget as Node | null;
        if (next && cell.contains(next)) return;
        leaveCell(cell);
    }

    /** A click on a body cell, outside any widget, activates its row. */
    function onGridClick(event: MouseEvent): void {
        if (!p.onRowActivate) return;
        const target = event.target as HTMLElement;
        const cell = target.closest<HTMLElement>("[data-row][data-col]");
        if (!cell || cell.closest(".data-table-head")) return;
        if (target.closest(WIDGET_SELECTOR) || target.closest("[data-grid-own]")) return;
        const entry = pageEntries()[Number(cell.dataset.row)];
        if (entry) p.onRowActivate(entry.row, entry.id);
    }

    /** A double click on an editable body cell starts editing it. */
    function onGridDoubleClick(event: MouseEvent): void {
        const target = event.target as HTMLElement;
        const cell = target.closest<HTMLElement>("[data-row][data-col]");
        if (
            !cell ||
            cell.closest(".data-table-head") ||
            target.closest("input, button, select, textarea")
        )
            return;
        const entry = pageEntries()[Number(cell.dataset.row)];
        const column = visibleColumns()[Number(cell.dataset.col) - colOffset()];
        if (entry && column && usesCellEditor(column)) startEdit(entry, column);
    }

    const TYPEAHEAD_WINDOW_MS = () => 700;
    const typeaheadRef: { current: TypeaheadState } = { current: { prefix: "", at: 0 } };

    function onGridKeydown(event: KeyboardEvent): void {
        const target = event.target as HTMLElement;
        const cell = target.closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        // A key pressed on a widget inside a cell belongs to the widget: the caret moves in a field, a select
        // opens, a link follows. Only Escape is the grid's, and it hands focus back to the cell.
        if (target !== cell && !target.closest("[data-grid-own]")) {
            if (event.key === "Escape") {
                event.preventDefault();
                leaveCell(cell);
                cell.focus({ preventScroll: true });
            }
            return;
        }
        // In a right-to-left layout the horizontal arrows swap: ArrowLeft goes to the next cell (`key` is the logical key).
        const key = logicalKey(event.key, isRtl(cell));
        if (event.altKey && activeRow() === -1 && (key === "ArrowRight" || key === "ArrowLeft")) {
            const column = visibleColumns()[activeCol() - colOffset()];
            if (column && isMovable(column)) {
                event.preventDefault();
                const delta = key === "ArrowRight" ? 1 : -1;
                if (moveColumn(column.id, activeCol() - colOffset() + delta))
                    moveFocus(-1, activeCol() + delta);
                else announce(p.labels.columnMoveBlocked?.(column.header));
                return;
            }
        }
        const historyAction = p.onCellEdit && target === cell ? historyKey(event) : null;
        if (historyAction) {
            event.preventDefault();
            stepHistory(historyAction);
            return;
        }
        // `editOnType` (P80-T3): a printable key opens the editor with that key as the draft, and a key an input method is
        // composing opens it empty and is left to the input method, so the composition lands in the field.
        if (target === cell && cell.closest(".data-table-body")) {
            const entry = pageEntries()[Number(cell.dataset.row)];
            const column = visibleColumns()[Number(cell.dataset.col) - colOffset()];
            const composing = event.isComposing || event.key === "Process";
            if (
                entry &&
                column?.editOnType &&
                usesCellEditor(column) &&
                (column.editor ?? "text") === "text" &&
                (composing || isTypeaheadKey(event))
            ) {
                if (!composing) event.preventDefault();
                startEdit(entry, column, composing ? "" : event.key);
                return;
            }
        }
        // Type-ahead in the focused column: letters typed in quick succession move to the next row whose cell text starts with them.
        if (isTypeaheadKey(event) && target === cell && activeRow() >= 0) {
            const column = visibleColumns()[activeCol() - colOffset()];
            if (column) {
                const state = nextTypeaheadState(
                    typeaheadRef.current,
                    event.key,
                    Date.now(),
                    TYPEAHEAD_WINDOW_MS(),
                );
                const hit = findTypeaheadMatch(
                    pageEntries().map((entry) => formatCell(column, entry.row)),
                    activeRow(),
                    state.prefix,
                );
                if (hit !== -1) {
                    typeaheadRef.current = state;
                    event.preventDefault();
                    moveFocus(hit, activeCol());
                    return;
                }
            }
        }
        const move = gridMove(
            event,
            { row: activeRow(), col: activeCol() },
            {
                firstRow: -1,
                lastRow: pageEntries().length - 1,
                lastCol: lastCol(),
                pageStep: p.pageSize ?? 10,
                rtl: isRtl(cell),
            },
        );
        if (move) {
            event.preventDefault();
            moveFocus(move.row, move.col);
            return;
        }
        switch (key) {
            case "F2": {
                const entry = pageEntries()[Number(cell.dataset.row)];
                const column = visibleColumns()[Number(cell.dataset.col) - colOffset()];
                if (target === cell && entry && column && usesCellEditor(column)) {
                    event.preventDefault();
                    startEdit(entry, column);
                }
                break;
            }
            case "Enter":
            case " ":
                event.preventDefault();
                if (event.key === "Enter" && target === cell && cell.closest(".data-table-body")) {
                    const entry = pageEntries()[Number(cell.dataset.row)];
                    const column = visibleColumns()[Number(cell.dataset.col) - colOffset()];
                    if (entry && column && usesCellEditor(column)) {
                        startEdit(entry, column);
                        break;
                    }
                }
                if (
                    target === cell &&
                    cell.closest(".data-table-body") &&
                    !cell.querySelector("[data-grid-own]")
                ) {
                    // A cell with a widget in it is entered; one without activates its row.
                    if (enterCell(cell)) break;
                    if (event.key === "Enter" && p.onRowActivate) {
                        const entry = pageEntries()[Number(cell.dataset.row)];
                        if (entry) p.onRowActivate(entry.row, entry.id);
                        break;
                    }
                }
                activateFocusedCell();
                break;
        }
    }

    // ---------------------------------------------------------------
    // Persistence (view state only: widths, hidden columns, sort — never rows/selection)
    // ---------------------------------------------------------------

    // Restoring and writing are separate steps: the first commit must not overwrite
    // what is stored with the defaults before the stored view has been applied.
    const [hydrated, setHydrated] = createSignal(false);

    createEffect(
        () => [p.storageKey],
        () =>
            untrack(() => {
                if (!p.storageKey) return;
                const restored = restoreViewState<DataGridSort>(p.storageKey, {
                    ...viewStateColumns(p.columns, !!p.labels.columnVisibility),
                    upgrade: p.storageUpgrade,
                });
                if (restored) p.onViewRestore?.(restored.report);
                const saved = restored?.view;
                if (saved) {
                    if (saved.columnWidths) {
                        const widths = saved.columnWidths;
                        setColumnWidths((draft) => {
                            Object.assign(draft, widths);
                        });
                    }
                    if (saved.hiddenColumnIds) setHiddenColumnIds(new Set(saved.hiddenColumnIds));
                    if (saved.sort) setSort(saved.sort);
                    if (saved.columnOrder) setColumnOrderState(saved.columnOrder);
                }
                setHydrated(true);
            }),
    );

    createEffect(
        () => [
            p.storageKey,
            hydrated(),
            { ...columnWidths },
            hiddenColumnIds(),
            sort(),
            columnOrder(),
        ],
        () =>
            untrack(() => {
                if (!p.storageKey || !hydrated()) return;
                saveViewState(p.storageKey, {
                    columnWidths: { ...columnWidths },
                    hiddenColumnIds: [...hiddenColumnIds()],
                    sort: sort(),
                    columnOrder: columnOrder(),
                });
            }),
    );

    // ---------------------------------------------------------------
    // Render
    // ---------------------------------------------------------------

    /** A link value: an `<a>` only for a safe scheme, text otherwise. */
    function linkBody(ctx: DataGridCellContext): JSX.Element {
        const link = linkParts(ctx.value);
        if (!link) return null;
        const href = safeHref(link.href);
        if (!href) {
            // An address with an unsafe scheme is shown as text, never as a link.
            return (
                <span class="data-grid-link data-grid-link-unsafe">{link.label ?? link.href}</span>
            );
        }
        return (
            <a
                class="data-grid-link"
                href={href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noopener noreferrer" : undefined}
            >
                {link.label ?? link.href}
                {link.external && p.labels.opensInNewTab && (
                    <>
                        <span class="data-grid-visually-hidden">
                            {"\u00a0"}
                            {p.labels.opensInNewTab(link.label ?? link.href)}
                        </span>
                    </>
                )}
            </a>
        );
    }

    function personBody(column: DataGridColumn, ctx: DataGridCellContext): JSX.Element {
        const people = peopleOf(ctx.value);
        if (people.length === 0) return null;
        const shown =
            column.maxPeople !== undefined
                ? people.slice(0, Math.max(0, column.maxPeople))
                : people;
        return (
            <ul class="data-grid-people">
                {shown.map((person) => (
                    <li class="data-grid-person">
                        {column.avatar && (
                            <span
                                class="data-grid-avatar"
                                aria-hidden="true"
                            >
                                {column.avatar({ person })}
                            </span>
                        )}
                        <span class="data-grid-person-name">{personName(person)}</span>
                    </li>
                ))}
                {shown.length < people.length && p.labels.morePeople && (
                    <li class="data-grid-people-more">
                        {p.labels.morePeople(people.length - shown.length)}
                    </li>
                )}
            </ul>
        );
    }

    function fileBody(entry: Entry, column: DataGridColumn, ctx: DataGridCellContext): JSX.Element {
        const files = filesOf(ctx.value);
        const rowLabel = visibleColumns()[0]
            ? cellFor(visibleColumns()[0], entry.row).formatted
            : entry.id;
        return (
            <>
                {files.length > 0 && (
                    <ul class="data-grid-files">
                        {files.map((file) => {
                            const href = file.href ? safeHref(file.href) : null;
                            return (
                                <li class="data-grid-file">
                                    {href ? (
                                        <a
                                            class="data-grid-link"
                                            href={href}
                                        >
                                            {file.name}
                                        </a>
                                    ) : (
                                        <span class="data-grid-file-name">{file.name}</span>
                                    )}
                                    {file.size !== undefined && column.formatSize && (
                                        <>
                                            {" "}
                                            <span class="data-grid-file-size">
                                                {column.formatSize(file.size)}
                                            </span>
                                        </>
                                    )}
                                    {column.editable && p.labels.removeFile && (
                                        <button
                                            type="button"
                                            class="data-grid-file-remove"
                                            tabindex={isGrid() ? -1 : undefined}
                                            aria-label={p.labels.removeFile(file.name)}
                                            onClick={() =>
                                                p.onFileRemove?.({
                                                    rowId: entry.id,
                                                    row: entry.row,
                                                    columnId: column.id,
                                                    fileId: file.id,
                                                })
                                            }
                                        />
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                )}
                {column.editable && (
                    <input
                        type="file"
                        class="data-grid-file-input"
                        aria-label={p.labels.fileInput?.(column.header, rowLabel) ?? column.header}
                        multiple={column.multiple !== false}
                        accept={column.accept}
                        tabindex={isGrid() ? -1 : undefined}
                        onChange={(e) => {
                            const input = e.target;
                            const chosen = Array.from(input.files ?? []);
                            if (chosen.length > 0)
                                p.onFilesSelected?.({
                                    rowId: entry.id,
                                    row: entry.row,
                                    columnId: column.id,
                                    files: chosen,
                                });
                            input.value = "";
                        }}
                    />
                )}
            </>
        );
    }

    /** Files dropped on an editable file cell: the same report as the file input. The grid uploads nothing. */
    function onFileDrop(entry: Entry, column: DataGridColumn, event: DragEvent): void {
        const dropped = Array.from(event.dataTransfer?.files ?? []);
        if (dropped.length === 0) return;
        event.preventDefault();
        const files = column.multiple === false ? dropped.slice(0, 1) : dropped;
        p.onFilesSelected?.({ rowId: entry.id, row: entry.row, columnId: column.id, files });
    }

    function cellBody(entry: Entry, column: DataGridColumn, ctx: DataGridCellContext): JSX.Element {
        const rowLabel = () =>
            visibleColumns()[0] ? cellFor(visibleColumns()[0], entry.row).formatted : entry.id;
        if (editing() && editing()!.rowId === entry.id && editing()!.columnId === column.id) {
            const errorId = `${gridId}-editor-error`;
            const common = {
                class: "data-grid-cell-editor",
                "aria-label":
                    (column.type === "formula"
                        ? p.labels.formulaEditor?.(column.header)
                        : undefined) ??
                    p.labels.cellEditor?.(column.header) ??
                    column.header,
                // Getters, so the spread stays live: the editor is built once per edit, its state changes under it.
                get "aria-invalid"() {
                    return editing()?.error || editing()?.invalid ? ("true" as const) : undefined;
                },
                get "aria-describedby"() {
                    return editing()?.error ? errorId : undefined;
                },
                onKeyDown: onEditorKeydown,
                onBlur: onEditorLeave,
            };
            const groups = [
                ...new Set(
                    (column.options ?? []).filter((o) => o.group).map((o) => o.group as string),
                ),
            ];
            if (column.editor === "person" && column.personEditor) {
                return (
                    <>
                        {column.personEditor({
                            value: ctx.value,
                            ...personActions(
                                editing()!.session,
                                () => editingRef.current,
                                commitEdit,
                                cancelEdit,
                            ),
                        })}
                    </>
                );
            }
            if (column.editor === "time-zone") {
                return (
                    <>
                        <span
                            class="data-grid-zoned-editor"
                            role="group"
                            aria-label={p.labels.cellEditor?.(column.header) ?? column.header}
                            onFocusOut={onEditorLeave}
                        >
                            <input
                                class="data-grid-cell-editor"
                                aria-label={p.labels.cellEditor?.(column.header) ?? column.header}
                                aria-invalid={attr(
                                    editing()!.error || editing()!.invalid ? "true" : undefined,
                                )}
                                aria-describedby={editing()!.error ? errorId : undefined}
                                onKeyDown={onEditorKeydown}
                                ref={[focusEditor, liveValue(() => editing()?.draft)]}
                                type="time"
                                step={1}
                                readonly={!!saving()}
                                defaultValue={editing()!.draft}
                                onInput={(e) => setDraft(e.currentTarget.value)}
                            />
                            <select
                                class="data-grid-cell-editor data-grid-zone-editor"
                                aria-label={p.labels.timeZone?.(column.header) ?? column.header}
                                aria-invalid={attr(
                                    editing()!.error || editing()!.invalid ? "true" : undefined,
                                )}
                                aria-describedby={editing()!.error ? errorId : undefined}
                                onKeyDown={onEditorKeydown}
                                aria-disabled={attr(saving() ? "true" : undefined)}
                                value={editing()!.zone}
                                onChange={(e) => {
                                    const current = editingRef.current;
                                    // A select has no read-only state, so a choice made during a save is put back.
                                    if (current && savingRef.current)
                                        e.currentTarget.value = current.zone ?? "";
                                    else if (current)
                                        setEditing({
                                            ...current,
                                            zone: e.currentTarget.value,
                                            error: undefined,
                                            invalid: false,
                                        });
                                }}
                            >
                                {(column.timeZones ?? []).map((option) => (
                                    <option
                                        value={option.id}
                                        disabled={option.disabled}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </span>
                        {editing()!.error && (
                            <span
                                class="data-grid-cell-error"
                                id={errorId}
                            >
                                {editing()!.error}
                            </span>
                        )}
                    </>
                );
            }
            return (
                <>
                    {column.editor === "select" ? (
                        <select
                            {...common}
                            ref={focusEditor}
                            aria-disabled={attr(saving() ? "true" : undefined)}
                            value={editing()!.draft}
                            onChange={(e) => {
                                if (savingRef.current)
                                    e.currentTarget.value = editingRef.current?.draft ?? "";
                                else setDraft(e.currentTarget.value);
                            }}
                        >
                            <option value="" />
                            {(column.options ?? [])
                                .filter((o) => !o.group)
                                .map((option) => (
                                    <option
                                        value={option.id}
                                        disabled={option.disabled}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            {groups.map((group) => (
                                <optgroup label={group}>
                                    {(column.options ?? [])
                                        .filter((o) => o.group === group)
                                        .map((option) => (
                                            <option
                                                value={option.id}
                                                disabled={option.disabled}
                                            >
                                                {option.label}
                                            </option>
                                        ))}
                                </optgroup>
                            ))}
                        </select>
                    ) : (
                        <input
                            {...common}
                            ref={[focusEditor, liveValue(() => editing()?.draft)]}
                            type={
                                column.editor === "number"
                                    ? numberInputType(editing()!)
                                    : column.editor === "date"
                                      ? "date"
                                      : column.editor === "time"
                                        ? "time"
                                        : "text"
                            }
                            step={column.editor === "time" ? 1 : undefined}
                            inputmode={column.editor === "number" ? "decimal" : undefined}
                            readonly={!!saving()}
                            defaultValue={editing()!.draft}
                            onInput={(e) => setDraft(e.currentTarget.value)}
                        />
                    )}
                    {editing()!.error && (
                        <span
                            class="data-grid-cell-error"
                            id={errorId}
                        >
                            {editing()!.error}
                        </span>
                    )}
                </>
            );
        }
        if (column.type === "radio" && column.editable) {
            return (
                <fieldset
                    class="data-grid-radio-group"
                    data-grid-own-group=""
                >
                    <legend class="data-grid-radio-legend">
                        {p.labels.radioGroup?.(column.header, rowLabel()) ?? column.header}
                    </legend>
                    {(column.options ?? []).map((option) => (
                        <label class="data-grid-radio-option">
                            <input
                                type="radio"
                                name={radioGroupName(gridId, entry.id, column.id)}
                                value={option.id}
                                checked={ctx.value === option.id}
                                defaultChecked={ctx.value === option.id}
                                disabled={option.disabled}
                                tabindex={isGrid() ? -1 : undefined}
                                onChange={(e) =>
                                    chooseRadio(
                                        e.currentTarget as HTMLInputElement,
                                        ctx.value,
                                        () => commitValue(entry, column, option.id),
                                    )
                                }
                            />
                            {option.label}
                        </label>
                    ))}
                </fieldset>
            );
        }
        const shown = column.cell ? (
            column.cell(ctx)
        ) : isMissing(ctx.value) && (column.emptyValue ?? p.emptyValue) ? (
            (column.emptyValue ?? p.emptyValue)
        ) : column.type === "person" ? (
            personBody(column, ctx)
        ) : column.type === "file" ? (
            fileBody(entry, column, ctx)
        ) : column.type === "link" ? (
            linkBody(ctx)
        ) : column.type === "date" || column.type === "partial-date" || column.type === "time" ? (
            ctx.formatted !== "" ? (
                <time datetime={String(ctx.value)}>{ctx.formatted}</time>
            ) : null
        ) : (
            ctx.formatted
        );
        return (
            <>
                {shown}
                {usesCellEditor(column) && p.labels.editCell && (
                    <button
                        type="button"
                        class="data-grid-edit-button"
                        data-grid-own=""
                        tabindex={isGrid() ? -1 : undefined}
                        aria-label={p.labels.editCell(column.header, rowLabel())}
                        onClick={() => startEdit(entry, column)}
                    />
                )}
            </>
        );
    }

    const table = () => (
        <DataTable
            label={p.label}
            data-consumer-keys="true"
            caption={p.caption}
            role={isGrid() ? "grid" : "table"}
            aria-describedby={describedBy()}
            aria-rowcount={attr(isGrid() ? rowCount() : undefined)}
            aria-busy={attr(p.busy ? "true" : undefined)}
            data-failed={attr(hasFailed() ? "" : undefined)}
            onKeyDown={isGrid() ? onGridKeydown : undefined}
            onFocusIn={isGrid() ? onGridFocus : undefined}
            onFocusOut={isGrid() ? onGridBlur : undefined}
            onClick={p.onRowActivate ? onGridClick : undefined}
            onDblClick={onGridDoubleClick}
        >
            <DataTableHead>
                <DataTableRow aria-rowindex={attr(indexed() ? 1 : undefined)}>
                    {hasSelection() && (
                        <DataTableTH
                            data-row={attr(-1)}
                            data-col={attr(0)}
                            tabindex={
                                isGrid()
                                    ? activeRow() === -1 && activeCol() === 0
                                        ? 0
                                        : -1
                                    : undefined
                            }
                        >
                            {p.selectionMode === "multiple" ? (
                                <input
                                    type="checkbox"
                                    data-grid-own=""
                                    tabindex={isGrid() ? -1 : undefined}
                                    aria-label={
                                        typeof p.labels.selectAll === "function"
                                            ? p.labels.selectAll(selectAllEntries().length)
                                            : p.labels.selectAll
                                    }
                                    checked={allSelected()}
                                    defaultChecked={allSelected()}
                                    // `indeterminate` is a JS-only DOM property, not an attribute.
                                    prop:indeterminate={someSelected()}
                                    onChange={() => {}}
                                    onClick={(e) => {
                                        toggleSelectAll();
                                        // The selection may be controlled: show what it is now, not what the click toggled.
                                        flush();
                                        e.currentTarget.checked = allSelected();
                                    }}
                                />
                            ) : (
                                <span class="data-grid-selection-header-label">
                                    {p.labels.selectionColumn}
                                </span>
                            )}
                        </DataTableTH>
                    )}
                    {/* Keyed by column id, as the body's cells are: new rows make new column objects, and a header drawn anew would
                        drop the focus of its button. */}
                    <For
                        each={visibleColumns()}
                        keyed={(column) => column.id}
                    >
                        {(column, i) => (
                            <DataTableTH
                                data-row={attr(-1)}
                                data-col={attr(colOffset() + i())}
                                data-align={attr(column().align)}
                                data-cell-type={attr(column().type)}
                                data-pinned={attr(column().pinned)}
                                draggable={isMovable(column()) ? "true" : undefined}
                                onDragStart={(e: DragEvent) =>
                                    columnDrag.start(column().id, e, e.currentTarget as HTMLElement)
                                }
                                onDragOver={columnDrag.over}
                                onDrop={(e: DragEvent) => onHeaderDrop(column().id, e)}
                                tabindex={
                                    isGrid()
                                        ? activeRow() === -1 && activeCol() === colOffset() + i()
                                            ? 0
                                            : -1
                                        : undefined
                                }
                                aria-sort={attr(ariaSortFor(column()))}
                                data-sort-order={attr(sortOrderFor(column()))}
                                aria-describedby={headerDescription(column())}
                                style={cellStyle(column())}
                            >
                                {column().sortable ? (
                                    <button
                                        type="button"
                                        class="data-grid-sort-button"
                                        data-grid-own=""
                                        tabindex={isGrid() ? -1 : undefined}
                                        onClick={(e) => toggleSort(column(), e.shiftKey)}
                                    >
                                        {column().headerCell
                                            ? column().headerCell!({ column: column() })
                                            : column().header}
                                    </button>
                                ) : column().headerCell ? (
                                    column().headerCell!({ column: column() })
                                ) : (
                                    column().header
                                )}
                                {column().type === "rollup" && p.labels.rollupDescription && (
                                    <span
                                        class="data-grid-visually-hidden"
                                        id={`${gridId}-${column().id}-description`}
                                    >
                                        {p.labels.rollupDescription(column().header)}
                                    </span>
                                )}
                                {column().resizable && (
                                    // WAI-ARIA "window splitter" pattern: role="separator" plus tabindex/aria-valuenow is
                                    // exactly how a resize handle becomes focusable and operable.
                                    <span
                                        class="data-grid-resize-handle"
                                        role="separator"
                                        data-grid-own=""
                                        aria-orientation="vertical"
                                        aria-label={p.labels.resizeHandle?.(column().header)}
                                        aria-valuenow={attr(widthFor(column()) ?? 120)}
                                        aria-valuemin={attr(MIN_COLUMN_WIDTH)}
                                        tabindex={0}
                                        onKeyDown={(e) => onResizeKeydown(column(), e)}
                                        onPointerDown={(e) => onResizePointerDown(column(), e)}
                                    />
                                )}
                            </DataTableTH>
                        )}
                    </For>
                </DataTableRow>
            </DataTableHead>
            <DataTableBody>
                {/* Rows keyed by record id and cells by column id, so a cell's DOM (and its focus) survives a change of
                    focus, selection or order; each cell's state is read where it is used. */}
                <For
                    each={keyedItems()}
                    keyed={(item) => item.key}
                >
                    {(item) => {
                        const first = untrack(item);
                        if (first.kind === "spacer") {
                            const spacer = () => item() as Extract<RenderItem, { kind: "spacer" }>;
                            return (
                                <tr
                                    class="data-grid-spacer"
                                    aria-hidden="true"
                                    style={{
                                        height: `${spacer().rows * (p.virtualize?.rowHeight ?? 0)}px`,
                                    }}
                                >
                                    <td colspan={lastCol() + 1} />
                                </tr>
                            );
                        }
                        const rowIndex = () =>
                            (item() as Extract<RenderItem, { kind: "row" }>).index;
                        const entry = () => pageEntries()[rowIndex()];
                        const row = () => entry().row;
                        const id = () => entry().id;
                        return (
                            <DataTableRow
                                class={p.rowClass?.(row())}
                                aria-selected={attr(hasSelection() ? isSelected(id()) : undefined)}
                                aria-rowindex={attr(
                                    indexed() ? pageStart() + rowIndex() + 2 : undefined,
                                )}
                                {...(p.rowAttrs?.(row()) ?? {})}
                            >
                                {hasSelection() && (
                                    <DataTableTD
                                        data-row={attr(rowIndex())}
                                        data-col={attr(0)}
                                        role={isGrid() ? "gridcell" : "cell"}
                                        tabindex={
                                            isGrid()
                                                ? activeRow() === rowIndex() && activeCol() === 0
                                                    ? 0
                                                    : -1
                                                : undefined
                                        }
                                    >
                                        <input
                                            type={
                                                p.selectionMode === "single" ? "radio" : "checkbox"
                                            }
                                            data-grid-own=""
                                            tabindex={isGrid() ? -1 : undefined}
                                            aria-label={p.labels.selectRow?.(
                                                visibleColumns()[0]
                                                    ? cellFor(visibleColumns()[0], row()).formatted
                                                    : String(rowIndex() + 1),
                                            )}
                                            checked={isSelected(id())}
                                            defaultChecked={isSelected(id())}
                                            onInput={() => {}}
                                            onClick={(e) => {
                                                toggleRow(sliceStart() + rowIndex(), e);
                                                // The selection may be controlled: show what it is now, not what the click toggled.
                                                flush();
                                                e.currentTarget.checked = isSelected(id());
                                            }}
                                        />
                                    </DataTableTD>
                                )}
                                <For
                                    each={visibleColumns()}
                                    keyed={(column) => column.id}
                                >
                                    {(column, colIndex) => {
                                        const ctx = () => cellFor(column(), row());
                                        const extra = () => column().cellAttrs?.(ctx()) ?? {};
                                        const extraClass = () => {
                                            const c = column().cellClass;
                                            return typeof c === "function" ? c(ctx()) : c;
                                        };
                                        const colNumber = () => colOffset() + colIndex();
                                        const isActive = () =>
                                            activeRow() === rowIndex() &&
                                            activeCol() === colNumber();
                                        const isEditingCell = createMemo(
                                            () =>
                                                editing()?.rowId === id() &&
                                                editing()?.columnId === column().id,
                                        );
                                        // The content is rebuilt when this cell starts or stops editing or its value
                                        // changes, never on a keystroke in its editor (the editor reads the draft itself).
                                        const content = () => {
                                            isEditingCell();
                                            const c = ctx();
                                            return untrack(() => cellBody(entry(), column(), c));
                                        };
                                        const failure = () =>
                                            saveError()?.text &&
                                            isAt(saveError(), id(), column().id) && (
                                                <span class="data-grid-cell-error">
                                                    {saveError()!.text}
                                                </span>
                                            );
                                        const tabindex = () =>
                                            isGrid() ? (isActive() ? 0 : -1) : undefined;
                                        const fileDrop = () =>
                                            column().type === "file" && column().editable;
                                        return untrack(column).rowHeader ? (
                                            <DataTableTH
                                                scope="row"
                                                role="rowheader"
                                                class={extraClass()}
                                                data-row={attr(rowIndex())}
                                                data-col={attr(colNumber())}
                                                data-align={attr(column().align)}
                                                data-cell-type={attr(column().type)}
                                                data-pinned={attr(column().pinned)}
                                                data-error={attr(
                                                    column().errorOf?.(row()) !== undefined
                                                        ? ""
                                                        : undefined,
                                                )}
                                                data-empty={attr(
                                                    isMissing(ctx().value) ? "" : undefined,
                                                )}
                                                tabindex={tabindex()}
                                                style={cellStyle(column())}
                                                {...extra()}
                                            >
                                                {content()}
                                                {failure()}
                                            </DataTableTH>
                                        ) : (
                                            <DataTableTD
                                                class={extraClass()}
                                                data-row={attr(rowIndex())}
                                                data-col={attr(colNumber())}
                                                data-align={attr(column().align)}
                                                data-cell-type={attr(column().type)}
                                                data-pinned={attr(column().pinned)}
                                                data-editable={attr(
                                                    isEditableColumn(column()) ? "" : undefined,
                                                )}
                                                data-readonly={attr(
                                                    column().type === "rollup" ? "" : undefined,
                                                )}
                                                onDragOver={(e: DragEvent) => {
                                                    if (
                                                        fileDrop() &&
                                                        Array.from(
                                                            e.dataTransfer?.types ?? [],
                                                        ).includes("Files")
                                                    )
                                                        e.preventDefault();
                                                }}
                                                onDrop={(e: DragEvent) => {
                                                    if (fileDrop())
                                                        onFileDrop(entry(), column(), e);
                                                }}
                                                aria-readonly={attr(
                                                    column().type === "rollup" ? true : undefined,
                                                )}
                                                data-error={attr(
                                                    column().errorOf?.(row()) !== undefined
                                                        ? ""
                                                        : undefined,
                                                )}
                                                data-empty={attr(
                                                    isMissing(ctx().value) ? "" : undefined,
                                                )}
                                                data-editing={attr(
                                                    isEditingCell() ? "" : undefined,
                                                )}
                                                aria-busy={attr(
                                                    isAt(saving(), id(), column().id)
                                                        ? "true"
                                                        : undefined,
                                                )}
                                                role={isGrid() ? "gridcell" : "cell"}
                                                tabindex={tabindex()}
                                                style={cellStyle(column())}
                                                {...extra()}
                                            >
                                                {content()}
                                                {failure()}
                                            </DataTableTD>
                                        );
                                    }}
                                </For>
                            </DataTableRow>
                        );
                    }}
                </For>
                {hasFailed() && (
                    <DataTableRow class="data-grid-failed-row">
                        <DataTableTD
                            class="data-grid-failed"
                            colspan={lastCol() + 1}
                            role={isGrid() ? "gridcell" : "cell"}
                            tabindex={undefined}
                        >
                            <div
                                class="data-grid-failed-message"
                                role="alert"
                            >
                                {failed()}
                            </div>
                        </DataTableTD>
                    </DataTableRow>
                )}
                {!hasFailed() &&
                    pageEntries().length === 0 &&
                    p.empty !== undefined &&
                    p.empty !== null && (
                        <DataTableRow class="data-grid-empty-row">
                            <DataTableTD
                                class="data-grid-empty"
                                colspan={lastCol() + 1}
                                role={isGrid() ? "gridcell" : "cell"}
                                tabindex={undefined}
                            >
                                {p.empty}
                            </DataTableTD>
                        </DataTableRow>
                    )}
            </DataTableBody>
            {p.footer && (
                <DataTableFoot>
                    {p.footer({
                        columns: visibleColumns(),
                        rows: pageEntries().map((e) => e.row),
                        allRows: sortedEntries().map((e) => e.row),
                        aggregate: footerAggregate,
                    })}
                </DataTableFoot>
            )}
        </DataTable>
    );

    const pager = () => (
        <>
            <button
                type="button"
                class="data-grid-page-previous"
                disabled={clampedPage() <= 1}
                onClick={() => goToPage(clampedPage() - 1)}
            >
                {p.labels.previousPage}
            </button>
            <span class="data-grid-page-status">
                {p.labels.pageStatus?.(clampedPage(), pageCount(), count().total)}
            </span>
            <button
                type="button"
                class="data-grid-page-next"
                disabled={clampedPage() >= pageCount()}
                onClick={() => goToPage(clampedPage() + 1)}
            >
                {p.labels.nextPage}
            </button>
        </>
    );

    return (
        <div
            ref={(el) => (rootRef.current = el)}
            class={`data-grid ${p.class}`.trim()}
            {...restProps}
        >
            {(p.labels.search || hidableColumns().length > 0 || hasExportButtons()) && (
                <div class="data-grid-toolbar">
                    {p.labels.search && p.labels.searchField && p.labels.searchAllFields && (
                        <select
                            class="data-grid-search-field"
                            aria-label={p.labels.searchField}
                            value={filterField()}
                            onChange={onFilterFieldChangeEvent}
                        >
                            <option value="">{p.labels.searchAllFields}</option>
                            {filterableColumns().map((c) => (
                                <option value={c.id}>{c.header}</option>
                            ))}
                        </select>
                    )}
                    {p.labels.search && (
                        <SearchInput
                            class="data-grid-search"
                            label={p.labels.search}
                            value={filter()}
                            onChange={setFilter}
                            onKeyDown={onFilterKeydown}
                        />
                    )}
                    {hasExportButtons() && (
                        <div
                            class="data-grid-export"
                            role="group"
                            aria-label={p.labels.export}
                        >
                            {p.labels.copy && (
                                <button
                                    type="button"
                                    class="data-grid-export-button"
                                    data-grid-export-format="copy"
                                    disabled={exportEntries().length === 0}
                                    onClick={() => void runCopy()}
                                >
                                    {p.labels.copy}
                                </button>
                            )}
                            {p.labels.exportCsv && (
                                <button
                                    type="button"
                                    class="data-grid-export-button"
                                    data-grid-export-format="csv"
                                    disabled={exportEntries().length === 0}
                                    onClick={() => runExport("csv")}
                                >
                                    {p.labels.exportCsv}
                                </button>
                            )}
                            {p.labels.exportTsv && (
                                <button
                                    type="button"
                                    class="data-grid-export-button"
                                    data-grid-export-format="tsv"
                                    disabled={exportEntries().length === 0}
                                    onClick={() => runExport("tsv")}
                                >
                                    {p.labels.exportTsv}
                                </button>
                            )}
                            {p.labels.exportExcel && (
                                <button
                                    type="button"
                                    class="data-grid-export-button"
                                    data-grid-export-format="xlsx"
                                    disabled={exportEntries().length === 0}
                                    onClick={() => runExport("xlsx")}
                                >
                                    {p.labels.exportExcel}
                                </button>
                            )}
                        </div>
                    )}
                    {hidableColumns().length > 0 && p.labels.columnVisibility && (
                        <fieldset class="data-grid-column-visibility">
                            <legend>{p.labels.columnVisibility}</legend>
                            {hidableColumns().map((column) => (
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={!hiddenColumnIds().has(column.id)}
                                        defaultChecked={!hiddenColumnIds().has(column.id)}
                                        onChange={() => toggleColumnVisibility(column.id)}
                                    />
                                    {p.labels.columnVisibilityOption?.(column.header) ??
                                        column.header}
                                </label>
                            ))}
                        </fieldset>
                    )}
                </div>
            )}

            {p.coverageLabel ? (
                <p
                    class="data-grid-coverage"
                    id={`${gridId}-coverage`}
                >
                    {p.coverageLabel}
                </p>
            ) : null}
            {hiddenSorts().map((hiddenSort) => (
                <p
                    class="data-grid-hidden-sort"
                    id={hiddenSort.id}
                >
                    {hiddenSort.text}
                </p>
            ))}
            {/* Hidden from everyone, and still read as a header's description. */}
            {moveHintId() ? (
                <span
                    id={moveHintId()}
                    hidden
                >
                    {p.labels.columnMoveHint}
                </span>
            ) : null}
            {p.scroll ? (
                // A scrollable region must be reachable by keyboard (WCAG 2.1.1; axe `scrollable-region-focusable`).
                // In grid mode a roving cell is already a tab stop, so only table mode makes the region one.
                <div
                    ref={(el) => (scrollRef.current = el)}
                    class="data-grid-scroll"
                    role="region"
                    aria-label={p.label}
                    tabindex={isGrid() ? undefined : 0}
                    style={
                        p.virtualize
                            ? { height: `${p.virtualize.height}px`, overflow: "auto" }
                            : undefined
                    }
                    onScroll={
                        p.virtualize
                            ? (e: Event & { currentTarget: HTMLDivElement }) =>
                                  setScrollTop(e.currentTarget.scrollTop)
                            : undefined
                    }
                >
                    {table()}
                </div>
            ) : (
                table()
            )}

            {p.pageSize ? (
                p.labels.pagination ? (
                    <PaginationNav
                        class="data-grid-pagination"
                        label={p.labels.pagination}
                    >
                        {pager()}
                    </PaginationNav>
                ) : (
                    <div class="data-grid-pagination">{pager()}</div>
                )
            ) : null}

            <p
                class="data-grid-status"
                aria-live="polite"
            >
                {statusMessage()}
            </p>
        </div>
    );
}

export default DataGrid;
