/**
 * DataGrid for Alpine.js: the state and behaviour behind `snippet.html`. Headless: no CSS, no text, no icons;
 * every string is a `labels.*` value the consumer supplies, and a label's presence gates the control it names.
 *
 * What it does: multi-column sort (Shift-click adds a key), a text filter over the visible columns, single or multiple row
 * selection, pagination, column visibility, WAI-ARIA APG grid keyboard navigation with a roving tabindex, and export
 * (CSV / TSV download, copy to clipboard). What it does not do yet: inline editing, column resize / reorder / pinning,
 * row virtualization, and the typed cell kinds of the Svelte reference (see spec/index.md).
 */
import { clampRoving, rowTotal } from "./data-grid-pipeline.js";
import type { DataGridProcessing } from "./data-grid-pipeline.js";
import { holdEntries, NOTHING_PENDING } from "./data-grid-hold.js";
import type { HeldOrder, PendingRows } from "./data-grid-hold.js";
import { gridMove } from "./grid-navigation.js";
import { isRtl } from "./direction.js";
import { matchesSearch } from "./search-text.js";
import {
    copyToClipboard,
    downloadBlob,
    exportBlob,
    exportFilename,
    toClipboardText,
} from "./export-data.js";
import type { ExportFormat, ExportTable } from "./export-data.js";

export type GridRow = Record<string, unknown>;

export type GridColumn = {
    id: string;
    header: string;
    sortable?: boolean;
    /** The column may be hidden with `toggleColumn`. */
    hidable?: boolean;
    /** Text shown for a cell; defaults to `String(value)`. Also used by filter and export. */
    format?: (value: unknown, row: GridRow) => string;
};

export type SortKey = { id: string; dir: "asc" | "desc" };

export type DataGridLabels = {
    /** Accessible name of the grid (required in practice). */
    grid?: string;
    caption?: string;
    search?: string;
    /** Name of the pager group. */
    pagination?: string;
    /** Names the select-all checkbox; a function is given how many rows it covers ("Select these 25 rows"). */
    selectAll?: string | ((rowCount: number) => string);
    selectRow?: (rowName: string) => string;
    sortButton?: (header: string) => string;
    previousPage?: string;
    nextPage?: string;
    /** "Page 2 of 5, 47 rows". */
    pageStatus?: (page: number, pageCount: number, rowCount: number) => string;
    empty?: string;
    exportCsv?: string;
    exportTsv?: string;
    copy?: string;
    copyAnnouncement?: (rowCount: number) => string;
    copyFailed?: string;
    sortAnnouncement?: (header: string, dir: "asc" | "desc" | "none") => string;
    filterAnnouncement?: (rowCount: number) => string;
    /** Announced after a selection change: how many rows are selected, and how many of them the filter hides. */
    selectionAnnouncement?: (selectedCount: number, hiddenCount: number) => string;
    /** Shown above the rows, and read with the table's description, while a column that orders them is hidden. */
    hiddenSort?: (header: string, dir: "asc" | "desc") => string;
    /** Name of the column-visibility group. */
    columns?: string;
    toggleColumn?: (header: string) => string;
};

export type DataGridOptions = {
    columns: GridColumn[];
    rows: GridRow[];
    /** The row property holding a unique id, or a function; defaults to the row's index. */
    rowId?: string | ((row: GridRow, index: number) => string);
    /** The column whose text names a row for `labels.selectRow`; defaults to the first column. */
    rowNameColumn?: string;
    selectionMode?: "none" | "single" | "multiple";
    /** Rows per page; 0 (default) shows every row. */
    pageSize?: number;
    /** BCP 47 tag for sorting text; the grid never picks one, so unset uses the runtime default collation. */
    locale?: string;
    labels?: DataGridLabels;
    exportFilename?: string;
    /** What the select-all checkbox covers: the rows on this page (default), or every row the filter leaves. */
    selectAllScope?: "page" | "all";
    /** Which rows an export or copy holds. Default "filtered"; "selected" is every selected row, also those the filter hides. */
    exportScope?: "page" | "filtered" | "selected" | "all";
    /** What the rows are a view of, in your words; shown above them and read as the table's description (§8.152). */
    coverageLabel?: string;
    /**
     * Your words when the rows could not be loaded. They replace every row and `labels.empty`, in one `role="alert"`: a load
     * that failed is never shown as "no rows" (§8.156). Set `failed` back to `""` when the rows are there.
     */
    failed?: string;
    /** The rows are being loaded: sets `aria-busy` on the table. */
    busy?: boolean;
    /**
     * Who filters, sorts and pages. `"client"` (default): the grid, over every row in `rows`. `"server"`: your server. The grid
     * shows `rows` as given and in that order; the search, headers and pager only change `filter`, `sort` and `page`, and send
     * `lily:filter`, `lily:sort` and `lily:page`, for you to load by. `hold()` then does nothing, and a selection or export covers
     * only the rows loaded. Needs a `rowId` that reads a real key (§8.180).
     */
    processing?: DataGridProcessing;
    /**
     * In server mode, how many rows the server found on every page. It sets the pager and `aria-rowcount`, and says that `rows` is
     * one page. Leave it out when `rows` is everything the server found: the grid then pages them itself (§8.181).
     */
    totalRows?: number;
};

type Position = { row: number; col: number };

const present = (v: unknown) => v !== undefined && v !== null && v !== "";

/** Types the methods' `this` as the Alpine component (state plus the `$dispatch`, `$nextTick` and `$root` magics). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const define = <T extends object>(object: T & ThisType<any>): T => object;

export function createDataGrid(options: DataGridOptions) {
    const collator = new Intl.Collator(options.locale);
    return define({
        columns: options.columns,
        rows: options.rows,
        labels: options.labels ?? ({} as DataGridLabels),
        selectionMode: options.selectionMode ?? "none",
        pageSize: options.pageSize ?? 0,
        exportScope: options.exportScope ?? "filtered",
        selectAllScope: options.selectAllScope ?? "page",
        coverageLabel: options.coverageLabel ?? "",
        failed: options.failed ?? "",
        busy: options.busy ?? false,
        processing: options.processing ?? ("client" as DataGridProcessing),
        totalRows: options.totalRows,
        /** What was loaded when a search was asked of the server, whose rows are not here yet; null when none is awaited (§8.182). */
        askedAt: null as string | null,
        filter: "",
        sort: [] as SortKey[],
        page: 0,
        selected: [] as string[],
        hidden: [] as string[],
        /** The cell the keyboard is on: row -1 is the header row; col 0 is the selection column when there is one. */
        active: { row: -1, col: 0 } as Position,
        status: "",
        /** The order being held while `rows` changes, or null: see `hold()`. */
        held: null as HeldOrder | null,

        // ---- derived ----------------------------------------------------------------------------------------------
        get selectable(): boolean {
            return this.selectionMode !== "none";
        },
        get visibleColumns(): GridColumn[] {
            return this.columns.filter((c: GridColumn) => !this.hidden.includes(c.id));
        },
        /** The rows are filtered, sorted and paged by the application's server; the grid only asks. */
        get server(): boolean {
            return this.processing === "server";
        },
        get filteredRows(): GridRow[] {
            if (this.server) return this.rows;
            const query = this.filter.trim();
            if (!query) return this.rows;
            return this.rows.filter((row: GridRow) =>
                matchesSearch(
                    this.visibleColumns.map((c: GridColumn) => this.cell(row, c)).join(" "),
                    query,
                ),
            );
        },
        /** The rows to show: filtered and sorted, or in the held order. */
        get sortedRows(): GridRow[] {
            return this.held
                ? this.heldView.entries.map((entry: { row: GridRow }) => entry.row)
                : this.sortRows(this.filteredRows);
        },
        sortRows(rows: GridRow[]): GridRow[] {
            if (this.server || !this.sort.length) return rows;
            const keys = this.sort.map((k: SortKey) => ({
                ...k,
                col: this.columns.find((c: GridColumn) => c.id === k.id) as GridColumn,
            }));
            return rows
                .map((row: GridRow, index: number) => ({ row, index }))
                .sort((a: { row: GridRow; index: number }, b: { row: GridRow; index: number }) => {
                    for (const k of keys) {
                        const x = a.row[k.id];
                        const y = b.row[k.id];
                        // Missing values sort last whichever way the column runs.
                        if (!present(x) || !present(y)) {
                            if (present(x) === present(y)) continue;
                            return present(x) ? -1 : 1;
                        }
                        const diff =
                            typeof x === "number" && typeof y === "number"
                                ? x - y
                                : x instanceof Date && y instanceof Date
                                  ? x.getTime() - y.getTime()
                                  : collator.compare(
                                        this.cell(a.row, k.col),
                                        this.cell(b.row, k.col),
                                    );
                        if (diff !== 0) return k.dir === "asc" ? diff : -diff;
                    }
                    return a.index - b.index;
                })
                .map((entry: { row: GridRow }) => entry.row);
        },
        /** How many rows there are to page through, and whether `rows` is one page of them already. */
        get count(): { total: number; onePage: boolean } {
            return rowTotal(this.sortedRows.length, this.processing, this.totalRows ?? undefined);
        },
        get pageCount(): number {
            return this.pageSize > 0 ? Math.max(1, Math.ceil(this.count.total / this.pageSize)) : 1;
        },
        /** How many rows come before this page. */
        get pageStart(): number {
            return this.pageSize > 0 ? this.displayedPage * this.pageSize : 0;
        },
        // Rows and page size can change without a request to navigate.
        get displayedPage(): number {
            return Math.min(Math.max(0, this.page), this.pageCount - 1);
        },
        get pageRows(): GridRow[] {
            if (this.pageSize <= 0 || this.count.onePage) return this.sortedRows;
            return this.sortedRows.slice(this.pageStart, this.pageStart + this.pageSize);
        },
        /** The rows in the table: none while `failed` says that they could not be loaded. */
        get shownRows(): GridRow[] {
            return this.failed ? [] : this.pageRows;
        },
        get colOffset(): number {
            return this.selectable ? 1 : 0;
        },
        /** Columns in the keyboard grid: the selection column plus the visible data columns. */
        get colCount(): number {
            return this.colOffset + this.visibleColumns.length;
        },
        /** The rows the select-all checkbox covers. */
        get selectAllRows(): GridRow[] {
            return this.selectAllScope === "all" ? this.sortedRows : this.pageRows;
        },
        get selectAllName(): string | undefined {
            const name = this.labels.selectAll;
            return typeof name === "function" ? name(this.selectAllRows.length) : name;
        },
        get allSelected(): boolean {
            return (
                this.selectAllRows.length > 0 &&
                this.selectAllRows.every((r: GridRow) => this.isSelected(this.id(r)))
            );
        },
        get someSelected(): boolean {
            return (
                !this.allSelected &&
                this.selectAllRows.some((r: GridRow) => this.isSelected(this.id(r)))
            );
        },
        /** Draws the "some rows" state of the select-all checkbox, which has no attribute. */
        showMixed(checkbox: HTMLInputElement): void {
            checkbox.indeterminate = this.someSelected;
        },
        /** The columns a person may hide. */
        get hidableColumns(): GridColumn[] {
            return this.columns.filter((c: GridColumn) => c.hidable);
        },
        /** The ids of the coverage and hidden-sort sentences above the table, for `aria-describedby`. */
        get describedBy(): string | null {
            const ids = this.hiddenSorts.map((k: { id: string }) =>
                this.$id("data-grid-hidden-sort", k.id),
            );
            if (this.coverageLabel) ids.unshift(this.$id("data-grid-coverage"));
            return ids.join(" ") || null;
        },
        /** The sort keys whose column is hidden, so no header shows them, each with the consumer's words (P100-T3). */
        get hiddenSorts(): { id: string; text: string }[] {
            const label = this.labels.hiddenSort;
            if (!label) return [];
            return this.sort
                .filter((k: SortKey) => this.hidden.includes(k.id))
                .map((k: SortKey) => ({
                    id: k.id,
                    text: label(this.columns.find((c: GridColumn) => c.id === k.id).header, k.dir),
                }));
        },

        // ---- live rows (P100-T4) ----------------------------------------------------------------------------------
        get heldView(): ReturnType<typeof holdEntries<GridRow, { row: GridRow; id: string }>> {
            const entry = (row: GridRow) => ({ row, id: this.id(row) });
            return holdEntries({
                hold: this.held !== null,
                key: "",
                held: this.held,
                live: this.sortRows(this.filteredRows).map(entry),
                all: this.rows.map(entry),
            });
        },
        /** What waits behind the hold: rows that would appear, change place, and leave. All 0 when nothing is held. */
        get pendingRows(): PendingRows {
            return this.held ? this.heldView.pending : NOTHING_PENDING;
        },
        /** Keeps every row where it is while `rows` changes; a sort or search the person makes still applies at once. */
        hold(): void {
            // A server's new order is an answer to what the person asked for, so it is never held back.
            if (this.server) return;
            this.held = {
                key: "",
                ids: this.sortRows(this.filteredRows).map((r: GridRow) => this.id(r)),
            };
        },
        /** Applies what waited. The active cell, and the focus when it is in the rows, stay on the same record. */
        release(): void {
            const row = this.pageRows[this.roving.row];
            const id = row && this.id(row);
            const focused = Boolean(
                this.$root?.querySelector(".data-table-body")?.contains(document.activeElement),
            );
            this.held = null;
            const at = this.pageRows.findIndex((r: GridRow) => this.id(r) === id);
            if (at < 0) return;
            this.active = { row: at, col: this.active.col };
            // The rows move after this, and a moved row loses the focus.
            if (focused) this.$nextTick(() => this.focusCell());
        },
        /** Run by the snippet when the rows change: a hold with none of its rows left takes the order now shown. */
        keepHold(): void {
            if (!this.held) return;
            const next = this.heldView.held as HeldOrder;
            const ids = this.held.ids;
            if (next.ids.length !== ids.length || next.ids.some((id, i) => id !== ids[i]))
                this.held = next;
        },

        // ---- cells ------------------------------------------------------------------------------------------------
        id(row: GridRow): string {
            const rule = options.rowId;
            const index = this.rows.indexOf(row);
            if (typeof rule === "function") return String(rule(row, index));
            if (typeof rule === "string") return String(row[rule]);
            return String(index);
        },
        cell(row: GridRow, col: GridColumn): string {
            const value = row[col.id];
            if (col.format) return col.format(value, row);
            return present(value) ? String(value) : "";
        },
        rowName(row: GridRow): string {
            const col =
                this.columns.find((c: GridColumn) => c.id === options.rowNameColumn) ??
                this.columns[0];
            return col ? this.cell(row, col) : "";
        },

        // ---- sort -------------------------------------------------------------------------------------------------
        sortDir(col: GridColumn): "asc" | "desc" | "none" {
            return this.sort.find((k: SortKey) => k.id === col.id)?.dir ?? "none";
        },
        /** aria-sort for a header: only a sortable column has one. */
        ariaSort(col: GridColumn): string | null {
            if (!col.sortable) return null;
            const dir = this.sortDir(col);
            return dir === "asc" ? "ascending" : dir === "desc" ? "descending" : "none";
        },
        /** 1 for the primary key, 2 for the next…; null while one key or fewer is set (the `data-sort-order` contract). */
        sortOrder(col: GridColumn): number | null {
            if (this.sort.length < 2) return null;
            const at = this.sort.findIndex((k: SortKey) => k.id === col.id);
            return at < 0 ? null : at + 1;
        },
        /** Ascending, then descending, then off. Shift (`additive`) keeps the other keys. */
        toggleSort(col: GridColumn, additive = false): void {
            if (!col.sortable) return;
            const current = this.sortDir(col);
            const next = current === "none" ? "asc" : current === "asc" ? "desc" : "none";
            const others = additive ? this.sort.filter((k: SortKey) => k.id !== col.id) : [];
            const keys =
                next === "none"
                    ? others
                    : additive && current !== "none"
                      ? this.sort.map((k: SortKey) =>
                            k.id === col.id ? { id: col.id, dir: next } : k,
                        )
                      : [...others, { id: col.id, dir: next }];
            this.sort = keys;
            const turned = this.page !== 0;
            this.page = 0;
            if (this.held) this.hold();
            this.status = this.labels.sortAnnouncement?.(col.header, next) ?? "";
            this.$dispatch?.("lily:sort", { sort: [...this.sort] });
            if (turned) this.$dispatch?.("lily:page", { page: 0 });
        },

        // ---- filter and page --------------------------------------------------------------------------------------
        setFilter(value: string): void {
            this.filter = value;
            const turned = this.page !== 0;
            this.page = 0;
            if (this.held) this.hold();
            // Before the application is told: it may answer at once.
            if (this.server) this.askedAt = this.loaded;
            else this.status = this.labels.filterAnnouncement?.(this.filteredRows.length) ?? "";
            this.$dispatch?.("lily:filter", { filter: value });
            if (turned) this.$dispatch?.("lily:page", { page: 0 });
        },
        /** What the application has loaded, as one text to compare. New rows are known by their ids. */
        get loaded(): string {
            const ids = this.rows.map((r: GridRow) => this.id(r));
            return JSON.stringify([ids, this.totalRows, this.busy, this.failed !== ""]);
        },
        /** Run by the snippet when what is loaded changes: says what a search found, when its rows are here. */
        announceAnswer(): void {
            if (this.askedAt === null || this.loaded === this.askedAt) return;
            if (this.busy || this.failed) {
                this.askedAt = this.loaded;
                return;
            }
            this.askedAt = null;
            this.status = this.pageLabel;
        },
        /** Run after each change (the snippet's `x-effect`): keeps held rows in place and announces a server's answer. */
        settle(): void {
            this.keepHold();
            this.announceAnswer();
        },
        goto(page: number): void {
            this.page = Math.min(Math.max(0, page), this.pageCount - 1);
            this.active = {
                row: Math.min(this.active.row, this.pageRows.length - 1),
                col: this.active.col,
            };
            this.$dispatch?.("lily:page", { page: this.page });
        },
        get pageLabel(): string {
            return (
                this.labels.pageStatus?.(
                    this.displayedPage + 1,
                    this.pageCount,
                    this.count.total,
                ) ?? ""
            );
        },

        // ---- selection --------------------------------------------------------------------------------------------
        isSelected(id: string): boolean {
            return this.selected.includes(id);
        },
        toggleRow(id: string): void {
            if (this.selectionMode === "none") return;
            if (this.selectionMode === "single") this.selected = this.isSelected(id) ? [] : [id];
            else
                this.selected = this.isSelected(id)
                    ? this.selected.filter((s: string) => s !== id)
                    : [...this.selected, id];
            this.selectionChanged();
        },
        selectionChanged(): void {
            const say = this.labels.selectionAnnouncement;
            if (say) {
                const shown = new Set(this.sortedRows.map((r: GridRow) => this.id(r)));
                const hidden = this.rows
                    .map((r: GridRow) => this.id(r))
                    .filter((id: string) => this.isSelected(id) && !shown.has(id));
                this.status = say(this.selected.length, hidden.length);
            }
            this.$dispatch?.("lily:select", { selected: [...this.selected] });
        },
        toggleAll(): void {
            if (this.selectionMode !== "multiple") return;
            const ids = new Set(this.selectAllRows.map((r: GridRow) => this.id(r)));
            const others = this.selected.filter((s: string) => !ids.has(s));
            this.selected = this.allSelected ? others : [...others, ...ids];
            this.selectionChanged();
        },

        // ---- columns ----------------------------------------------------------------------------------------------
        toggleColumn(id: string): void {
            const col = this.columns.find((c: GridColumn) => c.id === id);
            if (!col?.hidable) return;
            const field = this.visibleColumns[this.active.col - this.colOffset];
            this.hidden = this.hidden.includes(id)
                ? this.hidden.filter((h: string) => h !== id)
                : [...this.hidden, id];
            // Follow the same field when an earlier column appears or disappears.
            // If the active field was hidden, use its neighbour at the old position.
            const next = this.visibleColumns.findIndex((c: GridColumn) => c.id === field?.id);
            this.active = {
                row: this.active.row,
                col:
                    next < 0
                        ? Math.min(this.active.col, Math.max(0, this.colCount - 1))
                        : next + this.colOffset,
            };
        },

        // ---- export -----------------------------------------------------------------------------------------------
        exportRows(
            this: any,
            scope: "page" | "filtered" | "selected" | "all" = this.exportScope,
        ): GridRow[] {
            if (scope === "all") return this.rows;
            if (scope === "page") return this.pageRows;
            // What the person chose, also when the filter hides some of it (P100-T2).
            if (scope === "selected")
                return this.sortRows(this.rows.filter((r: GridRow) => this.isSelected(this.id(r))));
            return this.sortedRows;
        },
        exportTable(scope?: "page" | "filtered" | "selected" | "all"): ExportTable {
            const cols = this.visibleColumns;
            return {
                headers: cols.map((c: GridColumn) => c.header),
                rows: this.exportRows(scope).map((r: GridRow) =>
                    cols.map((c: GridColumn) => this.cell(r, c)),
                ),
            };
        },
        download(format: ExportFormat = "csv"): void {
            downloadBlob(
                exportBlob(this.exportTable(), format),
                exportFilename(options.exportFilename ?? "data", format),
            );
        },
        async copy(): Promise<void> {
            const table = this.exportTable();
            const ok = await copyToClipboard(toClipboardText(table));
            this.status = ok
                ? (this.labels.copyAnnouncement?.(table.rows.length) ?? "")
                : (this.labels.copyFailed ?? "");
        },

        // ---- keyboard ---------------------------------------------------------------------------------------------
        /** The active cell clamped to the cells there are now: filtering can remove the row it names (§8.20). */
        get roving(): Position {
            return clampRoving(
                this.active.row,
                this.active.col,
                this.shownRows.length,
                Math.max(0, this.colCount - 1),
            );
        },
        /** The tab stop: only the active cell is tabbable. */
        tabindex(row: number, col: number): string {
            const at = this.roving as Position;
            return at.row === row && at.col === col ? "0" : "-1";
        },
        focusCell(): void {
            // The cell is already rendered (only its tabindex follows `active`), so focus it now.
            const cell = this.$root.querySelector(
                `[data-row="${this.active.row}"][data-col="${this.active.col}"]`,
            ) as HTMLElement | null;
            cell?.focus();
        },
        onFocusCell(row: number, col: number): void {
            this.active = { row, col };
        },
        onKeydown(event: KeyboardEvent): void {
            const at = this.roving as Position;
            const move = gridMove(event, at, {
                firstRow: -1,
                lastRow: this.shownRows.length - 1,
                lastCol: Math.max(0, this.colCount - 1),
                pageStep: 10,
                rtl: isRtl(this.$root),
            });
            if (move) {
                event.preventDefault();
                this.active = move;
                this.focusCell();
                return;
            }
            if (event.key !== "Enter" && event.key !== " ") return;
            const dataCol = at.col - this.colOffset;
            if (at.row === -1) {
                // Header cell: the selection header toggles all; a data header sorts.
                event.preventDefault();
                if (dataCol < 0) this.toggleAll();
                else this.toggleSort(this.visibleColumns[dataCol], event.shiftKey);
                return;
            }
            const row = this.pageRows[at.row];
            if (!row) return;
            event.preventDefault();
            if (dataCol < 0) this.toggleRow(this.id(row));
            else if (event.key === "Enter")
                this.$dispatch?.("lily:activate", { id: this.id(row), row });
        },
    });
}

/** The Alpine plugin: registers `Alpine.data("lilyDataGrid", options => …)`. */
export default function lilyDataGrid(Alpine: {
    data: (name: string, factory: (...args: never[]) => object) => void;
}): void {
    Alpine.data("lilyDataGrid", ((options: DataGridOptions) => createDataGrid(options)) as (
        ...args: never[]
    ) => object);
}
