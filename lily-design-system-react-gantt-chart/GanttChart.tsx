import * as React from "react";
import {
    GanttTable,
    GanttTableTD,
    GanttTableTH,
    GanttTableTbody,
    GanttTableThead,
    GanttTableTr,
    Mark,
    SearchInput,
} from "@lilydesignsystem/react-headless";
import DateTimePicker, { parseIsoDate, toEpochDay } from "@lilydesignsystem/react-date-time-picker";
import type { DateTimePickerLabels } from "@lilydesignsystem/react-date-time-picker";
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
import { createEditPress, type EditPress } from "./edit-press";
import { warnMissingProp } from "./dev-warning";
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
    draftOf,
    evaluateEdit,
    exportFieldCell,
    exportableFields,
    fieldText,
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
    compareISO,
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
} from "./gantt-chart-layout";

/**
 * A typed field a task carries (an owner, a status, an estimate), shown as a column between the task name and the timeline and
 * read from `task.values[id]`. A bundle of display, sort and export defaults from the data grid's cell types.
 */
export type GanttField = FieldDef;

/** What `onExport` receives. Return `false` to take over the download. */
export type GanttExport = { format: ExportFormat; filename: string; taskCount: number; blob: Blob };

/** What `onFieldEdit` receives. */
export type GanttFieldEdit = { taskId: string; fieldId: string; value: unknown; previous: unknown };

/** A dependency with its type (`e2s` finish-to-start, `s2s`, `s2e`, `e2e`) and lag in days; data and text only. */
export type GanttDependency = { id: string; type?: "e2s" | "s2s" | "s2e" | "e2e"; lag?: number };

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
    /** Class hook only: becomes `data-task-type` on the row (e.g. "design", "review"). */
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

export type GanttTimeUnit = "day" | "week" | "month";

/**
 * Every field is optional, but its presence gates the control it
 * names — no baked-in English fallback, matching every other
 * helper's label-gating convention. See spec/index.md §5.
 */
export type GanttLabels = {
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
    dateTimePickerLabels?: DateTimePickerLabels;
    saveLabel?: string;
    /** Visible text on a task with `critical: true` (e.g. "Critical path"), beside its label: the state is never colour-only, and the task label itself (also used in "depends on" text) stays unchanged. */
    criticalLabel?: string;
    cancelLabel?: string;
    dependencySummary?: (predecessorLabels: string[]) => string;
    dateAnnouncement?: (taskLabel: string, start: string, end: string) => string;
    /** Accessible name for the zoom-in button (finer columns). Gates the button. */
    zoomIn?: string;
    /** Accessible name for the zoom-out button (coarser columns). Gates the button. */
    zoomOut?: string;
    /** Announced after a zoom step with the new unit. */
    zoomAnnouncement?: (timeUnit: GanttTimeUnit) => string;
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

/** Public props for GanttChart. See `spec/index.md` §5 for the contract. */
export type Props = Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "children"> & {
    /** Accessible name for the chart, passed through to GanttTable. */
    label: string;
    /** Optional visible caption, passed through to GanttTable. */
    caption?: string;
    /** The chart's own overall time range. */
    range: { start: string; end: string };
    /** Task data. */
    tasks: GanttTask[];
    /** Column granularity. Controlled when given; the zoom buttons (shown when `labels.zoomIn` / `labels.zoomOut` name them) step it month ↔ week ↔ day. */
    timeUnit?: GanttTimeUnit;
    /** Called with the new unit when a zoom button is pressed. */
    onTimeUnitChange?: (timeUnit: GanttTimeUnit) => void;
    /** The selected task's id. Controlled when given. A click on a task's row or the `s` key on it selects (again deselects); the row gets `aria-selected` and `data-selected`. */
    selectedTaskId?: string;
    /** Called with the task id when selection changes, or `undefined` when it clears. */
    onTaskSelect?: (taskId: string | undefined) => void;
    /** Ids of collapsed parent tasks. Controlled when given; the collapse buttons, `labels.expandAll` and `labels.collapseAll` change it. */
    collapsedTaskIds?: string[];
    defaultCollapsedTaskIds?: string[];
    onCollapsedTaskIdsChange?: (collapsedTaskIds: string[]) => void;
    /** Extra attributes on each task's row (for example `data-team`); merged after Lily's own. */
    taskAttrs?: (task: GanttTask) => Record<string, unknown>;
    /** ISO date marking "today"; never computed internally (stays SSR-safe). */
    today?: string;
    /** Dated markers; each marks the column that contains its date with `data-marker`. */
    markers?: GanttMarker[];
    /** Consumer's own working calendar; a column is `data-non-working` when every day in it is non-working. */
    isNonWorking?: (isoDate: string) => boolean;
    /** Weekdays to shade (0 = Sunday … 6 = Saturday), for example `[0, 6]` or `[5, 6]`. Never defaulted: the weekend is the consumer's locale. Marks day columns `data-weekend` on the header and every cell; week and month columns are not marked. Shading itself is CSS. */
    weekends?: number[];
    /** Days nobody works — holidays, time off, closures — as dated ranges `{ start, end?, kind?, label? }` (`end` defaults to `start`). A column every day of which is covered gets `data-unavailable="<kinds>"` (the entries' `kind`s, `unavailable` when none) on the header and every cell; a column only partly covered gets `data-partly-unavailable` instead. A `label` is rendered as text in the header (`.gantt-chart-unavailable-label`), so the day is never colour-only. Use `weekends` for the weekend and `markers` for a single dated flag. Shading and stripes are CSS. */
    unavailable?: Unavailable[];
    /** Search: shows only the tasks whose text contains every word of it (any order, ignoring case and diacritics), plus their ancestors so the hierarchy stays readable; matches are wrapped in `<mark class="gantt-chart-match">`. While searching, collapsed parents show the matches under them. Escape in the field clears it. Controlled when given. Needs `labels.search` for the field; the prop works without. */
    search?: string;
    /** Initial search when uncontrolled. */
    defaultSearch?: string;
    /** Called with the new search after every change. */
    onSearchChange?: (search: string) => void;
    /** Hides tasks for which it returns false (a status, owner or date filter). Combines with `search`; like a search match, a passing task keeps its ancestors. */
    filter?: (task: GanttTask) => boolean;
    /** Orders tasks among their siblings (stable; the hierarchy itself is kept: a child stays under its parent). Without it tasks keep the order of `tasks`. */
    compare?: (a: GanttTask, b: GanttTask) => number;
    /** The text `search` looks in. Defaults to the task's label and every field's text. */
    searchText?: (task: GanttTask) => string;
    /** Draw an arrow from each predecessor's bar to its dependent task's, by the dependency's type. An `aria-hidden` SVG overlay measured from the rendered cells; the dependencies stay available as text through `labels.dependencySummary`. Drawn only between rendered rows. */
    dependencyArrows?: boolean;
    /** Suppress editing, drag and the edit region; navigation and collapse still work. */
    readonly?: boolean;
    /** Resolves a task to its display label. Defaults to `task.label`. */
    taskLabel?: (task: GanttTask) => string;
    /**
     * Called with a task's new dates (and progress), by pointer, keyboard or the edit region. The consumer updates
     * `tasks`. Return a promise when the save can fail: the task is `aria-busy` and the edit region stays open until it
     * settles, and one that rejects says so, with `labels.savingEdit` and `labels.saveFailed` naming the change by your
     * Start, End or progress labels. Reject with text to give the person your own reason.
     */
    onTaskChange?: (
        taskId: string,
        start: string,
        end: string,
        percentComplete?: number,
    ) => unknown;
    /** User-facing strings. See GanttLabels — presence gates each control. */
    labels?: GanttLabels;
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
    /** Called before the download with the finished file. Return `false` to skip the built-in download. */
    onExport?: (info: GanttExport) => boolean | void;
    /** Called before a copy puts text on the clipboard. Return `false` to take over (nothing is copied). */
    onCopy?: (copy: { text: string; rowCount: number }) => boolean | void;
    /** Renders only the task rows in view (windowing). The chart gets a scroll area of `height` px; every row is assumed `rowHeight` px tall. */
    virtualize?: { rowHeight: number; height: number; overscan?: number };
    /** Extra CSS class on the root. */
    className?: string;
};

// The chart's layout rules (civil dates, columns, hierarchy, search, column flags, zoom, moves, windowing) are in
// gantt-chart-layout.ts, shared with the other catalogs. The baseline's day count uses date-time-picker's own parser.

/** Days between two ISO dates, via `date-time-picker`'s own epoch-day arithmetic. */
function epochDaysBetween(startIso: string, endIso: string): number {
    const start = parseIsoDate(startIso);
    const end = parseIsoDate(endIso);
    if (!start || !end) return 0;
    return toEpochDay(end) - toEpochDay(start);
}

export type GanttColumn = LayoutColumn;
type FlatRow = LayoutRow<GanttTask>;

export {
    compareISO,
    effectiveRange,
    effectiveRanges,
    endOfMonth,
    flattenTasks,
    generateColumns,
} from "./gantt-chart-layout";

export function GanttChart({
    label,
    caption,
    range,
    tasks,
    timeUnit: timeUnitProp,
    onTimeUnitChange,
    selectedTaskId: selectedTaskIdProp,
    onTaskSelect,
    collapsedTaskIds: collapsedProp,
    defaultCollapsedTaskIds = [],
    onCollapsedTaskIdsChange,
    taskAttrs,
    today,
    markers = [],
    isNonWorking,
    weekends,
    unavailable,
    search: searchProp,
    defaultSearch = "",
    onSearchChange,
    filter,
    compare,
    searchText,
    dependencyArrows = false,
    readonly = false,
    taskLabel = (task: GanttTask) => task.label,
    onTaskChange,
    labels = {},
    fields,
    locale,
    onFieldEdit,
    exportFilename: exportBase = "gantt-chart",
    exportScope = "all",
    onExport,
    onCopy,
    virtualize,
    className = "",
    ...restProps
}: Props): React.ReactElement {
    const baseId = `gantt-chart-${React.useId()}`;
    const dependencyId = (taskId: string) => `${baseId}-deps-${taskId}`;

    const rootRef = React.useRef<HTMLDivElement | null>(null);
    /** A press on another control of this component leaves the editor; the edit is saved once its click has arrived (P89-T1c). */
    const pressRef = React.useRef<EditPress | null>(null);
    React.useEffect(() => (pressRef.current = createEditPress()).watch(rootRef.current!), []);
    const [statusMessage, setStatusMessage] = React.useState("");
    const [timeUnitState, setTimeUnitState] = React.useState<GanttTimeUnit>(timeUnitProp ?? "day");
    const timeUnit = timeUnitProp ?? timeUnitState;
    const [selectedState, setSelectedState] = React.useState<string | undefined>(undefined);
    const selectedTaskId = selectedTaskIdProp ?? selectedState;
    const resizingEdgeRef = React.useRef<"start" | "end" | null>(null);
    const [collapsedInner, setCollapsedInner] = React.useState<string[]>(defaultCollapsedTaskIds);
    const collapsedTaskIds = collapsedProp ?? collapsedInner;
    const collapsed = React.useMemo<ReadonlySet<string>>(
        () => new Set(collapsedTaskIds),
        [collapsedTaskIds],
    );
    function commitCollapsed(next: string[]): void {
        if (collapsedProp === undefined) setCollapsedInner(next);
        onCollapsedTaskIdsChange?.(next);
    }
    const [focusedRow, setFocusedRow] = React.useState(0);
    const [focusedCol, setFocusedCol] = React.useState(0);

    const [editingTaskId, setEditingTaskId] = React.useState<string | null>(null);
    const [editStart, setEditStart] = React.useState("");
    const [editEnd, setEditEnd] = React.useState("");
    const [editPercent, setEditPercent] = React.useState("");

    const draggingTaskIdRef = React.useRef<string | null>(null);
    /**
     * Focus to move after the next commit: the grid's tab stop, or the edit
     * region's start field. Only ever set by a user action, so mounting the
     * chart never takes focus from the page.
     */
    const pendingFocusRef = React.useRef<
        "cell" | "edit" | "field" | { taskId: string; fieldId: string } | null
    >(null);

    const columns = React.useMemo(
        () => generateColumns(range, timeUnit),
        [range.start, range.end, timeUnit],
    );
    const ranges = React.useMemo(() => effectiveRanges(tasks), [tasks]);
    const taskById = React.useMemo(() => new Map(tasks.map((t) => [t.id, t])), [tasks]);
    // Type defaults (format, compare, export value) resolved once per `fields` / `locale` change, never per task or keystroke.
    const resolvedFields = React.useMemo(() => resolveFields(fields, locale), [fields, locale]);
    const [searchInner, setSearchInner] = React.useState(defaultSearch);
    const search = searchProp ?? searchInner;
    const searching = search.trim() !== "";
    const narrowing = searching || !!filter;
    const defaultSearchText = (task: GanttTask): string =>
        [taskLabel(task), ...resolvedFields.map((f) => fieldText(f, task.values))].join(" ");
    /** The tasks the search matches, found once per query / task change. */
    const matchedIds = React.useMemo(
        () => matchedTaskIds(tasks, { filter, search, text: searchText ?? defaultSearchText }),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [tasks, search, filter, searchText, resolvedFields, narrowing, searching],
    );
    /** Matches plus their ancestors, so a match is never shown without its context. */
    const shownIds = React.useMemo(
        () => (matchedIds ? withAncestors(matchedIds, taskById) : null),
        [matchedIds, taskById],
    );
    // Searching ignores collapse (a match under a collapsed parent must be findable); clearing the search restores it.
    const orderedTasks = React.useMemo(() => orderTasks(tasks, compare), [tasks, compare]);
    const rows = visibleRows(orderedTasks, collapsed, shownIds);
    // Markers and today per column, found once per change rather than once per cell per render.
    const markersByColumn = React.useMemo(
        () => columnMarkers(columns, markers),
        [columns, markers],
    );
    const markersAt = (colIndex: number): GanttMarker[] => markersByColumn[colIndex] ?? [];
    const todayColumns = React.useMemo(() => columnsHoldingToday(columns, today), [columns, today]);

    // The roving cursor, clamped to the cells that exist now: collapsing a parent
    // can remove the row it named, and the grid must never leave the tab order.
    const activeRow = Math.min(focusedRow, rows.length - 1);
    const activeCol = Math.min(focusedCol, columns.length - 1);

    /** Editing needs every label its controls show; an unnamed Save is worse than none. */
    const canEdit =
        !readonly &&
        !!labels.dateTimePickerLabels &&
        !!labels.startLabel &&
        !!labels.endLabel &&
        !!labels.saveLabel &&
        !!labels.cancelLabel;

    const nonWorking = React.useMemo(
        () => nonWorkingColumns(columns, isNonWorking),
        [columns, isNonWorking],
    );

    // What `unavailable` holds per column, found once per `unavailable` / `columns` change.
    const unavailableByColumn = React.useMemo(
        () => columns.map((column) => unavailableIn(unavailable, column.start, column.end)),
        [columns, unavailable],
    );

    // Day columns that fall on a shaded weekday.
    const weekendColumns = React.useMemo(
        () => columnsOnWeekends(columns, weekends),
        [columns, weekends],
    );

    function rangeFor(task: GanttTask, hasChildren: boolean): { start: string; end: string } {
        return spanOf(task, hasChildren, ranges);
    }

    function announce(message: string | undefined): void {
        if (message) setStatusMessage(message);
    }

    // Announce how many tasks match after the search changes (not on the first render).
    const searchAnnouncedRef = React.useRef(false);
    React.useEffect(() => {
        if (!searchAnnouncedRef.current) {
            searchAnnouncedRef.current = true;
            return;
        }
        if (matchedIds) announce(labels.searchAnnouncement?.(matchedIds.size, tasks.length));
        else if (search === "") announce(labels.searchAnnouncement?.(tasks.length, tasks.length));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    // ---------------------------------------------------------------
    // Typed fields, inline editing, export
    // ---------------------------------------------------------------

    const isFieldEditable = (f: GanttField) => !!onFieldEdit && !readonly && isEditableField(f);

    /** The field being edited, if any: the draft is the editor's text. A ref mirrors it so a blur that lands in the same event as Enter sees it cleared. */
    type Editing = {
        taskId: string;
        fieldId: string;
        draft: Draft;
        invalid?: boolean;
        error?: string;
    };
    const [editingField, setEditingFieldState] = React.useState<Editing | null>(null);
    const editingFieldRef = React.useRef<Editing | null>(null);
    function setEditingField(next: Editing | null): void {
        editingFieldRef.current = next;
        setEditingFieldState(next);
    }

    /** A field, or a task's dates (no `fieldId`), and what it says when its save failed with no editor open. */
    type SaveAt = { taskId: string; fieldId: string | null; header: string; error?: string };
    // One save at a time, so its answer always has a field to go back to (P89-T1b). Handlers read the ref; the state draws.
    const savingRef = React.useRef<SaveAt | null>(null);
    const [saving, setSavingState] = React.useState<SaveAt | null>(null);
    const [saveError, setSaveError] = React.useState<SaveAt | null>(null);
    function setSaving(next: SaveAt | null): void {
        savingRef.current = next;
        setSavingState(next);
    }
    type FieldAt = { taskId: string; fieldId: string; error?: string };
    const isAt = <T extends { taskId: string; fieldId: string | null }>(
        at: T | null,
        taskId: string,
        fieldId: string,
    ): at is T => at?.taskId === taskId && at.fieldId === fieldId;
    const savingDates = (at: SaveAt | null, taskId: string): boolean =>
        at?.taskId === taskId && at.fieldId === null;

    /** Whether an edit has to wait for the save under way; says which one it waits for. */
    function waitsForSave(): boolean {
        const at = savingRef.current;
        if (!at) return false;
        const task = taskById.get(at.taskId);
        if (task) announce(labels.savingEdit?.(taskLabel(task), at.header));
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
            "labels.saveFailed",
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
        setSaveError(null);
        const certain = handOverEdit(() => onFieldEdit?.({ ...at, value, previous }), {
            busy: (on) => setSaving(on ? { ...at, header: f.header } : null),
            // Cleared first, so the same failure twice is announced twice.
            waiting: () => setStatusMessage(labels.savingEdit?.(taskLabel(task), f.header) ?? ""),
            settle: (finish) => settle(".gantt-chart-field-editor", finish, after),
            saved,
            refused: (reason) =>
                refuse(task, f.header, reason, (text) => {
                    const current = editingFieldRef.current;
                    if (current && isAt<FieldAt>(current, at.taskId, at.fieldId))
                        setEditingField({ ...current, error: text, invalid: true });
                    else setSaveError({ ...at, header: f.header, error: text });
                }),
        });
        if (certain) after?.();
    }

    /** What a settled save does: nothing once the component is gone, and `after` only if the person is still in the editor. */
    function settle(editor: string, finish: () => void, after?: () => void): void {
        const root = rootRef.current;
        if (!root) return;
        const inEditor = root.querySelector(editor) === document.activeElement;
        finish();
        if (inEditor && !editingFieldRef.current) after?.();
    }

    /** Typing in the editor answers its message. */
    function setDraft(draft: Draft): void {
        const current = editingFieldRef.current;
        if (!current) return;
        setEditingField({ taskId: current.taskId, fieldId: current.fieldId, draft });
    }

    /** A choice commits at once. A select has no read-only state, so one made during a save is not taken. */
    function onSelectChange(value: string): void {
        if (waitsForSave()) return;
        setDraft(value);
        commitAndFocus();
    }

    /** What a field says beside it when its save failed. */
    function fieldError(taskId: string, fieldId: string): React.ReactNode {
        const at = [editingField, saveError].find(
            (x) => x?.error && isAt<NonNullable<typeof x>>(x, taskId, fieldId),
        );
        return (
            at && (
                <span
                    className="gantt-chart-field-error"
                    id={`${baseId}-fe-${taskId}-${fieldId}`}
                >
                    {at.error}
                </span>
            )
        );
    }

    function startFieldEdit(task: GanttTask, f: ResolvedField): void {
        if (!isFieldEditable(f) || waitsForSave()) return;
        setSaveError(null);
        setEditingTaskId(null);
        setEditingField({ taskId: task.id, fieldId: f.id, draft: draftOf(f, task.values) });
        pendingFocusRef.current = "field";
    }

    /** Accept the edit and go back to the cell. */
    function commitAndFocus(): void {
        commitFieldEdit(() => {
            pendingFocusRef.current = "cell";
        });
    }

    /** Accept the edit, or refuse it (keeping the editor open) when the value does not fit the field's type. `after` runs once it is accepted or unchanged. */
    function commitFieldEdit(after?: () => void): void {
        if (waitsForSave()) return;
        const current = editingFieldRef.current;
        if (!current) return;
        const { taskId, fieldId, draft } = current;
        const task = taskById.get(taskId);
        const f = resolvedFields.find((x) => x.id === fieldId);
        if (!task || !f) {
            setEditingField(null);
            return after?.();
        }
        const outcome = evaluateEdit(f, task.values, draft);
        if (outcome.invalid) {
            setEditingField({ ...current, invalid: true });
            announce(
                (outcome.message
                    ? labels.editRefused?.(taskLabel(task), f.header, outcome.message)
                    : undefined) ?? labels.editInvalid?.(taskLabel(task), f.header),
            );
            return;
        }
        if (!outcome.changed) {
            setEditingField(null);
            return after?.();
        }
        const { value, previous, text } = outcome;
        report(
            task,
            f,
            value,
            previous,
            () => {
                setEditingField(null);
                historyRef.current = recordEdit(historyRef.current, {
                    ownerId: taskId,
                    fieldId,
                    value,
                    previous,
                });
                announce(labels.editAnnouncement?.(taskLabel(task), f.header, text));
            },
            after,
        );
    }

    /** Accepted field edits, for Ctrl/Cmd+Z. The consumer owns the data, so an undo is reported through `onFieldEdit` like any edit. */
    const historyRef = React.useRef<EditHistory>(EMPTY_HISTORY);

    /** Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z (Ctrl+Y): put an earlier value back, or re-apply it, through `onFieldEdit`. */
    function stepHistory(direction: "undo" | "redo"): void {
        // Never over a later change (P80-T2): the field must still hold what the step left, and still be editable
        // (P98-T5), or the step is dropped.
        if (waitsForSave()) return;
        const stack = direction === "undo" ? historyRef.current.undo : historyRef.current.redo;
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
        const step =
            direction === "undo"
                ? undoEdit(historyRef.current, now)
                : redoEdit(historyRef.current, now);
        if (step.skipped) {
            historyRef.current = step.history;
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
            historyRef.current = step.history;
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
        setEditingField(null);
        pendingFocusRef.current = "cell";
    }

    function onFieldEditorKeyDown(event: React.KeyboardEvent): void {
        // The editor owns its keys. While an IME composes, Enter, Escape and Tab belong to the IME: some browsers
        // report the confirming Enter with `isComposing` already false but keyCode 229.
        event.stopPropagation();
        if (event.nativeEvent.isComposing || event.keyCode === 229) return;
        if (event.key === "Enter") {
            event.preventDefault();
            commitAndFocus();
        } else if (event.key === "Escape") {
            event.preventDefault();
            cancelFieldEdit();
        } else if (event.key === "Tab" && editingFieldRef.current) {
            // Tab commits and moves to the task's next (Shift+Tab: previous) editable field; past the last, it moves on.
            const current = editingFieldRef.current;
            const task = taskById.get(current.taskId);
            const next = neighbourField(
                resolvedFields.filter(isFieldEditable),
                current.fieldId,
                event.shiftKey,
            );
            if (task && next) {
                event.preventDefault();
                const { taskId } = current;
                // Opened after the next render, so it starts from what the save left, not from what it began with.
                commitFieldEdit(() => {
                    pendingFocusRef.current = { taskId, fieldId: next.id };
                });
            } else {
                commitFieldEdit();
            }
        }
    }

    const exportRows =
        exportScope === "visible"
            ? rows.map((r) => r.task)
            : flattenTasks(orderedTasks, new Set<string>()).map((r) => r.task);
    const hasExportButtons =
        !!labels.exportHeaders &&
        !!(labels.copy || labels.exportCsv || labels.exportTsv || labels.exportExcel);

    /** A civil date as a real date for the spreadsheet; an unscheduled task's empty date as null. */
    const exportDate = (iso: string | undefined): Date | null =>
        iso ? civilDateToDate(iso) : null;

    async function finishCopy(table: { headers: string[]; rows: unknown[][] }): Promise<void> {
        const text = toClipboardText(table);
        if (onCopy?.({ text, rowCount: table.rows.length }) === false) return;
        const ok = await copyToClipboard(text);
        announce(ok ? labels.copyAnnouncement?.(table.rows.length) : labels.copyFailed);
    }

    function runExport(format: ExportFormat | "copy"): void {
        const h = labels.exportHeaders;
        if (!h) return;
        const exportFields = exportableFields(resolvedFields);
        const headers = [h.task, h.start, h.end];
        if (h.percentComplete) headers.push(h.percentComplete);
        if (h.parent) headers.push(h.parent);
        if (h.dependsOn) headers.push(h.dependsOn);
        if (h.baselineStart) headers.push(h.baselineStart);
        if (h.baselineEnd) headers.push(h.baselineEnd);
        for (const f of exportFields) headers.push(f.header);
        const hasChildren = new Set(
            tasks
                .filter((t) => t.parentId != null && taskById.has(t.parentId))
                .map((t) => t.parentId as string),
        );
        const body = exportRows.map((task) => {
            const span = hasChildren.has(task.id)
                ? (ranges.get(task.id) ?? { start: "", end: "" })
                : { start: task.start ?? "", end: task.end ?? "" };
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
            for (const f of exportFields) cells.push(exportFieldCell(f, task.values));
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

    const [scrollTop, setScrollTop] = React.useState(0);
    const scrollRef = React.useRef<HTMLDivElement | null>(null);

    // ---------------------------------------------------------------
    // Dependency arrows (an aria-hidden overlay measured from the rendered cells)
    // ---------------------------------------------------------------

    type Arrow = { key: string; from: string; to: string; kind: string; d: string };
    const [arrows, setArrows] = React.useState<Arrow[]>([]);
    const [overlaySize, setOverlaySize] = React.useState({ width: 0, height: 0 });
    const arrowHeadId = `${baseId}-arrowhead`;
    type RenderItem =
        | { kind: "spacer"; height: number; key: string }
        | { kind: "row"; row: (typeof rows)[number]; index: number; key: string };
    /** What renders: the rows in view plus the roving tab stop's row (so the grid never leaves the tab order), with spacers for the gaps. */
    const renderItems: RenderItem[] = windowRows(
        rows.length,
        virtualize,
        () => scrollTop,
        () => activeRow,
    ).map((item) =>
        item.kind === "spacer"
            ? item
            : {
                  kind: "row",
                  row: rows[item.index],
                  index: item.index,
                  key: rows[item.index].task.id,
              },
    );

    const measureArrows = React.useCallback((): void => {
        const el = scrollRef.current;
        if (!dependencyArrows || !el) {
            setArrows((previous) => (previous.length ? [] : previous));
            return;
        }
        const host = el.getBoundingClientRect();
        const dx = el.scrollLeft - host.left;
        const dy = el.scrollTop - host.top;
        const boxes = new Map<string, ArrowBox>();
        el.querySelectorAll<HTMLElement>("tr[data-task-id]").forEach((tr) => {
            const cells = tr.querySelectorAll<HTMLElement>("td[data-in-range]");
            if (!cells.length) return;
            const first = cells[0].getBoundingClientRect();
            const last = cells[cells.length - 1].getBoundingClientRect();
            boxes.set(tr.dataset.taskId ?? "", {
                left: first.left + dx,
                right: last.right + dx,
                top: first.top + dy,
                bottom: first.bottom + dy,
            });
        });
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
        setArrows((previous) =>
            JSON.stringify(previous) === JSON.stringify(next) ? previous : next,
        );
        setOverlaySize((previous) =>
            previous.width === el.scrollWidth && previous.height === el.scrollHeight
                ? previous
                : { width: el.scrollWidth, height: el.scrollHeight },
        );
    }, [dependencyArrows, taskById]);

    // Re-measure after every render that could move a bar (a no-op when nothing changed), and when the table's own size changes.
    React.useEffect(() => {
        measureArrows();
    });
    React.useEffect(() => {
        const table = scrollRef.current?.querySelector("table");
        if (!dependencyArrows || !table || typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(() => measureArrows());
        observer.observe(table);
        return () => observer.disconnect();
    }, [dependencyArrows, measureArrows]);

    /** Bring a row into the scroll area (a virtualized chart renders only what is in view). */
    function revealRow(rowIndex: number): void {
        if (!virtualize) return;
        const next = scrollToReveal(rowIndex, scrollTop, virtualize);
        if (next !== scrollTop) {
            setScrollTop(next);
            if (scrollRef.current) scrollRef.current.scrollTop = next;
        }
    }

    // ---------------------------------------------------------------
    // Hierarchy
    // ---------------------------------------------------------------

    function toggleCollapse(taskId: string): void {
        commitCollapsed(
            collapsed.has(taskId)
                ? collapsedTaskIds.filter((id) => id !== taskId)
                : [...collapsedTaskIds, taskId],
        );
    }

    /** Every task that has children (the ones a collapse button applies to). */
    const parentIds = parentTaskIds(tasks);

    function setAllCollapsed(value: boolean): void {
        commitCollapsed(value ? parentIds : []);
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
        const at = { taskId: task.id, fieldId: null, header };
        setSaveError(null);
        handOverEdit(
            () =>
                percentComplete === undefined
                    ? onTaskChange?.(task.id, start, end)
                    : onTaskChange?.(task.id, start, end, percentComplete),
            {
                busy: (on) => setSaving(on ? at : null),
                waiting: () => setStatusMessage(labels.savingEdit?.(taskLabel(task), header) ?? ""),
                settle: (finish) => {
                    if (rootRef.current) finish();
                },
                saved: () => {
                    announce(labels.dateAnnouncement?.(taskLabel(task), start, end));
                    done?.();
                },
                refused: (reason) =>
                    refuse(task, header, reason, (text) => setSaveError({ ...at, error: text })),
            },
        );
    }

    function openEdit(task: GanttTask): void {
        if (!canEdit || (savingRef.current?.fieldId === null && waitsForSave())) return;
        setEditingTaskId(task.id);
        setEditStart(task.start ?? "");
        setEditEnd(task.end ?? "");
        setEditPercent(task.percentComplete != null ? String(task.percentComplete) : "");
        // Focus moves into the region it opened, onto the start date's field.
        pendingFocusRef.current = "edit";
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
        applyChange(
            task,
            start,
            end,
            percent !== undefined && Number.isFinite(percent) ? percent : undefined,
            () => {
                // Left open if something else has been typed, or another task's region opened, while the save ran.
                const now = draftsRef.current;
                if (now.taskId === task.id && now.values.every((value, i) => value === sent[i]))
                    closeEdit();
            },
        );
    }

    /** What the edit region holds now, for a save that settles after more has been typed. */
    const draftsRef = React.useRef({ taskId: null as string | null, values: ["", "", ""] });
    React.useLayoutEffect(() => {
        draftsRef.current = {
            taskId: editingTaskId,
            values: [editStart, editEnd, editPercent],
        };
    });

    /** Closing either way returns focus to the grid's tab stop, unless the person has gone elsewhere while a save ran. */
    function closeEdit(): void {
        const region = rootRef.current?.querySelector(".gantt-chart-edit-row");
        const focused = document.activeElement;
        const away = !!focused && focused !== document.body && !region?.contains(focused);
        setEditingTaskId(null);
        if (!away) pendingFocusRef.current = "cell";
    }

    /** Cancel and Escape: a change on its way to the server cannot be taken back by closing. */
    function cancelEdit(): void {
        const taskId = draftsRef.current.taskId;
        if (taskId && savingDates(savingRef.current, taskId) && waitsForSave()) return;
        if (saveError?.fieldId === null) setSaveError(null);
        closeEdit();
    }

    function onEditKeyDown(event: React.KeyboardEvent): void {
        // Escape cancels, unless a date picker's own dialog used it to close itself.
        if (event.key === "Escape" && !event.defaultPrevented) {
            event.preventDefault();
            cancelEdit();
        }
    }

    function onBarDragStart(task: GanttTask, event: React.DragEvent): void {
        draggingTaskIdRef.current = task.id;
        resizingEdgeRef.current = null;
        event.dataTransfer?.setData("text/plain", task.id);
    }

    function onHandleDragStart(
        task: GanttTask,
        edge: "start" | "end",
        event: React.DragEvent,
    ): void {
        event.stopPropagation();
        draggingTaskIdRef.current = task.id;
        resizingEdgeRef.current = edge;
        event.dataTransfer?.setData("text/plain", task.id);
    }

    // ---- Zoom ----
    const zoomIndex = ZOOM_ORDER.indexOf(timeUnit);

    function zoom(delta: 1 | -1): void {
        const next = zoomStep(timeUnit, delta);
        if (!next) return;
        setTimeUnitState(next);
        onTimeUnitChange?.(next);
        announce(labels.zoomAnnouncement?.(next));
    }

    // ---- Selection ----
    function selectTask(taskId: string): void {
        const next = selectedTaskId === taskId ? undefined : taskId;
        setSelectedState(next);
        onTaskSelect?.(next);
    }

    function onGridClick(event: React.MouseEvent): void {
        const target = event.target as HTMLElement;
        if (
            target.closest(
                "button, input, select, .gantt-chart-edit-row, .gantt-chart-field-editor",
            )
        )
            return;
        const taskId = target.closest<HTMLElement>("[data-task-id]")?.dataset.taskId;
        if (taskId) selectTask(taskId);
    }

    // ---- Keyboard shift / resize (Alt+Arrow) ----
    function shiftTask(task: GanttTask, delta: 1 | -1, endOnly: boolean): void {
        const next = shiftedRange(task, columns, delta, endOnly);
        if (next) applyChange(task, next.start, next.end);
    }

    function onCellDragOver(event: React.DragEvent): void {
        if (draggingTaskIdRef.current) event.preventDefault();
    }

    function onCellDrop(column: GanttColumn, event: React.DragEvent): void {
        if (readonly) return;
        event.preventDefault();
        const taskId = draggingTaskIdRef.current ?? event.dataTransfer?.getData("text/plain");
        draggingTaskIdRef.current = null;
        const task = taskId ? taskById.get(taskId) : undefined;
        const edge = resizingEdgeRef.current;
        resizingEdgeRef.current = null;
        // Resizing moves one edge to the dropped column; the other stays, and the range cannot invert.
        const next = task ? droppedRange(task, column, edge) : null;
        if (next) applyChange(task!, next.start, next.end);
    }

    // ---------------------------------------------------------------
    // Roving-tabindex grid keyboard navigation (WAI-ARIA APG Grid pattern)
    // ---------------------------------------------------------------

    function moveFocus(row: number, col: number): void {
        const nextRow = Math.min(Math.max(row, 0), rows.length - 1);
        setFocusedRow(nextRow);
        setFocusedCol(Math.min(Math.max(col, 0), columns.length - 1));
        revealRow(nextRow);
        pendingFocusRef.current = "cell";
    }

    // Runs after every commit, and acts only on a pending request.
    React.useEffect(() => {
        const pending = pendingFocusRef.current;
        if (!pending) return;
        pendingFocusRef.current = null;
        if (typeof pending === "object") {
            const task = taskById.get(pending.taskId);
            const f = resolvedFields.find((x) => x.id === pending.fieldId);
            if (task && f) startFieldEdit(task, f);
            return;
        }
        const selector =
            pending === "edit"
                ? ".gantt-chart-edit-row .date-time-picker-input"
                : pending === "field"
                  ? ".gantt-chart-field-editor"
                  : '.gantt-table-td[tabindex="0"]';
        const target = rootRef.current?.querySelector<HTMLElement>(selector);
        target?.focus({ preventScroll: true });
        if (
            pending === "field" &&
            target instanceof HTMLInputElement &&
            target.type !== "number" &&
            target.type !== "date" &&
            target.type !== "time"
        )
            target.select();
    });

    /** The cursor follows focus however it arrives — a click, or a consumer's own focus(). */
    function onGridFocus(event: React.FocusEvent): void {
        const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        setFocusedRow(Number(cell.dataset.row));
        setFocusedCol(Number(cell.dataset.col));
    }

    const TYPEAHEAD_WINDOW_MS = 700;
    const typeaheadRef = React.useRef<TypeaheadState>({ prefix: "", at: 0 });

    function onGridKeyDown(event: React.KeyboardEvent): void {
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
                startFieldEdit(row.task, first);
            }
            return;
        }
        if (event.altKey && (key === "ArrowLeft" || key === "ArrowRight")) {
            // Alt+Arrow shifts the task one column; Alt+Shift+Arrow moves only its end.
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
            const continuing =
                typeaheadRef.current.prefix !== "" &&
                now - typeaheadRef.current.at <= TYPEAHEAD_WINDOW_MS;
            if (continuing || (event.key !== "s" && event.key !== "S")) {
                const state = nextTypeaheadState(
                    typeaheadRef.current,
                    event.key,
                    now,
                    TYPEAHEAD_WINDOW_MS,
                );
                const hit = findTypeaheadMatch(
                    rows.map((r) => taskLabel(r.task)),
                    activeRow,
                    state.prefix,
                );
                if (hit !== -1) {
                    typeaheadRef.current = state;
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
                if (row && !row.hasChildren) openEdit(row.task);
                break;
            }
        }
    }

    // The save can wait through a render, so it takes the latest functions.
    const leaveRef = React.useRef({ field: () => {} });
    React.useEffect(() => {
        leaveRef.current = { field: () => commitFieldEdit() };
    });

    return (
        <div
            ref={rootRef}
            className={`gantt-chart ${className}`.trim()}
            data-readonly={readonly ? "" : undefined}
            {...restProps}
        >
            {labels.search && (
                <SearchInput
                    className="gantt-chart-search"
                    label={labels.search}
                    value={search}
                    onChange={(next) => {
                        setSearchInner(next);
                        onSearchChange?.(next);
                    }}
                    onKeyDown={(e: React.KeyboardEvent) => {
                        if (e.key === "Escape" && search !== "") {
                            e.preventDefault();
                            setSearchInner("");
                            onSearchChange?.("");
                        }
                    }}
                />
            )}
            {parentIds.length > 0 && (labels.expandAll || labels.collapseAll) && (
                <div
                    className="gantt-chart-collapse-all"
                    role="group"
                    aria-label={label}
                >
                    {labels.expandAll && (
                        <button
                            type="button"
                            className="gantt-chart-expand-all-button"
                            disabled={collapsedTaskIds.length === 0}
                            onClick={() => setAllCollapsed(false)}
                        >
                            {labels.expandAll}
                        </button>
                    )}
                    {labels.collapseAll && (
                        <button
                            type="button"
                            className="gantt-chart-collapse-all-button"
                            disabled={parentIds.every((id) => collapsed.has(id))}
                            onClick={() => setAllCollapsed(true)}
                        >
                            {labels.collapseAll}
                        </button>
                    )}
                </div>
            )}
            {hasExportButtons && (
                <div
                    className="gantt-chart-export"
                    role="group"
                    aria-label={labels.export}
                >
                    {labels.copy && (
                        <button
                            type="button"
                            className="gantt-chart-export-button"
                            data-gantt-export-format="copy"
                            disabled={exportRows.length === 0}
                            onClick={() => runExport("copy")}
                        >
                            {labels.copy}
                        </button>
                    )}
                    {labels.exportCsv && (
                        <button
                            type="button"
                            className="gantt-chart-export-button"
                            data-gantt-export-format="csv"
                            disabled={exportRows.length === 0}
                            onClick={() => runExport("csv")}
                        >
                            {labels.exportCsv}
                        </button>
                    )}
                    {labels.exportTsv && (
                        <button
                            type="button"
                            className="gantt-chart-export-button"
                            data-gantt-export-format="tsv"
                            disabled={exportRows.length === 0}
                            onClick={() => runExport("tsv")}
                        >
                            {labels.exportTsv}
                        </button>
                    )}
                    {labels.exportExcel && (
                        <button
                            type="button"
                            className="gantt-chart-export-button"
                            data-gantt-export-format="xlsx"
                            disabled={exportRows.length === 0}
                            onClick={() => runExport("xlsx")}
                        >
                            {labels.exportExcel}
                        </button>
                    )}
                </div>
            )}
            {(labels.zoomIn || labels.zoomOut) && (
                <div
                    className="gantt-chart-zoom"
                    role="group"
                    aria-label={label}
                >
                    {labels.zoomOut && (
                        <button
                            type="button"
                            className="gantt-chart-zoom-out-button"
                            aria-label={labels.zoomOut}
                            disabled={zoomIndex <= 0}
                            onClick={() => zoom(-1)}
                        >
                            −
                        </button>
                    )}
                    {labels.zoomIn && (
                        <button
                            type="button"
                            className="gantt-chart-zoom-in-button"
                            aria-label={labels.zoomIn}
                            disabled={zoomIndex >= ZOOM_ORDER.length - 1}
                            onClick={() => zoom(1)}
                        >
                            +
                        </button>
                    )}
                </div>
            )}
            {/* The scroll area is structural: a virtualized chart renders only the rows in view inside it. */}
            <div
                ref={scrollRef}
                className={virtualize ? "gantt-chart-scroll" : "gantt-chart-body"}
                style={
                    virtualize || dependencyArrows
                        ? {
                              ...(virtualize
                                  ? { height: virtualize.height, overflow: "auto" }
                                  : {}),
                              ...(dependencyArrows ? { position: "relative" } : {}),
                          }
                        : undefined
                }
                onScroll={
                    virtualize
                        ? (e) => setScrollTop((e.currentTarget as HTMLElement).scrollTop)
                        : undefined
                }
            >
                <GanttTable
                    label={label}
                    data-consumer-keys="true"
                    caption={caption}
                    onKeyDown={onGridKeyDown}
                    onFocus={onGridFocus}
                    onClick={onGridClick}
                    aria-rowcount={virtualize ? rows.length + 1 : undefined}
                >
                    <GanttTableThead>
                        <GanttTableTr>
                            <GanttTableTH scope="col">{labels.taskColumnHeader ?? ""}</GanttTableTH>
                            {resolvedFields.map((f) => (
                                <GanttTableTH
                                    key={f.id}
                                    scope="col"
                                    data-field={f.id}
                                >
                                    {f.header}
                                </GanttTableTH>
                            ))}
                            {columns.map((column, headIndex) => {
                                const isToday = todayColumns[headIndex];
                                const colMarkers = markersAt(headIndex);
                                return (
                                    <GanttTableTH
                                        key={column.start}
                                        scope="col"
                                        data-today={isToday ? "" : undefined}
                                        data-non-working={nonWorking[headIndex] ? "" : undefined}
                                        data-weekend={weekendColumns[headIndex] ? "" : undefined}
                                        data-unavailable={
                                            unavailableByColumn[headIndex].all
                                                ? unavailableKinds(
                                                      unavailableByColumn[headIndex].items,
                                                  )
                                                : undefined
                                        }
                                        data-partly-unavailable={
                                            !unavailableByColumn[headIndex].all &&
                                            unavailableByColumn[headIndex].items.length
                                                ? unavailableKinds(
                                                      unavailableByColumn[headIndex].items,
                                                  )
                                                : undefined
                                        }
                                        data-marker={
                                            colMarkers.length
                                                ? colMarkers
                                                      .map((m) => m.kind ?? "marker")
                                                      .join(" ")
                                                : undefined
                                        }
                                    >
                                        {labels.columnLabel?.(column.start, column.end, timeUnit) ??
                                            column.start}
                                        {colMarkers.map(
                                            (marker) =>
                                                marker.label && (
                                                    <span
                                                        key={marker.date + (marker.kind ?? "")}
                                                        className="gantt-chart-marker-label"
                                                    >
                                                        {marker.label}
                                                    </span>
                                                ),
                                        )}
                                        {unavailableByColumn[headIndex].items.map(
                                            (item) =>
                                                item.label && (
                                                    <span
                                                        key={
                                                            item.start +
                                                            (item.end ?? "") +
                                                            (item.kind ?? "") +
                                                            item.label
                                                        }
                                                        className="gantt-chart-unavailable-label"
                                                    >
                                                        {item.label}
                                                    </span>
                                                ),
                                        )}
                                    </GanttTableTH>
                                );
                            })}
                        </GanttTableTr>
                    </GanttTableThead>
                    <GanttTableTbody>
                        {renderItems.map((item) => {
                            if (item.kind === "spacer") {
                                return (
                                    <tr
                                        key={item.key}
                                        className="gantt-chart-spacer"
                                        aria-hidden="true"
                                        style={{ height: item.height }}
                                    >
                                        <td colSpan={columns.length + 1 + resolvedFields.length} />
                                    </tr>
                                );
                            }
                            const row = item.row;
                            const rowIndex = item.index;
                            const { start, end } = rangeFor(row.task, row.hasChildren);
                            const deps = predecessorLabels(row.task);
                            const hasDependencySummary =
                                deps.length > 0 && !!labels.dependencySummary;
                            return (
                                <React.Fragment key={row.task.id}>
                                    <GanttTableTr
                                        data-task-type={row.task.type}
                                        data-critical={row.task.critical ? "" : undefined}
                                        data-slack={row.task.slack}
                                        aria-rowindex={virtualize ? rowIndex + 2 : undefined}
                                        data-task-id={row.task.id}
                                        aria-busy={savingDates(saving, row.task.id) || undefined}
                                        data-unscheduled={
                                            !row.hasChildren && (!row.task.start || !row.task.end)
                                                ? ""
                                                : undefined
                                        }
                                        aria-selected={
                                            selectedTaskId === row.task.id ? true : undefined
                                        }
                                        data-selected={
                                            selectedTaskId === row.task.id ? "" : undefined
                                        }
                                        {...(taskAttrs?.(row.task) ?? {})}
                                    >
                                        {/* Depth is data for the consumer's CSS (indentation), never an inline style. */}
                                        <GanttTableTH
                                            scope="row"
                                            data-depth={row.depth}
                                        >
                                            {row.hasChildren && labels.collapseButton && (
                                                <button
                                                    type="button"
                                                    className="gantt-chart-collapse-button"
                                                    aria-expanded={!collapsed.has(row.task.id)}
                                                    aria-label={labels.collapseButton(
                                                        row.task,
                                                        collapsed.has(row.task.id),
                                                    )}
                                                    onClick={() => toggleCollapse(row.task.id)}
                                                >
                                                    {collapsed.has(row.task.id) ? "▸" : "▾"}
                                                </button>
                                            )}
                                            {searching
                                                ? highlightSegments(
                                                      taskLabel(row.task),
                                                      search,
                                                  ).map((part, i) =>
                                                      part.match ? (
                                                          <Mark
                                                              key={i}
                                                              className="gantt-chart-match"
                                                          >
                                                              {part.text}
                                                          </Mark>
                                                      ) : (
                                                          <React.Fragment key={i}>
                                                              {part.text}
                                                          </React.Fragment>
                                                      ),
                                                  )
                                                : taskLabel(row.task)}
                                            {saveError?.fieldId === null &&
                                                saveError.taskId === row.task.id &&
                                                editingTaskId !== row.task.id && (
                                                    <span className="gantt-chart-field-error">
                                                        {saveError.error}
                                                    </span>
                                                )}
                                            {row.task.critical && labels.criticalLabel && (
                                                <span className="gantt-chart-critical-label">
                                                    {labels.criticalLabel}
                                                </span>
                                            )}
                                            {hasDependencySummary && (
                                                <span
                                                    id={dependencyId(row.task.id)}
                                                    className="gantt-chart-dependency-summary"
                                                    hidden
                                                >
                                                    {labels.dependencySummary!(deps)}
                                                </span>
                                            )}
                                            {row.task.baseline && labels.baselineSummary && (
                                                <span
                                                    id={baselineId(row.task.id)}
                                                    className="gantt-chart-baseline-summary"
                                                    hidden
                                                >
                                                    {labels.baselineSummary(
                                                        taskLabel(row.task),
                                                        row.task.baseline,
                                                        end
                                                            ? epochDaysBetween(
                                                                  row.task.baseline.end,
                                                                  end,
                                                              )
                                                            : 0,
                                                    )}
                                                </span>
                                            )}
                                        </GanttTableTH>
                                        {resolvedFields.map((f) => {
                                            const text = fieldText(f, row.task.values);
                                            const editable = isFieldEditable(f);
                                            const nameId = `${baseId}-fn-${row.task.id}-${f.id}`;
                                            const valueId = `${baseId}-fv-${row.task.id}-${f.id}`;
                                            const kind = editorKind(f);
                                            return (
                                                <GanttTableTD
                                                    key={f.id}
                                                    data-field={f.id}
                                                    aria-busy={
                                                        isAt(saving, row.task.id, f.id)
                                                            ? true
                                                            : undefined
                                                    }
                                                    data-type={f.type ?? "text"}
                                                    data-align={f.align}
                                                >
                                                    {editingField &&
                                                    editingField.taskId === row.task.id &&
                                                    editingField.fieldId === f.id ? (
                                                        kind === "select" || kind === "radio" ? (
                                                            <select
                                                                className="gantt-chart-field-editor"
                                                                aria-label={f.editLabel ?? f.header}
                                                                aria-invalid={
                                                                    editingField.invalid
                                                                        ? true
                                                                        : undefined
                                                                }
                                                                aria-describedby={
                                                                    editingField.error
                                                                        ? `${baseId}-fe-${row.task.id}-${f.id}`
                                                                        : undefined
                                                                }
                                                                value={String(
                                                                    editingField.draft ?? "",
                                                                )}
                                                                aria-disabled={
                                                                    saving ? true : undefined
                                                                }
                                                                onChange={(e) =>
                                                                    onSelectChange(e.target.value)
                                                                }
                                                                onKeyDown={onFieldEditorKeyDown}
                                                                onBlur={() =>
                                                                    pressRef.current!.left(() =>
                                                                        leaveRef.current.field(),
                                                                    )
                                                                }
                                                            >
                                                                <option value="" />
                                                                {(f.options ?? []).map((option) => (
                                                                    <option
                                                                        key={option.id}
                                                                        value={option.id}
                                                                        disabled={option.disabled}
                                                                    >
                                                                        {option.label}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        ) : (
                                                            <input
                                                                className="gantt-chart-field-editor"
                                                                aria-label={f.editLabel ?? f.header}
                                                                aria-invalid={
                                                                    editingField.invalid
                                                                        ? true
                                                                        : undefined
                                                                }
                                                                aria-describedby={
                                                                    editingField.error
                                                                        ? `${baseId}-fe-${row.task.id}-${f.id}`
                                                                        : undefined
                                                                }
                                                                type={
                                                                    kind === "number"
                                                                        ? "number"
                                                                        : kind === "date"
                                                                          ? "date"
                                                                          : kind === "time"
                                                                            ? "time"
                                                                            : "text"
                                                                }
                                                                inputMode={
                                                                    kind === "number"
                                                                        ? "decimal"
                                                                        : undefined
                                                                }
                                                                value={String(
                                                                    editingField.draft ?? "",
                                                                )}
                                                                readOnly={!!saving}
                                                                onChange={(e) =>
                                                                    setDraft(e.target.value)
                                                                }
                                                                onKeyDown={onFieldEditorKeyDown}
                                                                onBlur={() =>
                                                                    pressRef.current!.left(() =>
                                                                        leaveRef.current.field(),
                                                                    )
                                                                }
                                                            />
                                                        )
                                                    ) : editable ? (
                                                        <>
                                                            <span
                                                                id={nameId}
                                                                hidden
                                                            >
                                                                {f.header}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                className="gantt-chart-field-button"
                                                                id={valueId}
                                                                tabIndex={-1}
                                                                aria-labelledby={`${nameId} ${valueId}`}
                                                                onClick={() =>
                                                                    startFieldEdit(row.task, f)
                                                                }
                                                            >
                                                                {text}
                                                            </button>
                                                        </>
                                                    ) : (
                                                        text
                                                    )}
                                                    {fieldError(row.task.id, f.id)}
                                                </GanttTableTD>
                                            );
                                        })}
                                        {columns.map((column, colIndex) => {
                                            const inRange =
                                                !!start &&
                                                !!end &&
                                                rangesOverlap(column.start, column.end, start, end);
                                            const isMilestone = inRange && start === end;
                                            const isToday = todayColumns[colIndex];
                                            const isLeadingCell =
                                                inRange &&
                                                rangesOverlap(
                                                    column.start,
                                                    column.end,
                                                    start,
                                                    start,
                                                );
                                            return (
                                                <GanttTableTD
                                                    key={column.start}
                                                    data-row={rowIndex}
                                                    data-col={colIndex}
                                                    active={
                                                        activeRow === rowIndex &&
                                                        activeCol === colIndex
                                                    }
                                                    data-in-range={inRange ? "" : undefined}
                                                    data-milestone={isMilestone ? "" : undefined}
                                                    data-today={isToday ? "" : undefined}
                                                    data-non-working={
                                                        nonWorking[colIndex] ? "" : undefined
                                                    }
                                                    data-weekend={
                                                        weekendColumns[colIndex] ? "" : undefined
                                                    }
                                                    data-unavailable={
                                                        unavailableByColumn[colIndex].all
                                                            ? unavailableKinds(
                                                                  unavailableByColumn[colIndex]
                                                                      .items,
                                                              )
                                                            : undefined
                                                    }
                                                    data-partly-unavailable={
                                                        !unavailableByColumn[colIndex].all &&
                                                        unavailableByColumn[colIndex].items.length
                                                            ? unavailableKinds(
                                                                  unavailableByColumn[colIndex]
                                                                      .items,
                                                              )
                                                            : undefined
                                                    }
                                                    data-marker={
                                                        markersAt(colIndex).length ? "" : undefined
                                                    }
                                                    aria-describedby={describedBy(
                                                        row.task,
                                                        deps.length > 0,
                                                    )}
                                                    data-baseline={
                                                        row.task.baseline &&
                                                        rangesOverlap(
                                                            column.start,
                                                            column.end,
                                                            row.task.baseline.start,
                                                            row.task.baseline.end,
                                                        )
                                                            ? ""
                                                            : undefined
                                                    }
                                                    onDragOver={onCellDragOver}
                                                    onDrop={(e: React.DragEvent) =>
                                                        onCellDrop(column, e)
                                                    }
                                                >
                                                    {isLeadingCell && (
                                                        <span
                                                            className="gantt-chart-bar"
                                                            data-percent-complete={
                                                                row.task.percentComplete ??
                                                                undefined
                                                            }
                                                            draggable={
                                                                !row.hasChildren && !readonly
                                                            }
                                                            onDragStart={(e) =>
                                                                onBarDragStart(row.task, e)
                                                            }
                                                        >
                                                            {!row.hasChildren && !readonly && (
                                                                <span
                                                                    className="gantt-chart-bar-handle gantt-chart-bar-handle-start"
                                                                    draggable
                                                                    aria-hidden="true"
                                                                    onDragStart={(e) =>
                                                                        onHandleDragStart(
                                                                            row.task,
                                                                            "start",
                                                                            e,
                                                                        )
                                                                    }
                                                                />
                                                            )}
                                                        </span>
                                                    )}
                                                    {!row.hasChildren &&
                                                        !readonly &&
                                                        inRange &&
                                                        rangesOverlap(
                                                            column.start,
                                                            column.end,
                                                            end,
                                                            end,
                                                        ) && (
                                                            <span
                                                                className="gantt-chart-bar-handle gantt-chart-bar-handle-end"
                                                                draggable
                                                                aria-hidden="true"
                                                                onDragStart={(e) =>
                                                                    onHandleDragStart(
                                                                        row.task,
                                                                        "end",
                                                                        e,
                                                                    )
                                                                }
                                                            />
                                                        )}
                                                </GanttTableTD>
                                            );
                                        })}
                                    </GanttTableTr>
                                    {editingTaskId === row.task.id &&
                                        canEdit &&
                                        labels.dateTimePickerLabels && (
                                            <tr className="gantt-chart-edit-row">
                                                <td
                                                    colSpan={
                                                        columns.length + 1 + resolvedFields.length
                                                    }
                                                    onKeyDown={onEditKeyDown}
                                                >
                                                    <DateTimePicker
                                                        label={labels.startLabel ?? ""}
                                                        labels={labels.dateTimePickerLabels}
                                                        mode="date"
                                                        value={editStart}
                                                        onChange={setEditStart}
                                                    />
                                                    <DateTimePicker
                                                        label={labels.endLabel ?? ""}
                                                        labels={labels.dateTimePickerLabels}
                                                        mode="date"
                                                        value={editEnd}
                                                        onChange={setEditEnd}
                                                    />
                                                    {labels.percentLabel && (
                                                        <label className="gantt-chart-percent-label">
                                                            {labels.percentLabel}
                                                            <input
                                                                className="gantt-chart-percent-input"
                                                                type="number"
                                                                min={0}
                                                                max={100}
                                                                step={1}
                                                                value={editPercent}
                                                                onChange={(e) =>
                                                                    setEditPercent(e.target.value)
                                                                }
                                                            />
                                                        </label>
                                                    )}
                                                    <button
                                                        type="button"
                                                        className="gantt-chart-save-button"
                                                        disabled={!editStart || !editEnd}
                                                        aria-disabled={
                                                            savingDates(saving, row.task.id) ||
                                                            undefined
                                                        }
                                                        aria-describedby={
                                                            saveError?.fieldId === null &&
                                                            saveError.taskId === row.task.id
                                                                ? `${baseId}-change-error`
                                                                : undefined
                                                        }
                                                        onClick={() => saveEdit(row.task)}
                                                    >
                                                        {labels.saveLabel ?? ""}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="gantt-chart-cancel-button"
                                                        onClick={cancelEdit}
                                                    >
                                                        {labels.cancelLabel ?? ""}
                                                    </button>
                                                    {saveError?.fieldId === null &&
                                                        saveError.taskId === row.task.id && (
                                                            <span
                                                                className="gantt-chart-field-error"
                                                                id={`${baseId}-change-error`}
                                                            >
                                                                {saveError.error}
                                                            </span>
                                                        )}
                                                </td>
                                            </tr>
                                        )}
                                </React.Fragment>
                            );
                        })}
                    </GanttTableTbody>
                </GanttTable>
                {dependencyArrows && arrows.length > 0 && (
                    <svg
                        className="gantt-chart-dependency-arrows"
                        aria-hidden="true"
                        focusable="false"
                        width={overlaySize.width}
                        height={overlaySize.height}
                        style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}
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
                            >
                                <path
                                    d="M0 0L6 3L0 6z"
                                    fill="currentColor"
                                />
                            </marker>
                        </defs>
                        {arrows.map((arrow) => (
                            <path
                                key={arrow.key}
                                className="gantt-chart-dependency-arrow"
                                data-from={arrow.from}
                                data-to={arrow.to}
                                data-dependency-type={arrow.kind}
                                d={arrow.d}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                markerEnd={`url(#${arrowHeadId})`}
                            />
                        ))}
                    </svg>
                )}
            </div>

            <p
                className="gantt-chart-status"
                aria-live="polite"
            >
                {statusMessage}
            </p>
        </div>
    );
}

export default GanttChart;
