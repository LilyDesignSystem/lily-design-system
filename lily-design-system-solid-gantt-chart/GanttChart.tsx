import type { JSX } from "@solidjs/web";
import {
    omit,
    createEffect,
    createSignal,
    createUniqueId,
    onSettled,
    untrack,
    createMemo,
    For,
} from "solid-js";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
import {
    GanttTable,
    GanttTableTD,
    GanttTableTH,
    GanttTableTbody,
    GanttTableThead,
    GanttTableTr,
    Mark,
    SearchInput,
} from "@lilydesignsystem/solid-headless";
import DateTimePicker, {
    addDays,
    parseIsoDate,
    toEpochDay,
} from "@lilydesignsystem/solid-date-time-picker";
import type { DateTimePickerLabels } from "@lilydesignsystem/solid-date-time-picker";
import {
    copyToClipboard,
    downloadBlob,
    exportBlob,
    exportFilename,
    toClipboardText,
    type ExportFormat,
} from "./export-data";
import { civilDateToDate } from "./cell-types";
import { highlightSegments, matchesSearch } from "./search-text";
import { isRtl, logicalKey } from "./direction";
import { gridMove, pageStepFor } from "./grid-navigation";
import { unavailableIn, unavailableKinds, type Unavailable } from "./unavailable";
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
    dependencyPath,
    weekdayOfEpochDay,
    type ArrowBox,
    type DependencyKind,
} from "./dependency-arrows";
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
    type Draft,
    type FieldDef,
    type ResolvedField,
} from "./typed-fields";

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
    /** Announced after Ctrl/Cmd+Z puts an earlier value back: (task label, field header, the restored text). */
    undoAnnouncement?: (taskLabel: string, fieldHeader: string, text: string) => string;
    /** Announced after Ctrl/Cmd+Shift+Z (or Ctrl+Y) re-applies an edit: (task label, field header, the text). */
    redoAnnouncement?: (taskLabel: string, fieldHeader: string, text: string) => string;
    /** Accessible name of the search field. Gates the field. */
    search?: string;
    /** Announced after the search changes: (matching tasks, all tasks). */
    searchAnnouncement?: (matchCount: number, totalCount: number) => string;
};

/** Public props for GanttChart. See `spec/index.md` §5 for the contract. */
export type Props = Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange" | "children"> & {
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
    /** Called after a task's start/end changes, by pointer or by the edit region. */
    onTaskChange?: (taskId: string, start: string, end: string, percentComplete?: number) => void;
    /** User-facing strings. See GanttLabels — presence gates each control. */
    labels?: GanttLabels;
    /** Typed fields: a column per field between the task name and the timeline, read from `task.values`. Editable types edit in place (click the value, or F2 on the task's row for the first editable field; Tab moves to the next). */
    fields?: GanttField[];
    /** Locale for number and date fields. Never defaulted. */
    locale?: string;
    /** Called with each accepted field edit. The consumer updates `tasks`. A field is editable only when this is set (and the chart is not `readonly`). */
    onFieldEdit?: (edit: GanttFieldEdit) => void;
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
    class?: string;
};

// ---------------------------------------------------------------
// Civil-date arithmetic: UTC/epoch-day only, never local-midnight
// `Date` construction — the same rule `date-time-picker` follows, so no
// column boundary can land on the wrong day across a DST transition.
// `addDays` is reused directly from `@lilydesignsystem/solid-date-time-picker`
// (same UTC-epoch-day implementation); the rest below is Gantt-specific
// and has no reusable counterpart there.
// ---------------------------------------------------------------

/** -1 / 0 / 1, ordinary string comparison works for zero-padded ISO dates. */
export function compareISO(a: string, b: string): number {
    return a < b ? -1 : a > b ? 1 : 0;
}

/** The last day of the calendar month `iso` falls in, UTC-safe. */
export function endOfMonth(iso: string): string {
    const [y, m] = iso.split("-").map(Number);
    const date = new Date(new Date(0).setUTCFullYear(y, m, 0)); // day 0 of next month = last day of this month
    const yy = date.getUTCFullYear();
    const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(date.getUTCDate()).padStart(2, "0");
    return `${String(yy).padStart(4, "0")}-${mm}-${dd}`;
}

/** Days between two ISO dates, via `date-time-picker`'s own epoch-day arithmetic. */
function epochDaysBetween(startIso: string, endIso: string): number {
    const start = parseIsoDate(startIso);
    const end = parseIsoDate(endIso);
    if (!start || !end) return 0;
    return toEpochDay(end) - toEpochDay(start);
}

export type GanttColumn = { start: string; end: string };

/** Generate the fixed set of columns a `range`/`timeUnit` pair produces. */
export function generateColumns(
    range: { start: string; end: string },
    timeUnit: GanttTimeUnit,
): GanttColumn[] {
    const columns: GanttColumn[] = [];
    let cursor = range.start;
    let guard = 0;
    while (compareISO(cursor, range.end) <= 0 && guard < 10000) {
        guard += 1;
        let periodEnd: string;
        if (timeUnit === "day") periodEnd = cursor;
        else if (timeUnit === "week") periodEnd = addDays(cursor, 6);
        else periodEnd = endOfMonth(cursor);
        if (compareISO(periodEnd, range.end) > 0) periodEnd = range.end;
        columns.push({ start: cursor, end: periodEnd });
        cursor = addDays(periodEnd, 1);
    }
    return columns;
}

function rangesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
    return compareISO(aStart, bEnd) <= 0 && compareISO(bStart, aEnd) <= 0;
}

type FlatRow = { task: GanttTask; depth: number; hasChildren: boolean };

/** Depth-first flatten of the parentId tree, skipping collapsed subtrees. */
export function flattenTasks(tasks: GanttTask[], collapsed: ReadonlySet<string>): FlatRow[] {
    // A task whose `parentId` names no task is a top-level row, not dropped.
    const ids = new Set(tasks.map((t) => t.id));
    const childrenOf = new Map<string | undefined, GanttTask[]>();
    for (const task of tasks) {
        const key = task.parentId != null && ids.has(task.parentId) ? task.parentId : undefined;
        const list = childrenOf.get(key) ?? [];
        list.push(task);
        childrenOf.set(key, list);
    }
    const rows: FlatRow[] = [];
    function walk(parentId: string | undefined, depth: number): void {
        for (const task of childrenOf.get(parentId) ?? []) {
            const kids = childrenOf.get(task.id) ?? [];
            rows.push({ task, depth, hasChildren: kids.length > 0 });
            if (kids.length > 0 && !collapsed.has(task.id)) walk(task.id, depth + 1);
        }
    }
    walk(undefined, 0);
    return rows;
}

/** A parent's start/end are derived (min start / max end of descendants), never its own data. */
export function effectiveRange(
    task: GanttTask,
    allTasks: GanttTask[],
): { start: string; end: string } {
    return (
        effectiveRanges(allTasks).get(task.id) ?? { start: task.start ?? "", end: task.end ?? "" }
    );
}

/**
 * Every task's effective range in one pass over the tree — computed once per
 * `tasks` change rather than re-walking every parent's subtree on each render.
 * A `parentId` cycle cannot recurse forever: a task already on the walk is
 * read as a leaf.
 */
export function effectiveRanges(tasks: GanttTask[]): Map<string, { start: string; end: string }> {
    const childrenOf = new Map<string, GanttTask[]>();
    for (const task of tasks) {
        if (task.parentId == null) continue;
        const list = childrenOf.get(task.parentId) ?? [];
        list.push(task);
        childrenOf.set(task.parentId, list);
    }
    const ranges = new Map<string, { start: string; end: string }>();
    const onWalk = new Set<string>();
    function visit(task: GanttTask): { start: string; end: string } {
        const known = ranges.get(task.id);
        if (known) return known;
        const children = childrenOf.get(task.id) ?? [];
        if (children.length === 0 || onWalk.has(task.id)) {
            return { start: task.start ?? "", end: task.end ?? "" };
        }
        onWalk.add(task.id);
        let start = "";
        let end = "";
        for (const child of children) {
            const r = visit(child);
            if (!r.start) continue; // an unscheduled child does not shape its parent's span
            if (!start || compareISO(r.start, start) < 0) start = r.start;
            if (!end || compareISO(r.end, end) > 0) end = r.end;
        }
        onWalk.delete(task.id);
        const range = { start, end };
        ranges.set(task.id, range);
        return range;
    }
    for (const task of tasks) ranges.set(task.id, visit(task));
    return ranges;
}

export function GanttChart(props: Props) {
    const p = withDefaults(
        {
            defaultCollapsedTaskIds: [],
            markers: [],
            defaultSearch: "" as const,
            dependencyArrows: false,
            readonly: false,
            taskLabel: (task: GanttTask) => task.label,
            labels: {} as GanttLabels,
            exportFilename: "gantt-chart" as const,
            exportScope: "all" as const,
            class: "" as const,
        },
        props,
    );
    const restProps = omit(
        p,
        "label",
        "caption",
        "range",
        "tasks",
        "timeUnit",
        "onTimeUnitChange",
        "selectedTaskId",
        "onTaskSelect",
        "collapsedTaskIds",
        "defaultCollapsedTaskIds",
        "onCollapsedTaskIdsChange",
        "taskAttrs",
        "today",
        "markers",
        "isNonWorking",
        "weekends",
        "unavailable",
        "search",
        "defaultSearch",
        "onSearchChange",
        "filter",
        "compare",
        "searchText",
        "dependencyArrows",
        "readonly",
        "taskLabel",
        "onTaskChange",
        "labels",
        "fields",
        "locale",
        "onFieldEdit",
        "exportFilename",
        "exportScope",
        "onExport",
        "onCopy",
        "virtualize",
        "class",
    );
    const baseId = `gantt-chart-${createUniqueId()}`;
    const dependencyId = (taskId: string) => `${baseId}-deps-${taskId}`;

    const rootRef: { current: HTMLDivElement | null | null } = { current: null };
    const [statusMessage, setStatusMessage] = createSignal("");
    const [timeUnitState, setTimeUnitState] = createSignal<GanttTimeUnit>(
        untrack(() => p.timeUnit ?? "day"),
    );
    const timeUnit = () => p.timeUnit ?? timeUnitState();
    const [selectedState, setSelectedState] = createSignal<string | undefined>(undefined);
    const selectedTaskId = () => p.selectedTaskId ?? selectedState();
    const resizingEdgeRef: { current: "start" | "end" | null | null } = { current: null };
    const [collapsedInner, setCollapsedInner] = createSignal<string[]>(
        untrack(() => p.defaultCollapsedTaskIds),
    );
    const collapsedTaskIds = () => p.collapsedTaskIds ?? collapsedInner();
    const collapsed = createMemo<ReadonlySet<string>>(() => new Set(collapsedTaskIds()));
    function commitCollapsed(next: string[]): void {
        if (p.collapsedTaskIds === undefined) setCollapsedInner(next);
        p.onCollapsedTaskIdsChange?.(next);
    }
    const [focusedRow, setFocusedRow] = createSignal(0);
    const [focusedCol, setFocusedCol] = createSignal(0);

    const [editingTaskId, setEditingTaskId] = createSignal<string | null>(null);
    const [editStart, setEditStart] = createSignal("");
    const [editEnd, setEditEnd] = createSignal("");
    const [editPercent, setEditPercent] = createSignal("");

    const draggingTaskIdRef: { current: string | null | null } = { current: null };
    /**
     * Focus to move after the next commit: the grid's tab stop, or the edit
     * region's start field. Only ever set by a user action, so mounting the
     * chart never takes focus from the page.
     */
    type FocusRequest = "cell" | "edit" | "field" | null;
    // A signal, so the focus effect below runs once the DOM has updated; each request is a new object, so asking
    // twice for the same target still runs.
    const [focusRequest, setFocusRequest] = createSignal<{ want: FocusRequest } | null>(null);
    const pendingFocusRef = {
        set current(want: FocusRequest) {
            setFocusRequest(want ? { want } : null);
        },
        get current(): FocusRequest {
            return untrack(focusRequest)?.want ?? null;
        },
    };

    const columns = createMemo(() => generateColumns(p.range, timeUnit()));
    const ranges = createMemo(() => effectiveRanges(p.tasks));
    const taskById = createMemo(() => new Map(p.tasks.map((t) => [t.id, t])));
    // Type defaults (format, compare, export value) resolved once per `fields` / `locale` change, never per task or keystroke.
    const resolvedFields = createMemo(() => resolveFields(p.fields, p.locale));
    const [searchInner, setSearchInner] = createSignal(untrack(() => p.defaultSearch));
    const search = () => p.search ?? searchInner();
    const searching = () => search().trim() !== "";
    const narrowing = () => searching() || !!p.filter;
    const defaultSearchText = (task: GanttTask): string =>
        [p.taskLabel(task), ...resolvedFields().map((f) => fieldText(f, task.values))].join(" ");
    /** The tasks the search matches, found once per query / task change. */
    const matchedIds = createMemo(() =>
        narrowing()
            ? new Set(
                  p.tasks
                      .filter(
                          (t) =>
                              (!p.filter || p.filter(t)) &&
                              (!searching() ||
                                  matchesSearch((p.searchText ?? defaultSearchText)(t), search())),
                      )
                      .map((t) => t.id),
              )
            : null,
    );
    /** Matches plus their ancestors, so a match is never shown without its context. */
    const shownIds = createMemo(() => {
        if (!matchedIds()) return null;
        const keep = new Set(matchedIds());
        for (const id of matchedIds()!) {
            const seen = new Set<string>([id]);
            for (
                let parent = taskById().get(id)?.parentId;
                parent != null && taskById().has(parent) && !seen.has(parent);
                parent = taskById().get(parent)?.parentId
            ) {
                keep.add(parent);
                seen.add(parent);
            }
        }
        return keep;
    });
    // Searching ignores collapse (a match under a collapsed parent must be findable); clearing the search restores it.
    const orderedTasks = createMemo(() => (p.compare ? [...p.tasks].sort(p.compare) : p.tasks));
    const rows = () =>
        shownIds()
            ? flattenTasks(orderedTasks(), new Set<string>()).filter((r) =>
                  shownIds()!.has(r.task.id),
              )
            : flattenTasks(orderedTasks(), collapsed());
    // Markers and today per column, found once per change rather than once per cell per render.
    const markersByColumn = createMemo(() =>
        columns().map((column) =>
            p.markers.filter((m) => rangesOverlap(column.start, column.end, m.date, m.date)),
        ),
    );
    const markersAt = (colIndex: number): GanttMarker[] => markersByColumn()[colIndex] ?? [];
    const todayColumns = createMemo(() =>
        columns().map(
            (column) =>
                p.today != null && rangesOverlap(column.start, column.end, p.today, p.today),
        ),
    );

    // The roving cursor, clamped to the cells that exist now: collapsing a parent
    // can remove the row it named, and the grid must never leave the tab order.
    const activeRow = () => Math.min(focusedRow(), rows().length - 1);
    const activeCol = () => Math.min(focusedCol(), columns().length - 1);

    /** Editing needs every label its controls show; an unnamed Save is worse than none. */
    const canEdit = () =>
        !p.readonly &&
        !!p.labels.dateTimePickerLabels &&
        !!p.labels.startLabel &&
        !!p.labels.endLabel &&
        !!p.labels.saveLabel &&
        !!p.labels.cancelLabel;

    function columnNonWorking(column: GanttColumn): boolean {
        if (!p.isNonWorking) return false;
        for (let d = column.start; compareISO(d, column.end) <= 0; d = addDays(d, 1)) {
            if (!p.isNonWorking(d)) return false;
        }
        return true;
    }

    const nonWorking = createMemo(() => columns().map(columnNonWorking));

    // What `unavailable` holds per column, found once per `unavailable` / `columns` change.
    const unavailableByColumn = createMemo(() =>
        columns().map((column) => unavailableIn(p.unavailable, column.start, column.end)),
    );

    // Day columns that fall on a shaded weekday.
    const weekendColumns = createMemo(() =>
        columns().map((column) => {
            const day = column.start === column.end ? parseIsoDate(column.start) : null;
            return (
                !!p.weekends?.length &&
                !!day &&
                p.weekends.includes(weekdayOfEpochDay(toEpochDay(day)))
            );
        }),
    );

    function rangeFor(task: GanttTask, hasChildren: boolean): { start: string; end: string } {
        return hasChildren
            ? (ranges().get(task.id) ?? { start: "", end: "" })
            : { start: task.start ?? "", end: task.end ?? "" };
    }

    function announce(message: string | undefined): void {
        if (message) setStatusMessage(message);
    }

    // Announce how many tasks match after the search changes (not on the first render).
    const searchAnnouncedRef = { current: false };
    createEffect(
        () => [search()],
        () =>
            untrack(() => {
                if (!searchAnnouncedRef.current) {
                    searchAnnouncedRef.current = true;
                    return;
                }
                if (matchedIds())
                    announce(p.labels.searchAnnouncement?.(matchedIds()!.size, p.tasks.length));
                else if (search() === "")
                    announce(p.labels.searchAnnouncement?.(p.tasks.length, p.tasks.length));
            }),
    );

    // ---------------------------------------------------------------
    // Typed fields, inline editing, export
    // ---------------------------------------------------------------

    const isFieldEditable = (f: GanttField) => !!p.onFieldEdit && !p.readonly && isEditableField(f);

    /** The field being edited, if any: the draft is the editor's text. A ref mirrors it so a blur that lands in the same event as Enter sees it cleared. */
    type Editing = { taskId: string; fieldId: string; draft: Draft; invalid?: boolean };
    const [editingField, setEditingFieldState] = createSignal<Editing | null>(null);
    const editingFieldRef: { current: Editing | null | null } = { current: null };
    function setEditingField(next: Editing | null): void {
        editingFieldRef.current = next;
        setEditingFieldState(next);
    }

    function startFieldEdit(task: GanttTask, f: ResolvedField): void {
        if (!isFieldEditable(f)) return;
        setEditingTaskId(null);
        setEditingField({ taskId: task.id, fieldId: f.id, draft: draftOf(f, task.values) });
        pendingFocusRef.current = "field";
    }

    /** Accept the edit, or refuse it (keeping the editor open) when the value does not fit the field's type. Returns whether it was accepted or unchanged. */
    function commitFieldEdit(): boolean {
        const current = editingFieldRef.current;
        if (!current) return true;
        const { taskId, fieldId, draft } = current;
        const task = taskById().get(taskId);
        const f = resolvedFields().find((x) => x.id === fieldId);
        if (!task || !f) {
            setEditingField(null);
            return true;
        }
        const outcome = evaluateEdit(f, task.values, draft);
        if (outcome.invalid) {
            setEditingField({ ...current, invalid: true });
            announce(
                (outcome.message
                    ? p.labels.editRefused?.(p.taskLabel(task), f.header, outcome.message)
                    : undefined) ?? p.labels.editInvalid?.(p.taskLabel(task), f.header),
            );
            return false;
        }
        setEditingField(null);
        if (outcome.changed) {
            historyRef.current = recordEdit(historyRef.current, {
                ownerId: taskId,
                fieldId,
                value: outcome.value,
                previous: outcome.previous,
            });
            p.onFieldEdit?.({ taskId, fieldId, value: outcome.value, previous: outcome.previous });
            announce(p.labels.editAnnouncement?.(p.taskLabel(task), f.header, outcome.text));
        }
        return true;
    }

    /** Accepted field edits, for Ctrl/Cmd+Z. The consumer owns the data, so an undo is reported through `onFieldEdit` like any edit. */
    const historyRef: { current: EditHistory } = { current: EMPTY_HISTORY };

    /** Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z (Ctrl+Y): put an earlier value back, or re-apply it, through `onFieldEdit`. */
    function stepHistory(direction: "undo" | "redo"): void {
        const step =
            direction === "undo" ? undoEdit(historyRef.current) : redoEdit(historyRef.current);
        if (!step.record) return;
        historyRef.current = step.history;
        const { ownerId, fieldId, value, previous } = step.record;
        const restored = direction === "undo" ? previous : value;
        const replaced = direction === "undo" ? value : previous;
        p.onFieldEdit?.({ taskId: ownerId, fieldId, value: restored, previous: replaced });
        const task = taskById().get(ownerId);
        const f = resolvedFields().find((x) => x.id === fieldId);
        if (!task || !f) return;
        const text =
            restored === null || restored === undefined
                ? ""
                : f.format
                  ? f.format(restored, { ...(task.values ?? {}), [fieldId]: restored })
                  : String(restored);
        announce(
            (direction === "undo" ? p.labels.undoAnnouncement : p.labels.redoAnnouncement)?.(
                p.taskLabel(task),
                f.header,
                text,
            ),
        );
    }

    function cancelFieldEdit(): void {
        setEditingField(null);
        pendingFocusRef.current = "cell";
    }

    function onFieldEditorKeyDown(event: KeyboardEvent): void {
        // The editor owns its keys. While an IME composes, Enter, Escape and Tab belong to the IME: some browsers
        // report the confirming Enter with `isComposing` already false but keyCode 229.
        event.stopPropagation();
        if (event.isComposing || event.keyCode === 229) return;
        if (event.key === "Enter") {
            event.preventDefault();
            if (commitFieldEdit()) pendingFocusRef.current = "cell";
        } else if (event.key === "Escape") {
            event.preventDefault();
            cancelFieldEdit();
        } else if (event.key === "Tab" && editingFieldRef.current) {
            // Tab commits and moves to the task's next (Shift+Tab: previous) editable field; past the last, it moves on.
            const current = editingFieldRef.current;
            const task = taskById().get(current.taskId);
            const next = neighbourField(
                resolvedFields().filter(isFieldEditable),
                current.fieldId,
                event.shiftKey,
            );
            if (task && next) {
                event.preventDefault();
                if (commitFieldEdit()) startFieldEdit(task, next);
            } else {
                commitFieldEdit();
            }
        }
    }

    const exportRows = () =>
        p.exportScope === "visible"
            ? rows().map((r) => r.task)
            : flattenTasks(orderedTasks(), new Set<string>()).map((r) => r.task);
    const hasExportButtons = () =>
        !!p.labels.exportHeaders &&
        !!(p.labels.copy || p.labels.exportCsv || p.labels.exportTsv || p.labels.exportExcel);

    /** A civil date as a real date for the spreadsheet; an unscheduled task's empty date as null. */
    const exportDate = (iso: string | undefined): Date | null =>
        iso ? civilDateToDate(iso) : null;

    async function finishCopy(table: { headers: string[]; rows: unknown[][] }): Promise<void> {
        const text = toClipboardText(table);
        if (p.onCopy?.({ text, rowCount: table.rows.length }) === false) return;
        const ok = await copyToClipboard(text);
        announce(ok ? p.labels.copyAnnouncement?.(table.rows.length) : p.labels.copyFailed);
    }

    function runExport(format: ExportFormat | "copy"): void {
        const h = p.labels.exportHeaders;
        if (!h) return;
        const exportFields = exportableFields(resolvedFields());
        const headers = [h.task, h.start, h.end];
        if (h.percentComplete) headers.push(h.percentComplete);
        if (h.parent) headers.push(h.parent);
        if (h.dependsOn) headers.push(h.dependsOn);
        if (h.baselineStart) headers.push(h.baselineStart);
        if (h.baselineEnd) headers.push(h.baselineEnd);
        for (const f of exportFields) headers.push(f.header);
        const hasChildren = new Set(
            p.tasks
                .filter((t) => t.parentId != null && taskById().has(t.parentId))
                .map((t) => t.parentId as string),
        );
        const body = exportRows().map((task) => {
            const span = hasChildren.has(task.id)
                ? (ranges().get(task.id) ?? { start: "", end: "" })
                : { start: task.start ?? "", end: task.end ?? "" };
            const cells: unknown[] = [
                p.taskLabel(task),
                exportDate(span.start),
                exportDate(span.end),
            ];
            if (h.percentComplete) cells.push(task.percentComplete ?? null);
            if (h.parent)
                cells.push(
                    task.parentId != null && taskById().has(task.parentId)
                        ? p.taskLabel(taskById().get(task.parentId)!)
                        : null,
                );
            if (h.dependsOn) {
                cells.push(
                    (task.dependsOn ?? [])
                        .map((dep) => {
                            const id = typeof dep === "string" ? dep : dep.id;
                            const predecessor = taskById().get(id);
                            return predecessor ? p.taskLabel(predecessor) : id;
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
        const filename = exportFilename(p.exportFilename, format);
        const blob = exportBlob({ headers, rows: body }, format, { sheetName: p.exportFilename });
        if (p.onExport?.({ format, filename, taskCount: body.length, blob }) === false) return;
        downloadBlob(blob, filename);
        announce(p.labels.exportAnnouncement?.(format, body.length, filename));
    }

    // ---------------------------------------------------------------
    // Windowing (virtualize)
    // ---------------------------------------------------------------

    const [scrollTop, setScrollTop] = createSignal(0);
    const scrollRef: { current: HTMLDivElement | null | null } = { current: null };

    // ---------------------------------------------------------------
    // Dependency arrows (an aria-hidden overlay measured from the rendered cells)
    // ---------------------------------------------------------------

    type Arrow = { key: string; from: string; to: string; kind: string; d: string };
    const [arrows, setArrows] = createSignal<Arrow[]>([]);
    const [overlaySize, setOverlaySize] = createSignal({ width: 0, height: 0 });
    const arrowHeadId = () => `${baseId}-arrowhead`;
    type RenderItem =
        | { kind: "spacer"; height: number; key: string }
        | { kind: "row"; row: ReturnType<typeof rows>[number]; index: number; key: string };
    /** What renders: the rows in view plus the roving tab stop's row (so the grid never leaves the tab order), with spacers for the gaps. */
    const renderItems = createMemo((): RenderItem[] => {
        const items: RenderItem[] = [];
        if (!p.virtualize) {
            rows().forEach((row, index) =>
                items.push({ kind: "row", row, index, key: row.task.id }),
            );
        } else {
            const overscan = p.virtualize.overscan ?? 3;
            const start = Math.max(0, Math.floor(scrollTop() / p.virtualize.rowHeight) - overscan);
            const end = Math.min(
                rows().length,
                Math.ceil((scrollTop() + p.virtualize.height) / p.virtualize.rowHeight) + overscan,
            );
            const indices = new Set<number>();
            for (let i = start; i < end; i++) indices.add(i);
            if (activeRow() >= 0 && activeRow() < rows().length) indices.add(activeRow());
            let previous = -1;
            for (const index of [...indices].sort((a, b) => a - b)) {
                if (index - previous > 1)
                    items.push({
                        kind: "spacer",
                        height: (index - previous - 1) * p.virtualize.rowHeight,
                        key: `spacer:${previous}`,
                    });
                items.push({ kind: "row", row: rows()[index], index, key: rows()[index].task.id });
                previous = index;
            }
            if (rows().length - 1 - previous > 0)
                items.push({
                    kind: "spacer",
                    height: (rows().length - 1 - previous) * p.virtualize.rowHeight,
                    key: `spacer:${previous}`,
                });
        }
        return items;
    });

    function measureArrows(): void {
        const el = scrollRef.current;
        if (!p.dependencyArrows || !el) {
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
            for (const dep of taskById().get(id)?.dependsOn ?? []) {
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
    }

    // Re-measure after every render that could move a bar (a no-op when nothing changed), and when the table's own size changes.
    // Re-measure once the DOM shows a change that can move a bar: the rows in view, the columns, the arrows switched on.
    createEffect(
        () => [renderItems(), columns(), p.dependencyArrows],
        () => untrack(measureArrows),
    );
    createEffect(
        () => [p.dependencyArrows],
        () =>
            untrack(() => {
                const table = scrollRef.current?.querySelector("table");
                if (!p.dependencyArrows || !table || typeof ResizeObserver === "undefined") return;
                const observer = new ResizeObserver(() => measureArrows());
                observer.observe(table);
                return () => observer.disconnect();
            }),
    );

    /** Bring a row into the scroll area (a virtualized chart renders only what is in view). */
    function revealRow(rowIndex: number): void {
        if (!p.virtualize) return;
        const top = rowIndex * p.virtualize.rowHeight;
        let next = scrollTop();
        if (top < scrollTop()) next = top;
        else if (top + p.virtualize.rowHeight > scrollTop() + p.virtualize.height)
            next = top + p.virtualize.rowHeight - p.virtualize.height;
        if (next !== scrollTop()) {
            setScrollTop(next);
            if (scrollRef.current) scrollRef.current.scrollTop = next;
        }
    }

    // ---------------------------------------------------------------
    // Hierarchy
    // ---------------------------------------------------------------

    function toggleCollapse(taskId: string): void {
        commitCollapsed(
            collapsed().has(taskId)
                ? collapsedTaskIds().filter((id) => id !== taskId)
                : [...collapsedTaskIds(), taskId],
        );
    }

    /** Every task that has children (the ones a collapse button applies to). */
    const parentIds = () =>
        Array.from(
            new Set(p.tasks.filter((t) => t.parentId != null).map((t) => t.parentId as string)),
        ).filter((id) => taskById().has(id));

    function setAllCollapsed(value: boolean): void {
        commitCollapsed(value ? parentIds() : []);
    }

    // ---------------------------------------------------------------
    // Dependencies
    // ---------------------------------------------------------------

    function predecessorLabels(task: GanttTask): string[] {
        if (!task.dependsOn?.length) return [];
        return task.dependsOn.map((dep) => {
            const id = typeof dep === "string" ? dep : dep.id;
            const predecessor = taskById().get(id);
            const text = predecessor ? p.taskLabel(predecessor) : id;
            if (typeof dep === "string" || !p.labels.dependencyDetail) return text;
            return p.labels.dependencyDetail(text, dep.type ?? "e2s", dep.lag ?? 0);
        });
    }

    // ---------------------------------------------------------------
    // Baseline
    // ---------------------------------------------------------------

    const baselineId = (taskId: string) => `${baseId}-baseline-${taskId}`;

    /** The ids a cell is described by: the dependency summary, then the baseline summary. */
    function describedBy(task: GanttTask, hasDeps: boolean): string | undefined {
        const ids: string[] = [];
        if (hasDeps && p.labels.dependencySummary) ids.push(dependencyId(task.id));
        if (task.baseline && p.labels.baselineSummary) ids.push(baselineId(task.id));
        return ids.length ? ids.join(" ") : undefined;
    }

    // ---------------------------------------------------------------
    // Edit — keyboard (composed DateTimePicker) and pointer (native DnD)
    // ---------------------------------------------------------------

    function applyChange(
        task: GanttTask,
        start: string,
        end: string,
        percentComplete?: number,
    ): void {
        if (percentComplete === undefined) p.onTaskChange?.(task.id, start, end);
        else p.onTaskChange?.(task.id, start, end, percentComplete);
        announce(p.labels.dateAnnouncement?.(p.taskLabel(task), start, end));
    }

    function openEdit(task: GanttTask): void {
        if (!canEdit()) return;
        setEditingTaskId(task.id);
        setEditStart(task.start ?? "");
        setEditEnd(task.end ?? "");
        setEditPercent(task.percentComplete != null ? String(task.percentComplete) : "");
        // Focus moves into the region it opened, onto the start date's field.
        pendingFocusRef.current = "edit";
    }

    /** A range entered end-first is saved start-first; Save is disabled while either date is empty. */
    function saveEdit(task: GanttTask): void {
        if (!editStart() || !editEnd()) return;
        const [start, end] =
            compareISO(editStart(), editEnd()) <= 0
                ? [editStart(), editEnd()]
                : [editEnd(), editStart()];
        const percent =
            p.labels.percentLabel && editPercent() !== ""
                ? Math.min(100, Math.max(0, Math.round(Number(editPercent()))))
                : undefined;
        applyChange(
            task,
            start,
            end,
            percent !== undefined && Number.isFinite(percent) ? percent : undefined,
        );
        closeEdit();
    }

    /** Closing either way returns focus to the grid's tab stop, on the edited task's row. */
    function closeEdit(): void {
        setEditingTaskId(null);
        pendingFocusRef.current = "cell";
    }

    function onEditKeyDown(event: KeyboardEvent): void {
        // Escape cancels, unless a date picker's own dialog used it to close itself.
        if (event.key === "Escape" && !event.defaultPrevented) {
            event.preventDefault();
            closeEdit();
        }
    }

    function onBarDragStart(task: GanttTask, event: DragEvent): void {
        draggingTaskIdRef.current = task.id;
        resizingEdgeRef.current = null;
        event.dataTransfer?.setData("text/plain", task.id);
    }

    function onHandleDragStart(task: GanttTask, edge: "start" | "end", event: DragEvent): void {
        event.stopPropagation();
        draggingTaskIdRef.current = task.id;
        resizingEdgeRef.current = edge;
        event.dataTransfer?.setData("text/plain", task.id);
    }

    // ---- Zoom ----
    const ZOOM_ORDER = (): GanttTimeUnit[] => ["month", "week", "day"];
    const zoomIndex = () => ZOOM_ORDER().indexOf(timeUnit());

    function zoom(delta: 1 | -1): void {
        const next = ZOOM_ORDER()[zoomIndex() + delta];
        if (!next) return;
        setTimeUnitState(next);
        p.onTimeUnitChange?.(next);
        announce(p.labels.zoomAnnouncement?.(next));
    }

    // ---- Selection ----
    function selectTask(taskId: string): void {
        const next = selectedTaskId() === taskId ? undefined : taskId;
        setSelectedState(next);
        p.onTaskSelect?.(next);
    }

    function onGridClick(event: MouseEvent): void {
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
    function columnIndexOf(isoDate: string): number {
        return columns().findIndex((c) => rangesOverlap(c.start, c.end, isoDate, isoDate));
    }

    function shiftTask(task: GanttTask, delta: 1 | -1, endOnly: boolean): void {
        if (!task.start || !task.end) return; // an unscheduled task has nothing to shift
        if (endOnly) {
            const target = columns()[columnIndexOf(task.end) + delta];
            if (target && compareISO(task.start, target.end) <= 0)
                applyChange(task, task.start, target.end);
            return;
        }
        const target = columns()[columnIndexOf(task.start) + delta];
        if (!target) return;
        applyChange(
            task,
            target.start,
            addDays(target.start, epochDaysBetween(task.start, task.end)),
        );
    }

    function onCellDragOver(event: DragEvent): void {
        if (draggingTaskIdRef.current) event.preventDefault();
    }

    function onCellDrop(column: GanttColumn, event: DragEvent): void {
        if (p.readonly) return;
        event.preventDefault();
        const taskId = draggingTaskIdRef.current ?? event.dataTransfer?.getData("text/plain");
        draggingTaskIdRef.current = null;
        const task = taskId ? taskById().get(taskId) : undefined;
        const edge = resizingEdgeRef.current;
        resizingEdgeRef.current = null;
        if (!task || !task.start || !task.end) return;
        if (edge) {
            // Resizing moves one edge to the dropped column; the other stays, and the range cannot invert.
            const start = edge === "start" ? column.start : task.start;
            const end = edge === "end" ? column.end : task.end;
            if (compareISO(start, end) <= 0 && (start !== task.start || end !== task.end))
                applyChange(task, start, end);
            return;
        }
        const duration = epochDaysBetween(task.start, task.end);
        applyChange(task, column.start, addDays(column.start, duration));
    }

    // ---------------------------------------------------------------
    // Roving-tabindex grid keyboard navigation (WAI-ARIA APG Grid pattern)
    // ---------------------------------------------------------------

    function moveFocus(row: number, col: number): void {
        const nextRow = Math.min(Math.max(row, 0), rows().length - 1);
        setFocusedRow(nextRow);
        setFocusedCol(Math.min(Math.max(col, 0), columns().length - 1));
        revealRow(nextRow);
        pendingFocusRef.current = "cell";
    }

    // Runs after every commit, and acts only on a pending request.
    createEffect(focusRequest, (request) => {
        const pending = request?.want;
        if (!pending) return;
        untrack(() => {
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
    });

    /** The cursor follows focus however it arrives — a click, or a consumer's own focus(). */
    function onGridFocus(event: FocusEvent): void {
        const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        setFocusedRow(Number(cell.dataset.row));
        setFocusedCol(Number(cell.dataset.col));
    }

    const TYPEAHEAD_WINDOW_MS = () => 700;
    const typeaheadRef: { current: TypeaheadState } = { current: { prefix: "", at: 0 } };

    function onGridKeyDown(event: KeyboardEvent): void {
        const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        // The horizontal arrows are visual: in a right-to-left layout the later date is on the left, so ArrowLeft goes forward.
        const key = logicalKey(event.key, isRtl(cell));
        const historyAction = p.onFieldEdit && !p.readonly ? historyKey(event) : null;
        if (historyAction) {
            event.preventDefault();
            stepHistory(historyAction);
            return;
        }
        if (event.key === "F2" && p.onFieldEdit) {
            // F2: edit the task's first editable field (the keyboard twin of clicking its value).
            const row = rows()[activeRow()];
            const first = resolvedFields().find(isFieldEditable);
            if (row && first) {
                event.preventDefault();
                startFieldEdit(row.task, first);
            }
            return;
        }
        if (event.altKey && (key === "ArrowLeft" || key === "ArrowRight")) {
            // Alt+Arrow shifts the task one column; Alt+Shift+Arrow moves only its end.
            const row = rows()[activeRow()];
            if (
                row &&
                !row.hasChildren &&
                !p.readonly &&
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
                now - typeaheadRef.current.at <= TYPEAHEAD_WINDOW_MS();
            if (continuing || (event.key !== "s" && event.key !== "S")) {
                const state = nextTypeaheadState(
                    typeaheadRef.current,
                    event.key,
                    now,
                    TYPEAHEAD_WINDOW_MS(),
                );
                const hit = findTypeaheadMatch(
                    rows().map((r) => p.taskLabel(r.task)),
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
                firstRow: 0,
                lastRow: rows().length - 1,
                lastCol: columns().length - 1,
                pageStep: pageStepFor(p.virtualize),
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
                const row = rows()[activeRow()];
                if (row && (event.target as HTMLElement).closest(".gantt-table-td")) {
                    event.preventDefault();
                    selectTask(row.task.id);
                }
                break;
            }
            case "Enter":
            case " ": {
                event.preventDefault();
                const row = rows()[activeRow()];
                if (row && !row.hasChildren) openEdit(row.task);
                break;
            }
        }
    }

    return (
        <div
            ref={(el) => (rootRef.current = el)}
            class={`gantt-chart ${p.class}`.trim()}
            data-readonly={attr(p.readonly ? "" : undefined)}
            {...restProps}
        >
            {p.labels.search && (
                <SearchInput
                    class="gantt-chart-search"
                    label={p.labels.search}
                    value={search()}
                    onChange={(next) => {
                        setSearchInner(next);
                        p.onSearchChange?.(next);
                    }}
                    onKeyDown={(e: KeyboardEvent) => {
                        if (e.key === "Escape" && search() !== "") {
                            e.preventDefault();
                            setSearchInner("");
                            p.onSearchChange?.("");
                        }
                    }}
                />
            )}
            {parentIds().length > 0 && (p.labels.expandAll || p.labels.collapseAll) && (
                <div
                    class="gantt-chart-collapse-all"
                    role="group"
                    aria-label={p.label}
                >
                    {p.labels.expandAll && (
                        <button
                            type="button"
                            class="gantt-chart-expand-all-button"
                            disabled={collapsedTaskIds().length === 0}
                            onClick={() => setAllCollapsed(false)}
                        >
                            {p.labels.expandAll}
                        </button>
                    )}
                    {p.labels.collapseAll && (
                        <button
                            type="button"
                            class="gantt-chart-collapse-all-button"
                            disabled={parentIds().every((id) => collapsed().has(id))}
                            onClick={() => setAllCollapsed(true)}
                        >
                            {p.labels.collapseAll}
                        </button>
                    )}
                </div>
            )}
            {hasExportButtons() && (
                <div
                    class="gantt-chart-export"
                    role="group"
                    aria-label={p.labels.export}
                >
                    {p.labels.copy && (
                        <button
                            type="button"
                            class="gantt-chart-export-button"
                            data-gantt-export-format="copy"
                            disabled={exportRows().length === 0}
                            onClick={() => runExport("copy")}
                        >
                            {p.labels.copy}
                        </button>
                    )}
                    {p.labels.exportCsv && (
                        <button
                            type="button"
                            class="gantt-chart-export-button"
                            data-gantt-export-format="csv"
                            disabled={exportRows().length === 0}
                            onClick={() => runExport("csv")}
                        >
                            {p.labels.exportCsv}
                        </button>
                    )}
                    {p.labels.exportTsv && (
                        <button
                            type="button"
                            class="gantt-chart-export-button"
                            data-gantt-export-format="tsv"
                            disabled={exportRows().length === 0}
                            onClick={() => runExport("tsv")}
                        >
                            {p.labels.exportTsv}
                        </button>
                    )}
                    {p.labels.exportExcel && (
                        <button
                            type="button"
                            class="gantt-chart-export-button"
                            data-gantt-export-format="xlsx"
                            disabled={exportRows().length === 0}
                            onClick={() => runExport("xlsx")}
                        >
                            {p.labels.exportExcel}
                        </button>
                    )}
                </div>
            )}
            {(p.labels.zoomIn || p.labels.zoomOut) && (
                <div
                    class="gantt-chart-zoom"
                    role="group"
                    aria-label={p.label}
                >
                    {p.labels.zoomOut && (
                        <button
                            type="button"
                            class="gantt-chart-zoom-out-button"
                            aria-label={p.labels.zoomOut}
                            disabled={zoomIndex() <= 0}
                            onClick={() => zoom(-1)}
                        >
                            −
                        </button>
                    )}
                    {p.labels.zoomIn && (
                        <button
                            type="button"
                            class="gantt-chart-zoom-in-button"
                            aria-label={p.labels.zoomIn}
                            disabled={zoomIndex() >= ZOOM_ORDER().length - 1}
                            onClick={() => zoom(1)}
                        >
                            +
                        </button>
                    )}
                </div>
            )}
            {/* The scroll area is structural: a virtualized chart renders only the rows in view inside it. */}
            <div
                ref={(el) => (scrollRef.current = el)}
                class={p.virtualize ? "gantt-chart-scroll" : "gantt-chart-body"}
                style={
                    p.virtualize || p.dependencyArrows
                        ? {
                              ...(p.virtualize
                                  ? { height: `${p.virtualize.height}px`, overflow: "auto" }
                                  : {}),
                              ...(p.dependencyArrows ? { position: "relative" } : {}),
                          }
                        : undefined
                }
                onScroll={
                    p.virtualize
                        ? (e) => setScrollTop((e.currentTarget as HTMLElement).scrollTop)
                        : undefined
                }
            >
                <GanttTable
                    label={p.label}
                    data-consumer-keys="true"
                    caption={p.caption}
                    onKeyDown={onGridKeyDown}
                    onFocusIn={onGridFocus}
                    onClick={onGridClick}
                    aria-rowcount={attr(p.virtualize ? rows().length + 1 : undefined)}
                >
                    <GanttTableThead>
                        <GanttTableTr>
                            <GanttTableTH scope="col">
                                {p.labels.taskColumnHeader ?? ""}
                            </GanttTableTH>
                            {resolvedFields().map((f) => (
                                <GanttTableTH
                                    scope="col"
                                    data-field={attr(f.id)}
                                >
                                    {f.header}
                                </GanttTableTH>
                            ))}
                            {columns().map((column, headIndex) => {
                                const isToday = () => todayColumns()[headIndex];
                                const colMarkers = () => markersAt(headIndex);
                                return (
                                    <GanttTableTH
                                        scope="col"
                                        data-today={attr(isToday() ? "" : undefined)}
                                        data-non-working={attr(
                                            nonWorking()[headIndex] ? "" : undefined,
                                        )}
                                        data-weekend={attr(
                                            weekendColumns()[headIndex] ? "" : undefined,
                                        )}
                                        data-unavailable={attr(
                                            unavailableByColumn()[headIndex].all
                                                ? unavailableKinds(
                                                      unavailableByColumn()[headIndex].items,
                                                  )
                                                : undefined,
                                        )}
                                        data-partly-unavailable={attr(
                                            !unavailableByColumn()[headIndex].all &&
                                                unavailableByColumn()[headIndex].items.length
                                                ? unavailableKinds(
                                                      unavailableByColumn()[headIndex].items,
                                                  )
                                                : undefined,
                                        )}
                                        data-marker={attr(
                                            colMarkers().length
                                                ? colMarkers()
                                                      .map((m) => m.kind ?? "marker")
                                                      .join(" ")
                                                : undefined,
                                        )}
                                    >
                                        {p.labels.columnLabel?.(
                                            column.start,
                                            column.end,
                                            timeUnit(),
                                        ) ?? column.start}
                                        {colMarkers().map(
                                            (marker) =>
                                                marker.label && (
                                                    <span class="gantt-chart-marker-label">
                                                        {marker.label}
                                                    </span>
                                                ),
                                        )}
                                        {unavailableByColumn()[headIndex].items.map(
                                            (item) =>
                                                item.label && (
                                                    <span class="gantt-chart-unavailable-label">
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
                        {/* Rows keyed by task id, each row's values read where they are used, so an edit or a focus change
                            does not rebuild every row. */}
                        <For
                            each={renderItems()}
                            keyed={(item) =>
                                item.kind === "spacer" ? `${item.key}:${item.height}` : item.key
                            }
                        >
                            {(itemAccessor) => {
                                const first = untrack(itemAccessor);
                                if (first.kind === "spacer") {
                                    return (
                                        <tr
                                            class="gantt-chart-spacer"
                                            aria-hidden="true"
                                            style={{ height: `${first.height}px` }}
                                        >
                                            <td
                                                colspan={
                                                    columns().length + 1 + resolvedFields().length
                                                }
                                            />
                                        </tr>
                                    );
                                }
                                const item = () =>
                                    itemAccessor() as Extract<RenderItem, { kind: "row" }>;
                                const row = () => item().row;
                                const rowIndex = () => item().index;
                                const range = () => rangeFor(row().task, row().hasChildren);
                                const start = () => range().start;
                                const end = () => range().end;
                                const deps = () => predecessorLabels(row().task);
                                const hasDependencySummary = () =>
                                    deps().length > 0 && !!p.labels.dependencySummary;
                                return (
                                    <>
                                        <GanttTableTr
                                            data-task-type={attr(row().task.type)}
                                            data-critical={attr(
                                                row().task.critical ? "" : undefined,
                                            )}
                                            data-slack={attr(row().task.slack)}
                                            aria-rowindex={attr(
                                                p.virtualize ? rowIndex() + 2 : undefined,
                                            )}
                                            data-task-id={attr(row().task.id)}
                                            data-unscheduled={attr(
                                                !row().hasChildren &&
                                                    (!row().task.start || !row().task.end)
                                                    ? ""
                                                    : undefined,
                                            )}
                                            aria-selected={attr(
                                                selectedTaskId() === row().task.id
                                                    ? true
                                                    : undefined,
                                            )}
                                            data-selected={attr(
                                                selectedTaskId() === row().task.id ? "" : undefined,
                                            )}
                                            {...(p.taskAttrs?.(row().task) ?? {})}
                                        >
                                            {/* Depth is data for the consumer's CSS (indentation), never an inline style. */}
                                            <GanttTableTH
                                                scope="row"
                                                data-depth={attr(row().depth)}
                                            >
                                                {row().hasChildren && p.labels.collapseButton && (
                                                    <button
                                                        type="button"
                                                        class="gantt-chart-collapse-button"
                                                        aria-expanded={attr(
                                                            !collapsed().has(row().task.id),
                                                        )}
                                                        aria-label={p.labels.collapseButton(
                                                            row().task,
                                                            collapsed().has(row().task.id),
                                                        )}
                                                        onClick={() =>
                                                            toggleCollapse(row().task.id)
                                                        }
                                                    >
                                                        {collapsed().has(row().task.id) ? "▸" : "▾"}
                                                    </button>
                                                )}
                                                {searching()
                                                    ? highlightSegments(
                                                          p.taskLabel(row().task),
                                                          search(),
                                                      ).map((part, i) =>
                                                          part.match ? (
                                                              <Mark class="gantt-chart-match">
                                                                  {part.text}
                                                              </Mark>
                                                          ) : (
                                                              <>{part.text}</>
                                                          ),
                                                      )
                                                    : p.taskLabel(row().task)}
                                                {row().task.critical && p.labels.criticalLabel && (
                                                    <span class="gantt-chart-critical-label">
                                                        {p.labels.criticalLabel}
                                                    </span>
                                                )}
                                                {hasDependencySummary() && (
                                                    <span
                                                        id={dependencyId(row().task.id)}
                                                        class="gantt-chart-dependency-summary"
                                                        hidden
                                                    >
                                                        {p.labels.dependencySummary!(deps())}
                                                    </span>
                                                )}
                                                {row().task.baseline &&
                                                    p.labels.baselineSummary && (
                                                        <span
                                                            id={baselineId(row().task.id)}
                                                            class="gantt-chart-baseline-summary"
                                                            hidden
                                                        >
                                                            {p.labels.baselineSummary(
                                                                p.taskLabel(row().task),
                                                                row().task.baseline!,
                                                                end()
                                                                    ? epochDaysBetween(
                                                                          row().task.baseline!.end,
                                                                          end(),
                                                                      )
                                                                    : 0,
                                                            )}
                                                        </span>
                                                    )}
                                            </GanttTableTH>
                                            {resolvedFields().map((f) => {
                                                // Rebuilt only when this item starts or stops editing, never on a keystroke in its editor.
                                                const editingThis = createMemo(
                                                    () =>
                                                        editingField()?.taskId === row().task.id &&
                                                        editingField()?.fieldId === f.id,
                                                );
                                                return (
                                                    <>
                                                        {(() => {
                                                            editingThis();
                                                            return untrack(() => {
                                                                const text = fieldText(
                                                                    f,
                                                                    row().task.values,
                                                                );
                                                                const editable = isFieldEditable(f);
                                                                const nameId = `${baseId}-fn-${row().task.id}-${f.id}`;
                                                                const valueId = `${baseId}-fv-${row().task.id}-${f.id}`;
                                                                const kind = editorKind(f);
                                                                return (
                                                                    <GanttTableTD
                                                                        data-field={attr(f.id)}
                                                                        data-type={attr(
                                                                            f.type ?? "text",
                                                                        )}
                                                                        data-align={attr(f.align)}
                                                                    >
                                                                        {editingField() &&
                                                                        editingField()!.taskId ===
                                                                            row().task.id &&
                                                                        editingField()!.fieldId ===
                                                                            f.id ? (
                                                                            kind === "select" ||
                                                                            kind === "radio" ? (
                                                                                <select
                                                                                    class="gantt-chart-field-editor"
                                                                                    aria-label={
                                                                                        f.editLabel ??
                                                                                        f.header
                                                                                    }
                                                                                    aria-invalid={attr(
                                                                                        editingField()!
                                                                                            .invalid
                                                                                            ? true
                                                                                            : undefined,
                                                                                    )}
                                                                                    value={String(
                                                                                        editingField()!
                                                                                            .draft ??
                                                                                            "",
                                                                                    )}
                                                                                    onChange={(
                                                                                        e,
                                                                                    ) => {
                                                                                        setEditingField(
                                                                                            {
                                                                                                ...editingField()!,
                                                                                                draft: e
                                                                                                    .currentTarget
                                                                                                    .value,
                                                                                                invalid: false,
                                                                                            },
                                                                                        );
                                                                                        if (
                                                                                            commitFieldEdit()
                                                                                        )
                                                                                            pendingFocusRef.current =
                                                                                                "cell";
                                                                                    }}
                                                                                    onKeyDown={
                                                                                        onFieldEditorKeyDown
                                                                                    }
                                                                                    onBlur={() =>
                                                                                        commitFieldEdit()
                                                                                    }
                                                                                >
                                                                                    <option value="" />
                                                                                    {(
                                                                                        f.options ??
                                                                                        []
                                                                                    ).map(
                                                                                        (
                                                                                            option,
                                                                                        ) => (
                                                                                            <option
                                                                                                value={
                                                                                                    option.id
                                                                                                }
                                                                                                disabled={
                                                                                                    option.disabled
                                                                                                }
                                                                                            >
                                                                                                {
                                                                                                    option.label
                                                                                                }
                                                                                            </option>
                                                                                        ),
                                                                                    )}
                                                                                </select>
                                                                            ) : (
                                                                                <input
                                                                                    class="gantt-chart-field-editor"
                                                                                    aria-label={
                                                                                        f.editLabel ??
                                                                                        f.header
                                                                                    }
                                                                                    aria-invalid={attr(
                                                                                        editingField()!
                                                                                            .invalid
                                                                                            ? true
                                                                                            : undefined,
                                                                                    )}
                                                                                    type={
                                                                                        kind ===
                                                                                        "number"
                                                                                            ? "number"
                                                                                            : kind ===
                                                                                                "date"
                                                                                              ? "date"
                                                                                              : kind ===
                                                                                                  "time"
                                                                                                ? "time"
                                                                                                : "text"
                                                                                    }
                                                                                    inputmode={
                                                                                        kind ===
                                                                                        "number"
                                                                                            ? "decimal"
                                                                                            : undefined
                                                                                    }
                                                                                    value={String(
                                                                                        editingField()!
                                                                                            .draft ??
                                                                                            "",
                                                                                    )}
                                                                                    defaultValue={String(
                                                                                        editingField()!
                                                                                            .draft ??
                                                                                            "",
                                                                                    )}
                                                                                    onInput={(e) =>
                                                                                        setEditingField(
                                                                                            {
                                                                                                ...editingField()!,
                                                                                                draft: e
                                                                                                    .currentTarget
                                                                                                    .value,
                                                                                                invalid: false,
                                                                                            },
                                                                                        )
                                                                                    }
                                                                                    onKeyDown={
                                                                                        onFieldEditorKeyDown
                                                                                    }
                                                                                    onBlur={() =>
                                                                                        commitFieldEdit()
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
                                                                                    class="gantt-chart-field-button"
                                                                                    id={valueId}
                                                                                    tabindex={-1}
                                                                                    aria-labelledby={`${nameId} ${valueId}`}
                                                                                    onClick={() =>
                                                                                        startFieldEdit(
                                                                                            row()
                                                                                                .task,
                                                                                            f,
                                                                                        )
                                                                                    }
                                                                                >
                                                                                    {text}
                                                                                </button>
                                                                            </>
                                                                        ) : (
                                                                            text
                                                                        )}
                                                                    </GanttTableTD>
                                                                );
                                                            });
                                                        })()}
                                                    </>
                                                );
                                            })}
                                            {columns().map((column, colIndex) => {
                                                const inRange = () =>
                                                    !!start() &&
                                                    !!end() &&
                                                    rangesOverlap(
                                                        column.start,
                                                        column.end,
                                                        start(),
                                                        end(),
                                                    );
                                                const isMilestone = () =>
                                                    inRange() && start() === end();
                                                const isToday = () => todayColumns()[colIndex];
                                                const isLeadingCell = () =>
                                                    inRange() &&
                                                    rangesOverlap(
                                                        column.start,
                                                        column.end,
                                                        start(),
                                                        start(),
                                                    );
                                                return (
                                                    <GanttTableTD
                                                        data-row={attr(rowIndex())}
                                                        data-col={attr(colIndex)}
                                                        active={
                                                            activeRow() === rowIndex() &&
                                                            activeCol() === colIndex
                                                        }
                                                        data-in-range={attr(
                                                            inRange() ? "" : undefined,
                                                        )}
                                                        data-milestone={attr(
                                                            isMilestone() ? "" : undefined,
                                                        )}
                                                        data-today={attr(
                                                            isToday() ? "" : undefined,
                                                        )}
                                                        data-non-working={attr(
                                                            nonWorking()[colIndex] ? "" : undefined,
                                                        )}
                                                        data-weekend={attr(
                                                            weekendColumns()[colIndex]
                                                                ? ""
                                                                : undefined,
                                                        )}
                                                        data-unavailable={attr(
                                                            unavailableByColumn()[colIndex].all
                                                                ? unavailableKinds(
                                                                      unavailableByColumn()[
                                                                          colIndex
                                                                      ].items,
                                                                  )
                                                                : undefined,
                                                        )}
                                                        data-partly-unavailable={attr(
                                                            !unavailableByColumn()[colIndex].all &&
                                                                unavailableByColumn()[colIndex]
                                                                    .items.length
                                                                ? unavailableKinds(
                                                                      unavailableByColumn()[
                                                                          colIndex
                                                                      ].items,
                                                                  )
                                                                : undefined,
                                                        )}
                                                        data-marker={attr(
                                                            markersAt(colIndex).length
                                                                ? ""
                                                                : undefined,
                                                        )}
                                                        aria-describedby={describedBy(
                                                            row().task,
                                                            deps().length > 0,
                                                        )}
                                                        data-baseline={attr(
                                                            row().task.baseline &&
                                                                rangesOverlap(
                                                                    column.start,
                                                                    column.end,
                                                                    row().task.baseline!.start,
                                                                    row().task.baseline!.end,
                                                                )
                                                                ? ""
                                                                : undefined,
                                                        )}
                                                        onDragOver={onCellDragOver}
                                                        onDrop={(e: DragEvent) =>
                                                            onCellDrop(column, e)
                                                        }
                                                    >
                                                        {isLeadingCell() && (
                                                            <span
                                                                class="gantt-chart-bar"
                                                                data-percent-complete={attr(
                                                                    row().task.percentComplete ??
                                                                        undefined,
                                                                )}
                                                                draggable={
                                                                    !row().hasChildren &&
                                                                    !p.readonly
                                                                        ? "true"
                                                                        : "false"
                                                                }
                                                                onDragStart={(e) =>
                                                                    onBarDragStart(row().task, e)
                                                                }
                                                            >
                                                                {!row().hasChildren &&
                                                                    !p.readonly && (
                                                                        <span
                                                                            class="gantt-chart-bar-handle gantt-chart-bar-handle-start"
                                                                            draggable="true"
                                                                            aria-hidden="true"
                                                                            onDragStart={(e) =>
                                                                                onHandleDragStart(
                                                                                    row().task,
                                                                                    "start",
                                                                                    e,
                                                                                )
                                                                            }
                                                                        />
                                                                    )}
                                                            </span>
                                                        )}
                                                        {!row().hasChildren &&
                                                            !p.readonly &&
                                                            inRange() &&
                                                            rangesOverlap(
                                                                column.start,
                                                                column.end,
                                                                end(),
                                                                end(),
                                                            ) && (
                                                                <span
                                                                    class="gantt-chart-bar-handle gantt-chart-bar-handle-end"
                                                                    draggable="true"
                                                                    aria-hidden="true"
                                                                    onDragStart={(e) =>
                                                                        onHandleDragStart(
                                                                            row().task,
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
                                        {editingTaskId() === row().task.id &&
                                            canEdit() &&
                                            p.labels.dateTimePickerLabels && (
                                                <tr class="gantt-chart-edit-row">
                                                    <td
                                                        colspan={
                                                            columns().length +
                                                            1 +
                                                            resolvedFields().length
                                                        }
                                                        onKeyDown={onEditKeyDown}
                                                    >
                                                        <DateTimePicker
                                                            label={p.labels.startLabel ?? ""}
                                                            labels={p.labels.dateTimePickerLabels}
                                                            mode="date"
                                                            value={editStart()}
                                                            onChange={setEditStart}
                                                        />
                                                        <DateTimePicker
                                                            label={p.labels.endLabel ?? ""}
                                                            labels={p.labels.dateTimePickerLabels}
                                                            mode="date"
                                                            value={editEnd()}
                                                            onChange={setEditEnd}
                                                        />
                                                        {p.labels.percentLabel && (
                                                            <label class="gantt-chart-percent-label">
                                                                {p.labels.percentLabel}
                                                                <input
                                                                    class="gantt-chart-percent-input"
                                                                    type="number"
                                                                    min={0}
                                                                    max={100}
                                                                    step={1}
                                                                    value={editPercent()}
                                                                    defaultValue={editPercent()}
                                                                    onInput={(e) =>
                                                                        setEditPercent(
                                                                            e.currentTarget.value,
                                                                        )
                                                                    }
                                                                />
                                                            </label>
                                                        )}
                                                        <button
                                                            type="button"
                                                            class="gantt-chart-save-button"
                                                            disabled={!editStart() || !editEnd()}
                                                            onClick={() => saveEdit(row().task)}
                                                        >
                                                            {p.labels.saveLabel ?? ""}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            class="gantt-chart-cancel-button"
                                                            onClick={closeEdit}
                                                        >
                                                            {p.labels.cancelLabel ?? ""}
                                                        </button>
                                                    </td>
                                                </tr>
                                            )}
                                    </>
                                );
                            }}
                        </For>
                    </GanttTableTbody>
                </GanttTable>
                {p.dependencyArrows && arrows().length > 0 && (
                    <svg
                        class="gantt-chart-dependency-arrows"
                        aria-hidden="true"
                        // Keeps old Edge and IE from putting the overlay in the Tab order; Solid's SVG types omit it.
                        {...({ focusable: "false" } as Record<string, string>)}
                        width={overlaySize().width}
                        height={overlaySize().height}
                        style={{
                            position: "absolute",
                            left: "0",
                            top: "0",
                            "pointer-events": "none",
                        }}
                    >
                        <defs>
                            <marker
                                id={arrowHeadId()}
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
                        {arrows().map((arrow) => (
                            <path
                                class="gantt-chart-dependency-arrow"
                                data-from={attr(arrow.from)}
                                data-to={attr(arrow.to)}
                                data-dependency-type={attr(arrow.kind)}
                                d={arrow.d}
                                fill="none"
                                stroke="currentColor"
                                stroke-width="1.5"
                                marker-end={`url(#${arrowHeadId()})`}
                            />
                        ))}
                    </svg>
                )}
            </div>

            <p
                class="gantt-chart-status"
                aria-live="polite"
            >
                {statusMessage()}
            </p>
        </div>
    );
}

export default GanttChart;
