<script
    lang="ts"
    module
>
    import {
        GanttTable,
        GanttTableTD,
        GanttTableTH,
        GanttTableTbody,
        GanttTableThead,
        GanttTableTr,
        Mark,
        SearchInput,
    } from "@lilydesignsystem/svelte-headless";
    import DateTimePicker from "@lilydesignsystem/svelte-date-time-picker";
    import type { DateTimePickerMessages } from "@lilydesignsystem/svelte-date-time-picker";
    import {
        copyToClipboard,
        downloadBlob,
        exportBlob,
        exportFilename,
        toClipboardText,
        type ExportFormat,
    } from "./export-data";
    import { civilDateToDate } from "./cell-types";
    import { highlightSegments } from "./search-text";
    import { isRtl, logicalKey } from "./direction";
    import { gridMove, pageStepFor } from "./grid-navigation";
    import { unavailableIn, unavailableKinds, type Unavailable } from "./unavailable";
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
    import { dependencyPath, type ArrowBox, type DependencyKind } from "./dependency-arrows";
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
    import {
        baselineVariance as varianceDays,
        droppedRange,
        effectiveRanges,
        flattenTasks,
        generateColumns,
        markersByColumn as columnMarkers,
        matchedTaskIds,
        nonWorkingColumns,
        orderTasks,
        orderedRange,
        parentTaskIds,
        rangesOverlap,
        scrollToReveal,
        shiftedRange,
        spanOf,
        todayColumns as columnsHoldingToday,
        visibleRows,
        weekendColumns as columnsOnWeekends,
        windowRows,
        withAncestors,
        ZOOM_ORDER,
        zoomStep,
        type FlatRow as LayoutRow,
        type GanttColumn as LayoutColumn,
        type GanttTimeUnit as LayoutTimeUnit,
    } from "./gantt-chart-layout";
    export {
        addDays,
        compareISO,
        effectiveRange,
        effectiveRanges,
        endOfMonth,
        flattenTasks,
        generateColumns,
    } from "./gantt-chart-layout";

    /**
     * A typed field a task carries (an owner, a status, an estimate), shown as a column between the task name and the timeline and
     * read from `task.values[id]`. A bundle of display, sort and export defaults from the data grid's cell types.
     */
    export type GanttField = FieldDef;

    /** What `onExport` receives. Return `false` to take over the download. */
    export type GanttExport = {
        format: ExportFormat;
        filename: string;
        taskCount: number;
        blob: Blob;
    };

    /** What `onFieldEdit` receives. */
    export type GanttFieldEdit = {
        taskId: string;
        fieldId: string;
        value: unknown;
        previous: unknown;
    };

    /** A dependency with its type (`e2s` finish-to-start, `s2s`, `s2e`, `e2e`) and lag in days; data and text only. */
    export type GanttDependency = {
        id: string;
        type?: "e2s" | "s2s" | "s2e" | "e2e";
        lag?: number;
    };

    export type GanttTask = {
        /** Stable task identifier. */
        id: string;
        /** Visible task label. */
        label: string;
        /** ISO date (`YYYY-MM-DD`), inclusive. Absent (with `end`) means the task is unscheduled: its row shows no bar (`data-unscheduled`) and its edit region sets the dates. */
        start?: string;
        /** ISO date (`YYYY-MM-DD`), inclusive. Equal to `start` means a milestone. */
        end?: string;
        /** 0–100. Rendering the fill is the consumer's own CSS. */
        percentComplete?: number;
        /** Another task's id; builds the row hierarchy. */
        parentId?: string;
        /** Other tasks' ids this task depends on (finish-to-start). */
        dependsOn?: (string | GanttDependency)[];
        /** The planned span, shown as a second marked span (`data-baseline`) so slippage is visible. */
        baseline?: { start: string; end: string };
        /** Class hook only: becomes `data-task-type` on the row and its cells (e.g. "design", "review"). */
        type?: string;
        /** On the critical path; becomes `data-critical`. Lily computes nothing. */
        critical?: boolean;
        /** Slack in days, from the consumer's own scheduling; becomes `data-slack`. */
        slack?: number;
        /** Values of the chart's `fields`, by field id. */
        values?: Record<string, unknown>;
    };

    /** A dated column marker (holiday, release, deadline). `label` is rendered as text so a marker is never colour-only. */
    export type GanttMarker = { date: string; kind?: string; label?: string };

    export type GanttTimeUnit = LayoutTimeUnit;
    /** One column of the timeline, inclusive. */
    export type GanttColumn = LayoutColumn;
    type FlatRow = LayoutRow<GanttTask>;

    /**
     * Every field is optional, but its presence gates the control it
     * names — no baked-in English fallback, matching every other
     * helper's label-gating convention. See spec/index.md §5.
     */
    export type GanttMessages = {
        /** Header for the leading task-label column; an empty header cell otherwise. */
        taskColumnHeader?: string;
        columnLabel?: (start: string, end: string, timeUnit: GanttTimeUnit) => string;
        editButton?: (task: GanttTask) => string;
        startLabel?: string;
        endLabel?: string;
        /**
         * Reused for both composed DateTimePicker instances. Editing is gated on
         * this, together with `startLabel`, `endLabel`, `saveLabel` and `cancelLabel`.
         */
        dateTimePickerMessages?: DateTimePickerMessages;
        saveLabel?: string;
        cancelLabel?: string;
        /** Visible text on a task with `critical: true` (e.g. "Critical path"), beside its label: the state is never colour-only, and the task label itself (also used in "depends on" text) stays unchanged. */
        criticalLabel?: string;
        dependencySummary?: (predecessorLabels: string[]) => string;
        dateAnnouncement?: (taskLabel: string, start: string, end: string) => string;
        /** Label of the progress field in the edit region (0–100). Gates the field. */
        percentLabel?: string;
        /** Text for one typed dependency: (predecessor label, type, lag in days). Untyped dependencies use the label. */
        dependencyDetail?: (predecessorLabel: string, type: string, lag: number) => string;
        /** Text for a task with a baseline: (task label, baseline, days the end has slipped; negative = early). */
        baselineSummary?: (
            taskLabel: string,
            baseline: { start: string; end: string },
            varianceDays: number,
        ) => string;
        collapseButton?: (task: GanttTask, collapsed: boolean) => string;
        /** Accessible name for the button that expands every parent task. Gates the button. */
        expandAll?: string;
        /** Accessible name for the button that collapses every parent task. Gates the button. */
        collapseAll?: string;
        /** Accessible name for the zoom-in button (finer columns). Gates the button. */
        zoomIn?: string;
        /** Accessible name for the zoom-out button (coarser columns). Gates the button. */
        zoomOut?: string;
        /** Announced after a zoom step with the new unit. */
        zoomAnnouncement?: (timeUnit: GanttTimeUnit) => string;
        /** Accessible name of the export button group. Gates the group (with at least one of the three buttons). */
        export?: string;
        /** Visible text of the CSV, TSV and Excel export buttons. Each gates its button. */
        exportCsv?: string;
        exportTsv?: string;
        exportExcel?: string;
        /** Announced after an export: (format, how many tasks, file name). */
        exportAnnouncement?: (format: ExportFormat, taskCount: number, filename: string) => string;
        /** Visible text of the copy button, which puts the export (header row first, tab-separated) on the clipboard for pasting into a spreadsheet. Gates the button (with `exportHeaders`). */
        copy?: string;
        /** Announced after a copy: (how many rows). */
        copyAnnouncement?: (rowCount: number) => string;
        /** Announced when the clipboard could not be written. */
        copyFailed?: string;
        /** Headers of the export's own columns. An export needs `exportHeaders`; there is no English default. The others are included only when named. */
        exportHeaders?: {
            task: string;
            start: string;
            end: string;
            percentComplete?: string;
            parent?: string;
            dependsOn?: string;
            baselineStart?: string;
            baselineEnd?: string;
        };
        /** Announced after a field edit: (task label, field header, the new text). */
        editAnnouncement?: (taskLabel: string, fieldHeader: string, text: string) => string;
        /** Announced when an edit is refused as invalid for the field's type: (task label, field header). */
        editInvalid?: (taskLabel: string, fieldHeader: string) => string;
        /** Announced when a field's `validate` refuses a value: (task label, field header, the reason). Falls back to `editInvalid`. */
        editRefused?: (taskLabel: string, fieldHeader: string, message: string) => string;
        /** Announced when `onFieldEdit` returns a promise, and again when something is tried that has to wait for it: (task label, field header). */
        savingEdit?: (taskLabel: string, fieldHeader: string) => string;
        /** Shown by the field and announced when that promise rejects with no text of its own: (task label, field header). */
        saveFailed?: (taskLabel: string, fieldHeader: string) => string;
        /** Announced after Ctrl/Cmd+Z puts an earlier value back: (task label, field header, the restored text). */
        undoAnnouncement?: (taskLabel: string, fieldHeader: string, text: string) => string;
        /** Announced after Ctrl/Cmd+Shift+Z (or Ctrl+Y) re-applies an edit: (task label, field header, the text). */
        redoAnnouncement?: (taskLabel: string, fieldHeader: string, text: string) => string;
        /** Announced when an undo or redo is dropped, because the field changed since or can no longer be edited: (task label, field header). */
        undoSkipped?: (taskLabel: string, fieldHeader: string) => string;
        /** Accessible name of the search field. Gates the field. */
        search?: string;
        /** Announced after the search changes: (matching tasks, all tasks). */
        searchAnnouncement?: (matchCount: number, totalCount: number) => string;
    };

    export type Props = {
        /** Accessible name for the chart, passed through to GanttTable. */
        label: string;
        /** Optional visible caption, passed through to GanttTable. */
        caption?: string;
        /** The chart's own overall time range. */
        range: { start: string; end: string };
        /** Task data. */
        tasks: GanttTask[];
        /** Column granularity. Bindable: the zoom buttons (shown when `messages.zoomIn` / `messages.zoomOut` name them) step it month ↔ week ↔ day. */
        timeUnit?: GanttTimeUnit;
        /** The selected task's id. Bindable. A click on a task's row or the `s` key on it selects (a second one deselects); the row gets `aria-selected` and `data-selected`. Parent rows can be selected too. */
        selectedTaskId?: string;
        /** Extra attributes on each task's row (for example `data-team`); merged after Lily's own. */
        taskAttrs?: (task: GanttTask) => Record<string, unknown>;
        /** Ids of collapsed parent tasks. Two-way bindable; the collapse buttons, `messages.expandAll` and `messages.collapseAll` change it. */
        collapsedTaskIds?: string[];
        /** Called with the task id when selection changes, or `undefined` when it clears. */
        onTaskSelect?: (taskId: string | undefined) => void;
        /** ISO date marking "today"; never computed internally (stays SSR-safe). */
        today?: string;
        /** Resolves a task to its display label. Defaults to `task.label`. */
        taskLabel?: (task: GanttTask) => string;
        /**
         * Called with a task's new dates (and progress), by pointer, keyboard or the edit region. The consumer updates
         * `tasks`. Return a promise when the save can fail: the task is `aria-busy` and the edit region stays open until it
         * settles, and one that rejects says so, with `messages.savingEdit` and `messages.saveFailed` naming the change by
         * your Start, End or progress labels. Reject with text to give the person your own reason.
         */
        onTaskChange?: (
            taskId: string,
            start: string,
            end: string,
            percentComplete?: number,
        ) => unknown;
        /** Dated markers; each marks the column that contains its date with `data-marker`. */
        markers?: GanttMarker[];
        /** Consumer's own working calendar; true marks the column `data-non-working` when every day in it is non-working. */
        isNonWorking?: (isoDate: string) => boolean;
        /** Days nobody works — holidays, time off, closures — as dated ranges `{ start, end?, kind?, label? }` (`end` defaults to `start`). A column every day of which is covered gets `data-unavailable="<kinds>"` (the entries' `kind`s, `unavailable` when none) on the header and every cell; a column only partly covered gets `data-partly-unavailable` instead, so a holiday inside a week is still marked. A `label` is rendered as text in the header (`.gantt-chart-unavailable-label`), so the day is never colour-only. Use `weekends` for the weekend and `markers` for a single dated flag. Shading and stripes are CSS. */
        unavailable?: Unavailable[];
        /** Weekdays to shade (0 or 7 = Sunday, 1 = Monday … 6 = Saturday), for example `[0, 6]` or `[5, 6]`. Never defaulted: the weekend is the consumer's locale. Marks day columns `data-weekend` on the header and every cell; week and month columns are not marked. Shading itself is CSS. */
        weekends?: number[];
        /** Draw an arrow from each predecessor's bar to its dependent task's, by the dependency's type (`e2s`, `s2s`, `s2e`, `e2e`). An `aria-hidden` SVG overlay: the dependencies stay available as text through `messages.dependencySummary`, so the arrows add to, never replace, the accessible description. Arrows are drawn only between rows that are rendered (a collapsed parent's children and a virtualized chart's off-screen rows have none). */
        dependencyArrows?: boolean;
        /** Search, bindable: shows only the tasks whose text contains every word of it (any order, ignoring case and diacritics), plus their ancestors so the hierarchy stays readable; matches are wrapped in `<mark class="gantt-chart-match">`. While searching, collapsed parents show the matches under them. Escape in the field clears it. Needs `messages.search` for the field; the prop works without. */
        search?: string;
        /** Hides tasks for which it returns false (a status, owner or date filter). Combines with `search`; like a search match, a passing task keeps its ancestors. */
        filter?: (task: GanttTask) => boolean;
        /** Orders tasks among their siblings (stable; the hierarchy itself is kept: a child stays under its parent). Without it tasks keep the order of `tasks`. Use it for "by start date", "by owner" and the like. */
        compare?: (a: GanttTask, b: GanttTask) => number;
        /** The text `search` looks in. Defaults to the task's label and every field's text. */
        searchText?: (task: GanttTask) => string;
        /** Suppress editing, drag and the edit region; navigation and collapse still work. */
        readonly?: boolean;
        /** User-facing strings. See GanttMessages — presence gates each control. */
        messages?: GanttMessages;
        /** Typed fields: a column per field between the task name and the timeline, read from `task.values`. Editable types edit in place (click the value, or F2 on the task's row for the first editable field; Tab moves to the next). */
        fields?: GanttField[];
        /** Locale for number and date fields. Never defaulted. */
        locale?: string;
        /** Called with each accepted field edit. The consumer updates `tasks`. A field is editable only when this is set (and the chart is not `readonly`). Return a promise when the save can fail: the field is `aria-busy` and its editor stays open until it settles, and one that rejects keeps the draft and says so. Reject with text to give the person your own reason. */
        onFieldEdit?: (edit: GanttFieldEdit) => unknown;
        /** Base of an export's file name (`.csv`, `.tsv` or `.xlsx` is added). Default `"gantt-chart"`. */
        exportFilename?: string;
        /** What an export holds: `"all"` (default) is every task; `"visible"` leaves out the tasks under a collapsed parent. */
        exportScope?: "all" | "visible";
        /** Called before a copy puts text on the clipboard. Return `false` to take over (nothing is copied). */
        onCopy?: (copy: { text: string; rowCount: number }) => boolean | void;
        /** Called before the download with the finished file. Return `false` to skip the built-in download. */
        onExport?: (info: GanttExport) => boolean | void;
        /** Renders only the task rows in view (windowing). The chart gets a scroll area of `height` px; every row is assumed `rowHeight` px tall. */
        virtualize?: { rowHeight: number; height: number; overscan?: number };
        /** Extra CSS class on the root. */
        class?: string;
        [key: string]: unknown;
    };
</script>

<script lang="ts">
    import { untrack, tick } from "svelte";
    import { createEditPress } from "./edit-press";
    import { warnMissingProp, warnRenamedProp } from "./dev-warning";

    let {
        class: className = "",
        label,
        caption,
        range,
        tasks,
        timeUnit = $bindable("day"),
        collapsedTaskIds = $bindable([]),
        today,
        markers = [],
        isNonWorking = undefined,
        weekends = undefined,
        unavailable = undefined,
        search = $bindable(""),
        searchText = undefined,
        filter = undefined,
        compare = undefined,
        dependencyArrows = false,
        readonly = false,
        taskLabel = (task: GanttTask) => task.label,
        onTaskChange,
        selectedTaskId = $bindable(undefined),
        taskAttrs = undefined,
        onTaskSelect = undefined,
        messages: labels = {},
        fields = undefined,
        locale = undefined,
        onFieldEdit = undefined,
        exportFilename: exportBase = "gantt-chart",
        exportScope = "all",
        onCopy = undefined,
        onExport = undefined,
        virtualize = undefined,
        ...restProps
    }: Props = $props();

    // `labels` is now `messages` (tasks.md P87-T5, P99-T17). Said before anything reads `messages`, which may be missing.
    untrack(() => warnRenamedProp("GanttChart", "labels", "messages", restProps));

    // $props.id() is the same on the server and in the browser, so the ids hydrate; a module-level counter ran on
    // across server requests while the browser started again at 1 (P86-T1).
    const instanceId = $props.id();
    const baseId = `gantt-chart-${instanceId}`;
    const dependencyId = (taskId: string) => `${baseId}-deps-${taskId}`;

    let rootEl: HTMLDivElement | undefined = $state();
    let statusMessage = $state("");
    const collapsed = $derived(new Set(collapsedTaskIds));
    let focusedRow = $state(0);
    let focusedCol = $state(0);

    let editingTaskId = $state<string | null>(null);
    let editStart = $state("");
    let editEnd = $state("");
    let editPercent = $state("");

    let draggingTaskId: string | null = null;
    const TYPEAHEAD_WINDOW_MS = 700;
    let typeahead: TypeaheadState = { prefix: "", at: 0 };

    const columns = $derived(generateColumns(range, timeUnit));
    const searching = $derived(search.trim() !== "");
    const narrowing = $derived(searching || !!filter);
    const defaultSearchText = (task: GanttTask): string =>
        [taskLabel(task), ...resolvedFields.map((f) => fieldText(f, task))].join(" ");
    /** The tasks the search matches, found once per query / task change. */
    const matchedIds = $derived(
        matchedTaskIds(tasks, { filter, search, text: searchText ?? defaultSearchText }),
    );
    /** Matches plus their ancestors, so a match is never shown without its context. */
    const shownIds = $derived.by(() => (matchedIds ? withAncestors(matchedIds, taskById) : null));
    // Searching ignores collapse (a match under a collapsed parent must be findable); clearing the search restores it.
    const orderedTasks = $derived(orderTasks(tasks, compare));
    const rows = $derived(visibleRows(orderedTasks, collapsed, shownIds));
    let searchAnnounced = $state(false);
    $effect(() => {
        const query = search;
        const matched = matchedIds;
        if (!searchAnnounced) {
            searchAnnounced = true;
            return;
        }
        if (matched) announce(labels.searchAnnouncement?.(matched.size, tasks.length));
        else if (query === "") announce(labels.searchAnnouncement?.(tasks.length, tasks.length));
    });
    const ranges = $derived(effectiveRanges(tasks));

    // The roving cursor, clamped to the cells that exist now: collapsing a parent
    // can remove the row it named, and the grid must never leave the tab order.
    const activeRow = $derived(Math.min(focusedRow, rows.length - 1));
    const activeCol = $derived(Math.min(focusedCol, columns.length - 1));

    /** Editing needs every label its controls show; an unnamed Save is worse than none. */
    const canEdit = $derived(
        !readonly &&
            !!labels.dateTimePickerMessages &&
            !!labels.startLabel &&
            !!labels.endLabel &&
            !!labels.saveLabel &&
            !!labels.cancelLabel,
    );

    // Markers per column, found once per `markers` / `columns` change rather than once per cell per render.
    const markersByColumn = $derived(columnMarkers(columns, markers));
    const markersAt = (colIndex: number): GanttMarker[] => markersByColumn[colIndex] ?? [];
    const todayColumns = $derived(columnsHoldingToday(columns, today));
    const taskById = $derived(new Map(tasks.map((t) => [t.id, t])));

    const nonWorking = $derived(nonWorkingColumns(columns, isNonWorking));

    // What `unavailable` holds per column, found once per `unavailable` / `columns` change.
    const unavailableByColumn = $derived(
        columns.map((column) => unavailableIn(unavailable, column.start, column.end)),
    );

    // Day columns that fall on a shaded weekday, found once per `weekends` / `columns` change.
    const weekendColumns = $derived(columnsOnWeekends(columns, weekends));

    // ---------------------------------------------------------------
    // Dependency arrows (an aria-hidden overlay measured from the rendered cells)
    // ---------------------------------------------------------------

    type Arrow = { key: string; from: string; to: string; kind: string; d: string };
    let arrows = $state<Arrow[]>([]);
    let overlaySize = $state({ width: 0, height: 0 });
    const arrowHeadId = `${baseId}-arrowhead`;

    function measureArrows(): void {
        if (!dependencyArrows || !scrollEl) {
            if (arrows.length) arrows = [];
            return;
        }
        const host = scrollEl.getBoundingClientRect();
        const dx = scrollEl.scrollLeft - host.left;
        const dy = scrollEl.scrollTop - host.top;
        const boxes = new Map<string, ArrowBox>();
        for (const tr of scrollEl.querySelectorAll<HTMLElement>("tr[data-task-id]")) {
            const cells = tr.querySelectorAll<HTMLElement>("td[data-in-range]");
            if (!cells.length) continue;
            const first = cells[0].getBoundingClientRect();
            const last = cells[cells.length - 1].getBoundingClientRect();
            boxes.set(tr.dataset.taskId ?? "", {
                left: first.left + dx,
                right: last.right + dx,
                top: first.top + dy,
                bottom: first.bottom + dy,
            });
        }
        const next: Arrow[] = [];
        for (const [id, to] of boxes) {
            for (const dep of taskById.get(id)?.dependsOn ?? []) {
                const predecessorId = typeof dep === "string" ? dep : dep.id;
                const from = boxes.get(predecessorId);
                if (!from) continue;
                const kind: DependencyKind =
                    (typeof dep === "string" ? undefined : dep.type) ?? "e2s";
                next.push({
                    key: `${predecessorId}>${id}`,
                    from: predecessorId,
                    to: id,
                    kind,
                    d: dependencyPath(kind, from, to),
                });
            }
        }
        arrows = next;
        overlaySize = { width: scrollEl.scrollWidth, height: scrollEl.scrollHeight };
    }

    // Re-measure whenever what is drawn changes, and when the table's own size does (zoom, fonts, resize).
    $effect(() => {
        void [dependencyArrows, rows, columns, renderItems, resolvedFields, tasks];
        if (!dependencyArrows) {
            measureArrows();
            return;
        }
        void tick().then(measureArrows);
        const table = scrollEl?.querySelector("table");
        if (!table || typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(() => measureArrows());
        observer.observe(table);
        return () => observer.disconnect();
    });

    function rangeFor(task: GanttTask, hasChildren: boolean): { start: string; end: string } {
        return spanOf(task, hasChildren, ranges);
    }

    const zoomIndex = $derived(ZOOM_ORDER.indexOf(timeUnit));

    function zoom(delta: 1 | -1): void {
        const next = zoomStep(timeUnit, delta);
        if (!next) return;
        timeUnit = next;
        announce(labels.zoomAnnouncement?.(next));
    }

    function announce(message: string | undefined): void {
        if (message) statusMessage = message;
    }

    // ---------------------------------------------------------------
    // Typed fields, inline editing, export
    // ---------------------------------------------------------------

    // Type defaults (format, compare, export value) resolved once per `fields` / `locale` change, never per task or keystroke.
    const resolvedFields = $derived(resolveFields(fields, locale));
    const isFieldEditable = (f: GanttField) => !!onFieldEdit && !readonly && isEditableField(f);
    const fieldText = (f: ResolvedField, task: GanttTask): string => fieldTextOf(f, task.values);

    /** The field being edited, if any: the draft is the editor's text. */
    let editingField = $state<{
        taskId: string;
        fieldId: string;
        draft: Draft;
        invalid?: boolean;
        error?: string;
    } | null>(null);
    // One save at a time, so its answer always has a field to go back to (P89-T1b). A date or progress change has no field.
    let savingField = $state<{
        taskId: string;
        fieldId: string | null;
        header: string;
    } | null>(null);
    /** What a field with no editor open, or a task whose dates were not saved, says. */
    let saveError = $state<{ taskId: string; fieldId: string | null; text: string } | null>(null);
    const savingDates = (taskId: string) =>
        savingField?.taskId === taskId && savingField.fieldId === null;
    /** Accepted field edits, for Ctrl/Cmd+Z. The consumer owns the data, so an undo is reported through `onFieldEdit` like any edit. */
    let history: EditHistory = EMPTY_HISTORY;

    /** Whether an edit has to wait for the save under way; says which one it waits for. */
    function waitsForSave(): boolean {
        if (!savingField) return false;
        const task = taskById.get(savingField.taskId);
        if (task) announce(labels.savingEdit?.(taskLabel(task), savingField.header));
        return true;
    }

    /** Says that a save failed, and keeps the words where the person can read them. */
    function refuse(
        task: GanttTask,
        header: string,
        reason: unknown,
        keep: (text: string) => void,
    ): void {
        const text = saveErrorText(reason, labels.saveFailed?.(taskLabel(task), header));
        keep(text);
        announce(
            text === reason ? (labels.editRefused?.(taskLabel(task), header, text) ?? text) : text,
        );
        warnMissingProp(
            "GanttChart",
            "messages.saveFailed",
            text,
            "A save failed and nothing says so.",
        );
    }

    /**
     * Hands an edit to `onFieldEdit`. `saved` runs once the edit is certain, and then `after`, unless the person has moved on from
     * the editor while the save ran.
     */
    function report(
        task: GanttTask,
        f: ResolvedField,
        value: unknown,
        previous: unknown,
        saved: () => void,
        after?: () => void,
    ): void {
        const at = { taskId: task.id, fieldId: f.id };
        saveError = null;
        const certain = handOverEdit(() => onFieldEdit?.({ ...at, value, previous }), {
            busy: (on) => (savingField = on ? { ...at, header: f.header } : null),
            // Cleared first, so the same failure twice is announced twice.
            waiting: () => (statusMessage = labels.savingEdit?.(taskLabel(task), f.header) ?? ""),
            settle: (finish) => settle(".gantt-chart-field-editor", finish, after),
            saved,
            refused: (reason) =>
                refuse(task, f.header, reason, (text) => {
                    if (editingField?.taskId === at.taskId && editingField.fieldId === at.fieldId)
                        editingField = { ...editingField, error: text, invalid: true };
                    else saveError = { ...at, text };
                }),
        });
        if (certain) after?.();
    }

    /** What a settled save does: nothing once the component is gone, and `after` only if the person is still in the editor. */
    function settle(editor: string, finish: () => void, after?: () => void): void {
        if (!rootEl) return;
        const inEditor = rootEl.querySelector(editor) === document.activeElement;
        finish();
        if (inEditor && !editingField) after?.();
    }

    /** A choice commits at once. A select has no read-only state, so one made during a save is put back. */
    function onSelectChange(event: Event): void {
        if (editingField && waitsForSave())
            (event.currentTarget as HTMLSelectElement).value = String(editingField.draft ?? "");
        else commitAndFocus();
    }

    /** A press on another control of this component leaves the editor; the edit is saved once its click has arrived (P89-T1c). */
    const press = createEditPress();
    $effect(() => {
        if (rootEl) return press.watch(rootEl);
    });

    /** Leaving the editor commits it. Chromium also sends a blur when the editor is removed, by when another field may be open. */
    function onEditorBlur(taskId: string, fieldId: string): void {
        press.left(() => {
            if (editingField?.taskId === taskId && editingField.fieldId === fieldId)
                commitFieldEdit();
        });
    }

    /** Typing in the editor answers its message. */
    function clearInvalid(): void {
        if (!editingField || savingField) return;
        editingField.invalid = false;
        editingField.error = undefined;
    }

    async function startFieldEdit(task: GanttTask, f: ResolvedField): Promise<void> {
        if (!isFieldEditable(f) || waitsForSave()) return;
        saveError = null;
        editingTaskId = null;
        editingField = { taskId: task.id, fieldId: f.id, draft: fieldDraft(f, task.values) };
        await tick();
        const editor = rootEl?.querySelector<HTMLInputElement>(".gantt-chart-field-editor");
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

    const commitAndFocus = () => commitFieldEdit(() => void focusActiveCell());

    /** Accept the edit, or refuse it (keeping the editor open) when the value does not fit the field's type. `after` runs once it is accepted or unchanged. */
    function commitFieldEdit(after?: () => void): void {
        if (waitsForSave()) return;
        if (!editingField) return after?.();
        const { taskId, fieldId, draft } = editingField;
        const task = taskById.get(taskId);
        const f = resolvedFields.find((x) => x.id === fieldId);
        if (!task || !f) {
            editingField = null;
            return after?.();
        }
        const outcome = evaluateEdit(f, task.values, draft);
        if (outcome.invalid) {
            editingField.invalid = true;
            announce(
                (outcome.message
                    ? labels.editRefused?.(taskLabel(task), f.header, outcome.message)
                    : undefined) ?? labels.editInvalid?.(taskLabel(task), f.header),
            );
            return;
        }
        if (!outcome.changed) {
            editingField = null;
            return after?.();
        }
        const { value, previous, text } = outcome;
        report(
            task,
            f,
            value,
            previous,
            () => {
                editingField = null;
                history = recordEdit(history, { ownerId: taskId, fieldId, value, previous });
                announce(labels.editAnnouncement?.(taskLabel(task), f.header, text));
            },
            after,
        );
    }

    /** Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z (Ctrl+Y): put an earlier value back, or re-apply it, through `onFieldEdit`. */
    function stepHistory(direction: "undo" | "redo"): void {
        // Never over a later change (P80-T2): the field must still hold what the step left, and still be editable
        // (P98-T5), or the step is dropped.
        if (waitsForSave()) return;
        const stack = direction === "undo" ? history.undo : history.redo;
        const top = stack[stack.length - 1];
        if (!top) return;
        const task = taskById.get(top.ownerId);
        const f = resolvedFields.find((x) => x.id === top.fieldId);
        const now =
            task && f
                ? {
                      current: fieldValue(f, task.values),
                      equals: isFieldEditable(f) ? sameValue : () => false,
                  }
                : undefined;
        const step = direction === "undo" ? undoEdit(history, now) : redoEdit(history, now);
        if (step.skipped) {
            history = step.history;
            if (task && f) announce(labels.undoSkipped?.(taskLabel(task), f.header));
            return;
        }
        if (!step.record || !task || !f) return;
        const { fieldId, value, previous } = step.record;
        const restored = direction === "undo" ? previous : value;
        const replaced = direction === "undo" ? value : previous;
        const text =
            restored === null || restored === undefined
                ? ""
                : f.format
                  ? f.format(restored, { ...(task.values ?? {}), [fieldId]: restored })
                  : String(restored);
        report(task, f, restored, replaced, () => {
            // A step whose save failed is still there to try again.
            history = step.history;
            announce(
                (direction === "undo" ? labels.undoAnnouncement : labels.redoAnnouncement)?.(
                    taskLabel(task),
                    f.header,
                    text,
                ),
            );
        });
    }

    function cancelFieldEdit(): void {
        // A save under way cannot be called back, so its editor waits for the answer.
        if (waitsForSave()) return;
        editingField = null;
        void focusActiveCell();
    }

    function onFieldEditorKeydown(event: KeyboardEvent): void {
        // The editor owns its keys. While an IME composes, Enter, Escape and Tab belong to the IME: some browsers
        // report the confirming Enter with `isComposing` already false but keyCode 229.
        event.stopPropagation();
        if (event.isComposing || event.keyCode === 229) return;
        if (event.key === "Enter") {
            event.preventDefault();
            commitAndFocus();
        } else if (event.key === "Escape") {
            event.preventDefault();
            cancelFieldEdit();
        } else if (event.key === "Tab" && editingField) {
            // Tab commits and moves to the task's next (Shift+Tab: previous) editable field; past the last, it moves on.
            const task = taskById.get(editingField.taskId);
            const next = neighbourField(
                resolvedFields.filter(isFieldEditable),
                editingField.fieldId,
                event.shiftKey,
            );
            if (task && next) {
                event.preventDefault();
                commitFieldEdit(() => {
                    // Looked up again: it starts from what the save left, not from what it began with.
                    const now = taskById.get(task.id);
                    if (now) void startFieldEdit(now, next);
                });
            } else {
                commitFieldEdit();
            }
        }
    }

    const exportRows = $derived(
        exportScope === "visible"
            ? rows.map((r) => r.task)
            : flattenTasks(orderedTasks, new Set()).map((r) => r.task),
    );
    const hasExportButtons = $derived(
        !!labels.exportHeaders &&
            !!(labels.copy || labels.exportCsv || labels.exportTsv || labels.exportExcel),
    );
    const exportFieldList = $derived(exportableFields(resolvedFields));

    /** A civil date as a real date for the spreadsheet; an unscheduled task's empty date as null. */
    const exportDate = (iso: string | undefined): Date | null =>
        iso ? civilDateToDate(iso) : null;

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
        const headers = [h.task, h.start, h.end];
        if (h.percentComplete) headers.push(h.percentComplete);
        if (h.parent) headers.push(h.parent);
        if (h.dependsOn) headers.push(h.dependsOn);
        if (h.baselineStart) headers.push(h.baselineStart);
        if (h.baselineEnd) headers.push(h.baselineEnd);
        for (const f of exportFieldList) headers.push(f.header);
        const hasChildren = new Set(
            tasks
                .filter((t) => t.parentId != null && taskById.has(t.parentId))
                .map((t) => t.parentId as string),
        );
        const body = exportRows.map((task) => {
            const span = spanOf(task, hasChildren.has(task.id), ranges);
            const cells: unknown[] = [
                taskLabel(task),
                exportDate(span.start),
                exportDate(span.end),
            ];
            if (h.percentComplete) cells.push(task.percentComplete ?? null);
            if (h.parent)
                cells.push(
                    task.parentId != null && taskById.has(task.parentId)
                        ? taskLabel(taskById.get(task.parentId)!)
                        : null,
                );
            if (h.dependsOn) {
                cells.push(
                    (task.dependsOn ?? [])
                        .map((dep) => {
                            const id = typeof dep === "string" ? dep : dep.id;
                            const predecessor = taskById.get(id);
                            return predecessor ? taskLabel(predecessor) : id;
                        })
                        .join("; "),
                );
            }
            if (h.baselineStart) cells.push(exportDate(task.baseline?.start));
            if (h.baselineEnd) cells.push(exportDate(task.baseline?.end));
            for (const f of exportFieldList) cells.push(exportFieldCell(f, task.values));
            return cells;
        });
        if (format === "copy") {
            void finishCopy({ headers, rows: body });
            return;
        }
        const filename = exportFilename(exportBase, format);
        const blob = exportBlob({ headers, rows: body }, format, { sheetName: exportBase });
        if (onExport?.({ format, filename, taskCount: body.length, blob }) === false) return;
        downloadBlob(blob, filename);
        announce(labels.exportAnnouncement?.(format, body.length, filename));
    }

    // ---------------------------------------------------------------
    // Windowing (virtualize)
    // ---------------------------------------------------------------

    let scrollTop = $state(0);
    let scrollEl: HTMLDivElement | undefined = $state();
    type RenderItem =
        | { kind: "spacer"; height: number; key: string }
        | { kind: "row"; row: FlatRow; index: number; key: string };
    /** What renders: the rows in view plus the roving tab stop's row (so the grid never leaves the tab order), with spacers for the gaps. */
    const renderItems = $derived(
        windowRows(
            rows.length,
            virtualize,
            () => scrollTop,
            () => activeRow,
        ).map((item): RenderItem =>
            item.kind === "spacer"
                ? item
                : {
                      kind: "row",
                      row: rows[item.index],
                      index: item.index,
                      key: rows[item.index].task.id,
                  },
        ),
    );

    /** Bring a row into the scroll area (a virtualized chart renders only what is in view). */
    function revealRow(rowIndex: number): void {
        if (!virtualize) return;
        scrollTop = scrollToReveal(rowIndex, scrollTop, virtualize);
        if (scrollEl) scrollEl.scrollTop = scrollTop;
    }

    // ---------------------------------------------------------------
    // Hierarchy
    // ---------------------------------------------------------------

    function toggleCollapse(taskId: string): void {
        collapsedTaskIds = collapsed.has(taskId)
            ? collapsedTaskIds.filter((id) => id !== taskId)
            : [...collapsedTaskIds, taskId];
    }

    /** Every task that has children (the ones a collapse button applies to). */
    const parentIds = $derived(parentTaskIds(tasks));

    function setAllCollapsed(value: boolean): void {
        collapsedTaskIds = value ? parentIds : [];
    }

    // ---------------------------------------------------------------
    // Dependencies
    // ---------------------------------------------------------------

    function predecessorLabels(task: GanttTask): string[] {
        if (!task.dependsOn?.length) return [];
        return task.dependsOn.map((dep) => {
            const id = typeof dep === "string" ? dep : dep.id;
            const predecessor = taskById.get(id);
            const text = predecessor ? taskLabel(predecessor) : id;
            if (typeof dep === "string" || !labels.dependencyDetail) return text;
            return labels.dependencyDetail(text, dep.type ?? "e2s", dep.lag ?? 0);
        });
    }

    // ---------------------------------------------------------------
    // Baseline
    // ---------------------------------------------------------------

    const baselineId = (taskId: string) => `${baseId}-baseline-${taskId}`;

    function baselineVariance(task: GanttTask, currentEnd: string): number {
        return varianceDays(currentEnd, task.baseline!.end);
    }

    /** The ids a cell is described by: the dependency summary, then the baseline summary. */
    function describedBy(task: GanttTask, hasDeps: boolean): string | undefined {
        const ids: string[] = [];
        if (hasDeps && labels.dependencySummary) ids.push(dependencyId(task.id));
        if (task.baseline && labels.baselineSummary) ids.push(baselineId(task.id));
        return ids.length ? ids.join(" ") : undefined;
    }

    // ---------------------------------------------------------------
    // Edit — keyboard (composed DateTimePicker) and pointer (native DnD)
    // ---------------------------------------------------------------

    /** What a date or progress change is called while it is saved: the consumer's own labels, so no new words. */
    function changeName(task: GanttTask, start: string, end: string, percent?: number): string {
        if (
            percent !== undefined &&
            percent !== task.percentComplete &&
            start === task.start &&
            end === task.end
        )
            return labels.percentLabel ?? "";
        return [
            labels.startLabel ?? labels.exportHeaders?.start,
            labels.endLabel ?? labels.exportHeaders?.end,
        ]
            .filter(Boolean)
            .join(" – ");
    }

    /** Hands new dates to `onTaskChange`; `done` runs once they are certain. Waits its turn behind a save under way. */
    function applyChange(
        task: GanttTask,
        start: string,
        end: string,
        percentComplete?: number,
        done?: () => void,
    ): void {
        if (waitsForSave()) return;
        const header = changeName(task, start, end, percentComplete);
        const at = { taskId: task.id, fieldId: null };
        saveError = null;
        handOverEdit(
            () =>
                percentComplete === undefined
                    ? onTaskChange?.(task.id, start, end)
                    : onTaskChange?.(task.id, start, end, percentComplete),
            {
                busy: (on) => (savingField = on ? { ...at, header } : null),
                waiting: () => (statusMessage = labels.savingEdit?.(taskLabel(task), header) ?? ""),
                settle: (finish) => {
                    if (rootEl) finish();
                },
                saved: () => {
                    announce(labels.dateAnnouncement?.(taskLabel(task), start, end));
                    done?.();
                },
                refused: (reason) =>
                    refuse(task, header, reason, (text) => (saveError = { ...at, text })),
            },
        );
    }

    async function openEdit(task: GanttTask): Promise<void> {
        if (!canEdit || (savingField?.fieldId === null && waitsForSave())) return;
        editingTaskId = task.id;
        editStart = task.start ?? "";
        editEnd = task.end ?? "";
        editPercent = task.percentComplete != null ? String(task.percentComplete) : "";
        // Focus moves into the region it opened, onto the start date's field.
        await tick();
        rootEl
            ?.querySelector<HTMLElement>(".gantt-chart-edit-row .date-time-picker-input")
            ?.focus({ preventScroll: true });
    }

    /** A range entered end-first is saved start-first; Save is disabled while either date is empty. */
    function saveEdit(task: GanttTask): void {
        if (!editStart || !editEnd) return;
        const { start, end } = orderedRange(editStart, editEnd);
        const percent =
            labels.percentLabel && editPercent !== ""
                ? Math.min(100, Math.max(0, Math.round(Number(editPercent))))
                : undefined;
        const sent = [editStart, editEnd, editPercent];
        applyChange(task, start, end, Number.isFinite(percent) ? percent : undefined, () => {
            // Left open if something else has been typed, or another task's region opened, while the save ran.
            const typed = [editStart, editEnd, editPercent];
            if (editingTaskId === task.id && typed.every((value, i) => value === sent[i]))
                closeEdit();
        });
    }

    /** Closing either way returns focus to the grid's tab stop, unless the person has gone elsewhere while a save ran. */
    function closeEdit(): void {
        const region = rootEl?.querySelector(".gantt-chart-edit-row");
        const focused = document.activeElement;
        const away = !!focused && focused !== document.body && !region?.contains(focused);
        editingTaskId = null;
        if (!away) void focusActiveCell();
    }

    /** Cancel and Escape: a change on its way to the server cannot be taken back by closing. */
    function cancelEdit(): void {
        if (editingTaskId && savingDates(editingTaskId) && waitsForSave()) return;
        if (saveError?.fieldId === null) saveError = null;
        closeEdit();
    }

    function onEditKeydown(event: KeyboardEvent): void {
        // Escape cancels, unless a date picker's own dialog used it to close itself.
        if (event.key === "Escape" && !event.defaultPrevented) {
            event.preventDefault();
            cancelEdit();
        }
    }

    function onBarDragStart(task: GanttTask, event: DragEvent): void {
        draggingTaskId = task.id;
        resizingEdge = null;
        event.dataTransfer?.setData("text/plain", task.id);
    }

    /** Which edge of the dragged task's bar is being resized, or null for a whole-bar move. */
    let resizingEdge: "start" | "end" | null = null;

    function onHandleDragStart(task: GanttTask, edge: "start" | "end", event: DragEvent): void {
        event.stopPropagation();
        draggingTaskId = task.id;
        resizingEdge = edge;
        event.dataTransfer?.setData("text/plain", task.id);
    }

    function shiftTask(task: GanttTask, delta: 1 | -1, endOnly: boolean): void {
        const next = shiftedRange(task, columns, delta, endOnly);
        if (next) applyChange(task, next.start, next.end);
    }

    function onCellDragOver(event: DragEvent): void {
        if (draggingTaskId) event.preventDefault();
    }

    function onCellDrop(column: GanttColumn, event: DragEvent): void {
        event.preventDefault();
        if (readonly) return;
        const taskId = draggingTaskId ?? event.dataTransfer?.getData("text/plain");
        draggingTaskId = null;
        const task = taskId ? taskById.get(taskId) : undefined;
        const edge = resizingEdge;
        resizingEdge = null;
        // Resizing moves one edge to the dropped column; the other stays, and the range cannot invert.
        const next = task ? droppedRange(task, column, edge) : null;
        if (next) applyChange(task!, next.start, next.end);
    }

    // ---------------------------------------------------------------
    // Roving-tabindex grid keyboard navigation (WAI-ARIA APG Grid pattern)
    // ---------------------------------------------------------------

    async function focusActiveCell(): Promise<void> {
        await tick();
        rootEl
            ?.querySelector<HTMLElement>('.gantt-table-td[tabindex="0"]')
            ?.focus({ preventScroll: true });
    }

    /** The cursor follows focus however it arrives — a click, or a consumer's own focus(). */
    function selectTask(taskId: string): void {
        selectedTaskId = selectedTaskId === taskId ? undefined : taskId;
        onTaskSelect?.(selectedTaskId);
    }

    function onGridClick(event: MouseEvent): void {
        if (
            (event.target as HTMLElement).closest(
                "button, input, select, .gantt-chart-edit-row, .gantt-chart-field-editor",
            )
        )
            return;
        const taskId = (event.target as HTMLElement).closest<HTMLElement>("[data-task-id]")?.dataset
            .taskId;
        if (taskId) selectTask(taskId);
    }

    function onGridFocusin(event: FocusEvent): void {
        const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        focusedRow = Number(cell.dataset.row);
        focusedCol = Number(cell.dataset.col);
    }

    function moveFocus(row: number, col: number): void {
        focusedRow = Math.min(Math.max(row, 0), rows.length - 1);
        focusedCol = Math.min(Math.max(col, 0), columns.length - 1);
        revealRow(focusedRow);
        void focusActiveCell();
    }

    function onGridKeydown(event: KeyboardEvent): void {
        const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        // The horizontal arrows are visual: in a right-to-left layout the later date is on the left, so ArrowLeft goes forward.
        const key = logicalKey(event.key, isRtl(cell));
        const historyAction = onFieldEdit && !readonly ? historyKey(event) : null;
        if (historyAction) {
            event.preventDefault();
            stepHistory(historyAction);
            return;
        }
        if (event.key === "F2" && onFieldEdit) {
            // F2: edit the task's first editable field (the keyboard twin of clicking its value).
            const row = rows[activeRow];
            const first = resolvedFields.find(isFieldEditable);
            if (row && first) {
                event.preventDefault();
                void startFieldEdit(row.task, first);
            }
            return;
        }
        if (event.altKey && (key === "ArrowLeft" || key === "ArrowRight")) {
            // Alt+Arrow shifts the task one column; Alt+Shift+Arrow moves only its end (the keyboard twins of dragging the bar and its end handle).
            const row = rows[activeRow];
            if (
                row &&
                !row.hasChildren &&
                !readonly &&
                (event.target as HTMLElement).closest(".gantt-table-td")
            ) {
                event.preventDefault();
                shiftTask(row.task, key === "ArrowLeft" ? -1 : 1, event.shiftKey);
                return;
            }
        }
        // Type-ahead: letters typed in quick succession move to the next task whose label starts with them. A lone "s" stays the
        // select shortcut; it joins a prefix already in progress ("ds" for "Design Sprint").
        if (isTypeaheadKey(event) && (event.target as HTMLElement).closest(".gantt-table-td")) {
            const now = Date.now();
            const continuing = typeahead.prefix !== "" && now - typeahead.at <= TYPEAHEAD_WINDOW_MS;
            if (continuing || (event.key !== "s" && event.key !== "S")) {
                const state = nextTypeaheadState(typeahead, event.key, now, TYPEAHEAD_WINDOW_MS);
                const hit = findTypeaheadMatch(
                    rows.map((r) => taskLabel(r.task)),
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
                firstRow: 0,
                lastRow: rows.length - 1,
                lastCol: columns.length - 1,
                pageStep: pageStepFor(virtualize),
                rtl: isRtl(cell),
            },
        );
        if (move) {
            event.preventDefault();
            moveFocus(move.row, move.col);
            return;
        }
        switch (key) {
            case "s":
            case "S": {
                if (event.ctrlKey || event.metaKey || event.altKey) break;
                const row = rows[activeRow];
                if (row && (event.target as HTMLElement).closest(".gantt-table-td")) {
                    event.preventDefault();
                    selectTask(row.task.id);
                }
                break;
            }
            case "Enter":
            case " ": {
                event.preventDefault();
                const row = rows[activeRow];
                if (row && !row.hasChildren) void openEdit(row.task);
                break;
            }
        }
    }
</script>

<div
    bind:this={rootEl}
    class={`gantt-chart ${className}`.trim()}
    data-readonly={readonly ? "" : undefined}
    {...restProps}
>
    {#if labels.search}
        <SearchInput
            class="gantt-chart-search"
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
    {#if parentIds.length > 0 && (labels.expandAll || labels.collapseAll)}
        <div
            class="gantt-chart-collapse-all"
            role="group"
            aria-label={label}
        >
            {#if labels.expandAll}
                <button
                    type="button"
                    class="gantt-chart-expand-all-button"
                    disabled={collapsedTaskIds.length === 0}
                    onclick={() => setAllCollapsed(false)}>{labels.expandAll}</button
                >
            {/if}
            {#if labels.collapseAll}
                <button
                    type="button"
                    class="gantt-chart-collapse-all-button"
                    disabled={parentIds.every((id) => collapsed.has(id))}
                    onclick={() => setAllCollapsed(true)}>{labels.collapseAll}</button
                >
            {/if}
        </div>
    {/if}
    {#if hasExportButtons}
        <div
            class="gantt-chart-export"
            role="group"
            aria-label={labels.export}
        >
            {#if labels.copy}
                <button
                    type="button"
                    class="gantt-chart-export-button"
                    data-gantt-export-format="copy"
                    disabled={exportRows.length === 0}
                    onclick={() => runExport("copy")}>{labels.copy}</button
                >
            {/if}
            {#if labels.exportCsv}
                <button
                    type="button"
                    class="gantt-chart-export-button"
                    data-gantt-export-format="csv"
                    disabled={exportRows.length === 0}
                    onclick={() => runExport("csv")}>{labels.exportCsv}</button
                >
            {/if}
            {#if labels.exportTsv}
                <button
                    type="button"
                    class="gantt-chart-export-button"
                    data-gantt-export-format="tsv"
                    disabled={exportRows.length === 0}
                    onclick={() => runExport("tsv")}>{labels.exportTsv}</button
                >
            {/if}
            {#if labels.exportExcel}
                <button
                    type="button"
                    class="gantt-chart-export-button"
                    data-gantt-export-format="xlsx"
                    disabled={exportRows.length === 0}
                    onclick={() => runExport("xlsx")}>{labels.exportExcel}</button
                >
            {/if}
        </div>
    {/if}
    {#if labels.zoomIn || labels.zoomOut}
        <div
            class="gantt-chart-zoom"
            role="group"
            aria-label={label}
        >
            {#if labels.zoomOut}
                <button
                    type="button"
                    class="gantt-chart-zoom-out-button"
                    aria-label={labels.zoomOut}
                    disabled={zoomIndex <= 0}
                    onclick={() => zoom(-1)}>−</button
                >
            {/if}
            {#if labels.zoomIn}
                <button
                    type="button"
                    class="gantt-chart-zoom-in-button"
                    aria-label={labels.zoomIn}
                    disabled={zoomIndex >= ZOOM_ORDER.length - 1}
                    onclick={() => zoom(1)}>+</button
                >
            {/if}
        </div>
    {/if}
    <!-- The scroll area is structural: a virtualized chart renders only the rows in view inside it. -->
    <div
        bind:this={scrollEl}
        class={virtualize ? "gantt-chart-scroll" : "gantt-chart-body"}
        style={[
            virtualize ? `height:${virtualize.height}px;overflow:auto` : "",
            dependencyArrows ? "position:relative" : "",
        ]
            .filter(Boolean)
            .join(";") || undefined}
        onscroll={virtualize
            ? (e) => (scrollTop = (e.currentTarget as HTMLElement).scrollTop)
            : undefined}
    >
        <GanttTable
            {label}
            data-consumer-keys="true"
            {caption}
            onkeydown={onGridKeydown}
            onfocusin={onGridFocusin}
            onclick={onGridClick}
            aria-rowcount={virtualize ? rows.length + 1 : undefined}
        >
            <GanttTableThead>
                <GanttTableTr>
                    <GanttTableTH scope="col">{labels.taskColumnHeader ?? ""}</GanttTableTH>
                    {#each resolvedFields as f (f.id)}
                        <GanttTableTH
                            scope="col"
                            data-field={f.id}>{f.header}</GanttTableTH
                        >
                    {/each}
                    {#each columns as column, colIndex (column.start)}
                        {@const colMarkers = markersAt(colIndex)}
                        <GanttTableTH
                            scope="col"
                            data-today={todayColumns[colIndex] ? "" : undefined}
                            data-non-working={nonWorking[colIndex] ? "" : undefined}
                            data-weekend={weekendColumns[colIndex] ? "" : undefined}
                            data-unavailable={unavailableByColumn[colIndex].all
                                ? unavailableKinds(unavailableByColumn[colIndex].items)
                                : undefined}
                            data-partly-unavailable={!unavailableByColumn[colIndex].all &&
                            unavailableByColumn[colIndex].items.length
                                ? unavailableKinds(unavailableByColumn[colIndex].items)
                                : undefined}
                            data-marker={colMarkers.length
                                ? colMarkers.map((m) => m.kind ?? "marker").join(" ")
                                : undefined}
                        >
                            {labels.columnLabel?.(column.start, column.end, timeUnit) ??
                                column.start}
                            {#each colMarkers as marker (marker.date + (marker.kind ?? ""))}
                                {#if marker.label}<span class="gantt-chart-marker-label"
                                        >{marker.label}</span
                                    >{/if}
                            {/each}
                            {#each unavailableByColumn[colIndex].items as item (item.start + (item.end ?? "") + (item.kind ?? "") + (item.label ?? ""))}
                                {#if item.label}<span class="gantt-chart-unavailable-label"
                                        >{item.label}</span
                                    >{/if}
                            {/each}
                        </GanttTableTH>
                    {/each}
                </GanttTableTr>
            </GanttTableThead>
            <GanttTableTbody>
                {#each renderItems as item (item.key)}
                    {#if item.kind === "spacer"}
                        <tr
                            class="gantt-chart-spacer"
                            aria-hidden="true"
                            style={`height:${item.height}px`}
                            ><td colspan={columns.length + 1 + resolvedFields.length}></td></tr
                        >
                    {:else}
                        {@const row = item.row}
                        {@const rowIndex = item.index}
                        {@const { start, end } = rangeFor(row.task, row.hasChildren)}
                        {@const deps = predecessorLabels(row.task)}
                        <GanttTableTr
                            data-task-type={row.task.type}
                            data-critical={row.task.critical ? "" : undefined}
                            data-slack={row.task.slack}
                            aria-rowindex={virtualize ? rowIndex + 2 : undefined}
                            data-task-id={row.task.id}
                            aria-busy={savingDates(row.task.id) ? "true" : undefined}
                            data-unscheduled={!row.hasChildren && (!row.task.start || !row.task.end)
                                ? ""
                                : undefined}
                            aria-selected={selectedTaskId === row.task.id ? "true" : undefined}
                            data-selected={selectedTaskId === row.task.id ? "" : undefined}
                            {...taskAttrs?.(row.task) ?? {}}
                        >
                            <!-- Depth is data for the consumer's CSS (indentation), never an inline style. -->
                            <GanttTableTH
                                scope="row"
                                data-depth={row.depth}
                            >
                                {#if row.hasChildren && labels.collapseButton}
                                    <button
                                        type="button"
                                        class="gantt-chart-collapse-button"
                                        aria-expanded={!collapsed.has(row.task.id)}
                                        aria-label={labels.collapseButton(
                                            row.task,
                                            collapsed.has(row.task.id),
                                        )}
                                        onclick={() => toggleCollapse(row.task.id)}
                                    >
                                        {collapsed.has(row.task.id) ? "▸" : "▾"}
                                    </button>
                                {/if}
                                {#if searching}{#each highlightSegments(taskLabel(row.task), search) as part, i (i)}{#if part.match}<Mark
                                                class="gantt-chart-match">{part.text}</Mark
                                            >{:else}{part.text}{/if}{/each}{:else}{taskLabel(
                                        row.task,
                                    )}{/if}
                                {#if saveError?.fieldId === null && saveError.taskId === row.task.id && editingTaskId !== row.task.id}<span
                                        class="gantt-chart-field-error">{saveError.text}</span
                                    >{/if}
                                {#if row.task.critical && labels.criticalLabel}<span
                                        class="gantt-chart-critical-label"
                                        >{labels.criticalLabel}</span
                                    >{/if}
                                {#if deps.length > 0 && labels.dependencySummary}
                                    <span
                                        id={dependencyId(row.task.id)}
                                        class="gantt-chart-dependency-summary"
                                        hidden
                                    >
                                        {labels.dependencySummary(deps)}
                                    </span>
                                {/if}
                                {#if row.task.baseline && labels.baselineSummary}
                                    <span
                                        id={baselineId(row.task.id)}
                                        class="gantt-chart-baseline-summary"
                                        hidden
                                    >
                                        {labels.baselineSummary(
                                            taskLabel(row.task),
                                            row.task.baseline,
                                            baselineVariance(row.task, end),
                                        )}
                                    </span>
                                {/if}
                            </GanttTableTH>
                            {#each resolvedFields as f (f.id)}
                                {@const text = fieldText(f, row.task)}
                                {@const editable = isFieldEditable(f)}
                                {@const nameId = `${baseId}-fn-${row.task.id}-${f.id}`}
                                {@const valueId = `${baseId}-fv-${row.task.id}-${f.id}`}
                                <GanttTableTD
                                    data-field={f.id}
                                    data-type={f.type ?? "text"}
                                    data-align={f.align}
                                    aria-busy={savingField?.taskId === row.task.id &&
                                    savingField.fieldId === f.id
                                        ? "true"
                                        : undefined}
                                >
                                    {#if editingField && editingField.taskId === row.task.id && editingField.fieldId === f.id}
                                        {#if editorKind(f) === "select" || editorKind(f) === "radio"}
                                            <select
                                                class="gantt-chart-field-editor"
                                                aria-label={f.editLabel ?? f.header}
                                                aria-invalid={editingField.invalid
                                                    ? "true"
                                                    : undefined}
                                                oninput={clearInvalid}
                                                aria-describedby={editingField.error
                                                    ? `${baseId}-field-error`
                                                    : undefined}
                                                aria-disabled={savingField ? "true" : undefined}
                                                bind:value={
                                                    () => editingField?.draft,
                                                    (draft) => {
                                                        if (editingField && !savingField)
                                                            editingField.draft = draft ?? null;
                                                    }
                                                }
                                                onkeydown={onFieldEditorKeydown}
                                                onchange={onSelectChange}
                                                onblur={() => onEditorBlur(row.task.id, f.id)}
                                            >
                                                <option value=""></option>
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
                                                class="gantt-chart-field-editor"
                                                aria-describedby={editingField.error
                                                    ? `${baseId}-field-error`
                                                    : undefined}
                                                readonly={!!savingField}
                                                aria-label={f.editLabel ?? f.header}
                                                aria-invalid={editingField.invalid
                                                    ? "true"
                                                    : undefined}
                                                oninput={clearInvalid}
                                                type={editorKind(f) === "number"
                                                    ? "number"
                                                    : editorKind(f) === "date"
                                                      ? "date"
                                                      : editorKind(f) === "time"
                                                        ? "time"
                                                        : "text"}
                                                inputmode={editorKind(f) === "number"
                                                    ? "decimal"
                                                    : undefined}
                                                bind:value={editingField.draft}
                                                onkeydown={onFieldEditorKeydown}
                                                onblur={() => onEditorBlur(row.task.id, f.id)}
                                            />
                                        {/if}
                                        {#if editingField.error}
                                            <span
                                                class="gantt-chart-field-error"
                                                id={`${baseId}-field-error`}
                                                >{editingField.error}</span
                                            >
                                        {/if}
                                    {:else if editable}
                                        <span
                                            id={nameId}
                                            hidden>{f.header}</span
                                        >
                                        <button
                                            type="button"
                                            class="gantt-chart-field-button"
                                            id={valueId}
                                            tabindex="-1"
                                            aria-labelledby={`${nameId} ${valueId}`}
                                            onclick={() => void startFieldEdit(row.task, f)}
                                            >{text}</button
                                        >
                                    {:else}
                                        {text}
                                    {/if}
                                    {#if saveError?.text && saveError.taskId === row.task.id && saveError.fieldId === f.id}
                                        <span class="gantt-chart-field-error">{saveError.text}</span
                                        >
                                    {/if}
                                </GanttTableTD>
                            {/each}
                            {#each columns as column, colIndex (column.start)}
                                {@const inRange =
                                    !!start &&
                                    !!end &&
                                    rangesOverlap(column.start, column.end, start, end)}
                                {@const isMilestone = inRange && start === end}
                                {@const isToday = todayColumns[colIndex]}
                                {@const isLeadingCell =
                                    inRange &&
                                    rangesOverlap(column.start, column.end, start, start)}
                                <GanttTableTD
                                    data-row={rowIndex}
                                    data-col={colIndex}
                                    active={activeRow === rowIndex && activeCol === colIndex}
                                    data-in-range={inRange ? "" : undefined}
                                    data-milestone={isMilestone ? "" : undefined}
                                    data-today={isToday ? "" : undefined}
                                    data-non-working={nonWorking[colIndex] ? "" : undefined}
                                    data-weekend={weekendColumns[colIndex] ? "" : undefined}
                                    data-unavailable={unavailableByColumn[colIndex].all
                                        ? unavailableKinds(unavailableByColumn[colIndex].items)
                                        : undefined}
                                    data-partly-unavailable={!unavailableByColumn[colIndex].all &&
                                    unavailableByColumn[colIndex].items.length
                                        ? unavailableKinds(unavailableByColumn[colIndex].items)
                                        : undefined}
                                    data-marker={markersAt(colIndex).length ? "" : undefined}
                                    aria-describedby={describedBy(row.task, deps.length > 0)}
                                    data-baseline={row.task.baseline &&
                                    rangesOverlap(
                                        column.start,
                                        column.end,
                                        row.task.baseline.start,
                                        row.task.baseline.end,
                                    )
                                        ? ""
                                        : undefined}
                                    ondragover={onCellDragOver}
                                    ondrop={(e: DragEvent) => onCellDrop(column, e)}
                                >
                                    {#if isLeadingCell}
                                        <!-- svelte-ignore a11y_no_static_element_interactions -->
                                        <span
                                            class="gantt-chart-bar"
                                            data-percent-complete={row.task.percentComplete ??
                                                undefined}
                                            draggable={!row.hasChildren && !readonly
                                                ? "true"
                                                : undefined}
                                            ondragstart={(e: DragEvent) =>
                                                onBarDragStart(row.task, e)}
                                            >{#if !row.hasChildren && !readonly}<span
                                                    class="gantt-chart-bar-handle gantt-chart-bar-handle-start"
                                                    draggable="true"
                                                    aria-hidden="true"
                                                    ondragstart={(e: DragEvent) =>
                                                        onHandleDragStart(row.task, "start", e)}
                                                ></span>{/if}</span
                                        >
                                    {/if}
                                    {#if !row.hasChildren && !readonly && inRange && rangesOverlap(column.start, column.end, end, end)}
                                        <span
                                            class="gantt-chart-bar-handle gantt-chart-bar-handle-end"
                                            draggable="true"
                                            aria-hidden="true"
                                            ondragstart={(e: DragEvent) =>
                                                onHandleDragStart(row.task, "end", e)}
                                        ></span>
                                    {/if}
                                </GanttTableTD>
                            {/each}
                        </GanttTableTr>
                        {#if editingTaskId === row.task.id && canEdit && labels.dateTimePickerMessages}
                            <tr class="gantt-chart-edit-row">
                                <td
                                    colspan={columns.length + 1 + resolvedFields.length}
                                    onkeydown={onEditKeydown}
                                >
                                    <DateTimePicker
                                        label={labels.startLabel ?? ""}
                                        messages={labels.dateTimePickerMessages}
                                        mode="date"
                                        bind:value={editStart}
                                    />
                                    <DateTimePicker
                                        label={labels.endLabel ?? ""}
                                        messages={labels.dateTimePickerMessages}
                                        mode="date"
                                        bind:value={editEnd}
                                    />
                                    {#if labels.percentLabel}
                                        <label class="gantt-chart-percent-label">
                                            {labels.percentLabel}
                                            <input
                                                class="gantt-chart-percent-input"
                                                type="number"
                                                min="0"
                                                max="100"
                                                step="1"
                                                bind:value={editPercent}
                                            />
                                        </label>
                                    {/if}
                                    <button
                                        type="button"
                                        class="gantt-chart-save-button"
                                        disabled={!editStart || !editEnd}
                                        aria-disabled={savingDates(row.task.id)
                                            ? "true"
                                            : undefined}
                                        aria-describedby={saveError?.fieldId === null &&
                                        saveError.taskId === row.task.id
                                            ? `${baseId}-change-error`
                                            : undefined}
                                        onclick={() => saveEdit(row.task)}
                                    >
                                        {labels.saveLabel ?? ""}
                                    </button>
                                    <button
                                        type="button"
                                        class="gantt-chart-cancel-button"
                                        onclick={cancelEdit}
                                    >
                                        {labels.cancelLabel ?? ""}
                                    </button>
                                    {#if saveError?.fieldId === null && saveError.taskId === row.task.id}
                                        <span
                                            class="gantt-chart-field-error"
                                            id={`${baseId}-change-error`}>{saveError.text}</span
                                        >
                                    {/if}
                                </td>
                            </tr>
                        {/if}
                    {/if}
                {/each}
            </GanttTableTbody>
        </GanttTable>
        {#if dependencyArrows && arrows.length}
            <svg
                class="gantt-chart-dependency-arrows"
                aria-hidden="true"
                focusable="false"
                width={overlaySize.width}
                height={overlaySize.height}
                style="position:absolute;left:0;top:0;pointer-events:none"
            >
                <defs>
                    <marker
                        id={arrowHeadId}
                        markerWidth="6"
                        markerHeight="6"
                        refX="6"
                        refY="3"
                        orient="auto"
                        markerUnits="userSpaceOnUse"
                        ><path
                            d="M0 0L6 3L0 6z"
                            fill="currentColor"
                        /></marker
                    >
                </defs>
                {#each arrows as arrow (arrow.key)}
                    <path
                        class="gantt-chart-dependency-arrow"
                        data-from={arrow.from}
                        data-to={arrow.to}
                        data-dependency-type={arrow.kind}
                        d={arrow.d}
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.5"
                        marker-end={`url(#${arrowHeadId})`}
                    />
                {/each}
            </svg>
        {/if}
    </div>

    <p
        class="gantt-chart-status"
        aria-live="polite"
    >
        {statusMessage}
    </p>
</div>
