<script lang="ts">
// DataGrid (Vue helper). A Vue 3 port of the canonical Svelte data grid; the
// contract is that package's spec/index.md. Types and module-level helpers
// live here so they can be exported; the component is the <script setup>.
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

/** What `exportHandler` and the `export-file` event receive, before the file is saved. */
export type DataGridExport = {
    format: ExportFormat;
    /** The file name, with its extension. */
    filename: string;
    /** How many data rows (the header is not counted). */
    rowCount: number;
    /** The file. */
    blob: Blob;
};

/** Arguments a column's `cell` render function receives. */
export type DataGridCellContext = {
    value: unknown;
    formatted: string;
    row: DataGridRow;
    column: DataGridColumn;
};

/** What the `cell-edit` event carries after a cell edit is committed. */
export type DataGridCellEdit = {
    rowId: string;
    row: DataGridRow;
    columnId: string;
    /** The parsed new value (a number for the `"number"` editor, the text otherwise). */
    value: unknown;
    /** The cell's value before the edit. */
    previous: unknown;
};

/** A Vue render result: a vnode, a string, or an array of them (what `h()` returns). */
export type DataGridNode = unknown;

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
    /** Pins the column to one side: its header and cells get `data-pinned="start"` / `"end"` for the consumer's `position: sticky` CSS. Lily sets no position; when the widths of the pinned columns before it are known it sets `--data-grid-pinned-offset` (px) for `inset-inline-start` / `-end`. */
    pinned?: "start" | "end";
    /** Set `false` to leave the column out of an export. Default true. */
    exportable?: boolean;
    /** The value this column exports for a row. */
    exportValue?: (row: DataGridRow) => unknown;
    /** Column can be hidden via the column-visibility control. */
    hidable?: boolean;
    /** Initial pixel width, meaningful only when `resizable`. */
    width?: number;
    /** Custom cell renderer (return a vnode from `h()`). Defaults to the formatted value as text. */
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
        | "partial-date"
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
    cellAttrs?: (ctx: DataGridCellContext) => Record<string, unknown>;
};

/**
 * Every field is optional, but its presence gates the control it names —
 * no baked-in English fallback. See the Svelte canonical's spec/index.md §5.
 */
export type DataGridLabels = {
    search?: string;
    /** Accessible name of the select that limits the search to one column. Gates the select (needs `searchAllFields` too). */
    searchField?: string;
    /** The select's first option: search every column. */
    searchAllFields?: string;
    /** Accessible name of the pager. When given, the pager is a labelled `<nav>` landmark (the headless `PaginationNav`); without it the pager is a plain `<div>`. */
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
    /** Announced when `cellEditHandler` returns a promise, and again when something is tried that has to wait for it: (column header). */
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
    /** BCP 47 locale for the typed columns' formatting, collation and the numbers typed into a number editor, and for sorting plain text: with a locale, text sorts with `Intl.Collator(locale, { numeric: true })`. Never defaulted: with none, values show as stored and text sorts by code point. */
    locale?: string;
    /** What a cell shows when its value is missing (`null`, `undefined` or `""`), for example `"—"`. A column's own `emptyValue` wins. No default: Lily ships no text. The cell always carries `data-empty`, and an export is unaffected. */
    emptyValue?: string;
    /** In development, log (once per grid) the labels the grid's features call for but `labels` leaves out. Default `true`; it never logs in production. */
    warnMissingLabels?: boolean;
    /** Where missing values sort: `"last"` (default, in both directions) or `"first"`. */
    nulls?: "first" | "last";
    /** Make every column movable (Alt+Arrow on its header, or drag it) unless its own `movable` is `false`. Default `false`. */
    movableColumns?: boolean;
    /** Hides rows for which it returns false (a status or date-range filter). Combines with the text filter; both must pass. */
    rowFilter?: (row: DataGridRow) => boolean;
    /** Derives a stable id per row. Defaults to the row's index in `rows`. */
    rowId?: (row: DataGridRow, index: number) => string;
    /** Row selection mode. */
    selectionMode?: DataGridSelectionMode;
    /** What the select-all checkbox covers: `"all"` (default) is every row the filter leaves, on every page; `"page"` is the rows on this page. */
    selectAllScope?: "all" | "page";
    /** Rows per page. Unset disables pagination. */
    pageSize?: number;
    /**
     * Who filters, sorts and pages. `"client"` (default): the grid, over every row in `rows`. `"server"`: your server. The grid shows
     * `rows` as given and in that order; the search, headers and pager only change `filter`, `filterField`, `sort`, `thenBy` and
     * `page`, for you to load by. `rowFilter`, a column's `compare`, `nulls` and `holdOrder` then do nothing, and a selection,
     * footer total or export covers only the rows loaded. Needs a `rowId` that reads a real key (§8.180).
     */
    processing?: "client" | "server";
    /**
     * In server mode, how many rows the server found on every page. It sets the pager and `aria-rowcount`, and says that `rows` is
     * one page. Leave it out when `rows` is everything the server found: the grid then pages them itself.
     */
    totalRows?: number;
    /** If set, persist column widths / hidden columns / sort to localStorage. */
    storageKey?: string;
    /** A view saved by another version: return it in today's shape, or null to ignore it (see `ViewStateUpgrade`). */
    storageUpgrade?: ViewStateUpgrade;
    /**
     * Keep every row where it is while `rows` changes: values change in place, and rows that arrive, would move or no longer pass
     * the filter wait until this is `false` again. A sort or search the person makes still applies at once; a new `rowFilter`
     * waits. Needs a `rowId` that reads a real key. Default `false`. The `pending-rows` event says what is waiting.
     */
    holdOrder?: boolean;
    /** User-facing strings. */
    labels?: DataGridLabels;
    /** `"grid"` (default): roving-tabindex grid. `"table"`: a plain table with ordinary tab stops. */
    mode?: "grid" | "table";
    /** Extra class on each body row. */
    rowClass?: (row: DataGridRow) => string;
    /** Extra attributes on each body row. */
    rowAttrs?: (row: DataGridRow) => Record<string, unknown>;
    /** Sets `aria-busy` on the table. */
    busy?: boolean;
    /** Wrap the table in a scrollable `data-grid-scroll` region. Default true. */
    scroll?: boolean;
    /** The file name without its extension. Default `"data-grid"`. */
    exportFilename?: string;
    /** What an export holds: `"view"` (default) is every row the filter leaves; `"selected"` is every selected row and no other, also those the filter hides. */
    exportScope?: "view" | "selected";
    /** `.xlsx` only: a `formula` column keeps the live expression with the result cached. */
    exportFormulas?: boolean;
    /** Called with the file before it is saved. Return `false` to keep the grid from saving it. */
    exportHandler?: (file: DataGridExport) => boolean | void;
    /**
     * Called when a cell edit is committed, after the `cell-edit` event, for a save that can fail. Return a promise: the cell is
     * `aria-busy` and its editor stays open until it settles, and one that rejects keeps the draft and says so (§8.170). Reject
     * with text to give the person your own reason.
     */
    cellEditHandler?: (edit: DataGridCellEdit) => unknown;
    /** Called before a copy puts text on the clipboard. Return `false` to take over (nothing is copied). The `copy` event fires first. */
    copyHandler?: (copy: { text: string; rowCount: number }) => boolean | void;
    /** Renders only the rows in view, in a scroll region of `height` px (needs `scroll`). */
    virtualize?: { rowHeight: number; height: number; overscan?: number };
    /** The rows are part of a set whose size the consumer does not know: `aria-rowcount="-1"` (§8.151). */
    rowCountUnknown?: boolean;
    /** What the rows are a view of, in your words: the window and order, what is hidden and why, which sources did not answer. Shown above the rows as `.data-grid-coverage` and read as the table's description (§8.152). */
    coverageLabel?: string;
};

let uid = 0;
/** Stable per-instance id prefix; SSR-safe (no Math.random / Date.now). */
export function nextDataGridId(): string {
    uid += 1;
    return `data-grid-${uid}`;
}

const MIN_COLUMN_WIDTH = 40;

/** Default row id: the row's position in `rows`. */
const positionId = (_row: DataGridRow, index: number): string => String(index);

/** Default cell value reader: `row[column.id]`. */
function defaultAccessor(column: DataGridColumn, row: DataGridRow): unknown {
    return column.accessor ? column.accessor(row) : row[column.id];
}

/** Default cell formatter: `String(value)`, `""` for null/undefined. */
function formatCell(column: DataGridColumn, row: DataGridRow): string {
    const value = defaultAccessor(column, row);
    if (column.format) return column.format(value, row);
    return value === null || value === undefined ? "" : String(value);
}

/** A missing value: `null`, `undefined` or an empty string. */
const isMissing = (value: unknown): boolean =>
    value === null || value === undefined || value === "";

/** Renders a vnode a column's render function returned. */
const RenderNode = (props: { node: unknown }) => props.node as never;
RenderNode.props = ["node"];

/** Renders its default slot and nothing else (the table when there is no scroll region around it). */
const Passthrough = (_props: unknown, ctx: { slots: { default?: () => unknown } }) =>
    ctx.slots.default?.() as never;
Passthrough.inheritAttrs = false;
</script>

<script setup lang="ts">
import {
    computed,
    getCurrentInstance,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    shallowRef,
    onBeforeUpdate,
    watch,
} from "vue";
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
} from "@lilydesignsystem/vue-headless";

const props = withDefaults(defineProps<Props>(), {
    caption: undefined,
    locale: undefined,
    emptyValue: undefined,
    warnMissingLabels: true,
    nulls: "last",
    movableColumns: false,
    rowFilter: undefined,
    copyHandler: undefined,
    cellEditHandler: undefined,
    rowId: positionId,
    processing: "client",
    totalRows: undefined,
    selectionMode: "none",
    selectAllScope: "all",
    pageSize: undefined,
    storageKey: undefined,
    storageUpgrade: undefined,
    holdOrder: false,
    labels: () => ({}),
    mode: "grid",
    rowClass: undefined,
    rowAttrs: undefined,
    busy: false,
    scroll: true,
    exportFilename: "data-grid",
    exportScope: "view",
    exportFormulas: false,
    exportHandler: undefined,
    virtualize: undefined,
    rowCountUnknown: false,
    coverageLabel: undefined,
});

/** Selected row ids (`v-model:selected`). */
const selected = defineModel<string[]>("selected", { default: () => [] });
/** Text filter (`v-model:filter`). */
const filter = defineModel<string>("filter", { default: "" });
/** Limits the text filter to one column: a column id, or `""` for every filterable column (`v-model:filterField`). */
const filterField = defineModel<string>("filterField", { default: "" });
/** Further sort keys after `sort`, for ties: Shift+click on another sortable header adds it (`v-model:thenBy`). */
const thenBy = defineModel<DataGridSort[]>("thenBy", { default: () => [] });
/** Current sort (`v-model:sort`). */
const sort = defineModel<DataGridSort>("sort", {
    default: () => ({ columnId: "", direction: "none" }),
});
/** Column ids in display order (`v-model:columnOrder`); columns it does not name follow in their `columns` order. */
const columnOrder = defineModel<string[]>("columnOrder", { default: () => [] });
/** Current 1-indexed page (`v-model:page`). */
const page = defineModel<number>("page", { default: 1 });

const emit = defineEmits<{
    (event: "cell-edit", edit: DataGridCellEdit): void;
    (
        event: "files-selected",
        payload: { rowId: string; row: DataGridRow; columnId: string; files: File[] },
    ): void;
    (
        event: "file-remove",
        payload: { rowId: string; row: DataGridRow; columnId: string; fileId: string },
    ): void;
    (event: "row-activate", row: DataGridRow, id: string): void;
    (event: "export-file", file: DataGridExport): void;
    (event: "copy", copy: { text: string; rowCount: number }): void;
    /** A saved view was found: which parts of it are now in force, and what was left out with the reason. */
    (event: "view-restore", report: ViewStateReport): void;
    /** What is waiting behind `holdOrder` changed: how many rows would appear, move and leave. All 0 when the hold ends. */
    (event: "pending-rows", pending: PendingRows): void;
}>();

const slots = defineSlots<{
    empty?: () => unknown;
    /**
     * The consumer's words when the rows could not be loaded. They replace every row and `empty`, in one `role="alert"`:
     * a load that failed is never shown as "no rows" (§8.156).
     */
    failed?: () => unknown;
    /** `rows` is the current page; `allRows` is every row that passes the filter, and `aggregate(columnId, kind)` reduces one column over `allRows` (a footer total that does not change with the page). */
    footer?: (ctx: {
        columns: DataGridColumn[];
        rows: DataGridRow[];
        allRows: DataGridRow[];
        aggregate: (columnId: string, kind: DataGridAggregate) => unknown;
    }) => unknown;
}>();

// The listener's presence changes behaviour (Enter on a cell, a click on a row), so it is read from the vnode.
const hasRowActivate = !!(getCurrentInstance()?.vnode.props as Record<string, unknown> | null)
    ?.onRowActivate;
// Undo and redo only mean something when the consumer listens for edits, so the listener's presence is read from the vnode too.
const hearsCellEdit = !!(getCurrentInstance()?.vnode.props as Record<string, unknown> | null)
    ?.onCellEdit;
const hasCellEdit = (): boolean => hearsCellEdit || !!props.cellEditHandler;

// Each column with its type's defaults filled in under its own props.
const columns = computed(() =>
    props.columns.map((c) => resolveColumn(c, props.locale, props.rows)),
);

const gridId = nextDataGridId();
const isGrid = computed(() => props.mode === "grid");

const rootEl = ref<HTMLDivElement | null>(null);

/** A press on another control of the grid leaves the editor; the edit is saved once its click has arrived (P89-T1f). */
const press = createEditPress();
watch(
    rootEl,
    (el, _, onCleanup) => {
        if (el) onCleanup(press.watch(el));
    },
    { flush: "post" },
);
const statusMessage = ref("");
const hiddenColumnIds = shallowRef<Set<string>>(new Set());
const columnWidths = shallowRef<Record<string, number>>({});
const focusedRow = ref(-1); // -1 = header row
const focusedCol = ref(0);
let anchorId: string | null = null; // the row a Shift range runs from: an id, so sorting or filtering does not move it (P98-T4)

const hasSelection = computed(() => props.selectionMode !== "none");
// The rows are filtered, sorted and paged by the application's server; the grid only asks (P88-T1).
const server = computed(() => props.processing === "server");
watch(
    () => server.value && props.rowId === positionId && (hasSelection.value || hasCellEdit()),
    (needsRowId) => {
        if (needsRowId)
            warnMissingProp(
                "DataGrid",
                "rowId",
                undefined,
                'With processing="server", a row\'s position names another record on each page, so a selection or an edit would move to it.',
            );
    },
    { immediate: true },
);
const colOffset = computed(() => (hasSelection.value ? 1 : 0));

// Columns in display order: those named in `columnOrder` first, the rest after in their own order.
const orderedColumns = computed(() => orderColumns(columns.value, columnOrder.value));
// A hidden column is drawn anyway while nothing on screen could bring it back (P100-T1).
const visibleColumns = computed(() =>
    shownColumns(orderedColumns.value, hiddenColumnIds.value, !!props.labels.columnVisibility),
);
/** A column the user can move: its own `movable`, else the grid's `movableColumns`. */
const isMovable = (column: DataGridColumn): boolean => column.movable ?? props.movableColumns;

// What the grid renders, as far as labels go, so a missing one can be named in development.
const labelFeatures = computed<LabelFeatures>(() => ({
    selection: props.selectionMode !== "none",
    pagination: !!props.pageSize,
    hidableColumns: columns.value.some((c) => c.hidable),
    hiddenSort: columns.value.some((c) => c.hidable && c.sortable),
    resizableColumns: columns.value.some((c) => c.resizable),
    editing: hasCellEdit(),
    sorting: columns.value.some((c) => c.sortable),
    search: !!props.labels.search,
    exporting: !!(
        props.labels.exportCsv ||
        props.labels.exportTsv ||
        props.labels.exportExcel ||
        props.labels.copy
    ),
}));
const reportedLabels = new Set<string>();
watch(
    [labelFeatures, () => props.labels, () => props.warnMissingLabels],
    () => {
        const env = (globalThis as { process?: { env?: Record<string, string | undefined> } })
            .process?.env;
        if (!props.warnMissingLabels || env?.NODE_ENV === "production") return;
        const fresh = missingLabels(
            labelFeatures.value,
            props.labels as Record<string, unknown>,
        ).filter((m) => !reportedLabels.has(m.key));
        if (fresh.length === 0) return;
        for (const m of fresh) reportedLabels.add(m.key);
        const controls = fresh.filter((m) => m.kind === "control").map((m) => m.key);
        const announcements = fresh.filter((m) => m.kind === "announcement").map((m) => m.key);
        console.warn(
            `[data-grid] "${props.label}": labels left out — ` +
                [
                    controls.length ? `controls with no name: ${controls.join(", ")}` : "",
                    announcements.length ? `silent announcements: ${announcements.join(", ")}` : "",
                ]
                    .filter(Boolean)
                    .join("; "),
        );
    },
    { immediate: true, flush: "post" },
);

const hidableColumns = computed(() => columns.value.filter((c) => c.hidable));

type Entry = { row: DataGridRow; id: string };

// Each cell's value and formatted text, read once per row object and column (the accessor and formatter are the
// consumer's code and may be costly). Reset when `columns` changes, so a new accessor or formatter is picked up.
const cellCache = computed(() => {
    void columns.value;
    return new WeakMap<DataGridRow, Map<string, DataGridCellContext>>();
});
function cellFor(column: DataGridColumn, row: DataGridRow): DataGridCellContext {
    const cache = cellCache.value;
    let perRow = cache.get(row);
    if (!perRow) {
        perRow = new Map();
        cache.set(row, perRow);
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

const entries = computed<Entry[]>(() =>
    props.rows.map((row, index) => ({ row, id: props.rowId(row, index) })),
);

// One folded (lower-case, no diacritics) text per filterable cell, built once per rows/columns change.
const filterableColumns = computed(() => columns.value.filter((c) => c.filterable !== false));
const searchIndex = computed(() =>
    entries.value.map((entry) =>
        filterableColumns.value.map((column) =>
            foldText(
                column.filterText
                    ? column.filterText(cellFor(column, entry.row).value, entry.row)
                    : cellFor(column, entry.row).formatted,
            ),
        ),
    ),
);

// Every word of the filter must appear somewhere in the row (any order, any cells), ignoring case and diacritics.
const filteredEntries = computed(() => {
    if (server.value) return entries.value;
    return filterRows(entries.value, {
        terms: searchTerms(filter.value),
        index: () => searchIndex.value,
        columnIds: filterableColumns.value.map((c) => c.id),
        field: filterField.value,
        rowFilter: props.rowFilter,
    });
});

/** The sort keys in order: the primary, then `thenBy`, each with a real column and a direction. */
const sortKeys = computed(() => resolveSortKeys(sort.value, thenBy.value, columns.value));

const sortRows = (list: Entry[]): Entry[] =>
    server.value
        ? list
        : sortEntries(list, sortKeys.value, {
              read: (column, row) => cellFor(column, row).value,
              locale: props.locale,
              nulls: props.nulls,
          });
const liveEntries = computed(() => sortRows(filteredEntries.value));

// `holdOrder`: the rows stay where they are while their data changes (P100-T4). The held order is remembered from one reading to
// the next, and is not reactive: it follows the rows, it does not drive them.
let held: HeldOrder | null = null;
const shown = computed(() => {
    const next = holdEntries({
        // A server's new order is an answer to what the person asked for, so it is never held back.
        hold: props.holdOrder && !server.value,
        key: JSON.stringify([sort.value, thenBy.value, filter.value, filterField.value]),
        held,
        live: liveEntries.value,
        all: entries.value,
    });
    held = next.held;
    return next;
});
const sortedEntries = computed(() => shown.value.entries);
let reportedPending = NOTHING_PENDING;
watch(
    () => shown.value.pending,
    (pending) => {
        const last = reportedPending;
        if (
            pending.added === last.added &&
            pending.moved === last.moved &&
            pending.leaving === last.leaving
        )
            return;
        reportedPending = pending;
        emit("pending-rows", pending);
    },
);

/** What orders the rows but has no header on screen to say so (P100-T3). */
const hiddenSorts = computed(() =>
    props.labels.hiddenSort
        ? unseenSortKeys(sortKeys.value, visibleColumns.value).map((key) => ({
              id: `${gridId}-hidden-sort-${key.column.id}`,
              text: props.labels.hiddenSort!(key.column.header, key.direction),
          }))
        : [],
);
const describedBy = computed(
    () =>
        [
            ...(props.coverageLabel ? [`${gridId}-coverage`] : []),
            ...hiddenSorts.value.map((s) => s.id),
        ].join(" ") || undefined,
);

/** The id of the words that say which keys move a column, when there are such words and a column to move (P89-T2). */
const moveHintId = computed(() =>
    isGrid.value &&
    props.labels.columnMoveHint &&
    visibleColumns.value.length > 1 &&
    visibleColumns.value.some(isMovable)
        ? `${gridId}-column-move-hint`
        : undefined,
);
/** What a header is read with: what its rollup is, and which keys move it. */
function headerDescription(column: DataGridColumn): string | undefined {
    const ids: string[] = [];
    if (column.type === "rollup" && props.labels.rollupDescription)
        ids.push(`${gridId}-${column.id}-description`);
    if (moveHintId.value && isMovable(column)) ids.push(moveHintId.value);
    return ids.join(" ") || undefined;
}

const count = computed(() =>
    rowTotal(sortedEntries.value.length, props.processing, props.totalRows),
);
const plan = computed(() => pagePlan(count.value.total, page.value, props.pageSize));
const pageCount = computed(() => plan.value.pageCount);
const clampedPage = computed(() => plan.value.page);
const pageStart = computed(() => plan.value.start);
// Where this page starts in `sortedEntries`: at the first, when the rows are one page already.
const sliceStart = computed(() => (count.value.onePage ? 0 : pageStart.value));
const pageEntries = computed(() =>
    props.pageSize && !count.value.onePage
        ? sortedEntries.value.slice(sliceStart.value, sliceStart.value + props.pageSize)
        : sortedEntries.value,
);

const lastCol = computed(() => colOffset.value + visibleColumns.value.length - 1);

// A slot that comes or goes re-renders the grid but does not invalidate a computed value, so it is read before each render.
const hasFailed = ref(!!slots.failed);
onBeforeUpdate(() => {
    hasFailed.value = !!slots.failed;
});
// A grid whose rows could not be loaded shows none of them, whatever `rows` still holds.
const shownRows = computed(() => (hasFailed.value ? 0 : pageEntries.value.length));

// The roving position clamped to the cells that exist now.
const roving = computed(() =>
    clampRoving(focusedRow.value, focusedCol.value, shownRows.value, lastCol.value),
);
const activeRow = computed(() => roving.value.row);
const activeCol = computed(() => roving.value.col);

// Row position for assistive technology, only when the DOM holds a subset of the rows. Header row is 1.
const rowCount = computed(() =>
    hasFailed.value && (props.rowCountUnknown || indexed.value)
        ? 1
        : props.rowCountUnknown
          ? -1
          : indexed.value
            ? count.value.total + 1
            : undefined,
);
const indexed = computed(() => !!props.pageSize || !!props.virtualize || count.value.onePage);

// ---- Windowing (virtualize): only the rows in view, plus the roving tab stop's row ----
const scrollTop = ref(0);
const scrollEl = ref<HTMLDivElement | null>(null);
const renderItems = computed(() =>
    windowItems(
        shownRows.value,
        () => activeRow.value,
        () => scrollTop.value,
        props.virtualize,
    ),
);

/** Bring a body row into the scroll region. */
function revealRow(index: number): void {
    const v = props.virtualize;
    if (!v || index < 0) return;
    const next = scrollToReveal(index, scrollTop.value, v);
    if (next === scrollTop.value) return;
    scrollTop.value = next;
    if (scrollEl.value) scrollEl.value.scrollTop = next;
}

// O(1) membership instead of `selected.includes` per row.
const selectedSet = computed(() => new Set(selected.value));
// The rows the select-all checkbox covers: every page of what the filter leaves, or this page.
const selectAllEntries = computed(() =>
    props.selectAllScope === "page" ? pageEntries.value : sortedEntries.value,
);
const allSelected = computed(
    () =>
        selectAllEntries.value.length > 0 &&
        selectAllEntries.value.every((entry) => selectedSet.value.has(entry.id)),
);
const someSelected = computed(
    () =>
        !allSelected.value &&
        selectAllEntries.value.some((entry) => selectedSet.value.has(entry.id)),
);

function announce(message: string | undefined): void {
    if (message) statusMessage.value = message;
}

// ---------------------------------------------------------------
// Sorting
// ---------------------------------------------------------------

function ariaSortFor(column: DataGridColumn): DataGridSortDirection | undefined {
    if (!column.sortable) return undefined;
    if (sort.value.columnId === column.id) return sort.value.direction;
    return thenBy.value.find((k) => k.columnId === column.id)?.direction ?? "none";
}

/** 1 for the primary key, 2… for `thenBy`, only while more than one key is in force. */
function sortOrderFor(column: DataGridColumn): number | undefined {
    if (sortKeys.value.length < 2) return undefined;
    const at = sortKeys.value.findIndex((k) => k.column.id === column.id);
    return at === -1 ? undefined : at + 1;
}

function toggleSort(column: DataGridColumn, additive = false): void {
    if (!column.sortable) return;
    const next = nextSort(sort.value, thenBy.value, column.id, additive);
    if (next.kind === "then") {
        thenBy.value = next.thenBy;
        announce(props.labels.sortAnnouncement?.(column.header, next.direction));
        return;
    }
    if (next.clearsThenBy) thenBy.value = [];
    sort.value = next.sort;
    announce(props.labels.sortAnnouncement?.(column.header, next.sort.direction));
}

// ---------------------------------------------------------------
// Filtering
// ---------------------------------------------------------------

/** A search was asked of the server, whose rows are not here yet, so nothing true can be said of it. */
let awaitingRows = false;

/** Say what the search found: at once, or in server mode when the rows arrive (§8.182). */
function announceFilter(): void {
    if (server.value) awaitingRows = true;
    // `filteredEntries` is a computed: reading it after the write gives the new count.
    else
        announce(
            props.labels.filterAnnouncement?.(filteredEntries.value.length, props.rows.length),
        );
}
// New rows are known by their ids: an application may well build a new array of the same rows each time it draws.
watch(
    [
        () => (server.value ? JSON.stringify(entries.value.map((entry) => entry.id)) : ""),
        () => props.totalRows,
        () => props.busy,
        hasFailed,
    ],
    () => {
        if (props.busy || hasFailed.value || !awaitingRows) return;
        awaitingRows = false;
        announce(props.labels.pageStatus?.(clampedPage.value, pageCount.value, count.value.total));
    },
    { flush: "post" },
);

function setFilter(value: string): void {
    filter.value = value;
    page.value = 1;
    announceFilter();
}

/** Escape in the search field clears it. */
function onFilterKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape" && filter.value !== "") {
        event.preventDefault();
        setFilter("");
    }
}

function onFilterFieldChange(event: Event): void {
    filterField.value = (event.target as HTMLSelectElement).value;
    page.value = 1;
    announceFilter();
}

// ---------------------------------------------------------------
// Selection
// ---------------------------------------------------------------

const isSelected = (id: string): boolean => selectedSet.value.has(id);

function setSelected(next: string[]): void {
    selected.value = next;
    announce(
        props.labels.selectionAnnouncement?.(
            next.length,
            hiddenSelectionCount(
                next,
                entries.value.map((entry) => entry.id),
                sortedEntries.value.map((entry) => entry.id),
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
        mode: props.selectionMode,
        selected: selected.value,
        ids: sortedEntries.value.map((entry) => entry.id),
        index,
        anchorId,
        shift: event?.shiftKey,
        ctrl: event?.ctrlKey,
        meta: event?.metaKey,
    });
    if (next) setSelected(next);
    anchorId = sortedEntries.value[index].id;
}

function toggleSelectAll(): void {
    setSelected(
        nextSelectAll(
            selected.value,
            selectAllEntries.value.map((entry) => entry.id),
        ),
    );
}

// ---------------------------------------------------------------
// Column resize
// ---------------------------------------------------------------

const widthFor = (column: DataGridColumn): number | undefined =>
    columnWidths.value[column.id] ?? column.width;

/** Inline style of a column's cells: its width, and its alignment where one is set. */
function cellStyle(column: DataGridColumn): string | undefined {
    const parts: string[] = [];
    const width = widthFor(column);
    if (width) parts.push(`width:${width}px`);
    // A width is only a wish to the browser, which squeezes a table whose columns do not all fit. One the person chose is kept.
    if (columnWidths.value[column.id]) parts.push(`min-width:${width}px`);
    if (column.align) parts.push(`text-align:${column.align}`);
    // A pinned column's distance from its edge: the widths of the pinned columns before it (start) or after it (end), once all are known.
    const offset = pinnedOffset(visibleColumns.value, column, widthFor);
    if (offset !== undefined) parts.push(`--data-grid-pinned-offset:${offset}px`);
    return parts.length > 0 ? parts.join(";") : undefined;
}

/** A reduction of one column over every row that passes the filter (not only the current page), for a footer total. */
function footerAggregate(columnId: string, kind: DataGridAggregate): unknown {
    const column = columns.value.find((c) => c.id === columnId);
    if (!column) return undefined;
    return aggregateValues(
        kind,
        sortedEntries.value.map((e) => defaultAccessor(column, e.row)),
    );
}

function setWidth(column: DataGridColumn, width: number): void {
    columnWidths.value = {
        ...columnWidths.value,
        [column.id]: clampWidth(width, MIN_COLUMN_WIDTH),
    };
}

function onResizeKeydown(column: DataGridColumn, event: KeyboardEvent): void {
    resizeByKey(event, widthFor(column), (width) => setWidth(column, width));
}

const resize = createGridResize();
onBeforeUnmount(resize.stop);

function onResizePointerDown(column: DataGridColumn, event: PointerEvent): void {
    resize.start(event, event.currentTarget as HTMLElement, widthFor(column), (width) =>
        setWidth(column, width),
    );
}

// ---------------------------------------------------------------
// Column visibility
// ---------------------------------------------------------------

function toggleColumnVisibility(columnId: string): void {
    hiddenColumnIds.value = toggled(hiddenColumnIds.value, columnId);
}

// ---------------------------------------------------------------
// Pagination
// ---------------------------------------------------------------

function goToPage(next: number): void {
    const target = Math.min(Math.max(next, 1), pageCount.value);
    if (target === clampedPage.value) return;
    page.value = target;
    announce(props.labels.pageAnnouncement?.(target, pageCount.value));
}

// ---------------------------------------------------------------
// Roving-tabindex grid keyboard navigation (WAI-ARIA APG Grid pattern)
// ---------------------------------------------------------------

function focusActiveCell(): void {
    nextTick(() => {
        rootEl.value
            ?.querySelector<HTMLElement>(
                '.data-table-th[tabindex="0"], .data-table-td[tabindex="0"]',
            )
            ?.focus({ preventScroll: true });
    });
}

/** Move `columnId` to sit at `toVisibleIndex` among the visible columns. Returns whether it moved. */
function moveColumn(columnId: string, toVisibleIndex: number): boolean {
    const moved = moveColumnOrder(
        visibleColumns.value.map((c) => c.id),
        orderedColumns.value.map((c) => c.id),
        columnId,
        toVisibleIndex,
    );
    if (!moved) return false;
    columnOrder.value = moved.order;
    const column = columns.value.find((c) => c.id === columnId)!;
    announce(props.labels.columnMoveAnnouncement?.(column.header, moved.to + 1, moved.count));
    return true;
}

const columnDrag = createGridColumnDrag();
onBeforeUnmount(columnDrag.stop);

function onHeaderDrop(targetId: string, event: DragEvent): void {
    const id = columnDrag.drop(event);
    if (id === undefined || id === targetId) return;
    const to = visibleColumns.value.findIndex((c) => c.id === targetId);
    if (to >= 0) moveColumn(id, to);
}

// The id of the row the roving position is on, so a sort, a filter or new rows keep it on the same record (§8.150).
let focusedRowId: string | null = null;
watch(pageEntries, (entries) => {
    if (focusedRowId === null) return;
    const index = entries.findIndex((entry) => entry.id === focusedRowId);
    if (index < 0 || index === focusedRow.value) return;
    focusedRow.value = index;
    // Only when a row holds the focus: typing in the search box also moves rows.
    const active = document.activeElement;
    if (rootEl.value?.contains(active) && active?.closest(".data-table-body")) focusActiveCell();
});

function moveFocus(row: number, col: number): void {
    focusedRow.value = Math.min(Math.max(row, -1), pageEntries.value.length - 1);
    focusedRowId = focusedRow.value >= 0 ? (pageEntries.value[focusedRow.value]?.id ?? null) : null;
    focusedCol.value = Math.min(Math.max(col, 0), lastCol.value);
    revealRow(focusedRow.value);
    focusActiveCell();
}

// ---------------------------------------------------------------
// Export (CSV / TSV / Excel)
// ---------------------------------------------------------------

const exportColumns = computed(() => visibleColumns.value.filter((c) => c.exportable !== false));
// "selected" is what the person chose, also when a filter hides some of it (P100-T2).
const exportEntries = computed(() =>
    props.exportScope === "selected"
        ? sortRows(entries.value.filter((entry) => selectedSet.value.has(entry.id)))
        : sortedEntries.value,
);
const hasExportButtons = computed(
    () =>
        !!(
            props.labels.exportCsv ||
            props.labels.exportTsv ||
            props.labels.exportExcel ||
            props.labels.copy
        ),
);

function buildExportTable(format: ExportFormat) {
    return buildExportRows({
        columns: exportColumns.value,
        rows: exportEntries.value.map((entry) => entry.row),
        formulas: format === "xlsx" && props.exportFormulas,
        utcHeader: props.labels.exportUtcHeader,
        read: defaultAccessor,
        text: formatCell,
    });
}

/** Copy the export (what a download would hold) to the clipboard as tab-separated text. `copyHandler` may return false to take over. */
async function runCopy(): Promise<void> {
    const table = buildExportTable("tsv");
    const text = toClipboardText(table);
    const copied = { text, rowCount: table.rows.length };
    emit("copy", copied);
    if (props.copyHandler?.(copied) === false) return;
    const ok = await copyToClipboard(text);
    announce(ok ? props.labels.copyAnnouncement?.(table.rows.length) : props.labels.copyFailed);
}

function runExport(format: ExportFormat): void {
    const table = buildExportTable(format);
    const filename = exportFilename(props.exportFilename, format);
    const blob = exportBlob(table, format, { sheetName: props.exportFilename });
    const count = table.rows.length;
    const file: DataGridExport = { format, filename, rowCount: count, blob };
    emit("export-file", file);
    if (props.exportHandler?.(file) === false) return;
    downloadBlob(blob, filename);
    announce(props.labels.exportAnnouncement?.(format, count, filename));
}

/** Files dropped on an editable file cell: the same report as the file input. The grid uploads nothing. */
function onFileDrop(entry: Entry, column: DataGridColumn, event: DragEvent): void {
    const dropped = Array.from(event.dataTransfer?.files ?? []);
    if (dropped.length === 0) return;
    event.preventDefault();
    const files = column.multiple === false ? dropped.slice(0, 1) : dropped;
    emit("files-selected", { rowId: entry.id, row: entry.row, columnId: column.id, files });
}

function onFileInput(entry: Entry, column: DataGridColumn, event: Event): void {
    const input = event.target as HTMLInputElement;
    const chosen = Array.from(input.files ?? []);
    if (chosen.length > 0)
        emit("files-selected", {
            rowId: entry.id,
            row: entry.row,
            columnId: column.id,
            files: chosen,
        });
    input.value = "";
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
const editing = ref<Editing | null>(null);

/** A cell, and what it says when a save failed with no editor open (a radio choice, an undo). */
type SaveAt = { rowId: string; columnId: string; text?: string };

// One save at a time, so its answer always has a cell to go back to (§8.170).
const saving = ref<SaveAt | null>(null);
const saveError = ref<SaveAt | null>(null);

const isAt = (at: SaveAt | Editing | null, rowId: string, columnId: string): boolean =>
    at?.rowId === rowId && at.columnId === columnId;

/** Whether an edit has to wait for the save under way; says which one it waits for. */
function waitsForSave(): boolean {
    const at = saving.value;
    if (!at) return false;
    const column = columns.value.find((c) => c.id === at.columnId);
    if (column) announce(props.labels.savingEdit?.(column.header));
    return true;
}

/**
 * Reports an edit: `cell-edit`, then `cellEditHandler`. `saved` runs once it is certain: at once, or when the promise the handler returned resolves.
 * Until then the cell is busy, and a rejection keeps the draft and says so. Returns whether it is certain already.
 */
function report(edit: DataGridCellEdit, column: DataGridColumn, saved: () => void): boolean {
    const at = { rowId: edit.rowId, columnId: edit.columnId };
    saveError.value = null;
    // Set before the call: whatever it does (a dialog that takes the focus, say) must not commit the edit again.
    saving.value = at;
    let result: unknown;
    try {
        emit("cell-edit", edit);
        result = props.cellEditHandler?.(edit);
    } finally {
        if (!isPendingSave(result)) saving.value = null;
    }
    if (!isPendingSave(result)) {
        saved();
        return true;
    }
    // Cleared first, so the same failure twice is announced twice.
    statusMessage.value = props.labels.savingEdit?.(column.header) ?? "";
    const settle = (finish: () => void): void => {
        const root = rootEl.value;
        if (!root) return; // the grid is gone
        const inEditor = !!root.querySelector("[data-editing]")?.contains(document.activeElement);
        saving.value = null;
        finish();
        if (inEditor && !editing.value) focusActiveCell();
    };
    result.then(
        () => settle(saved),
        (reason: unknown) => settle(() => refuseSave(at, column, reason)),
    );
    return false;
}

function refuseSave(at: SaveAt, column: DataGridColumn, reason: unknown): void {
    const text = saveErrorText(reason, props.labels.saveFailed?.(column.header));
    const current = editing.value;
    if (current && isAt(current, at.rowId, at.columnId))
        editing.value = { ...current, error: text || undefined, invalid: true };
    else saveError.value = { ...at, text };
    announce(text === reason ? (props.labels.editError?.(column.header, text) ?? text) : text);
    warnMissingProp("DataGrid", "labels.saveFailed", text, "A save failed and nothing says so.");
}

function startEdit(entry: Entry, column: DataGridColumn, typed?: string): void {
    if (!usesCellEditor(column) || waitsForSave()) return;
    saveError.value = null;
    openedByTyping = typed !== undefined;
    editing.value = {
        rowId: entry.id,
        columnId: column.id,
        ...beginEdit(column, heldValue(column, entry.row, defaultAccessor), props.locale),
        ...(typed !== undefined ? { draft: typed } : {}),
    };
}

/** Accepted cell edits, for Ctrl/Cmd+Z. The consumer owns the data, so an undo is reported through the `cell-edit` event like any edit. */
let history: EditHistory = EMPTY_HISTORY;

/** Put an earlier cell value back, or re-apply it, through `cell-edit`. */
function stepHistory(direction: "undo" | "redo"): void {
    if (waitsForSave()) return;
    // Never over a later change (P80-T2): the cell must still hold what the step left, and its column still be editable
    // (P98-T5), or the step is dropped.
    const stack = direction === "undo" ? history.undo : history.redo;
    const top = stack[stack.length - 1];
    if (!top) return;
    const entry = entries.value.find((e) => e.id === top.ownerId);
    const column = columns.value.find((c) => c.id === top.fieldId);
    const now =
        entry && column
            ? {
                  current: heldValue(column, entry.row, defaultAccessor),
                  equals: isEditableColumn(column) ? sameValue : () => false,
              }
            : undefined;
    const step = direction === "undo" ? undoEdit(history, now) : redoEdit(history, now);
    if (step.skipped) {
        history = step.history;
        if (column) announce(props.labels.undoSkipped?.(column.header));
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
            history = step.history;
            const text = column.format
                ? column.format(restored, entry.row)
                : String(restored ?? "");
            announce(
                (direction === "undo"
                    ? props.labels.undoAnnouncement
                    : props.labels.redoAnnouncement)?.(column.header, text),
            );
        },
    );
}

/** Validate and report one new value for a cell. Returns false (and keeps editing, if the editor is open) when it is refused or still being saved. */
function commitValue(entry: Entry, column: DataGridColumn, value: unknown): boolean {
    if (waitsForSave()) return false;
    // A half-filled number or date reads as blank: it is refused, never saved over the value.
    const open = editing.value;
    const half =
        open?.rowId === entry.id && open.columnId === column.id && isHalfFilled(rootEl.value);
    const message = half ? undefined : column.validate?.(value, entry.row);
    const previous = heldValue(column, entry.row, defaultAccessor);
    const invalidType = isInvalidEdit(column, value, previous);
    if (half || message || invalidType) {
        const text = message ?? props.labels.invalidValue?.(column.header, column.type ?? "") ?? "";
        if (editing.value)
            editing.value = { ...editing.value, error: text || undefined, invalid: true };
        announce(props.labels.editError?.(column.header, text));
        return false;
    }
    if (sameValue(value, previous)) {
        editing.value = null;
        return true;
    }
    return report(
        { rowId: entry.id, row: entry.row, columnId: column.id, value, previous },
        column,
        () => {
            editing.value = null;
            history = recordEdit(history, {
                ownerId: entry.id,
                fieldId: column.id,
                value,
                previous,
            });
            announce(
                props.labels.editAnnouncement?.(
                    column.header,
                    column.format ? column.format(value, entry.row) : String(value ?? ""),
                ),
            );
        },
    );
}

function commitEdit(choice?: { value: unknown }, refocus = true): void {
    const current = editing.value;
    if (!current) return;
    const entry = entries.value.find((e) => e.id === current.rowId);
    const column = columns.value.find((c) => c.id === current.columnId);
    if (!entry || !column) {
        editing.value = null;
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
    if (commitValue(entry, column, value) && refocus) focusActiveCell();
}

function cancelEdit(conflict = false, refocus = true): void {
    const current = editing.value;
    // A save under way cannot be called back, so its editor waits for the answer.
    if (!current || waitsForSave()) return;
    editing.value = null;
    const column = columns.value.find((c) => c.id === current.columnId);
    if (column)
        announce(
            (conflict ? props.labels.editConflict?.(column.header) : undefined) ??
                props.labels.editCancelAnnouncement?.(column.header),
        );
    if (refocus) focusActiveCell();
}

function personEditorActions(session: symbol) {
    return personActions(session, () => editing.value, commitEdit, cancelEdit);
}

/** The person has left the editor: the edit is saved, and the focus stays where they went. When another window took it, it goes to the cell. */
function onEditorLeave(event: FocusEvent): void {
    const to = event.relatedTarget as Node | null;
    // The time-zone editor is two controls: moving between them is not leaving.
    if (!editing.value || (event.currentTarget as HTMLElement).contains(to)) return;
    const { session } = editing.value;
    const refocus = !to && document.activeElement === event.target;
    press.left(() => {
        if (editing.value?.session === session) commitEdit(undefined, refocus);
    });
}

function onEditorKeydown(event: KeyboardEvent): void {
    // The editor owns its keys; none may reach the grid's own handler.
    event.stopPropagation();
    // While an input method is composing, Enter picks the candidate and Escape cancels the composition:
    // neither commits nor cancels the edit. Some browsers report the confirming Enter with `isComposing`
    // already false, but keyCode 229.
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === "Enter") {
        event.preventDefault();
        commitEdit();
    } else if (event.key === "Escape") {
        event.preventDefault();
        cancelEdit();
    }
}

/** A select has no read-only state, so a choice made during a save is put back. */
function chooseDraft(event: Event, held: "draft" | "zone"): void {
    const select = event.target as HTMLSelectElement;
    if (saving.value) select.value = editing.value?.[held] ?? "";
    else if (held === "zone") setZone(select.value);
    else setDraft(select.value);
}

function setDraft(draft: string): void {
    if (editing.value && !saving.value)
        editing.value = { ...editing.value, draft, error: undefined, invalid: false };
}

function setZone(zone: string): void {
    if (editing.value) editing.value = { ...editing.value, zone, error: undefined, invalid: false };
}

// Set when typing opened the editor (`editOnType`), so the caret goes after the typed key instead of selecting it.
let openedByTyping = false;

/** Focus and select the editor's text as it appears. */
const vFocusEditor = {
    mounted(node: HTMLInputElement | HTMLSelectElement) {
        node.focus();
        if (openedByTyping && node instanceof HTMLInputElement && node.type === "text") {
            node.setSelectionRange(node.value.length, node.value.length);
        } else if (node instanceof HTMLInputElement && node.type === "text") node.select();
        openedByTyping = false;
    },
};

function activateFocusedCell(): void {
    if (activeCol.value === 0 && hasSelection.value) {
        if (activeRow.value === -1) {
            if (props.selectionMode === "multiple") toggleSelectAll();
        } else {
            toggleRow(sliceStart.value + activeRow.value);
        }
        return;
    }
    const column = visibleColumns.value[activeCol.value - colOffset.value];
    if (!column) return;
    if (activeRow.value === -1) toggleSort(column);
}

// ---------------------------------------------------------------
// Widgets inside cells (APG grid: interactive cell contents)
// ---------------------------------------------------------------

/** Widgets in body cells are not tab stops, so Tab leaves the grid in one step. */
function normaliseCells(): void {
    if (rootEl.value && isGrid.value) normaliseWidgets(rootEl.value);
}

// Re-run whenever what is on screen could have changed.
watch([pageEntries, visibleColumns, isGrid, scrollTop, editing], () => nextTick(normaliseCells), {
    flush: "post",
});
onMounted(normaliseCells);

/** Pointer or programmatic focus on a cell moves the roving position to it. */
function onGridFocusin(event: FocusEvent): void {
    const target = event.target as HTMLElement;
    const cell = target.closest<HTMLElement>("[data-row][data-col]");
    if (!cell) return;
    focusedRow.value = Number(cell.dataset.row);
    focusedRowId = focusedRow.value >= 0 ? (pageEntries.value[focusedRow.value]?.id ?? null) : null;
    focusedCol.value = Number(cell.dataset.col);
    // Focus arriving on a widget (a click, or Tab inside the cell) makes the cell's widgets tab stops.
    if (target !== cell && !target.closest("[data-grid-own]") && cell.closest(".data-table-body")) {
        markEntered(cell);
    }
}

function onGridFocusout(event: FocusEvent): void {
    const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-row][data-col]");
    if (!cell) return;
    const next = event.relatedTarget as Node | null;
    if (next && cell.contains(next)) return;
    leaveCell(cell);
}

/** A click on a body cell, outside any widget, activates its row. */
function onGridClick(event: MouseEvent): void {
    if (!hasRowActivate) return;
    const target = event.target as HTMLElement;
    const cell = target.closest<HTMLElement>("[data-row][data-col]");
    if (!cell || cell.closest(".data-table-head")) return;
    if (target.closest(WIDGET_SELECTOR) || target.closest("[data-grid-own]")) return;
    const entry = pageEntries.value[Number(cell.dataset.row)];
    if (entry) emit("row-activate", entry.row, entry.id);
}

/** A double click on an editable body cell starts editing it. */
function onGridDblclick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const cell = target.closest<HTMLElement>("[data-row][data-col]");
    if (
        !cell ||
        cell.closest(".data-table-head") ||
        target.closest("input, button, select, textarea")
    )
        return;
    const entry = pageEntries.value[Number(cell.dataset.row)];
    const column = visibleColumns.value[Number(cell.dataset.col) - colOffset.value];
    if (entry && column && usesCellEditor(column)) startEdit(entry, column);
}

const TYPEAHEAD_WINDOW_MS = 700;
let typeahead: TypeaheadState = { prefix: "", at: 0 };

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
    if (event.altKey && activeRow.value === -1 && (key === "ArrowRight" || key === "ArrowLeft")) {
        const column = visibleColumns.value[activeCol.value - colOffset.value];
        if (column && isMovable(column)) {
            event.preventDefault();
            const delta = key === "ArrowRight" ? 1 : -1;
            if (moveColumn(column.id, activeCol.value - colOffset.value + delta))
                moveFocus(-1, activeCol.value + delta);
            else announce(props.labels.columnMoveBlocked?.(column.header));
            return;
        }
    }
    const historyAction = hasCellEdit() && target === cell ? historyKey(event) : null;
    if (historyAction) {
        event.preventDefault();
        stepHistory(historyAction);
        return;
    }
    // `editOnType` (P80-T3): a printable key opens the editor with that key as the draft, and a key an input method is
    // composing opens it empty and is left to the input method, so the composition lands in the field.
    if (target === cell && cell.closest(".data-table-body")) {
        const entry = pageEntries.value[Number(cell.dataset.row)];
        const column = visibleColumns.value[Number(cell.dataset.col) - colOffset.value];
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
    if (isTypeaheadKey(event) && target === cell && activeRow.value >= 0) {
        const column = visibleColumns.value[activeCol.value - colOffset.value];
        if (column) {
            const state = nextTypeaheadState(typeahead, event.key, Date.now(), TYPEAHEAD_WINDOW_MS);
            const hit = findTypeaheadMatch(
                pageEntries.value.map((entry) => cellFor(column, entry.row).formatted),
                activeRow.value,
                state.prefix,
            );
            if (hit !== -1) {
                typeahead = state;
                event.preventDefault();
                moveFocus(hit, activeCol.value);
                return;
            }
        }
    }
    const move = gridMove(
        event,
        { row: activeRow.value, col: activeCol.value },
        {
            firstRow: -1,
            lastRow: pageEntries.value.length - 1,
            lastCol: lastCol.value,
            pageStep: props.pageSize ?? 10,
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
            const entry = pageEntries.value[Number(cell.dataset.row)];
            const column = visibleColumns.value[Number(cell.dataset.col) - colOffset.value];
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
                const entry = pageEntries.value[Number(cell.dataset.row)];
                const column = visibleColumns.value[Number(cell.dataset.col) - colOffset.value];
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
                if (event.key === "Enter" && hasRowActivate) {
                    const entry = pageEntries.value[Number(cell.dataset.row)];
                    if (entry) emit("row-activate", entry.row, entry.id);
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

let restoredKey: string | undefined; // the key whose view is on screen, so a new key's view is loaded too (P98-T16)

function restoreView(): void {
    if (props.storageKey === restoredKey) return;
    restoredKey = props.storageKey;
    if (!props.storageKey) return;
    const restored = restoreViewState<DataGridSort>(props.storageKey, {
        ...viewStateColumns(props.columns, !!props.labels.columnVisibility),
        upgrade: props.storageUpgrade,
    });
    if (!restored) return;
    emit("view-restore", restored.report);
    const saved = restored.view;
    if (!saved) return;
    if (saved.columnWidths) columnWidths.value = saved.columnWidths;
    if (saved.hiddenColumnIds) hiddenColumnIds.value = new Set(saved.hiddenColumnIds);
    if (saved.sort) sort.value = saved.sort;
    if (saved.columnOrder) columnOrder.value = saved.columnOrder;
}

watch(
    [() => props.storageKey, columnWidths, hiddenColumnIds, sort, columnOrder],
    () => {
        restoreView();
        if (!props.storageKey) return;
        saveViewState(props.storageKey, {
            columnWidths: columnWidths.value,
            hiddenColumnIds: [...hiddenColumnIds.value],
            sort: sort.value,
            columnOrder: columnOrder.value,
        });
    },
    { immediate: true },
);

// ---------------------------------------------------------------
// Template helpers
// ---------------------------------------------------------------

const rowLabelOf = (entry: Entry): string =>
    visibleColumns.value[0] ? cellFor(visibleColumns.value[0], entry.row).formatted : entry.id;

function shownPeople(column: DataGridColumn, value: unknown): DataGridPerson[] {
    const people = peopleOf(value);
    return column.maxPeople !== undefined ? people.slice(0, Math.max(0, column.maxPeople)) : people;
}

/** A node that is the cell's own content (not a built-in type body). */
const groupsOf = (column: DataGridColumn): string[] => [
    ...new Set((column.options ?? []).filter((o) => o.group).map((o) => o.group as string)),
];

/** `indeterminate` is a JS-only DOM property, not an attribute. */
function setIndeterminate(node: unknown): void {
    if (node) (node as HTMLInputElement).indeterminate = someSelected.value;
}

/** The attributes a body cell's headless element gets (the cell is a TD, or a TH for a row-header column). */
function cellProps(
    column: DataGridColumn,
    rowIndex: number,
    colIndex: number,
    ctx: DataGridCellContext,
    id: string,
): Record<string, unknown> {
    const extra = column.cellAttrs?.(ctx) ?? {};
    const extraClass =
        typeof column.cellClass === "function" ? column.cellClass(ctx) : column.cellClass;
    const isActive = activeRow.value === rowIndex && activeCol.value === colOffset.value + colIndex;
    const common: Record<string, unknown> = {
        class: extraClass,
        "data-row": rowIndex,
        "data-col": colOffset.value + colIndex,
        "data-align": column.align,
        "data-cell-type": column.type,
        "data-pinned": column.pinned,
        "data-error": column.errorOf?.(ctx.row) !== undefined ? "" : undefined,
        "data-empty": isMissing(ctx.value) ? "" : undefined,
        style: cellStyle(column),
    };
    if (column.rowHeader) {
        return {
            ...common,
            scope: "row",
            role: "rowheader",
            tabindex: isGrid.value ? (isActive ? 0 : -1) : undefined,
            ...extra,
        };
    }
    return {
        ...common,
        "data-editable": isEditableColumn(column) ? "" : undefined,
        "data-readonly": column.type === "rollup" ? "" : undefined,
        "aria-readonly": column.type === "rollup" ? "true" : undefined,
        "data-editing": isAt(editing.value, id, column.id) ? "" : undefined,
        "aria-busy": isAt(saving.value, id, column.id) ? "true" : undefined,
        role: isGrid.value ? "gridcell" : "cell",
        ...(isGrid.value ? { active: isActive } : { tabindex: undefined }),
        onDragover:
            column.type === "file" && column.editable
                ? (e: DragEvent) => {
                      if (Array.from(e.dataTransfer?.types ?? []).includes("Files"))
                          e.preventDefault();
                  }
                : undefined,
        onDrop:
            column.type === "file" && column.editable
                ? (e: DragEvent) => onFileDrop(entryById(id)!, column, e)
                : undefined,
        ...extra,
    };
}

function entryById(id: string): Entry | undefined {
    return pageEntries.value.find((e) => e.id === id);
}
</script>

<template>
    <!-- DataGrid.vue -->
    <div
        ref="rootEl"
        class="data-grid"
    >
        <div
            v-if="labels.search || hidableColumns.length > 0 || hasExportButtons"
            class="data-grid-toolbar"
        >
            <select
                v-if="labels.search && labels.searchField && labels.searchAllFields"
                class="data-grid-search-field"
                :aria-label="labels.searchField"
                :value="filterField"
                @change="onFilterFieldChange"
            >
                <option value="">{{ labels.searchAllFields }}</option>
                <option
                    v-for="c in filterableColumns"
                    :key="c.id"
                    :value="c.id"
                >
                    {{ c.header }}
                </option>
            </select>
            <SearchInput
                v-if="labels.search"
                class="data-grid-search"
                :label="labels.search"
                :model-value="filter"
                @update:model-value="setFilter"
                @keydown="onFilterKeydown"
            />
            <div
                v-if="hasExportButtons"
                class="data-grid-export"
                role="group"
                :aria-label="labels.export"
            >
                <button
                    v-if="labels.copy"
                    type="button"
                    class="data-grid-export-button"
                    data-grid-export-format="copy"
                    :disabled="exportEntries.length === 0"
                    @click="runCopy()"
                >
                    {{ labels.copy }}
                </button>
                <button
                    v-if="labels.exportCsv"
                    type="button"
                    class="data-grid-export-button"
                    data-grid-export-format="csv"
                    :disabled="exportEntries.length === 0"
                    @click="runExport('csv')"
                >
                    {{ labels.exportCsv }}
                </button>
                <button
                    v-if="labels.exportTsv"
                    type="button"
                    class="data-grid-export-button"
                    data-grid-export-format="tsv"
                    :disabled="exportEntries.length === 0"
                    @click="runExport('tsv')"
                >
                    {{ labels.exportTsv }}
                </button>
                <button
                    v-if="labels.exportExcel"
                    type="button"
                    class="data-grid-export-button"
                    data-grid-export-format="xlsx"
                    :disabled="exportEntries.length === 0"
                    @click="runExport('xlsx')"
                >
                    {{ labels.exportExcel }}
                </button>
            </div>
            <fieldset
                v-if="hidableColumns.length > 0 && labels.columnVisibility"
                class="data-grid-column-visibility"
            >
                <legend>{{ labels.columnVisibility }}</legend>
                <label
                    v-for="column in hidableColumns"
                    :key="column.id"
                >
                    <input
                        type="checkbox"
                        :checked="!hiddenColumnIds.has(column.id)"
                        @change="toggleColumnVisibility(column.id)"
                    />
                    {{ labels.columnVisibilityOption?.(column.header) ?? column.header }}
                </label>
            </fieldset>
        </div>

        <p
            v-if="coverageLabel"
            class="data-grid-coverage"
            :id="`${gridId}-coverage`"
        >
            {{ coverageLabel }}
        </p>
        <p
            v-for="hiddenSort in hiddenSorts"
            :id="hiddenSort.id"
            :key="hiddenSort.id"
            class="data-grid-hidden-sort"
        >
            {{ hiddenSort.text }}
        </p>
        <!-- Hidden from everyone, and still read as a header's description. -->
        <span
            v-if="moveHintId"
            :id="moveHintId"
            hidden
            >{{ labels.columnMoveHint }}</span
        >
        <component
            :is="scroll ? 'div' : Passthrough"
            v-bind="
                scroll
                    ? {
                          ref: (n: unknown) => (scrollEl = n as HTMLDivElement | null),
                          class: 'data-grid-scroll',
                          role: 'region',
                          'aria-label': label,
                          tabindex: isGrid ? undefined : 0,
                          style: virtualize
                              ? `height:${virtualize.height}px;overflow:auto`
                              : undefined,
                          onScroll: virtualize
                              ? (e: Event) => {
                                    scrollTop = (e.currentTarget as HTMLElement).scrollTop;
                                }
                              : undefined,
                      }
                    : {}
            "
        >
            <DataTable
                :label="label"
                data-consumer-keys="true"
                :caption="caption"
                :role="isGrid ? 'grid' : 'table'"
                :aria-describedby="describedBy"
                :aria-rowcount="isGrid ? rowCount : undefined"
                :aria-busy="busy ? 'true' : undefined"
                :data-failed="hasFailed ? '' : undefined"
                @keydown="isGrid ? onGridKeydown($event) : undefined"
                @focusin="isGrid ? onGridFocusin($event) : undefined"
                @focusout="isGrid ? onGridFocusout($event) : undefined"
                @click="hasRowActivate ? onGridClick($event) : undefined"
                @dblclick="onGridDblclick"
            >
                <DataTableHead>
                    <DataTableRow :aria-rowindex="indexed ? 1 : undefined">
                        <DataTableTH
                            v-if="hasSelection"
                            :data-row="-1"
                            :data-col="0"
                            :tabindex="
                                isGrid ? (activeRow === -1 && activeCol === 0 ? 0 : -1) : undefined
                            "
                        >
                            <input
                                v-if="selectionMode === 'multiple'"
                                type="checkbox"
                                data-grid-own
                                :tabindex="isGrid ? -1 : undefined"
                                :aria-label="
                                    typeof labels.selectAll === 'function'
                                        ? labels.selectAll(selectAllEntries.length)
                                        : labels.selectAll
                                "
                                :checked="allSelected"
                                :ref="setIndeterminate"
                                @click="toggleSelectAll"
                            />
                            <span
                                v-else
                                class="data-grid-selection-header-label"
                                >{{ labels.selectionColumn }}</span
                            >
                        </DataTableTH>
                        <DataTableTH
                            v-for="(column, i) in visibleColumns"
                            :key="column.id"
                            :data-row="-1"
                            :data-col="colOffset + i"
                            :data-align="column.align"
                            :data-cell-type="column.type"
                            :data-pinned="column.pinned"
                            :tabindex="
                                isGrid
                                    ? activeRow === -1 && activeCol === colOffset + i
                                        ? 0
                                        : -1
                                    : undefined
                            "
                            :aria-sort="ariaSortFor(column)"
                            :data-sort-order="sortOrderFor(column)"
                            :aria-describedby="headerDescription(column)"
                            :style="cellStyle(column)"
                            :draggable="isMovable(column) ? 'true' : undefined"
                            @dragstart="
                                columnDrag.start(
                                    column.id,
                                    $event,
                                    $event.currentTarget as HTMLElement,
                                )
                            "
                            @dragover="columnDrag.over($event)"
                            @drop="onHeaderDrop(column.id, $event)"
                        >
                            <button
                                v-if="column.sortable"
                                type="button"
                                class="data-grid-sort-button"
                                data-grid-own
                                :tabindex="isGrid ? -1 : undefined"
                                @click="toggleSort(column, $event.shiftKey)"
                            >
                                <RenderNode
                                    v-if="column.headerCell"
                                    :node="column.headerCell({ column })"
                                />
                                <template v-else>{{ column.header }}</template>
                            </button>
                            <RenderNode
                                v-else-if="column.headerCell"
                                :node="column.headerCell({ column })"
                            />
                            <template v-else>{{ column.header }}</template>
                            <span
                                v-if="column.type === 'rollup' && labels.rollupDescription"
                                class="data-grid-visually-hidden"
                                :id="`${gridId}-${column.id}-description`"
                                >{{ labels.rollupDescription(column.header) }}</span
                            >
                            <!-- WAI-ARIA "window splitter" pattern: role="separator" plus tabindex/aria-valuenow is exactly how a resize handle becomes focusable and operable. -->
                            <span
                                v-if="column.resizable"
                                class="data-grid-resize-handle"
                                role="separator"
                                data-grid-own
                                aria-orientation="vertical"
                                :aria-label="labels.resizeHandle?.(column.header)"
                                :aria-valuenow="widthFor(column) ?? 120"
                                :aria-valuemin="MIN_COLUMN_WIDTH"
                                tabindex="0"
                                @keydown="onResizeKeydown(column, $event)"
                                @pointerdown="onResizePointerDown(column, $event)"
                            ></span>
                        </DataTableTH>
                    </DataTableRow>
                </DataTableHead>
                <DataTableBody>
                    <template
                        v-for="item in renderItems"
                        :key="item.kind === 'row' ? 'row:' + pageEntries[item.index].id : item.key"
                    >
                        <tr
                            v-if="item.kind === 'spacer'"
                            class="data-grid-spacer"
                            aria-hidden="true"
                            :style="`height:${item.rows * (virtualize?.rowHeight ?? 0)}px`"
                        >
                            <td :colspan="lastCol + 1"></td>
                        </tr>
                        <DataTableRow
                            v-else
                            :class="rowClass?.(pageEntries[item.index].row)"
                            :aria-selected="
                                hasSelection ? isSelected(pageEntries[item.index].id) : undefined
                            "
                            :aria-rowindex="indexed ? pageStart + item.index + 2 : undefined"
                            v-bind="rowAttrs?.(pageEntries[item.index].row) ?? {}"
                        >
                            <DataTableTD
                                v-if="hasSelection"
                                :data-row="item.index"
                                :data-col="0"
                                :role="isGrid ? 'gridcell' : 'cell'"
                                v-bind="
                                    isGrid
                                        ? { active: activeRow === item.index && activeCol === 0 }
                                        : { tabindex: undefined }
                                "
                            >
                                <input
                                    :type="selectionMode === 'single' ? 'radio' : 'checkbox'"
                                    data-grid-own
                                    :tabindex="isGrid ? -1 : undefined"
                                    :aria-label="
                                        labels.selectRow?.(
                                            visibleColumns[0]
                                                ? cellFor(
                                                      visibleColumns[0],
                                                      pageEntries[item.index].row,
                                                  ).formatted
                                                : String(item.index + 1),
                                        )
                                    "
                                    :checked="isSelected(pageEntries[item.index].id)"
                                    @click="toggleRow(sliceStart + item.index, $event)"
                                />
                            </DataTableTD>
                            <template
                                v-for="(column, colIndex) in visibleColumns"
                                :key="column.id"
                            >
                                <component
                                    :is="column.rowHeader ? DataTableTH : DataTableTD"
                                    v-bind="
                                        cellProps(
                                            column,
                                            item.index,
                                            colIndex,
                                            cellFor(column, pageEntries[item.index].row),
                                            pageEntries[item.index].id,
                                        )
                                    "
                                >
                                    <template
                                        v-if="
                                            editing &&
                                            editing.rowId === pageEntries[item.index].id &&
                                            editing.columnId === column.id
                                        "
                                    >
                                        <RenderNode
                                            v-if="column.editor === 'person' && column.personEditor"
                                            :node="
                                                column.personEditor({
                                                    value: cellFor(
                                                        column,
                                                        pageEntries[item.index].row,
                                                    ).value,
                                                    ...personEditorActions(editing.session),
                                                })
                                            "
                                        />
                                        <span
                                            v-else-if="column.editor === 'time-zone'"
                                            class="data-grid-zoned-editor"
                                            role="group"
                                            :aria-label="
                                                labels.cellEditor?.(column.header) ?? column.header
                                            "
                                            @focusout="onEditorLeave"
                                        >
                                            <input
                                                v-focus-editor
                                                class="data-grid-cell-editor"
                                                type="time"
                                                step="1"
                                                :aria-label="
                                                    labels.cellEditor?.(column.header) ??
                                                    column.header
                                                "
                                                :aria-invalid="
                                                    editing.error || editing.invalid
                                                        ? 'true'
                                                        : undefined
                                                "
                                                :aria-describedby="
                                                    editing.error
                                                        ? `${gridId}-editor-error`
                                                        : undefined
                                                "
                                                :readonly="!!saving"
                                                :value="editing.draft"
                                                @input="
                                                    setDraft(
                                                        ($event.target as HTMLInputElement).value,
                                                    )
                                                "
                                                @keydown="onEditorKeydown"
                                            />
                                            <select
                                                class="data-grid-cell-editor data-grid-zone-editor"
                                                :aria-label="
                                                    labels.timeZone?.(column.header) ??
                                                    column.header
                                                "
                                                :aria-invalid="
                                                    editing.error || editing.invalid
                                                        ? 'true'
                                                        : undefined
                                                "
                                                :aria-describedby="
                                                    editing.error
                                                        ? `${gridId}-editor-error`
                                                        : undefined
                                                "
                                                :aria-disabled="saving ? 'true' : undefined"
                                                :value="editing.zone"
                                                @change="chooseDraft($event, 'zone')"
                                                @keydown="onEditorKeydown"
                                            >
                                                <option
                                                    v-for="option in column.timeZones ?? []"
                                                    :key="option.id"
                                                    :value="option.id"
                                                    :disabled="option.disabled"
                                                    :selected="option.id === editing.zone"
                                                >
                                                    {{ option.label }}
                                                </option>
                                            </select>
                                        </span>
                                        <select
                                            v-else-if="column.editor === 'select'"
                                            v-focus-editor
                                            class="data-grid-cell-editor"
                                            :aria-label="
                                                labels.cellEditor?.(column.header) ?? column.header
                                            "
                                            :aria-invalid="
                                                editing.error || editing.invalid
                                                    ? 'true'
                                                    : undefined
                                            "
                                            :aria-describedby="
                                                editing.error ? `${gridId}-editor-error` : undefined
                                            "
                                            :aria-disabled="saving ? 'true' : undefined"
                                            :value="editing.draft"
                                            @change="chooseDraft($event, 'draft')"
                                            @keydown="onEditorKeydown"
                                            @blur="onEditorLeave"
                                        >
                                            <option value=""></option>
                                            <option
                                                v-for="option in (column.options ?? []).filter(
                                                    (o) => !o.group,
                                                )"
                                                :key="option.id"
                                                :value="option.id"
                                                :disabled="option.disabled"
                                                :selected="option.id === editing.draft"
                                            >
                                                {{ option.label }}
                                            </option>
                                            <optgroup
                                                v-for="group in groupsOf(column)"
                                                :key="group"
                                                :label="group"
                                            >
                                                <option
                                                    v-for="option in (column.options ?? []).filter(
                                                        (o) => o.group === group,
                                                    )"
                                                    :key="option.id"
                                                    :value="option.id"
                                                    :disabled="option.disabled"
                                                    :selected="option.id === editing.draft"
                                                >
                                                    {{ option.label }}
                                                </option>
                                            </optgroup>
                                        </select>
                                        <input
                                            v-else
                                            v-focus-editor
                                            class="data-grid-cell-editor"
                                            :type="
                                                column.editor === 'number'
                                                    ? numberInputType(editing)
                                                    : column.editor === 'date'
                                                      ? 'date'
                                                      : column.editor === 'time'
                                                        ? 'time'
                                                        : 'text'
                                            "
                                            :step="column.editor === 'time' ? 1 : undefined"
                                            :inputmode="
                                                column.editor === 'number' ? 'decimal' : undefined
                                            "
                                            :aria-label="
                                                (column.type === 'formula'
                                                    ? labels.formulaEditor?.(column.header)
                                                    : undefined) ??
                                                labels.cellEditor?.(column.header) ??
                                                column.header
                                            "
                                            :aria-invalid="
                                                editing.error || editing.invalid
                                                    ? 'true'
                                                    : undefined
                                            "
                                            :aria-describedby="
                                                editing.error ? `${gridId}-editor-error` : undefined
                                            "
                                            :readonly="!!saving"
                                            :value="editing.draft"
                                            @input="
                                                setDraft(($event.target as HTMLInputElement).value)
                                            "
                                            @keydown="onEditorKeydown"
                                            @blur="onEditorLeave"
                                        />
                                        <span
                                            v-if="editing.error"
                                            class="data-grid-cell-error"
                                            :id="`${gridId}-editor-error`"
                                            >{{ editing.error }}</span
                                        >
                                    </template>
                                    <fieldset
                                        v-else-if="column.type === 'radio' && column.editable"
                                        class="data-grid-radio-group"
                                        data-grid-own-group
                                    >
                                        <legend class="data-grid-radio-legend">
                                            {{
                                                labels.radioGroup?.(
                                                    column.header,
                                                    rowLabelOf(pageEntries[item.index]),
                                                ) ?? column.header
                                            }}
                                        </legend>
                                        <label
                                            v-for="option in column.options ?? []"
                                            :key="option.id"
                                            class="data-grid-radio-option"
                                        >
                                            <input
                                                type="radio"
                                                :name="
                                                    radioGroupName(
                                                        gridId,
                                                        pageEntries[item.index].id,
                                                        column.id,
                                                    )
                                                "
                                                :value="option.id"
                                                :checked="
                                                    cellFor(column, pageEntries[item.index].row)
                                                        .value === option.id
                                                "
                                                :disabled="option.disabled"
                                                :tabindex="isGrid ? -1 : undefined"
                                                @change="
                                                    chooseRadio(
                                                        $event.currentTarget as HTMLInputElement,
                                                        cellFor(column, pageEntries[item.index].row)
                                                            .value,
                                                        () =>
                                                            commitValue(
                                                                pageEntries[item.index],
                                                                column,
                                                                option.id,
                                                            ),
                                                    )
                                                "
                                            />{{ option.label }}</label
                                        >
                                    </fieldset>
                                    <template v-else>
                                        <RenderNode
                                            v-if="column.cell"
                                            :node="
                                                column.cell(
                                                    cellFor(column, pageEntries[item.index].row),
                                                )
                                            "
                                        />
                                        <template
                                            v-else-if="
                                                isMissing(
                                                    cellFor(column, pageEntries[item.index].row)
                                                        .value,
                                                ) &&
                                                (column.emptyValue ?? emptyValue)
                                            "
                                            >{{ column.emptyValue ?? emptyValue }}</template
                                        >
                                        <ul
                                            v-else-if="column.type === 'person'"
                                            class="data-grid-people"
                                        >
                                            <template
                                                v-if="
                                                    peopleOf(
                                                        cellFor(column, pageEntries[item.index].row)
                                                            .value,
                                                    ).length > 0
                                                "
                                            >
                                                <li
                                                    v-for="person in shownPeople(
                                                        column,
                                                        cellFor(column, pageEntries[item.index].row)
                                                            .value,
                                                    )"
                                                    :key="person.id"
                                                    class="data-grid-person"
                                                >
                                                    <span
                                                        v-if="column.avatar"
                                                        class="data-grid-avatar"
                                                        aria-hidden="true"
                                                        ><RenderNode
                                                            :node="
                                                                column.avatar({ person })
                                                            " /></span
                                                    ><span class="data-grid-person-name">{{
                                                        personName(person)
                                                    }}</span>
                                                </li>
                                                <li
                                                    v-if="
                                                        shownPeople(
                                                            column,
                                                            cellFor(
                                                                column,
                                                                pageEntries[item.index].row,
                                                            ).value,
                                                        ).length <
                                                            peopleOf(
                                                                cellFor(
                                                                    column,
                                                                    pageEntries[item.index].row,
                                                                ).value,
                                                            ).length && labels.morePeople
                                                    "
                                                    class="data-grid-people-more"
                                                >
                                                    {{
                                                        labels.morePeople(
                                                            peopleOf(
                                                                cellFor(
                                                                    column,
                                                                    pageEntries[item.index].row,
                                                                ).value,
                                                            ).length -
                                                                shownPeople(
                                                                    column,
                                                                    cellFor(
                                                                        column,
                                                                        pageEntries[item.index].row,
                                                                    ).value,
                                                                ).length,
                                                        )
                                                    }}
                                                </li>
                                            </template>
                                        </ul>
                                        <template v-else-if="column.type === 'file'">
                                            <ul
                                                v-if="
                                                    filesOf(
                                                        cellFor(column, pageEntries[item.index].row)
                                                            .value,
                                                    ).length > 0
                                                "
                                                class="data-grid-files"
                                            >
                                                <li
                                                    v-for="file in filesOf(
                                                        cellFor(column, pageEntries[item.index].row)
                                                            .value,
                                                    )"
                                                    :key="file.id"
                                                    class="data-grid-file"
                                                >
                                                    <a
                                                        v-if="file.href && safeHref(file.href)"
                                                        class="data-grid-link"
                                                        :href="safeHref(file.href)!"
                                                        >{{ file.name }}</a
                                                    ><span
                                                        v-else
                                                        class="data-grid-file-name"
                                                        >{{ file.name }}</span
                                                    ><template
                                                        v-if="
                                                            file.size !== undefined &&
                                                            column.formatSize
                                                        "
                                                        >{{ " "
                                                        }}<span class="data-grid-file-size">{{
                                                            column.formatSize(file.size)
                                                        }}</span></template
                                                    ><button
                                                        v-if="column.editable && labels.removeFile"
                                                        type="button"
                                                        class="data-grid-file-remove"
                                                        :tabindex="isGrid ? -1 : undefined"
                                                        :aria-label="labels.removeFile(file.name)"
                                                        @click="
                                                            emit('file-remove', {
                                                                rowId: pageEntries[item.index].id,
                                                                row: pageEntries[item.index].row,
                                                                columnId: column.id,
                                                                fileId: file.id,
                                                            })
                                                        "
                                                    ></button>
                                                </li>
                                            </ul>
                                            <input
                                                v-if="column.editable"
                                                type="file"
                                                class="data-grid-file-input"
                                                :aria-label="
                                                    labels.fileInput?.(
                                                        column.header,
                                                        rowLabelOf(pageEntries[item.index]),
                                                    ) ?? column.header
                                                "
                                                :multiple="column.multiple !== false"
                                                :accept="column.accept"
                                                :tabindex="isGrid ? -1 : undefined"
                                                @change="
                                                    onFileInput(
                                                        pageEntries[item.index],
                                                        column,
                                                        $event,
                                                    )
                                                "
                                            />
                                        </template>
                                        <template v-else-if="column.type === 'link'">
                                            <template
                                                v-if="
                                                    linkParts(
                                                        cellFor(column, pageEntries[item.index].row)
                                                            .value,
                                                    )
                                                "
                                            >
                                                <a
                                                    v-if="
                                                        safeHref(
                                                            linkParts(
                                                                cellFor(
                                                                    column,
                                                                    pageEntries[item.index].row,
                                                                ).value,
                                                            )!.href,
                                                        )
                                                    "
                                                    class="data-grid-link"
                                                    :href="
                                                        safeHref(
                                                            linkParts(
                                                                cellFor(
                                                                    column,
                                                                    pageEntries[item.index].row,
                                                                ).value,
                                                            )!.href,
                                                        )!
                                                    "
                                                    :target="
                                                        linkParts(
                                                            cellFor(
                                                                column,
                                                                pageEntries[item.index].row,
                                                            ).value,
                                                        )!.external
                                                            ? '_blank'
                                                            : undefined
                                                    "
                                                    :rel="
                                                        linkParts(
                                                            cellFor(
                                                                column,
                                                                pageEntries[item.index].row,
                                                            ).value,
                                                        )!.external
                                                            ? 'noopener noreferrer'
                                                            : undefined
                                                    "
                                                    >{{
                                                        linkParts(
                                                            cellFor(
                                                                column,
                                                                pageEntries[item.index].row,
                                                            ).value,
                                                        )!.label ??
                                                        linkParts(
                                                            cellFor(
                                                                column,
                                                                pageEntries[item.index].row,
                                                            ).value,
                                                        )!.href
                                                    }}<template
                                                        v-if="
                                                            linkParts(
                                                                cellFor(
                                                                    column,
                                                                    pageEntries[item.index].row,
                                                                ).value,
                                                            )!.external && labels.opensInNewTab
                                                        "
                                                        ><span class="data-grid-visually-hidden">{{
                                                            "\u00a0" +
                                                            labels.opensInNewTab(
                                                                linkParts(
                                                                    cellFor(
                                                                        column,
                                                                        pageEntries[item.index].row,
                                                                    ).value,
                                                                )!.label ??
                                                                    linkParts(
                                                                        cellFor(
                                                                            column,
                                                                            pageEntries[item.index]
                                                                                .row,
                                                                        ).value,
                                                                    )!.href,
                                                            )
                                                        }}</span></template
                                                    ></a
                                                >
                                                <!-- An address with an unsafe scheme is shown as text, never as a link. -->
                                                <span
                                                    v-else
                                                    class="data-grid-link data-grid-link-unsafe"
                                                    >{{
                                                        linkParts(
                                                            cellFor(
                                                                column,
                                                                pageEntries[item.index].row,
                                                            ).value,
                                                        )!.label ??
                                                        linkParts(
                                                            cellFor(
                                                                column,
                                                                pageEntries[item.index].row,
                                                            ).value,
                                                        )!.href
                                                    }}</span
                                                >
                                            </template>
                                        </template>
                                        <template
                                            v-else-if="
                                                column.type === 'date' || column.type === 'time'
                                            "
                                        >
                                            <time
                                                v-if="
                                                    cellFor(column, pageEntries[item.index].row)
                                                        .formatted !== ''
                                                "
                                                :datetime="
                                                    String(
                                                        cellFor(column, pageEntries[item.index].row)
                                                            .value,
                                                    )
                                                "
                                                >{{
                                                    cellFor(column, pageEntries[item.index].row)
                                                        .formatted
                                                }}</time
                                            >
                                        </template>
                                        <template v-else>{{
                                            cellFor(column, pageEntries[item.index].row).formatted
                                        }}</template>
                                        <button
                                            v-if="
                                                usesCellEditor(column) &&
                                                column.type !== 'radio' &&
                                                labels.editCell
                                            "
                                            type="button"
                                            class="data-grid-edit-button"
                                            data-grid-own
                                            :tabindex="isGrid ? -1 : undefined"
                                            :aria-label="
                                                labels.editCell(
                                                    column.header,
                                                    rowLabelOf(pageEntries[item.index]),
                                                )
                                            "
                                            @click="startEdit(pageEntries[item.index], column)"
                                        ></button>
                                    </template>
                                    <span
                                        v-if="
                                            saveError?.text &&
                                            isAt(saveError, pageEntries[item.index].id, column.id)
                                        "
                                        class="data-grid-cell-error"
                                        >{{ saveError.text }}</span
                                    >
                                </component>
                            </template>
                        </DataTableRow>
                    </template>
                    <DataTableRow
                        v-if="hasFailed"
                        class="data-grid-failed-row"
                    >
                        <DataTableTD
                            class="data-grid-failed"
                            :colspan="lastCol + 1"
                            :role="isGrid ? 'gridcell' : 'cell'"
                            :tabindex="undefined"
                        >
                            <div
                                class="data-grid-failed-message"
                                role="alert"
                            >
                                <slot name="failed" />
                            </div>
                        </DataTableTD>
                    </DataTableRow>
                    <DataTableRow
                        v-else-if="pageEntries.length === 0 && $slots.empty"
                        class="data-grid-empty-row"
                    >
                        <DataTableTD
                            class="data-grid-empty"
                            :colspan="lastCol + 1"
                            :role="isGrid ? 'gridcell' : 'cell'"
                            :tabindex="undefined"
                        >
                            <slot name="empty" />
                        </DataTableTD>
                    </DataTableRow>
                </DataTableBody>
                <DataTableFoot v-if="$slots.footer">
                    <slot
                        name="footer"
                        :columns="visibleColumns"
                        :rows="pageEntries.map((e) => e.row)"
                        :allRows="sortedEntries.map((e) => e.row)"
                        :aggregate="footerAggregate"
                    />
                </DataTableFoot>
            </DataTable>
        </component>

        <component
            :is="labels.pagination ? PaginationNav : 'div'"
            v-if="pageSize"
            v-bind="labels.pagination ? { label: labels.pagination } : {}"
            class="data-grid-pagination"
        >
            <button
                type="button"
                class="data-grid-page-previous"
                :disabled="clampedPage <= 1"
                @click="goToPage(clampedPage - 1)"
            >
                {{ labels.previousPage }}
            </button>
            <span class="data-grid-page-status">{{
                labels.pageStatus?.(clampedPage, pageCount, count.total)
            }}</span>
            <button
                type="button"
                class="data-grid-page-next"
                :disabled="clampedPage >= pageCount"
                @click="goToPage(clampedPage + 1)"
            >
                {{ labels.nextPage }}
            </button>
        </component>

        <p
            class="data-grid-status"
            aria-live="polite"
        >
            {{ statusMessage }}
        </p>
    </div>
</template>
