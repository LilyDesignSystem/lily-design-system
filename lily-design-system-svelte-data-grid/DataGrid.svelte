<script
    lang="ts"
    module
>
    import { untrack, type Snippet } from "svelte";
    import { warnMissingProp, warnRenamedProp } from "./dev-warning";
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
    import {
        clampRoving,
        filterEntries,
        orderColumns,
        pagePlan,
        resolveSortKeys,
        rowTotal,
        scrollToReveal,
        shownColumns,
        sortEntries,
        unseenSortKeys,
        windowItems,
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
    import { holdEntries, NOTHING_PENDING, type HeldOrder } from "./data-grid-hold";
    import { restoreViewState, saveViewState, viewStateColumns } from "./data-grid-view-state";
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
        linkParts,
        resolveColumn,
        safeHref,
        aggregateValues,
        filesOf,
        isZonedTime,
        peopleOf,
        personName,
        zonedUtcTime,
        type DataGridAggregate,
        type DataGridCellType,
        type DataGridFile,
        type DataGridOption,
        type DataGridPerson,
    } from "./cell-types";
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
    } from "@lilydesignsystem/svelte-headless";

    // The public types live in data-grid-types.ts; every name stays exported from here.
    export type {
        DataGridSortDirection,
        DataGridSort,
        DataGridSelectionMode,
        DataGridRow,
        DataGridExport,
        DataGridCellContext,
        DataGridCellEdit,
        DataGridColumn,
        DataGridMessages,
        Props,
    } from "./data-grid-types";
    import type {
        DataGridSortDirection,
        DataGridSort,
        DataGridSelectionMode,
        DataGridRow,
        DataGridExport,
        DataGridCellContext,
        DataGridCellEdit,
        DataGridColumn,
        DataGridMessages,
        Props,
    } from "./data-grid-types";

    /** What counts as a widget inside a cell: something a person can operate. */
    const MIN_COLUMN_WIDTH = 40;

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
</script>

<script lang="ts">
    let {
        class: className = "",
        label,
        caption,
        columns: columnsProp,
        rows,
        locale,
        emptyValue = undefined,
        nulls = "last",
        warnMissingLabels = true,
        rowId = positionId,
        selectionMode = "none",
        selected = $bindable<string[]>([]),
        onSelectionChange,
        selectAllScope = "all",
        filter = $bindable(""),
        rowFilter = undefined,
        movableColumns = false,
        filterField = $bindable(""),
        onFilterFieldChange = undefined,
        thenBy = $bindable<DataGridSort[]>([]),
        onThenByChange = undefined,
        onFilterChange,
        sort = $bindable<DataGridSort>({ columnId: "", direction: "none" }),
        onSortChange,
        columnOrder = $bindable<string[]>([]),
        onColumnOrderChange,
        pageSize,
        page = $bindable(1),
        onPageChange,
        processing = "client",
        totalRows,
        storageKey,
        storageUpgrade,
        onViewRestore,
        holdOrder = false,
        onPendingRows,
        messages: labels = {},
        mode = "grid",
        rowClass,
        rowAttrs,
        onRowActivate,
        empty,
        failed,
        footer,
        busy = false,
        scroll = true,
        onCellEdit,
        onFilesSelected,
        onFileRemove,
        virtualize,
        rowCountUnknown = false,
        coverageLabel = undefined,
        exportFilename: exportBase = "data-grid",
        exportScope = "view",
        onCopy = undefined,
        exportFormulas = false,
        onExport,
        ...restProps
    }: Props = $props();

    // `labels` is now `messages` (tasks.md P87-T5, P99-T17). Said before anything reads `messages`, which may be missing.
    untrack(() => warnRenamedProp("DataGrid", "labels", "messages", restProps));

    // The rows are filtered, sorted and paged by the application's server; the grid only asks (P88-T1).
    const server = $derived(processing === "server");
    $effect(() => {
        if (server && (selectionMode !== "none" || onCellEdit))
            warnMissingProp(
                "DataGrid",
                "rowId",
                rowId === positionId ? undefined : "given",
                'With processing="server", a row\'s position names another record on each page, so a selection or an edit would move to it.',
            );
    });

    // Each column with its type's defaults filled in under its own props.
    const columns = $derived(columnsProp.map((c) => resolveColumn(c, locale, rows)));

    // $props.id() is the same on the server and in the browser, so the ids hydrate; a module-level counter ran on
    // across server requests while the browser started again at 1 (P86-T1).
    const instanceId = $props.id();
    const gridId = `data-grid-${instanceId}`;

    const isGrid = $derived(mode === "grid");

    let rootEl: HTMLDivElement | undefined = $state();

    /** A press on another control of the grid leaves the editor; the edit is saved once its click has arrived (P89-T1f). */
    const press = createEditPress();
    $effect(() => {
        if (rootEl) return press.watch(rootEl);
    });
    let statusMessage = $state("");
    // Deep state: a cell reads only its own column's width, so a step of a drag redraws one column and not the whole grid (§8.185).
    let columnWidths = $state<Record<string, number>>({});
    // Always replaced wholesale, never mutated in place, so `$state.raw`:
    // no deep proxy to build or to read through. See spec/index.md §6.
    let hiddenColumnIds = $state.raw<Set<string>>(new Set());
    let focusedRow = $state(-1); // -1 = header row
    // The id of the row the roving position is on, so a sort, a filter or new rows keep it on the same record, not on
    // whatever row moves into the same position (§8.150). Not reactive: it follows focusedRow, it does not drive it.
    let focusedRowId: string | null = null;
    let focusedCol = $state(0);
    let anchorId: string | null = null; // the row a Shift range runs from: an id, so sorting or filtering does not move it (P98-T4)

    /** A column the user can move: its own `movable`, else the grid's `movableColumns`. */
    const isMovable = (column: DataGridColumn): boolean => column.movable ?? movableColumns;

    const hasSelection = $derived(selectionMode !== "none");

    // What the grid renders, as far as labels go, so a missing one can be named in development.
    const labelFeatures = $derived<LabelFeatures>({
        selection: selectionMode !== "none",
        pagination: !!pageSize,
        hidableColumns: columns.some((c) => c.hidable),
        hiddenSort: columns.some((c) => c.hidable && c.sortable),
        resizableColumns: columns.some((c) => c.resizable),
        editing: !!onCellEdit,
        sorting: columns.some((c) => c.sortable),
        search: !!labels.search,
        exporting: !!(labels.exportCsv || labels.exportTsv || labels.exportExcel || labels.copy),
    });
    const reportedLabels = new Set<string>();
    $effect(() => {
        const env = (globalThis as { process?: { env?: Record<string, string | undefined> } })
            .process?.env;
        if (!warnMissingLabels || env?.NODE_ENV === "production") return;
        const fresh = missingLabels(labelFeatures, labels as Record<string, unknown>).filter(
            (m) => !reportedLabels.has(m.key),
        );
        if (fresh.length === 0) return;
        for (const m of fresh) reportedLabels.add(m.key);
        const controls = fresh.filter((m) => m.kind === "control").map((m) => m.key);
        const announcements = fresh.filter((m) => m.kind === "announcement").map((m) => m.key);
        console.warn(
            `[data-grid] "${label}": messages left out — ` +
                [
                    controls.length ? `controls with no name: ${controls.join(", ")}` : "",
                    announcements.length ? `silent announcements: ${announcements.join(", ")}` : "",
                ]
                    .filter(Boolean)
                    .join("; "),
        );
    });
    const colOffset = $derived(hasSelection ? 1 : 0);

    // Columns in display order: those named in `columnOrder` first, the rest after in their own order.
    const orderedColumns = $derived(orderColumns(columns, columnOrder));
    // A hidden column is drawn anyway while nothing on screen could bring it back (P100-T1).
    const visibleColumns = $derived(
        shownColumns(orderedColumns, hiddenColumnIds, !!labels.columnVisibility),
    );
    const hidableColumns = $derived(columns.filter((c) => c.hidable));

    // Each row's id is derived once, from its position in `rows`, so it
    // survives sorting, filtering and paging (spec/index.md §6 "Row identity").
    type Entry = { row: DataGridRow; id: string };
    const entries = $derived<Entry[]>(rows.map((row, index) => ({ row, id: rowId(row, index) })));

    // Folded (lower-case, no diacritics) search text per row: its filterable cells joined by a space,
    // built once per rows/columns change rather than reformatting every cell on every keystroke.
    // Read only when a filter is active, so an unfiltered grid never builds it.
    const filterableColumns = $derived(columns.filter((c) => c.filterable !== false));
    // One folded text per filterable cell, in `filterableColumns` order, so a search can look at one field or at the row.
    const searchIndex = $derived.by(() =>
        entries.map((entry) =>
            filterableColumns.map((column) =>
                foldText(
                    column.filterText
                        ? column.filterText(defaultAccessor(column, entry.row), entry.row)
                        : formatCell(column, entry.row),
                ),
            ),
        ),
    );

    // Every word of the filter must appear somewhere in the row (any order, any cells), ignoring case and diacritics.
    const filteredEntries = $derived(
        server
            ? entries
            : filterEntries(entries, {
                  terms: searchTerms(filter),
                  index: () => searchIndex,
                  columnIds: filterableColumns.map((c) => c.id),
                  field: filterField,
                  rowFilter,
              }),
    );

    /** The sort keys in order: the primary, then `thenBy`, each with a real, sortable column and a direction. */
    const sortKeys = $derived(resolveSortKeys(sort, thenBy, columns));

    const inOrder = (list: Entry[]): Entry[] =>
        server ? list : sortEntries(list, sortKeys, { read: defaultAccessor, locale, nulls });
    const liveEntries = $derived(inOrder(filteredEntries));

    // `holdOrder`: the rows stay where they are while their data changes (P100-T4). The held order is remembered from one
    // reading to the next, and is not reactive: it follows the rows, it does not drive them.
    let held: HeldOrder | null = null;
    const shown = $derived.by(() => {
        const next = holdEntries({
            // A server's new order is an answer to what the person asked for, so it is never held back.
            hold: holdOrder && !server,
            key: JSON.stringify([sort, thenBy, filter, filterField]),
            held,
            live: liveEntries,
            all: entries,
        });
        held = next.held;
        return next;
    });
    const sortedEntries = $derived(shown.entries);

    let reportedPending = NOTHING_PENDING;
    $effect(() => {
        const { added, moved, leaving } = shown.pending;
        const last = reportedPending;
        if (added === last.added && moved === last.moved && leaving === last.leaving) return;
        reportedPending = { added, moved, leaving };
        untrack(() => onPendingRows?.(reportedPending));
    });

    /** What orders the rows but has no header on screen to say so (P100-T3). */
    const hiddenSorts = $derived(
        labels.hiddenSort
            ? unseenSortKeys(sortKeys, visibleColumns).map((key) => ({
                  id: `${gridId}-hidden-sort-${key.column.id}`,
                  text: labels.hiddenSort!(key.column.header, key.direction),
              }))
            : [],
    );
    const describedBy = $derived(
        [...(coverageLabel ? [`${gridId}-coverage`] : []), ...hiddenSorts.map((s) => s.id)].join(
            " ",
        ) || undefined,
    );

    /** The id of the words that say which keys move a column, when there are such words and a column to move (P89-T2). */
    const moveHintId = $derived(
        isGrid &&
            labels.columnMoveHint &&
            visibleColumns.length > 1 &&
            visibleColumns.some(isMovable)
            ? `${gridId}-column-move-hint`
            : undefined,
    );
    /** What a header is read with: what its rollup is, and which keys move it. */
    function headerDescription(column: DataGridColumn): string | undefined {
        const ids: string[] = [];
        if (column.type === "rollup" && labels.rollupDescription)
            ids.push(`${gridId}-${column.id}-description`);
        if (moveHintId && isMovable(column)) ids.push(moveHintId);
        return ids.join(" ") || undefined;
    }

    const count = $derived(rowTotal(sortedEntries.length, processing, totalRows));
    const plan = $derived(pagePlan(count.total, page, pageSize));
    const pageCount = $derived(plan.pageCount);
    const clampedPage = $derived(plan.page);
    const pageStart = $derived(plan.start);
    // Where this page starts in `sortedEntries`: at the first, when the rows are one page already.
    const sliceStart = $derived(count.onePage ? 0 : pageStart);
    const pageEntries = $derived(
        pageSize && !count.onePage
            ? sortedEntries.slice(sliceStart, sliceStart + pageSize)
            : sortedEntries,
    );

    const lastCol = $derived(colOffset + visibleColumns.length - 1);

    // The roving position clamped to the cells that exist now. Filtering,
    // paging, or hiding a column can remove the cell focusedRow/focusedCol
    // name; without the clamp no cell would be tabbable and the grid would
    // drop out of the tab order (spec/index.md §8.20).
    const roving = $derived(
        clampRoving(focusedRow, focusedCol, failed ? 0 : pageEntries.length, lastCol),
    );
    const activeRow = $derived(roving.row);
    const activeCol = $derived(roving.col);

    // Row position for assistive technology, only when pagination means the
    // DOM holds a subset of the rows (spec/index.md §8.21). Header row is 1.
    const indexed = $derived(!!pageSize || !!virtualize || count.onePage);
    const rowCount = $derived(
        failed && (rowCountUnknown || indexed)
            ? 1
            : rowCountUnknown
              ? -1
              : indexed
                ? count.total + 1
                : undefined,
    );

    // ---- Windowing (virtualize): only the rows in view, plus the roving tab stop's row ----
    let scrollTop = $state(0);
    let scrollEl: HTMLDivElement | undefined = $state();
    const renderItems = $derived<RenderItem[]>(
        windowItems(
            pageEntries.length,
            () => activeRow,
            () => scrollTop,
            virtualize,
        ),
    );

    /** Bring a body row into the scroll region. */
    function revealRow(index: number): void {
        if (!virtualize || index < 0) return;
        const next = scrollToReveal(index, scrollTop, virtualize);
        if (next === scrollTop) return;
        scrollTop = next;
        if (scrollEl) scrollEl.scrollTop = next;
    }

    // O(1) membership instead of `selected.includes` per row.
    const selectedSet = $derived(new Set(selected));
    // The rows the select-all checkbox covers: every page of what the filter leaves, or this page.
    const selectAllEntries = $derived(selectAllScope === "page" ? pageEntries : sortedEntries);
    const allSelected = $derived(
        selectAllEntries.length > 0 && selectAllEntries.every((entry) => selectedSet.has(entry.id)),
    );
    const someSelected = $derived(
        !allSelected && selectAllEntries.some((entry) => selectedSet.has(entry.id)),
    );

    function announce(message: string | undefined): void {
        if (message) statusMessage = message;
    }

    // ---------------------------------------------------------------
    // Sorting
    // ---------------------------------------------------------------

    function ariaSortFor(column: DataGridColumn): DataGridSortDirection | undefined {
        if (!column.sortable) return undefined;
        if (sort.columnId === column.id) return sort.direction;
        return thenBy.find((k) => k.columnId === column.id)?.direction ?? "none";
    }

    /** 1 for the primary key, 2… for `thenBy`, only while more than one key is in force. */
    function sortOrderFor(column: DataGridColumn): number | undefined {
        if (sortKeys.length < 2) return undefined;
        const at = sortKeys.findIndex((k) => k.column.id === column.id);
        return at === -1 ? undefined : at + 1;
    }

    function toggleSort(column: DataGridColumn, additive = false): void {
        if (!column.sortable) return;
        const result = nextSort(sort, thenBy, column.id, additive);
        if (result.kind === "then") {
            thenBy = result.thenBy;
            onThenByChange?.(result.thenBy);
            announce(labels.sortAnnouncement?.(column.header, result.direction));
            return;
        }
        if (result.clearsThenBy) {
            thenBy = [];
            onThenByChange?.([]);
        }
        sort = result.sort;
        onSortChange?.(result.sort);
        announce(labels.sortAnnouncement?.(column.header, result.sort.direction));
    }

    // ---------------------------------------------------------------
    // Filtering
    // ---------------------------------------------------------------

    function setPage(next: number): void {
        if (next === page) return;
        page = next;
        onPageChange?.(next);
    }

    /** A search was asked of the server, whose rows are not here yet, so nothing true can be said of it. */
    let awaitingRows = false;

    /** Say what the search found: at once, or in server mode when the rows arrive (§8.182). */
    function announceFilter(): void {
        if (server) awaitingRows = true;
        else announce(labels.filterAnnouncement?.(filteredEntries.length, rows.length));
    }
    $effect(() => {
        void rows;
        void totalRows;
        if (busy || failed || !awaitingRows) return;
        awaitingRows = false;
        untrack(() => announce(labels.pageStatus?.(clampedPage, pageCount, count.total)));
    });

    function setFilter(value: string): void {
        filter = value;
        setPage(1);
        onFilterChange?.(filter);
        announceFilter();
    }

    function onFilterInput(event: Event): void {
        setFilter((event.target as HTMLInputElement).value);
    }

    /** Escape in the search field clears it. */
    function onFilterKeydown(event: KeyboardEvent): void {
        if (event.key === "Escape" && filter !== "") {
            event.preventDefault();
            setFilter("");
        }
    }

    // ---------------------------------------------------------------
    // Selection
    // ---------------------------------------------------------------

    function isSelected(id: string): boolean {
        return selectedSet.has(id);
    }

    function setSelected(next: string[]): void {
        selected = next;
        onSelectionChange?.(next);
        announce(
            labels.selectionAnnouncement?.(
                next.length,
                hiddenSelectionCount(
                    next,
                    entries.map((entry) => entry.id),
                    sortedEntries.map((entry) => entry.id),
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
            mode: selectionMode,
            selected,
            ids: sortedEntries.map((entry) => entry.id),
            index,
            anchorId,
            shift: event?.shiftKey,
            ctrl: event?.ctrlKey,
            meta: event?.metaKey,
        });
        if (next) setSelected(next);
        anchorId = sortedEntries[index].id;
    }

    function toggleSelectAll(): void {
        setSelected(
            nextSelectAll(
                selected,
                selectAllEntries.map((entry) => entry.id),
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
    function cellStyle(column: DataGridColumn): string | undefined {
        const parts: string[] = [];
        const width = widthFor(column);
        if (width) parts.push(`width:${width}px`);
        // A width is only a wish to the browser, which squeezes a table whose columns do not all fit. One the person chose is kept.
        if (columnWidths[column.id]) parts.push(`min-width:${width}px`);
        if (column.align) parts.push(`text-align:${column.align}`);
        // A pinned column's distance from its edge: the widths of the pinned columns before it (start) or after it (end), once all are known.
        const offset = pinnedOffset(visibleColumns, column, widthFor);
        if (offset !== undefined) parts.push(`--data-grid-pinned-offset:${offset}px`);
        return parts.length > 0 ? parts.join(";") : undefined;
    }

    /** A reduction of one column over every row that passes the filter (not only the current page), for a footer total. */
    function footerAggregate(columnId: string, kind: DataGridAggregate): unknown {
        const column = columns.find((c) => c.id === columnId);
        if (!column) return undefined;
        return aggregateValues(
            kind,
            sortedEntries.map((e) => defaultAccessor(column, e.row)),
        );
    }

    function setWidth(column: DataGridColumn, width: number): void {
        columnWidths[column.id] = clampWidth(width, MIN_COLUMN_WIDTH);
    }

    function onResizeKeydown(column: DataGridColumn, event: KeyboardEvent): void {
        resizeByKey(event, widthFor(column), (width) => setWidth(column, width));
    }

    const resize = createGridResize();
    $effect(() => resize.stop);

    function onResizePointerDown(column: DataGridColumn, event: PointerEvent): void {
        resize.start(event, event.currentTarget as HTMLElement, widthFor(column), (width) =>
            setWidth(column, width),
        );
    }

    // ---------------------------------------------------------------
    // Column visibility
    // ---------------------------------------------------------------

    function toggleColumnVisibility(columnId: string): void {
        hiddenColumnIds = toggled(hiddenColumnIds, columnId);
    }

    // ---------------------------------------------------------------
    // Pagination
    // ---------------------------------------------------------------

    function goToPage(next: number): void {
        const target = Math.min(Math.max(next, 1), pageCount);
        if (target === clampedPage) return;
        setPage(target);
        announce(labels.pageAnnouncement?.(target, pageCount));
    }

    // ---------------------------------------------------------------
    // Roving-tabindex grid keyboard navigation (WAI-ARIA APG Grid pattern)
    // ---------------------------------------------------------------

    function focusActiveCell(): void {
        queueMicrotask(() => {
            rootEl
                ?.querySelector<HTMLElement>(
                    '.data-table-th[tabindex="0"], .data-table-td[tabindex="0"]',
                )
                ?.focus({ preventScroll: true });
        });
    }

    /** Move `columnId` to sit at `toVisibleIndex` among the visible columns. Returns whether it moved. */
    function moveColumn(columnId: string, toVisibleIndex: number): boolean {
        const moved = moveColumnOrder(
            visibleColumns.map((c) => c.id),
            orderedColumns.map((c) => c.id),
            columnId,
            toVisibleIndex,
        );
        if (!moved) return false;
        columnOrder = moved.order;
        onColumnOrderChange?.(columnOrder);
        const column = columns.find((c) => c.id === columnId)!;
        announce(labels.columnMoveAnnouncement?.(column.header, moved.to + 1, moved.count));
        return true;
    }

    const columnDrag = createGridColumnDrag();
    $effect(() => columnDrag.stop);

    function onHeaderDrop(targetId: string, event: DragEvent): void {
        const id = columnDrag.drop(event);
        if (id === undefined || id === targetId) return;
        const to = visibleColumns.findIndex((c) => c.id === targetId);
        if (to >= 0) moveColumn(id, to);
    }

    // When the rows on the page change, the roving position follows its record by id. A record that is no longer on the
    // page leaves the position where it is, clamped, so the grid stays in the tab order (§8.150).
    // Moving a row in the document drops the focus inside it, so whether a row held focus is read before the rows move.
    let rowHadFocus = false;
    $effect.pre(() => {
        void pageEntries;
        rowHadFocus =
            !!document.activeElement?.closest(".data-table-body") &&
            !!untrack(() => rootEl)?.contains(document.activeElement);
    });
    $effect(() => {
        const entries = pageEntries;
        const id = focusedRowId;
        if (id === null) return;
        const index = entries.findIndex((entry) => entry.id === id);
        if (index < 0 || index === untrack(() => focusedRow)) return;
        focusedRow = index;
        if (rowHadFocus) focusActiveCell();
    });

    function moveFocus(row: number, col: number): void {
        focusedRow = Math.min(Math.max(row, -1), pageEntries.length - 1);
        focusedRowId = focusedRow >= 0 ? (pageEntries[focusedRow]?.id ?? null) : null;
        focusedCol = Math.min(Math.max(col, 0), lastCol);
        revealRow(focusedRow);
        focusActiveCell();
    }

    // ---------------------------------------------------------------
    // Export (CSV / TSV / Excel)
    // ---------------------------------------------------------------

    const exportColumns = $derived(visibleColumns.filter((c) => c.exportable !== false));
    // "selected" is what the person chose, also when a filter hides some of it (P100-T2).
    const exportEntries = $derived(
        exportScope === "selected"
            ? inOrder(entries.filter((entry) => selectedSet.has(entry.id)))
            : sortedEntries,
    );
    const hasExportButtons = $derived(
        !!(labels.exportCsv || labels.exportTsv || labels.exportExcel || labels.copy),
    );

    function buildExportTable(format: ExportFormat) {
        return buildExportRows({
            columns: exportColumns,
            rows: exportEntries.map((entry) => entry.row),
            formulas: format === "xlsx" && exportFormulas,
            utcHeader: labels.exportUtcHeader,
            read: defaultAccessor,
            text: formatCell,
        });
    }

    /** Copy the export (what a download would hold) to the clipboard as tab-separated text. `onCopy` may return false to take over. */
    async function runCopy(): Promise<void> {
        const table = buildExportTable("tsv");
        const text = toClipboardText(table);
        if (onCopy?.({ text, rowCount: table.rows.length }) === false) return;
        const ok = await copyToClipboard(text);
        announce(ok ? labels.copyAnnouncement?.(table.rows.length) : labels.copyFailed);
    }

    function runExport(format: ExportFormat): void {
        const table = buildExportTable(format);
        const filename = exportFilename(exportBase, format);
        const blob = exportBlob(table, format, { sheetName: exportBase });
        const rowCount = table.rows.length;
        if (onExport?.({ format, filename, rowCount, blob }) === false) return;
        downloadBlob(blob, filename);
        announce(labels.exportAnnouncement?.(format, rowCount, filename));
    }

    /** Files dropped on an editable file cell: the same report as the file input. The grid uploads nothing. */
    function onFileDrop(entry: Entry, column: DataGridColumn, event: DragEvent): void {
        const dropped = Array.from(event.dataTransfer?.files ?? []);
        if (dropped.length === 0) return;
        event.preventDefault();
        const files = column.multiple === false ? dropped.slice(0, 1) : dropped;
        onFilesSelected?.({ rowId: entry.id, row: entry.row, columnId: column.id, files });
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

    let editing = $state<Editing | null>(null);

    /** A cell, and what it says when a save failed with no editor open (a radio choice, an undo). */
    type SaveAt = { rowId: string; columnId: string; text?: string };

    // One save at a time, so its answer always has a cell to go back to (§8.170).
    let saving = $state<SaveAt | null>(null);
    let saveError = $state<SaveAt | null>(null);

    const isAt = (at: SaveAt | Editing | null, rowId: string, columnId: string): boolean =>
        at?.rowId === rowId && at.columnId === columnId;

    /** Whether an edit has to wait for the save under way; says which one it waits for. */
    function waitsForSave(): boolean {
        if (!saving) return false;
        const { columnId } = saving;
        const column = columns.find((c) => c.id === columnId);
        if (column) announce(labels.savingEdit?.(column.header));
        return true;
    }

    /**
     * Hands an edit to `onCellEdit`. `saved` runs once the edit is certain: at once, or when the promise it returned resolves.
     * Until then the cell is busy, and a rejection keeps the draft and says so. Returns whether it is certain already.
     */
    function report(edit: DataGridCellEdit, column: DataGridColumn, saved: () => void): boolean {
        const at = { rowId: edit.rowId, columnId: edit.columnId };
        saveError = null;
        // Set before the call: whatever it does (a dialog that takes the focus, say) must not commit the edit again.
        saving = at;
        let result: unknown;
        try {
            result = onCellEdit?.(edit);
        } finally {
            if (!isPendingSave(result)) saving = null;
        }
        if (!isPendingSave(result)) {
            saved();
            return true;
        }
        // Cleared first, so the same failure twice is announced twice.
        statusMessage = labels.savingEdit?.(column.header) ?? "";
        const settle = (finish: () => void): void => {
            if (!rootEl) return; // the grid is gone
            const inEditor = !!rootEl
                .querySelector("[data-editing]")
                ?.contains(document.activeElement);
            saving = null;
            finish();
            if (inEditor && !editing) focusActiveCell();
        };
        result.then(
            () => settle(saved),
            (reason: unknown) => settle(() => refuseSave(at, column, reason)),
        );
        return false;
    }

    function refuseSave(at: SaveAt, column: DataGridColumn, reason: unknown): void {
        const text = saveErrorText(reason, labels.saveFailed?.(column.header));
        if (editing && isAt(editing, at.rowId, at.columnId))
            editing = { ...editing, error: text || undefined, invalid: true };
        else saveError = { ...at, text };
        announce(text === reason ? (labels.editError?.(column.header, text) ?? text) : text);
        warnMissingProp(
            "DataGrid",
            "messages.saveFailed",
            text,
            "A save failed and nothing says so.",
        );
    }

    function startEdit(entry: Entry, column: DataGridColumn): void {
        if (!usesCellEditor(column) || waitsForSave()) return;
        saveError = null;
        editing = {
            rowId: entry.id,
            columnId: column.id,
            ...beginEdit(column, heldValue(column, entry.row, defaultAccessor), locale),
        };
    }

    /** Validate and report one new value for a cell. Returns false (and keeps editing, if the editor is open) when it is refused or still being saved. */
    function commitValue(entry: Entry, column: DataGridColumn, value: unknown): boolean {
        if (waitsForSave()) return false;
        // A half-filled number or date reads as blank: it is refused, never saved over the value.
        const open = editing;
        const half =
            open?.rowId === entry.id && open.columnId === column.id && isHalfFilled(rootEl);
        const message = half ? undefined : column.validate?.(value, entry.row);
        const previous = heldValue(column, entry.row, defaultAccessor);
        const invalidType = isInvalidEdit(column, value, previous);
        if (half || message || invalidType) {
            const text = message ?? labels.invalidValue?.(column.header, column.type ?? "") ?? "";
            if (editing) editing = { ...editing, error: text || undefined, invalid: true };
            announce(labels.editError?.(column.header, text));
            return false;
        }
        if (sameValue(value, previous)) {
            editing = null;
            return true;
        }
        return report(
            { rowId: entry.id, row: entry.row, columnId: column.id, value, previous },
            column,
            () => {
                editing = null;
                history = recordEdit(history, {
                    ownerId: entry.id,
                    fieldId: column.id,
                    value,
                    previous,
                });
                announce(
                    labels.editAnnouncement?.(
                        column.header,
                        column.format ? column.format(value, entry.row) : String(value ?? ""),
                    ),
                );
            },
        );
    }

    /** Accepted cell edits, for Ctrl/Cmd+Z. The consumer owns the data, so an undo is reported through `onCellEdit` like any edit. */
    let history: EditHistory = EMPTY_HISTORY;

    /**
     * Put an earlier cell value back, or re-apply it, through `onCellEdit`. Never over a later change (P80-T2, §8.153–§8.155):
     * the cell must still hold what the step left, and its column still be editable (P98-T5), or the step is dropped and `messages.undoSkipped` is announced.
     */
    function stepHistory(direction: "undo" | "redo"): void {
        if (waitsForSave()) return;
        const stack = direction === "undo" ? history.undo : history.redo;
        const top = stack[stack.length - 1];
        if (!top) return;
        const entry = entries.find((e) => e.id === top.ownerId);
        const column = columns.find((c) => c.id === top.fieldId);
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
            if (column) announce(labels.undoSkipped?.(column.header));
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
                    (direction === "undo" ? labels.undoAnnouncement : labels.redoAnnouncement)?.(
                        column.header,
                        text,
                    ),
                );
            },
        );
    }

    function commitEdit(choice?: { value: unknown }, refocus = true): void {
        const current = editing;
        if (!current) return;
        const entry = entries.find((e) => e.id === current.rowId);
        const column = columns.find((c) => c.id === current.columnId);
        if (!entry || !column) {
            editing = null;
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
        const current = editing;
        // A save under way cannot be called back, so its editor waits for the answer.
        if (!current || waitsForSave()) return;
        editing = null;
        const column = columns.find((c) => c.id === current.columnId);
        if (column)
            announce(
                (conflict ? labels.editConflict?.(column.header) : undefined) ??
                    labels.editCancelAnnouncement?.(column.header),
            );
        if (refocus) focusActiveCell();
    }

    /** The person has left the editor: the edit is saved, and the focus stays where they went. When another window took it, it goes to the cell. */
    function onEditorLeave(event: FocusEvent): void {
        const to = event.relatedTarget as Node | null;
        // The time-zone editor is two controls: moving between them is not leaving.
        if (!editing || (event.currentTarget as HTMLElement).contains(to)) return;
        const { session } = editing;
        const refocus = !to && document.activeElement === event.target;
        press.left(() => {
            if (editing?.session === session) commitEdit(undefined, refocus);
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

    /** Focus and select the editor's text as it appears. */
    // Set when typing opened the editor (`editOnType`), so the caret goes after the typed key instead of selecting it.
    let openedByTyping = false;

    function focusEditor(node: HTMLInputElement | HTMLSelectElement) {
        node.focus();
        if (openedByTyping && node instanceof HTMLInputElement && node.type === "text") {
            node.setSelectionRange(node.value.length, node.value.length);
        } else if (node instanceof HTMLInputElement && node.type === "text") node.select();
        openedByTyping = false;
    }

    function activateFocusedCell(): void {
        if (activeCol === 0 && hasSelection) {
            if (activeRow === -1) {
                if (selectionMode === "multiple") toggleSelectAll();
            } else {
                toggleRow(sliceStart + activeRow);
            }
            return;
        }
        const column = visibleColumns[activeCol - colOffset];
        if (!column) return;
        if (activeRow === -1) {
            toggleSort(column);
        }
    }

    // ---------------------------------------------------------------
    // Widgets inside cells (APG grid: interactive cell contents)
    // ---------------------------------------------------------------

    $effect(() => {
        // Re-run whenever what is on screen could have changed.
        void pageEntries;
        void visibleColumns;
        void isGrid;
        queueMicrotask(() => {
            if (rootEl && isGrid) normaliseWidgets(rootEl);
        });
    });

    /** Pointer or programmatic focus on a cell moves the roving position to it. */
    function onGridFocusin(event: FocusEvent): void {
        const target = event.target as HTMLElement;
        const cell = target.closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        focusedRow = Number(cell.dataset.row);
        focusedRowId = focusedRow >= 0 ? (pageEntries[focusedRow]?.id ?? null) : null;
        focusedCol = Number(cell.dataset.col);
        // Focus arriving on a widget (a click, or Tab inside the cell) makes the cell's widgets tab stops.
        if (
            target !== cell &&
            !target.closest("[data-grid-own]") &&
            cell.closest(".data-table-body")
        ) {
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
        if (!onRowActivate) return;
        const target = event.target as HTMLElement;
        const cell = target.closest<HTMLElement>("[data-row][data-col]");
        if (!cell || cell.closest(".data-table-head")) return;
        if (target.closest(WIDGET_SELECTOR) || target.closest("[data-grid-own]")) return;
        const entry = pageEntries[Number(cell.dataset.row)];
        if (entry) onRowActivate(entry.row, entry.id);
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
        const entry = pageEntries[Number(cell.dataset.row)];
        const column = visibleColumns[Number(cell.dataset.col) - colOffset];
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
        if (event.altKey && activeRow === -1 && (key === "ArrowRight" || key === "ArrowLeft")) {
            const column = visibleColumns[activeCol - colOffset];
            if (column && isMovable(column)) {
                event.preventDefault();
                const delta = key === "ArrowRight" ? 1 : -1;
                if (moveColumn(column.id, activeCol - colOffset + delta))
                    moveFocus(-1, activeCol + delta);
                else announce(labels.columnMoveBlocked?.(column.header));
                return;
            }
        }
        const historyAction = onCellEdit && target === cell ? historyKey(event) : null;
        if (historyAction) {
            event.preventDefault();
            stepHistory(historyAction);
            return;
        }
        // `editOnType` (P80-T3): a printable key opens the editor with that key as the draft, and a key an input method is
        // composing opens it empty and is left to the input method, so the composition lands in the field.
        if (target === cell && cell.closest(".data-table-body")) {
            const entry = pageEntries[Number(cell.dataset.row)];
            const column = visibleColumns[Number(cell.dataset.col) - colOffset];
            const composing = event.isComposing || event.key === "Process";
            if (
                entry &&
                column?.editOnType &&
                usesCellEditor(column) &&
                (column.editor ?? "text") === "text" &&
                (composing || isTypeaheadKey(event))
            ) {
                startEdit(entry, column);
                if (editing && !saving) {
                    if (!composing) event.preventDefault();
                    editing = { ...editing, draft: composing ? "" : event.key };
                    openedByTyping = true;
                }
                return;
            }
        }
        // Type-ahead in the focused column: letters typed in quick succession move to the next row whose cell text starts with them.
        if (isTypeaheadKey(event) && target === cell && activeRow >= 0) {
            const column = visibleColumns[activeCol - colOffset];
            if (column) {
                const state = nextTypeaheadState(
                    typeahead,
                    event.key,
                    Date.now(),
                    TYPEAHEAD_WINDOW_MS,
                );
                const hit = findTypeaheadMatch(
                    pageEntries.map((entry) => formatCell(column, entry.row)),
                    activeRow,
                    state.prefix,
                );
                if (hit !== -1) {
                    typeahead = state;
                    event.preventDefault();
                    moveFocus(hit, activeCol);
                    return;
                }
            }
        }
        const move = gridMove(
            event,
            { row: activeRow, col: activeCol },
            {
                firstRow: -1,
                lastRow: pageEntries.length - 1,
                lastCol,
                pageStep: pageSize ?? 10,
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
                const entry = pageEntries[Number(cell.dataset.row)];
                const column = visibleColumns[Number(cell.dataset.col) - colOffset];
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
                    const entry = pageEntries[Number(cell.dataset.row)];
                    const column = visibleColumns[Number(cell.dataset.col) - colOffset];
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
                    if (event.key === "Enter" && onRowActivate) {
                        const entry = pageEntries[Number(cell.dataset.row)];
                        if (entry) onRowActivate(entry.row, entry.id);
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

    $effect(() => {
        if (storageKey === restoredKey) return;
        restoredKey = storageKey;
        if (!storageKey) return;
        const restored = restoreViewState<DataGridSort>(storageKey, {
            ...viewStateColumns(columns, !!labels.columnVisibility),
            upgrade: storageUpgrade,
        });
        if (!restored) return;
        untrack(() => onViewRestore?.(restored.report));
        const saved = restored.view;
        if (!saved) return;
        if (saved.columnWidths) columnWidths = saved.columnWidths;
        if (saved.hiddenColumnIds) hiddenColumnIds = new Set(saved.hiddenColumnIds);
        if (saved.sort) {
            sort = saved.sort;
            // The rows must be loaded in this order; a grid that sorts them itself has nothing to ask for.
            if (untrack(() => server)) untrack(() => onSortChange?.(sort));
        }
        if (saved.columnOrder) columnOrder = saved.columnOrder;
    });

    $effect(() => {
        // Re-runs on every columnWidths / hiddenColumnIds / sort change.
        const snapshot = {
            columnWidths,
            hiddenColumnIds: [...hiddenColumnIds],
            sort,
            columnOrder,
        };
        if (storageKey) saveViewState(storageKey, snapshot);
    });
</script>

{#snippet pager()}
    <button
        type="button"
        class="data-grid-page-previous"
        disabled={clampedPage <= 1}
        onclick={() => goToPage(clampedPage - 1)}
    >
        {labels.previousPage}
    </button>
    <span class="data-grid-page-status"
        >{labels.pageStatus?.(clampedPage, pageCount, count.total)}</span
    >
    <button
        type="button"
        class="data-grid-page-next"
        disabled={clampedPage >= pageCount}
        onclick={() => goToPage(clampedPage + 1)}
    >
        {labels.nextPage}
    </button>
{/snippet}

<div
    bind:this={rootEl}
    class={`data-grid ${className}`.trim()}
    {...restProps}
>
    {#if labels.search || hidableColumns.length > 0 || hasExportButtons}
        <div class="data-grid-toolbar">
            {#if labels.search && labels.searchField && labels.searchAllFields}
                <select
                    class="data-grid-search-field"
                    aria-label={labels.searchField}
                    value={filterField}
                    onchange={(e) => {
                        filterField = e.currentTarget.value;
                        setPage(1);
                        onFilterFieldChange?.(filterField);
                        announceFilter();
                    }}
                >
                    <option value="">{labels.searchAllFields}</option>
                    {#each filterableColumns as c (c.id)}
                        <option value={c.id}>{c.header}</option>
                    {/each}
                </select>
            {/if}
            {#if labels.search}
                <SearchInput
                    class="data-grid-search"
                    label={labels.search}
                    value={filter}
                    oninput={onFilterInput}
                    onkeydown={onFilterKeydown}
                />
            {/if}
            {#if hasExportButtons}
                <div
                    class="data-grid-export"
                    role="group"
                    aria-label={labels.export}
                >
                    {#if labels.copy}
                        <button
                            type="button"
                            class="data-grid-export-button"
                            data-grid-export-format="copy"
                            disabled={exportEntries.length === 0}
                            onclick={() => void runCopy()}>{labels.copy}</button
                        >
                    {/if}
                    {#if labels.exportCsv}
                        <button
                            type="button"
                            class="data-grid-export-button"
                            data-grid-export-format="csv"
                            disabled={exportEntries.length === 0}
                            onclick={() => runExport("csv")}>{labels.exportCsv}</button
                        >
                    {/if}
                    {#if labels.exportTsv}
                        <button
                            type="button"
                            class="data-grid-export-button"
                            data-grid-export-format="tsv"
                            disabled={exportEntries.length === 0}
                            onclick={() => runExport("tsv")}>{labels.exportTsv}</button
                        >
                    {/if}
                    {#if labels.exportExcel}
                        <button
                            type="button"
                            class="data-grid-export-button"
                            data-grid-export-format="xlsx"
                            disabled={exportEntries.length === 0}
                            onclick={() => runExport("xlsx")}>{labels.exportExcel}</button
                        >
                    {/if}
                </div>
            {/if}
            {#if hidableColumns.length > 0 && labels.columnVisibility}
                <fieldset class="data-grid-column-visibility">
                    <legend>{labels.columnVisibility}</legend>
                    {#each hidableColumns as column (column.id)}
                        <label>
                            <input
                                type="checkbox"
                                checked={!hiddenColumnIds.has(column.id)}
                                onchange={() => toggleColumnVisibility(column.id)}
                            />
                            {labels.columnVisibilityOption?.(column.header) ?? column.header}
                        </label>
                    {/each}
                </fieldset>
            {/if}
        </div>
    {/if}

    {#snippet cellBody(entry: Entry, column: DataGridColumn, ctx: DataGridCellContext)}
        {#if editing && editing.rowId === entry.id && editing.columnId === column.id}
            {#if column.editor === "person" && column.personEditor}
                {@render column.personEditor({
                    value: ctx.value,
                    ...personActions(editing.session, () => editing, commitEdit, cancelEdit),
                })}
            {:else if column.editor === "time-zone"}
                <span
                    class="data-grid-zoned-editor"
                    role="group"
                    aria-label={labels.cellEditor?.(column.header) ?? column.header}
                    onfocusout={onEditorLeave}
                >
                    <input
                        class="data-grid-cell-editor"
                        type="time"
                        step="1"
                        aria-label={labels.cellEditor?.(column.header) ?? column.header}
                        aria-invalid={editing.error || editing.invalid ? "true" : undefined}
                        aria-describedby={editing.error ? `${gridId}-editor-error` : undefined}
                        readonly={!!saving}
                        value={editing.draft}
                        oninput={(e: Event) => {
                            if (editing)
                                editing = {
                                    ...editing,
                                    draft: (e.target as HTMLInputElement).value,
                                    error: undefined,
                                    invalid: false,
                                };
                        }}
                        onkeydown={onEditorKeydown}
                        {@attach focusEditor}
                    />
                    <select
                        class="data-grid-cell-editor data-grid-zone-editor"
                        aria-label={labels.timeZone?.(column.header) ?? column.header}
                        aria-invalid={editing.error || editing.invalid ? "true" : undefined}
                        aria-describedby={editing.error ? `${gridId}-editor-error` : undefined}
                        value={editing.zone}
                        aria-disabled={saving ? "true" : undefined}
                        onchange={(e: Event) => {
                            // A select has no read-only state, so a choice made during a save is put back.
                            if (editing && saving)
                                (e.target as HTMLSelectElement).value = editing.zone ?? "";
                            else if (editing)
                                editing = {
                                    ...editing,
                                    zone: (e.target as HTMLSelectElement).value,
                                    error: undefined,
                                    invalid: false,
                                };
                        }}
                        onkeydown={onEditorKeydown}
                    >
                        {#each column.timeZones ?? [] as option (option.id)}
                            <option
                                value={option.id}
                                disabled={option.disabled}
                                selected={option.id === editing.zone}>{option.label}</option
                            >
                        {/each}
                    </select>
                </span>
            {:else if column.editor === "select"}
                <select
                    class="data-grid-cell-editor"
                    aria-label={labels.cellEditor?.(column.header) ?? column.header}
                    aria-invalid={editing.error || editing.invalid ? "true" : undefined}
                    aria-describedby={editing.error ? `${gridId}-editor-error` : undefined}
                    value={editing.draft}
                    aria-disabled={saving ? "true" : undefined}
                    onchange={(e: Event) => {
                        if (editing && saving)
                            (e.target as HTMLSelectElement).value = editing.draft;
                        else if (editing)
                            editing = {
                                ...editing,
                                draft: (e.target as HTMLSelectElement).value,
                                error: undefined,
                                invalid: false,
                            };
                    }}
                    onkeydown={onEditorKeydown}
                    onblur={onEditorLeave}
                    {@attach focusEditor}
                >
                    <option value=""></option>
                    {#each (column.options ?? []).filter((o) => !o.group) as option (option.id)}
                        <option
                            value={option.id}
                            disabled={option.disabled}
                            selected={option.id === editing.draft}>{option.label}</option
                        >
                    {/each}
                    {#each [...new Set((column.options ?? [])
                                .filter((o) => o.group)
                                .map((o) => o.group as string))] as group (group)}
                        <optgroup label={group}>
                            {#each (column.options ?? []).filter((o) => o.group === group) as option (option.id)}
                                <option
                                    value={option.id}
                                    disabled={option.disabled}
                                    selected={option.id === editing.draft}>{option.label}</option
                                >
                            {/each}
                        </optgroup>
                    {/each}
                </select>
            {:else}
                <input
                    class="data-grid-cell-editor"
                    type={column.editor === "number"
                        ? numberInputType(editing)
                        : column.editor === "date"
                          ? "date"
                          : column.editor === "time"
                            ? "time"
                            : "text"}
                    step={column.editor === "time" ? 1 : undefined}
                    inputmode={column.editor === "number" ? "decimal" : undefined}
                    aria-label={(column.type === "formula"
                        ? labels.formulaEditor?.(column.header)
                        : undefined) ??
                        labels.cellEditor?.(column.header) ??
                        column.header}
                    aria-invalid={editing.error || editing.invalid ? "true" : undefined}
                    aria-describedby={editing.error ? `${gridId}-editor-error` : undefined}
                    readonly={!!saving}
                    value={editing.draft}
                    oninput={(e: Event) => {
                        if (editing)
                            editing = {
                                ...editing,
                                draft: (e.target as HTMLInputElement).value,
                                error: undefined,
                                invalid: false,
                            };
                    }}
                    onkeydown={onEditorKeydown}
                    onblur={onEditorLeave}
                    {@attach focusEditor}
                />
            {/if}
            {#if editing.error}
                <span
                    class="data-grid-cell-error"
                    id={`${gridId}-editor-error`}>{editing.error}</span
                >
            {/if}
        {:else if column.type === "radio" && column.editable}
            <fieldset
                class="data-grid-radio-group"
                data-grid-own-group
            >
                <legend class="data-grid-radio-legend"
                    >{labels.radioGroup?.(
                        column.header,
                        visibleColumns[0] ? formatCell(visibleColumns[0], entry.row) : entry.id,
                    ) ?? column.header}</legend
                >
                {#each column.options ?? [] as option (option.id)}
                    <label class="data-grid-radio-option">
                        <input
                            type="radio"
                            name={radioGroupName(gridId, entry.id, column.id)}
                            value={option.id}
                            checked={ctx.value === option.id}
                            disabled={option.disabled}
                            tabindex={isGrid ? -1 : undefined}
                            onchange={(e) =>
                                chooseRadio(e.currentTarget as HTMLInputElement, ctx.value, () =>
                                    commitValue(entry, column, option.id),
                                )}
                        />{option.label}</label
                    >
                {/each}
            </fieldset>
        {:else}
            {#if column.cell}{@render column.cell(
                    ctx,
                )}{:else if isMissing(ctx.value) && (column.emptyValue ?? emptyValue)}{column.emptyValue ??
                    emptyValue}{:else if column.type === "person"}{@render personBody(
                    column,
                    ctx,
                )}{:else if column.type === "file"}{@render fileBody(
                    entry,
                    column,
                    ctx,
                )}{:else if column.type === "link"}{@render linkBody(
                    ctx,
                )}{:else if column.type === "date" || column.type === "partial-date" || column.type === "time"}{#if ctx.formatted !== ""}<time
                        datetime={String(ctx.value)}>{ctx.formatted}</time
                    >{/if}{:else}{ctx.formatted}{/if}{#if usesCellEditor(column) && labels.editCell}
                <button
                    type="button"
                    class="data-grid-edit-button"
                    data-grid-own
                    tabindex={isGrid ? -1 : undefined}
                    aria-label={labels.editCell(
                        column.header,
                        visibleColumns[0] ? formatCell(visibleColumns[0], entry.row) : entry.id,
                    )}
                    onclick={() => startEdit(entry, column)}
                ></button>{/if}
        {/if}{#if saveError?.text && isAt(saveError, entry.id, column.id)}
            <span class="data-grid-cell-error">{saveError.text}</span>
        {/if}
    {/snippet}

    {#snippet personBody(column: DataGridColumn, ctx: DataGridCellContext)}
        {@const people = peopleOf(ctx.value)}
        {#if people.length > 0}
            {@const shown =
                column.maxPeople !== undefined
                    ? people.slice(0, Math.max(0, column.maxPeople))
                    : people}
            <ul class="data-grid-people">
                {#each shown as person (person.id)}
                    <li class="data-grid-person">
                        {#if column.avatar}<span
                                class="data-grid-avatar"
                                aria-hidden="true">{@render column.avatar({ person })}</span
                            >{/if}<span class="data-grid-person-name">{personName(person)}</span>
                    </li>
                {/each}
                {#if shown.length < people.length && labels.morePeople}
                    <li class="data-grid-people-more">
                        {labels.morePeople(people.length - shown.length)}
                    </li>
                {/if}
            </ul>
        {/if}
    {/snippet}

    {#snippet fileBody(entry: Entry, column: DataGridColumn, ctx: DataGridCellContext)}
        {@const files = filesOf(ctx.value)}
        {#if files.length > 0}
            <ul class="data-grid-files">
                {#each files as file (file.id)}
                    {@const href = file.href ? safeHref(file.href) : null}
                    <li class="data-grid-file">
                        {#if href}<a
                                class="data-grid-link"
                                {href}>{file.name}</a
                            >{:else}<span class="data-grid-file-name">{file.name}</span
                            >{/if}{#if file.size !== undefined && column.formatSize}
                            <span class="data-grid-file-size">{column.formatSize(file.size)}</span
                            >{/if}{#if column.editable && labels.removeFile}
                            <button
                                type="button"
                                class="data-grid-file-remove"
                                tabindex={isGrid ? -1 : undefined}
                                aria-label={labels.removeFile(file.name)}
                                onclick={() =>
                                    onFileRemove?.({
                                        rowId: entry.id,
                                        row: entry.row,
                                        columnId: column.id,
                                        fileId: file.id,
                                    })}
                            ></button>{/if}
                    </li>
                {/each}
            </ul>
        {/if}
        {#if column.editable}
            <input
                type="file"
                class="data-grid-file-input"
                aria-label={labels.fileInput?.(
                    column.header,
                    visibleColumns[0] ? formatCell(visibleColumns[0], entry.row) : entry.id,
                ) ?? column.header}
                multiple={column.multiple !== false}
                accept={column.accept}
                tabindex={isGrid ? -1 : undefined}
                onchange={(e: Event) => {
                    const input = e.target as HTMLInputElement;
                    const chosen = Array.from(input.files ?? []);
                    if (chosen.length > 0)
                        onFilesSelected?.({
                            rowId: entry.id,
                            row: entry.row,
                            columnId: column.id,
                            files: chosen,
                        });
                    input.value = "";
                }}
            />
        {/if}
    {/snippet}

    {#snippet linkBody(ctx: DataGridCellContext)}
        {@const link = linkParts(ctx.value)}
        {@const href = link ? safeHref(link.href) : null}
        {#if link}
            {#if href}
                <a
                    class="data-grid-link"
                    {href}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noopener noreferrer" : undefined}
                    >{link.label ?? link.href}{#if link.external && labels.opensInNewTab}<span
                            class="data-grid-visually-hidden"
                            >&nbsp;{labels.opensInNewTab(link.label ?? link.href)}</span
                        >{/if}</a
                >
            {:else}
                <!-- An address with an unsafe scheme is shown as text, never as a link. -->
                <span class="data-grid-link data-grid-link-unsafe">{link.label ?? link.href}</span>
            {/if}
        {/if}
    {/snippet}

    {#snippet table()}
        <DataTable
            {label}
            data-consumer-keys="true"
            {caption}
            role={isGrid ? "grid" : "table"}
            aria-describedby={describedBy}
            aria-rowcount={isGrid ? rowCount : undefined}
            aria-busy={busy ? "true" : undefined}
            data-failed={failed ? "" : undefined}
            onkeydown={isGrid ? onGridKeydown : undefined}
            onfocusin={isGrid ? onGridFocusin : undefined}
            onfocusout={isGrid ? onGridFocusout : undefined}
            onclick={onRowActivate ? onGridClick : undefined}
            ondblclick={onGridDblclick}
        >
            <DataTableHead>
                <DataTableRow aria-rowindex={indexed ? 1 : undefined}>
                    {#if hasSelection}
                        <DataTableTH
                            data-row={-1}
                            data-col={0}
                            tabindex={isGrid
                                ? activeRow === -1 && activeCol === 0
                                    ? 0
                                    : -1
                                : undefined}
                        >
                            {#if selectionMode === "multiple"}
                                <input
                                    type="checkbox"
                                    data-grid-own
                                    tabindex={isGrid ? -1 : undefined}
                                    aria-label={typeof labels.selectAll === "function"
                                        ? labels.selectAll(selectAllEntries.length)
                                        : labels.selectAll}
                                    checked={allSelected}
                                    {@attach (node) => {
                                        node.indeterminate = someSelected;
                                    }}
                                    onclick={toggleSelectAll}
                                />
                            {:else}
                                <span class="data-grid-selection-header-label"
                                    >{labels.selectionColumn}</span
                                >
                            {/if}
                        </DataTableTH>
                    {/if}
                    {#each visibleColumns as column, i (column.id)}
                        <DataTableTH
                            data-row={-1}
                            data-col={colOffset + i}
                            data-align={column.align}
                            data-cell-type={column.type}
                            data-pinned={column.pinned}
                            tabindex={isGrid
                                ? activeRow === -1 && activeCol === colOffset + i
                                    ? 0
                                    : -1
                                : undefined}
                            aria-sort={ariaSortFor(column)}
                            data-sort-order={sortOrderFor(column)}
                            aria-describedby={headerDescription(column)}
                            style={cellStyle(column)}
                            draggable={isMovable(column) ? "true" : undefined}
                            ondragstart={(e: DragEvent) =>
                                columnDrag.start(column.id, e, e.currentTarget as HTMLElement)}
                            ondragover={columnDrag.over}
                            ondrop={(e: DragEvent) => onHeaderDrop(column.id, e)}
                        >
                            {#if column.sortable}
                                <button
                                    type="button"
                                    class="data-grid-sort-button"
                                    data-grid-own
                                    tabindex={isGrid ? -1 : undefined}
                                    onclick={(e) => toggleSort(column, e.shiftKey)}
                                >
                                    {#if column.headerCell}{@render column.headerCell({
                                            column,
                                        })}{:else}{column.header}{/if}
                                </button>
                            {:else if column.headerCell}
                                {@render column.headerCell({ column })}
                            {:else}
                                {column.header}
                            {/if}
                            {#if column.type === "rollup" && labels.rollupDescription}
                                <span
                                    class="data-grid-visually-hidden"
                                    id={`${gridId}-${column.id}-description`}
                                    >{labels.rollupDescription(column.header)}</span
                                >
                            {/if}
                            {#if column.resizable}
                                <!-- WAI-ARIA "window splitter" pattern: role="separator" plus
                                 tabindex/aria-valuenow is exactly how a resize handle becomes
                                 focusable and operable, which the static a11y linter does not
                                 special-case (it flags focusable non-interactive roles
                                 generically) — same accepted shape as Splitter/Resizable in the
                                 headless catalog. -->
                                <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
                                <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
                                <span
                                    class="data-grid-resize-handle"
                                    role="separator"
                                    data-grid-own
                                    aria-orientation="vertical"
                                    aria-label={labels.resizeHandle?.(column.header)}
                                    aria-valuenow={widthFor(column) ?? 120}
                                    aria-valuemin={MIN_COLUMN_WIDTH}
                                    tabindex="0"
                                    onkeydown={(e: KeyboardEvent) => onResizeKeydown(column, e)}
                                    onpointerdown={(e: PointerEvent) =>
                                        onResizePointerDown(column, e)}
                                ></span>
                            {/if}
                        </DataTableTH>
                    {/each}
                </DataTableRow>
            </DataTableHead>
            <DataTableBody>
                {#if failed}
                    <!-- Rows that could not be loaded: never shown as "no rows", and no stale rows beside the words (§8.156). -->
                    <DataTableRow class="data-grid-failed-row">
                        <DataTableTD
                            class="data-grid-failed"
                            colspan={lastCol + 1}
                            role={isGrid ? "gridcell" : "cell"}
                            tabindex={undefined}
                        >
                            <div
                                class="data-grid-failed-message"
                                role="alert"
                            >
                                {@render failed()}
                            </div>
                        </DataTableTD>
                    </DataTableRow>
                {:else}
                    {#each renderItems as item (item.kind === "row" ? "row:" + pageEntries[item.index].id : item.key)}
                        {#if item.kind === "spacer"}
                            <tr
                                class="data-grid-spacer"
                                aria-hidden="true"
                                style={`height:${item.rows * (virtualize?.rowHeight ?? 0)}px`}
                            >
                                <td colspan={lastCol + 1}></td>
                            </tr>
                        {:else}
                            {@const rowIndex = item.index}
                            {@const entry = pageEntries[rowIndex]}
                            {@const row = entry.row}
                            {@const id = entry.id}
                            <DataTableRow
                                class={rowClass?.(row)}
                                aria-selected={hasSelection ? isSelected(id) : undefined}
                                aria-rowindex={indexed ? pageStart + rowIndex + 2 : undefined}
                                {...rowAttrs?.(row) ?? {}}
                            >
                                {#if hasSelection}
                                    <DataTableTD
                                        data-row={rowIndex}
                                        data-col={0}
                                        role={isGrid ? "gridcell" : "cell"}
                                        {...isGrid
                                            ? { active: activeRow === rowIndex && activeCol === 0 }
                                            : { tabindex: undefined }}
                                        aria-selected={undefined}
                                    >
                                        <input
                                            type={selectionMode === "single" ? "radio" : "checkbox"}
                                            data-grid-own
                                            tabindex={isGrid ? -1 : undefined}
                                            aria-label={labels.selectRow?.(
                                                visibleColumns[0]
                                                    ? formatCell(visibleColumns[0], row)
                                                    : String(rowIndex + 1),
                                            )}
                                            checked={isSelected(id)}
                                            onclick={(e: MouseEvent) =>
                                                toggleRow(sliceStart + rowIndex, e)}
                                        />
                                    </DataTableTD>
                                {/if}
                                {#each visibleColumns as column, colIndex (column.id)}
                                    {@const ctx = {
                                        value: defaultAccessor(column, row),
                                        formatted: formatCell(column, row),
                                        row,
                                        column,
                                    }}
                                    {@const extra = column.cellAttrs?.(ctx) ?? {}}
                                    {@const extraClass =
                                        typeof column.cellClass === "function"
                                            ? column.cellClass(ctx)
                                            : column.cellClass}
                                    {#if column.rowHeader}
                                        <DataTableTH
                                            scope="row"
                                            role="rowheader"
                                            class={extraClass}
                                            data-row={rowIndex}
                                            data-col={colOffset + colIndex}
                                            data-align={column.align}
                                            data-cell-type={column.type}
                                            data-pinned={column.pinned}
                                            data-error={column.errorOf?.(row) !== undefined
                                                ? ""
                                                : undefined}
                                            data-empty={isMissing(ctx.value) ? "" : undefined}
                                            tabindex={isGrid
                                                ? activeRow === rowIndex &&
                                                  activeCol === colOffset + colIndex
                                                    ? 0
                                                    : -1
                                                : undefined}
                                            style={cellStyle(column)}
                                            {...extra}
                                        >
                                            {@render cellBody(entry, column, ctx)}
                                        </DataTableTH>
                                    {:else}
                                        <DataTableTD
                                            class={extraClass}
                                            data-row={rowIndex}
                                            data-col={colOffset + colIndex}
                                            data-align={column.align}
                                            data-cell-type={column.type}
                                            data-pinned={column.pinned}
                                            data-editable={isEditableColumn(column)
                                                ? ""
                                                : undefined}
                                            data-readonly={column.type === "rollup"
                                                ? ""
                                                : undefined}
                                            ondragover={column.type === "file" && column.editable
                                                ? (e: DragEvent) => {
                                                      if (
                                                          Array.from(
                                                              e.dataTransfer?.types ?? [],
                                                          ).includes("Files")
                                                      )
                                                          e.preventDefault();
                                                  }
                                                : undefined}
                                            ondrop={column.type === "file" && column.editable
                                                ? (e: DragEvent) => onFileDrop(entry, column, e)
                                                : undefined}
                                            aria-readonly={column.type === "rollup"
                                                ? "true"
                                                : undefined}
                                            data-error={column.errorOf?.(row) !== undefined
                                                ? ""
                                                : undefined}
                                            data-empty={isMissing(ctx.value) ? "" : undefined}
                                            data-editing={isAt(editing, id, column.id)
                                                ? ""
                                                : undefined}
                                            aria-busy={isAt(saving, id, column.id)
                                                ? "true"
                                                : undefined}
                                            role={isGrid ? "gridcell" : "cell"}
                                            {...isGrid
                                                ? {
                                                      active:
                                                          activeRow === rowIndex &&
                                                          activeCol === colOffset + colIndex,
                                                  }
                                                : { tabindex: undefined }}
                                            aria-selected={undefined}
                                            style={cellStyle(column)}
                                            {...extra}
                                        >
                                            {@render cellBody(entry, column, ctx)}
                                        </DataTableTD>
                                    {/if}
                                {/each}
                            </DataTableRow>
                        {/if}
                    {/each}
                    {#if pageEntries.length === 0 && empty}
                        <DataTableRow class="data-grid-empty-row">
                            <DataTableTD
                                class="data-grid-empty"
                                colspan={lastCol + 1}
                                role={isGrid ? "gridcell" : "cell"}
                                tabindex={undefined}
                            >
                                {@render empty()}
                            </DataTableTD>
                        </DataTableRow>
                    {/if}
                {/if}
            </DataTableBody>
            {#if footer}
                <DataTableFoot>
                    {@render footer({
                        columns: visibleColumns,
                        rows: pageEntries.map((e) => e.row),
                        allRows: sortedEntries.map((e) => e.row),
                        aggregate: footerAggregate,
                    })}
                </DataTableFoot>
            {/if}
        </DataTable>
    {/snippet}

    {#if coverageLabel}
        <p
            class="data-grid-coverage"
            id={`${gridId}-coverage`}
        >
            {coverageLabel}
        </p>
    {/if}
    {#each hiddenSorts as hiddenSort (hiddenSort.id)}
        <p
            class="data-grid-hidden-sort"
            id={hiddenSort.id}
        >
            {hiddenSort.text}
        </p>
    {/each}
    {#if moveHintId}
        <!-- Hidden from everyone, and still read as a header's description. -->
        <span
            id={moveHintId}
            hidden>{labels.columnMoveHint}</span
        >
    {/if}

    {#if scroll}
        <!-- A scrollable region must be reachable by keyboard (WCAG 2.1.1; axe `scrollable-region-focusable`).
             In grid mode a roving cell is already a tab stop, so only table mode makes the region one. -->
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <div
            bind:this={scrollEl}
            class="data-grid-scroll"
            role="region"
            aria-label={label}
            tabindex={isGrid ? undefined : 0}
            style={virtualize ? `height:${virtualize.height}px;overflow:auto` : undefined}
            onscroll={virtualize
                ? (e: Event) => {
                      scrollTop = (e.currentTarget as HTMLElement).scrollTop;
                  }
                : undefined}
        >
            {@render table()}
        </div>
    {:else}
        {@render table()}
    {/if}

    {#if pageSize}
        {#if labels.pagination}
            <PaginationNav
                class="data-grid-pagination"
                label={labels.pagination}>{@render pager()}</PaginationNav
            >
        {:else}
            <div class="data-grid-pagination">{@render pager()}</div>
        {/if}
    {/if}

    <p
        class="data-grid-status"
        aria-live="polite"
    >
        {statusMessage}
    </p>
</div>
