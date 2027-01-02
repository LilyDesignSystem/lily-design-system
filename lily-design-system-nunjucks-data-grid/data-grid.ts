/**
 * `<data-grid>` — Lily Design System Nunjucks helper (client runtime).
 *
 * An interactive data grid as a vanilla custom element (light DOM, no framework): sort, client-side filter, row
 * selection, column resize / visibility / reorder / pinning, pagination, WAI-ARIA APG Grid keyboard navigation, inline
 * cell editing, row virtualization, export to CSV / TSV / Excel and twelve cell types. Ships no CSS and no English.
 * Ported from the canonical Svelte package (its spec/index.md is the contract); the markup is the Svelte markup, built
 * with `document.createElement` (the DataTable family's classes: `data-table`, `data-table-head`, …).
 *
 * Properties carry the data and functions; attributes carry the scalars. A change of state dispatches a CustomEvent
 * (`selectionchange`, `filterchange`, `sortchange`, `columnorderchange`, `pagechange`, `celledit`, `filesselected`,
 * `fileremove`, `rowactivate`, `exportfile`) and calls the matching `on…` property.
 */

import {
    copyToClipboard,
    downloadBlob,
    exportBlob,
    exportFilename,
    toClipboardText,
    type ExportFormat,
} from "./export-data.js";
import { foldText, searchTerms } from "./search-text.js";
import { isRtl, logicalKey } from "./direction.js";
import { gridMove } from "./grid-navigation.js";
import { createGridColumnDrag } from "./grid-column-drag.js";
import { createGridResize, resizeByKey } from "./grid-resize.js";
import { missingLabels, type LabelFeatures } from "./label-coverage.js";
import {
    EMPTY_HISTORY,
    historyKey,
    recordEdit,
    redoEdit,
    undoEdit,
    type EditHistory,
} from "./edit-history.js";
import {
    findTypeaheadMatch,
    isTypeaheadKey,
    nextTypeaheadState,
    type TypeaheadState,
} from "./typeahead.js";
import {
    aggregateValues,
    filesOf,
    linkParts,
    peopleOf,
    personName,
    resolveColumn,
    safeHref,
    type DataGridAggregate,
    type DataGridCellType,
    type DataGridOption,
    type DataGridPerson,
} from "./cell-types.js";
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
} from "./data-grid-pipeline.js";
import {
    clampWidth,
    hiddenSelectionCount,
    moveColumnOrder,
    nextSelectAll,
    nextSelection,
    nextSort,
    pinnedOffset,
    toggled,
} from "./data-grid-state.js";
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
} from "./data-grid-editing.js";
import { createEditPress } from "./edit-press.js";
import { warnMissingProp } from "./dev-warning.js";
import { buildExportRows } from "./data-grid-export.js";
import {
    chooseRadio,
    radioGroupName,
    enterCell,
    leaveCell,
    markEntered,
    normaliseWidgets,
    WIDGET_SELECTOR,
} from "./data-grid-cells.js";
import {
    holdEntries,
    NOTHING_PENDING,
    type HeldOrder,
    type PendingRows,
} from "./data-grid-hold.js";
import {
    restoreViewState,
    saveViewState,
    viewStateColumns,
    type ViewStateReport,
    type ViewStateUpgrade,
} from "./data-grid-view-state.js";

export type DataGridSortDirection = "ascending" | "descending" | "none";
export type DataGridSort = { columnId: string; direction: DataGridSortDirection };
export type DataGridSelectionMode = "none" | "single" | "multiple";
export type DataGridRow = Record<string, unknown>;

/** What `onExport` and the `exportfile` event receive, before the file is saved. */
export type DataGridExport = {
    format: ExportFormat;
    /** The file name, with its extension. */
    filename: string;
    /** How many data rows (the header is not counted). */
    rowCount: number;
    /** The file. */
    blob: Blob;
};

/** What a column's `cell` function receives. */
export type DataGridCellContext = {
    value: unknown;
    formatted: string;
    row: DataGridRow;
    column: DataGridColumn;
};

/** What `onCellEdit` and the `celledit` event carry after a cell edit is committed. */
export type DataGridCellEdit = {
    rowId: string;
    row: DataGridRow;
    columnId: string;
    value: unknown;
    previous: unknown;
};

/** A node a column's render function returns: an element, a text string, or nothing. */
export type DataGridNode = Node | string | null | undefined;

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
    /** Orders two raw values when sorting. `null`/`undefined` always sort last, before `compare` is called. */
    compare?: (a: unknown, b: unknown) => number;
    /** Column participates in the text filter. Default true. */
    filterable?: boolean;
    /** Column can be resized (pointer + keyboard). */
    resizable?: boolean;
    /** Column can be reordered: Alt+ArrowLeft/Right on its focused header, or dragging the header onto another. */
    movable?: boolean;
    /** Pins the column: its header and cells get `data-pinned="start"` / `"end"` for the consumer's sticky CSS. Lily sets no position; when the widths of the pinned columns before it are known it sets `--data-grid-pinned-offset` (px) for `inset-inline-start` / `-end`. */
    pinned?: "start" | "end";
    /** Set `false` to leave the column out of an export. Default true. */
    exportable?: boolean;
    /** The value this column exports for a row. */
    exportValue?: (row: DataGridRow) => unknown;
    /** Column can be hidden via the column-visibility control. */
    hidable?: boolean;
    /** Initial pixel width, meaningful only when `resizable`. */
    width?: number;
    /** Custom cell content (return an element or text). Defaults to the formatted value as text. */
    cell?: (ctx: DataGridCellContext) => DataGridNode;
    /** The header's content in place of the `header` text. `header` stays the accessible name. */
    headerCell?: (ctx: { column: DataGridColumn }) => DataGridNode;
    /** Cells can be edited in place: F2 or Enter on a focused cell, a double click, or the button `labels.editCell` gates. */
    editable?: boolean;
    /**
     * With `editable` and the text editor: a printable key on a focused cell opens the editor with that key as its
     * draft, as a spreadsheet does, and a key an input method is composing (`isComposing`, or the key `"Process"`)
     * opens it empty and leaves the key to the input method, so the composition lands in the field. Type-ahead is off
     * for the column. Off by default (tasks.md P80-T3).
     */
    editOnType?: boolean;
    /** The editor's control. Default `"text"`; a `type` sets its own. */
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
    /** The kind of value in this column: a bundle of defaults for `format`, `compare`, `filterText`, `exportValue`, `align` and `editor`. */
    type?: DataGridCellType;
    /** Shown instead of nothing when this column's value is missing (`null`, `undefined` or `""`). Overrides the grid's `emptyValue`. A missing value always carries `data-empty` on its cell. */
    emptyValue?: string;
    /** BCP 47 locale for this column's formatting, collation and the numbers typed into a number editor. */
    locale?: string;
    /** `select` and `radio`: the choices. */
    options?: DataGridOption[];
    /** `time-zone`: the zones the editor's select offers. */
    timeZones?: DataGridOption[];
    /** `time-zone`: the date (ISO) that orders zoned times and names a zone. Never computed by the grid. */
    referenceDate?: string;
    /** `time-zone`: an export adds a second column holding the UTC time of day at `referenceDate`. */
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
    /** `rollup`: reads the related values. */
    relation?: (row: DataGridRow) => unknown[];
    /** `rollup` and `formula`: the result's type. */
    resultType?: "number" | "date" | "text";
    /** `formula`: evaluates an expression. Lily ships no engine and never evaluates a string itself. */
    evaluate?: (
        expression: string,
        context: { row: DataGridRow; rows: DataGridRow[]; columnId: string },
    ) => { value: unknown } | { error: string };
    /** `person`: how many people show before "+N". */
    maxPeople?: number;
    /** `person`: an avatar beside the name. Decorative. */
    avatar?: (ctx: { person: DataGridPerson }) => DataGridNode;
    /** `person`: the editor, given `{ value, commit, cancel }`. Without it a person cell is read-only. */
    personEditor?: (ctx: {
        value: unknown;
        commit: (value: unknown) => void;
        cancel: () => void;
    }) => DataGridNode;
    /** `file`: formats a size in bytes. */
    formatSize?: (bytes: number) => string;
    /** `file`: the `accept` of the file input. */
    accept?: string;
    /** `file`: whether the input takes several files. Default true. */
    multiple?: boolean;
    /** `select`: sort by option label (default) or by option order. */
    sortBy?: "label" | "order";
    /** `select`/`radio`: export the option's `"label"` or `"id"`. `person`: `"email"`. */
    exportAs?: "label" | "id" | "email";
    /** `number`: options for `Intl.NumberFormat`. */
    numberFormat?: Intl.NumberFormatOptions;
    /** `date`: options for `Intl.DateTimeFormat`. */
    dateFormat?: Intl.DateTimeFormatOptions;
    /** `time`: options for `Intl.DateTimeFormat`. */
    timeFormat?: Intl.DateTimeFormatOptions;
    /** The text the grid's filter matches for a value. */
    filterText?: (value: unknown, row: DataGridRow) => string;
    /** Turns the editor's text into the committed value. */
    parse?: (draft: string, row: DataGridRow) => unknown;
    /** Refuses a value: return a message and the cell stays in edit mode with `aria-invalid`. */
    validate?: (value: unknown, row: DataGridRow) => string | undefined;
    /** Set for a `formula` column: reads the expression a row holds. */
    source?: (row: DataGridRow) => unknown;
    /** Set for a `formula` column: the error message for a row, if any. */
    errorOf?: (row: DataGridRow) => string | undefined;
    /** Body cells of this column are `<th scope="row" role="rowheader">`. */
    rowHeader?: boolean;
    /** Horizontal alignment of the column's cells. */
    align?: "start" | "center" | "end";
    /** Extra class on each body cell of this column. */
    cellClass?: string | ((ctx: DataGridCellContext) => string);
    /** Extra attributes on each body cell of this column. */
    cellAttrs?: (ctx: DataGridCellContext) => Record<string, string>;
};

/**
 * Every field is optional, but its presence gates the control it names — no baked-in English fallback.
 * See the Svelte canonical's spec/index.md §5.
 */
export type DataGridLabels = {
    search?: string;
    /** Accessible name of the select that limits the search to one column. Gates the select (needs `searchAllFields` too). */
    searchField?: string;
    /** The select's first option: search every column. */
    searchAllFields?: string;
    /** Accessible name of the pager. When given, the pager is a labelled `<nav>` landmark; without it the pager is a plain `<div>`. */
    pagination?: string;
    /** Visible text of the copy button, which puts the export (header row first, tab-separated) on the clipboard for pasting into a spreadsheet. Gates the button. */
    copy?: string;
    /** Announced after a copy: (how many rows). */
    copyAnnouncement?: (rowCount: number) => string;
    /** Announced when the clipboard could not be written. */
    copyFailed?: string;
    /** Announced after Ctrl/Cmd+Z puts an earlier value back: (column header, the restored text). */
    undoAnnouncement?: (header: string, text: string) => string;
    /** Announced after Ctrl/Cmd+Shift+Z (or Ctrl+Y) re-applies an edit: (column header, the text). */
    redoAnnouncement?: (header: string, text: string) => string;
    /**
     * Announced when an undo or redo is dropped because the cell changed since (by someone else, or from outside): (column
     * header). Without it the step is dropped silently. P80-T2.
     */
    undoSkipped?: (header: string) => string;
    columnVisibility?: string;
    columnVisibilityOption?: (header: string) => string;
    resizeHandle?: (header: string) => string;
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
    columnMoveAnnouncement?: (header: string, position: number, count: number) => string;
    /** Says which keys move a column, read with each movable header (in grid mode, where the keys work): "Alt (Option on a Mac) and the left or right arrow key move this column". Without it nothing says so. */
    columnMoveHint?: string;
    /** Announced when a column is already at the end it was asked to move past: (header). */
    columnMoveBlocked?: (header: string) => string;
    editCell?: (header: string, rowLabel: string) => string;
    cellEditor?: (header: string) => string;
    editAnnouncement?: (header: string, value: string) => string;
    export?: string;
    exportCsv?: string;
    exportTsv?: string;
    exportExcel?: string;
    exportAnnouncement?: (format: ExportFormat, rowCount: number, filename: string) => string;
    invalidValue?: (header: string, type: string) => string;
    opensInNewTab?: (text: string) => string;
    radioGroup?: (header: string, rowLabel: string) => string;
    timeZone?: (header: string) => string;
    exportUtcHeader?: (header: string) => string;
    morePeople?: (count: number) => string;
    removeFile?: (name: string) => string;
    fileInput?: (header: string, rowLabel: string) => string;
    formulaEditor?: (header: string) => string;
    rollupDescription?: (header: string) => string;
    editCancelAnnouncement?: (header: string) => string;
    /** A newer value replaced the one being edited. Defaults to the cancellation announcement. */
    editConflict?: (header: string) => string;
    /** Announced when `onCellEdit` returns a promise, and again when something is tried that has to wait for it: (column header). */
    savingEdit?: (header: string) => string;
    /** Shown in the cell and announced when that promise rejects with no text of its own: (column header). */
    saveFailed?: (header: string) => string;
    /** Announced when `validate` refuses a value, or a save fails with its own reason: (column header, the message). */
    editError?: (header: string, message: string) => string;
};

export type DataGridFooterContext = {
    columns: DataGridColumn[];
    /** The current page. */
    rows: DataGridRow[];
    /** Every row that passes the filter. */
    allRows: DataGridRow[];
    /** Reduces one column over `allRows` (a footer total that does not change with the page). */
    aggregate: (columnId: string, kind: DataGridAggregate) => unknown;
};

/** Mirrors the properties for typing convenience. */
export type DataGridProps = {
    label: string;
    caption?: string;
    columns: DataGridColumn[];
    rows: DataGridRow[];
    locale?: string;
    rowId?: (row: DataGridRow, index: number) => string;
    selectionMode?: DataGridSelectionMode;
    selected?: string[];
    selectAllScope?: "all" | "page";
    filter?: string;
    sort?: DataGridSort;
    columnOrder?: string[];
    pageSize?: number;
    page?: number;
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
    storageKey?: string;
    storageUpgrade?: ViewStateUpgrade;
    holdOrder?: boolean;
    labels?: DataGridLabels;
    mode?: "grid" | "table";
    rowClass?: (row: DataGridRow) => string;
    rowAttrs?: (row: DataGridRow) => Record<string, string>;
    onRowActivate?: (row: DataGridRow, id: string) => void;
    empty?: () => DataGridNode;
    failed?: () => DataGridNode;
    footer?: (ctx: DataGridFooterContext) => DataGridNode;
    busy?: boolean;
    scrollable?: boolean;
    exportFilename?: string;
    exportScope?: "view" | "selected";
    exportFormulas?: boolean;
    onExport?: (file: DataGridExport) => boolean | void;
    /**
     * Called when a cell edit is committed. The consumer updates `rows`; the grid never mutates them. Return a promise when the
     * save can fail: the cell is `aria-busy` and its editor stays open until it settles, and one that rejects keeps the draft
     * and says so (§8.170). Reject with text to give the person your own reason. A `celledit` listener cannot be waited for.
     */
    onCellEdit?: (edit: DataGridCellEdit) => unknown;
    onFilesSelected?: (event: {
        rowId: string;
        row: DataGridRow;
        columnId: string;
        files: File[];
    }) => void;
    onFileRemove?: (event: {
        rowId: string;
        row: DataGridRow;
        columnId: string;
        fileId: string;
    }) => void;
    virtualize?: { rowHeight: number; height: number; overscan?: number };
};

type Entry = { row: DataGridRow; id: string };
/** A cell, and what it says when a save failed with no editor open (a radio choice, an undo). */
type SaveAt = { rowId: string; columnId: string; text?: string };

type Editing = CellDraft & {
    rowId: string;
    columnId: string;
    error?: string;
    invalid?: boolean;
};

const MIN_COLUMN_WIDTH = 40;

let uid = 0;
/** Stable per-instance id prefix; SSR-safe (no Math.random / Date.now). */
export function nextDataGridId(): string {
    uid += 1;
    return `data-grid-${uid}`;
}

function defaultAccessor(column: DataGridColumn, row: DataGridRow): unknown {
    return column.accessor ? column.accessor(row) : row[column.id];
}

function formatCell(column: DataGridColumn, row: DataGridRow): string {
    const value = defaultAccessor(column, row);
    if (column.format) return column.format(value, row);
    return value === null || value === undefined ? "" : String(value);
}

/** An element with a class name and attributes (undefined and null attributes are skipped). */
function el<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    className?: string,
    attrs?: Record<string, string | number | boolean | null | undefined>,
    ...children: (Node | string | null | undefined)[]
): HTMLElementTagNameMap[K] {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (attrs) {
        for (const [name, value] of Object.entries(attrs)) {
            if (value === null || value === undefined || value === false) continue;
            node.setAttribute(name, value === true ? "" : String(value));
        }
    }
    for (const child of children) if (child !== null && child !== undefined) node.append(child);
    return node;
}

/** Default row id: the row's position in `rows`. */
const positionId = (_row: DataGridRow, index: number): string => String(index);

/** A missing value: `null`, `undefined` or an empty string. */
const isMissing = (value: unknown): boolean =>
    value === null || value === undefined || value === "";

function nodeOf(value: DataGridNode): Node | null {
    if (value === null || value === undefined) return null;
    return typeof value === "string" ? document.createTextNode(value) : value;
}

const FAILED_MESSAGE = ".data-grid-failed-message";

/** The toolbar's and the page buttons' controls, which are drawn anew but stay in their order. */
const controlsOutsideTable = (root: Element): HTMLElement[] =>
    [...root.querySelectorAll<HTMLElement>("button, input, select")].filter(
        (control) => !control.closest("table"),
    );

/** What can hold the focus inside a cell: a sort button, a checkbox, a resize handle, a consumer's own widget. */
const controlsInCell = (cell: Element): HTMLElement[] => [
    ...cell.querySelectorAll<HTMLElement>(`${WIDGET_SELECTOR}, [tabindex]`),
];

/** A control inside a cell, named by its record and column so it is found again wherever they are drawn next. */
type ControlPlace = { row: string | null; column: string | null; index: number; tag: string };

// Nunjucks renders in Node, which has no HTMLElement: importing this package there must not throw (tasks.md P73-T2).
const ElementBase = (globalThis.HTMLElement ?? class {}) as typeof HTMLElement;

/** Custom-element class implementing `<data-grid>`. */
export class DataGrid extends ElementBase {
    static get observedAttributes(): string[] {
        return [
            "label",
            "caption",
            "class",
            "selection-mode",
            "select-all-scope",
            "hold-order",
            "page-size",
            "page",
            "processing",
            "total-rows",
            "storage-key",
            "mode",
            "busy",
            "no-scroll",
            "locale",
            "export-filename",
            "export-scope",
            "export-formulas",
            "row-count-unknown",
            "coverage-label",
            "activate-rows",
            "empty-value",
            "nulls",
            "movable-columns",
            "no-warn-missing-labels",
        ];
    }

    // Property-only members (arrays of objects and functions cannot be attributes).
    #columnsIn: DataGridColumn[] = [];
    #rows: DataGridRow[] = [];
    #rowId: (row: DataGridRow, index: number) => string = positionId;
    #selected: string[] = [];
    #filter = "";
    #sort: DataGridSort = { columnId: "", direction: "none" };
    #columnOrder: string[] = [];
    #page = 1;
    #labels: DataGridLabels = {};
    #rowClass?: (row: DataGridRow) => string;
    #storageUpgrade?: ViewStateUpgrade;
    #rowAttrs?: (row: DataGridRow) => Record<string, string>;
    #empty?: () => DataGridNode;
    #failed?: () => DataGridNode;
    /** The `failed` whose words are in the document now. */
    #failedShown?: () => DataGridNode;
    #footer?: (ctx: DataGridFooterContext) => DataGridNode;
    #virtualize?: { rowHeight: number; height: number; overscan?: number };
    #rowFilter?: (row: DataGridRow) => boolean;
    #filterField = "";
    #thenBy: DataGridSort[] = [];
    #onCopy?: (copy: { text: string; rowCount: number }) => boolean | void;
    #history: EditHistory = EMPTY_HISTORY;
    #typeahead: TypeaheadState = { prefix: "", at: 0 };
    #reportedLabels = new Set<string>();
    #onRowActivate?: (row: DataGridRow, id: string) => void;
    #onExport?: (file: DataGridExport) => boolean | void;
    #onCellEdit?: (edit: DataGridCellEdit) => unknown;
    #onFilesSelected?: (event: {
        rowId: string;
        row: DataGridRow;
        columnId: string;
        files: File[];
    }) => void;
    #onFileRemove?: (event: {
        rowId: string;
        row: DataGridRow;
        columnId: string;
        fileId: string;
    }) => void;

    // View state.
    #gridId = nextDataGridId();
    #hidden = new Set<string>();
    #widths: Record<string, number> = {};
    #focusedRow = -1;
    // The id of the row the roving position is on, so a sort, a filter or new rows keep it on the same record (§8.150).
    #focusedRowId: string | null = null;
    #focusedCol = 0;
    /** The row a Shift range runs from: an id, so sorting or filtering does not move it (P98-T4). */
    #anchorId: string | null = null;
    #editing: Editing | null = null;
    // One save at a time, so its answer always has a cell to go back to (§8.170).
    #saving: SaveAt | null = null;
    #saveError: SaveAt | null = null;
    #statusMessage = "";
    #scrollTop = 0;
    readonly #columnDrag = createGridColumnDrag();
    #held: HeldOrder | null = null; // the order `holdOrder` keeps, from one render to the next (P100-T4)
    #pending: PendingRows = NOTHING_PENDING;
    #reportedPending: PendingRows = NOTHING_PENDING;
    #restoreReport: ViewStateReport | null = null; // sent once the restored view is on screen
    #restoredSort: DataGridSort | null = null; // told to the application in server mode, which must load the rows in that order
    /** What was loaded when a search was asked of the server, whose rows are not here yet; null when none is awaited (§8.182). */
    #askedAt: string | null = null;
    /** Checked once, after the script that sets the properties has run. */
    #rowIdChecked = false;
    #restoredKey: string | undefined; // the key whose view is on screen, so a new key's view is loaded too (P98-T16)
    #rendering = false;
    #pendingFocus: "cell" | "editor" | "search" | null = null;
    #searchSelection: [number, number] | null = null;
    /** A press on another control of the grid leaves the editor; the edit is saved once its click has arrived (P89-T1f). */
    #press = createEditPress();
    #stopPress: (() => void) | null = null;
    /** Set while an edit is saved because the person left it: the focus is theirs, and may still be on its way to `to`. */
    #leaving: { to: Element | null } | null = null;

    // Derived data.
    #resolved: DataGridColumn[] = [];
    #resolvedFrom: {
        columns: DataGridColumn[];
        rows: DataGridRow[];
        locale: string | undefined;
        rowId: (row: DataGridRow, index: number) => string;
    } | null = null;
    #cellCache = new WeakMap<DataGridRow, Map<string, DataGridCellContext>>();
    #entries: Entry[] = [];
    #searchIndex: string[][] = [];
    #ordered: DataGridColumn[] = [];
    #visible: DataGridColumn[] = [];
    // The records and columns in the document, by `data-row` and `data-col`; null is the selection column.
    #drawnRows: string[] = [];
    #drawnColumns: (string | null)[] = [];
    #filtered: Entry[] = [];
    #sorted: Entry[] = [];
    #pageEntries: Entry[] = [];

    #rootEl: HTMLElement | null = null;
    #scrollEl: HTMLElement | null = null;
    #statusEl: HTMLElement | null = null;

    // ---- Properties ----

    get label(): string {
        return this.getAttribute("label") ?? "";
    }
    set label(v: string) {
        this.setAttribute("label", v);
    }
    get caption(): string {
        return this.getAttribute("caption") ?? "";
    }
    set caption(v: string) {
        if (v) this.setAttribute("caption", v);
        else this.removeAttribute("caption");
    }
    get columns(): DataGridColumn[] {
        return this.#columnsIn;
    }
    set columns(v: DataGridColumn[]) {
        this.#columnsIn = Array.isArray(v) ? v : [];
        this.#render();
    }
    get rows(): DataGridRow[] {
        return this.#rows;
    }
    set rows(v: DataGridRow[]) {
        this.#rows = Array.isArray(v) ? v : [];
        this.#render();
    }
    get locale(): string | undefined {
        return this.getAttribute("locale") ?? undefined;
    }
    set locale(v: string | undefined) {
        if (v) this.setAttribute("locale", v);
        else this.removeAttribute("locale");
    }
    /** Derives a stable id per row. Defaults to the row's index in `rows`. */
    get rowId(): (row: DataGridRow, index: number) => string {
        return this.#rowId;
    }
    set rowId(fn: ((row: DataGridRow, index: number) => string) | undefined) {
        this.#rowId = fn ?? positionId;
        this.#render();
    }
    get selectionMode(): DataGridSelectionMode {
        const v = this.getAttribute("selection-mode");
        return v === "single" || v === "multiple" ? v : "none";
    }
    set selectionMode(v: DataGridSelectionMode) {
        this.setAttribute("selection-mode", v);
    }
    /** What the select-all checkbox covers: `"all"` (default) is every row the filter leaves, on every page; `"page"` is the rows on this page. */
    get selectAllScope(): "all" | "page" {
        return this.getAttribute("select-all-scope") === "page" ? "page" : "all";
    }
    set selectAllScope(v: "all" | "page") {
        this.setAttribute("select-all-scope", v);
    }
    /**
     * Keep every row where it is while `rows` changes: values change in place, and rows that arrive, would move or no longer pass
     * the filter wait until this is `false` again. A sort or search the person makes still applies at once; a new `rowFilter`
     * waits. Needs a `rowId` that reads a real key. The `pendingrows` event says what is waiting.
     */
    get holdOrder(): boolean {
        return this.hasAttribute("hold-order");
    }
    set holdOrder(v: boolean) {
        this.toggleAttribute("hold-order", !!v);
    }
    get selected(): string[] {
        return [...this.#selected];
    }
    set selected(v: string[]) {
        this.#selected = Array.isArray(v) ? v.slice() : [];
        this.#render();
    }
    /** What a cell shows when its value is missing (`null`, `undefined` or `""`), for example `"—"`. A column's own `emptyValue` wins. No default: Lily ships no text. The cell always carries `data-empty`, and an export is unaffected. */
    get emptyValue(): string | undefined {
        return this.getAttribute("empty-value") ?? undefined;
    }
    set emptyValue(v: string | undefined) {
        if (v == null) this.removeAttribute("empty-value");
        else this.setAttribute("empty-value", v);
    }
    /** Where missing values sort: `"last"` (default, in both directions) or `"first"`. */
    get nulls(): "first" | "last" {
        return this.getAttribute("nulls") === "first" ? "first" : "last";
    }
    set nulls(v: "first" | "last") {
        this.setAttribute("nulls", v);
    }
    /** Make every column movable (Alt+Arrow on its header, or drag it) unless its own `movable` is `false`. */
    get movableColumns(): boolean {
        return this.hasAttribute("movable-columns");
    }
    set movableColumns(v: boolean) {
        this.toggleAttribute("movable-columns", !!v);
    }
    /** In development, log (once per grid) the labels the grid's features call for but `labels` leaves out. Default `true`; it never logs in production. */
    get warnMissingLabels(): boolean {
        return !this.hasAttribute("no-warn-missing-labels");
    }
    set warnMissingLabels(v: boolean) {
        this.toggleAttribute("no-warn-missing-labels", !v);
    }
    /** Hides rows for which it returns false (a status or date-range filter). Combines with `filter`; both must pass. */
    get rowFilter(): ((row: DataGridRow) => boolean) | undefined {
        return this.#rowFilter;
    }
    set rowFilter(fn: ((row: DataGridRow) => boolean) | undefined) {
        this.#rowFilter = fn;
        this.#render();
    }
    /** Limits the text filter to one column: a column id, or `""` for every filterable column. */
    get filterField(): string {
        return this.#filterField;
    }
    set filterField(v: string) {
        this.#filterField = v ?? "";
        this.#render();
    }
    /** Further sort keys after `sort`, for ties: Shift+click on another sortable header adds it. */
    get thenBy(): DataGridSort[] {
        return this.#thenBy.slice();
    }
    set thenBy(v: DataGridSort[]) {
        this.#thenBy = Array.isArray(v) ? v.slice() : [];
        this.#render();
    }
    /** Called before a copy puts text on the clipboard. Return `false` to take over (nothing is copied). The `copy` event fires first. */
    get onCopy(): ((copy: { text: string; rowCount: number }) => boolean | void) | undefined {
        return this.#onCopy;
    }
    set onCopy(fn: ((copy: { text: string; rowCount: number }) => boolean | void) | undefined) {
        this.#onCopy = fn;
    }
    get filter(): string {
        return this.#filter;
    }
    set filter(v: string) {
        this.#filter = v ?? "";
        this.#render();
    }
    get sort(): DataGridSort {
        return this.#sort;
    }
    set sort(v: DataGridSort) {
        this.#sort = v ?? { columnId: "", direction: "none" };
        this.#render();
    }
    get columnOrder(): string[] {
        return [...this.#columnOrder];
    }
    set columnOrder(v: string[]) {
        this.#columnOrder = Array.isArray(v) ? v.slice() : [];
        this.#persistView();
        this.#render();
    }
    get pageSize(): number | undefined {
        const v = this.getAttribute("page-size");
        return v === null || v === "" ? undefined : Number(v);
    }
    set pageSize(v: number | undefined) {
        if (v == null) this.removeAttribute("page-size");
        else this.setAttribute("page-size", String(v));
    }
    get page(): number {
        return this.#page;
    }
    set page(v: number) {
        this.#page = Number(v) || 1;
        this.#render();
    }
    /** Who filters, sorts and pages: `"client"` (default) is the grid, `"server"` your server (§8.180). */
    get processing(): DataGridProcessing {
        return this.getAttribute("processing") === "server" ? "server" : "client";
    }
    set processing(v: DataGridProcessing | undefined) {
        if (v) this.setAttribute("processing", v);
        else this.removeAttribute("processing");
    }
    get #server(): boolean {
        return this.processing === "server";
    }
    /** In server mode, how many rows the server found on every page (§8.181). */
    get totalRows(): number | undefined {
        const v = this.getAttribute("total-rows");
        return v === null || v === "" ? undefined : Number(v);
    }
    set totalRows(v: number | undefined) {
        if (v == null) this.removeAttribute("total-rows");
        else this.setAttribute("total-rows", String(v));
    }
    get storageKey(): string | undefined {
        return this.getAttribute("storage-key") ?? undefined;
    }
    set storageKey(v: string | undefined) {
        if (v) this.setAttribute("storage-key", v);
        else this.removeAttribute("storage-key");
    }
    get labels(): DataGridLabels {
        return this.#labels;
    }
    set labels(v: DataGridLabels) {
        this.#labels = v ?? {};
        this.#render();
    }
    get mode(): "grid" | "table" {
        return this.getAttribute("mode") === "table" ? "table" : "grid";
    }
    set mode(v: "grid" | "table") {
        this.setAttribute("mode", v);
    }
    get rowClass(): ((row: DataGridRow) => string) | undefined {
        return this.#rowClass;
    }
    set rowClass(fn: ((row: DataGridRow) => string) | undefined) {
        this.#rowClass = fn;
        this.#render();
    }
    get rowAttrs(): ((row: DataGridRow) => Record<string, string>) | undefined {
        return this.#rowAttrs;
    }
    set rowAttrs(fn: ((row: DataGridRow) => Record<string, string>) | undefined) {
        this.#rowAttrs = fn;
        this.#render();
    }
    get empty(): (() => DataGridNode) | undefined {
        return this.#empty;
    }
    set empty(fn: (() => DataGridNode) | undefined) {
        this.#empty = fn;
        this.#render();
    }
    /**
     * The consumer's words when the rows could not be loaded. They replace every row and `empty`, in one `role="alert"`:
     * a load that failed is never shown as "no rows" (§8.156). Called once; set it again for new words, or to
     * `undefined` when the rows are there.
     */
    get failed(): (() => DataGridNode) | undefined {
        return this.#failed;
    }
    set failed(fn: (() => DataGridNode) | undefined) {
        this.#failed = fn;
        this.#render();
    }
    get footer(): ((ctx: DataGridFooterContext) => DataGridNode) | undefined {
        return this.#footer;
    }
    set footer(fn: ((ctx: DataGridFooterContext) => DataGridNode) | undefined) {
        this.#footer = fn;
        this.#render();
    }
    get busy(): boolean {
        return this.hasAttribute("busy");
    }
    set busy(v: boolean) {
        if (v) this.setAttribute("busy", "");
        else this.removeAttribute("busy");
    }
    /** Wrap the table in a scrollable `data-grid-scroll` region. Default true (the `no-scroll` attribute turns it off). */
    get scrollable(): boolean {
        return !this.hasAttribute("no-scroll");
    }
    set scrollable(v: boolean) {
        if (v) this.removeAttribute("no-scroll");
        else this.setAttribute("no-scroll", "");
    }
    get exportFilename(): string {
        return this.getAttribute("export-filename") ?? "data-grid";
    }
    set exportFilename(v: string) {
        this.setAttribute("export-filename", v);
    }
    get exportScope(): "view" | "selected" {
        return this.getAttribute("export-scope") === "selected" ? "selected" : "view";
    }
    set exportScope(v: "view" | "selected") {
        this.setAttribute("export-scope", v);
    }
    get exportFormulas(): boolean {
        return this.hasAttribute("export-formulas");
    }
    set exportFormulas(v: boolean) {
        if (v) this.setAttribute("export-formulas", "");
        else this.removeAttribute("export-formulas");
    }
    /** What the rows are a view of, in your words: the window and order, what is hidden and why, which sources did not answer. Shown above the rows as `.data-grid-coverage` and read as the table's description (§8.152). */
    get coverageLabel(): string {
        return this.getAttribute("coverage-label") ?? "";
    }
    set coverageLabel(v: string) {
        if (v) this.setAttribute("coverage-label", v);
        else this.removeAttribute("coverage-label");
    }

    /** The rows are part of a set whose size the consumer does not know: `aria-rowcount="-1"` (§8.151). */
    get rowCountUnknown(): boolean {
        return this.hasAttribute("row-count-unknown");
    }
    set rowCountUnknown(v: boolean) {
        if (v) this.setAttribute("row-count-unknown", "");
        else this.removeAttribute("row-count-unknown");
    }
    get virtualize(): { rowHeight: number; height: number; overscan?: number } | undefined {
        return this.#virtualize;
    }
    set virtualize(v: { rowHeight: number; height: number; overscan?: number } | undefined) {
        this.#virtualize = v;
        this.#render();
    }
    /** Enter on a body cell and a click outside any widget activate the row. Set by `onRowActivate`, or by the `activate-rows` attribute. */
    get activateRows(): boolean {
        return this.#onRowActivate !== undefined || this.hasAttribute("activate-rows");
    }
    set activateRows(v: boolean) {
        if (v) this.setAttribute("activate-rows", "");
        else this.removeAttribute("activate-rows");
    }
    get onRowActivate(): ((row: DataGridRow, id: string) => void) | undefined {
        return this.#onRowActivate;
    }
    set onRowActivate(fn: ((row: DataGridRow, id: string) => void) | undefined) {
        this.#onRowActivate = fn;
    }
    /** Called with the file before it is saved. Return `false` to keep the grid from saving it. */
    get onExport(): ((file: DataGridExport) => boolean | void) | undefined {
        return this.#onExport;
    }
    set onExport(fn: ((file: DataGridExport) => boolean | void) | undefined) {
        this.#onExport = fn;
    }
    get onCellEdit(): ((edit: DataGridCellEdit) => unknown) | undefined {
        return this.#onCellEdit;
    }
    set onCellEdit(fn: ((edit: DataGridCellEdit) => unknown) | undefined) {
        this.#onCellEdit = fn;
    }
    /** A view saved by another version: return it in today's shape, or null to ignore it (see `ViewStateUpgrade`). */
    get storageUpgrade(): ViewStateUpgrade | undefined {
        return this.#storageUpgrade;
    }
    set storageUpgrade(fn: ViewStateUpgrade | undefined) {
        this.#storageUpgrade = fn;
    }
    get onFilesSelected():
        | ((event: { rowId: string; row: DataGridRow; columnId: string; files: File[] }) => void)
        | undefined {
        return this.#onFilesSelected;
    }
    set onFilesSelected(
        fn:
            | ((event: {
                  rowId: string;
                  row: DataGridRow;
                  columnId: string;
                  files: File[];
              }) => void)
            | undefined,
    ) {
        this.#onFilesSelected = fn;
    }
    get onFileRemove():
        | ((event: { rowId: string; row: DataGridRow; columnId: string; fileId: string }) => void)
        | undefined {
        return this.#onFileRemove;
    }
    set onFileRemove(
        fn:
            | ((event: {
                  rowId: string;
                  row: DataGridRow;
                  columnId: string;
                  fileId: string;
              }) => void)
            | undefined,
    ) {
        this.#onFileRemove = fn;
    }

    // ---- Lifecycle ----

    readonly #resize = createGridResize();

    disconnectedCallback(): void {
        this.#resize.stop();
        this.#columnDrag.stop();
        this.#stopPress?.();
        this.#stopPress = null;
    }

    connectedCallback(): void {
        this.#restoreView();
        this.#render();
        this.#stopPress ??= this.#press.watch(this);
    }

    attributeChangedCallback(): void {
        this.#render();
    }

    // ---- Derived data ----

    #cellFor(column: DataGridColumn, row: DataGridRow): DataGridCellContext {
        let perRow = this.#cellCache.get(row);
        if (!perRow) {
            perRow = new Map();
            this.#cellCache.set(row, perRow);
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

    #derive(): void {
        const locale = this.locale;
        const from = this.#resolvedFrom;
        if (
            !from ||
            from.columns !== this.#columnsIn ||
            from.rows !== this.#rows ||
            from.locale !== locale ||
            from.rowId !== this.#rowId
        ) {
            this.#resolvedFrom = {
                columns: this.#columnsIn,
                rows: this.#rows,
                locale,
                rowId: this.#rowId,
            };
            this.#resolved = this.#columnsIn.map((c) =>
                resolveColumn(c, locale, this.#rows),
            ) as DataGridColumn[];
            this.#cellCache = new WeakMap();
            this.#entries = this.#rows.map((row, index) => ({ row, id: this.#rowId(row, index) }));
            this.#searchIndex = this.#entries.map((entry) =>
                this.#resolved
                    .filter((c) => c.filterable !== false)
                    .map((column) =>
                        foldText(
                            column.filterText
                                ? column.filterText(
                                      this.#cellFor(column, entry.row).value,
                                      entry.row,
                                  )
                                : this.#cellFor(column, entry.row).formatted,
                        ),
                    ),
            );
        }
        this.#ordered = orderColumns(this.#resolved, this.#columnOrder);
        // A hidden column is drawn anyway while nothing on screen could bring it back (P100-T1).
        this.#visible = shownColumns(this.#ordered, this.#hidden, !!this.#labels.columnVisibility);

        // Every word of the filter must appear somewhere in the row (any order, any cells), ignoring case and diacritics.
        this.#filtered = this.#server
            ? this.#entries
            : filterRows(this.#entries, {
                  terms: searchTerms(this.#filter),
                  index: () => this.#searchIndex,
                  columnIds: this.#resolved.filter((c) => c.filterable !== false).map((c) => c.id),
                  field: this.#filterField,
                  rowFilter: this.#rowFilter,
              });

        const shown = holdEntries({
            // A server's new order is an answer to what the person asked for, so it is never held back.
            hold: this.holdOrder && !this.#server,
            key: JSON.stringify([this.#sort, this.#thenBy, this.#filter, this.#filterField]),
            held: this.#held,
            live: this.#sortRows(this.#filtered),
            all: this.#entries,
        });
        this.#sorted = shown.entries;
        this.#held = shown.held;
        this.#pending = shown.pending;

        const size = this.pageSize;
        const start = this.#sliceStart();
        this.#pageEntries =
            size && !this.#count().onePage ? this.#sorted.slice(start, start + size) : this.#sorted;
        // The roving position follows its record by id; a record that has left the page leaves it where it is, clamped.
        if (this.#focusedRowId !== null) {
            const index = this.#pageEntries.findIndex((entry) => entry.id === this.#focusedRowId);
            if (index >= 0 && index !== this.#focusedRow) {
                this.#focusedRow = index;
                // Only when a row holds the focus: typing in the search box also moves rows.
                const active = document.activeElement;
                if (this.contains(active) && active?.closest(".data-table-body"))
                    this.#pendingFocus = "cell";
            }
        }
    }

    #sortRows(list: Entry[]): Entry[] {
        if (this.#server) return list;
        return sortEntries(list, this.#sortKeys(), {
            read: (column, row) => this.#cellFor(column, row).value,
            locale: this.locale,
            nulls: this.nulls,
        });
    }

    /** What orders the rows but has no header on screen to say so (P100-T3). */
    #hiddenSorts(): { id: string; text: string }[] {
        const text = this.#labels.hiddenSort;
        if (!text) return [];
        return unseenSortKeys(this.#sortKeys(), this.#visible).map((key) => ({
            id: `${this.#gridId}-hidden-sort-${key.column.id}`,
            text: text(key.column.header, key.direction),
        }));
    }

    /** The id of the words that say which keys move a column, when there are such words and a column to move (P89-T2). */
    #moveHintId(isGrid: boolean): string | null {
        return isGrid &&
            this.#labels.columnMoveHint &&
            this.#visible.length > 1 &&
            this.#visible.some((column) => this.#isMovable(column))
            ? `${this.#gridId}-column-move-hint`
            : null;
    }

    /** The sort keys in order: the primary, then `thenBy`, each with a real column and a direction. */
    #sortKeys(): { column: DataGridColumn; dir: 1 | -1 }[] {
        return resolveSortKeys(this.#sort, this.#thenBy, this.#resolved);
    }

    /** A column the user can move: its own `movable`, else the grid's `movableColumns`. */
    #isMovable(column: DataGridColumn): boolean {
        return column.movable ?? this.movableColumns;
    }

    #count(): { total: number; onePage: boolean } {
        return rowTotal(this.#sorted.length, this.processing, this.totalRows);
    }
    #plan(): { pageCount: number; page: number; start: number } {
        return pagePlan(this.#count().total, this.#page, this.pageSize);
    }
    #pageCount(): number {
        return this.#plan().pageCount;
    }
    #clampedPage(): number {
        return this.#plan().page;
    }
    #pageStart(): number {
        return this.#plan().start;
    }
    /** Where this page starts in the sorted entries: at the first, when the rows are one page already. */
    #sliceStart(): number {
        return this.#count().onePage ? 0 : this.#pageStart();
    }
    get #isGrid(): boolean {
        return this.mode === "grid";
    }
    get #hasSelection(): boolean {
        return this.selectionMode !== "none";
    }
    get #colOffset(): number {
        return this.#hasSelection ? 1 : 0;
    }
    get #lastCol(): number {
        return this.#colOffset + this.#visible.length - 1;
    }
    /** A grid whose rows could not be loaded shows none of them, whatever `rows` still holds. */
    get #shownRows(): number {
        return this.#failed ? 0 : this.#pageEntries.length;
    }
    get #roving(): { row: number; col: number } {
        return clampRoving(this.#focusedRow, this.#focusedCol, this.#shownRows, this.#lastCol);
    }
    get #activeRow(): number {
        return this.#roving.row;
    }
    get #activeCol(): number {
        return this.#roving.col;
    }
    #selectedSet(): Set<string> {
        return new Set(this.#selected);
    }
    /** The rows the select-all checkbox covers: every page of what the filter leaves, or this page. */
    #selectAllEntries(): Entry[] {
        return this.selectAllScope === "page" ? this.#pageEntries : this.#sorted;
    }
    #allSelected(): boolean {
        const set = this.#selectedSet();
        const covered = this.#selectAllEntries();
        return covered.length > 0 && covered.every((e) => set.has(e.id));
    }
    #someSelected(): boolean {
        const set = this.#selectedSet();
        return !this.#allSelected() && this.#selectAllEntries().some((e) => set.has(e.id));
    }

    // ---- Announce, events ----

    #announce(message: string | undefined): void {
        if (!message) return;
        this.#statusMessage = message;
        if (this.#statusEl) this.#statusEl.textContent = message;
    }

    #emit<T>(name: string, detail: T): void {
        this.dispatchEvent(new CustomEvent<T>(name, { detail, bubbles: true, composed: true }));
    }

    // ---- Sorting, filtering, selection, pagination ----

    #ariaSortFor(column: DataGridColumn): DataGridSortDirection | undefined {
        if (!column.sortable) return undefined;
        if (this.#sort.columnId === column.id) return this.#sort.direction;
        return this.#thenBy.find((k) => k.columnId === column.id)?.direction ?? "none";
    }

    /** 1 for the primary key, 2… for `thenBy`, only while more than one key is in force. */
    #sortOrderFor(column: DataGridColumn): number | undefined {
        const keys = this.#sortKeys();
        if (keys.length < 2) return undefined;
        const at = keys.findIndex((k) => k.column.id === column.id);
        return at === -1 ? undefined : at + 1;
    }

    #toggleSort(column: DataGridColumn, additive = false): void {
        if (!column.sortable) return;
        const next = nextSort(this.#sort, this.#thenBy, column.id, additive);
        if (next.kind === "then") {
            this.#thenBy = next.thenBy;
            this.#emit("thenbychange", next.thenBy.slice());
            this.#derive();
            this.#announce(this.#labels.sortAnnouncement?.(column.header, next.direction));
            this.#render();
            return;
        }
        if (next.clearsThenBy) {
            this.#thenBy = [];
            this.#emit("thenbychange", []);
        }
        this.#sort = next.sort;
        this.#emit("sortchange", next.sort);
        this.#derive();
        this.#announce(this.#labels.sortAnnouncement?.(column.header, next.sort.direction));
        this.#persistView();
        this.#render();
    }

    #onFilterInput(input: HTMLInputElement): void {
        this.#filter = input.value;
        this.#searchSelection = [
            input.selectionStart ?? input.value.length,
            input.selectionEnd ?? input.value.length,
        ];
        this.#pendingFocus = "search";
        this.#searched(() => this.#emit("filterchange", this.#filter));
    }

    /** What follows a search: back to page 1, tell the application, and say what was found, in server mode once it is here. */
    #searched(tell: () => void): void {
        // Before the application is told: a listener may change the grid at once.
        if (this.#server) this.#askedAt = this.#loaded();
        const turned = this.#page !== 1;
        this.#page = 1;
        tell();
        if (turned) this.#emit("pagechange", 1);
        this.#derive();
        if (!this.#server)
            this.#announce(
                this.#labels.filterAnnouncement?.(this.#filtered.length, this.#rows.length),
            );
        this.#render();
    }

    /** What the application has loaded, as one text to compare. New rows are known by their ids. */
    #loaded(): string {
        const ids = this.#entries.map((entry) => entry.id);
        return JSON.stringify([ids, this.totalRows, this.busy, !!this.#failed]);
    }

    /** Say what a search found, when its rows are here. */
    #announceAnswer(): void {
        if (this.#askedAt === null || !this.isConnected) return;
        const loaded = this.#loaded();
        if (loaded === this.#askedAt) return;
        if (this.busy || this.#failed) {
            this.#askedAt = loaded;
            return;
        }
        this.#askedAt = null;
        this.#announce(
            this.#labels.pageStatus?.(this.#clampedPage(), this.#pageCount(), this.#count().total),
        );
    }

    /** In server mode a row's position names another record on each page. */
    get #needsRowId(): boolean {
        return (
            this.#server &&
            this.#rowId === positionId &&
            (this.#hasSelection || this.#resolved.some((c) => c.editable))
        );
    }

    /** Escape in the search field clears it. */
    #onFilterKeydown(event: KeyboardEvent, input: HTMLInputElement): void {
        if (event.key === "Escape" && this.#filter !== "") {
            event.preventDefault();
            input.value = "";
            this.#onFilterInput(input);
        }
    }

    #onFilterFieldChange(select: HTMLSelectElement): void {
        this.#filterField = select.value;
        this.#searched(() => this.#emit("filterfieldchange", this.#filterField));
    }

    #setSelected(next: string[]): void {
        this.#selected = next;
        this.#emit("selectionchange", [...next]);
        this.#announce(
            this.#labels.selectionAnnouncement?.(
                next.length,
                hiddenSelectionCount(
                    next,
                    this.#entries.map((e) => e.id),
                    this.#sorted.map((e) => e.id),
                ),
            ),
        );
        this.#render();
    }

    /** `index` is the row's position in the sorted entries: `#sliceStart()` plus its place on the page. */
    #toggleRow(
        index: number,
        event?: { shiftKey?: boolean; ctrlKey?: boolean; metaKey?: boolean },
    ): void {
        const next = nextSelection({
            mode: this.selectionMode,
            selected: this.#selected,
            ids: this.#sorted.map((e) => e.id),
            index,
            anchorId: this.#anchorId,
            shift: event?.shiftKey,
            ctrl: event?.ctrlKey,
            meta: event?.metaKey,
        });
        if (next) this.#setSelected(next);
        this.#anchorId = this.#sorted[index].id;
    }

    #toggleSelectAll(): void {
        this.#setSelected(
            nextSelectAll(
                this.#selected,
                this.#selectAllEntries().map((e) => e.id),
            ),
        );
    }

    #goToPage(next: number): void {
        const target = Math.min(Math.max(next, 1), this.#pageCount());
        if (target === this.#clampedPage()) return;
        this.#page = target;
        this.#emit("pagechange", target);
        this.#derive();
        this.#announce(this.#labels.pageAnnouncement?.(target, this.#pageCount()));
        this.#render();
    }

    // ---- Column resize, visibility, reorder ----

    #widthFor(column: DataGridColumn): number | undefined {
        return this.#widths[column.id] ?? column.width;
    }

    #applyCellStyle(node: HTMLElement, column: DataGridColumn): void {
        const width = this.#widthFor(column);
        if (width) node.style.width = `${width}px`;
        // A width is only a wish to the browser, which squeezes a table whose columns do not all fit. One the person chose is kept.
        if (this.#widths[column.id]) node.style.minWidth = `${width}px`;
        if (column.align) node.style.textAlign = column.align;
        // A pinned column's distance from its edge: the widths of the pinned columns before it (start) or after it (end), once all are known.
        const offset = pinnedOffset(this.#visible, column, (c) => this.#widthFor(c));
        if (offset !== undefined)
            node.style.setProperty("--data-grid-pinned-offset", `${offset}px`);
    }

    /** A reduction of one column over every row that passes the filter (not only the current page), for a footer total. */
    #footerAggregate = (columnId: string, kind: DataGridAggregate): unknown => {
        const column = this.#ordered.find((c) => c.id === columnId);
        if (!column) return undefined;
        return aggregateValues(
            kind,
            this.#sorted.map((e) => defaultAccessor(column, e.row)),
        );
    };

    #setWidth(column: DataGridColumn, width: number): void {
        this.#widths = { ...this.#widths, [column.id]: clampWidth(width, MIN_COLUMN_WIDTH) };
        this.#persistView();
        this.#render();
    }

    #toggleColumnVisibility(columnId: string): void {
        this.#hidden = toggled(this.#hidden, columnId);
        this.#persistView();
        this.#render();
    }

    /** Move `columnId` to sit at `toVisibleIndex` among the visible columns. Returns whether it moved. */
    #moveColumn(columnId: string, toVisibleIndex: number): boolean {
        const moved = moveColumnOrder(
            this.#visible.map((c) => c.id),
            this.#ordered.map((c) => c.id),
            columnId,
            toVisibleIndex,
        );
        if (!moved) return false;
        this.#columnOrder = moved.order;
        this.#emit("columnorderchange", [...this.#columnOrder]);
        this.#persistView();
        this.#derive();
        const column = this.#resolved.find((c) => c.id === columnId)!;
        this.#announce(
            this.#labels.columnMoveAnnouncement?.(column.header, moved.to + 1, moved.count),
        );
        return true;
    }

    // ---- Persistence ----

    #restoreView(): void {
        const key = this.storageKey;
        if (key === this.#restoredKey) return;
        this.#restoredKey = key;
        if (!key) return;
        // Labels are often set after the element is connected: until then, a hidden column is kept, and drawn (P100-T1).
        const labelsGiven = Object.keys(this.#labels).length > 0;
        const restored = restoreViewState<DataGridSort>(key, {
            ...viewStateColumns(this.columns, !labelsGiven || !!this.#labels.columnVisibility),
            upgrade: this.#storageUpgrade,
        });
        this.#restoreReport = restored?.report ?? null;
        const saved = restored?.view;
        if (saved) {
            if (saved.columnWidths) this.#widths = saved.columnWidths;
            if (saved.hiddenColumnIds) this.#hidden = new Set(saved.hiddenColumnIds);
            if (saved.sort) this.#sort = this.#restoredSort = saved.sort;
            if (saved.columnOrder) this.#columnOrder = saved.columnOrder.slice();
        }
        this.#persistView();
    }

    #persistView(): void {
        const key = this.storageKey;
        if (!key || key !== this.#restoredKey) return;
        saveViewState(key, {
            columnWidths: this.#widths,
            hiddenColumnIds: [...this.#hidden],
            sort: this.#sort,
            columnOrder: this.#columnOrder,
        });
    }

    // ---- Windowing ----

    #renderItems(focusedRow?: number): RenderItem[] {
        return windowItems(
            this.#shownRows,
            () => focusedRow ?? this.#activeRow,
            () => this.#scrollTop,
            this.#virtualize,
        );
    }

    /** Bring a body row into the scroll region. */
    #revealRow(index: number): void {
        const v = this.#virtualize;
        if (!v || index < 0) return;
        const next = scrollToReveal(index, this.#scrollTop, v);
        if (next === this.#scrollTop) return;
        this.#scrollTop = next;
    }

    // ---- Export ----

    #exportColumns(): DataGridColumn[] {
        return this.#visible.filter((c) => c.exportable !== false);
    }

    #exportEntries(): Entry[] {
        if (this.exportScope !== "selected") return this.#sorted;
        // What the person chose, also when a filter hides some of it (P100-T2).
        const set = this.#selectedSet();
        return this.#sortRows(this.#entries.filter((e) => set.has(e.id)));
    }

    #buildExportTable(format: ExportFormat): { headers: string[]; rows: unknown[][] } {
        return buildExportRows<DataGridRow, DataGridColumn>({
            columns: this.#exportColumns(),
            rows: this.#exportEntries().map((entry) => entry.row),
            formulas: format === "xlsx" && this.exportFormulas,
            utcHeader: this.#labels.exportUtcHeader,
            read: (column, row) => this.#cellFor(column, row).value,
            text: (column, row) => this.#cellFor(column, row).formatted,
        });
    }

    /** Copy the export (what a download would hold) to the clipboard as tab-separated text. `onCopy` may return false to take over. */
    async #runCopy(): Promise<void> {
        const table = this.#buildExportTable("tsv");
        const text = toClipboardText(table);
        const copied = { text, rowCount: table.rows.length };
        this.#emit("copy", copied);
        if (this.#onCopy?.(copied) === false) return;
        const ok = await copyToClipboard(text);
        this.#announce(
            ok ? this.#labels.copyAnnouncement?.(table.rows.length) : this.#labels.copyFailed,
        );
    }

    #runExport(format: ExportFormat): void {
        const { headers, rows } = this.#buildExportTable(format);
        const filename = exportFilename(this.exportFilename, format);
        const blob = exportBlob({ headers, rows }, format, { sheetName: this.exportFilename });
        const file: DataGridExport = { format, filename, rowCount: rows.length, blob };
        this.#emit("exportfile", file);
        if (this.#onExport?.(file) === false) return;
        downloadBlob(blob, filename);
        this.#announce(this.#labels.exportAnnouncement?.(format, rows.length, filename));
    }

    // ---- Cell editing ----

    // Set when typing opened the editor (`editOnType`), so the caret goes after the typed key instead of selecting it.
    #openedByTyping = false;

    #startEdit(entry: Entry, column: DataGridColumn, typed?: string): void {
        if (!usesCellEditor(column) || this.#waitsForSave()) return;
        this.#saveError = null;
        this.#editing = {
            rowId: entry.id,
            columnId: column.id,
            ...beginEdit(column, heldValue(column, entry.row, defaultAccessor), this.locale),
            ...(typed !== undefined ? { draft: typed } : {}),
        };
        this.#openedByTyping = typed !== undefined;
        this.#pendingFocus = "editor";
        this.#render();
    }

    #isAt(at: SaveAt | Editing | null, rowId: string, columnId: string): boolean {
        return at?.rowId === rowId && at.columnId === columnId;
    }

    /** The cell of `at`, if it is on screen. */
    #cellAt(at: SaveAt): HTMLElement | null {
        const row = this.#pageEntries.findIndex((entry) => entry.id === at.rowId);
        const col = this.#visible.findIndex((column) => column.id === at.columnId);
        if (row < 0 || col < 0) return null;
        return (
            this.#rootEl?.querySelector<HTMLElement>(
                `.data-table-body [data-row="${row}"][data-col="${this.#colOffset + col}"]`,
            ) ?? null
        );
    }

    /** Whether an edit has to wait for the save under way; says which one it waits for. */
    #waitsForSave(): boolean {
        const at = this.#saving;
        if (!at) return false;
        const column = this.#resolved.find((c) => c.id === at.columnId);
        if (column) this.#announce(this.#labels.savingEdit?.(column.header));
        return true;
    }

    /** Shows on the cell itself that its save is under way, or over: drawing the grid again would take the focused control away. */
    #markSaving(at: SaveAt, busy: boolean): void {
        const cell = this.#cellAt(at);
        if (!cell) return;
        if (busy) cell.setAttribute("aria-busy", "true");
        else cell.removeAttribute("aria-busy");
        for (const control of cell.querySelectorAll(".data-grid-cell-editor")) {
            if (control instanceof HTMLInputElement) control.readOnly = busy;
            else if (busy) control.setAttribute("aria-disabled", "true");
            else control.removeAttribute("aria-disabled");
        }
    }

    /**
     * Hands an edit to `onCellEdit` and the `celledit` event. `saved` runs once the edit is certain: at once, or when the promise
     * `onCellEdit` returned resolves. Until then the cell is busy, and a rejection keeps the draft and says so. Returns whether it
     * is certain already.
     */
    #report(edit: DataGridCellEdit, column: DataGridColumn, saved: () => void): boolean {
        const at = { rowId: edit.rowId, columnId: edit.columnId };
        if (this.#saveError) {
            const failed = this.#cellAt(this.#saveError);
            this.#saveError = null;
            failed?.querySelector(":scope > .data-grid-cell-error")?.remove();
        }
        // Set before the call: whatever it does (a dialog that takes the focus, say) must not commit the edit again.
        this.#saving = at;
        let result: unknown;
        try {
            result = this.#onCellEdit?.(edit);
            this.#emit("celledit", edit);
        } finally {
            if (!isPendingSave(result)) {
                this.#saving = null;
                this.#markSaving(at, false); // new rows set by the call were drawn as busy
            }
        }
        if (!isPendingSave(result)) {
            saved();
            return true;
        }
        this.#markSaving(at, true);
        // Cleared first, so the same failure twice is announced twice.
        this.#statusMessage = this.#labels.savingEdit?.(column.header) ?? "";
        if (this.#statusEl) this.#statusEl.textContent = this.#statusMessage;
        const settle = (finish: () => void): void => {
            const editing = this.#editing;
            const inEditor = !!this.#rootEl
                ?.querySelector("[data-editing]")
                ?.contains(this.ownerDocument.activeElement);
            this.#saving = null;
            this.#markSaving(at, false);
            finish();
            if (this.#editing === editing) return;
            if (inEditor) this.#pendingFocus = this.#editing ? "editor" : "cell";
            this.#render();
        };
        result.then(
            () => settle(saved),
            (reason: unknown) => settle(() => this.#refuseSave(at, column, reason)),
        );
        return false;
    }

    #refuseSave(at: SaveAt, column: DataGridColumn, reason: unknown): void {
        const text = saveErrorText(reason, this.#labels.saveFailed?.(column.header));
        const current = this.#editing;
        if (current && this.#isAt(current, at.rowId, at.columnId))
            this.#editing = { ...current, error: text || undefined, invalid: true };
        else {
            this.#saveError = { ...at, text };
            this.#showSaveError(this.#cellAt(at));
        }
        this.#announce(
            text === reason ? (this.#labels.editError?.(column.header, text) ?? text) : text,
        );
        if (this.isConnected)
            warnMissingProp(
                "DataGrid",
                "labels.saveFailed",
                text,
                "A save failed and nothing says so.",
            );
    }

    /** Says in a cell with no editor that its save failed. */
    #showSaveError(cell: HTMLElement | null): void {
        const text = this.#saveError?.text;
        if (text) cell?.append(el("span", "data-grid-cell-error", undefined, text));
    }

    /** Put an earlier cell value back, or re-apply it, through `onCellEdit` and the `celledit` event. */
    #stepHistory(direction: "undo" | "redo"): void {
        if (this.#waitsForSave()) return;
        // Never over a later change (P80-T2): the cell must still hold what the step left, and its column still be
        // editable (P98-T5), or the step is dropped.
        const stack = direction === "undo" ? this.#history.undo : this.#history.redo;
        const top = stack[stack.length - 1];
        if (!top) return;
        const entry = this.#entries.find((e) => e.id === top.ownerId);
        const column = this.#resolved.find((c) => c.id === top.fieldId);
        const now =
            entry && column
                ? {
                      current: heldValue(column, entry.row, defaultAccessor),
                      equals: isEditableColumn(column) ? sameValue : () => false,
                  }
                : undefined;
        const step =
            direction === "undo" ? undoEdit(this.#history, now) : redoEdit(this.#history, now);
        if (step.skipped) {
            this.#history = step.history;
            if (column) this.#announce(this.#labels.undoSkipped?.(column.header));
            return;
        }
        if (!step.record || !entry || !column) return;
        const { value, previous } = step.record;
        const restored = direction === "undo" ? previous : value;
        const replaced = direction === "undo" ? value : previous;
        this.#report(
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
                this.#history = step.history;
                const text = column.format
                    ? column.format(restored, entry.row)
                    : String(restored ?? "");
                this.#announce(
                    (direction === "undo"
                        ? this.#labels.undoAnnouncement
                        : this.#labels.redoAnnouncement)?.(column.header, text),
                );
            },
        );
    }

    /** Validate and report one new value for a cell. Returns false (and keeps editing, if the editor is open) when it is refused or still being saved. */
    #commitValue(entry: Entry, column: DataGridColumn, value: unknown): boolean {
        if (this.#waitsForSave()) return false;
        // A half-filled number or date reads as blank: it is refused, never saved over the value.
        const open = this.#editing;
        const half =
            open?.rowId === entry.id && open.columnId === column.id && isHalfFilled(this.#rootEl);
        const message = half ? undefined : column.validate?.(value, entry.row);
        const previous = heldValue(column, entry.row, defaultAccessor);
        const invalidType = isInvalidEdit(column, value, previous);
        if (half || message || invalidType) {
            const text =
                message ?? this.#labels.invalidValue?.(column.header, column.type ?? "") ?? "";
            if (this.#editing) {
                this.#editing = { ...this.#editing, error: text || undefined, invalid: true };
                if (!this.#leaving) this.#pendingFocus = "editor";
                this.#announce(this.#labels.editError?.(column.header, text));
                this.#render();
            } else this.#announce(this.#labels.editError?.(column.header, text));
            return false;
        }
        const saved = (): void => {
            this.#editing = null;
            this.#history = recordEdit(this.#history, {
                ownerId: entry.id,
                fieldId: column.id,
                value,
                previous,
            });
            this.#announce(
                this.#labels.editAnnouncement?.(
                    column.header,
                    column.format ? column.format(value, entry.row) : String(value ?? ""),
                ),
            );
        };
        const edit = { rowId: entry.id, row: entry.row, columnId: column.id, value, previous };
        if (sameValue(value, previous)) this.#editing = null;
        else if (!this.#report(edit, column, saved)) return false;
        // A radio is already a live editor. Rebuilding it here interrupts native arrow navigation.
        if (column.type !== "radio") {
            if (!this.#leaving) this.#pendingFocus = "cell";
            this.#render();
        }
        return true;
    }

    #commitEdit(choice?: { value: unknown }): void {
        const current = this.#editing;
        if (!current || this.#rendering) return;
        const entry = this.#entries.find((e) => e.id === current.rowId);
        const column = this.#resolved.find((c) => c.id === current.columnId);
        if (!entry || !column) {
            this.#editing = null;
            this.#render();
            return;
        }
        if (!usesCellEditor(column)) {
            this.#cancelEdit();
            return;
        }
        const original = heldValue(column, entry.row, defaultAccessor);
        if (!current.matchesOriginal(original)) {
            this.#cancelEdit(true);
            return;
        }
        const value = choice ? choice.value : parseEdit(column, entry.row, current, original);
        this.#commitValue(entry, column, value);
    }

    #cancelEdit(conflict = false): void {
        const current = this.#editing;
        // A save under way cannot be called back, so its editor waits for the answer.
        if (!current || this.#waitsForSave()) return;
        this.#editing = null;
        const column = this.#resolved.find((c) => c.id === current.columnId);
        if (column)
            this.#announce(
                (conflict ? this.#labels.editConflict?.(column.header) : undefined) ??
                    this.#labels.editCancelAnnouncement?.(column.header),
            );
        if (!this.#leaving) this.#pendingFocus = "cell";
        this.#render();
    }

    /** The person has left the editor: the edit is saved, and the focus stays where they went. When another window took it, it goes to the cell. */
    #onEditorLeave(event: FocusEvent): void {
        const session = this.#editing?.session;
        const to = event.relatedTarget as Element | null;
        const refocus = !to && this.ownerDocument.activeElement === event.target;
        this.#press.left((click) => {
            const save = (): void => {
                if (!session || this.#editing?.session !== session) return;
                this.#leaving = refocus ? null : { to };
                this.#commitEdit();
                this.#leaving = null;
            };
            // A field taken off the page before its click is over never reports its change, so it goes first.
            if ((click?.target as Element | undefined)?.closest("input, select, label"))
                setTimeout(save);
            else save();
        });
    }

    #onEditorKeydown(event: KeyboardEvent): void {
        // The editor owns its keys; none may reach the grid's own handler.
        event.stopPropagation();
        // While an input method is composing, Enter picks the candidate and Escape cancels the composition:
        // neither commits nor cancels the edit. Some browsers report the confirming Enter with `isComposing`
        // already false, but keyCode 229.
        if (event.isComposing || event.keyCode === 229) return;
        if (event.key === "Enter") {
            event.preventDefault();
            this.#commitEdit();
        } else if (event.key === "Escape") {
            event.preventDefault();
            this.#cancelEdit();
        }
    }

    // ---- Keyboard (WAI-ARIA APG Grid pattern) ----

    #moveFocus(row: number, col: number): void {
        this.#focusedRow = Math.min(Math.max(row, -1), this.#pageEntries.length - 1);
        this.#focusedRowId =
            this.#focusedRow >= 0 ? (this.#pageEntries[this.#focusedRow]?.id ?? null) : null;
        this.#focusedCol = Math.min(Math.max(col, 0), this.#lastCol);
        this.#revealRow(this.#focusedRow);
        this.#pendingFocus = "cell";
        this.#render();
    }

    #activateFocusedCell(): void {
        // Sorting or selecting rebuilds the table, so the focused cell has to be found again.
        this.#pendingFocus = "cell";
        const activeRow = this.#activeRow;
        if (this.#activeCol === 0 && this.#hasSelection) {
            if (activeRow === -1) {
                if (this.selectionMode === "multiple") this.#toggleSelectAll();
            } else {
                this.#toggleRow(this.#sliceStart() + activeRow);
            }
            return;
        }
        const column = this.#visible[this.#activeCol - this.#colOffset];
        if (!column) return;
        if (activeRow === -1) this.#toggleSort(column);
    }

    /** Widgets in body cells are not tab stops, so Tab leaves the grid in one step. */
    #normaliseWidgets(): void {
        if (this.#rootEl && this.#isGrid) normaliseWidgets(this.#rootEl);
    }

    /** Pointer or programmatic focus on a cell moves the roving position to it (without a re-render: it is already focused). */
    #onGridFocusin(event: FocusEvent): void {
        const target = event.target as HTMLElement;
        const cell = target.closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        this.#focusedRow = Number(cell.dataset.row);
        this.#focusedRowId =
            this.#focusedRow >= 0 ? (this.#pageEntries[this.#focusedRow]?.id ?? null) : null;
        this.#focusedCol = Number(cell.dataset.col);
        // The roving tab stop follows focus in the DOM, without a rebuild that would drop it.
        this.#rootEl
            ?.querySelectorAll<HTMLElement>(
                '.data-table-th[tabindex="0"], .data-table-td[tabindex="0"]',
            )
            .forEach((node) => {
                if (node !== cell) node.setAttribute("tabindex", "-1");
            });
        if (cell.matches(".data-table-th, .data-table-td")) cell.setAttribute("tabindex", "0");
        // Focus arriving on a widget (a click, or Tab inside the cell) makes the cell's widgets tab stops.
        if (
            target !== cell &&
            !target.closest("[data-grid-own]") &&
            cell.closest(".data-table-body")
        ) {
            markEntered(cell);
        }
    }

    #onGridFocusout(event: FocusEvent): void {
        const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        const next = event.relatedTarget as Node | null;
        if (next && cell.contains(next)) return;
        leaveCell(cell);
    }

    /** A click on a body cell, outside any widget, activates its row. */
    #onGridClick(event: MouseEvent): void {
        if (!this.activateRows) return;
        const target = event.target as HTMLElement;
        const cell = target.closest<HTMLElement>("[data-row][data-col]");
        if (!cell || cell.closest(".data-table-head")) return;
        if (target.closest(WIDGET_SELECTOR) || target.closest("[data-grid-own]")) return;
        const entry = this.#pageEntries[Number(cell.dataset.row)];
        if (entry) this.#activate(entry);
    }

    #activate(entry: Entry): void {
        this.#onRowActivate?.(entry.row, entry.id);
        this.#emit("rowactivate", { row: entry.row, id: entry.id });
    }

    /** A double click on an editable body cell starts editing it. */
    #onGridDblclick(event: MouseEvent): void {
        const target = event.target as HTMLElement;
        const cell = target.closest<HTMLElement>("[data-row][data-col]");
        if (
            !cell ||
            cell.closest(".data-table-head") ||
            target.closest("input, button, select, textarea")
        )
            return;
        const entry = this.#pageEntries[Number(cell.dataset.row)];
        const column = this.#visible[Number(cell.dataset.col) - this.#colOffset];
        if (entry && column && usesCellEditor(column)) this.#startEdit(entry, column);
    }

    #onGridKeydown(event: KeyboardEvent): void {
        if (!this.#isGrid) return;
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
        const activeRow = this.#activeRow;
        const activeCol = this.#activeCol;
        const colOffset = this.#colOffset;
        // In a right-to-left layout the horizontal arrows swap: ArrowLeft goes to the next cell (`key` is the logical key).
        const key = logicalKey(event.key, isRtl(cell));
        if (event.altKey && activeRow === -1 && (key === "ArrowRight" || key === "ArrowLeft")) {
            const column = this.#visible[activeCol - colOffset];
            if (column && this.#isMovable(column)) {
                event.preventDefault();
                const delta = key === "ArrowRight" ? 1 : -1;
                if (this.#moveColumn(column.id, activeCol - colOffset + delta))
                    this.#moveFocus(-1, activeCol + delta);
                else this.#announce(this.#labels.columnMoveBlocked?.(column.header));
                return;
            }
        }
        const historyAction =
            target === cell && this.#resolved.some((c) => c.editable) ? historyKey(event) : null;
        if (historyAction) {
            event.preventDefault();
            this.#stepHistory(historyAction);
            return;
        }
        // `editOnType` (P80-T3): a printable key opens the editor with that key as the draft, and a key an input method is
        // composing opens it empty and is left to the input method, so the composition lands in the field.
        if (target === cell && cell.closest(".data-table-body")) {
            const entry = this.#pageEntries[Number(cell.dataset.row)];
            const column = this.#visible[Number(cell.dataset.col) - colOffset];
            const composing = event.isComposing || event.key === "Process";
            if (
                entry &&
                column?.editOnType &&
                usesCellEditor(column) &&
                (column.editor ?? "text") === "text" &&
                (composing || isTypeaheadKey(event))
            ) {
                if (!composing) event.preventDefault();
                this.#startEdit(entry, column, composing ? "" : event.key);
                return;
            }
        }
        // Type-ahead in the focused column: letters typed in quick succession move to the next row whose cell text starts with them.
        if (isTypeaheadKey(event) && target === cell && activeRow >= 0) {
            const column = this.#visible[activeCol - colOffset];
            if (column) {
                const state = nextTypeaheadState(this.#typeahead, event.key, Date.now(), 700);
                const hit = findTypeaheadMatch(
                    this.#pageEntries.map((entry) => this.#cellFor(column, entry.row).formatted),
                    activeRow,
                    state.prefix,
                );
                if (hit !== -1) {
                    this.#typeahead = state;
                    event.preventDefault();
                    this.#moveFocus(hit, activeCol);
                    return;
                }
            }
        }
        const move = gridMove(
            event,
            { row: activeRow, col: activeCol },
            {
                firstRow: -1,
                lastRow: this.#pageEntries.length - 1,
                lastCol: this.#lastCol,
                pageStep: this.pageSize ?? 10,
                rtl: isRtl(cell),
            },
        );
        if (move) {
            event.preventDefault();
            this.#moveFocus(move.row, move.col);
            return;
        }
        switch (key) {
            case "F2": {
                const entry = this.#pageEntries[Number(cell.dataset.row)];
                const column = this.#visible[Number(cell.dataset.col) - colOffset];
                if (target === cell && entry && column && usesCellEditor(column)) {
                    event.preventDefault();
                    this.#startEdit(entry, column);
                }
                break;
            }
            case "Enter":
            case " ":
                event.preventDefault();
                if (event.key === "Enter" && target === cell && cell.closest(".data-table-body")) {
                    const entry = this.#pageEntries[Number(cell.dataset.row)];
                    const column = this.#visible[Number(cell.dataset.col) - colOffset];
                    if (entry && column && usesCellEditor(column)) {
                        this.#startEdit(entry, column);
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
                    if (event.key === "Enter" && this.activateRows) {
                        const entry = this.#pageEntries[Number(cell.dataset.row)];
                        if (entry) this.#activate(entry);
                        break;
                    }
                }
                this.#activateFocusedCell();
                break;
        }
    }

    // ---- Rendering ----

    #button(
        className: string,
        text: string | null,
        onClick: (event: MouseEvent) => void,
        attrs?: Record<string, string | number | boolean | null | undefined>,
    ): HTMLButtonElement {
        const button = el("button", className, { type: "button", ...attrs }, text);
        button.addEventListener("click", (e) => onClick(e));
        return button;
    }

    /** In development, log once per missing label the grid's features call for. */
    #warnMissingLabels(): void {
        const env = (globalThis as { process?: { env?: Record<string, string | undefined> } })
            .process?.env;
        if (!this.warnMissingLabels || env?.NODE_ENV === "production") return;
        const labels = this.#labels;
        const features: LabelFeatures = {
            selection: this.selectionMode !== "none",
            pagination: !!this.pageSize,
            hidableColumns: this.#resolved.some((c) => c.hidable),
            hiddenSort: this.#resolved.some((c) => c.hidable && c.sortable),
            resizableColumns: this.#resolved.some((c) => c.resizable),
            editing: this.#resolved.some((c) => c.editable),
            sorting: this.#resolved.some((c) => c.sortable),
            search: !!labels.search,
            exporting: !!(
                labels.exportCsv ||
                labels.exportTsv ||
                labels.exportExcel ||
                labels.copy
            ),
        };
        const fresh = missingLabels(features, labels as Record<string, unknown>).filter(
            (m) => !this.#reportedLabels.has(m.key),
        );
        if (fresh.length === 0) return;
        for (const m of fresh) this.#reportedLabels.add(m.key);
        const controls = fresh.filter((m) => m.kind === "control").map((m) => m.key);
        const announcements = fresh.filter((m) => m.kind === "announcement").map((m) => m.key);
        console.warn(
            `[data-grid] "${this.label}": labels left out — ` +
                [
                    controls.length ? `controls with no name: ${controls.join(", ")}` : "",
                    announcements.length ? `silent announcements: ${announcements.join(", ")}` : "",
                ]
                    .filter(Boolean)
                    .join("; "),
        );
    }

    #render(): void {
        if (!this.isConnected) return;
        this.#columnDrag.stop();
        this.#restoreView();
        this.#derive();
        const labels = this.#labels;
        this.#warnMissingLabels();
        const isGrid = this.#isGrid;
        const colOffset = this.#colOffset;
        this.#rendering = true;
        const hiddenSorts = this.#hiddenSorts();
        const moveHintId = this.#moveHintId(isGrid);

        const root = el("div", `data-grid ${this.getAttribute("class") ?? ""}`.trim());

        // ---- Toolbar ----
        const hidable = this.#resolved.filter((c) => c.hidable);
        const hasExport = !!(
            labels.exportCsv ||
            labels.exportTsv ||
            labels.exportExcel ||
            labels.copy
        );
        if (labels.search || hidable.length > 0 || hasExport) {
            const toolbar = el("div", "data-grid-toolbar");
            if (labels.search && labels.searchField && labels.searchAllFields) {
                const fieldSelect = el("select", "data-grid-search-field", {
                    "aria-label": labels.searchField,
                });
                fieldSelect.append(el("option", undefined, { value: "" }, labels.searchAllFields));
                for (const c of this.#resolved.filter((col) => col.filterable !== false))
                    fieldSelect.append(el("option", undefined, { value: c.id }, c.header));
                fieldSelect.value = this.#filterField;
                fieldSelect.addEventListener("change", () =>
                    this.#onFilterFieldChange(fieldSelect),
                );
                toolbar.append(fieldSelect);
            }
            if (labels.search) {
                const search = el("input", "search-input data-grid-search", {
                    type: "search",
                    "aria-label": labels.search,
                });
                search.value = this.#filter;
                search.addEventListener("input", () => this.#onFilterInput(search));
                search.addEventListener("keydown", (e) => this.#onFilterKeydown(e, search));
                toolbar.append(search);
            }
            if (hasExport) {
                const group = el("div", "data-grid-export", {
                    role: "group",
                    "aria-label": labels.export,
                });
                const empty = this.#exportEntries().length === 0;
                if (labels.copy)
                    group.append(
                        this.#button(
                            "data-grid-export-button",
                            labels.copy,
                            () => void this.#runCopy(),
                            { "data-grid-export-format": "copy", disabled: empty },
                        ),
                    );
                for (const [format, text] of [
                    ["csv", labels.exportCsv],
                    ["tsv", labels.exportTsv],
                    ["xlsx", labels.exportExcel],
                ] as const) {
                    if (!text) continue;
                    group.append(
                        this.#button(
                            "data-grid-export-button",
                            text,
                            () => this.#runExport(format),
                            { "data-grid-export-format": format, disabled: empty },
                        ),
                    );
                }
                toolbar.append(group);
            }
            if (hidable.length > 0 && labels.columnVisibility) {
                const fieldset = el(
                    "fieldset",
                    "data-grid-column-visibility",
                    undefined,
                    el("legend", undefined, undefined, labels.columnVisibility),
                );
                for (const column of hidable) {
                    const box = el("input", undefined, { type: "checkbox" });
                    box.checked = !this.#hidden.has(column.id);
                    box.addEventListener("change", () => this.#toggleColumnVisibility(column.id));
                    fieldset.append(
                        el(
                            "label",
                            undefined,
                            undefined,
                            box,
                            labels.columnVisibilityOption?.(column.header) ?? column.header,
                        ),
                    );
                }
                toolbar.append(fieldset);
            }
            root.append(toolbar);
        }

        // ---- Table ----
        const total = this.#count();
        const indexed = !!this.pageSize || !!this.#virtualize || total.onePage;
        const rowCount =
            this.#failed && (this.rowCountUnknown || indexed)
                ? 1
                : this.rowCountUnknown
                  ? -1
                  : indexed
                    ? total.total + 1
                    : undefined;
        const table = el("table", "data-table", {
            role: isGrid ? "grid" : "table",
            "aria-label": this.label,
            "aria-describedby":
                [
                    ...(this.coverageLabel ? [`${this.#gridId}-coverage`] : []),
                    ...hiddenSorts.map((s) => s.id),
                ].join(" ") || null,
            "aria-rowcount": isGrid && rowCount !== undefined ? rowCount : null,
            "aria-busy": this.busy ? "true" : null,
            "data-failed": this.#failed ? "" : null,
        });
        if (this.caption) table.append(el("caption", undefined, undefined, this.caption));
        if (isGrid) {
            table.addEventListener("keydown", (e) => this.#onGridKeydown(e));
            table.addEventListener("focusin", (e) => this.#onGridFocusin(e));
            table.addEventListener("focusout", (e) => this.#onGridFocusout(e));
        }
        table.addEventListener("click", (e) => this.#onGridClick(e));
        table.addEventListener("dblclick", (e) => this.#onGridDblclick(e));

        // Head.
        const thead = el("thead", "data-table-head");
        const headRow = el("tr", "data-table-row", { "aria-rowindex": indexed ? 1 : null });
        const activeRow = this.#activeRow;
        const activeCol = this.#activeCol;
        if (this.#hasSelection) {
            const th = el("th", "data-table-th", {
                scope: "col",
                "data-row": -1,
                "data-col": 0,
                tabindex: isGrid ? (activeRow === -1 && activeCol === 0 ? 0 : -1) : null,
            });
            if (this.selectionMode === "multiple") {
                const box = el("input", undefined, {
                    type: "checkbox",
                    "data-grid-own": true,
                    tabindex: isGrid ? -1 : null,
                    "aria-label":
                        typeof labels.selectAll === "function"
                            ? labels.selectAll(this.#selectAllEntries().length)
                            : labels.selectAll,
                });
                box.checked = this.#allSelected();
                box.indeterminate = this.#someSelected();
                box.addEventListener("click", () => this.#toggleSelectAll());
                th.append(box);
            } else {
                th.append(
                    el(
                        "span",
                        "data-grid-selection-header-label",
                        undefined,
                        labels.selectionColumn,
                    ),
                );
            }
            headRow.append(th);
        }
        this.#visible.forEach((column, i) => {
            const th = el("th", "data-table-th", {
                scope: "col",
                "data-row": -1,
                "data-col": colOffset + i,
                "data-align": column.align,
                "data-cell-type": column.type,
                "data-pinned": column.pinned,
                tabindex: isGrid
                    ? activeRow === -1 && activeCol === colOffset + i
                        ? 0
                        : -1
                    : null,
                "aria-sort": this.#ariaSortFor(column),
                "data-sort-order": this.#sortOrderFor(column),
                "aria-describedby":
                    [
                        ...(column.type === "rollup" && labels.rollupDescription
                            ? [`${this.#gridId}-${column.id}-description`]
                            : []),
                        ...(moveHintId && this.#isMovable(column) ? [moveHintId] : []),
                    ].join(" ") || null,
                draggable: this.#isMovable(column) ? "true" : null,
            });
            this.#applyCellStyle(th, column);
            if (this.#isMovable(column)) {
                th.addEventListener("dragstart", (e) => this.#columnDrag.start(column.id, e, th));
                th.addEventListener("dragover", this.#columnDrag.over);
                th.addEventListener("drop", (e) => {
                    const id = this.#columnDrag.drop(e);
                    if (id === undefined || id === column.id) return;
                    const to = this.#visible.findIndex((c) => c.id === column.id);
                    if (to >= 0 && this.#moveColumn(id, to)) this.#render();
                });
            }
            const headContent = (): Node | null =>
                column.headerCell
                    ? nodeOf(column.headerCell({ column }))
                    : document.createTextNode(column.header);
            if (column.sortable) {
                const button = this.#button(
                    "data-grid-sort-button",
                    null,
                    (e) => this.#toggleSort(column, e.shiftKey),
                    { "data-grid-own": true, tabindex: isGrid ? -1 : null },
                );
                const content = headContent();
                if (content) button.append(content);
                th.append(button);
            } else {
                const content = headContent();
                if (content) th.append(content);
            }
            if (column.type === "rollup" && labels.rollupDescription) {
                th.append(
                    el(
                        "span",
                        "data-grid-visually-hidden",
                        { id: `${this.#gridId}-${column.id}-description` },
                        labels.rollupDescription(column.header),
                    ),
                );
            }
            if (column.resizable) {
                // WAI-ARIA "window splitter" pattern: role="separator" plus tabindex/aria-valuenow is how a resize handle becomes focusable and operable.
                const handle = el("span", "data-grid-resize-handle", {
                    role: "separator",
                    "data-grid-own": true,
                    "aria-orientation": "vertical",
                    "aria-label": labels.resizeHandle?.(column.header),
                    "aria-valuenow": this.#widthFor(column) ?? 120,
                    "aria-valuemin": MIN_COLUMN_WIDTH,
                    tabindex: 0,
                });
                handle.addEventListener("keydown", (event) =>
                    resizeByKey(event, this.#widthFor(column), (width) =>
                        this.#setWidth(column, width),
                    ),
                );
                handle.addEventListener("pointerdown", (event) => {
                    // Each width update replaces the header. Keep capture on the stable host.
                    this.#resize.start(
                        event,
                        handle,
                        this.#widthFor(column),
                        (width) => this.#setWidth(column, width),
                        this,
                    );
                });
                th.append(handle);
            }
            headRow.append(th);
        });
        thead.append(headRow);
        table.append(thead);

        // Body.
        const tbody = el("tbody", "data-table-body");
        const selectedSet = this.#selectedSet();
        const buildRow = (item: RenderItem): HTMLTableRowElement => {
            if (item.kind === "spacer") {
                const spacer = el(
                    "tr",
                    "data-grid-spacer",
                    { "aria-hidden": "true" },
                    el("td", undefined, { colspan: this.#lastCol + 1 }),
                );
                spacer.style.height = `${item.rows * (this.#virtualize?.rowHeight ?? 0)}px`;
                return spacer;
            }
            const rowIndex = item.index;
            // Pointer focus can move between scroll events without a full render.
            const { row: activeRow, col: activeCol } = this.#roving;
            const entry = this.#pageEntries[rowIndex];
            const tr = el("tr", `data-table-row ${this.#rowClass?.(entry.row) ?? ""}`.trim(), {
                "aria-selected": this.#hasSelection ? String(selectedSet.has(entry.id)) : null,
                "aria-rowindex": indexed ? this.#pageStart() + rowIndex + 2 : null,
            });
            for (const [name, value] of Object.entries(this.#rowAttrs?.(entry.row) ?? {}))
                tr.setAttribute(name, value);
            if (this.#hasSelection) {
                const td = el("td", "data-table-td", {
                    role: isGrid ? "gridcell" : "cell",
                    "data-row": rowIndex,
                    "data-col": 0,
                    tabindex: isGrid ? (activeRow === rowIndex && activeCol === 0 ? 0 : -1) : null,
                });
                const input = el("input", undefined, {
                    type: this.selectionMode === "single" ? "radio" : "checkbox",
                    "data-grid-own": true,
                    tabindex: isGrid ? -1 : null,
                    "aria-label": labels.selectRow?.(this.#rowLabelOf(entry)),
                });
                input.checked = selectedSet.has(entry.id);
                input.addEventListener("click", (e) =>
                    this.#toggleRow(this.#sliceStart() + rowIndex, e),
                );
                td.append(input);
                tr.append(td);
            }
            this.#visible.forEach((column, colIndex) => {
                const ctx = this.#cellFor(column, entry.row);
                const extraClass =
                    typeof column.cellClass === "function"
                        ? column.cellClass(ctx)
                        : column.cellClass;
                const isActive = activeRow === rowIndex && activeCol === colOffset + colIndex;
                const cell = column.rowHeader
                    ? el("th", `data-table-th ${extraClass ?? ""}`.trim(), {
                          scope: "row",
                          role: "rowheader",
                          tabindex: isGrid ? (isActive ? 0 : -1) : null,
                      })
                    : el("td", `data-table-td ${extraClass ?? ""}`.trim(), {
                          role: isGrid ? "gridcell" : "cell",
                          tabindex: isGrid ? (isActive ? 0 : -1) : null,
                          "data-editable": isEditableColumn(column),
                          "data-readonly": column.type === "rollup",
                          "aria-readonly": column.type === "rollup" ? "true" : null,
                          "data-editing": this.#isAt(this.#editing, entry.id, column.id),
                          "aria-busy": this.#isAt(this.#saving, entry.id, column.id)
                              ? "true"
                              : null,
                      });
                cell.setAttribute("data-row", String(rowIndex));
                cell.setAttribute("data-col", String(colOffset + colIndex));
                if (column.align) cell.setAttribute("data-align", column.align);
                if (column.type) cell.setAttribute("data-cell-type", column.type);
                if (column.pinned) cell.setAttribute("data-pinned", column.pinned);
                if (column.errorOf?.(entry.row) !== undefined) cell.setAttribute("data-error", "");
                if (isMissing(ctx.value)) cell.setAttribute("data-empty", "");
                this.#applyCellStyle(cell, column);
                for (const [name, value] of Object.entries(column.cellAttrs?.(ctx) ?? {}))
                    cell.setAttribute(name, value);
                if (column.type === "file" && column.editable && !column.rowHeader) {
                    cell.addEventListener("dragover", (e) => {
                        if (
                            this.contains(cell) &&
                            Array.from(e.dataTransfer?.types ?? []).includes("Files")
                        )
                            e.preventDefault();
                    });
                    cell.addEventListener("drop", (e) => {
                        const dropped = Array.from(e.dataTransfer?.files ?? []);
                        if (!this.contains(cell) || dropped.length === 0) return;
                        e.preventDefault();
                        this.#reportFiles(
                            entry,
                            column,
                            column.multiple === false ? dropped.slice(0, 1) : dropped,
                        );
                    });
                }
                this.#buildCellBody(cell, entry, column, ctx);
                if (this.#isAt(this.#saveError, entry.id, column.id)) this.#showSaveError(cell);
                tr.append(cell);
            });
            return tr;
        };
        // Scrolling changes only the window. The surviving rows stay in order,
        // so never detach one (including a focused editor, its caret and IME).
        let mounted = new Map<string | number, HTMLTableRowElement>();
        const updateWindow = () => {
            const focused = isGrid
                ? null
                : tbody.querySelector<HTMLElement>("[data-row]:focus-within");
            const items = this.#renderItems(focused ? Number(focused.dataset.row) : undefined);
            const next = new Map<string | number, HTMLTableRowElement>();
            for (const item of items) {
                const key = item.kind === "row" ? item.index : item.key + ":" + item.rows;
                next.set(key, mounted.get(key) ?? buildRow(item));
            }
            for (const [key, row] of mounted) if (!next.has(key)) row.remove();
            let cursor = tbody.firstElementChild;
            for (const row of next.values()) {
                if (row === cursor) cursor = row.nextElementSibling;
                else tbody.insertBefore(row, cursor);
            }
            mounted = next;
        };
        if (this.#virtualize) updateWindow();
        else for (const item of this.#renderItems()) tbody.append(buildRow(item));
        // The same words stay where they are: see `#keepAlert`.
        const sameWords =
            this.#failed !== undefined &&
            this.#failedShown === this.#failed &&
            !!this.#rootEl?.querySelector(FAILED_MESSAGE);
        this.#failedShown = this.#failed;
        if (this.#failed) {
            const content = sameWords ? null : nodeOf(this.#failed());
            const message = el("div", "data-grid-failed-message", { role: "alert" });
            if (content) message.append(content);
            const td = el(
                "td",
                "data-table-td data-grid-failed",
                { colspan: this.#lastCol + 1, role: isGrid ? "gridcell" : "cell" },
                message,
            );
            tbody.append(el("tr", "data-table-row data-grid-failed-row", undefined, td));
        } else if (this.#pageEntries.length === 0 && this.#empty) {
            const content = nodeOf(this.#empty());
            const td = el("td", "data-table-td data-grid-empty", {
                colspan: this.#lastCol + 1,
                role: isGrid ? "gridcell" : "cell",
            });
            if (content) td.append(content);
            tbody.append(el("tr", "data-table-row data-grid-empty-row", undefined, td));
        }
        table.append(tbody);
        if (this.#footer) {
            const content = nodeOf(
                this.#footer({
                    columns: this.#visible,
                    rows: this.#pageEntries.map((e) => e.row),
                    allRows: this.#sorted.map((e) => e.row),
                    aggregate: this.#footerAggregate,
                }),
            );
            const tfoot = el("tfoot", "data-table-foot");
            if (content) tfoot.append(content);
            table.append(tfoot);
        }

        // ---- Coverage: what the rows are a view of, above them, and the table's description (§8.152) ----
        if (this.coverageLabel)
            root.append(
                el(
                    "p",
                    "data-grid-coverage",
                    { id: `${this.#gridId}-coverage` },
                    this.coverageLabel,
                ),
            );
        for (const { id, text } of hiddenSorts)
            root.append(el("p", "data-grid-hidden-sort", { id }, text));
        // Hidden from everyone, and still read as a header's description.
        if (moveHintId)
            root.append(
                el("span", undefined, { id: moveHintId, hidden: "" }, labels.columnMoveHint),
            );

        // ---- Scroll region ----
        if (this.scrollable) {
            const scroll = el("div", "data-grid-scroll", {
                role: "region",
                "aria-label": this.label,
                tabindex: isGrid ? null : 0,
            });
            if (this.#virtualize) {
                scroll.style.height = `${this.#virtualize.height}px`;
                scroll.style.overflow = "auto";
                scroll.addEventListener("scroll", () => {
                    if (scroll !== this.#scrollEl || scroll.scrollTop === this.#scrollTop) return;
                    this.#scrollTop = scroll.scrollTop;
                    updateWindow();
                    this.#normaliseWidgets();
                });
            }
            scroll.append(table);
            root.append(scroll);
            this.#scrollEl = scroll;
        } else {
            root.append(table);
            this.#scrollEl = null;
        }

        // ---- Pagination ----
        if (this.pageSize) {
            const page = this.#clampedPage();
            const count = this.#pageCount();
            root.append(
                el(
                    labels.pagination ? "nav" : "div",
                    labels.pagination
                        ? "pagination-nav data-grid-pagination"
                        : "data-grid-pagination",
                    labels.pagination ? { "aria-label": labels.pagination } : undefined,
                    this.#button(
                        "data-grid-page-previous",
                        labels.previousPage ?? null,
                        () => this.#goToPage(page - 1),
                        { disabled: page <= 1 },
                    ),
                    el(
                        "span",
                        "data-grid-page-status",
                        undefined,
                        labels.pageStatus?.(page, count, total.total),
                    ),
                    this.#button(
                        "data-grid-page-next",
                        labels.nextPage ?? null,
                        () => this.#goToPage(page + 1),
                        { disabled: page >= count },
                    ),
                ),
            );
        }

        const status = el("p", "data-grid-status", { "aria-live": "polite" }, this.#statusMessage);
        root.append(status);

        // A consumer may synchronously replace rows after accepting a radio change.
        const to = this.#leaving?.to;
        const focused = to && this.contains(to) ? to : this.ownerDocument.activeElement;
        const outside =
            focused && this.contains(focused)
                ? controlsOutsideTable(this).indexOf(focused as HTMLElement)
                : -1;
        const radio =
            focused instanceof HTMLInputElement &&
            this.contains(focused) &&
            focused.closest(".data-grid-radio-group")
                ? focused
                : null;
        // The table is drawn anew each time, so the focus is given back to the cell or the search box that had it.
        if (focused instanceof HTMLElement && this.contains(focused) && !this.#pendingFocus) {
            if (focused.matches(".data-table-body [data-row][data-col]"))
                this.#pendingFocus = "cell";
            else if (focused instanceof HTMLInputElement && focused.matches(".data-grid-search")) {
                this.#pendingFocus = "search";
                this.#searchSelection = [
                    focused.selectionStart ?? focused.value.length,
                    focused.selectionEnd ?? focused.value.length,
                ];
            }
        }
        // New rows arriving while someone types must not take the editor's focus away, nor move its caret.
        const typing =
            this.#editing &&
            (focused instanceof HTMLInputElement || focused instanceof HTMLSelectElement) &&
            this.contains(focused) &&
            focused.matches(".data-grid-cell-editor")
                ? focused
                : null;
        const place = typing || radio ? null : this.#placeOf(focused);
        const caret = typing instanceof HTMLInputElement ? typing.selectionStart : null;
        const caretEnd = typing instanceof HTMLInputElement ? typing.selectionEnd : null;
        const live = this.#keepAlert(root, sameWords);
        if (live !== root && this.scrollable)
            this.#scrollEl = live.querySelector<HTMLElement>(".data-grid-scroll");
        this.#rootEl = live;
        this.#statusEl = status;
        if (this.#virtualize && this.#scrollEl) this.#scrollEl.scrollTop = this.#scrollTop;
        this.#rendering = false;
        this.#drawnRows = this.#pageEntries.map((entry) => entry.id);
        this.#drawnColumns = this.#visible.map((column) => column.id);
        if (this.#hasSelection) this.#drawnColumns.unshift(null);
        this.#normaliseWidgets();
        if (radio && !this.#pendingFocus) {
            for (const input of live.querySelectorAll<HTMLInputElement>(
                ".data-grid-radio-group input",
            )) {
                if (input.name === radio.name && input.value === radio.value && !input.disabled) {
                    input.focus({ preventScroll: true });
                    break;
                }
            }
        }
        if (typing && !this.#pendingFocus) {
            const editor = live.querySelector<HTMLInputElement | HTMLSelectElement>(
                typing.matches(".data-grid-zone-editor")
                    ? ".data-grid-zone-editor"
                    : ".data-grid-cell-editor",
            );
            editor?.focus({ preventScroll: true });
            if (caret !== null && editor instanceof HTMLInputElement)
                editor.setSelectionRange(caret, caretEnd);
        }
        if (outside >= 0 && !this.#pendingFocus)
            controlsOutsideTable(live)[outside]?.focus({ preventScroll: true });
        if (place && !this.#pendingFocus) {
            const control = this.#controlAt(live, place);
            control?.focus({ preventScroll: true });
            // The control or its record is gone, or it is disabled now: the grid keeps the focus, in its active cell.
            if (!control?.matches(":focus")) this.#pendingFocus = "cell";
        }
        this.#applyPendingFocus();

        // Last, because a listener may change the grid at once.
        const report = this.#restoreReport;
        this.#restoreReport = null;
        const sort = this.#restoredSort;
        this.#restoredSort = null;
        // Each property draws the grid when it is set, so wait for the rest: `totalRows` and `busy` after `rows`, say.
        if (this.#askedAt !== null) queueMicrotask(() => this.#announceAnswer());
        if (this.#needsRowId && !this.#rowIdChecked) {
            this.#rowIdChecked = true;
            setTimeout(() => {
                if (this.isConnected && this.#needsRowId)
                    warnMissingProp(
                        "DataGrid",
                        "rowId",
                        undefined,
                        'With processing="server", a row\'s position names another record on each page, so a selection or an edit would move to it.',
                    );
            });
        }
        const { added, moved, leaving } = this.#pending;
        const last = this.#reportedPending;
        const changed = added !== last.added || moved !== last.moved || leaving !== last.leaving;
        this.#reportedPending = this.#pending;
        if (sort && this.#server) this.#emit("sortchange", sort);
        if (report) this.#emit<ViewStateReport>("viewrestore", report);
        if (changed) this.#emit<PendingRows>("pendingrows", { added, moved, leaving });
    }

    /**
     * Puts `root` in the document and returns the root now in use. A grid that stays failed keeps its alert, and only the
     * parts beside it are the new ones: an alert taken out and put back is read out again, on every search key.
     */
    #keepAlert(root: HTMLElement, sameWords: boolean): HTMLElement {
        const kept = this.#rootEl;
        const alert = kept?.querySelector<HTMLElement>(FAILED_MESSAGE);
        const drawn = root.querySelector<HTMLElement>(FAILED_MESSAGE);
        if (kept && alert && drawn) {
            const pairs: [HTMLElement, HTMLElement][] = [[alert, drawn]];
            let [old, fresh] = pairs[0];
            while (old !== kept && fresh !== root && old.parentElement && fresh.parentElement) {
                old = old.parentElement;
                fresh = fresh.parentElement;
                pairs.push([old, fresh]);
            }
            const same = pairs.every(
                ([a, b]) =>
                    a.tagName === b.tagName && a.getAttribute("role") === b.getAttribute("role"),
            );
            if (old === kept && fresh === root && same) {
                if (!sameWords) alert.replaceChildren(...drawn.childNodes);
                pairs.forEach(([a, b], i) => {
                    for (const name of a.getAttributeNames())
                        if (!b.hasAttribute(name)) a.removeAttribute(name);
                    for (const name of b.getAttributeNames())
                        a.setAttribute(name, b.getAttribute(name)!);
                    if (i === 0) return;
                    const [inner, innerDrawn] = pairs[i - 1];
                    const parts = [...b.childNodes];
                    const at = parts.indexOf(innerDrawn);
                    for (const node of [...a.childNodes]) if (node !== inner) node.remove();
                    inner.before(...parts.slice(0, at));
                    inner.after(...parts.slice(at + 1));
                });
                return kept;
            }
            // Drawn another way (a scroll region came or went): the words move to the new alert.
            if (sameWords) drawn.append(...alert.childNodes);
        }
        this.replaceChildren(root);
        return root;
    }

    /** Where `focused` is, when it is a control inside a cell; null for a cell itself or anything outside the table. */
    #placeOf(focused: Element | null): ControlPlace | null {
        const cell = focused?.closest<HTMLElement>("[data-row][data-col]");
        if (!cell || cell === focused || !this.contains(cell)) return null;
        return {
            row: this.#drawnRows[Number(cell.dataset.row)] ?? null,
            column: this.#drawnColumns[Number(cell.dataset.col)],
            index: controlsInCell(cell).indexOf(focused as HTMLElement),
            tag: focused!.tagName,
        };
    }

    #controlAt(root: HTMLElement, place: ControlPlace): HTMLElement | null {
        const row =
            place.row === null ? -1 : this.#pageEntries.findIndex(({ id }) => id === place.row);
        const col = this.#drawnColumns.indexOf(place.column);
        if (place.row !== null && row < 0) return null;
        const cell = root.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        const control = cell && controlsInCell(cell)[place.index];
        return control?.tagName === place.tag ? control : null;
    }

    #applyPendingFocus(): void {
        const pending = this.#pendingFocus;
        this.#pendingFocus = null;
        if (!pending || !this.#rootEl) return;
        if (pending === "cell") {
            this.#rootEl
                .querySelector<HTMLElement>(
                    '.data-table-th[tabindex="0"], .data-table-td[tabindex="0"]',
                )
                ?.focus({ preventScroll: true });
        } else if (pending === "editor") {
            const editor = this.#rootEl.querySelector<HTMLInputElement | HTMLSelectElement>(
                ".data-grid-cell-editor, .data-grid-zoned-editor input",
            );
            editor?.focus();
            // Opened by typing (`editOnType`): the caret goes after the typed key instead of selecting it.
            if (
                this.#openedByTyping &&
                editor instanceof HTMLInputElement &&
                editor.type === "text"
            ) {
                editor.setSelectionRange(editor.value.length, editor.value.length);
            } else if (editor instanceof HTMLInputElement && editor.type === "text")
                editor.select();
            this.#openedByTyping = false;
        } else if (pending === "search") {
            const search = this.#rootEl.querySelector<HTMLInputElement>(".data-grid-search");
            if (search) {
                search.focus();
                const [start, end] = this.#searchSelection ?? [
                    search.value.length,
                    search.value.length,
                ];
                search.setSelectionRange(start, end);
            }
        }
    }

    #rowLabelOf(entry: Entry): string {
        const first = this.#visible[0];
        return first ? this.#cellFor(first, entry.row).formatted : entry.id;
    }

    #reportFiles(entry: Entry, column: DataGridColumn, files: File[]): void {
        const event = { rowId: entry.id, row: entry.row, columnId: column.id, files };
        this.#onFilesSelected?.(event);
        this.#emit("filesselected", event);
    }

    /** The cell's content: an editor, a radio group, or the type's display (plus the edit button). */
    #buildCellBody(
        cell: HTMLElement,
        entry: Entry,
        column: DataGridColumn,
        ctx: DataGridCellContext,
    ): void {
        const labels = this.#labels;
        const isGrid = this.#isGrid;
        const editing = this.#editing;
        const errorId = `${this.#gridId}-editor-error`;

        if (editing && editing.rowId === entry.id && editing.columnId === column.id) {
            const name =
                (column.type === "formula" ? labels.formulaEditor?.(column.header) : undefined) ??
                labels.cellEditor?.(column.header) ??
                column.header;
            const saving = this.#saving ? "true" : null;
            const invalid = editing.error || editing.invalid ? "true" : null;
            const describedBy = editing.error ? errorId : null;
            // Re-rendering can replace an editor within the same edit session.
            // Ignore late events from both replaced controls and earlier sessions.
            const current = () =>
                !this.#rendering &&
                this.#editing?.session === editing.session &&
                this.contains(cell);
            const onKey = (event: KeyboardEvent) => {
                if (current()) this.#onEditorKeydown(event);
            };
            const onDraft = (patch: { draft: string } | { zone: string }) => {
                if (!current() || !this.#editing || this.#saving) return;
                // Clear the old error without replacing a focused control.
                if (this.#editing.invalid) {
                    cell.querySelector(".data-grid-cell-error")?.remove();
                    for (const control of cell.querySelectorAll(".data-grid-cell-editor")) {
                        control.removeAttribute("aria-invalid");
                        control.removeAttribute("aria-describedby");
                    }
                }
                this.#editing = { ...this.#editing, ...patch, error: undefined, invalid: false };
            };
            if (column.editor === "person" && column.personEditor) {
                const node = nodeOf(
                    column.personEditor({
                        value: ctx.value,
                        ...personActions(
                            editing.session,
                            () => this.#editing,
                            (choice) => this.#commitEdit(choice),
                            () => this.#cancelEdit(),
                        ),
                    }),
                );
                if (node) cell.append(node);
                return;
            }
            if (column.editor === "time-zone") {
                const group = el("span", "data-grid-zoned-editor", {
                    role: "group",
                    "aria-label": labels.cellEditor?.(column.header) ?? column.header,
                });
                const time = el("input", "data-grid-cell-editor", {
                    type: "time",
                    step: 1,
                    readonly: !!saving,
                    "aria-label": labels.cellEditor?.(column.header) ?? column.header,
                    "aria-invalid": invalid,
                    "aria-describedby": describedBy,
                });
                time.value = editing.draft;
                time.addEventListener("input", () => onDraft({ draft: time.value }));
                time.addEventListener("keydown", onKey);
                const select = el("select", "data-grid-cell-editor data-grid-zone-editor", {
                    "aria-label": labels.timeZone?.(column.header) ?? column.header,
                    "aria-disabled": saving,
                    "aria-invalid": invalid,
                    "aria-describedby": describedBy,
                });
                for (const option of column.timeZones ?? []) {
                    const node = el(
                        "option",
                        undefined,
                        { value: option.id, disabled: option.disabled },
                        option.label,
                    );
                    node.selected = option.id === editing.zone;
                    select.append(node);
                }
                select.addEventListener("change", () => {
                    // A select has no read-only state, so a choice made during a save is put back.
                    if (this.#saving) select.value = this.#editing?.zone ?? "";
                    else onDraft({ zone: select.value });
                });
                select.addEventListener("keydown", onKey);
                group.addEventListener("focusout", (e) => {
                    if (current() && !group.contains(e.relatedTarget as Node | null))
                        this.#onEditorLeave(e);
                });
                group.append(time, select);
                cell.append(group);
            } else if (column.editor === "select") {
                const select = el("select", "data-grid-cell-editor", {
                    "aria-label": name,
                    "aria-disabled": saving,
                    "aria-invalid": invalid,
                    "aria-describedby": describedBy,
                });
                select.append(el("option", undefined, { value: "" }));
                const option = (o: DataGridOption) => {
                    const node = el(
                        "option",
                        undefined,
                        { value: o.id, disabled: o.disabled },
                        o.label,
                    );
                    node.selected = o.id === editing.draft;
                    return node;
                };
                for (const o of (column.options ?? []).filter((x) => !x.group))
                    select.append(option(o));
                for (const group of [
                    ...new Set(
                        (column.options ?? []).filter((x) => x.group).map((x) => x.group as string),
                    ),
                ]) {
                    const optgroup = el("optgroup", undefined, { label: group });
                    for (const o of (column.options ?? []).filter((x) => x.group === group))
                        optgroup.append(option(o));
                    select.append(optgroup);
                }
                select.value = editing.draft;
                select.addEventListener("change", () => {
                    if (this.#saving) select.value = this.#editing?.draft ?? "";
                    else onDraft({ draft: select.value });
                });
                select.addEventListener("keydown", onKey);
                select.addEventListener("blur", (e) => {
                    if (current()) this.#onEditorLeave(e);
                });
                cell.append(select);
            } else {
                const input = el("input", "data-grid-cell-editor", {
                    type:
                        column.editor === "number"
                            ? numberInputType(editing)
                            : column.editor === "date"
                              ? "date"
                              : column.editor === "time"
                                ? "time"
                                : "text",
                    step: column.editor === "time" ? 1 : null,
                    inputmode: column.editor === "number" ? "decimal" : null,
                    readonly: !!saving,
                    "aria-label": name,
                    "aria-invalid": invalid,
                    "aria-describedby": describedBy,
                });
                input.value = editing.draft;
                input.addEventListener("input", () => onDraft({ draft: input.value }));
                input.addEventListener("keydown", onKey);
                input.addEventListener("blur", (e) => {
                    if (current()) this.#onEditorLeave(e);
                });
                cell.append(input);
            }
            if (editing.error)
                cell.append(el("span", "data-grid-cell-error", { id: errorId }, editing.error));
            return;
        }

        if (column.type === "radio" && column.editable) {
            const fieldset = el(
                "fieldset",
                "data-grid-radio-group",
                { "data-grid-own-group": true },
                el(
                    "legend",
                    "data-grid-radio-legend",
                    undefined,
                    labels.radioGroup?.(column.header, this.#rowLabelOf(entry)) ?? column.header,
                ),
            );
            for (const option of column.options ?? []) {
                const input = el("input", undefined, {
                    type: "radio",
                    name: radioGroupName(this.localName + "-" + this.#gridId, entry.id, column.id),
                    value: option.id,
                    disabled: option.disabled,
                    tabindex: isGrid ? -1 : null,
                });
                input.checked = ctx.value === option.id;
                input.addEventListener("change", () =>
                    chooseRadio(input, ctx.value, () =>
                        this.#commitValue(entry, column, option.id),
                    ),
                );
                fieldset.append(
                    el("label", "data-grid-radio-option", undefined, input, option.label),
                );
            }
            cell.append(fieldset);
            return;
        }

        if (column.cell) {
            const node = nodeOf(column.cell(ctx));
            if (node) cell.append(node);
        } else if (isMissing(ctx.value) && (column.emptyValue ?? this.emptyValue)) {
            cell.append(document.createTextNode((column.emptyValue ?? this.emptyValue)!));
        } else if (column.type === "person") {
            const people = peopleOf(ctx.value);
            if (people.length > 0) {
                const shown =
                    column.maxPeople !== undefined
                        ? people.slice(0, Math.max(0, column.maxPeople))
                        : people;
                const list = el("ul", "data-grid-people");
                for (const person of shown) {
                    const item = el("li", "data-grid-person");
                    const avatar = column.avatar ? nodeOf(column.avatar({ person })) : null;
                    if (avatar)
                        item.append(
                            el("span", "data-grid-avatar", { "aria-hidden": "true" }, avatar),
                        );
                    item.append(el("span", "data-grid-person-name", undefined, personName(person)));
                    list.append(item);
                }
                if (shown.length < people.length && labels.morePeople) {
                    list.append(
                        el(
                            "li",
                            "data-grid-people-more",
                            undefined,
                            labels.morePeople(people.length - shown.length),
                        ),
                    );
                }
                cell.append(list);
            }
        } else if (column.type === "file") {
            const files = filesOf(ctx.value);
            if (files.length > 0) {
                const list = el("ul", "data-grid-files");
                for (const file of files) {
                    const href = file.href ? safeHref(file.href) : null;
                    const item = el("li", "data-grid-file");
                    item.append(
                        href
                            ? el("a", "data-grid-link", { href }, file.name)
                            : el("span", "data-grid-file-name", undefined, file.name),
                    );
                    if (file.size !== undefined && column.formatSize)
                        item.append(
                            " ",
                            el(
                                "span",
                                "data-grid-file-size",
                                undefined,
                                column.formatSize(file.size),
                            ),
                        );
                    if (column.editable && labels.removeFile) {
                        item.append(
                            this.#button(
                                "data-grid-file-remove",
                                null,
                                () => {
                                    if (!this.contains(cell)) return;
                                    const event = {
                                        rowId: entry.id,
                                        row: entry.row,
                                        columnId: column.id,
                                        fileId: file.id,
                                    };
                                    this.#onFileRemove?.(event);
                                    this.#emit("fileremove", event);
                                },
                                {
                                    tabindex: isGrid ? -1 : null,
                                    "aria-label": labels.removeFile(file.name),
                                },
                            ),
                        );
                    }
                    list.append(item);
                }
                cell.append(list);
            }
            if (column.editable) {
                const input = el("input", "data-grid-file-input", {
                    type: "file",
                    "aria-label":
                        labels.fileInput?.(column.header, this.#rowLabelOf(entry)) ?? column.header,
                    multiple: column.multiple !== false,
                    accept: column.accept,
                    tabindex: isGrid ? -1 : null,
                });
                input.addEventListener("change", () => {
                    const chosen = Array.from(input.files ?? []);
                    if (this.contains(input) && chosen.length > 0)
                        this.#reportFiles(entry, column, chosen);
                    input.value = "";
                });
                cell.append(input);
            }
        } else if (column.type === "link") {
            const link = linkParts(ctx.value);
            if (link) {
                const href = safeHref(link.href);
                const text = link.label ?? link.href;
                if (href) {
                    const a = el(
                        "a",
                        "data-grid-link",
                        {
                            href,
                            target: link.external ? "_blank" : null,
                            rel: link.external ? "noopener noreferrer" : null,
                        },
                        text,
                    );
                    if (link.external && labels.opensInNewTab)
                        a.append(
                            el(
                                "span",
                                "data-grid-visually-hidden",
                                undefined,
                                "\u00a0" + labels.opensInNewTab(text),
                            ),
                        );
                    cell.append(a);
                } else {
                    // An address with an unsafe scheme is shown as text, never as a link.
                    cell.append(
                        el("span", "data-grid-link data-grid-link-unsafe", undefined, text),
                    );
                }
            }
        } else if (
            column.type === "date" ||
            column.type === "partial-date" ||
            column.type === "time"
        ) {
            if (ctx.formatted !== "")
                cell.append(el("time", undefined, { datetime: String(ctx.value) }, ctx.formatted));
        } else {
            cell.append(ctx.formatted);
        }
        if (usesCellEditor(column) && labels.editCell) {
            cell.append(
                this.#button("data-grid-edit-button", null, () => this.#startEdit(entry, column), {
                    "data-grid-own": true,
                    tabindex: isGrid ? -1 : null,
                    "aria-label": labels.editCell(column.header, this.#rowLabelOf(entry)),
                }),
            );
        }
    }
}
