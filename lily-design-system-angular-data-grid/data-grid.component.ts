// DataGrid (Angular helper). An Angular port of the canonical Svelte data grid; the contract is that
// package's spec/index.md. Standalone component, OnPush, signals; it composes the headless
// DataTable family (`lily-data-table`, `thead[lily-data-table-head]`, …) from
// @lilydesignsystem/angular-headless.
//
// Angular idioms: `selected`, `filter`, `sort`, `columnOrder` and `page` are `model()`s (`[(selected)]`);
// notifications are outputs; the Svelte snippets (`empty`, `footer`, a column's `cell`, `headerCell`,
// `avatar`, `personEditor`) are `TemplateRef`s. The headless `lily-data-table` root renders a plain
// `<table>` with no `role`, so the grid sets `role`, `aria-rowcount` and `aria-busy` on that inner table
// after each render.

import { LilyValue } from "./live-value";
import {
    ChangeDetectionStrategy,
    Component,
    Directive,
    DestroyRef,
    ElementRef,
    Injector,
    TemplateRef,
    afterNextRender,
    computed,
    effect,
    inject,
    input,
    model,
    output,
    signal,
    untracked,
    viewChild,
} from "@angular/core";
import { NgTemplateOutlet } from "@angular/common";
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
} from "@lilydesignsystem/angular-headless";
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
    type DataGridFile,
    type DataGridLink,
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

/** A missing value: `null`, `undefined` or an empty string. */
const isMissing = (value: unknown): boolean =>
    value === null || value === undefined || value === "";

export type DataGridSortDirection = "ascending" | "descending" | "none";

export type DataGridSort = { columnId: string; direction: DataGridSortDirection };

export type DataGridSelectionMode = "none" | "single" | "multiple";

export type DataGridRow = Record<string, unknown>;

/** What `exportHandler` and the `exportFile` output receive, before the file is saved. */
export type DataGridExport = {
    format: ExportFormat;
    /** The file name, with its extension. */
    filename: string;
    /** How many data rows (the header is not counted). */
    rowCount: number;
    /** The file. */
    blob: Blob;
};

/** What a column's `cell` template receives (as `$implicit`). */
export type DataGridCellContext = {
    value: unknown;
    formatted: string;
    row: DataGridRow;
    column: DataGridColumn;
};

/** What the `cellEdit` output carries after a cell edit is committed. */
export type DataGridCellEdit = {
    rowId: string;
    row: DataGridRow;
    columnId: string;
    /** The parsed new value (a number for the `"number"` editor, the text otherwise). */
    value: unknown;
    /** The cell's value before the edit. */
    previous: unknown;
};

/** What a person editor template receives (as `$implicit`). */
export type DataGridPersonEditorContext = {
    value: unknown;
    commit: (value: unknown) => void;
    cancel: () => void;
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
    /** Custom cell content: a template receiving the cell context as `$implicit`. */
    cell?: TemplateRef<{ $implicit: DataGridCellContext }>;
    /** The header's content in place of the `header` text. `header` stays the accessible name. */
    headerCell?: TemplateRef<{ $implicit: DataGridColumn }>;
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
    /** BCP 47 locale for this column's formatting, collation and the numbers typed into a number editor. */
    /** Shown instead of nothing when this column's value is missing (`null`, `undefined` or `""`). Overrides the grid's `emptyValue`. A missing value always carries `data-empty` on its cell. */
    emptyValue?: string;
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
    avatar?: TemplateRef<{ $implicit: DataGridPerson }>;
    /** `person`: the editor template (`$implicit`: `{ value, commit, cancel }`). Without it a person cell is read-only. */
    personEditor?: TemplateRef<{ $implicit: DataGridPersonEditorContext }>;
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

/** What a footer template receives (as `$implicit`). */
export type DataGridFooterContext = {
    columns: DataGridColumn[];
    /** The current page. */
    rows: DataGridRow[];
    /** Every row that passes the filter. */
    allRows: DataGridRow[];
    /** Reduces one column over `allRows` (a footer total that does not change with the page). */
    aggregate: (columnId: string, kind: DataGridAggregate) => unknown;
};

export type DataGridEntry = { row: DataGridRow; id: string };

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

/** Sets a record of attributes on its host element (Angular cannot spread a dictionary in a template). */
@Directive({ selector: "[lilyDataGridAttrs]", standalone: true })
export class DataGridAttrs {
    readonly lilyDataGridAttrs = input<Record<string, string> | undefined>(undefined);
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private applied: string[] = [];

    constructor() {
        effect(() => {
            const next = this.lilyDataGridAttrs() ?? {};
            for (const name of this.applied)
                if (!(name in next)) this.host.nativeElement.removeAttribute(name);
            for (const [name, value] of Object.entries(next))
                this.host.nativeElement.setAttribute(name, value);
            this.applied = Object.keys(next);
        });
    }
}

@Component({
    selector: "lily-data-grid",
    standalone: true,
    imports: [
        LilyValue,
        NgTemplateOutlet,
        DataGridAttrs,
        DataTable,
        DataTableBody,
        DataTableFoot,
        DataTableHead,
        DataTableRow,
        DataTableTD,
        DataTableTH,
        PaginationNav,
        SearchInput,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div #rootEl class="data-grid {{ className() }}">
      @if (labels().search || hidableColumns().length > 0 || hasExportButtons()) {
        <div class="data-grid-toolbar">
          @if (labels().search && labels().searchField && labels().searchAllFields) {
            <select class="data-grid-search-field" [attr.aria-label]="labels().searchField" [value]="filterField()" (change)="onFilterFieldChange($event)">
              <option value="">{{ labels().searchAllFields }}</option>
              @for (c of filterableColumns(); track c.id) {
                <option [value]="c.id">{{ c.header }}</option>
              }
            </select>
          }
          @if (labels().search; as searchLabel) {
            <lily-search-input className="data-grid-search" [label]="searchLabel" [value]="filter()" (valueChange)="setFilter($event)" (keydown)="onFilterKeydown($event)" />
          }
          @if (hasExportButtons()) {
            <div class="data-grid-export" role="group" [attr.aria-label]="labels().export ?? null">
              @if (labels().copy; as copy) {
                <button type="button" class="data-grid-export-button" data-grid-export-format="copy" [disabled]="exportEntries().length === 0" (click)="runCopy()">{{ copy }}</button>
              }
              @if (labels().exportCsv; as csv) {
                <button type="button" class="data-grid-export-button" data-grid-export-format="csv" [disabled]="exportEntries().length === 0" (click)="runExport('csv')">{{ csv }}</button>
              }
              @if (labels().exportTsv; as tsv) {
                <button type="button" class="data-grid-export-button" data-grid-export-format="tsv" [disabled]="exportEntries().length === 0" (click)="runExport('tsv')">{{ tsv }}</button>
              }
              @if (labels().exportExcel; as excel) {
                <button type="button" class="data-grid-export-button" data-grid-export-format="xlsx" [disabled]="exportEntries().length === 0" (click)="runExport('xlsx')">{{ excel }}</button>
              }
            </div>
          }
          @if (hidableColumns().length > 0 && labels().columnVisibility; as visibilityLabel) {
            <fieldset class="data-grid-column-visibility">
              <legend>{{ visibilityLabel }}</legend>
              @for (column of hidableColumns(); track column.id) {
                <label>
                  <input type="checkbox" [checked]="!hiddenColumnIds().has(column.id)" (change)="toggleColumnVisibility(column.id)" />
                  {{ labels().columnVisibilityOption?.(column.header) ?? column.header }}
                </label>
              }
            </fieldset>
          }
        </div>
      }

      @if (coverageLabel()) {
        <p class="data-grid-coverage" [id]="gridId + '-coverage'">{{ coverageLabel() }}</p>
      }
      @for (hiddenSort of hiddenSorts(); track hiddenSort.id) {
        <p class="data-grid-hidden-sort" [id]="hiddenSort.id">{{ hiddenSort.text }}</p>
      }
      @if (moveHintId(); as moveHint) {
        <!-- Hidden from everyone, and still read as a header's description. -->
        <span [id]="moveHint" hidden>{{ labels().columnMoveHint }}</span>
      }
      @if (scroll()) {
        <!-- A scrollable region must be reachable by keyboard (WCAG 2.1.1); in grid mode a roving cell is already a tab stop. -->
        <div
          #scrollEl
          class="data-grid-scroll"
          role="region"
          [attr.aria-label]="label()"
          [attr.tabindex]="isGrid() ? null : 0"
          [attr.style]="scrollStyle()"
          (scroll)="onScroll($event)"
        >
          <ng-container *ngTemplateOutlet="tableTemplate" />
        </div>
      } @else {
        <ng-container *ngTemplateOutlet="tableTemplate" />
      }

      @if (pageSize()) {
        @if (labels().pagination; as pagination) {
          <lily-pagination-nav className="data-grid-pagination" [label]="pagination">
            <ng-container *ngTemplateOutlet="pager" />
          </lily-pagination-nav>
        } @else {
          <div class="data-grid-pagination">
            <ng-container *ngTemplateOutlet="pager" />
          </div>
        }
      }

      <p class="data-grid-status" aria-live="polite">{{ statusMessage() }}</p>
    </div>

    <ng-template #pager>
      <button type="button" class="data-grid-page-previous" [disabled]="clampedPage() <= 1" (click)="goToPage(clampedPage() - 1)">{{ labels().previousPage }}</button>
      <span class="data-grid-page-status">{{ labels().pageStatus?.(clampedPage(), pageCount(), count().total) }}</span>
      <button type="button" class="data-grid-page-next" [disabled]="clampedPage() >= pageCount()" (click)="goToPage(clampedPage() + 1)">{{ labels().nextPage }}</button>
    </ng-template>

    <ng-template #tableTemplate>
      <lily-data-table
        [label]="label()"
        data-consumer-keys="true"
        [className]="''"
        (keydown)="onGridKeydown($event)"
        (focusin)="onGridFocusin($event)"
        (focusout)="onGridFocusout($event)"
        (click)="onGridClick($event)"
        (dblclick)="onGridDblclick($event)"
      >
        @if (caption()) {
          <caption>{{ caption() }}</caption>
        }
        <thead lily-data-table-head>
          <tr lily-data-table-row [attr.aria-rowindex]="indexed() ? 1 : null">
            @if (hasSelection()) {
              <th
                lily-data-table-th
                data-row="-1"
                data-col="0"
                [attr.tabindex]="isGrid() ? (activeRow() === -1 && activeCol() === 0 ? 0 : -1) : null"
              >
                @if (selectionMode() === 'multiple') {
                  <input
                    type="checkbox"
                    data-grid-own
                    [attr.tabindex]="isGrid() ? -1 : null"
                    [attr.aria-label]="selectAllName()"
                    [checked]="allSelected()"
                    [indeterminate]="someSelected()"
                    (click)="toggleSelectAll()"
                  />
                } @else {
                  <span class="data-grid-selection-header-label">{{ labels().selectionColumn }}</span>
                }
              </th>
            }
            @for (column of visibleColumns(); track column.id; let i = $index) {
              <th
                lily-data-table-th
                data-row="-1"
                [attr.data-col]="colOffset() + i"
                [attr.data-align]="column.align ?? null"
                [attr.data-cell-type]="column.type ?? null"
                [attr.data-pinned]="column.pinned ?? null"
                [attr.tabindex]="isGrid() ? (activeRow() === -1 && activeCol() === colOffset() + i ? 0 : -1) : null"
                [attr.aria-sort]="ariaSortFor(column)"
                [attr.data-sort-order]="sortOrderFor(column)"
                [attr.aria-describedby]="headerDescription(column)"
                [attr.style]="cellStyle(column)"
                [attr.draggable]="isMovable(column) ? 'true' : null"
                (dragstart)="onHeaderDragStart(column, $event)"
                (dragover)="columnDrag.over($event)"
                (drop)="onHeaderDrop(column.id, $event)"
              >
                @if (column.sortable) {
                  <button type="button" class="data-grid-sort-button" data-grid-own [attr.tabindex]="isGrid() ? -1 : null" (click)="toggleSort(column, $any($event).shiftKey)">
                    @if (column.headerCell; as headerTemplate) {
                      <ng-container *ngTemplateOutlet="headerTemplate; context: { $implicit: column }" />
                    } @else {<ng-container>{{ column.header }}</ng-container>}
                  </button>
                } @else if (column.headerCell; as headerTemplate) {
                  <ng-container *ngTemplateOutlet="headerTemplate; context: { $implicit: column }" />
                } @else {<ng-container>{{ column.header }}</ng-container>}
                @if (column.type === 'rollup' && labels().rollupDescription; as describe) {
                  <span class="data-grid-visually-hidden" [id]="gridId + '-' + column.id + '-description'">{{ describe(column.header) }}</span>
                }
                @if (column.resizable) {
                  <!-- WAI-ARIA "window splitter" pattern: role="separator" plus tabindex/aria-valuenow is how a resize handle becomes focusable and operable. -->
                  <span
                    class="data-grid-resize-handle"
                    role="separator"
                    data-grid-own
                    aria-orientation="vertical"
                    [attr.aria-label]="labels().resizeHandle?.(column.header) ?? null"
                    [attr.aria-valuenow]="widthFor(column) ?? 120"
                    [attr.aria-valuemin]="minColumnWidth"
                    tabindex="0"
                    (keydown)="onResizeKeydown(column, $event)"
                    (pointerdown)="onResizePointerDown(column, $event)"
                  ></span>
                }
              </th>
            }
          </tr>
        </thead>
        <tbody lily-data-table-body>
          @for (item of renderItems(); track item.key) {
            @if (item.kind === 'spacer') {
              <tr class="data-grid-spacer" aria-hidden="true" [attr.style]="'height:' + item.rows * (virtualize()?.rowHeight ?? 0) + 'px'">
                <td [attr.colspan]="lastCol() + 1"></td>
              </tr>
            } @else {
              @let entry = item.entry;
              <tr
                lily-data-table-row
                [className]="rowClass()?.(entry.row) ?? ''"
                [attr.aria-selected]="hasSelection() ? isSelected(entry.id) : null"
                [attr.aria-rowindex]="indexed() ? pageStart() + item.index + 2 : null"
                [lilyDataGridAttrs]="rowAttrs()?.(entry.row)"
              >
                @if (hasSelection()) {
                  <td
                    lily-data-table-td
                    [attr.role]="isGrid() ? 'gridcell' : 'cell'"
                    [attr.data-row]="item.index"
                    data-col="0"
                    [attr.tabindex]="isGrid() ? (activeRow() === item.index && activeCol() === 0 ? 0 : -1) : null"
                  >
                    <input
                      [type]="selectionMode() === 'single' ? 'radio' : 'checkbox'"
                      data-grid-own
                      [attr.tabindex]="isGrid() ? -1 : null"
                      [attr.aria-label]="labels().selectRow?.(rowLabelOf(entry)) ?? null"
                      [checked]="isSelected(entry.id)"
                      (click)="onRowSelectClick(sliceStart() + item.index, $event)"
                    />
                  </td>
                }
                @for (column of visibleColumns(); track column.id; let colIndex = $index) {
                  @let ctx = cellFor(column, entry.row);
                  @if (column.rowHeader) {
                    <th
                      lily-data-table-th
                      scope="row"
                      role="rowheader"
                      [className]="cellClassOf(column, ctx)"
                      [attr.data-row]="item.index"
                      [attr.data-col]="colOffset() + colIndex"
                      [attr.data-align]="column.align ?? null"
                      [attr.data-cell-type]="column.type ?? null"
                      [attr.data-pinned]="column.pinned ?? null"
                      [attr.data-error]="column.errorOf?.(entry.row) !== undefined ? '' : null"
                      [attr.data-empty]="isMissing(ctx.value) ? '' : null"
                      [attr.tabindex]="isGrid() ? (activeRow() === item.index && activeCol() === colOffset() + colIndex ? 0 : -1) : null"
                      [attr.style]="cellStyle(column)"
                      [lilyDataGridAttrs]="column.cellAttrs?.(ctx)"
                    >
                      <ng-container *ngTemplateOutlet="cellBody; context: { entry: entry, column: column, ctx: ctx }" />
                    </th>
                  } @else {
                    <td
                      lily-data-table-td
                      [className]="cellClassOf(column, ctx)"
                      [attr.role]="isGrid() ? 'gridcell' : 'cell'"
                      [attr.data-row]="item.index"
                      [attr.data-col]="colOffset() + colIndex"
                      [attr.data-align]="column.align ?? null"
                      [attr.data-cell-type]="column.type ?? null"
                      [attr.data-pinned]="column.pinned ?? null"
                      [attr.data-editable]="isEditable(column) ? '' : null"
                      [attr.data-readonly]="column.type === 'rollup' ? '' : null"
                      [attr.aria-readonly]="column.type === 'rollup' ? 'true' : null"
                      [attr.data-error]="column.errorOf?.(entry.row) !== undefined ? '' : null"
                      [attr.data-empty]="isMissing(ctx.value) ? '' : null"
                      [attr.data-editing]="isEditingCell(entry, column) ? '' : null"
                      [attr.aria-busy]="isAt(saving(), entry.id, column.id) ? 'true' : null"
                      [attr.tabindex]="isGrid() ? (activeRow() === item.index && activeCol() === colOffset() + colIndex ? 0 : -1) : null"
                      [attr.style]="cellStyle(column)"
                      [lilyDataGridAttrs]="column.cellAttrs?.(ctx)"
                      (dragover)="onFileDragOver(column, $event)"
                      (drop)="onFileDrop(entry, column, $event)"
                    >
                      <ng-container *ngTemplateOutlet="cellBody; context: { entry: entry, column: column, ctx: ctx }" />
                    </td>
                  }
                }
              </tr>
            }
          }
          @if (failed(); as failedTemplate) {
            <tr lily-data-table-row className="data-grid-failed-row">
              <td lily-data-table-td className="data-grid-failed" [attr.colspan]="lastCol() + 1" [attr.role]="isGrid() ? 'gridcell' : 'cell'">
                <div class="data-grid-failed-message" role="alert">
                  <ng-container *ngTemplateOutlet="failedTemplate" />
                </div>
              </td>
            </tr>
          } @else if (pageEntries().length === 0 && empty(); as emptyTemplate) {
            <tr lily-data-table-row className="data-grid-empty-row">
              <td lily-data-table-td className="data-grid-empty" [attr.colspan]="lastCol() + 1" [attr.role]="isGrid() ? 'gridcell' : 'cell'">
                <ng-container *ngTemplateOutlet="emptyTemplate" />
              </td>
            </tr>
          }
        </tbody>
        @if (footer(); as footerTemplate) {
          <tfoot lily-data-table-foot>
            <ng-container *ngTemplateOutlet="footerTemplate; context: { $implicit: footerContext() }" />
          </tfoot>
        }
      </lily-data-table>
    </ng-template>

    <ng-template #cellBody let-entry="entry" let-column="column" let-ctx="ctx">
      @if (isEditingCell(entry, column)) {
        @let editing = editingState()!;
        @if (column.editor === 'person' && column.personEditor) {
          <ng-container *ngTemplateOutlet="column.personEditor; context: { $implicit: personEditorContext(editing, ctx) }" />
        } @else if (column.editor === 'time-zone') {
          <span
            class="data-grid-zoned-editor"
            role="group"
            [attr.aria-label]="labels().cellEditor?.(column.header) ?? column.header"
            (focusout)="onEditorLeave($event)"
          >
            <input
              class="data-grid-cell-editor"
              type="time"
              step="1"
              [attr.aria-label]="labels().cellEditor?.(column.header) ?? column.header"
              [attr.aria-invalid]="editing.error || editing.invalid ? 'true' : null"
              [attr.aria-describedby]="editing.error ? gridId + '-editor-error' : null"
              [readOnly]="!!saving()"
              [lilyValue]="editing.draft"
              (input)="setDraft($event)"
              (keydown)="onEditorKeydown($event)"
            />
            <select
              class="data-grid-cell-editor data-grid-zone-editor"
              [attr.aria-label]="labels().timeZone?.(column.header) ?? column.header"
              [attr.aria-invalid]="editing.error || editing.invalid ? 'true' : null"
              [attr.aria-describedby]="editing.error ? gridId + '-editor-error' : null"
              [attr.aria-disabled]="saving() ? 'true' : null"
              (change)="setZone($event)"
              (keydown)="onEditorKeydown($event)"
            >
              @for (option of column.timeZones ?? []; track option.id) {
                <option [value]="option.id" [disabled]="option.disabled ?? false" [selected]="option.id === editing.zone">{{ option.label }}</option>
              }
            </select>
          </span>
        } @else if (column.editor === 'select') {
          <select
            class="data-grid-cell-editor"
            [attr.aria-label]="labels().cellEditor?.(column.header) ?? column.header"
            [attr.aria-invalid]="editing.error || editing.invalid ? 'true' : null"
            [attr.aria-describedby]="editing.error ? gridId + '-editor-error' : null"
            [attr.aria-disabled]="saving() ? 'true' : null"
            (change)="setDraft($event)"
            (keydown)="onEditorKeydown($event)"
            (blur)="onEditorLeave($event)"
          >
            <option value="" [selected]="editing.draft === ''"></option>
            @for (option of ungroupedOptions(column); track option.id) {
              <option [value]="option.id" [disabled]="option.disabled ?? false" [selected]="option.id === editing.draft">{{ option.label }}</option>
            }
            @for (group of groupsOf(column); track group) {
              <optgroup [label]="group">
                @for (option of optionsInGroup(column, group); track option.id) {
                  <option [value]="option.id" [disabled]="option.disabled ?? false" [selected]="option.id === editing.draft">{{ option.label }}</option>
                }
              </optgroup>
            }
          </select>
        } @else {
          <input
            class="data-grid-cell-editor"
            [type]="column.editor === 'number' ? numberInputType(editing) : column.editor === 'date' ? 'date' : column.editor === 'time' ? 'time' : 'text'"
            [attr.step]="column.editor === 'time' ? 1 : null"
            [attr.inputmode]="column.editor === 'number' ? 'decimal' : null"
            [attr.aria-label]="(column.type === 'formula' ? labels().formulaEditor?.(column.header) : undefined) ?? labels().cellEditor?.(column.header) ?? column.header"
            [attr.aria-invalid]="editing.error || editing.invalid ? 'true' : null"
            [attr.aria-describedby]="editing.error ? gridId + '-editor-error' : null"
            [readOnly]="!!saving()"
            [lilyValue]="editing.draft"
            (input)="setDraft($event)"
            (keydown)="onEditorKeydown($event)"
            (blur)="onEditorLeave($event)"
          />
        }
        @if (editing.error) {
          <span class="data-grid-cell-error" [id]="gridId + '-editor-error'">{{ editing.error }}</span>
        }
      } @else if (column.type === 'radio' && column.editable) {
        <fieldset class="data-grid-radio-group" data-grid-own-group>
          <legend class="data-grid-radio-legend">{{ labels().radioGroup?.(column.header, rowLabelOf(entry)) ?? column.header }}</legend>
          @for (option of column.options ?? []; track option.id) {
            <label class="data-grid-radio-option">
              <input
                type="radio"
                [name]="radioGroupName(gridId, entry.id, column.id)"
                [value]="option.id"
                [checked]="ctx.value === option.id"
                [disabled]="option.disabled ?? false"
                [attr.tabindex]="isGrid() ? -1 : null"
                (change)="onRadioChange($event, entry, column, ctx.value, option.id)"
              />{{ option.label }}</label>
          }
        </fieldset>
      } @else {
        @if (column.cell; as cellTemplate) {
          <ng-container *ngTemplateOutlet="cellTemplate; context: { $implicit: ctx }" />
        } @else if (isMissing(ctx.value) && (column.emptyValue ?? emptyValue())) {
          <ng-container>{{ column.emptyValue ?? emptyValue() }}</ng-container>
        } @else if (column.type === 'person') {
          @let people = peopleIn(ctx.value);
          @if (people.length > 0) {
            @let shown = shownPeople(column, ctx.value);
            <ul class="data-grid-people">
              @for (person of shown; track person.id) {
                <li class="data-grid-person">
                  @if (column.avatar; as avatarTemplate) {
                    <span class="data-grid-avatar" aria-hidden="true"><ng-container *ngTemplateOutlet="avatarTemplate; context: { $implicit: person }" /></span>
                  }
                  <span class="data-grid-person-name">{{ nameOf(person) }}</span>
                </li>
              }
              @if (shown.length < people.length && labels().morePeople; as more) {
                <li class="data-grid-people-more">{{ more(people.length - shown.length) }}</li>
              }
            </ul>
          }
        } @else if (column.type === 'file') {
          @let files = filesIn(ctx.value);
          @if (files.length > 0) {
            <ul class="data-grid-files">
              @for (file of files; track file.id) {
                <li class="data-grid-file">
                  @if (hrefOf(file.href); as fileHref) {
                    <a class="data-grid-link" [href]="fileHref">{{ file.name }}</a>
                  } @else {
                    <span class="data-grid-file-name">{{ file.name }}</span>
                  }
                  @if (file.size !== undefined && column.formatSize; as sizeText) {
                    {{ ' ' }}<span class="data-grid-file-size">{{ column.formatSize(file.size) }}</span>
                  }
                  @if (column.editable && labels().removeFile; as removeLabel) {
                    <button
                      type="button"
                      class="data-grid-file-remove"
                      [attr.tabindex]="isGrid() ? -1 : null"
                      [attr.aria-label]="removeLabel(file.name)"
                      (click)="fileRemove.emit({ rowId: entry.id, row: entry.row, columnId: column.id, fileId: file.id })"
                    ></button>
                  }
                </li>
              }
            </ul>
          }
          @if (column.editable) {
            <input
              type="file"
              class="data-grid-file-input"
              [attr.aria-label]="labels().fileInput?.(column.header, rowLabelOf(entry)) ?? column.header"
              [multiple]="column.multiple !== false"
              [attr.accept]="column.accept ?? null"
              [attr.tabindex]="isGrid() ? -1 : null"
              (change)="onFileInput(entry, column, $event)"
            />
          }
        } @else if (column.type === 'link') {
          @let link = linkIn(ctx.value);
          @if (link) {
            @if (hrefOf(link.href); as href) {
              <a class="data-grid-link" [href]="href" [attr.target]="link.external ? '_blank' : null" [attr.rel]="link.external ? 'noopener noreferrer' : null">{{ link.label ?? link.href }}@if (link.external && labels().opensInNewTab; as newTab) {<span class="data-grid-visually-hidden">&nbsp;{{ newTab(link.label ?? link.href) }}</span>}</a>
            } @else {
              <!-- An address with an unsafe scheme is shown as text, never as a link. -->
              <span class="data-grid-link data-grid-link-unsafe">{{ link.label ?? link.href }}</span>
            }
          }
        } @else if (column.type === 'date' || column.type === 'time') {
          @if (ctx.formatted !== '') {
            <time [attr.datetime]="stringOf(ctx.value)">{{ ctx.formatted }}</time>
          }
        } @else {<ng-container>{{ ctx.formatted }}</ng-container>}
        @if (isEditable(column) && column.type !== 'radio' && labels().editCell; as editLabel) {
          <button
            type="button"
            class="data-grid-edit-button"
            data-grid-own
            [attr.tabindex]="isGrid() ? -1 : null"
            [attr.aria-label]="editLabel(column.header, rowLabelOf(entry))"
            (click)="startEdit(entry, column)"
          ></button>
        }
      }
      @if (isAt(saveError(), entry.id, column.id) && saveError()?.text; as failure) {<span class="data-grid-cell-error">{{ failure }}</span>}
    </ng-template>
  `,
})
export class DataGrid {
    // ---- Inputs ----

    /** Accessible name for the grid, passed through to DataTable. */
    readonly label = input.required<string>();
    /** Optional visible caption. */
    readonly caption = input<string | undefined>(undefined);
    /** Column definitions. */
    readonly columns = input.required<DataGridColumn[]>();
    /** Row data. */
    readonly rows = input.required<DataGridRow[]>();
    /** BCP 47 locale for the typed columns' formatting, collation and the numbers typed into a number editor. Never defaulted: with none, values show as stored. */
    readonly locale = input<string | undefined>(undefined);
    /** The number editor's input type, for the template (P80-T1). */
    protected readonly numberInputType = numberInputType;
    /** What a cell shows when its value is missing (`null`, `undefined` or `""`), for example `"—"`. A column's own `emptyValue` wins. No default: Lily ships no text. The cell always carries `data-empty`, and an export is unaffected. */
    readonly emptyValue = input<string | undefined>(undefined);
    /** In development, log (once per grid) the labels the grid's features call for but `labels` leaves out. Default `true`; it never logs in production. */
    readonly warnMissingLabels = input<boolean>(true);
    /** Where missing values sort: `"last"` (default, in both directions) or `"first"`. */
    readonly nulls = input<"first" | "last">("last");
    /** Make every column movable (Alt+Arrow on its header, or drag it) unless its own `movable` is `false`. Default `false`. */
    readonly movableColumns = input<boolean>(false);
    /** Hides rows for which it returns false (a status or date-range filter). Combines with the text filter; both must pass. */
    readonly rowFilter = input<((row: DataGridRow) => boolean) | undefined>(undefined);
    /** Derives a stable id per row. Defaults to the row's index in `rows`. */
    readonly rowId = input<(row: DataGridRow, index: number) => string>(positionId);
    /** Row selection mode. */
    readonly selectionMode = input<DataGridSelectionMode>("none");
    /** What the select-all checkbox covers: `"all"` (default) is every row the filter leaves, on every page; `"page"` is the rows on this page. */
    readonly selectAllScope = input<"all" | "page">("all");
    /** Rows per page. Unset disables pagination. */
    readonly pageSize = input<number | undefined>(undefined);
    /**
     * Who filters, sorts and pages. `"client"` (default): the grid, over every row in `rows`. `"server"`: your server. The grid shows
     * `rows` as given and in that order; the search, headers and pager only change `filter`, `filterField`, `sort`, `thenBy` and
     * `page`, for you to load by. `rowFilter`, a column's `compare`, `nulls` and `holdOrder` then do nothing, and a selection,
     * footer total or export covers only the rows loaded. Needs a `rowId` that reads a real key (§8.180).
     */
    readonly processing = input<DataGridProcessing>("client");
    /**
     * In server mode, how many rows the server found on every page. It sets the pager and `aria-rowcount`, and says that `rows` is
     * one page. Leave it out when `rows` is everything the server found: the grid then pages them itself.
     */
    readonly totalRows = input<number | undefined>(undefined);
    /** If set, persist column widths / hidden columns / sort to localStorage. */
    readonly storageKey = input<string | undefined>(undefined);
    /** A view saved by another version: return it in today's shape, or null to ignore it (see `ViewStateUpgrade`). */
    readonly storageUpgrade = input<ViewStateUpgrade | undefined>(undefined);
    /**
     * Keep every row where it is while `rows` changes: values change in place, and rows that arrive, would move or no longer pass
     * the filter wait until this is `false` again. A sort or search the person makes still applies at once; a new `rowFilter`
     * waits. Needs a `rowId` that reads a real key. The `pendingRows` output says what is waiting.
     */
    readonly holdOrder = input<boolean>(false);
    /** User-facing strings. */
    readonly labels = input<DataGridLabels>({});
    /** `"grid"` (default): roving-tabindex grid. `"table"`: a plain table with ordinary tab stops. */
    readonly mode = input<"grid" | "table">("grid");
    /** Extra class on each body row. */
    readonly rowClass = input<((row: DataGridRow) => string) | undefined>(undefined);
    /** Extra attributes on each body row. */
    readonly rowAttrs = input<((row: DataGridRow) => Record<string, string>) | undefined>(
        undefined,
    );
    /** Enter on a body cell with no widget, and a click outside any widget, emit `rowActivate` — only when this is true (Angular outputs cannot be tested for a listener). */
    readonly activateRows = input<boolean>(false);
    /** Shown in one row spanning every column when no row is to be shown. */
    readonly empty = input<TemplateRef<void> | undefined>(undefined);
    /**
     * The consumer's words when the rows could not be loaded. They replace every row and `empty`, in one `role="alert"`:
     * a load that failed is never shown as "no rows" (§8.156).
     */
    readonly failed = input<TemplateRef<void> | undefined>(undefined);
    /** Rendered inside a `<tfoot>`: a template receiving `{ columns, rows }` as `$implicit`. */
    readonly footer = input<TemplateRef<{ $implicit: DataGridFooterContext }> | undefined>(
        undefined,
    );
    /** Sets `aria-busy` on the table. */
    readonly busy = input<boolean>(false);
    /** Wrap the table in a scrollable `data-grid-scroll` region. Default true. */
    readonly scroll = input<boolean>(true);
    /** The file name without its extension. Default `"data-grid"`. */
    readonly exportFilename = input<string>("data-grid");
    /** What an export holds: `"view"` (default) is every row the filter leaves; `"selected"` is every selected row and no other, also those the filter hides. */
    readonly exportScope = input<"view" | "selected">("view");
    /** `.xlsx` only: a `formula` column keeps the live expression with the result cached. */
    readonly exportFormulas = input<boolean>(false);
    /** Called with the file before it is saved. Return `false` to keep the grid from saving it. */
    readonly exportHandler = input<((file: DataGridExport) => boolean | void) | undefined>(
        undefined,
    );
    /**
     * Called when a cell edit is committed, after the `cellEdit` output, for a save that can fail. Return a promise: the cell is
     * `aria-busy` and its editor stays open until it settles, and one that rejects keeps the draft and says so (§8.170). Reject
     * with text to give the person your own reason.
     */
    readonly cellEditHandler = input<((edit: DataGridCellEdit) => unknown) | undefined>(undefined);
    /** Called before a copy puts text on the clipboard. Return `false` to take over (nothing is copied). The `copy` output fires first. */
    readonly copyHandler = input<
        ((copy: { text: string; rowCount: number }) => boolean | void) | undefined
    >(undefined);
    /** Renders only the rows in view, in a scroll region of `height` px (needs `scroll`). */
    readonly virtualize = input<
        { rowHeight: number; height: number; overscan?: number } | undefined
    >(undefined);
    /** The rows are part of a set whose size the consumer does not know: `aria-rowcount="-1"` (§8.151). */
    readonly rowCountUnknown = input<boolean>(false);
    /** What the rows are a view of, in your words: the window and order, what is hidden and why, which sources did not answer. Shown above the rows as `.data-grid-coverage` and read as the table's description (§8.152). */
    readonly coverageLabel = input<string>("");
    /** Extra CSS class on the root. */
    readonly className = input<string>("");

    // ---- Two-way models ----

    /** Selected row ids. Two-way bindable: `[(selected)]`. */
    readonly selected = model<string[]>([]);
    /** Text filter. Two-way bindable: `[(filter)]`. */
    readonly filter = model<string>("");
    /** Limits the text filter to one column: a column id, or `""` for every filterable column. Two-way bindable: `[(filterField)]`. */
    readonly filterField = model<string>("");
    /** Further sort keys after `sort`, for ties: Shift+click on another sortable header adds it. Two-way bindable: `[(thenBy)]`. */
    readonly thenBy = model<DataGridSort[]>([]);
    /** Current sort. Two-way bindable: `[(sort)]`. */
    readonly sort = model<DataGridSort>({ columnId: "", direction: "none" });
    /** Column ids in display order. Two-way bindable: `[(columnOrder)]`; columns it does not name follow in their `columns` order. */
    readonly columnOrder = model<string[]>([]);
    /** Current 1-indexed page. Two-way bindable: `[(page)]`. */
    readonly page = model<number>(1);

    // ---- Outputs ----

    readonly cellEdit = output<DataGridCellEdit>();
    readonly filesSelected = output<{
        rowId: string;
        row: DataGridRow;
        columnId: string;
        files: File[];
    }>();
    readonly fileRemove = output<{
        rowId: string;
        row: DataGridRow;
        columnId: string;
        fileId: string;
    }>();
    readonly rowActivate = output<{ row: DataGridRow; id: string }>();
    readonly exportFile = output<DataGridExport>();
    readonly copy = output<{ text: string; rowCount: number }>();
    /** A saved view was found: which parts of it are now in force, and what was left out with the reason. */
    readonly viewRestore = output<ViewStateReport>();
    /** What is waiting behind `holdOrder` changed: how many rows would appear, move and leave. All 0 when the hold ends. */
    readonly pendingRows = output<PendingRows>();

    // ---- State ----

    protected readonly gridId = nextDataGridId();
    protected readonly minColumnWidth = MIN_COLUMN_WIDTH;
    private readonly rootRef = viewChild.required<ElementRef<HTMLDivElement>>("rootEl");

    /** A press on another control of the grid leaves the editor; the edit is saved once its click has arrived (P89-T1f). */
    private readonly press = createEditPress();
    private readonly pressWatch = effect((onCleanup) =>
        onCleanup(this.press.watch(this.rootRef().nativeElement)),
    );
    private readonly scrollRef = viewChild<ElementRef<HTMLDivElement>>("scrollEl");
    private readonly injector = inject(Injector);

    protected readonly statusMessage = signal("");
    protected readonly hiddenColumnIds = signal<ReadonlySet<string>>(new Set());
    private readonly columnWidths = signal<Record<string, number>>({});
    private readonly focusedRow = signal(-1); // -1 = header row
    private readonly focusedCol = signal(0);
    /** The row a Shift range runs from: an id, so sorting or filtering does not move it (P98-T4). */
    private anchorId: string | null = null;
    protected readonly editingState = signal<Editing | null>(null);
    private readonly scrollTop = signal(0);
    protected readonly columnDrag = createGridColumnDrag();

    // ---- Derived data ----

    /** Each column with its type's defaults filled in under its own props. */
    protected readonly resolvedColumns = computed(
        () =>
            this.columns().map((c) =>
                resolveColumn(c, this.locale(), this.rows()),
            ) as DataGridColumn[],
    );
    protected readonly isGrid = computed(() => this.mode() === "grid");
    protected readonly hasSelection = computed(() => this.selectionMode() !== "none");
    protected readonly colOffset = computed(() => (this.hasSelection() ? 1 : 0));

    /** Columns in display order: those named in `columnOrder` first, the rest after in their own order. */
    private readonly orderedColumns = computed(() =>
        orderColumns(this.resolvedColumns(), this.columnOrder()),
    );
    // A hidden column is drawn anyway while nothing on screen could bring it back (P100-T1).
    protected readonly visibleColumns = computed(() =>
        shownColumns(
            this.orderedColumns(),
            this.hiddenColumnIds(),
            !!this.labels().columnVisibility,
        ),
    );
    protected readonly hidableColumns = computed(() =>
        this.resolvedColumns().filter((c) => c.hidable),
    );

    /** The rows are filtered, sorted and paged by the application's server; the grid only asks (P88-T1). */
    private readonly server = computed(() => this.processing() === "server");

    private readonly entries = computed<DataGridEntry[]>(() => {
        const rowId = this.rowId();
        return this.rows().map((row, index) => ({ row, id: rowId(row, index) }));
    });

    /** Each cell's value and formatted text, read once per row object and column (reset when the columns change). */
    private readonly cellCache = computed(() => {
        this.resolvedColumns();
        return new WeakMap<DataGridRow, Map<string, DataGridCellContext>>();
    });

    protected cellFor(column: DataGridColumn, row: DataGridRow): DataGridCellContext {
        const cache = this.cellCache();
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

    /** A missing value: `null`, `undefined` or an empty string. */
    protected readonly isMissing = isMissing;

    /** A column the user can move: its own `movable`, else the grid's `movableColumns`. */
    protected isMovable(column: DataGridColumn): boolean {
        return column.movable ?? this.movableColumns();
    }

    protected readonly filterableColumns = computed(() =>
        this.resolvedColumns().filter((c) => c.filterable !== false),
    );

    /** One folded (lower-case, no diacritics) text per filterable cell, built once per rows/columns change. */
    private readonly searchIndex = computed(() =>
        this.entries().map((entry) =>
            this.filterableColumns().map((column) =>
                foldText(
                    column.filterText
                        ? column.filterText(this.cellFor(column, entry.row).value, entry.row)
                        : this.cellFor(column, entry.row).formatted,
                ),
            ),
        ),
    );

    // Every word of the filter must appear somewhere in the row (any order, any cells), ignoring case and diacritics.
    private readonly filteredEntries = computed(() =>
        this.server()
            ? this.entries()
            : filterRows(this.entries(), {
                  terms: searchTerms(this.filter()),
                  index: () => this.searchIndex(),
                  columnIds: this.filterableColumns().map((c) => c.id),
                  field: this.filterField(),
                  rowFilter: this.rowFilter(),
              }),
    );

    /** The sort keys in order: the primary, then `thenBy`, each with a real column and a direction. */
    private readonly sortKeys = computed(() =>
        resolveSortKeys(this.sort(), this.thenBy(), this.resolvedColumns()),
    );

    private sortRows(list: DataGridEntry[]): DataGridEntry[] {
        if (this.server()) return list;
        return sortEntries(list, this.sortKeys(), {
            read: (column, row) => this.cellFor(column, row).value,
            locale: this.locale(),
            nulls: this.nulls(),
        });
    }
    private readonly liveEntries = computed(() => this.sortRows(this.filteredEntries()));

    // `holdOrder`: the rows stay where they are while their data changes (P100-T4). The held order is remembered from one
    // reading to the next, and is not a signal: it follows the rows, it does not drive them.
    private held: HeldOrder | null = null;
    private readonly shown = computed(() => {
        const next = holdEntries({
            // A server's new order is an answer to what the person asked for, so it is never held back.
            hold: this.holdOrder() && !this.server(),
            key: JSON.stringify([this.sort(), this.thenBy(), this.filter(), this.filterField()]),
            held: this.held,
            live: this.liveEntries(),
            all: this.entries(),
        });
        this.held = next.held;
        return next;
    });
    protected readonly sortedEntries = computed(() => this.shown().entries);

    /** What orders the rows but has no header on screen to say so (P100-T3). */
    protected readonly hiddenSorts = computed(() => {
        const text = this.labels().hiddenSort;
        if (!text) return [];
        return unseenSortKeys(this.sortKeys(), this.visibleColumns()).map((key) => ({
            id: `${this.gridId}-hidden-sort-${key.column.id}`,
            text: text(key.column.header, key.direction),
        }));
    });

    /** The id of the words that say which keys move a column, when there are such words and a column to move (P89-T2). */
    protected readonly moveHintId = computed(() => {
        const visible = this.visibleColumns();
        return this.isGrid() &&
            this.labels().columnMoveHint &&
            visible.length > 1 &&
            visible.some((column) => this.isMovable(column))
            ? `${this.gridId}-column-move-hint`
            : null;
    });
    /** What a header is read with: what its rollup is, and which keys move it. */
    protected headerDescription(column: DataGridColumn): string | null {
        const ids: string[] = [];
        if (column.type === "rollup" && this.labels().rollupDescription)
            ids.push(`${this.gridId}-${column.id}-description`);
        const moveHint = this.moveHintId();
        if (moveHint && this.isMovable(column)) ids.push(moveHint);
        return ids.join(" ") || null;
    }

    protected readonly count = computed(() =>
        rowTotal(this.sortedEntries().length, this.processing(), this.totalRows()),
    );
    private readonly plan = computed(() =>
        pagePlan(this.count().total, this.page(), this.pageSize()),
    );
    protected readonly pageCount = computed(() => this.plan().pageCount);
    protected readonly clampedPage = computed(() => this.plan().page);
    protected readonly pageStart = computed(() => this.plan().start);
    /** Where this page starts in `sortedEntries`: at the first, when the rows are one page already. */
    protected readonly sliceStart = computed(() => (this.count().onePage ? 0 : this.pageStart()));
    protected readonly pageEntries = computed(() => {
        const size = this.pageSize();
        return size && !this.count().onePage
            ? this.sortedEntries().slice(this.sliceStart(), this.sliceStart() + size)
            : this.sortedEntries();
    });
    protected readonly lastCol = computed(
        () => this.colOffset() + this.visibleColumns().length - 1,
    );

    /** A grid whose rows could not be loaded shows none of them, whatever `rows` still holds. */
    private readonly shownRows = computed(() => (this.failed() ? 0 : this.pageEntries().length));

    // The roving position clamped to the cells that exist now.
    private readonly roving = computed(() =>
        clampRoving(this.focusedRow(), this.focusedCol(), this.shownRows(), this.lastCol()),
    );
    protected readonly activeRow = computed(() => this.roving().row);
    protected readonly activeCol = computed(() => this.roving().col);

    protected readonly indexed = computed(
        () => !!this.pageSize() || !!this.virtualize() || this.count().onePage,
    );
    private readonly rowCount = computed(() =>
        this.failed() && (this.rowCountUnknown() || this.indexed())
            ? 1
            : this.rowCountUnknown()
              ? -1
              : this.indexed()
                ? this.count().total + 1
                : undefined,
    );

    protected readonly renderItems = computed(() => {
        const entries = this.pageEntries();
        // Angular tracks both old and new items during reconciliation. An old
        // index can refer to another record or be past the end of the new page.
        return windowItems(
            this.shownRows(),
            () => this.activeRow(),
            () => this.scrollTop(),
            this.virtualize(),
        ).map((item) => {
            if (item.kind === "spacer") return item;
            const entry = entries[item.index];
            return { ...item, entry, key: `row:${entry.id}` };
        });
    });

    protected readonly scrollStyle = computed(() => {
        const v = this.virtualize();
        return v ? `height:${v.height}px;overflow:auto` : null;
    });

    private readonly selectedSet = computed(() => new Set(this.selected()));
    /** The rows the select-all checkbox covers: every page of what the filter leaves, or this page. */
    private readonly selectAllEntries = computed(() =>
        this.selectAllScope() === "page" ? this.pageEntries() : this.sortedEntries(),
    );
    protected readonly selectAllName = computed(() => {
        const name = this.labels().selectAll;
        return (typeof name === "function" ? name(this.selectAllEntries().length) : name) ?? null;
    });
    protected readonly allSelected = computed(
        () =>
            this.selectAllEntries().length > 0 &&
            this.selectAllEntries().every((e) => this.selectedSet().has(e.id)),
    );
    protected readonly someSelected = computed(
        () =>
            !this.allSelected() &&
            this.selectAllEntries().some((e) => this.selectedSet().has(e.id)),
    );

    protected readonly footerContext = computed<DataGridFooterContext>(() => ({
        columns: this.visibleColumns(),
        rows: this.pageEntries().map((e) => e.row),
        allRows: this.sortedEntries().map((e) => e.row),
        aggregate: (columnId, kind) => this.footerAggregate(columnId, kind),
    }));

    /** A reduction of one column over every row that passes the filter (not only the current page), for a footer total. */
    private footerAggregate(columnId: string, kind: DataGridAggregate): unknown {
        const column = this.resolvedColumns().find((c) => c.id === columnId);
        if (!column) return undefined;
        return aggregateValues(
            kind,
            this.sortedEntries().map((e) => defaultAccessor(column, e.row)),
        );
    }

    protected readonly exportColumns = computed(() =>
        this.visibleColumns().filter((c) => c.exportable !== false),
    );
    // "selected" is what the person chose, also when a filter hides some of it (P100-T2).
    protected readonly exportEntries = computed(() =>
        this.exportScope() === "selected"
            ? this.sortRows(this.entries().filter((e) => this.selectedSet().has(e.id)))
            : this.sortedEntries(),
    );
    protected readonly hasExportButtons = computed(() => {
        const l = this.labels();
        return !!(l.exportCsv || l.exportTsv || l.exportExcel || l.copy);
    });

    // The id of the row the roving position is on, so a sort, a filter or new rows keep it on the same record (§8.150).
    private focusedRowId: string | null = null;

    constructor() {
        inject(DestroyRef).onDestroy(this.resize.stop);
        inject(DestroyRef).onDestroy(() => (this.gone = true));
        inject(DestroyRef).onDestroy(this.columnDrag.stop);
        // When the rows on the page change, the roving position follows its record by id; a record that has left the
        // page leaves the position where it is, clamped (§8.150).
        effect(() => {
            const entries = this.pageEntries();
            const id = this.focusedRowId;
            if (id === null) return;
            const index = entries.findIndex((entry) => entry.id === id);
            if (index < 0 || index === untracked(() => this.focusedRow())) return;
            this.focusedRow.set(index);
            // Only when a row holds the focus: typing in the search box also moves rows.
            const active = document.activeElement;
            if (
                this.rootRef().nativeElement.contains(active) &&
                active?.closest(".data-table-body")
            )
                this.focusActiveCell();
        });
        let reportedPending = NOTHING_PENDING;
        effect(() => {
            const { added, moved, leaving } = this.shown().pending;
            const last = reportedPending;
            if (added === last.added && moved === last.moved && leaving === last.leaving) return;
            reportedPending = { added, moved, leaving };
            this.pendingRows.emit(reportedPending);
        });
        effect(() => {
            this.arrived();
            this.totalRows();
            if (this.busy() || this.failed() || !this.awaitingRows) return;
            this.awaitingRows = false;
            untracked(() =>
                this.announce(
                    this.labels().pageStatus?.(
                        this.clampedPage(),
                        this.pageCount(),
                        this.count().total,
                    ),
                ),
            );
        });
        effect(() => {
            if (
                this.server() &&
                this.rowId() === positionId &&
                (this.selectionMode() !== "none" || this.resolvedColumns().some((c) => c.editable))
            )
                warnMissingProp(
                    "DataGrid",
                    "rowId",
                    undefined,
                    'With processing="server", a row\'s position names another record on each page, so a selection or an edit would move to it.',
                );
        });
        // The headless `lily-data-table` root renders a plain <table>: give it the grid's role and counts.
        effect(() => {
            const root = this.rootRef().nativeElement;
            const grid = this.isGrid();
            const description = [
                ...(this.coverageLabel() ? [`${this.gridId}-coverage`] : []),
                ...this.hiddenSorts().map((s) => s.id),
            ].join(" ");
            const count = this.rowCount();
            const busy = this.busy();
            const failed = !!this.failed();
            this.sortedEntries();
            this.pageEntries();
            this.visibleColumns();
            this.scroll();
            afterNextRender(
                () => {
                    const table = root.querySelector<HTMLElement>("table.data-table");
                    if (!table) return;
                    table.setAttribute("role", grid ? "grid" : "table");
                    if (description) table.setAttribute("aria-describedby", description);
                    else table.removeAttribute("aria-describedby");
                    if (grid && count !== undefined)
                        table.setAttribute("aria-rowcount", String(count));
                    else table.removeAttribute("aria-rowcount");
                    if (busy) table.setAttribute("aria-busy", "true");
                    else table.removeAttribute("aria-busy");
                    table.toggleAttribute("data-failed", failed);
                },
                { injector: this.injector },
            );
        });

        // What the grid renders, as far as labels go, so a missing one can be named in development.
        const reportedLabels = new Set<string>();
        effect(() => {
            const labels = this.labels();
            const columns = this.resolvedColumns();
            const features: LabelFeatures = {
                selection: this.selectionMode() !== "none",
                pagination: !!this.pageSize(),
                hidableColumns: columns.some((c) => c.hidable),
                hiddenSort: columns.some((c) => c.hidable && c.sortable),
                resizableColumns: columns.some((c) => c.resizable),
                editing: columns.some((c) => c.editable),
                sorting: columns.some((c) => c.sortable),
                search: !!labels.search,
                exporting: !!(
                    labels.exportCsv ||
                    labels.exportTsv ||
                    labels.exportExcel ||
                    labels.copy
                ),
            };
            const warn = this.warnMissingLabels();
            const env = (globalThis as { process?: { env?: Record<string, string | undefined> } })
                .process?.env;
            if (!warn || env?.["NODE_ENV"] === "production") return;
            const fresh = missingLabels(features, labels as Record<string, unknown>).filter(
                (m) => !reportedLabels.has(m.key),
            );
            if (fresh.length === 0) return;
            for (const m of fresh) reportedLabels.add(m.key);
            const controls = fresh.filter((m) => m.kind === "control").map((m) => m.key);
            const announcements = fresh.filter((m) => m.kind === "announcement").map((m) => m.key);
            console.warn(
                `[data-grid] "${this.label()}": labels left out — ` +
                    [
                        controls.length ? `controls with no name: ${controls.join(", ")}` : "",
                        announcements.length
                            ? `silent announcements: ${announcements.join(", ")}`
                            : "",
                    ]
                        .filter(Boolean)
                        .join("; "),
            );
        });

        // Widgets in body cells are not tab stops, so Tab leaves the grid in one step. Re-run whenever what is on screen changes.
        effect(() => {
            this.pageEntries();
            this.visibleColumns();
            this.isGrid();
            this.scrollTop();
            this.editingState();
            afterNextRender(() => this.normaliseCells(), { injector: this.injector });
        });

        // Persistence (view state only: widths, hidden columns, sort — never rows/selection).
        let restoredKey: string | undefined; // the key whose view is on screen, so a new key's view is loaded too (P98-T16)
        effect(() => {
            const key = this.storageKey();
            if (key === restoredKey) return;
            restoredKey = key;
            if (key) untracked(() => this.restoreView(key));
        });
        effect(() => {
            const key = this.storageKey();
            const snapshot = {
                columnWidths: this.columnWidths(),
                hiddenColumnIds: [...this.hiddenColumnIds()],
                sort: this.sort(),
                columnOrder: this.columnOrder(),
            };
            if (key) saveViewState(key, snapshot);
        });
    }

    // ---- Announcements ----

    private announce(message: string | undefined): void {
        if (message) this.statusMessage.set(message);
    }

    // ---- Sorting ----

    protected ariaSortFor(column: DataGridColumn): DataGridSortDirection | null {
        if (!column.sortable) return null;
        if (this.sort().columnId === column.id) return this.sort().direction;
        return this.thenBy().find((k) => k.columnId === column.id)?.direction ?? "none";
    }

    /** 1 for the primary key, 2… for `thenBy`, only while more than one key is in force. */
    protected sortOrderFor(column: DataGridColumn): number | null {
        const keys = this.sortKeys();
        if (keys.length < 2) return null;
        const at = keys.findIndex((k) => k.column.id === column.id);
        return at === -1 ? null : at + 1;
    }

    protected toggleSort(column: DataGridColumn, additive = false): void {
        if (!column.sortable) return;
        const next = nextSort(this.sort(), this.thenBy(), column.id, additive);
        if (next.kind === "then") {
            this.thenBy.set(next.thenBy);
            this.announce(this.labels().sortAnnouncement?.(column.header, next.direction));
            return;
        }
        if (next.clearsThenBy) this.thenBy.set([]);
        this.sort.set(next.sort);
        this.announce(this.labels().sortAnnouncement?.(column.header, next.sort.direction));
    }

    // ---- Filtering ----

    /** A search was asked of the server, whose rows are not here yet, so nothing true can be said of it. */
    private awaitingRows = false;

    /** Say what the search found: at once, or in server mode when the rows arrive (§8.182). */
    private announceFilter(): void {
        if (this.server()) this.awaitingRows = true;
        else
            this.announce(
                this.labels().filterAnnouncement?.(
                    this.filteredEntries().length,
                    this.rows().length,
                ),
            );
    }

    /** New rows are known by their ids: an application may well build a new array of the same rows each time it draws. */
    private readonly arrived = computed(() =>
        this.server() ? JSON.stringify(this.entries().map((entry) => entry.id)) : "",
    );

    protected setFilter(value: string): void {
        this.filter.set(value);
        this.page.set(1);
        this.announceFilter();
    }

    /** Escape in the search field clears it. */
    protected onFilterKeydown(event: Event): void {
        const e = event as KeyboardEvent;
        if (e.key === "Escape" && this.filter() !== "") {
            e.preventDefault();
            this.setFilter("");
        }
    }

    protected onFilterFieldChange(event: Event): void {
        this.filterField.set((event.target as HTMLSelectElement).value);
        this.page.set(1);
        this.announceFilter();
    }

    // ---- Selection ----

    protected isSelected(id: string): boolean {
        return this.selectedSet().has(id);
    }

    private setSelected(next: string[]): void {
        this.selected.set(next);
        this.announce(
            this.labels().selectionAnnouncement?.(
                next.length,
                hiddenSelectionCount(
                    next,
                    this.entries().map((e) => e.id),
                    this.sortedEntries().map((e) => e.id),
                ),
            ),
        );
    }

    protected onRowSelectClick(index: number, event: Event): void {
        const e = event as MouseEvent;
        this.toggleRow(index, e);
    }

    /** `index` is the row's position in the sorted entries: `sliceStart` plus its place on the page. */
    private toggleRow(
        index: number,
        event?: { shiftKey?: boolean; ctrlKey?: boolean; metaKey?: boolean },
    ): void {
        const next = nextSelection({
            mode: this.selectionMode(),
            selected: this.selected(),
            ids: this.sortedEntries().map((e) => e.id),
            index,
            anchorId: this.anchorId,
            shift: event?.shiftKey,
            ctrl: event?.ctrlKey,
            meta: event?.metaKey,
        });
        if (next) this.setSelected(next);
        this.anchorId = this.sortedEntries()[index].id;
    }

    protected toggleSelectAll(): void {
        this.setSelected(
            nextSelectAll(
                this.selected(),
                this.selectAllEntries().map((e) => e.id),
            ),
        );
    }

    // ---- Column resize ----

    protected widthFor(column: DataGridColumn): number | undefined {
        return this.columnWidths()[column.id] ?? column.width;
    }

    /** Inline style of a column's cells: its width, and its alignment where one is set. */
    protected cellStyle(column: DataGridColumn): string | null {
        const parts: string[] = [];
        const width = this.widthFor(column);
        if (width) parts.push(`width:${width}px`);
        // A width is only a wish to the browser, which squeezes a table whose columns do not all fit. One the person chose is kept.
        if (this.columnWidths()[column.id]) parts.push(`min-width:${width}px`);
        if (column.align) parts.push(`text-align:${column.align}`);
        // A pinned column's distance from its edge: the widths of the pinned columns before it (start) or after it (end), once all are known.
        const offset = pinnedOffset(this.visibleColumns(), column, (c) => this.widthFor(c));
        if (offset !== undefined) parts.push(`--data-grid-pinned-offset:${offset}px`);
        return parts.length > 0 ? parts.join(";") : null;
    }

    private setWidth(column: DataGridColumn, width: number): void {
        this.columnWidths.update((current) => ({
            ...current,
            [column.id]: clampWidth(width, MIN_COLUMN_WIDTH),
        }));
    }

    protected onResizeKeydown(column: DataGridColumn, event: Event): void {
        resizeByKey(event as KeyboardEvent, this.widthFor(column), (width) =>
            this.setWidth(column, width),
        );
    }

    private readonly resize = createGridResize();

    protected onResizePointerDown(column: DataGridColumn, event: Event): void {
        this.resize.start(
            event as PointerEvent,
            event.currentTarget as HTMLElement,
            this.widthFor(column),
            (width) => this.setWidth(column, width),
        );
    }

    // ---- Column visibility, pagination ----

    protected toggleColumnVisibility(columnId: string): void {
        this.hiddenColumnIds.update((current) => toggled(current, columnId));
    }

    protected goToPage(next: number): void {
        const target = Math.min(Math.max(next, 1), this.pageCount());
        if (target === this.clampedPage()) return;
        this.page.set(target);
        this.announce(this.labels().pageAnnouncement?.(target, this.pageCount()));
    }

    // ---- Column reorder ----

    /** Move `columnId` to sit at `toVisibleIndex` among the visible columns. Returns whether it moved. */
    private moveColumn(columnId: string, toVisibleIndex: number): boolean {
        const moved = moveColumnOrder(
            this.visibleColumns().map((c) => c.id),
            this.orderedColumns().map((c) => c.id),
            columnId,
            toVisibleIndex,
        );
        if (!moved) return false;
        this.columnOrder.set(moved.order);
        const column = this.resolvedColumns().find((c) => c.id === columnId)!;
        this.announce(
            this.labels().columnMoveAnnouncement?.(column.header, moved.to + 1, moved.count),
        );
        return true;
    }

    protected onHeaderDragStart(column: DataGridColumn, event: Event): void {
        this.columnDrag.start(column.id, event as DragEvent, event.currentTarget as HTMLElement);
    }

    protected onHeaderDrop(targetId: string, event: Event): void {
        const id = this.columnDrag.drop(event);
        if (id === undefined || id === targetId) return;
        const to = this.visibleColumns().findIndex((c) => c.id === targetId);
        if (to >= 0) this.moveColumn(id, to);
    }

    // ---- Windowing ----

    protected onScroll(event: Event): void {
        if (this.virtualize()) this.scrollTop.set((event.currentTarget as HTMLElement).scrollTop);
    }

    /** Bring a body row into the scroll region. */
    private revealRow(index: number): void {
        const v = this.virtualize();
        if (!v || index < 0) return;
        const current = this.scrollTop();
        const next = scrollToReveal(index, current, v);
        if (next === current) return;
        this.scrollTop.set(next);
        const el = this.scrollRef()?.nativeElement;
        if (el) el.scrollTop = next;
    }

    // ---- Focus ----

    private focusActiveCell(): void {
        afterNextRender(
            () => {
                this.rootRef()
                    .nativeElement.querySelector<HTMLElement>(
                        '.data-table-th[tabindex="0"], .data-table-td[tabindex="0"]',
                    )
                    ?.focus({ preventScroll: true });
            },
            { injector: this.injector },
        );
    }

    private moveFocus(row: number, col: number): void {
        const nextRow = Math.min(Math.max(row, -1), this.pageEntries().length - 1);
        this.focusedRow.set(nextRow);
        this.focusedRowId = nextRow >= 0 ? (this.pageEntries()[nextRow]?.id ?? null) : null;
        this.focusedCol.set(Math.min(Math.max(col, 0), this.lastCol()));
        this.revealRow(nextRow);
        this.focusActiveCell();
    }

    // ---- Export ----

    private buildExportTable(format: ExportFormat) {
        return buildExportRows<DataGridRow, DataGridColumn>({
            columns: this.exportColumns(),
            rows: this.exportEntries().map((entry) => entry.row),
            formulas: format === "xlsx" && this.exportFormulas(),
            utcHeader: this.labels().exportUtcHeader,
            read: (column, row) => this.cellFor(column, row).value,
            text: (column, row) => this.cellFor(column, row).formatted,
        });
    }

    /** Copy the export (what a download would hold) to the clipboard as tab-separated text. `copyHandler` may return false to take over. */
    protected async runCopy(): Promise<void> {
        const table = this.buildExportTable("tsv");
        const text = toClipboardText(table);
        const copied = { text, rowCount: table.rows.length };
        this.copy.emit(copied);
        if (this.copyHandler()?.(copied) === false) return;
        const ok = await copyToClipboard(text);
        this.announce(
            ok ? this.labels().copyAnnouncement?.(table.rows.length) : this.labels().copyFailed,
        );
    }

    protected runExport(format: ExportFormat): void {
        const table = this.buildExportTable(format);
        const rows = table.rows;
        const name = this.exportFilename();
        const filename = exportFilename(name, format);
        const blob = exportBlob(table, format, { sheetName: name });
        const file: DataGridExport = { format, filename, rowCount: rows.length, blob };
        this.exportFile.emit(file);
        if (this.exportHandler()?.(file) === false) return;
        downloadBlob(blob, filename);
        this.announce(this.labels().exportAnnouncement?.(format, rows.length, filename));
    }

    // ---- Files ----

    /** Files dropped on an editable file cell: the same report as the file input. The grid uploads nothing. */
    protected onFileDragOver(column: DataGridColumn, event: Event): void {
        if (column.type !== "file" || !column.editable) return;
        if (Array.from((event as DragEvent).dataTransfer?.types ?? []).includes("Files"))
            event.preventDefault();
    }

    protected onFileDrop(entry: DataGridEntry, column: DataGridColumn, event: Event): void {
        if (column.type !== "file" || !column.editable) return;
        const dropped = Array.from((event as DragEvent).dataTransfer?.files ?? []);
        if (dropped.length === 0) return;
        event.preventDefault();
        const files = column.multiple === false ? dropped.slice(0, 1) : dropped;
        this.filesSelected.emit({ rowId: entry.id, row: entry.row, columnId: column.id, files });
    }

    protected onFileInput(entry: DataGridEntry, column: DataGridColumn, event: Event): void {
        const input = event.target as HTMLInputElement;
        const chosen = Array.from(input.files ?? []);
        if (chosen.length > 0)
            this.filesSelected.emit({
                rowId: entry.id,
                row: entry.row,
                columnId: column.id,
                files: chosen,
            });
        input.value = "";
    }

    // ---- Cell editing ----

    /** Which cells the grid's edit model can edit; the template asks too. */
    protected readonly isEditable = isEditableColumn;
    protected readonly radioGroupName = radioGroupName;
    protected onRadioChange(
        event: Event,
        entry: DataGridEntry,
        column: DataGridColumn,
        previous: unknown,
        id: string,
    ): void {
        chooseRadio(event.currentTarget as HTMLInputElement, previous, () =>
            this.commitValue(entry, column, id),
        );
    }

    protected isEditingCell(entry: DataGridEntry, column: DataGridColumn): boolean {
        return this.isAt(this.editingState(), entry.id, column.id);
    }

    protected startEdit(entry: DataGridEntry, column: DataGridColumn, typed?: string): void {
        if (!usesCellEditor(column) || this.waitsForSave()) return;
        this.saveError.set(null);
        this.editingState.set({
            rowId: entry.id,
            columnId: column.id,
            ...beginEdit(column, heldValue(column, entry.row, defaultAccessor), this.locale()),
            ...(typed !== undefined ? { draft: typed } : {}),
        });
        afterNextRender(
            () => {
                const editor = this.rootRef().nativeElement.querySelector<
                    HTMLInputElement | HTMLSelectElement
                >(".data-grid-cell-editor");
                editor?.focus();
                // Opened by typing (`editOnType`): the caret goes after the typed key instead of selecting it.
                if (
                    typed !== undefined &&
                    editor instanceof HTMLInputElement &&
                    editor.type === "text"
                ) {
                    editor.setSelectionRange(editor.value.length, editor.value.length);
                } else if (editor instanceof HTMLInputElement && editor.type === "text")
                    editor.select();
            },
            { injector: this.injector },
        );
    }

    // One save at a time, so its answer always has a cell to go back to (§8.170).
    /** Set when the grid is destroyed, so the answer to a save no longer reaches it. */
    private gone = false;
    protected readonly saving = signal<SaveAt | null>(null);
    protected readonly saveError = signal<SaveAt | null>(null);

    protected isAt(at: SaveAt | Editing | null, rowId: string, columnId: string): boolean {
        return at?.rowId === rowId && at.columnId === columnId;
    }

    /** Whether an edit has to wait for the save under way; says which one it waits for. */
    private waitsForSave(): boolean {
        const at = this.saving();
        if (!at) return false;
        const column = this.resolvedColumns().find((c) => c.id === at.columnId);
        if (column) this.announce(this.labels().savingEdit?.(column.header));
        return true;
    }

    /**
     * Reports an edit: `cellEdit`, then `cellEditHandler`. `saved` runs once it is certain: at once, or when the promise the handler returned resolves.
     * Until then the cell is busy, and a rejection keeps the draft and says so. Returns whether it is certain already.
     */
    private report(edit: DataGridCellEdit, column: DataGridColumn, saved: () => void): boolean {
        const at = { rowId: edit.rowId, columnId: edit.columnId };
        this.saveError.set(null);
        // Set before the call: whatever it does (a dialog that takes the focus, say) must not commit the edit again.
        this.saving.set(at);
        let result: unknown;
        try {
            this.cellEdit.emit(edit);
            result = this.cellEditHandler()?.(edit);
        } finally {
            if (!isPendingSave(result)) this.saving.set(null);
        }
        if (!isPendingSave(result)) {
            saved();
            return true;
        }
        // Cleared first, so the same failure twice is announced twice.
        this.statusMessage.set(this.labels().savingEdit?.(column.header) ?? "");
        const settle = (finish: () => void): void => {
            if (this.gone) return; // the grid is gone
            const inEditor = !!this.rootRef()
                .nativeElement.querySelector("[data-editing]")
                ?.contains(document.activeElement);
            this.saving.set(null);
            finish();
            if (inEditor && !this.editingState()) this.focusActiveCell();
        };
        result.then(
            () => settle(saved),
            (reason: unknown) => settle(() => this.refuseSave(at, column, reason)),
        );
        return false;
    }

    private refuseSave(at: SaveAt, column: DataGridColumn, reason: unknown): void {
        const text = saveErrorText(reason, this.labels().saveFailed?.(column.header));
        const current = this.editingState();
        if (current && this.isAt(current, at.rowId, at.columnId))
            this.editingState.set({ ...current, error: text || undefined, invalid: true });
        else this.saveError.set({ ...at, text });
        this.announce(
            text === reason ? (this.labels().editError?.(column.header, text) ?? text) : text,
        );
        warnMissingProp(
            "DataGrid",
            "labels.saveFailed",
            text,
            "A save failed and nothing says so.",
        );
    }

    /** Accepted cell edits, for Ctrl/Cmd+Z. The consumer owns the data, so an undo is reported through the `cellEdit` output like any edit. */
    private history: EditHistory = EMPTY_HISTORY;

    /** Put an earlier cell value back, or re-apply it, through `cellEdit`. */
    private stepHistory(direction: "undo" | "redo"): void {
        if (this.waitsForSave()) return;
        // Never over a later change (P80-T2): the cell must still hold what the step left, and its column still be
        // editable (P98-T5), or the step is dropped.
        const stack = direction === "undo" ? this.history.undo : this.history.redo;
        const top = stack[stack.length - 1];
        if (!top) return;
        const entry = this.entries().find((e) => e.id === top.ownerId);
        const column = this.resolvedColumns().find((c) => c.id === top.fieldId);
        const now =
            entry && column
                ? {
                      current: heldValue(column, entry.row, defaultAccessor),
                      equals: isEditableColumn(column) ? sameValue : () => false,
                  }
                : undefined;
        const step =
            direction === "undo" ? undoEdit(this.history, now) : redoEdit(this.history, now);
        if (step.skipped) {
            this.history = step.history;
            if (column) this.announce(this.labels().undoSkipped?.(column.header));
            return;
        }
        if (!step.record || !entry || !column) return;
        const { value, previous } = step.record;
        const restored = direction === "undo" ? previous : value;
        const replaced = direction === "undo" ? value : previous;
        this.report(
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
                this.history = step.history;
                const text = column.format
                    ? column.format(restored, entry.row)
                    : String(restored ?? "");
                this.announce(
                    (direction === "undo"
                        ? this.labels().undoAnnouncement
                        : this.labels().redoAnnouncement)?.(column.header, text),
                );
            },
        );
    }

    /** Validate and report one new value for a cell. Returns false (and keeps editing, if the editor is open) when it is refused or still being saved. */
    protected commitValue(entry: DataGridEntry, column: DataGridColumn, value: unknown): boolean {
        if (this.waitsForSave()) return false;
        // A half-filled number or date reads as blank: it is refused, never saved over the value.
        const open = this.editingState();
        const half =
            open?.rowId === entry.id &&
            open.columnId === column.id &&
            isHalfFilled(this.rootRef().nativeElement);
        const message = half ? undefined : column.validate?.(value, entry.row);
        const previous = heldValue(column, entry.row, defaultAccessor);
        const invalidType = isInvalidEdit(column, value, previous);
        if (half || message || invalidType) {
            const text =
                message ?? this.labels().invalidValue?.(column.header, column.type ?? "") ?? "";
            const current = this.editingState();
            if (current)
                this.editingState.set({ ...current, error: text || undefined, invalid: true });
            this.announce(this.labels().editError?.(column.header, text));
            return false;
        }
        if (sameValue(value, previous)) {
            this.editingState.set(null);
            return true;
        }
        return this.report(
            { rowId: entry.id, row: entry.row, columnId: column.id, value, previous },
            column,
            () => {
                this.editingState.set(null);
                this.history = recordEdit(this.history, {
                    ownerId: entry.id,
                    fieldId: column.id,
                    value,
                    previous,
                });
                this.announce(
                    this.labels().editAnnouncement?.(
                        column.header,
                        column.format ? column.format(value, entry.row) : String(value ?? ""),
                    ),
                );
            },
        );
    }

    private commitEdit(choice?: { value: unknown }, refocus = true): void {
        const current = this.editingState();
        if (!current) return;
        const entry = this.entries().find((e) => e.id === current.rowId);
        const column = this.resolvedColumns().find((c) => c.id === current.columnId);
        if (!entry || !column) {
            this.editingState.set(null);
            return;
        }
        if (!usesCellEditor(column)) {
            this.cancelEdit(false, refocus);
            return;
        }
        const original = heldValue(column, entry.row, defaultAccessor);
        if (!current.matchesOriginal(original)) {
            this.cancelEdit(true, refocus);
            return;
        }
        const value = choice ? choice.value : parseEdit(column, entry.row, current, original);
        if (this.commitValue(entry, column, value) && refocus) this.focusActiveCell();
    }

    private cancelEdit(conflict = false, refocus = true): void {
        const current = this.editingState();
        // A save under way cannot be called back, so its editor waits for the answer.
        if (!current || this.waitsForSave()) return;
        this.editingState.set(null);
        const column = this.resolvedColumns().find((c) => c.id === current.columnId);
        if (column)
            this.announce(
                (conflict ? this.labels().editConflict?.(column.header) : undefined) ??
                    this.labels().editCancelAnnouncement?.(column.header),
            );
        if (refocus) this.focusActiveCell();
    }

    protected onEditorKeydown(event: Event): void {
        const e = event as KeyboardEvent;
        // The editor owns its keys; none may reach the grid's own handler.
        e.stopPropagation();
        // While an input method is composing, Enter picks the candidate and Escape cancels the composition:
        // neither commits nor cancels the edit. Some browsers report the confirming Enter with `isComposing`
        // already false, but keyCode 229.
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === "Enter") {
            e.preventDefault();
            this.commitEdit();
        } else if (e.key === "Escape") {
            e.preventDefault();
            this.cancelEdit();
        }
    }

    /** The person has left the editor: the edit is saved, and the focus stays where they went. When another window took it, it goes to the cell. */
    protected onEditorLeave(blur: Event): void {
        const event = blur as FocusEvent;
        const to = event.relatedTarget as Node | null;
        const session = this.editingState()?.session;
        // The time-zone editor is two controls: moving between them is not leaving.
        if (!session || (event.currentTarget as HTMLElement).contains(to)) return;
        const refocus = !to && document.activeElement === event.target;
        this.press.left(() => {
            if (this.editingState()?.session === session) this.commitEdit(undefined, refocus);
        });
    }

    protected setDraft(event: Event): void {
        const current = this.editingState();
        // A select has no read-only state, so a choice made during a save is put back.
        if (current && this.saving())
            (event.target as HTMLInputElement | HTMLSelectElement).value = current.draft;
        else if (current)
            this.editingState.set({
                ...current,
                draft: (event.target as HTMLInputElement | HTMLSelectElement).value,
                error: undefined,
                invalid: false,
            });
    }

    protected setZone(event: Event): void {
        const current = this.editingState();
        if (current && this.saving())
            (event.target as HTMLSelectElement).value = current.zone ?? "";
        else if (current)
            this.editingState.set({
                ...current,
                zone: (event.target as HTMLSelectElement).value,
                error: undefined,
                invalid: false,
            });
    }

    protected personEditorContext(
        editing: Editing,
        ctx: DataGridCellContext,
    ): DataGridPersonEditorContext {
        return {
            value: ctx.value,
            ...personActions(
                editing.session,
                () => this.editingState(),
                (choice) => this.commitEdit(choice),
                () => this.cancelEdit(),
            ),
        };
    }

    // ---- Keyboard (WAI-ARIA APG Grid pattern) ----

    private activateFocusedCell(): void {
        if (this.activeCol() === 0 && this.hasSelection()) {
            if (this.activeRow() === -1) {
                if (this.selectionMode() === "multiple") this.toggleSelectAll();
            } else {
                this.toggleRow(this.sliceStart() + this.activeRow());
            }
            return;
        }
        const column = this.visibleColumns()[this.activeCol() - this.colOffset()];
        if (!column) return;
        if (this.activeRow() === -1) this.toggleSort(column);
    }

    /** Widgets in body cells are not tab stops, so Tab leaves the grid in one step. */
    private normaliseCells(): void {
        if (this.isGrid()) normaliseWidgets(this.rootRef().nativeElement);
    }

    /** Pointer or programmatic focus on a cell moves the roving position to it. */
    protected onGridFocusin(event: Event): void {
        if (!this.isGrid()) return;
        const target = event.target as HTMLElement;
        const cell = target.closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        this.focusedRow.set(Number(cell.dataset["row"]));
        const focusedIndex = Number(cell.dataset["row"]);
        this.focusedRowId =
            focusedIndex >= 0 ? (this.pageEntries()[focusedIndex]?.id ?? null) : null;
        this.focusedCol.set(Number(cell.dataset["col"]));
        // Focus arriving on a widget (a click, or Tab inside the cell) makes the cell's widgets tab stops.
        if (
            target !== cell &&
            !target.closest("[data-grid-own]") &&
            cell.closest(".data-table-body")
        ) {
            markEntered(cell);
        }
    }

    protected onGridFocusout(event: Event): void {
        if (!this.isGrid()) return;
        const e = event as FocusEvent;
        const cell = (e.target as HTMLElement).closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        const next = e.relatedTarget as Node | null;
        if (next && cell.contains(next)) return;
        leaveCell(cell);
    }

    /** A click on a body cell, outside any widget, activates its row. */
    protected onGridClick(event: Event): void {
        if (!this.activateRows()) return;
        const target = event.target as HTMLElement;
        const cell = target.closest<HTMLElement>("[data-row][data-col]");
        if (!cell || cell.closest(".data-table-head")) return;
        if (target.closest(WIDGET_SELECTOR) || target.closest("[data-grid-own]")) return;
        const entry = this.pageEntries()[Number(cell.dataset["row"])];
        if (entry) this.rowActivate.emit({ row: entry.row, id: entry.id });
    }

    /** A double click on an editable body cell starts editing it. */
    protected onGridDblclick(event: Event): void {
        const target = event.target as HTMLElement;
        const cell = target.closest<HTMLElement>("[data-row][data-col]");
        if (
            !cell ||
            cell.closest(".data-table-head") ||
            target.closest("input, button, select, textarea")
        )
            return;
        const entry = this.pageEntries()[Number(cell.dataset["row"])];
        const column = this.visibleColumns()[Number(cell.dataset["col"]) - this.colOffset()];
        if (entry && column && usesCellEditor(column)) this.startEdit(entry, column);
    }

    private typeahead: TypeaheadState = { prefix: "", at: 0 };

    protected onGridKeydown(event: Event): void {
        if (!this.isGrid()) return;
        const e = event as KeyboardEvent;
        const target = e.target as HTMLElement;
        const cell = target.closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        // A key pressed on a widget inside a cell belongs to the widget: the caret moves in a field, a select
        // opens, a link follows. Only Escape is the grid's, and it hands focus back to the cell.
        if (target !== cell && !target.closest("[data-grid-own]")) {
            if (e.key === "Escape") {
                e.preventDefault();
                leaveCell(cell);
                cell.focus({ preventScroll: true });
            }
            return;
        }
        const activeRow = this.activeRow();
        const activeCol = this.activeCol();
        const colOffset = this.colOffset();
        // In a right-to-left layout the horizontal arrows swap: ArrowLeft goes to the next cell (`key` is the logical key).
        const key = logicalKey(e.key, isRtl(cell));
        if (e.altKey && activeRow === -1 && (key === "ArrowRight" || key === "ArrowLeft")) {
            const column = this.visibleColumns()[activeCol - colOffset];
            if (column && this.isMovable(column)) {
                e.preventDefault();
                const delta = key === "ArrowRight" ? 1 : -1;
                if (this.moveColumn(column.id, activeCol - colOffset + delta))
                    this.moveFocus(-1, activeCol + delta);
                else this.announce(this.labels().columnMoveBlocked?.(column.header));
                return;
            }
        }
        const historyAction =
            target === cell && this.resolvedColumns().some((c) => c.editable)
                ? historyKey(e)
                : null;
        if (historyAction) {
            e.preventDefault();
            this.stepHistory(historyAction);
            return;
        }
        // `editOnType` (P80-T3): a printable key opens the editor with that key as the draft, and a key an input method is
        // composing opens it empty and is left to the input method, so the composition lands in the field.
        if (target === cell && cell.closest(".data-table-body")) {
            const entry = this.pageEntries()[Number(cell.dataset["row"])];
            const column = this.visibleColumns()[Number(cell.dataset["col"]) - colOffset];
            const composing = e.isComposing || e.key === "Process";
            if (
                entry &&
                column?.editOnType &&
                usesCellEditor(column) &&
                (column.editor ?? "text") === "text" &&
                (composing || isTypeaheadKey(e))
            ) {
                if (!composing) e.preventDefault();
                this.startEdit(entry, column, composing ? "" : e.key);
                return;
            }
        }
        // Type-ahead in the focused column: letters typed in quick succession move to the next row whose cell text starts with them.
        if (isTypeaheadKey(e) && target === cell && activeRow >= 0) {
            const column = this.visibleColumns()[activeCol - colOffset];
            if (column) {
                const state = nextTypeaheadState(this.typeahead, e.key, Date.now(), 700);
                const hit = findTypeaheadMatch(
                    this.pageEntries().map((entry) => this.cellFor(column, entry.row).formatted),
                    activeRow,
                    state.prefix,
                );
                if (hit !== -1) {
                    this.typeahead = state;
                    e.preventDefault();
                    this.moveFocus(hit, activeCol);
                    return;
                }
            }
        }
        const move = gridMove(
            e,
            { row: activeRow, col: activeCol },
            {
                firstRow: -1,
                lastRow: this.pageEntries().length - 1,
                lastCol: this.lastCol(),
                pageStep: this.pageSize() ?? 10,
                rtl: isRtl(cell),
            },
        );
        if (move) {
            e.preventDefault();
            this.moveFocus(move.row, move.col);
            return;
        }
        switch (key) {
            case "F2": {
                const entry = this.pageEntries()[Number(cell.dataset["row"])];
                const column = this.visibleColumns()[Number(cell.dataset["col"]) - colOffset];
                if (target === cell && entry && column && usesCellEditor(column)) {
                    e.preventDefault();
                    this.startEdit(entry, column);
                }
                break;
            }
            case "Enter":
            case " ":
                e.preventDefault();
                if (e.key === "Enter" && target === cell && cell.closest(".data-table-body")) {
                    const entry = this.pageEntries()[Number(cell.dataset["row"])];
                    const column = this.visibleColumns()[Number(cell.dataset["col"]) - colOffset];
                    if (entry && column && usesCellEditor(column)) {
                        this.startEdit(entry, column);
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
                    if (e.key === "Enter" && this.activateRows()) {
                        const entry = this.pageEntries()[Number(cell.dataset["row"])];
                        if (entry) this.rowActivate.emit({ row: entry.row, id: entry.id });
                        break;
                    }
                }
                this.activateFocusedCell();
                break;
        }
    }

    // ---- Persistence ----

    private restoreView(key: string): void {
        const restored = restoreViewState<DataGridSort>(key, {
            ...viewStateColumns(this.columns(), !!this.labels().columnVisibility),
            upgrade: this.storageUpgrade(),
        });
        if (!restored) return;
        this.viewRestore.emit(restored.report);
        const saved = restored.view;
        if (!saved) return;
        if (saved.columnWidths) this.columnWidths.set(saved.columnWidths);
        if (saved.hiddenColumnIds) this.hiddenColumnIds.set(new Set(saved.hiddenColumnIds));
        if (saved.sort) this.sort.set(saved.sort);
        if (saved.columnOrder) this.columnOrder.set(saved.columnOrder);
    }

    // ---- Template helpers ----

    protected rowLabelOf(entry: DataGridEntry): string {
        const first = this.visibleColumns()[0];
        return first ? this.cellFor(first, entry.row).formatted : entry.id;
    }

    protected cellClassOf(column: DataGridColumn, ctx: DataGridCellContext): string {
        const extra =
            typeof column.cellClass === "function" ? column.cellClass(ctx) : column.cellClass;
        return extra ?? "";
    }

    protected peopleIn(value: unknown): DataGridPerson[] {
        return peopleOf(value);
    }

    protected shownPeople(column: DataGridColumn, value: unknown): DataGridPerson[] {
        const people = peopleOf(value);
        return column.maxPeople !== undefined
            ? people.slice(0, Math.max(0, column.maxPeople))
            : people;
    }

    protected nameOf(person: DataGridPerson): string {
        return personName(person);
    }

    protected filesIn(value: unknown): DataGridFile[] {
        return filesOf(value);
    }

    protected linkIn(value: unknown): DataGridLink | null {
        return linkParts(value);
    }

    protected hrefOf(href: string | undefined): string | null {
        return href === undefined ? null : safeHref(href);
    }

    protected stringOf(value: unknown): string {
        return String(value);
    }

    protected ungroupedOptions(column: DataGridColumn): DataGridOption[] {
        return (column.options ?? []).filter((o) => !o.group);
    }

    protected groupsOf(column: DataGridColumn): string[] {
        return [
            ...new Set((column.options ?? []).filter((o) => o.group).map((o) => o.group as string)),
        ];
    }

    protected optionsInGroup(column: DataGridColumn, group: string): DataGridOption[] {
        return (column.options ?? []).filter((o) => o.group === group);
    }
}

export default DataGrid;
