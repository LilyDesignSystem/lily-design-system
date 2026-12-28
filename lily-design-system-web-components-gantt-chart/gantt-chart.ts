/**
 * `<lily-gantt-chart>` — Lily Design System Web Components helper.
 *
 * See `./spec/index.md` for the canonical contract. This file implements
 * the custom-element class but does NOT register it. The `index.ts`
 * barrel registers it on import.
 *
 * A headless Gantt chart: task bars as column-spanning grid cells
 * (never pixel-positioned floating divs), keyboard-accessible date
 * editing composed from `date-time-picker` (never arrow-key drag as the
 * only path), row hierarchy, milestones, percent-complete, a today
 * marker, and dependency data exposed as text (never a rendered arrow).
 *
 * Direct port of `@lilydesignsystem/svelte-gantt-chart`. Composes
 * `@lilydesignsystem/web-components-headless`'s `<lily-gantt-table>`
 * (unmodified — the consumer supplies `<thead>`/`<tbody>`/`<tr>`/`<th>`/
 * `<td>` as plain light-DOM children, this catalog has no
 * `GanttTableTD`-style sub-element family) and, twice per edit session,
 * the sibling helper `@lilydesignsystem/web-components-date-time-picker`
 * — the first Web Components helper-to-helper composition, the same
 * shape the Svelte/React/Vue/Angular ports already use.
 *
 * Imported here (not only from `index.ts`) so `lily-gantt-table` is
 * registered regardless of which module a consumer imports first.
 */

import "@lilydesignsystem/web-components-headless";
import "@lilydesignsystem/web-components-date-time-picker";
import { parseIsoDate, toEpochDay } from "@lilydesignsystem/web-components-date-time-picker";
import type { DateTimePickerLabels } from "@lilydesignsystem/web-components-date-time-picker";
import {
    droppedRange,
    effectiveRanges,
    flattenTasks,
    generateColumns,
    markersByColumn,
    matchedTaskIds,
    nonWorkingColumns,
    orderTasks,
    orderedRange,
    parentTaskIds,
    rangesOverlap,
    scrollToReveal,
    shiftedRange,
    spanOf,
    visibleRows,
    weekendColumns,
    windowRows,
    withAncestors,
    ZOOM_ORDER,
    zoomStep,
    type FlatRow as LayoutRow,
    type GanttColumn as LayoutColumn,
} from "./gantt-chart-layout.js";
import {
    copyToClipboard,
    downloadBlob,
    exportBlob,
    exportFilename,
    toClipboardText,
    type ExportFormat,
} from "./export-data.js";
import { civilDateToDate } from "./cell-types.js";
import { highlightSegments } from "./search-text.js";
import { isRtl, logicalKey } from "./direction.js";
import { gridMove, pageStepFor } from "./grid-navigation.js";
import { unavailableIn, unavailableKinds, type Unavailable } from "./unavailable.js";
import { warnMissingProp } from "./dev-warning.js";
import { createEditPress } from "./edit-press.js";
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
} from "./edit-history.js";
import {
    findTypeaheadMatch,
    isTypeaheadKey,
    nextTypeaheadState,
    type TypeaheadState,
} from "./typeahead.js";
import { dependencyPath, type ArrowBox, type DependencyKind } from "./dependency-arrows.js";
import {
    draftOf,
    editorKind,
    evaluateEdit,
    exportFieldCell,
    exportableFields,
    fieldText,
    isEditableField,
    neighbourField,
    resolveFields,
    fieldValue,
    type Draft,
    type FieldDef,
    type ResolvedField,
} from "./typed-fields.js";

// ---------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------

/**
 * A typed field a task carries (an owner, a status, an estimate), shown as a column between the task name and the timeline and
 * read from `task.values[id]`. A bundle of display, sort and export defaults from the data grid's cell types.
 */
export type GanttField = FieldDef;

/** What `onExport` and the `exportfile` event receive. Return `false` from `onExport` to take over the download. */
export type GanttExport = { format: ExportFormat; filename: string; taskCount: number; blob: Blob };

/** What `onFieldEdit` and the `fieldedit` event carry. */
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
    /** 0-100. Rendering the fill is the consumer's own CSS. */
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
 * label-gating convention. See spec/index.md §5.
 *
 * `editButton`/`editDialogLabel` are accepted for API parity with the
 * canonical Svelte contract's own `GanttLabels` type, but — mirroring
 * that reference exactly — neither is wired to any rendered control
 * there either: editing opens from Enter/Space on the row itself, not
 * a dedicated button. Not a gap introduced by this port.
 */
export type GanttLabels = {
    /** Header for the leading task-label column; an empty header cell otherwise. */
    taskColumnHeader?: string;
    columnLabel?: (start: string, end: string, timeUnit: GanttTimeUnit) => string;
    editButton?: (task: GanttTask) => string;
    editDialogLabel?: (task: GanttTask) => string;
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
};

/** Mirrors the observed attributes / properties for typing convenience. */
export type GanttChartProps = {
    /** Accessible name for the chart, passed through to `<lily-gantt-table>`. */
    label: string;
    /** Optional visible caption. */
    caption?: string;
    /** Property-only — the chart's own overall time range. */
    range: { start: string; end: string };
    /** Property-only — task data. */
    tasks: GanttTask[];
    /** Column granularity. A static rendering choice, not an interactive zoom control. */
    timeUnit?: GanttTimeUnit;
    /** ISO date marking "today"; never computed internally (stays SSR-safe). */
    today?: string;
    /** Property-only. Dated markers; each marks the column that contains its date with `data-marker`. */
    markers?: GanttMarker[];
    /** Property-only. Consumer's own working calendar; a column is `data-non-working` when every day in it is non-working. */
    isNonWorking?: (isoDate: string) => boolean;
    /** Property-only. Weekdays to shade (0 = Sunday … 6 = Saturday), for example `[0, 6]` or `[5, 6]`; never defaulted. Marks day columns `data-weekend` on the header and every cell; week and month columns are not marked. */
    weekends?: number[];
    /** Attribute `dependency-arrows`. Draws an `aria-hidden` SVG arrow per dependency, by its type; the dependencies stay available as text through `labels.dependencySummary`. */
    dependencyArrows?: boolean;
    /** Attribute `readonly`. Suppresses editing, drag and the edit region; navigation and collapse still work. */
    readonly?: boolean;
    /** Property-only. Resolves a task to its display label. Defaults to `task.label`. */
    taskLabel?: (task: GanttTask) => string;
    /** Property-only. Called after a task's start/end changes, by pointer or the edit region. */
    onTaskChange?: (taskId: string, start: string, end: string, percentComplete?: number) => void;
    /** Property-only. See GanttLabels — presence gates each control. */
    labels?: GanttLabels;
    fields?: GanttField[];
    locale?: string;
    onFieldEdit?: (edit: GanttFieldEdit) => unknown;
    editableFields?: boolean;
    exportFilename?: string;
    exportScope?: "all" | "visible";
    onExport?: (file: GanttExport) => boolean | void;
    virtualize?: { rowHeight: number; height: number; overscan?: number };
    class?: string;
};

// ---------------------------------------------------------------------
// The chart's layout rules (civil dates, columns, hierarchy, search, column flags, zoom, moves, windowing) are in
// gantt-chart-layout.ts, shared with the other catalogs.
// ---------------------------------------------------------------------

export type GanttColumn = LayoutColumn;
export type GanttFlatRow = LayoutRow<GanttTask>;

export {
    compareISO,
    effectiveRange,
    effectiveRanges,
    endOfMonth,
    flattenTasks,
    generateColumns,
} from "./gantt-chart-layout.js";

let uid = 0;
/** Stable per-instance id prefix; SSR-safe (no Math.random / Date.now). */
export function nextGanttChartId(): string {
    uid += 1;
    return `gantt-chart-${uid}`;
}

const HANDLED_ATTRS = new Set([
    "label",
    "caption",
    "class",
    "today",
    "time-unit",
    "readonly",
    "selected-task-id",
]);

/** See kanban-board.ts's identical helper for the rationale. */
function passThroughAttributes(host: Element, target: Element): void {
    for (const attr of Array.from(host.attributes)) {
        if (attr.name === "class" || HANDLED_ATTRS.has(attr.name)) continue;
        target.setAttribute(attr.name, attr.value);
    }
}

/** See kanban-board.ts's identical helper for the rationale — generalised to the two custom elements this component nests. */
function upgradeNestedCustomElements(root: ParentNode): void {
    root.querySelectorAll("lily-gantt-table, lily-date-time-picker").forEach((el) => {
        (el as HTMLElement & { connectedCallback?: () => void }).connectedCallback?.();
    });
}

function clamp(n: number, min: number, max: number): number {
    return Math.min(Math.max(n, min), max);
}

type DateTimePickerElement = HTMLElement & {
    mode: string;
    value: string;
    labels: DateTimePickerLabels;
    onChange?: (value: string) => void;
};

// ---------------------------------------------------------------------
// Custom element
// ---------------------------------------------------------------------

/** A field, or a task's dates (no `fieldId`), and what it says when its save failed with no editor open. */
type SaveAt = { taskId: string; fieldId: string | null; header: string; error?: string };
const EDITOR = ".gantt-chart-field-editor";
type Editor = HTMLInputElement | HTMLSelectElement;

/** Custom-element class implementing `<lily-gantt-chart>`. */
export class GanttChart extends HTMLElement {
    static get observedAttributes(): string[] {
        return [
            "label",
            "caption",
            "today",
            "time-unit",
            "class",
            "readonly",
            "selected-task-id",
            "dependency-arrows",
            "search",
        ];
    }

    // ---- Backing storage for property-only members ----
    #range: { start: string; end: string } = { start: "", end: "" };
    #tasks: GanttTask[] = [];
    #taskLabel: (task: GanttTask) => string = (task) => task.label;
    #onTaskChange?: (
        taskId: string,
        start: string,
        end: string,
        percentComplete?: number,
    ) => unknown;
    #editPercentEl: HTMLInputElement | null = null;
    #labels: GanttLabels = {};
    #markers: GanttMarker[] = [];
    #isNonWorking?: (isoDate: string) => boolean;
    #weekends: number[] | undefined;
    #arrowObserver: ResizeObserver | undefined;
    #observedTable: HTMLTableElement | null = null;

    // ---- Internal state ----
    #statusMessage = "";
    #collapsed = new Set<string>();
    #onCollapsedTaskIdsChange: ((collapsedTaskIds: string[]) => void) | undefined;
    #focusedRow = 0;
    #focusedCol = 0;
    #editingTaskId: string | null = null;
    #editStart = "";
    #editEnd = "";
    #draggingTaskId: string | null = null;

    #fields: GanttField[] | undefined;
    #resolvedFields: ResolvedField[] = [];
    #locale: string | undefined;
    #onFieldEdit: ((edit: GanttFieldEdit) => unknown) | undefined;
    #editableFields = false;
    #exportFilename = "gantt-chart";
    #exportScope: "all" | "visible" = "all";
    #onExport: ((file: GanttExport) => boolean | void) | undefined;
    /** One save at a time, so its answer always has a field to go back to (P89-T1b). */
    #saving: SaveAt | null = null;
    #saveError: SaveAt | null = null;
    /** Set while a redraw replaces the content: Chromium sends a blur when the open editor goes, and it must not commit. */
    #replacing = false;
    /** A press on another control leaves the editor; the edit is saved once its click has arrived (P89-T1c). */
    #press = createEditPress();
    #stopPress: (() => void) | null = null;
    /** The field being edited, if any: the draft is the editor's text, kept current by the editor's own events (no re-render per keystroke). */
    #editingField: {
        taskId: string;
        fieldId: string;
        draft: Draft;
        invalid?: boolean;
        error?: string;
    } | null = null;
    #unavailable?: Unavailable[];
    #filter?: (task: GanttTask) => boolean;
    #compare?: (a: GanttTask, b: GanttTask) => number;
    #searchText?: (task: GanttTask) => string;
    #onCopy?: (copy: { text: string; rowCount: number }) => boolean | void;
    #history: EditHistory = EMPTY_HISTORY;
    #typeahead: TypeaheadState = { prefix: "", at: 0 };
    #virtualize: { rowHeight: number; height: number; overscan?: number } | undefined;
    #scrollTop = 0;
    #scrollEl: HTMLDivElement | null = null;
    #windowSig = "";
    #taskAttrs?: (task: GanttTask) => Record<string, string>;
    #onTaskSelect?: (taskId: string | undefined) => void;
    /** Which edge of the dragged task's bar is being resized, or null for a whole-bar move. */
    #resizingEdge: "start" | "end" | null = null;

    readonly #baseId = nextGanttChartId();

    // ---- Rendered-DOM references ----
    #statusEl: HTMLParagraphElement | null = null;
    #cellEls = new Map<string, HTMLTableCellElement>(); // "row-col" -> td
    #rowEls = new Map<string, HTMLTableRowElement>(); // taskId -> tr
    #editRowEl: HTMLTableRowElement | null = null;

    // ---- Property accessors ----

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

    get today(): string {
        return this.getAttribute("today") ?? "";
    }
    set today(v: string) {
        if (v) this.setAttribute("today", v);
        else this.removeAttribute("today");
    }

    /** The selected task's id (attribute `selected-task-id`). A click on a task's row or the `s` key on it selects (again deselects); `aria-selected`, `data-selected`. */
    get selectedTaskId(): string | undefined {
        return this.getAttribute("selected-task-id") ?? undefined;
    }
    set selectedTaskId(v: string | undefined) {
        if (v == null) this.removeAttribute("selected-task-id");
        else this.setAttribute("selected-task-id", v);
    }

    /** Called with the task id when selection changes, or `undefined` when it clears; also fires `taskselect`. */
    get onTaskSelect(): ((taskId: string | undefined) => void) | undefined {
        return this.#onTaskSelect;
    }
    set onTaskSelect(fn: ((taskId: string | undefined) => void) | undefined) {
        this.#onTaskSelect = fn;
    }

    /** Ids of collapsed parent tasks; the collapse buttons, `labels.expandAll` and `labels.collapseAll` change it. */
    get collapsedTaskIds(): string[] {
        return [...this.#collapsed];
    }
    set collapsedTaskIds(v: string[]) {
        this.#collapsed = new Set(Array.isArray(v) ? v : []);
        this.#render();
    }

    /** Property-only. Called with the collapsed ids when the user changes them (the `collapsechange` event also fires). */
    get onCollapsedTaskIdsChange(): ((collapsedTaskIds: string[]) => void) | undefined {
        return this.#onCollapsedTaskIdsChange;
    }
    set onCollapsedTaskIdsChange(fn: ((collapsedTaskIds: string[]) => void) | undefined) {
        this.#onCollapsedTaskIdsChange = fn;
    }

    /** Extra attributes on each task's row (for example `data-team`); merged after Lily's own. */
    get taskAttrs(): ((task: GanttTask) => Record<string, string>) | undefined {
        return this.#taskAttrs;
    }
    set taskAttrs(fn: ((task: GanttTask) => Record<string, string>) | undefined) {
        this.#taskAttrs = fn;
        this.#render();
    }

    get timeUnit(): GanttTimeUnit {
        const v = this.getAttribute("time-unit");
        return v === "week" || v === "month" ? v : "day";
    }
    set timeUnit(v: GanttTimeUnit) {
        this.setAttribute("time-unit", v);
    }

    get range(): { start: string; end: string } {
        return { ...this.#range };
    }
    set range(v: { start: string; end: string }) {
        this.#range = v ?? { start: "", end: "" };
        this.#render();
    }

    get tasks(): GanttTask[] {
        return [...this.#tasks];
    }
    set tasks(v: GanttTask[]) {
        this.#tasks = Array.isArray(v) ? v.slice() : [];
        this.#render();
    }

    get taskLabel(): (task: GanttTask) => string {
        return this.#taskLabel;
    }
    set taskLabel(fn: ((task: GanttTask) => string) | undefined) {
        this.#taskLabel = fn ?? ((task) => task.label);
        this.#render();
    }

    /**
     * Called with a task's new dates (and progress), by pointer, keyboard or the edit region. Set `tasks` to show the change.
     * Return a promise when the save can fail: the task is `aria-busy` and the edit region stays open until it settles, and one
     * that rejects says so, with `labels.savingEdit` and `labels.saveFailed` naming the change by your Start, End or progress
     * labels. Reject with text to give the person your own reason.
     */
    get onTaskChange():
        | ((taskId: string, start: string, end: string, percentComplete?: number) => unknown)
        | undefined {
        return this.#onTaskChange;
    }
    set onTaskChange(
        fn:
            | ((taskId: string, start: string, end: string, percentComplete?: number) => unknown)
            | undefined,
    ) {
        this.#onTaskChange = fn;
    }

    get markers(): GanttMarker[] {
        return [...this.#markers];
    }
    set markers(v: GanttMarker[]) {
        this.#markers = Array.isArray(v) ? v.slice() : [];
        this.#render();
    }

    get isNonWorking(): ((isoDate: string) => boolean) | undefined {
        return this.#isNonWorking;
    }
    set isNonWorking(fn: ((isoDate: string) => boolean) | undefined) {
        this.#isNonWorking = fn;
        this.#render();
    }

    get weekends(): number[] | undefined {
        return this.#weekends;
    }
    set weekends(v: number[] | undefined) {
        this.#weekends = Array.isArray(v) ? v.slice() : undefined;
        this.#render();
    }

    /** Days nobody works — holidays, time off, closures — as dated ranges `{ start, end?, kind?, label? }`. A column every day of which is covered gets `data-unavailable="<kinds>"` on the header and every cell; a column only partly covered gets `data-partly-unavailable`. A `label` is rendered as text in the header (`.gantt-chart-unavailable-label`). */
    get unavailable(): Unavailable[] | undefined {
        return this.#unavailable;
    }
    set unavailable(v: Unavailable[] | undefined) {
        this.#unavailable = Array.isArray(v) ? v.slice() : undefined;
        this.#render();
    }

    /** Search (attribute `search`): shows only the tasks whose text contains every word of it (any order, ignoring case and diacritics), plus their ancestors; matches are wrapped in `<mark class="mark gantt-chart-match">`. Escape in the field clears it. */
    get search(): string {
        return this.getAttribute("search") ?? "";
    }
    set search(v: string) {
        this.setAttribute("search", v);
    }

    /** Hides tasks for which it returns false (a status, owner or date filter). Combines with `search`; a passing task keeps its ancestors. */
    get filter(): ((task: GanttTask) => boolean) | undefined {
        return this.#filter;
    }
    set filter(fn: ((task: GanttTask) => boolean) | undefined) {
        this.#filter = fn;
        this.#render();
    }

    /** Orders tasks among their siblings (stable; the hierarchy itself is kept). */
    get compare(): ((a: GanttTask, b: GanttTask) => number) | undefined {
        return this.#compare;
    }
    set compare(fn: ((a: GanttTask, b: GanttTask) => number) | undefined) {
        this.#compare = fn;
        this.#render();
    }

    /** The text `search` looks in. Defaults to the task's label and every field's text. */
    get searchText(): ((task: GanttTask) => string) | undefined {
        return this.#searchText;
    }
    set searchText(fn: ((task: GanttTask) => string) | undefined) {
        this.#searchText = fn;
    }

    /** Called before a copy puts text on the clipboard. Return `false` to take over (nothing is copied). The `copy` event fires first. */
    get onCopy(): ((copy: { text: string; rowCount: number }) => boolean | void) | undefined {
        return this.#onCopy;
    }
    set onCopy(fn: ((copy: { text: string; rowCount: number }) => boolean | void) | undefined) {
        this.#onCopy = fn;
    }

    get dependencyArrows(): boolean {
        return this.hasAttribute("dependency-arrows");
    }
    set dependencyArrows(v: boolean) {
        if (v) this.setAttribute("dependency-arrows", "");
        else this.removeAttribute("dependency-arrows");
    }

    get readonly(): boolean {
        return this.hasAttribute("readonly");
    }
    set readonly(v: boolean) {
        if (v) this.setAttribute("readonly", "");
        else this.removeAttribute("readonly");
    }

    /** Typed fields: a column per field between the task name and the timeline, read from `task.values`. Editable types edit in place (click the value, or F2 on the task's row for the first editable field; Tab moves to the next) when `onFieldEdit` is set or `editableFields` is on. */
    get fields(): GanttField[] | undefined {
        return this.#fields ? [...this.#fields] : undefined;
    }
    set fields(v: GanttField[] | undefined) {
        this.#fields = Array.isArray(v) ? v.slice() : undefined;
        this.#resolvedFields = resolveFields(this.#fields, this.#locale);
        this.#render();
    }

    /** Locale for number and date fields. Never defaulted. */
    get locale(): string | undefined {
        return this.#locale;
    }
    set locale(v: string | undefined) {
        this.#locale = v || undefined;
        this.#resolvedFields = resolveFields(this.#fields, this.#locale);
        this.#render();
    }

    /** Called with each accepted field edit; the consumer updates `tasks`. Setting it turns field editing on. The `fieldedit` event reports the same edit. */
    get onFieldEdit(): ((edit: GanttFieldEdit) => unknown) | undefined {
        return this.#onFieldEdit;
    }
    set onFieldEdit(fn: ((edit: GanttFieldEdit) => unknown) | undefined) {
        this.#onFieldEdit = fn;
        this.#render();
    }

    /** Turns field editing on without `onFieldEdit` (for a consumer that only listens to the `fieldedit` event; an element cannot see its own listeners). */
    get editableFields(): boolean {
        return this.#editableFields;
    }
    set editableFields(v: boolean) {
        this.#editableFields = !!v;
        this.#render();
    }

    /** The file name without its extension. Default `"gantt-chart"`. */
    get exportFilename(): string {
        return this.#exportFilename;
    }
    set exportFilename(v: string) {
        this.#exportFilename = v || "gantt-chart";
    }

    /** What an export holds: `"all"` (default) is every task; `"visible"` leaves out the tasks under a collapsed parent. */
    get exportScope(): "all" | "visible" {
        return this.#exportScope;
    }
    set exportScope(v: "all" | "visible") {
        this.#exportScope = v === "visible" ? "visible" : "all";
        this.#render();
    }

    /** Called before the download with the finished file. Return `false` to skip the built-in download. The `exportfile` event reports the same file. */
    get onExport(): ((file: GanttExport) => boolean | void) | undefined {
        return this.#onExport;
    }
    set onExport(fn: ((file: GanttExport) => boolean | void) | undefined) {
        this.#onExport = fn;
    }

    /** Renders only the task rows in view (windowing). The chart gets a scroll area of `height` px; every row is assumed `rowHeight` px tall. */
    get virtualize(): { rowHeight: number; height: number; overscan?: number } | undefined {
        return this.#virtualize;
    }
    set virtualize(v: { rowHeight: number; height: number; overscan?: number } | undefined) {
        this.#virtualize = v;
        this.#render();
    }

    get labels(): GanttLabels {
        return { ...this.#labels };
    }
    set labels(v: GanttLabels | undefined) {
        this.#labels = v ?? {};
        this.#render();
    }

    // ---- Lifecycle ----

    /** Default collapse-button glyph: a chevron, `aria-hidden`. Override to replace it. */
    renderCollapseIcon(collapsed: boolean): Node {
        const NS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("class", "gantt-chart-collapse-icon");
        svg.setAttribute("viewBox", "0 0 16 16");
        svg.setAttribute("width", "0.85rem");
        svg.setAttribute("height", "0.85rem");
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "1.8");
        svg.setAttribute("stroke-linecap", "round");
        svg.setAttribute("stroke-linejoin", "round");
        const path = document.createElementNS(NS, "path");
        path.setAttribute("d", collapsed ? "M5 2l6 6-6 6" : "M2 5l6 6 6-6");
        svg.appendChild(path);
        return svg;
    }

    connectedCallback(): void {
        this.#stopPress = this.#press.watch(this);
        this.#render();
    }

    disconnectedCallback(): void {
        this.#stopPress?.();
        this.#stopPress = null;
        this.#arrowObserver?.disconnect();
        this.#arrowObserver = undefined;
        this.#observedTable = null;
    }

    attributeChangedCallback(
        name: string,
        oldValue?: string | null,
        newValue?: string | null,
    ): void {
        if (!this.isConnected) return;
        if (
            name === "label" ||
            name === "caption" ||
            name === "today" ||
            name === "time-unit" ||
            name === "class" ||
            name === "readonly" ||
            name === "selected-task-id" ||
            name === "dependency-arrows" ||
            name === "search"
        ) {
            this.#render();
        }
        // Announce how many tasks match after the search changes (not when it is first set).
        if (name === "search" && (oldValue ?? "") !== (newValue ?? "")) {
            const matched = this.#matchedIds();
            if (matched)
                this.#announce(this.#labels.searchAnnouncement?.(matched.size, this.#tasks.length));
            else if ((newValue ?? "") === "")
                this.#announce(
                    this.#labels.searchAnnouncement?.(this.#tasks.length, this.#tasks.length),
                );
        }
    }

    // ---- Derived data ----

    #gridColumns(): GanttColumn[] {
        return generateColumns(this.#range, this.timeUnit);
    }

    #taskById(): Map<string, GanttTask> {
        return new Map(this.#tasks.map((t) => [t.id, t]));
    }

    /** The tasks the search and filter match (null when neither is in force). */
    #matchedIds(): Set<string> | null {
        const text =
            this.#searchText ??
            ((task: GanttTask) =>
                [
                    this.#taskLabel(task),
                    ...this.#resolvedFields.map((f) => fieldText(f, task.values)),
                ].join(" "));
        return matchedTaskIds(this.#tasks, { filter: this.#filter, search: this.search, text });
    }

    /** Tasks in their sibling order (`compare`), the hierarchy kept. */
    #orderedTasks(): readonly GanttTask[] {
        return orderTasks(this.#tasks, this.#compare);
    }

    #gridRows(): GanttFlatRow[] {
        // Matches plus their ancestors, so a match is never shown without its context; searching ignores collapse.
        const matched = this.#matchedIds();
        const shown = matched ? withAncestors(matched, this.#taskById()) : null;
        return visibleRows(this.#orderedTasks(), this.#collapsed, shown);
    }

    #rangeFor(
        task: GanttTask,
        hasChildren: boolean,
        ranges: Map<string, { start: string; end: string }>,
    ): { start: string; end: string } {
        return spanOf(task, hasChildren, ranges);
    }

    /** Editing needs every label its controls show; an unnamed Save is worse than none. */
    #canEdit(): boolean {
        const l = this.#labels;
        return (
            !this.readonly &&
            !!l.dateTimePickerLabels &&
            !!l.startLabel &&
            !!l.endLabel &&
            !!l.saveLabel &&
            !!l.cancelLabel
        );
    }

    /** Focus the grid's tab stop — after a rebuild, the new cell standing where the old one was. */
    #focusActiveCell(): void {
        this.#cellEls
            .get(`${this.#focusedRow}-${this.#focusedCol}`)
            ?.focus({ preventScroll: true });
    }

    #predecessorLabels(task: GanttTask): string[] {
        if (!task.dependsOn?.length) return [];
        return task.dependsOn.map((dep) => {
            const id = typeof dep === "string" ? dep : dep.id;
            const predecessor = this.#taskById().get(id);
            const text = predecessor ? this.#taskLabel(predecessor) : id;
            const detail = this.#labels.dependencyDetail;
            if (typeof dep === "string" || !detail) return text;
            return detail(text, dep.type ?? "e2s", dep.lag ?? 0);
        });
    }

    #baselineId(taskId: string): string {
        return `${this.#baseId}-baseline-${taskId}`;
    }

    /** The ids a cell is described by: the dependency summary, then the baseline summary. */
    #describedBy(task: GanttTask, hasDeps: boolean): string | null {
        const ids: string[] = [];
        if (hasDeps) ids.push(this.#dependencyId(task.id));
        if (task.baseline && this.#labels.baselineSummary) ids.push(this.#baselineId(task.id));
        return ids.length ? ids.join(" ") : null;
    }

    #dependencyId(taskId: string): string {
        return `${this.#baseId}-deps-${taskId}`;
    }

    #announce(message: string | undefined): void {
        if (!message) return;
        this.#statusMessage = message;
        if (this.#statusEl) this.#statusEl.textContent = message;
    }

    // ---- Typed fields, inline editing, export ----

    #isFieldEditable(f: GanttField): boolean {
        return (
            (!!this.#onFieldEdit || this.#editableFields) && !this.readonly && isEditableField(f)
        );
    }

    #isAt(
        at: { taskId: string; fieldId: string | null } | null,
        taskId: string,
        fieldId: string,
    ): boolean {
        return at?.taskId === taskId && at.fieldId === fieldId;
    }

    #savingDates(taskId: string): boolean {
        return this.#saving?.taskId === taskId && this.#saving.fieldId === null;
    }

    /** What a task says when its dates or progress were not saved. */
    #changeError(taskId: string): string | undefined {
        const at = this.#saveError;
        return at?.taskId === taskId && at.fieldId === null ? at.error : undefined;
    }

    /** A redraw keeps the open edit region, and what is typed in it, while its change is being saved or after it failed. */
    #keepsRegion(): boolean {
        const id = this.#editingTaskId;
        return !!id && (this.#savingDates(id) || !!this.#changeError(id));
    }

    /** Puts what is known about a date or progress save on the task rows and the open region, without redrawing them. */
    #showChange(): void {
        for (const [taskId, row] of this.#rowEls) {
            if (this.#savingDates(taskId)) row.setAttribute("aria-busy", "true");
            else row.removeAttribute("aria-busy");
            row.querySelector("th .gantt-chart-field-error")?.remove();
            const error = this.#changeError(taskId);
            if (error && taskId !== this.#editingTaskId)
                row.querySelector("th")?.append(
                    this.#errorNode(
                        error,
                        `${this.#baseId}-change-error`,
                        "gantt-chart-field-error",
                    ),
                );
        }
        const region = this.#editRowEl;
        const save = region?.querySelector(".gantt-chart-save-button");
        if (!region || !save || !this.#editingTaskId) return;
        if (this.#savingDates(this.#editingTaskId)) save.setAttribute("aria-disabled", "true");
        else save.removeAttribute("aria-disabled");
        region.querySelector("td > .gantt-chart-field-error")?.remove();
        save.removeAttribute("aria-describedby");
        const error = this.#changeError(this.#editingTaskId);
        if (!error) return;
        const id = `${this.#baseId}-change-error`;
        save.setAttribute("aria-describedby", id);
        region.firstElementChild!.append(this.#errorNode(error, id, "gantt-chart-field-error"));
    }

    /** Whether an edit has to wait for the save under way; says which one it waits for. */
    #waitsForSave(): boolean {
        const at = this.#saving;
        if (!at) return false;
        const task = this.#tasks.find((t) => t.id === at.taskId);
        if (task) this.#announce(this.#labels.savingEdit?.(this.#taskLabel(task), at.header));
        return true;
    }

    /** Says that a save failed, and keeps the words where the person can read them. `keep` puts them there and redraws. */
    #refuse(task: GanttTask, header: string, reason: unknown, keep: (text: string) => void): void {
        const label = this.#taskLabel(task);
        const text = saveErrorText(reason, this.#labels.saveFailed?.(label, header));
        keep(text);
        this.#announce(
            text === reason ? (this.#labels.editRefused?.(label, header, text) ?? text) : text,
        );
        if (this.isConnected)
            warnMissingProp(
                "GanttChart",
                "labels.saveFailed",
                text,
                "A save failed and nothing says so.",
            );
    }

    /** Says that a save is under way, on the open editor itself: drawing it again would make a screen reader read it out anew. */
    #showSaving(message: string | undefined): void {
        // Cleared first, so the same failure twice is announced twice.
        this.#statusMessage = message ?? "";
        const status = this.querySelector(".gantt-chart-status");
        if (status) status.textContent = this.#statusMessage;
        const at = this.#saving!;
        const editor = this.querySelector<Editor>(EDITOR);
        if (!editor || !this.#isAt(this.#editingField, at.taskId, at.fieldId!))
            return this.#render();
        (editor.closest("[data-field]") ?? editor).setAttribute("aria-busy", "true");
        this.#lock(editor);
    }

    #lock(editor: Editor): void {
        if (editor instanceof HTMLInputElement) editor.readOnly = true;
        else editor.setAttribute("aria-disabled", "true"); // a select has no read-only state
    }

    /**
     * Puts on an editor what is known about its value: that it is invalid, why its save failed, and that a save is under way. The
     * function returned takes the message away: called when the person changes the value.
     */
    #dressEditor(
        editor: Editor,
        state: { invalid?: boolean; error?: string },
        errorId: string,
        errorClass: string,
    ): () => void {
        if (this.#saving) this.#lock(editor);
        if (state.invalid) editor.setAttribute("aria-invalid", "true");
        const error = state.error ? this.#errorNode(state.error, errorId, errorClass) : null;
        if (error) {
            editor.setAttribute("aria-describedby", errorId);
            editor.after(error);
        }
        return () => {
            state.invalid = false;
            state.error = undefined;
            editor.removeAttribute("aria-invalid");
            editor.removeAttribute("aria-describedby");
            error?.remove();
        };
    }

    #errorNode(text: string, id: string, className: string): HTMLElement {
        const error = document.createElement("span");
        error.className = className;
        error.id = id;
        error.textContent = text;
        return error;
    }

    /**
     * Reports an edit through `onFieldEdit` and the `fieldedit` event. `saved` runs once the edit is certain, and returns what to
     * announce; `after` follows it, unless the person has left the editor while the save ran.
     */
    #report(
        task: GanttTask,
        f: ResolvedField,
        value: unknown,
        previous: unknown,
        saved: () => string | undefined,
        after?: () => void,
    ): void {
        const at = { taskId: task.id, fieldId: f.id };
        const edit: GanttFieldEdit = { ...at, value, previous };
        this.#saveError = null;
        const save = (): unknown => {
            const result = this.#onFieldEdit?.(edit);
            this.dispatchEvent(
                new CustomEvent<GanttFieldEdit>("fieldedit", {
                    detail: edit,
                    bubbles: true,
                    composed: true,
                }),
            );
            return result;
        };
        const certain = handOverEdit(save, {
            busy: (on) => (this.#saving = on ? { ...at, header: f.header } : null),
            waiting: () =>
                this.#showSaving(this.#labels.savingEdit?.(this.#taskLabel(task), f.header)),
            settle: (finish) => this.#settle(finish, after),
            saved: () => {
                const message = saved();
                this.#render();
                // After the redraw: a new live region that arrives with its words is not read out.
                this.#announce(message);
            },
            refused: (reason) =>
                this.#refuse(task, f.header, reason, (text) => {
                    if (this.#editingField && this.#isAt(this.#editingField, at.taskId, at.fieldId))
                        this.#editingField = { ...this.#editingField, error: text, invalid: true };
                    else this.#saveError = { ...at, header: f.header, error: text };
                    this.#render();
                }),
        });
        if (certain) after?.();
    }

    /** What a settled save does: `after` only if the person is still in the editor. */
    #settle(finish: () => void, after?: () => void): void {
        const active = (this.getRootNode() as Document | ShadowRoot).activeElement;
        const inEditor = this.contains(active) && !!active?.matches(EDITOR);
        finish();
        if (inEditor && !this.#editingField) after?.();
    }

    /** Leaving an editor commits it. */
    #onEditorBlur(): void {
        if (!this.#replacing) this.#press.left(() => this.#commitFieldEdit());
    }

    #startFieldEdit(task: GanttTask, f: ResolvedField): void {
        if (!this.#isFieldEditable(f) || this.#waitsForSave()) return;
        this.#saveError = null;
        this.#editingField = { taskId: task.id, fieldId: f.id, draft: draftOf(f, task.values) };
        this.#render();
        const editor = this.querySelector<HTMLInputElement>(EDITOR);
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
    #commitAndFocus(): void {
        this.#commitFieldEdit(() => this.#focusActiveCell());
    }

    /** Accept the edit, or refuse it (keeping the editor open) when the value does not fit the field's type. `after` runs once it is accepted or unchanged. */
    #commitFieldEdit(after?: () => void): void {
        const current = this.#editingField;
        if (!current || this.#waitsForSave()) return;
        const { taskId, fieldId, draft } = current;
        const task = this.#tasks.find((t) => t.id === taskId);
        const f = this.#resolvedFields.find((x) => x.id === fieldId);
        if (!task || !f) {
            this.#editingField = null;
            this.#render();
            return after?.();
        }
        const outcome = evaluateEdit(f, task.values, draft);
        if (outcome.invalid) {
            this.#editingField = { ...current, invalid: true };
            this.#announce(
                (outcome.message
                    ? this.#labels.editRefused?.(this.#taskLabel(task), f.header, outcome.message)
                    : undefined) ?? this.#labels.editInvalid?.(this.#taskLabel(task), f.header),
            );
            this.#render();
            this.querySelector<HTMLElement>(EDITOR)?.focus({
                preventScroll: true,
            });
            return;
        }
        if (!outcome.changed) {
            this.#editingField = null;
            this.#render();
            return after?.();
        }
        const { value, previous, text } = outcome;
        this.#report(
            task,
            f,
            value,
            previous,
            () => {
                this.#editingField = null;
                this.#history = recordEdit(this.#history, {
                    ownerId: taskId,
                    fieldId,
                    value,
                    previous,
                });
                return this.#labels.editAnnouncement?.(this.#taskLabel(task), f.header, text);
            },
            after,
        );
    }

    /** Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z (Ctrl+Y): put an earlier value back, or re-apply it, through `onFieldEdit` and the `fieldedit` event. */
    #stepHistory(direction: "undo" | "redo"): void {
        if (this.#waitsForSave()) return;
        // Never over a later change (P80-T2): the field must still hold what the step left, and still be editable
        // (P98-T5), or the step is dropped.
        const stack = direction === "undo" ? this.#history.undo : this.#history.redo;
        const top = stack[stack.length - 1];
        if (!top) return;
        const task = this.#tasks.find((t) => t.id === top.ownerId);
        const f = this.#resolvedFields.find((x) => x.id === top.fieldId);
        const now =
            task && f
                ? {
                      current: fieldValue(f, task.values),
                      equals: this.#isFieldEditable(f) ? sameValue : () => false,
                  }
                : undefined;
        const step =
            direction === "undo" ? undoEdit(this.#history, now) : redoEdit(this.#history, now);
        if (step.skipped) {
            this.#history = step.history;
            if (task && f)
                this.#announce(this.#labels.undoSkipped?.(this.#taskLabel(task), f.header));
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
        this.#report(task, f, restored, replaced, () => {
            // A step whose save failed is still there to try again.
            this.#history = step.history;
            return (
                direction === "undo" ? this.#labels.undoAnnouncement : this.#labels.redoAnnouncement
            )?.(this.#taskLabel(task), f.header, text);
        });
    }

    #cancelFieldEdit(): void {
        // A save under way cannot be called back, so its editor waits for the answer.
        if (!this.#editingField || this.#waitsForSave()) return;
        this.#editingField = null;
        this.#render();
        this.#focusActiveCell();
    }

    #onEditorKeydown(event: KeyboardEvent): void {
        // The editor owns its keys. While an IME composes, Enter, Escape and Tab belong to the IME: some browsers
        // report the confirming Enter with `isComposing` already false but keyCode 229.
        event.stopPropagation();
        if (event.isComposing || event.keyCode === 229) return;
        if (event.key === "Enter") {
            event.preventDefault();
            this.#commitAndFocus();
        } else if (event.key === "Escape") {
            event.preventDefault();
            this.#cancelFieldEdit();
        } else if (event.key === "Tab" && this.#editingField) {
            // Tab commits and moves to the task's next (Shift+Tab: previous) editable field; past the last, it moves on.
            const current = this.#editingField;
            const task = this.#tasks.find((t) => t.id === current.taskId);
            const next = neighbourField(
                this.#resolvedFields.filter((x) => this.#isFieldEditable(x)),
                current.fieldId,
                event.shiftKey,
            );
            if (task && next) {
                event.preventDefault();
                this.#commitFieldEdit(() => {
                    // Looked up again, so the next field starts from what the save left.
                    const now = this.#tasks.find((t) => t.id === current.taskId);
                    if (now) this.#startFieldEdit(now, next);
                });
            } else {
                this.#commitFieldEdit();
            }
        }
    }

    /** One field's cell content: the text, a button that opens the editor, or the editor itself. */
    #fieldContent(task: GanttTask, f: ResolvedField, td: HTMLElement): void {
        const text = fieldText(f, task.values);
        const editable = this.#isFieldEditable(f);
        const errorId = `${this.#baseId}-fe-${task.id}-${f.id}`;
        const nameId = `${this.#baseId}-fn-${task.id}-${f.id}`;
        const valueId = `${this.#baseId}-fv-${task.id}-${f.id}`;
        if (this.#isAt(this.#saving, task.id, f.id)) td.setAttribute("aria-busy", "true");
        const editing = this.#editingField;
        if (editing && editing.taskId === task.id && editing.fieldId === f.id) {
            const kind = editorKind(f);
            if (kind === "select" || kind === "radio") {
                const select = document.createElement("select");
                select.className = "gantt-chart-field-editor";
                select.setAttribute("aria-label", f.editLabel ?? f.header);
                const blank = document.createElement("option");
                blank.value = "";
                select.appendChild(blank);
                for (const option of f.options ?? []) {
                    const o = document.createElement("option");
                    o.value = option.id;
                    o.disabled = !!option.disabled;
                    o.textContent = option.label;
                    select.appendChild(o);
                }
                select.value = String(editing.draft ?? "");
                select.addEventListener("keydown", (e) => this.#onEditorKeydown(e));
                select.addEventListener("change", () => {
                    // A select has no read-only state, so a choice made during a save is put back.
                    if (this.#waitsForSave()) {
                        select.value = String(editing.draft ?? "");
                        return;
                    }
                    answered();
                    editing.draft = select.value;
                    this.#commitAndFocus();
                });
                select.addEventListener("blur", () => this.#onEditorBlur());
                td.appendChild(select);
                const answered = this.#dressEditor(
                    select,
                    editing,
                    errorId,
                    "gantt-chart-field-error",
                );
            } else {
                const input = document.createElement("input");
                input.className = "gantt-chart-field-editor";
                input.setAttribute("aria-label", f.editLabel ?? f.header);
                input.type =
                    kind === "number"
                        ? "number"
                        : kind === "date"
                          ? "date"
                          : kind === "time"
                            ? "time"
                            : "text";
                if (kind === "number") input.setAttribute("inputmode", "decimal");
                input.value = String(editing.draft ?? "");
                input.addEventListener("input", () => {
                    answered();
                    editing.draft = input.value;
                });
                input.addEventListener("keydown", (e) => this.#onEditorKeydown(e));
                input.addEventListener("blur", () => this.#onEditorBlur());
                td.appendChild(input);
                const answered = this.#dressEditor(
                    input,
                    editing,
                    errorId,
                    "gantt-chart-field-error",
                );
            }
        } else if (editable) {
            const name = document.createElement("span");
            name.id = nameId;
            name.hidden = true;
            name.textContent = f.header;
            td.appendChild(name);
            const button = document.createElement("button");
            button.type = "button";
            button.className = "gantt-chart-field-button";
            button.id = valueId;
            button.setAttribute("tabindex", "-1");
            button.setAttribute("aria-labelledby", `${nameId} ${valueId}`);
            button.textContent = text;
            // The click can save another field first, so the task is read when it comes.
            button.addEventListener("click", () =>
                this.#startFieldEdit(this.#tasks.find((t) => t.id === task.id) ?? task, f),
            );
            td.appendChild(button);
        } else {
            td.textContent = text;
        }
        const failed = this.#isAt(this.#saveError, task.id, f.id) && this.#saveError?.error;
        if (failed) td.append(this.#errorNode(failed, errorId, "gantt-chart-field-error"));
    }

    #exportTasks(): GanttTask[] {
        return (
            this.#exportScope === "visible"
                ? this.#gridRows()
                : flattenTasks(this.#orderedTasks(), new Set<string>())
        ).map((r) => r.task);
    }

    async #finishCopy(table: { headers: string[]; rows: unknown[][] }): Promise<void> {
        const text = toClipboardText(table);
        const copied = { text, rowCount: table.rows.length };
        this.dispatchEvent(
            new CustomEvent("copy", { detail: copied, bubbles: true, composed: true }),
        );
        if (this.#onCopy?.(copied) === false) return;
        const ok = await copyToClipboard(text);
        this.#announce(
            ok ? this.#labels.copyAnnouncement?.(table.rows.length) : this.#labels.copyFailed,
        );
    }

    #runExport(format: ExportFormat | "copy"): void {
        const h = this.#labels.exportHeaders;
        if (!h) return;
        const byId = new Map(this.#tasks.map((t) => [t.id, t]));
        const ranges = effectiveRanges(this.#tasks);
        const exportFields = exportableFields(this.#resolvedFields);
        const headers = [h.task, h.start, h.end];
        if (h.percentComplete) headers.push(h.percentComplete);
        if (h.parent) headers.push(h.parent);
        if (h.dependsOn) headers.push(h.dependsOn);
        if (h.baselineStart) headers.push(h.baselineStart);
        if (h.baselineEnd) headers.push(h.baselineEnd);
        for (const f of exportFields) headers.push(f.header);
        const hasChildren = new Set(
            this.#tasks
                .filter((t) => t.parentId != null && byId.has(t.parentId))
                .map((t) => t.parentId as string),
        );
        const exportDate = (iso: string | undefined): Date | null =>
            iso ? civilDateToDate(iso) : null;
        const body = this.#exportTasks().map((task) => {
            const span = hasChildren.has(task.id)
                ? (ranges.get(task.id) ?? { start: "", end: "" })
                : { start: task.start ?? "", end: task.end ?? "" };
            const cells: unknown[] = [
                this.#taskLabel(task),
                exportDate(span.start),
                exportDate(span.end),
            ];
            if (h.percentComplete) cells.push(task.percentComplete ?? null);
            if (h.parent)
                cells.push(
                    task.parentId != null && byId.has(task.parentId)
                        ? this.#taskLabel(byId.get(task.parentId)!)
                        : null,
                );
            if (h.dependsOn) {
                cells.push(
                    (task.dependsOn ?? [])
                        .map((dep) => {
                            const id = typeof dep === "string" ? dep : dep.id;
                            const predecessor = byId.get(id);
                            return predecessor ? this.#taskLabel(predecessor) : id;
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
            void this.#finishCopy({ headers, rows: body });
            return;
        }
        const filename = exportFilename(this.#exportFilename, format);
        const blob = exportBlob({ headers, rows: body }, format, {
            sheetName: this.#exportFilename,
        });
        const file: GanttExport = { format, filename, taskCount: body.length, blob };
        this.dispatchEvent(
            new CustomEvent<GanttExport>("exportfile", {
                detail: file,
                bubbles: true,
                composed: true,
            }),
        );
        if (this.#onExport?.(file) === false) return;
        downloadBlob(blob, filename);
        this.#announce(this.#labels.exportAnnouncement?.(format, body.length, filename));
    }

    // ---- Windowing (virtualize) ----

    /** The row indices to render: the window in view, plus the roving tab stop's row (everything without `virtualize`). */
    #windowIndices(rowCount: number): number[] {
        return windowRows(
            rowCount,
            this.#virtualize,
            () => this.#scrollTop,
            () => Math.min(this.#focusedRow, rowCount - 1),
        ).flatMap((item) => (item.kind === "row" ? [item.index] : []));
    }

    /** Bring a row into the scroll area (a virtualized chart renders only what is in view). */
    #revealRow(rowIndex: number, rowCount: number): void {
        const v = this.#virtualize;
        if (!v) return;
        const next = scrollToReveal(rowIndex, this.#scrollTop, v);
        if (next === this.#scrollTop) return;
        this.#scrollTop = next;
        if (this.#scrollEl) this.#scrollEl.scrollTop = next;
        if (this.#windowIndices(rowCount).join(",") !== this.#windowSig) this.#render();
    }

    #onScroll(): void {
        const v = this.#virtualize;
        if (!v || !this.#scrollEl) return;
        this.#scrollTop = this.#scrollEl.scrollTop;
        const rowCount = this.#gridRows().length;
        if (this.#windowIndices(rowCount).join(",") === this.#windowSig) return;
        // The rebuild replaces the cells: keep focus on the cursor's cell if it was there.
        const hadFocus =
            !!document.activeElement &&
            this.contains(document.activeElement) &&
            !!(document.activeElement as HTMLElement).closest("[data-row][data-col]");
        this.#render();
        if (hadFocus) this.#focusActiveCell();
    }

    // ---------------------------------------------------------------
    // Hierarchy
    // ---------------------------------------------------------------

    #reportCollapsed(): void {
        const ids = [...this.#collapsed];
        this.#onCollapsedTaskIdsChange?.(ids);
        this.dispatchEvent(
            new CustomEvent<string[]>("collapsechange", {
                detail: ids,
                bubbles: true,
                composed: true,
            }),
        );
    }

    /** Every task that has children (the ones a collapse button applies to). */
    #parentIds(): string[] {
        return parentTaskIds(this.#tasks);
    }

    #setAllCollapsed(value: boolean, focusClass: string): void {
        this.#collapsed = new Set(value ? this.#parentIds() : []);
        this.#reportCollapsed();
        this.#render();
        this.querySelector<HTMLElement>(`.${focusClass}`)?.focus({ preventScroll: true });
    }

    #toggleCollapse(taskId: string): void {
        const next = new Set(this.#collapsed);
        if (next.has(taskId)) next.delete(taskId);
        else next.add(taskId);
        this.#collapsed = next;
        this.#reportCollapsed();
        this.#render();
        // The rebuild replaced the button that had focus; give focus to its
        // successor rather than letting it fall to <body>.
        this.#rowEls
            .get(taskId)
            ?.querySelector<HTMLElement>(".gantt-chart-collapse-button")
            ?.focus({ preventScroll: true });
    }

    // ---------------------------------------------------------------
    // Edit — keyboard (composed DateTimePicker) and pointer (native DnD)
    // ---------------------------------------------------------------

    /** What a date or progress change is called while it is saved: the consumer's own labels, so no new words. */
    #changeName(task: GanttTask, start: string, end: string, percent?: number): string {
        if (
            percent !== undefined &&
            percent !== task.percentComplete &&
            start === task.start &&
            end === task.end
        )
            return this.#labels.percentLabel ?? "";
        return [
            this.#labels.startLabel ?? this.#labels.exportHeaders?.start,
            this.#labels.endLabel ?? this.#labels.exportHeaders?.end,
        ]
            .filter(Boolean)
            .join(" – ");
    }

    /**
     * Hands new dates to `onTaskChange`. `done` runs once they are certain. Waits its turn
     * behind a save under way.
     */
    #applyChange(
        task: GanttTask,
        start: string,
        end: string,
        percentComplete?: number,
        done?: () => void,
    ): void {
        if (this.#waitsForSave()) return;
        const header = this.#changeName(task, start, end, percentComplete);
        const at: SaveAt = { taskId: task.id, fieldId: null, header };
        const label = this.#taskLabel(task);
        this.#saveError = null;
        this.#showChange();
        const send = (): unknown =>
            percentComplete === undefined
                ? this.#onTaskChange?.(task.id, start, end)
                : this.#onTaskChange?.(task.id, start, end, percentComplete);
        handOverEdit(send, {
            busy: (on) => {
                this.#saving = on ? at : null;
                this.#showChange();
            },
            waiting: () => {
                // Cleared first, so the same failure twice is announced twice.
                this.#statusMessage = this.#labels.savingEdit?.(label, header) ?? "";
                if (this.#statusEl) this.#statusEl.textContent = this.#statusMessage;
            },
            settle: (finish) => {
                if (this.isConnected) finish();
            },
            saved: () => {
                this.#announce(this.#labels.dateAnnouncement?.(label, start, end));
                done?.();
            },
            refused: (reason) =>
                this.#refuse(task, header, reason, (text) => {
                    this.#saveError = { ...at, error: text };
                    this.#showChange();
                }),
        });
    }

    #openEdit(task: GanttTask): void {
        if (!this.#canEdit()) return;
        if (this.#saving?.fieldId === null && this.#waitsForSave()) return;
        if (this.#editingTaskId) this.#closeEditRow();
        this.#editingTaskId = task.id;
        this.#editStart = task.start ?? "";
        this.#editEnd = task.end ?? "";
        this.#insertEditRow(task);
        this.#showChange(); // a failure left on the task's name moves beside Save
    }

    #insertEditRow(task: GanttTask): void {
        const taskRow = this.#rowEls.get(task.id);
        if (!taskRow) return;
        const dateTimePickerLabels = this.#labels.dateTimePickerLabels;
        if (!dateTimePickerLabels) return;

        const tr = document.createElement("tr");
        tr.className = "gantt-chart-edit-row";
        const td = document.createElement("td");
        td.colSpan = this.#gridColumns().length + 1 + this.#resolvedFields.length;
        td.addEventListener("keydown", (event) => {
            // Escape cancels, unless a date picker's own dialog used it to close itself.
            if (event.key === "Escape" && !event.defaultPrevented) {
                event.preventDefault();
                this.#cancelEdit();
            }
        });

        const startPicker = document.createElement(
            "lily-date-time-picker",
        ) as DateTimePickerElement;
        startPicker.className = "gantt-chart-start-picker";
        startPicker.setAttribute("label", this.#labels.startLabel ?? "");
        startPicker.mode = "date";
        startPicker.labels = dateTimePickerLabels;
        startPicker.value = this.#editStart;
        startPicker.onChange = (value: string) => {
            this.#editStart = value;
            syncSave();
        };
        td.appendChild(startPicker);

        const endPicker = document.createElement("lily-date-time-picker") as DateTimePickerElement;
        endPicker.className = "gantt-chart-end-picker";
        endPicker.setAttribute("label", this.#labels.endLabel ?? "");
        endPicker.mode = "date";
        endPicker.labels = dateTimePickerLabels;
        endPicker.value = this.#editEnd;
        endPicker.onChange = (value: string) => {
            this.#editEnd = value;
            syncSave();
        };
        td.appendChild(endPicker);

        this.#editPercentEl = null;
        if (this.#labels.percentLabel) {
            const label = document.createElement("label");
            label.className = "gantt-chart-percent-label";
            label.appendChild(document.createTextNode(this.#labels.percentLabel));
            const input = document.createElement("input");
            input.className = "gantt-chart-percent-input";
            input.type = "number";
            input.min = "0";
            input.max = "100";
            input.step = "1";
            input.value = task.percentComplete != null ? String(task.percentComplete) : "";
            label.appendChild(input);
            td.appendChild(label);
            this.#editPercentEl = input;
        }

        const saveButton = document.createElement("button");
        saveButton.type = "button";
        saveButton.className = "gantt-chart-save-button";
        saveButton.textContent = this.#labels.saveLabel ?? "";
        saveButton.addEventListener("click", () => this.#saveEdit(task));
        td.appendChild(saveButton);
        // Save is disabled while either date is empty.
        function syncSave(): void {
            saveButton.disabled = !startPicker.value || !endPicker.value;
        }

        const cancelButton = document.createElement("button");
        cancelButton.type = "button";
        cancelButton.className = "gantt-chart-cancel-button";
        cancelButton.textContent = this.#labels.cancelLabel ?? "";
        cancelButton.addEventListener("click", () => this.#cancelEdit());
        td.appendChild(cancelButton);
        syncSave(); // an unscheduled task opens with both dates empty

        tr.appendChild(td);
        taskRow.insertAdjacentElement("afterend", tr);
        upgradeNestedCustomElements(tr);
        this.#editRowEl = tr;
        // Focus moves into the region it opened, onto the start date's field.
        startPicker
            .querySelector<HTMLElement>(".date-time-picker-input")
            ?.focus({ preventScroll: true });
    }

    /**
     * A range entered end-first is saved start-first. The region closes once the change is certain, and focus returns to the
     * grid's tab stop on the edited row, unless the person has gone elsewhere while a save ran. It stays open when the save
     * fails, or when something else has been typed while it ran.
     */
    #saveEdit(task: GanttTask): void {
        const region = this.#editRowEl;
        const percentEl = this.#editPercentEl;
        const a = this.#editStart;
        const b = this.#editEnd;
        if (!region || !a || !b) return;
        const { start, end } = orderedRange(a, b);
        const raw = percentEl?.value ?? "";
        const rounded = raw === "" ? NaN : Math.min(100, Math.max(0, Math.round(Number(raw))));
        const drafts = () => [this.#editStart, this.#editEnd, percentEl?.value ?? ""].join("\n");
        const sent = drafts();
        this.#applyChange(task, start, end, Number.isFinite(rounded) ? rounded : undefined, () => {
            // Another task's region, or this one with something new in it, is left alone.
            if (this.#editRowEl && (this.#editRowEl !== region || drafts() !== sent)) return;
            const root = this.getRootNode() as Document | ShadowRoot;
            const active = root.activeElement ?? document.activeElement;
            const away = !!active && active !== document.body && !region.contains(active);
            this.#closeEditRow();
            if (!away) this.#focusActiveCell();
        });
    }

    /**
     * Cancel returns focus to the grid's tab stop, on the edited task's row. A change on its way to the server cannot be taken
     * back by closing.
     */
    #cancelEdit(): void {
        const id = this.#editingTaskId;
        if (id && this.#savingDates(id) && this.#waitsForSave()) return;
        if (this.#saveError?.fieldId === null) this.#saveError = null;
        this.#closeEditRow();
        this.#showChange();
        this.#focusActiveCell();
    }

    #closeEditRow(): void {
        this.#editPercentEl = null;
        this.#editingTaskId = null;
        this.#editRowEl?.remove();
        this.#editRowEl = null;
    }

    #onBarDragStart = (task: GanttTask, event: DragEvent): void => {
        this.#draggingTaskId = task.id;
        this.#resizingEdge = null;
        event.dataTransfer?.setData("text/plain", task.id);
    };

    #onHandleDragStart(task: GanttTask, edge: "start" | "end", event: DragEvent): void {
        event.stopPropagation();
        this.#draggingTaskId = task.id;
        this.#resizingEdge = edge;
        event.dataTransfer?.setData("text/plain", task.id);
    }

    // ---- Zoom ----

    #zoom(delta: 1 | -1): void {
        const next = zoomStep(this.timeUnit, delta);
        if (!next) return;
        this.#statusMessage = this.#labels.zoomAnnouncement?.(next) ?? this.#statusMessage;
        this.timeUnit = next;
    }

    // ---- Selection ----

    #selectTask(taskId: string): void {
        const next = this.selectedTaskId === taskId ? undefined : taskId;
        this.selectedTaskId = next;
        this.#onTaskSelect?.(next);
        this.dispatchEvent(
            new CustomEvent("taskselect", { detail: next, bubbles: true, composed: true }),
        );
    }

    // ---- Keyboard shift / resize (Alt+Arrow) ----

    #shiftTask(task: GanttTask, delta: 1 | -1, endOnly: boolean): void {
        const next = shiftedRange(task, this.#gridColumns(), delta, endOnly);
        if (next) this.#applyChange(task, next.start, next.end);
    }

    #onCellDragOver = (event: DragEvent): void => {
        if (this.#draggingTaskId) event.preventDefault();
    };

    #onCellDrop = (column: GanttColumn, event: DragEvent): void => {
        event.preventDefault();
        if (this.readonly) return;
        const taskId = this.#draggingTaskId ?? event.dataTransfer?.getData("text/plain");
        this.#draggingTaskId = null;
        const task = taskId ? this.#tasks.find((t) => t.id === taskId) : undefined;
        const edge = this.#resizingEdge;
        this.#resizingEdge = null;
        // Resizing moves one edge to the dropped column; the other stays, and the range cannot invert.
        const next = task ? droppedRange(task, column, edge) : null;
        if (next) this.#applyChange(task!, next.start, next.end);
    };

    // ---------------------------------------------------------------
    // Roving-tabindex grid keyboard navigation (WAI-ARIA APG Grid pattern)
    // ---------------------------------------------------------------

    #syncFocusState(previousRow: number, previousCol: number, focusNewCell: boolean): void {
        const previous = this.#cellEls.get(`${previousRow}-${previousCol}`);
        if (previous) {
            previous.setAttribute("tabindex", "-1");
        }
        const next = this.#cellEls.get(`${this.#focusedRow}-${this.#focusedCol}`);
        if (next) {
            next.setAttribute("tabindex", "0");
            if (focusNewCell) next.focus({ preventScroll: true });
        }
    }

    #moveFocus(row: number, col: number): void {
        const rows = this.#gridRows();
        const columns = this.#gridColumns();
        const previousRow = this.#focusedRow;
        const previousCol = this.#focusedCol;
        this.#focusedRow = clamp(row, 0, Math.max(rows.length - 1, 0));
        this.#focusedCol = clamp(col, 0, Math.max(columns.length - 1, 0));
        if (this.#virtualize) {
            this.#revealRow(this.#focusedRow, rows.length);
            // The target row may have been outside the rendered window: the reveal re-renders.
            if (!this.#cellEls.get(`${this.#focusedRow}-${this.#focusedCol}`)?.isConnected) {
                this.#render();
                this.#cellEls
                    .get(`${this.#focusedRow}-${this.#focusedCol}`)
                    ?.focus({ preventScroll: true });
                return;
            }
        }
        if (this.#focusedRow === previousRow && this.#focusedCol === previousCol) return;
        this.#syncFocusState(previousRow, previousCol, true);
    }

    /** The cursor follows focus however it arrives — a click, or a consumer's own focus(). */
    #onGridFocusin = (event: FocusEvent): void => {
        const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        const previousRow = this.#focusedRow;
        const previousCol = this.#focusedCol;
        this.#focusedRow = Number(cell.dataset.row);
        this.#focusedCol = Number(cell.dataset.col);
        this.#syncFocusState(previousRow, previousCol, false);
    };

    #onGridKeydown = (event: KeyboardEvent): void => {
        if ((event.target as HTMLElement).closest(".gantt-chart-field-editor")) return;
        const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        const ctrlOrMeta = event.ctrlKey || event.metaKey;
        const rows = this.#gridRows();
        const columns = this.#gridColumns();
        const colCount = columns.length;
        // The horizontal arrows are visual: in a right-to-left layout the later date is on the left, so ArrowLeft goes forward.
        const key = logicalKey(event.key, isRtl(cell));
        const historyAction =
            (this.#onFieldEdit || this.#editableFields) && !this.readonly
                ? historyKey(event)
                : null;
        if (historyAction) {
            event.preventDefault();
            this.#stepHistory(historyAction);
            return;
        }
        if (event.key === "F2" && (this.#onFieldEdit || this.#editableFields)) {
            // F2: edit the task's first editable field (the keyboard twin of clicking its value).
            const row = rows[this.#focusedRow];
            const first = this.#resolvedFields.find((f) => this.#isFieldEditable(f));
            if (row && first) {
                event.preventDefault();
                this.#startFieldEdit(row.task, first);
            }
            return;
        }
        if (event.altKey && (key === "ArrowLeft" || key === "ArrowRight")) {
            // Alt+Arrow shifts the task one column; Alt+Shift+Arrow moves only its end.
            const row = rows[this.#focusedRow];
            if (
                row &&
                !row.hasChildren &&
                !this.readonly &&
                (event.target as HTMLElement).closest(".gantt-chart-td")
            ) {
                event.preventDefault();
                this.#shiftTask(row.task, key === "ArrowLeft" ? -1 : 1, event.shiftKey);
                return;
            }
        }
        // Type-ahead: letters typed in quick succession move to the next task whose label starts with them. A lone "s" stays the
        // select shortcut; it joins a prefix already in progress ("ds" for "Design Sprint").
        if (isTypeaheadKey(event) && (event.target as HTMLElement).closest(".gantt-chart-td")) {
            const now = Date.now();
            const continuing = this.#typeahead.prefix !== "" && now - this.#typeahead.at <= 700;
            if (continuing || (event.key !== "s" && event.key !== "S")) {
                const state = nextTypeaheadState(this.#typeahead, event.key, now, 700);
                const hit = findTypeaheadMatch(
                    rows.map((r) => this.#taskLabel(r.task)),
                    this.#focusedRow,
                    state.prefix,
                );
                if (hit !== -1) {
                    this.#typeahead = state;
                    event.preventDefault();
                    this.#moveFocus(hit, this.#focusedCol);
                    return;
                }
            }
        }
        const move = gridMove(
            event,
            { row: this.#focusedRow, col: this.#focusedCol },
            {
                firstRow: 0,
                lastRow: rows.length - 1,
                lastCol: colCount - 1,
                pageStep: pageStepFor(this.#virtualize),
                rtl: isRtl(cell),
            },
        );
        if (move) {
            event.preventDefault();
            this.#moveFocus(move.row, move.col);
            return;
        }
        switch (key) {
            case "s":
            case "S": {
                if (event.ctrlKey || event.metaKey || event.altKey) break;
                const row = rows[this.#focusedRow];
                if (row && (event.target as HTMLElement).closest(".gantt-chart-td")) {
                    event.preventDefault();
                    this.#selectTask(row.task.id);
                }
                break;
            }
            case "Enter":
            case " ": {
                event.preventDefault();
                const row = rows[this.#focusedRow];
                if (row && !row.hasChildren) this.#openEdit(row.task);
                break;
            }
            default:
                break;
        }
    };

    // ---------------------------------------------------------------
    // Rendering
    // ---------------------------------------------------------------

    /**
     * A redraw replaces the content, which would send focus to the page. Note the control that has it; the function
     * returned gives focus to its replacement, or to the cursor's cell when that control is gone.
     */
    #keepFocus(): () => void {
        const active = (this.getRootNode() as Document | ShadowRoot).activeElement;
        if (!(active instanceof HTMLElement) || active === this || !this.contains(active))
            return () => {};
        const cell = active.closest("[data-row][data-col]");
        const alike = (scope: Element | null | undefined) =>
            Array.from(scope?.getElementsByClassName(active.classList[0] ?? "") ?? []);
        const index = alike(cell ?? this).indexOf(active);
        const caret = active instanceof HTMLInputElement ? active.selectionStart : null;
        return () => {
            const cursor = this.#cellEls.get(`${this.#focusedRow}-${this.#focusedCol}`);
            const same = active === cell ? cursor : alike(cell ? cursor : this)[index];
            for (const target of [same, cursor]) {
                if (!(target instanceof HTMLElement)) continue;
                target.focus({ preventScroll: true });
                if (!target.matches(":focus")) continue;
                if (caret !== null && target instanceof HTMLInputElement)
                    target.setSelectionRange(caret, caret);
                return;
            }
        };
    }

    #render(): void {
        if (!this.isConnected) return;

        // A structural rebuild drops the edit region, unless its change is being saved or has failed.
        const kept = this.#keepsRegion() ? this.#editRowEl : null;
        if (!kept) {
            this.#editingTaskId = null;
            this.#editRowEl = null;
        }

        const columns = this.#gridColumns();
        const rows = this.#gridRows();
        this.#focusedRow = clamp(this.#focusedRow, 0, Math.max(rows.length - 1, 0));
        this.#focusedCol = clamp(this.#focusedCol, 0, Math.max(columns.length - 1, 0));

        this.#cellEls = new Map();
        this.#rowEls = new Map();

        const extraClass = this.getAttribute("class") ?? "";
        const root = document.createElement("div");
        root.className = `gantt-chart ${extraClass}`.trim();
        if (this.readonly) root.setAttribute("data-readonly", "");
        passThroughAttributes(this, root);

        if (this.#labels.search) {
            const input = document.createElement("input");
            input.type = "search";
            input.className = "search-input gantt-chart-search";
            input.setAttribute("aria-label", this.#labels.search);
            input.value = this.search;
            input.addEventListener("keydown", (e) => {
                if (e.key === "Escape" && this.search !== "") {
                    e.preventDefault();
                    this.setAttribute("search", "");
                    this.querySelector<HTMLInputElement>(".gantt-chart-search")?.focus();
                }
            });
            input.addEventListener("input", () => {
                this.setAttribute("search", input.value);
                const again = this.querySelector<HTMLInputElement>(".gantt-chart-search");
                again?.focus();
                again?.setSelectionRange(input.value.length, input.value.length);
            });
            root.appendChild(input);
        }

        const parentIds = this.#parentIds();
        if (parentIds.length > 0 && (this.#labels.expandAll || this.#labels.collapseAll)) {
            const group = document.createElement("div");
            group.className = "gantt-chart-collapse-all";
            group.setAttribute("role", "group");
            group.setAttribute("aria-label", this.label);
            const mkAll = (cls: string, text: string, disabled: boolean, value: boolean) => {
                const b = document.createElement("button");
                b.type = "button";
                b.className = cls;
                b.textContent = text;
                b.disabled = disabled;
                b.addEventListener("click", () => this.#setAllCollapsed(value, cls));
                group.appendChild(b);
            };
            if (this.#labels.expandAll)
                mkAll(
                    "gantt-chart-expand-all-button",
                    this.#labels.expandAll,
                    this.#collapsed.size === 0,
                    false,
                );
            if (this.#labels.collapseAll)
                mkAll(
                    "gantt-chart-collapse-all-button",
                    this.#labels.collapseAll,
                    parentIds.every((id) => this.#collapsed.has(id)),
                    true,
                );
            root.appendChild(group);
        }

        if (this.#labels.zoomIn || this.#labels.zoomOut) {
            const zoomIndex = ZOOM_ORDER.indexOf(this.timeUnit);
            const group = document.createElement("div");
            group.className = "gantt-chart-zoom";
            group.setAttribute("role", "group");
            group.setAttribute("aria-label", this.label);
            const mk = (
                cls: string,
                text: string,
                name: string,
                disabled: boolean,
                delta: 1 | -1,
            ) => {
                const b = document.createElement("button");
                b.type = "button";
                b.className = cls;
                b.setAttribute("aria-label", name);
                b.textContent = text;
                b.disabled = disabled;
                b.addEventListener("click", () => this.#zoom(delta));
                group.appendChild(b);
            };
            if (this.#labels.zoomOut)
                mk("gantt-chart-zoom-out-button", "−", this.#labels.zoomOut, zoomIndex <= 0, -1);
            if (this.#labels.zoomIn)
                mk(
                    "gantt-chart-zoom-in-button",
                    "+",
                    this.#labels.zoomIn,
                    zoomIndex >= ZOOM_ORDER.length - 1,
                    1,
                );
            root.appendChild(group);
        }

        if (
            this.#labels.exportHeaders &&
            (this.#labels.copy ||
                this.#labels.exportCsv ||
                this.#labels.exportTsv ||
                this.#labels.exportExcel)
        ) {
            const exportRows = this.#exportTasks();
            const group = document.createElement("div");
            group.className = "gantt-chart-export";
            group.setAttribute("role", "group");
            if (this.#labels.export) group.setAttribute("aria-label", this.#labels.export);
            const formats: [ExportFormat | "copy", string | undefined][] = [
                ["copy", this.#labels.copy],
                ["csv", this.#labels.exportCsv],
                ["tsv", this.#labels.exportTsv],
                ["xlsx", this.#labels.exportExcel],
            ];
            for (const [format, text] of formats) {
                if (!text) continue;
                const button = document.createElement("button");
                button.type = "button";
                button.className = "gantt-chart-export-button";
                button.setAttribute("data-gantt-export-format", format);
                button.disabled = exportRows.length === 0;
                button.textContent = text;
                button.addEventListener("click", () => this.#runExport(format));
                group.appendChild(button);
            }
            root.appendChild(group);
        }

        const table = document.createElement("lily-gantt-table");
        table.setAttribute("label", this.label);
        // This chart runs its own grid keys.
        table.setAttribute("data-consumer-keys", "true");
        table.addEventListener("click", (event) => {
            const t = event.target as HTMLElement;
            if (
                t.closest("button, input, select, .gantt-chart-edit-row, .gantt-chart-field-editor")
            )
                return;
            const id = t.closest<HTMLElement>("[data-task-id]")?.dataset.taskId;
            if (id) this.#selectTask(id);
        });
        if (this.caption) {
            const captionEl = document.createElement("caption");
            captionEl.textContent = this.caption;
            table.appendChild(captionEl);
        }
        table.addEventListener("keydown", this.#onGridKeydown);
        table.addEventListener("focusin", this.#onGridFocusin);

        const today = this.today || null;

        const thead = document.createElement("thead");
        const headRow = document.createElement("tr");
        const leadingTh = document.createElement("th");
        leadingTh.className = "gantt-chart-th";
        leadingTh.setAttribute("scope", "col");
        leadingTh.textContent = this.#labels.taskColumnHeader ?? "";
        headRow.appendChild(leadingTh);
        for (const f of this.#resolvedFields) {
            const fieldTh = document.createElement("th");
            fieldTh.className = "gantt-chart-th";
            fieldTh.setAttribute("scope", "col");
            fieldTh.setAttribute("data-field", f.id);
            fieldTh.textContent = f.header;
            headRow.appendChild(fieldTh);
        }
        const columnMarkers = markersByColumn(columns, this.#markers);
        const columnNonWorking = nonWorkingColumns(columns, this.#isNonWorking);
        const columnWeekend = weekendColumns(columns, this.#weekends);

        const columnUnavailable = columns.map((column) =>
            unavailableIn(this.#unavailable, column.start, column.end),
        );
        columns.forEach((column, columnIndex) => {
            const isToday = today != null && rangesOverlap(column.start, column.end, today, today);
            const th = document.createElement("th");
            th.className = "gantt-chart-th";
            th.setAttribute("scope", "col");
            if (isToday) th.setAttribute("data-today", "");
            if (columnNonWorking[columnIndex]) th.setAttribute("data-non-working", "");
            if (columnWeekend[columnIndex]) th.setAttribute("data-weekend", "");
            if (columnUnavailable[columnIndex].all)
                th.setAttribute(
                    "data-unavailable",
                    unavailableKinds(columnUnavailable[columnIndex].items) ?? "",
                );
            else if (columnUnavailable[columnIndex].items.length)
                th.setAttribute(
                    "data-partly-unavailable",
                    unavailableKinds(columnUnavailable[columnIndex].items) ?? "",
                );
            const markers = columnMarkers[columnIndex];
            if (markers.length)
                th.setAttribute("data-marker", markers.map((m) => m.kind ?? "marker").join(" "));
            th.appendChild(
                document.createTextNode(
                    this.#labels.columnLabel?.(column.start, column.end, this.timeUnit) ??
                        column.start,
                ),
            );
            for (const marker of markers) {
                if (!marker.label) continue;
                const span = document.createElement("span");
                span.className = "gantt-chart-marker-label";
                span.textContent = marker.label;
                th.appendChild(span);
            }
            for (const item of columnUnavailable[columnIndex].items) {
                if (!item.label) continue;
                const span = document.createElement("span");
                span.className = "gantt-chart-unavailable-label";
                span.textContent = item.label;
                th.appendChild(span);
            }
            headRow.appendChild(th);
        });
        thead.appendChild(headRow);
        table.appendChild(thead);

        const tbody = document.createElement("tbody");
        const ranges = effectiveRanges(this.#tasks);
        if (this.#virtualize) table.setAttribute("aria-rowcount", String(rows.length + 1));
        const windowIdx = this.#windowIndices(rows.length);
        this.#windowSig = windowIdx.join(",");
        const rowHeight = this.#virtualize?.rowHeight ?? 0;
        const columnCount = columns.length + 1 + this.#resolvedFields.length;
        const spacer = (count: number): void => {
            const spacerRow = document.createElement("tr");
            spacerRow.className = "gantt-chart-spacer";
            spacerRow.setAttribute("aria-hidden", "true");
            spacerRow.style.height = `${count * rowHeight}px`;
            const spacerCell = document.createElement("td");
            spacerCell.colSpan = columnCount;
            spacerRow.appendChild(spacerCell);
            tbody.appendChild(spacerRow);
        };
        let previousIdx = -1;
        for (const rowIndex of windowIdx) {
            if (this.#virtualize && rowIndex - previousIdx > 1) spacer(rowIndex - previousIdx - 1);
            previousIdx = rowIndex;
            const row = rows[rowIndex];
            const { start, end } = this.#rangeFor(row.task, row.hasChildren, ranges);
            const deps = this.#predecessorLabels(row.task);
            const hasDependencySummary = deps.length > 0 && !!this.#labels.dependencySummary;

            const tr = document.createElement("tr");
            if (row.task.type) tr.setAttribute("data-task-type", row.task.type);
            if (row.task.critical) tr.setAttribute("data-critical", "");
            if (row.task.slack != null) tr.setAttribute("data-slack", String(row.task.slack));
            tr.dataset.taskId = row.task.id;
            if (this.#virtualize) tr.setAttribute("aria-rowindex", String(rowIndex + 2));
            if (!row.hasChildren && (!row.task.start || !row.task.end))
                tr.setAttribute("data-unscheduled", "");
            if (this.selectedTaskId === row.task.id) {
                tr.setAttribute("aria-selected", "true");
                tr.setAttribute("data-selected", "");
            }
            if (this.#taskAttrs) {
                for (const [name, value] of Object.entries(this.#taskAttrs(row.task)))
                    tr.setAttribute(name, value);
            }

            const rowHeader = document.createElement("th");
            rowHeader.className = "gantt-chart-row-header";
            rowHeader.setAttribute("scope", "row");
            // Depth is data for the consumer's CSS (indentation), never an inline style.
            rowHeader.dataset.depth = String(row.depth);
            if (row.hasChildren && this.#labels.collapseButton) {
                const collapseButton = document.createElement("button");
                collapseButton.type = "button";
                collapseButton.className = "gantt-chart-collapse-button";
                const isCollapsed = this.#collapsed.has(row.task.id);
                collapseButton.setAttribute("aria-expanded", String(!isCollapsed));
                collapseButton.setAttribute(
                    "aria-label",
                    this.#labels.collapseButton(row.task, isCollapsed),
                );
                collapseButton.appendChild(this.renderCollapseIcon(isCollapsed));
                collapseButton.addEventListener("click", () => this.#toggleCollapse(row.task.id));
                rowHeader.appendChild(collapseButton);
            }

            if (this.search.trim() === "")
                rowHeader.appendChild(document.createTextNode(this.#taskLabel(row.task)));
            else {
                for (const part of highlightSegments(this.#taskLabel(row.task), this.search)) {
                    if (!part.match) {
                        rowHeader.appendChild(document.createTextNode(part.text));
                        continue;
                    }
                    const mark = document.createElement("mark");
                    mark.className = "mark gantt-chart-match";
                    mark.textContent = part.text;
                    rowHeader.appendChild(mark);
                }
            }

            if (row.task.critical && this.#labels.criticalLabel) {
                const critical = document.createElement("span");
                critical.className = "gantt-chart-critical-label";
                critical.textContent = this.#labels.criticalLabel;
                rowHeader.appendChild(critical);
            }

            if (hasDependencySummary) {
                const summary = document.createElement("span");
                summary.id = this.#dependencyId(row.task.id);
                summary.className = "gantt-chart-dependency-summary";
                summary.hidden = true;
                summary.textContent = this.#labels.dependencySummary!(deps);
                rowHeader.appendChild(summary);
            }
            if (row.task.baseline && this.#labels.baselineSummary) {
                const a = parseIsoDate(row.task.baseline.end);
                const c = parseIsoDate(end);
                const variance = a && c ? toEpochDay(c) - toEpochDay(a) : 0;
                const summary = document.createElement("span");
                summary.id = this.#baselineId(row.task.id);
                summary.className = "gantt-chart-baseline-summary";
                summary.hidden = true;
                summary.textContent = this.#labels.baselineSummary(
                    this.#taskLabel(row.task),
                    row.task.baseline,
                    variance,
                );
                rowHeader.appendChild(summary);
            }
            tr.appendChild(rowHeader);

            for (const f of this.#resolvedFields) {
                const fieldTd = document.createElement("td");
                fieldTd.className = "gantt-chart-td";
                fieldTd.setAttribute("data-field", f.id);
                fieldTd.setAttribute("data-type", f.type ?? "text");
                if (f.align) fieldTd.setAttribute("data-align", f.align);
                this.#fieldContent(row.task, f, fieldTd);
                tr.appendChild(fieldTd);
            }

            columns.forEach((column, colIndex) => {
                const inRange =
                    !!start && !!end && rangesOverlap(column.start, column.end, start, end);
                const isMilestone = inRange && start === end;
                const isToday =
                    today != null && rangesOverlap(column.start, column.end, today, today);
                const isLeadingCell =
                    inRange && rangesOverlap(column.start, column.end, start, start);

                const td = document.createElement("td");
                td.className = "gantt-chart-td";
                td.setAttribute("role", "gridcell");
                td.setAttribute("data-row", String(rowIndex));
                td.setAttribute("data-col", String(colIndex));
                const isActive = this.#focusedRow === rowIndex && this.#focusedCol === colIndex;
                td.setAttribute("tabindex", isActive ? "0" : "-1");
                if (inRange) td.setAttribute("data-in-range", "");
                if (isMilestone) td.setAttribute("data-milestone", "");
                if (isToday) td.setAttribute("data-today", "");
                if (columnNonWorking[colIndex]) td.setAttribute("data-non-working", "");
                if (columnWeekend[colIndex]) td.setAttribute("data-weekend", "");
                if (columnUnavailable[colIndex].all)
                    td.setAttribute(
                        "data-unavailable",
                        unavailableKinds(columnUnavailable[colIndex].items) ?? "",
                    );
                else if (columnUnavailable[colIndex].items.length)
                    td.setAttribute(
                        "data-partly-unavailable",
                        unavailableKinds(columnUnavailable[colIndex].items) ?? "",
                    );
                if (columnMarkers[colIndex].length) td.setAttribute("data-marker", "");
                const describedBy = this.#describedBy(row.task, hasDependencySummary);
                if (describedBy) td.setAttribute("aria-describedby", describedBy);
                if (
                    row.task.baseline &&
                    rangesOverlap(
                        column.start,
                        column.end,
                        row.task.baseline.start,
                        row.task.baseline.end,
                    )
                ) {
                    td.setAttribute("data-baseline", "");
                }
                td.addEventListener("dragover", this.#onCellDragOver);
                td.addEventListener("drop", (e) => this.#onCellDrop(column, e as DragEvent));

                if (isLeadingCell) {
                    const bar = document.createElement("span");
                    bar.className = "gantt-chart-bar";
                    if (row.task.percentComplete != null) {
                        bar.setAttribute("data-percent-complete", String(row.task.percentComplete));
                    }
                    if (!row.hasChildren && !this.readonly) {
                        bar.setAttribute("draggable", "true");
                        bar.addEventListener("dragstart", (e) =>
                            this.#onBarDragStart(row.task, e as DragEvent),
                        );
                        const startHandle = document.createElement("span");
                        startHandle.className =
                            "gantt-chart-bar-handle gantt-chart-bar-handle-start";
                        startHandle.setAttribute("draggable", "true");
                        startHandle.setAttribute("aria-hidden", "true");
                        startHandle.addEventListener("dragstart", (e) =>
                            this.#onHandleDragStart(row.task, "start", e as DragEvent),
                        );
                        bar.appendChild(startHandle);
                    }
                    td.appendChild(bar);
                }
                if (
                    !row.hasChildren &&
                    !this.readonly &&
                    inRange &&
                    rangesOverlap(column.start, column.end, end, end)
                ) {
                    const endHandle = document.createElement("span");
                    endHandle.className = "gantt-chart-bar-handle gantt-chart-bar-handle-end";
                    endHandle.setAttribute("draggable", "true");
                    endHandle.setAttribute("aria-hidden", "true");
                    endHandle.addEventListener("dragstart", (e) =>
                        this.#onHandleDragStart(row.task, "end", e as DragEvent),
                    );
                    td.appendChild(endHandle);
                }

                tr.appendChild(td);
                this.#cellEls.set(`${rowIndex}-${colIndex}`, td);
            });

            tbody.appendChild(tr);
            this.#rowEls.set(row.task.id, tr);
        }
        if (this.#virtualize && rows.length - 1 - previousIdx > 0)
            spacer(rows.length - 1 - previousIdx);
        table.appendChild(tbody);
        // The scroll area is structural: a virtualized chart renders only the rows in view inside it.
        const scroll = document.createElement("div");
        scroll.className = this.#virtualize ? "gantt-chart-scroll" : "gantt-chart-body";
        if (this.#virtualize) {
            scroll.style.height = `${this.#virtualize.height}px`;
            scroll.style.overflow = "auto";
            scroll.addEventListener("scroll", () => this.#onScroll());
        }
        scroll.appendChild(table);
        root.appendChild(scroll);
        this.#scrollEl = scroll;

        const status = document.createElement("p");
        status.className = "gantt-chart-status";
        status.setAttribute("aria-live", "polite");
        status.textContent = this.#statusMessage;
        root.appendChild(status);

        const restoreFocus = this.#keepFocus();
        this.#replacing = true;
        if (kept) {
            const row = this.#rowEls.get(this.#editingTaskId!);
            if (row) {
                (kept.firstElementChild as HTMLTableCellElement).colSpan =
                    this.#gridColumns().length + 1 + this.#resolvedFields.length;
                row.after(kept);
            } else this.#closeEditRow();
        }
        this.replaceChildren(root);
        this.#replacing = false;
        upgradeNestedCustomElements(root);

        this.#statusEl = status;
        this.#showChange();
        if (this.#virtualize) scroll.scrollTop = this.#scrollTop;
        restoreFocus();
        this.#measureArrows();
    }

    /** The dependency-arrow overlay: an aria-hidden SVG measured from the rendered cells, rebuilt after every render and when the table's size changes. */
    #measureArrows(): void {
        const scroll = this.#scrollEl;
        const table = scroll?.querySelector("table") ?? null;
        // Observe each rendered table once: observing fires a first callback, which must not re-observe.
        if (table !== this.#observedTable) {
            this.#arrowObserver?.disconnect();
            this.#arrowObserver = undefined;
            this.#observedTable = table;
            if (table && this.dependencyArrows && typeof ResizeObserver !== "undefined") {
                this.#arrowObserver = new ResizeObserver(() => this.#measureArrows());
                this.#arrowObserver.observe(table);
            }
        }
        if (!scroll) return;
        scroll.querySelector(".gantt-chart-dependency-arrows")?.remove();
        if (!this.dependencyArrows) return;
        scroll.style.position = "relative";
        const host = scroll.getBoundingClientRect();
        const dx = scroll.scrollLeft - host.left;
        const dy = scroll.scrollTop - host.top;
        const boxes = new Map<string, ArrowBox>();
        scroll.querySelectorAll<HTMLElement>("tr[data-task-id]").forEach((tr) => {
            const cells = tr.querySelectorAll<HTMLElement>("td[data-in-range]");
            if (!cells.length) return;
            const first = cells[0].getBoundingClientRect();
            const last = cells[cells.length - 1].getBoundingClientRect();
            boxes.set(tr.dataset["taskId"] ?? "", {
                left: first.left + dx,
                right: last.right + dx,
                top: first.top + dy,
                bottom: first.bottom + dy,
            });
        });
        const byId = this.#taskById();
        const paths: { from: string; to: string; kind: DependencyKind; d: string }[] = [];
        for (const [id, to] of boxes) {
            for (const dep of byId.get(id)?.dependsOn ?? []) {
                const predecessorId = typeof dep === "string" ? dep : dep.id;
                const from = boxes.get(predecessorId);
                if (!from) continue;
                const kind: DependencyKind =
                    (typeof dep === "string" ? undefined : dep.type) ?? "e2s";
                paths.push({
                    from: predecessorId,
                    to: id,
                    kind,
                    d: dependencyPath(kind, from, to),
                });
            }
        }
        if (!paths.length) return;
        const NS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("class", "gantt-chart-dependency-arrows");
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("focusable", "false");
        svg.setAttribute("width", String(scroll.scrollWidth));
        svg.setAttribute("height", String(scroll.scrollHeight));
        svg.setAttribute("style", "position:absolute;left:0;top:0;pointer-events:none");
        const headId = `${this.#baseId}-arrowhead`;
        const defs = document.createElementNS(NS, "defs");
        const marker = document.createElementNS(NS, "marker");
        for (const [name, value] of Object.entries({
            id: headId,
            markerWidth: "6",
            markerHeight: "6",
            refX: "6",
            refY: "3",
            orient: "auto",
            markerUnits: "userSpaceOnUse",
        }))
            marker.setAttribute(name, value);
        const head = document.createElementNS(NS, "path");
        head.setAttribute("d", "M0 0L6 3L0 6z");
        head.setAttribute("fill", "currentColor");
        marker.appendChild(head);
        defs.appendChild(marker);
        svg.appendChild(defs);
        for (const p of paths) {
            const path = document.createElementNS(NS, "path");
            path.setAttribute("class", "gantt-chart-dependency-arrow");
            path.setAttribute("data-from", p.from);
            path.setAttribute("data-to", p.to);
            path.setAttribute("data-dependency-type", p.kind);
            path.setAttribute("d", p.d);
            path.setAttribute("fill", "none");
            path.setAttribute("stroke", "currentColor");
            path.setAttribute("stroke-width", "1.5");
            path.setAttribute("marker-end", `url(#${headId})`);
            svg.appendChild(path);
        }
        scroll.appendChild(svg);
    }
}
