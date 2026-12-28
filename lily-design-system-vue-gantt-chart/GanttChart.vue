<script lang="ts">
import type { DateTimePickerLabels } from "@lilydesignsystem/vue-date-time-picker";
import type { ExportFormat } from "./export-data";
import type { FieldDef } from "./typed-fields";
import type { Unavailable } from "./unavailable";
import {
    generateColumns as layoutColumns,
    type FlatRow as LayoutRow,
    type GanttColumn as LayoutColumn,
} from "./gantt-chart-layout";

/**
 * A typed field a task carries (an owner, a status, an estimate), shown as a column between the task name and the timeline and
 * read from `task.values[id]`. A bundle of display, sort and export defaults from the data grid's cell types.
 */
export type GanttField = FieldDef;

/** What `exportHandler` and the `export-file` event receive. Return `false` from `exportHandler` to take over the download. */
export type GanttExport = { format: ExportFormat; filename: string; taskCount: number; blob: Blob };

/** What the `field-edit` event carries. */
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
 * names — no baked-in English fallback, matching every other helper's
 * label-presence-gates-control convention. See spec/index.md §5.
 */
export type GanttLabels = {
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
    /** Accessible name of the search field. Gates the field. */
    search?: string;
    /** Announced after the search changes: (matching tasks, all tasks). */
    searchAnnouncement?: (matchCount: number, totalCount: number) => string;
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
    /** Announced when `fieldEditHandler` returns a promise, and again when something is tried that has to wait for it: (task label, field header). */
    savingEdit?: (taskLabel: string, fieldHeader: string) => string;
    /** Shown by the field and announced when that promise rejects with no text of its own: (task label, field header). */
    saveFailed?: (taskLabel: string, fieldHeader: string) => string;
    /** Announced after Ctrl/Cmd+Z puts an earlier value back: (task label, field header, the restored text). */
    undoAnnouncement?: (taskLabel: string, fieldHeader: string, text: string) => string;
    /** Announced after Ctrl/Cmd+Shift+Z (or Ctrl+Y) re-applies an edit: (task label, field header, the text). */
    redoAnnouncement?: (taskLabel: string, fieldHeader: string, text: string) => string;
    /** Announced when an undo or redo is dropped, because the field changed since or can no longer be edited: (task label, field header). */
    undoSkipped?: (taskLabel: string, fieldHeader: string) => string;
    /** Header for the leading task-label column; an empty header cell otherwise. */
    taskColumnHeader?: string;
    columnLabel?: (start: string, end: string, timeUnit: GanttTimeUnit) => string;
    editButton?: (task: GanttTask) => string;
    startLabel?: string;
    endLabel?: string;
    /** Reused for both composed DateTimePicker instances. Editing is gated on this. */
    dateTimePickerLabels?: DateTimePickerLabels;
    saveLabel?: string;
    /** Visible text on a task with `critical: true` (e.g. "Critical path"), beside its label: the state is never colour-only, and the task label itself (also used in "depends on" text) stays unchanged. */
    criticalLabel?: string;
    cancelLabel?: string;
    dependencySummary?: (predecessorLabels: string[]) => string;
    dateAnnouncement?: (taskLabel: string, start: string, end: string) => string;
    /** Label of the progress field in the edit region (0–100). Gates the field. */
    percentLabel?: string;
    /** Accessible name for the zoom-in button (finer columns). Gates the button. */
    zoomIn?: string;
    /** Accessible name for the zoom-out button (coarser columns). Gates the button. */
    zoomOut?: string;
    /** Announced after a zoom step with the new unit. */
    zoomAnnouncement?: (timeUnit: GanttTimeUnit) => string;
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
};

/** Public props for GanttChart. See `spec/index.md` §4 for the contract. */
export type Props = {
    /** Accessible name for the chart, passed through to GanttTable. */
    label: string;
    /** Optional visible caption, passed through to GanttTable. */
    caption?: string;
    /** The chart's own overall time range. */
    range: { start: string; end: string };
    /** Task data. */
    tasks: GanttTask[];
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
    /** Hides tasks for which it returns false (a status, owner or date filter). Combines with the search; like a search match, a passing task keeps its ancestors. */
    filter?: (task: GanttTask) => boolean;
    /** Orders tasks among their siblings (stable; the hierarchy itself is kept: a child stays under its parent). Without it tasks keep the order of `tasks`. */
    compare?: (a: GanttTask, b: GanttTask) => number;
    /** The text the search looks in. Defaults to the task's label and every field's text. */
    searchText?: (task: GanttTask) => string;
    /** Draw an arrow from each predecessor's bar to its dependent task's, by the dependency's type. An `aria-hidden` SVG overlay measured from the rendered cells; the dependencies stay available as text through `labels.dependencySummary`. Drawn only between rendered rows. */
    dependencyArrows?: boolean;
    /** Suppress editing, drag and the edit region; navigation and collapse still work. */
    readonly?: boolean;
    /** Typed fields: a column per field between the task name and the timeline, read from `task.values`. Editable types edit in place (click the value, or F2 on the task's row for the first editable field; Tab moves to the next) when a `field-edit` listener is attached. */
    fields?: GanttField[];
    /** Locale for number and date fields. Never defaulted. */
    locale?: string;
    /** The file name without its extension. Default `"gantt-chart"`. */
    exportFilename?: string;
    /** What an export holds: `"all"` (default) is every task; `"visible"` leaves out the tasks under a collapsed parent. */
    exportScope?: "all" | "visible";
    /** Called before the download with the finished file. Return `false` to skip the built-in download. */
    exportHandler?: (file: GanttExport) => boolean | void;
    /**
     * Called with each accepted field edit, after the `field-edit` event, for a save that can fail. Return a promise: the field is
     * `aria-busy` and its editor stays open until it settles, and one that rejects keeps the draft and says so. Reject with text to
     * give the person your own reason. Setting it makes fields editable, as a `field-edit` listener does.
     */
    fieldEditHandler?: (edit: GanttFieldEdit) => unknown;
    /**
     * Called after `task-change` with a task's new dates (and progress), by pointer, keyboard or the edit region. A Vue event
     * cannot be waited for, so return a promise here when the save can fail: the task is `aria-busy` and the edit region stays
     * open until it settles, and one that rejects says so, with `labels.savingEdit` and `labels.saveFailed` naming the change
     * by your Start, End or progress labels. Reject with text to give the person your own reason.
     */
    taskChangeHandler?: (
        taskId: string,
        start: string,
        end: string,
        percentComplete?: number,
    ) => unknown;
    /** Called before a copy puts text on the clipboard. Return `false` to take over (nothing is copied). The `copy` event fires first. */
    copyHandler?: (copy: { text: string; rowCount: number }) => boolean | void;
    /** Renders only the task rows in view (windowing). The chart gets a scroll area of `height` px; every row is assumed `rowHeight` px tall. */
    virtualize?: { rowHeight: number; height: number; overscan?: number };
    /** Resolves a task to its display label. Defaults to `task.label`. */
    taskLabel?: (task: GanttTask) => string;
    /** User-facing strings. See GanttLabels — presence gates each control. */
    labels?: GanttLabels;
    /** Extra CSS class on the root. */
    class?: string;
};

/** Default `taskLabel`: the task's own label. Mirrors `date-time-picker`'s `defaultFormat` fallback idiom. */
function defaultTaskLabel(task: GanttTask): string {
    return task.label;
}

// The chart's layout rules (civil dates, columns, hierarchy, search, column flags, zoom, moves, windowing) are in
// gantt-chart-layout.ts, shared with the other catalogs.

export type GanttColumn = LayoutColumn;
export type FlatRow = LayoutRow<GanttTask>;

export {
    compareISO,
    effectiveRange,
    effectiveRanges,
    endOfMonth,
    flattenTasks,
} from "./gantt-chart-layout";

/**
 * The columns a `range` and `timeUnit` make. The third argument is kept so existing calls still type-check; the
 * columns always use the shared UTC civil-date arithmetic.
 */
export function generateColumns(
    range: { start: string; end: string },
    timeUnit: GanttTimeUnit,
    _addDaysFn?: (iso: string, days: number) => string,
): GanttColumn[] {
    return layoutColumns(range, timeUnit);
}

let uid = 0;
/** Stable per-instance id prefix; SSR-safe (no Math.random / Date.now). */
export function nextGanttChartId(): string {
    uid += 1;
    return `gantt-chart-${uid}`;
}
</script>

<script setup lang="ts">
import {
    droppedRange,
    effectiveRanges,
    flattenTasks,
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
} from "./gantt-chart-layout";
import {
    computed,
    getCurrentInstance,
    nextTick,
    onBeforeUnmount,
    onMounted,
    onUpdated,
    ref,
    watch,
} from "vue";
import {
    GanttTable,
    GanttTableTD,
    GanttTableTH,
    GanttTableTbody,
    GanttTableThead,
    GanttTableTr,
    Mark,
    SearchInput,
} from "@lilydesignsystem/vue-headless";
import DateTimePicker, { parseIsoDate, toEpochDay } from "@lilydesignsystem/vue-date-time-picker";
import {
    copyToClipboard,
    downloadBlob,
    exportBlob,
    exportFilename,
    toClipboardText,
} from "./export-data";
import { civilDateToDate } from "./cell-types";
import { highlightSegments } from "./search-text";
import { isRtl, logicalKey } from "./direction";
import { gridMove, pageStepFor } from "./grid-navigation";
import { unavailableIn, unavailableKinds } from "./unavailable";
import { createEditPress } from "./edit-press";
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
    editorKind,
    evaluateEdit,
    exportFieldCell,
    exportableFields,
    fieldText as fieldTextOf,
    isEditableField,
    neighbourField,
    resolveFields,
    fieldValue,
    type Draft,
    type ResolvedField,
} from "./typed-fields";

const props = withDefaults(defineProps<Props>(), {
    caption: undefined,
    taskAttrs: undefined,
    today: undefined,
    markers: () => [],
    isNonWorking: undefined,
    weekends: undefined,
    unavailable: undefined,
    filter: undefined,
    compare: undefined,
    searchText: undefined,
    copyHandler: undefined,
    dependencyArrows: false,
    readonly: false,
    fields: undefined,
    locale: undefined,
    exportFilename: "gantt-chart",
    exportScope: "all",
    exportHandler: undefined,
    fieldEditHandler: undefined,
    taskChangeHandler: undefined,
    virtualize: undefined,
    taskLabel: undefined,
    labels: () => ({}),
    class: "",
});

// The Svelte canonical takes an `onTaskChange` callback prop; the Vue
// idiom for the same contract is an emitted event, matching
// `kanban-board`'s own `move` and `picker-bar`'s `theme-change` et al.
/** Column granularity (`v-model:timeUnit`). The zoom buttons (shown when `labels.zoomIn` / `labels.zoomOut` name them) step it month ↔ week ↔ day. */
const timeUnit = defineModel<GanttTimeUnit>("timeUnit", { default: "day" });
/** Ids of collapsed parent tasks (`v-model:collapsedTaskIds`); the collapse buttons, `labels.expandAll` and `labels.collapseAll` change it. */
const collapsedTaskIds = defineModel<string[]>("collapsedTaskIds", { default: () => [] });
/** The selected task's id (`v-model:selectedTaskId`). A click on a task's row or the `s` key on it selects (again deselects); `aria-selected`, `data-selected`. */
const selectedTaskId = defineModel<string | undefined>("selectedTaskId", { default: undefined });
/** Search (`v-model:search`): shows only the tasks whose text contains every word of it (any order, ignoring case and diacritics), plus their ancestors so the hierarchy stays readable; matches are wrapped in `<mark class="gantt-chart-match">`. While searching, collapsed parents show the matches under them. Escape in the field clears it. */
const search = defineModel<string>("search", { default: "" });

const emit = defineEmits<{
    /** Selection changed: the task id, or `undefined` when it clears. */
    (event: "task-select", taskId: string | undefined): void;
    (
        event: "task-change",
        taskId: string,
        start: string,
        end: string,
        percentComplete?: number,
    ): void;
    /** An accepted field edit. The consumer updates `tasks`. A field is editable only when a listener is attached (and the chart is not `readonly`). */
    (event: "field-edit", edit: GanttFieldEdit): void;
    /** An export file, before it is saved. */
    (event: "export-file", file: GanttExport): void;
    /** A copy to the clipboard, before it is written. */
    (event: "copy", copy: { text: string; rowCount: number }): void;
}>();

// The listener's presence decides whether fields are editable, so it is read from the vnode.
const hearsFieldEdit = !!(getCurrentInstance()?.vnode.props as Record<string, unknown> | null)
    ?.onFieldEdit;
const hasFieldEdit = (): boolean => hearsFieldEdit || !!props.fieldEditHandler;

const baseId = nextGanttChartId();
const dependencyId = (taskId: string) => `${baseId}-deps-${taskId}`;

const rootEl = ref<HTMLDivElement | null>(null);
/** A press on another control of this component leaves the editor; the edit is saved once its click has arrived (P89-T1c). */
const press = createEditPress();
watch(
    rootEl,
    (el, _, onCleanup) => {
        if (el) onCleanup(press.watch(el));
    },
    { flush: "post" },
);
const statusMessage = ref("");
const collapsed = computed(() => new Set(collapsedTaskIds.value));
const focusedRow = ref(0);
const focusedCol = ref(0);

const editingTaskId = ref<string | null>(null);
const editStart = ref("");
const editEnd = ref("");
const editPercent = ref("");

let draggingTaskId: string | null = null;

const columns = computed(() => generateColumns(props.range, timeUnit.value));
const ranges = computed(() => effectiveRanges(props.tasks));
const taskById = computed(() => new Map(props.tasks.map((t) => [t.id, t])));
const searching = computed(() => search.value.trim() !== "");
const narrowing = computed(() => searching.value || !!props.filter);
// Type defaults (format, compare, export value) resolved once per `fields` / `locale` change, never per task or keystroke.
const resolvedFields = computed(() => resolveFields(props.fields, props.locale));
const defaultSearchText = (task: GanttTask): string =>
    [resolveTaskLabel(task), ...resolvedFields.value.map((f) => fieldTextOf(f, task.values))].join(
        " ",
    );
/** The tasks the search matches, found once per query / task change. */
const matchedIds = computed(() =>
    matchedTaskIds(props.tasks, {
        filter: props.filter,
        search: search.value,
        text: props.searchText ?? defaultSearchText,
    }),
);
/** Matches plus their ancestors, so a match is never shown without its context. */
const shownIds = computed(() =>
    matchedIds.value ? withAncestors(matchedIds.value, taskById.value) : null,
);
// Searching ignores collapse (a match under a collapsed parent must be findable); clearing the search restores it.
const orderedTasks = computed(() => orderTasks(props.tasks, props.compare));
const rows = computed(() => visibleRows(orderedTasks.value, collapsed.value, shownIds.value));

// The roving cursor, clamped to the cells that exist now: collapsing a parent
// can remove the row it named, and the grid must never leave the tab order.
const activeRow = computed(() => Math.min(focusedRow.value, rows.value.length - 1));
const activeCol = computed(() => Math.min(focusedCol.value, columns.value.length - 1));

/** Editing needs every label its controls show; an unnamed Save is worse than none. */
const canEdit = computed(() => {
    const l = props.labels;
    return (
        !props.readonly &&
        !!l?.dateTimePickerLabels &&
        !!l.startLabel &&
        !!l.endLabel &&
        !!l.saveLabel &&
        !!l.cancelLabel
    );
});

function resolveTaskLabel(task: GanttTask): string {
    return (props.taskLabel ?? defaultTaskLabel)(task);
}

function rangeFor(task: GanttTask, hasChildren: boolean): { start: string; end: string } {
    return spanOf(task, hasChildren, ranges.value);
}

function announce(message: string | undefined): void {
    if (message) statusMessage.value = message;
}

// Announce how many tasks match after the search changes (not on the first render).
watch(search, (query) => {
    if (matchedIds.value)
        announce(props.labels?.searchAnnouncement?.(matchedIds.value.size, props.tasks.length));
    else if (query === "")
        announce(props.labels?.searchAnnouncement?.(props.tasks.length, props.tasks.length));
});

// ---------------------------------------------------------------
// Typed fields, inline editing, export
// ---------------------------------------------------------------

const isFieldEditable = (f: GanttField) => hasFieldEdit() && !props.readonly && isEditableField(f);
const fieldText = (f: ResolvedField, task: GanttTask): string => fieldTextOf(f, task.values);
const editorValue = (draft: Draft): string => String(draft ?? "");

/** The field being edited, if any: the draft is the editor's text. */
const editingField = ref<{
    taskId: string;
    fieldId: string;
    draft: Draft;
    invalid?: boolean;
    error?: string;
} | null>(null);
/** Accepted field edits, for Ctrl/Cmd+Z. The consumer owns the data, so an undo is reported through `field-edit` like any edit. */
let history: EditHistory = EMPTY_HISTORY;

/** A field, or a task's dates (no `fieldId`), and what it says when its save failed with no editor open. */
type SaveAt = { taskId: string; fieldId: string | null; header: string; error?: string };
// One save at a time, so its answer always has a field to go back to (P89-T1b).
const saving = ref<SaveAt | null>(null);
const saveError = ref<SaveAt | null>(null);
const isAt = (
    at: { taskId: string; fieldId: string | null } | null,
    taskId: string,
    fieldId: string,
): boolean => at?.taskId === taskId && at.fieldId === fieldId;
const savingDates = (at: SaveAt | null, taskId: string): boolean =>
    at?.taskId === taskId && at.fieldId === null;

/** Whether an edit has to wait for the save under way; says which one it waits for. */
function waitsForSave(): boolean {
    const at = saving.value;
    if (!at) return false;
    const task = taskById.value.get(at.taskId);
    if (task) announce(props.labels?.savingEdit?.(resolveTaskLabel(task), at.header));
    return true;
}

/** Says that a save failed, and keeps the words where the person can read them. */
function refuse(
    task: GanttTask,
    header: string,
    reason: unknown,
    keep: (text: string) => void,
): void {
    const text = saveErrorText(reason, props.labels?.saveFailed?.(resolveTaskLabel(task), header));
    keep(text);
    announce(
        text === reason
            ? (props.labels?.editRefused?.(resolveTaskLabel(task), header, text) ?? text)
            : text,
    );
    warnMissingProp("GanttChart", "labels.saveFailed", text, "A save failed and nothing says so.");
}

/**
 * Reports an edit: `field-edit`, then `fieldEditHandler`. `saved` runs once the edit is certain, and then `after`, unless the person
 * has moved on from the editor while the save ran.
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
    const edit = { ...at, value, previous };
    saveError.value = null;
    const save = (): unknown => {
        emit("field-edit", edit);
        return props.fieldEditHandler?.(edit);
    };
    const certain = handOverEdit(save, {
        busy: (on) => (saving.value = on ? { ...at, header: f.header } : null),
        // Cleared first, so the same failure twice is announced twice.
        waiting: () =>
            (statusMessage.value =
                props.labels?.savingEdit?.(resolveTaskLabel(task), f.header) ?? ""),
        settle: (finish) => settle(".gantt-chart-field-editor", finish, after),
        saved,
        refused: (reason) =>
            refuse(task, f.header, reason, (text) => {
                if (editingField.value && isAt(editingField.value, at.taskId, at.fieldId))
                    editingField.value = { ...editingField.value, error: text, invalid: true };
                else saveError.value = { ...at, header: f.header, error: text };
            }),
    });
    if (certain) after?.();
}

/** What a settled save does: nothing once the component is gone, and `after` only if the person is still in the editor. */
function settle(editor: string, finish: () => void, after?: () => void): void {
    const root = rootEl.value;
    if (!root) return;
    const inEditor = root.querySelector(editor) === document.activeElement;
    finish();
    if (inEditor && !editingField.value) after?.();
}

/** Typing in the editor answers its message. */
function setDraft(draft: Draft): void {
    const current = editingField.value;
    if (current) editingField.value = { taskId: current.taskId, fieldId: current.fieldId, draft };
}

/** A choice commits at once. A select has no read-only state, so one made during a save is put back. */
function onSelectChange(event: Event): void {
    const select = event.currentTarget as HTMLSelectElement;
    if (waitsForSave()) {
        select.value = editorValue(editingField.value?.draft ?? "");
        return;
    }
    setDraft(select.value);
    commitAndFocus();
}

/** Leaving the editor commits it. Chromium also sends a blur when the editor is removed, by when another field may be open. */
function onEditorBlur(taskId: string, fieldId: string): void {
    press.left(() => {
        if (editingField.value && isAt(editingField.value, taskId, fieldId)) commitFieldEdit();
    });
}

/** What a field says beside it when its save failed. */
const fieldError = (taskId: string, fieldId: string): string | undefined =>
    [editingField.value, saveError.value].find((at) => at && isAt(at, taskId, fieldId))?.error;

async function startFieldEdit(task: GanttTask, f: ResolvedField): Promise<void> {
    if (!isFieldEditable(f) || waitsForSave()) return;
    saveError.value = null;
    editingTaskId.value = null;
    editingField.value = { taskId: task.id, fieldId: f.id, draft: draftOf(f, task.values) };
    await nextTick();
    const editor = rootEl.value?.querySelector<HTMLInputElement>(".gantt-chart-field-editor");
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

/** Accept the edit and go back to the cell. */
function commitAndFocus(): void {
    commitFieldEdit(() => void focusActiveCell());
}

/** Tab: open the next field once the consumer's data is back in the props, so it starts from what the save left. */
async function openNext(taskId: string, next: ResolvedField): Promise<void> {
    await nextTick();
    const task = taskById.value.get(taskId);
    if (task) void startFieldEdit(task, next);
}

/** Accept the edit, or refuse it (keeping the editor open) when the value does not fit the field's type. `after` runs once it is accepted or unchanged. */
function commitFieldEdit(after?: () => void): void {
    if (waitsForSave()) return;
    const current = editingField.value;
    if (!current) return;
    const { taskId, fieldId, draft } = current;
    const task = taskById.value.get(taskId);
    const f = resolvedFields.value.find((x) => x.id === fieldId);
    if (!task || !f) {
        editingField.value = null;
        return after?.();
    }
    const outcome = evaluateEdit(f, task.values, draft);
    if (outcome.invalid) {
        editingField.value = { ...current, invalid: true };
        announce(
            (outcome.message
                ? props.labels?.editRefused?.(resolveTaskLabel(task), f.header, outcome.message)
                : undefined) ?? props.labels?.editInvalid?.(resolveTaskLabel(task), f.header),
        );
        return;
    }
    if (!outcome.changed) {
        editingField.value = null;
        return after?.();
    }
    const { value, previous, text } = outcome;
    report(
        task,
        f,
        value,
        previous,
        () => {
            editingField.value = null;
            history = recordEdit(history, { ownerId: taskId, fieldId, value, previous });
            announce(props.labels?.editAnnouncement?.(resolveTaskLabel(task), f.header, text));
        },
        after,
    );
}

/** Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z (Ctrl+Y): put an earlier value back, or re-apply it, through `field-edit`. */
function stepHistory(direction: "undo" | "redo"): void {
    // Never over a later change (P80-T2): the field must still hold what the step left, and still be editable
    // (P98-T5), or the step is dropped.
    if (waitsForSave()) return;
    const stack = direction === "undo" ? history.undo : history.redo;
    const top = stack[stack.length - 1];
    if (!top) return;
    const task = taskById.value.get(top.ownerId);
    const f = resolvedFields.value.find((x) => x.id === top.fieldId);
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
        if (task && f) announce(props.labels?.undoSkipped?.(resolveTaskLabel(task), f.header));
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
            (direction === "undo"
                ? props.labels?.undoAnnouncement
                : props.labels?.redoAnnouncement)?.(resolveTaskLabel(task), f.header, text),
        );
    });
}

function cancelFieldEdit(): void {
    // A save under way cannot be called back, so its editor waits for the answer.
    if (waitsForSave()) return;
    editingField.value = null;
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
    } else if (event.key === "Tab" && editingField.value) {
        // Tab commits and moves to the task's next (Shift+Tab: previous) editable field; past the last, it moves on.
        const current = editingField.value;
        const task = taskById.value.get(current.taskId);
        const next = neighbourField(
            resolvedFields.value.filter(isFieldEditable),
            current.fieldId,
            event.shiftKey,
        );
        if (task && next) {
            event.preventDefault();
            commitFieldEdit(() => void openNext(current.taskId, next));
        } else {
            commitFieldEdit();
        }
    }
}

const exportRows = computed(() =>
    props.exportScope === "visible"
        ? rows.value.map((r) => r.task)
        : flattenTasks(orderedTasks.value, new Set<string>()).map((r) => r.task),
);
const hasExportButtons = computed(
    () =>
        !!props.labels?.exportHeaders &&
        !!(
            props.labels.copy ||
            props.labels.exportCsv ||
            props.labels.exportTsv ||
            props.labels.exportExcel
        ),
);

/** A civil date as a real date for the spreadsheet; an unscheduled task's empty date as null. */
const exportDate = (iso: string | undefined): Date | null => (iso ? civilDateToDate(iso) : null);

async function finishCopy(table: { headers: string[]; rows: unknown[][] }): Promise<void> {
    const text = toClipboardText(table);
    const copied = { text, rowCount: table.rows.length };
    emit("copy", copied);
    if (props.copyHandler?.(copied) === false) return;
    const ok = await copyToClipboard(text);
    announce(ok ? props.labels?.copyAnnouncement?.(table.rows.length) : props.labels?.copyFailed);
}

function runExport(format: ExportFormat | "copy"): void {
    const h = props.labels?.exportHeaders;
    if (!h) return;
    const exportFields = exportableFields(resolvedFields.value);
    const headers = [h.task, h.start, h.end];
    if (h.percentComplete) headers.push(h.percentComplete);
    if (h.parent) headers.push(h.parent);
    if (h.dependsOn) headers.push(h.dependsOn);
    if (h.baselineStart) headers.push(h.baselineStart);
    if (h.baselineEnd) headers.push(h.baselineEnd);
    for (const f of exportFields) headers.push(f.header);
    const hasChildren = new Set(
        props.tasks
            .filter((t) => t.parentId != null && taskById.value.has(t.parentId))
            .map((t) => t.parentId as string),
    );
    const body = exportRows.value.map((task) => {
        const span = hasChildren.has(task.id)
            ? (ranges.value.get(task.id) ?? { start: "", end: "" })
            : { start: task.start ?? "", end: task.end ?? "" };
        const cells: unknown[] = [
            resolveTaskLabel(task),
            exportDate(span.start),
            exportDate(span.end),
        ];
        if (h.percentComplete) cells.push(task.percentComplete ?? null);
        if (h.parent)
            cells.push(
                task.parentId != null && taskById.value.has(task.parentId)
                    ? resolveTaskLabel(taskById.value.get(task.parentId)!)
                    : null,
            );
        if (h.dependsOn) {
            cells.push(
                (task.dependsOn ?? [])
                    .map((dep) => {
                        const id = typeof dep === "string" ? dep : dep.id;
                        const predecessor = taskById.value.get(id);
                        return predecessor ? resolveTaskLabel(predecessor) : id;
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
    const filename = exportFilename(props.exportFilename, format);
    const blob = exportBlob({ headers, rows: body }, format, { sheetName: props.exportFilename });
    const file: GanttExport = { format, filename, taskCount: body.length, blob };
    emit("export-file", file);
    if (props.exportHandler?.(file) === false) return;
    downloadBlob(blob, filename);
    announce(props.labels?.exportAnnouncement?.(format, body.length, filename));
}

// ---------------------------------------------------------------
// Windowing (virtualize)
// ---------------------------------------------------------------

const scrollTop = ref(0);
const scrollEl = ref<HTMLDivElement | null>(null);

// ---------------------------------------------------------------
// Dependency arrows (an aria-hidden overlay measured from the rendered cells)
// ---------------------------------------------------------------

type Arrow = { key: string; from: string; to: string; kind: string; d: string };
const arrows = ref<Arrow[]>([]);
const overlaySize = ref({ width: 0, height: 0 });
const arrowHeadId = `${baseId}-arrowhead`;

function measureArrows(): void {
    const el = scrollEl.value;
    if (!props.dependencyArrows || !el) {
        if (arrows.value.length) arrows.value = [];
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
        for (const dep of taskById.value.get(id)?.dependsOn ?? []) {
            const predecessorId = typeof dep === "string" ? dep : dep.id;
            const from = boxes.get(predecessorId);
            if (!from) continue;
            const kind: DependencyKind = (typeof dep === "string" ? undefined : dep.type) ?? "e2s";
            next.push({
                key: `${predecessorId}>${id}`,
                from: predecessorId,
                to: id,
                kind,
                d: dependencyPath(kind, from, to),
            });
        }
    }
    if (JSON.stringify(arrows.value) !== JSON.stringify(next)) arrows.value = next;
    if (overlaySize.value.width !== el.scrollWidth || overlaySize.value.height !== el.scrollHeight)
        overlaySize.value = { width: el.scrollWidth, height: el.scrollHeight };
}

let arrowObserver: ResizeObserver | undefined;
function watchTable(): void {
    arrowObserver?.disconnect();
    arrowObserver = undefined;
    const table = scrollEl.value?.querySelector("table");
    if (!props.dependencyArrows || !table || typeof ResizeObserver === "undefined") return;
    arrowObserver = new ResizeObserver(() => measureArrows());
    arrowObserver.observe(table);
}
// After every render that could move a bar (a no-op when nothing changed), and when the table's own size changes.
onMounted(() => {
    measureArrows();
    watchTable();
});
onUpdated(measureArrows);
watch(
    () => props.dependencyArrows,
    () =>
        nextTick(() => {
            measureArrows();
            watchTable();
        }),
);
onBeforeUnmount(() => arrowObserver?.disconnect());

/** Bring a row into the scroll area (a virtualized chart renders only what is in view). */
function revealRow(rowIndex: number): void {
    const v = props.virtualize;
    if (!v) return;
    const next = scrollToReveal(rowIndex, scrollTop.value, v);
    if (next !== scrollTop.value) {
        scrollTop.value = next;
        if (scrollEl.value) scrollEl.value.scrollTop = next;
    }
}

// ---------------------------------------------------------------
// Hierarchy
// ---------------------------------------------------------------

function toggleCollapse(taskId: string): void {
    collapsedTaskIds.value = collapsed.value.has(taskId)
        ? collapsedTaskIds.value.filter((id) => id !== taskId)
        : [...collapsedTaskIds.value, taskId];
}

/** Every task that has children (the ones a collapse button applies to). */
const parentIds = computed(() => parentTaskIds(props.tasks));

function setAllCollapsed(value: boolean): void {
    collapsedTaskIds.value = value ? parentIds.value : [];
}

// ---------------------------------------------------------------
// Dependencies
// ---------------------------------------------------------------

function predecessorLabels(task: GanttTask): string[] {
    if (!task.dependsOn?.length) return [];
    return task.dependsOn.map((dep) => {
        const id = typeof dep === "string" ? dep : dep.id;
        const predecessor = taskById.value.get(id);
        const text = predecessor ? resolveTaskLabel(predecessor) : id;
        if (typeof dep === "string" || !props.labels?.dependencyDetail) return text;
        return props.labels.dependencyDetail(text, dep.type ?? "e2s", dep.lag ?? 0);
    });
}

// ---------------------------------------------------------------
// Baseline
// ---------------------------------------------------------------

const baselineId = (taskId: string) => `${baseId}-baseline-${taskId}`;

/** The ids a cell is described by: the dependency summary, then the baseline summary. */
function describedBy(task: GanttTask, hasDeps: boolean): string | undefined {
    const ids: string[] = [];
    if (hasDeps && props.labels?.dependencySummary) ids.push(dependencyId(task.id));
    if (task.baseline && props.labels?.baselineSummary) ids.push(baselineId(task.id));
    return ids.length ? ids.join(" ") : undefined;
}

function varianceDays(task: GanttTask, currentEnd: string): number {
    if (!currentEnd) return 0;
    const a = parseIsoDate(task.baseline!.end);
    const b = parseIsoDate(currentEnd);
    return a && b ? toEpochDay(b) - toEpochDay(a) : 0;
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
        return props.labels?.percentLabel ?? "";
    return [
        props.labels?.startLabel ?? props.labels?.exportHeaders?.start,
        props.labels?.endLabel ?? props.labels?.exportHeaders?.end,
    ]
        .filter(Boolean)
        .join(" – ");
}

/**
 * Reports new dates: `task-change`, then `taskChangeHandler`. `done` runs once they are certain. Waits its turn behind a
 * save under way.
 */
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
    saveError.value = null;
    const save = (): unknown => {
        if (percentComplete === undefined) {
            emit("task-change", task.id, start, end);
            return props.taskChangeHandler?.(task.id, start, end);
        }
        emit("task-change", task.id, start, end, percentComplete);
        return props.taskChangeHandler?.(task.id, start, end, percentComplete);
    };
    handOverEdit(save, {
        busy: (on) => (saving.value = on ? at : null),
        waiting: () =>
            (statusMessage.value =
                props.labels?.savingEdit?.(resolveTaskLabel(task), header) ?? ""),
        settle: (finish) => {
            if (rootEl.value) finish();
        },
        saved: () => {
            announce(props.labels?.dateAnnouncement?.(resolveTaskLabel(task), start, end));
            done?.();
        },
        refused: (reason) =>
            refuse(task, header, reason, (text) => (saveError.value = { ...at, error: text })),
    });
}

async function openEdit(task: GanttTask): Promise<void> {
    if (!canEdit.value || (saving.value?.fieldId === null && waitsForSave())) return;
    editingTaskId.value = task.id;
    editStart.value = task.start ?? "";
    editEnd.value = task.end ?? "";
    editPercent.value = task.percentComplete != null ? String(task.percentComplete) : "";
    // Focus moves into the region it opened, onto the start date's field.
    await nextTick();
    rootEl.value
        ?.querySelector<HTMLElement>(".gantt-chart-edit-row .date-time-picker-input")
        ?.focus({ preventScroll: true });
}

/** A range entered end-first is saved start-first; Save is disabled while either date is empty. */
function saveEdit(task: GanttTask): void {
    if (!editStart.value || !editEnd.value) return;
    const { start, end } = orderedRange(editStart.value, editEnd.value);
    const percent =
        props.labels?.percentLabel && editPercent.value !== ""
            ? Math.min(100, Math.max(0, Math.round(Number(editPercent.value))))
            : undefined;
    // A number input's model is a number once something is typed in it, so compare as text.
    const drafts = () => [editStart.value, editEnd.value, String(editPercent.value)].join("\n");
    const sent = drafts();
    applyChange(
        task,
        start,
        end,
        percent !== undefined && Number.isFinite(percent) ? percent : undefined,
        () => {
            // Left open if something else has been typed, or another task's region opened, while the save ran.
            if (editingTaskId.value === task.id && drafts() === sent) closeEdit();
        },
    );
}

/** Closing either way returns focus to the grid's tab stop, unless the person has gone elsewhere while a save ran. */
function closeEdit(): void {
    const region = rootEl.value?.querySelector(".gantt-chart-edit-row");
    const focused = document.activeElement;
    const away = !!focused && focused !== document.body && !region?.contains(focused);
    editingTaskId.value = null;
    if (!away) void focusActiveCell();
}

/** Cancel and Escape: a change on its way to the server cannot be taken back by closing. */
function cancelEdit(): void {
    const taskId = editingTaskId.value;
    if (taskId && savingDates(saving.value, taskId) && waitsForSave()) return;
    if (saveError.value?.fieldId === null) saveError.value = null;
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

// ---- Zoom ----
const zoomIndex = computed(() => ZOOM_ORDER.indexOf(timeUnit.value));

function zoom(delta: 1 | -1): void {
    const next = zoomStep(timeUnit.value, delta);
    if (!next) return;
    timeUnit.value = next;
    announce(props.labels?.zoomAnnouncement?.(next));
}

// ---- Selection ----
function selectTask(taskId: string): void {
    selectedTaskId.value = selectedTaskId.value === taskId ? undefined : taskId;
    emit("task-select", selectedTaskId.value);
}

function onGridClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (target.closest("button, input, select, .gantt-chart-edit-row, .gantt-chart-field-editor"))
        return;
    const taskId = target.closest<HTMLElement>("[data-task-id]")?.dataset.taskId;
    if (taskId) selectTask(taskId);
}

// ---- Keyboard shift / resize (Alt+Arrow) ----
function shiftTask(task: GanttTask, delta: 1 | -1, endOnly: boolean): void {
    const next = shiftedRange(task, columns.value, delta, endOnly);
    if (next) applyChange(task, next.start, next.end);
}

function onCellDragOver(event: DragEvent): void {
    if (draggingTaskId) event.preventDefault();
}

function onCellDrop(column: GanttColumn, event: DragEvent): void {
    if (props.readonly) return;
    event.preventDefault();
    const taskId = draggingTaskId ?? event.dataTransfer?.getData("text/plain");
    draggingTaskId = null;
    const task = taskId ? taskById.value.get(taskId) : undefined;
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
    await nextTick();
    rootEl.value
        ?.querySelector<HTMLElement>('.gantt-table-td[tabindex="0"]')
        ?.focus({ preventScroll: true });
}

function moveFocus(row: number, col: number): void {
    const nextRow = Math.min(Math.max(row, 0), rows.value.length - 1);
    focusedRow.value = nextRow;
    focusedCol.value = Math.min(Math.max(col, 0), columns.value.length - 1);
    revealRow(nextRow);
    void focusActiveCell();
}

/** The cursor follows focus however it arrives — a click, or a consumer's own focus(). */
function onGridFocusin(event: FocusEvent): void {
    const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-row][data-col]");
    if (!cell) return;
    focusedRow.value = Number(cell.dataset.row);
    focusedCol.value = Number(cell.dataset.col);
}

const TYPEAHEAD_WINDOW_MS = 700;
let typeahead: TypeaheadState = { prefix: "", at: 0 };

function onGridKeydown(event: KeyboardEvent): void {
    const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-row][data-col]");
    if (!cell) return;
    // The horizontal arrows are visual: in a right-to-left layout the later date is on the left, so ArrowLeft goes forward.
    const key = logicalKey(event.key, isRtl(cell));
    const historyAction = hasFieldEdit() && !props.readonly ? historyKey(event) : null;
    if (historyAction) {
        event.preventDefault();
        stepHistory(historyAction);
        return;
    }
    if (event.key === "F2" && hasFieldEdit()) {
        // F2: edit the task's first editable field (the keyboard twin of clicking its value).
        const row = rows.value[activeRow.value];
        const first = resolvedFields.value.find(isFieldEditable);
        if (row && first) {
            event.preventDefault();
            void startFieldEdit(row.task, first);
        }
        return;
    }
    if (event.altKey && (key === "ArrowLeft" || key === "ArrowRight")) {
        // Alt+Arrow shifts the task one column; Alt+Shift+Arrow moves only its end.
        const row = rows.value[activeRow.value];
        if (
            row &&
            !row.hasChildren &&
            !props.readonly &&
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
                rows.value.map((r) => resolveTaskLabel(r.task)),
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
            firstRow: 0,
            lastRow: rows.value.length - 1,
            lastCol: columns.value.length - 1,
            pageStep: pageStepFor(props.virtualize),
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
            const row = rows.value[activeRow.value];
            if (row && (event.target as HTMLElement).closest(".gantt-table-td")) {
                event.preventDefault();
                selectTask(row.task.id);
            }
            break;
        }
        case "Enter":
        case " ": {
            event.preventDefault();
            const row = rows.value[activeRow.value];
            if (row && !row.hasChildren) void openEdit(row.task);
            break;
        }
    }
}

// ---------------------------------------------------------------
// Template helpers — precompute per-row/per-cell derived data so the
// template calls each pure function exactly once per cell, matching
// `kanban-board`'s own `cellsForRow` idiom.
// ---------------------------------------------------------------

// Today, markers, non-working days and weekends per column, found once per change rather than once per cell per render.
const todayColumns = computed(() => columnsHoldingToday(columns.value, props.today));
function isTodayColumn(column: GanttColumn): boolean {
    return props.today != null && rangesOverlap(column.start, column.end, props.today, props.today);
}

type ColumnView = {
    column: GanttColumn;
    markers: GanttMarker[];
    nonWorking: boolean;
    weekend: boolean;
    unavailable: ReturnType<typeof unavailableIn>;
};
const columnViews = computed<ColumnView[]>(() => {
    const markers = columnMarkers(columns.value, props.markers);
    const nonWorking = nonWorkingColumns(columns.value, props.isNonWorking);
    const weekend = columnsOnWeekends(columns.value, props.weekends);
    return columns.value.map((column, i) => ({
        column,
        markers: markers[i],
        nonWorking: nonWorking[i],
        weekend: weekend[i],
        unavailable: unavailableIn(props.unavailable, column.start, column.end),
    }));
});

type RowView = {
    kind: "row";
    key: string;
    row: FlatRow;
    rowIndex: number;
    start: string;
    end: string;
    deps: string[];
    cells: {
        column: GanttColumn;
        colIndex: number;
        inRange: boolean;
        isMilestone: boolean;
        isToday: boolean;
        isLeadingCell: boolean;
        nonWorking: boolean;
        weekend: boolean;
        unavailable: ReturnType<typeof unavailableIn>;
        hasMarker: boolean;
    }[];
};

function viewForRow(row: FlatRow, rowIndex: number): RowView {
    const { start, end } = rangeFor(row.task, row.hasChildren);
    const deps = predecessorLabels(row.task);
    const cells = columns.value.map((column, colIndex) => {
        const inRange = !!start && !!end && rangesOverlap(column.start, column.end, start, end);
        const isMilestone = inRange && start === end;
        const isToday = todayColumns.value[colIndex];
        const isLeadingCell = inRange && rangesOverlap(column.start, column.end, start, start);
        const cv = columnViews.value[colIndex];
        return {
            column,
            colIndex,
            inRange,
            isMilestone,
            isToday,
            isLeadingCell,
            nonWorking: cv.nonWorking,
            weekend: cv.weekend,
            unavailable: cv.unavailable,
            hasMarker: cv.markers.length > 0,
        };
    });
    return { kind: "row", key: row.task.id, row, rowIndex, start, end, deps, cells };
}

type SpacerView = { kind: "spacer"; key: string; height: number };
/** What renders: the rows in view plus the roving tab stop's row (so the grid never leaves the tab order), with spacers for the gaps. Only these rows build their cells. */
const rowViews = computed<(RowView | SpacerView)[]>(() =>
    windowRows(
        rows.value.length,
        props.virtualize,
        () => scrollTop.value,
        () => activeRow.value,
    ).map((item) =>
        item.kind === "spacer" ? item : viewForRow(rows.value[item.index], item.index),
    ),
);
</script>

<template>
    <div
        ref="rootEl"
        :class="`gantt-chart ${props.class ?? ''}`.trim()"
        :data-readonly="readonly ? '' : undefined"
    >
        <SearchInput
            v-if="labels?.search"
            v-model="search"
            class="gantt-chart-search"
            :label="labels.search"
            @keydown="
                (e: KeyboardEvent) => {
                    if (e.key === 'Escape' && search !== '') {
                        e.preventDefault();
                        search = '';
                    }
                }
            "
        />
        <div
            v-if="parentIds.length > 0 && (labels?.expandAll || labels?.collapseAll)"
            class="gantt-chart-collapse-all"
            role="group"
            :aria-label="label"
        >
            <button
                v-if="labels?.expandAll"
                type="button"
                class="gantt-chart-expand-all-button"
                :disabled="collapsedTaskIds.length === 0"
                @click="setAllCollapsed(false)"
            >
                {{ labels.expandAll }}
            </button>
            <button
                v-if="labels?.collapseAll"
                type="button"
                class="gantt-chart-collapse-all-button"
                :disabled="parentIds.every((id) => collapsed.has(id))"
                @click="setAllCollapsed(true)"
            >
                {{ labels.collapseAll }}
            </button>
        </div>
        <div
            v-if="hasExportButtons"
            class="gantt-chart-export"
            role="group"
            :aria-label="labels?.export"
        >
            <button
                v-if="labels?.copy"
                type="button"
                class="gantt-chart-export-button"
                data-gantt-export-format="copy"
                :disabled="exportRows.length === 0"
                @click="runExport('copy')"
            >
                {{ labels.copy }}
            </button>
            <button
                v-if="labels?.exportCsv"
                type="button"
                class="gantt-chart-export-button"
                data-gantt-export-format="csv"
                :disabled="exportRows.length === 0"
                @click="runExport('csv')"
            >
                {{ labels.exportCsv }}
            </button>
            <button
                v-if="labels?.exportTsv"
                type="button"
                class="gantt-chart-export-button"
                data-gantt-export-format="tsv"
                :disabled="exportRows.length === 0"
                @click="runExport('tsv')"
            >
                {{ labels.exportTsv }}
            </button>
            <button
                v-if="labels?.exportExcel"
                type="button"
                class="gantt-chart-export-button"
                data-gantt-export-format="xlsx"
                :disabled="exportRows.length === 0"
                @click="runExport('xlsx')"
            >
                {{ labels.exportExcel }}
            </button>
        </div>
        <div
            v-if="labels?.zoomIn || labels?.zoomOut"
            class="gantt-chart-zoom"
            role="group"
            :aria-label="label"
        >
            <button
                v-if="labels?.zoomOut"
                type="button"
                class="gantt-chart-zoom-out-button"
                :aria-label="labels.zoomOut"
                :disabled="zoomIndex <= 0"
                @click="zoom(-1)"
            >
                −
            </button>
            <button
                v-if="labels?.zoomIn"
                type="button"
                class="gantt-chart-zoom-in-button"
                :aria-label="labels.zoomIn"
                :disabled="zoomIndex >= ZOOM_ORDER.length - 1"
                @click="zoom(1)"
            >
                +
            </button>
        </div>
        <!-- The scroll area is structural: a virtualized chart renders only the rows in view inside it. -->
        <div
            ref="scrollEl"
            :class="virtualize ? 'gantt-chart-scroll' : 'gantt-chart-body'"
            :style="
                virtualize || dependencyArrows
                    ? {
                          ...(virtualize
                              ? { height: `${virtualize.height}px`, overflow: 'auto' }
                              : {}),
                          ...(dependencyArrows ? { position: 'relative' } : {}),
                      }
                    : undefined
            "
            @scroll="
                virtualize
                    ? (scrollTop = ($event.currentTarget as HTMLElement).scrollTop)
                    : undefined
            "
        >
            <GanttTable
                :label="label"
                data-consumer-keys="true"
                :caption="caption"
                :aria-rowcount="virtualize ? rows.length + 1 : undefined"
                @keydown="onGridKeydown"
                @focusin="onGridFocusin"
                @click="onGridClick"
            >
                <GanttTableThead>
                    <GanttTableTr>
                        <GanttTableTH scope="col">{{
                            labels?.taskColumnHeader ?? ""
                        }}</GanttTableTH>
                        <GanttTableTH
                            v-for="f in resolvedFields"
                            :key="f.id"
                            scope="col"
                            :data-field="f.id"
                            >{{ f.header }}</GanttTableTH
                        >
                        <GanttTableTH
                            v-for="cv in columnViews"
                            :key="cv.column.start"
                            scope="col"
                            :data-today="isTodayColumn(cv.column) ? '' : undefined"
                            :data-non-working="cv.nonWorking ? '' : undefined"
                            :data-weekend="cv.weekend ? '' : undefined"
                            :data-unavailable="
                                cv.unavailable.all
                                    ? unavailableKinds(cv.unavailable.items)
                                    : undefined
                            "
                            :data-partly-unavailable="
                                !cv.unavailable.all && cv.unavailable.items.length
                                    ? unavailableKinds(cv.unavailable.items)
                                    : undefined
                            "
                            :data-marker="
                                cv.markers.length
                                    ? cv.markers.map((m) => m.kind ?? 'marker').join(' ')
                                    : undefined
                            "
                        >
                            {{
                                labels?.columnLabel?.(cv.column.start, cv.column.end, timeUnit) ??
                                cv.column.start
                            }}
                            <template
                                v-for="marker in cv.markers"
                                :key="marker.date + (marker.kind ?? '')"
                            >
                                <span
                                    v-if="marker.label"
                                    class="gantt-chart-marker-label"
                                    >{{ marker.label }}</span
                                >
                            </template>
                            <template
                                v-for="item in cv.unavailable.items"
                                :key="
                                    item.start +
                                    (item.end ?? '') +
                                    (item.kind ?? '') +
                                    (item.label ?? '')
                                "
                            >
                                <span
                                    v-if="item.label"
                                    class="gantt-chart-unavailable-label"
                                    >{{ item.label }}</span
                                >
                            </template>
                        </GanttTableTH>
                    </GanttTableTr>
                </GanttTableThead>
                <GanttTableTbody>
                    <template
                        v-for="view in rowViews"
                        :key="view.key"
                    >
                        <tr
                            v-if="view.kind === 'spacer'"
                            class="gantt-chart-spacer"
                            aria-hidden="true"
                            :style="{ height: `${view.height}px` }"
                        >
                            <td :colspan="columns.length + 1 + resolvedFields.length"></td>
                        </tr>
                        <template v-else>
                            <GanttTableTr
                                :data-task-type="view.row.task.type"
                                :data-critical="view.row.task.critical ? '' : undefined"
                                :data-slack="view.row.task.slack"
                                :data-task-id="view.row.task.id"
                                :aria-busy="
                                    savingDates(saving, view.row.task.id) ? 'true' : undefined
                                "
                                :aria-rowindex="virtualize ? view.rowIndex + 2 : undefined"
                                :data-unscheduled="
                                    !view.row.hasChildren &&
                                    (!view.row.task.start || !view.row.task.end)
                                        ? ''
                                        : undefined
                                "
                                :aria-selected="
                                    selectedTaskId === view.row.task.id ? 'true' : undefined
                                "
                                :data-selected="
                                    selectedTaskId === view.row.task.id ? '' : undefined
                                "
                                v-bind="taskAttrs?.(view.row.task) ?? {}"
                            >
                                <!-- Depth is data for the consumer's CSS (indentation), never an inline style. -->
                                <GanttTableTH
                                    scope="row"
                                    :data-depth="view.row.depth"
                                >
                                    <button
                                        v-if="view.row.hasChildren && labels?.collapseButton"
                                        type="button"
                                        class="gantt-chart-collapse-button"
                                        :aria-expanded="
                                            !collapsed.has(view.row.task.id) ? 'true' : 'false'
                                        "
                                        :aria-label="
                                            labels.collapseButton(
                                                view.row.task,
                                                collapsed.has(view.row.task.id),
                                            )
                                        "
                                        @click="toggleCollapse(view.row.task.id)"
                                    >
                                        {{ collapsed.has(view.row.task.id) ? "▸" : "▾" }}
                                    </button>
                                    <template v-if="searching"
                                        ><template
                                            v-for="(part, i) in highlightSegments(
                                                resolveTaskLabel(view.row.task),
                                                search,
                                            )"
                                            :key="i"
                                            ><Mark
                                                v-if="part.match"
                                                class="gantt-chart-match"
                                                >{{ part.text }}</Mark
                                            ><template v-else>{{ part.text }}</template></template
                                        ></template
                                    ><template v-else>{{
                                        resolveTaskLabel(view.row.task)
                                    }}</template>
                                    <span
                                        v-if="
                                            saveError?.fieldId === null &&
                                            saveError.taskId === view.row.task.id &&
                                            editingTaskId !== view.row.task.id
                                        "
                                        class="gantt-chart-field-error"
                                        >{{ saveError.error }}</span
                                    >
                                    <span
                                        v-if="view.row.task.critical && labels?.criticalLabel"
                                        class="gantt-chart-critical-label"
                                        >{{ labels.criticalLabel }}</span
                                    >
                                    <span
                                        v-if="view.deps.length > 0 && labels?.dependencySummary"
                                        :id="dependencyId(view.row.task.id)"
                                        class="gantt-chart-dependency-summary"
                                        hidden
                                    >
                                        {{ labels.dependencySummary(view.deps) }}
                                    </span>
                                    <span
                                        v-if="view.row.task.baseline && labels?.baselineSummary"
                                        :id="baselineId(view.row.task.id)"
                                        class="gantt-chart-baseline-summary"
                                        hidden
                                    >
                                        {{
                                            labels.baselineSummary(
                                                resolveTaskLabel(view.row.task),
                                                view.row.task.baseline,
                                                varianceDays(view.row.task, view.end),
                                            )
                                        }}
                                    </span>
                                </GanttTableTH>
                                <GanttTableTD
                                    v-for="f in resolvedFields"
                                    :key="f.id"
                                    :data-field="f.id"
                                    :aria-busy="
                                        isAt(saving, view.row.task.id, f.id) ? 'true' : undefined
                                    "
                                    :data-type="f.type ?? 'text'"
                                    :data-align="f.align"
                                >
                                    <template
                                        v-if="
                                            editingField &&
                                            editingField.taskId === view.row.task.id &&
                                            editingField.fieldId === f.id
                                        "
                                    >
                                        <select
                                            v-if="
                                                editorKind(f) === 'select' ||
                                                editorKind(f) === 'radio'
                                            "
                                            class="gantt-chart-field-editor"
                                            :aria-label="f.editLabel ?? f.header"
                                            :aria-invalid="
                                                editingField.invalid ? 'true' : undefined
                                            "
                                            :aria-describedby="
                                                editingField.error
                                                    ? `${baseId}-fe-${view.row.task.id}-${f.id}`
                                                    : undefined
                                            "
                                            :value="editorValue(editingField.draft)"
                                            :aria-disabled="saving ? 'true' : undefined"
                                            @change="onSelectChange"
                                            @keydown="onFieldEditorKeydown"
                                            @blur="onEditorBlur(view.row.task.id, f.id)"
                                        >
                                            <option value=""></option>
                                            <option
                                                v-for="option in f.options ?? []"
                                                :key="option.id"
                                                :value="option.id"
                                                :disabled="option.disabled"
                                            >
                                                {{ option.label }}
                                            </option>
                                        </select>
                                        <input
                                            v-else
                                            class="gantt-chart-field-editor"
                                            :aria-label="f.editLabel ?? f.header"
                                            :aria-invalid="
                                                editingField.invalid ? 'true' : undefined
                                            "
                                            :aria-describedby="
                                                editingField.error
                                                    ? `${baseId}-fe-${view.row.task.id}-${f.id}`
                                                    : undefined
                                            "
                                            :type="
                                                editorKind(f) === 'number'
                                                    ? 'number'
                                                    : editorKind(f) === 'date'
                                                      ? 'date'
                                                      : editorKind(f) === 'time'
                                                        ? 'time'
                                                        : 'text'
                                            "
                                            :inputmode="
                                                editorKind(f) === 'number' ? 'decimal' : undefined
                                            "
                                            :value="editorValue(editingField.draft)"
                                            :readonly="!!saving"
                                            @input="
                                                (e) =>
                                                    setDraft((e.target as HTMLInputElement).value)
                                            "
                                            @keydown="onFieldEditorKeydown"
                                            @blur="onEditorBlur(view.row.task.id, f.id)"
                                        />
                                    </template>
                                    <template v-else-if="isFieldEditable(f)">
                                        <span
                                            :id="`${baseId}-fn-${view.row.task.id}-${f.id}`"
                                            hidden
                                            >{{ f.header }}</span
                                        >
                                        <button
                                            type="button"
                                            class="gantt-chart-field-button"
                                            :id="`${baseId}-fv-${view.row.task.id}-${f.id}`"
                                            tabindex="-1"
                                            :aria-labelledby="`${baseId}-fn-${view.row.task.id}-${f.id} ${baseId}-fv-${view.row.task.id}-${f.id}`"
                                            @click="startFieldEdit(view.row.task, f)"
                                        >
                                            {{ fieldText(f, view.row.task) }}
                                        </button>
                                    </template>
                                    <template v-else>{{ fieldText(f, view.row.task) }}</template>
                                    <span
                                        v-if="fieldError(view.row.task.id, f.id)"
                                        :id="`${baseId}-fe-${view.row.task.id}-${f.id}`"
                                        class="gantt-chart-field-error"
                                        >{{ fieldError(view.row.task.id, f.id) }}</span
                                    >
                                </GanttTableTD>
                                <GanttTableTD
                                    v-for="cell in view.cells"
                                    :key="cell.column.start"
                                    :data-row="view.rowIndex"
                                    :data-col="cell.colIndex"
                                    :active="
                                        activeRow === view.rowIndex && activeCol === cell.colIndex
                                    "
                                    :data-in-range="cell.inRange ? '' : undefined"
                                    :data-milestone="cell.isMilestone ? '' : undefined"
                                    :data-today="cell.isToday ? '' : undefined"
                                    :data-non-working="cell.nonWorking ? '' : undefined"
                                    :data-weekend="cell.weekend ? '' : undefined"
                                    :data-unavailable="
                                        cell.unavailable.all
                                            ? unavailableKinds(cell.unavailable.items)
                                            : undefined
                                    "
                                    :data-partly-unavailable="
                                        !cell.unavailable.all && cell.unavailable.items.length
                                            ? unavailableKinds(cell.unavailable.items)
                                            : undefined
                                    "
                                    :data-marker="cell.hasMarker ? '' : undefined"
                                    :aria-describedby="
                                        describedBy(view.row.task, view.deps.length > 0)
                                    "
                                    :data-baseline="
                                        view.row.task.baseline &&
                                        rangesOverlap(
                                            cell.column.start,
                                            cell.column.end,
                                            view.row.task.baseline.start,
                                            view.row.task.baseline.end,
                                        )
                                            ? ''
                                            : undefined
                                    "
                                    @dragover="onCellDragOver"
                                    @drop="(e: DragEvent) => onCellDrop(cell.column, e)"
                                >
                                    <span
                                        v-if="cell.isLeadingCell"
                                        class="gantt-chart-bar"
                                        :data-percent-complete="
                                            view.row.task.percentComplete ?? undefined
                                        "
                                        :draggable="
                                            !view.row.hasChildren && !readonly ? 'true' : undefined
                                        "
                                        @dragstart="
                                            (e: DragEvent) => onBarDragStart(view.row.task, e)
                                        "
                                        ><span
                                            v-if="!view.row.hasChildren && !readonly"
                                            class="gantt-chart-bar-handle gantt-chart-bar-handle-start"
                                            draggable="true"
                                            aria-hidden="true"
                                            @dragstart="
                                                (e: DragEvent) =>
                                                    onHandleDragStart(view.row.task, 'start', e)
                                            "
                                        ></span
                                    ></span>
                                    <span
                                        v-if="
                                            !view.row.hasChildren &&
                                            !readonly &&
                                            cell.inRange &&
                                            rangesOverlap(
                                                cell.column.start,
                                                cell.column.end,
                                                view.end,
                                                view.end,
                                            )
                                        "
                                        class="gantt-chart-bar-handle gantt-chart-bar-handle-end"
                                        draggable="true"
                                        aria-hidden="true"
                                        @dragstart="
                                            (e: DragEvent) =>
                                                onHandleDragStart(view.row.task, 'end', e)
                                        "
                                    ></span>
                                </GanttTableTD>
                            </GanttTableTr>
                            <tr
                                v-if="
                                    editingTaskId === view.row.task.id &&
                                    canEdit &&
                                    labels?.dateTimePickerLabels
                                "
                                class="gantt-chart-edit-row"
                            >
                                <td
                                    :colspan="columns.length + 1 + resolvedFields.length"
                                    @keydown="onEditKeydown"
                                >
                                    <DateTimePicker
                                        :label="labels?.startLabel ?? ''"
                                        :labels="labels.dateTimePickerLabels"
                                        mode="date"
                                        v-model:value="editStart"
                                    />
                                    <DateTimePicker
                                        :label="labels?.endLabel ?? ''"
                                        :labels="labels.dateTimePickerLabels"
                                        mode="date"
                                        v-model:value="editEnd"
                                    />
                                    <label
                                        v-if="labels?.percentLabel"
                                        class="gantt-chart-percent-label"
                                    >
                                        {{ labels.percentLabel }}
                                        <input
                                            v-model="editPercent"
                                            class="gantt-chart-percent-input"
                                            type="number"
                                            min="0"
                                            max="100"
                                            step="1"
                                        />
                                    </label>
                                    <button
                                        type="button"
                                        class="gantt-chart-save-button"
                                        :disabled="!editStart || !editEnd"
                                        :aria-disabled="
                                            savingDates(saving, view.row.task.id)
                                                ? 'true'
                                                : undefined
                                        "
                                        :aria-describedby="
                                            saveError?.fieldId === null &&
                                            saveError.taskId === view.row.task.id
                                                ? `${baseId}-change-error`
                                                : undefined
                                        "
                                        @click="saveEdit(view.row.task)"
                                    >
                                        {{ labels?.saveLabel ?? "" }}
                                    </button>
                                    <button
                                        type="button"
                                        class="gantt-chart-cancel-button"
                                        @click="cancelEdit"
                                    >
                                        {{ labels?.cancelLabel ?? "" }}
                                    </button>
                                    <span
                                        v-if="
                                            saveError?.fieldId === null &&
                                            saveError.taskId === view.row.task.id
                                        "
                                        :id="`${baseId}-change-error`"
                                        class="gantt-chart-field-error"
                                        >{{ saveError.error }}</span
                                    >
                                </td>
                            </tr>
                        </template>
                    </template>
                </GanttTableTbody>
            </GanttTable>
            <svg
                v-if="dependencyArrows && arrows.length"
                class="gantt-chart-dependency-arrows"
                aria-hidden="true"
                focusable="false"
                :width="overlaySize.width"
                :height="overlaySize.height"
                style="position: absolute; left: 0; top: 0; pointer-events: none"
            >
                <defs>
                    <marker
                        :id="arrowHeadId"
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
                <path
                    v-for="arrow in arrows"
                    :key="arrow.key"
                    class="gantt-chart-dependency-arrow"
                    :data-from="arrow.from"
                    :data-to="arrow.to"
                    :data-dependency-type="arrow.kind"
                    :d="arrow.d"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.5"
                    :marker-end="`url(#${arrowHeadId})`"
                />
            </svg>
        </div>

        <p
            class="gantt-chart-status"
            aria-live="polite"
        >
            {{ statusMessage }}
        </p>
    </div>
</template>
