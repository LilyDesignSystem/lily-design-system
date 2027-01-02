import { LilyValue } from "./live-value";
import {
    AfterViewChecked,
    AfterViewInit,
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    DestroyRef,
    Injector,
    afterNextRender,
    ElementRef,
    computed,
    effect,
    inject,
    input,
    model,
    output,
    signal,
    viewChild,
} from "@angular/core";
import {
    GanttTable,
    GanttTableTD,
    GanttTableTH,
    GanttTableTbody,
    GanttTableThead,
    GanttTableTr,
    Mark,
    SearchInput,
} from "@lilydesignsystem/angular-headless";
import {
    DateTimePicker,
    addDays,
    parseIsoDate,
    toEpochDay,
    type DateTimePickerLabels,
} from "@lilydesignsystem/angular-date-time-picker";
import {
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
    rangesOverlap as overlaps,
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
    type FieldDef,
    type ResolvedField,
} from "./typed-fields";

/**
 * A typed field a task carries (an owner, a status, an estimate), shown as a column between the task name and the timeline and
 * read from `task.values[id]`. A bundle of display, sort and export defaults from the data grid's cell types.
 */
export type GanttField = FieldDef;

/** What `exportHandler` and the `exportFile` output receive. Return `false` from `exportHandler` to take over the download. */
export type GanttExport = { format: ExportFormat; filename: string; taskCount: number; blob: Blob };

/** What the `fieldEdit` output carries. */
export type GanttFieldEdit = { taskId: string; fieldId: string; value: unknown; previous: unknown };

// Re-exported so `index.ts` (and this package's own spec) can import
// the reused civil-date arithmetic directly from this module, matching
// how `compareISO`/`endOfMonth`/`generateColumns`/`flattenTasks`/
// `effectiveRange` (ported here, not reused) are exported below.
export { addDays };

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
 */
export type GanttLabels = {
    /** Header for the leading task-label column; an empty header cell otherwise. */
    taskColumnHeader?: string;
    columnLabel?: (start: string, end: string, timeUnit: GanttTimeUnit) => string;
    /** Carried for API parity with the Svelte reference; unused there too. */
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
};

type RenderItem =
    | { kind: "spacer"; height: number; key: string }
    | { kind: "row"; row: GanttFlatRow; index: number; key: string };

/** Payload of the `taskChange` output. */
export type GanttTaskChangeEvent = {
    taskId: string;
    start: string;
    end: string;
    /** Present only when the edit region's progress field is shown. */
    percentComplete?: number;
};

// The chart's layout rules (civil dates, columns, hierarchy, search, column flags, zoom, moves, windowing) are in
// gantt-chart-layout.ts, shared with the other catalogs.

export type GanttColumn = LayoutColumn;
export type GanttFlatRow = LayoutRow<GanttTask>;

export {
    compareISO,
    effectiveRange,
    effectiveRanges,
    endOfMonth,
    flattenTasks,
    generateColumns,
} from "./gantt-chart-layout";

let uid = 0;
/** Stable per-instance id prefix; SSR-safe (no Math.random / Date.now). */
export function nextGanttChartId(): string {
    uid += 1;
    return `gantt-chart-${uid}`;
}

/** A field, or a task's dates (no `fieldId`), and what it says when its save failed with no editor open. */
type SaveAt = { taskId: string; fieldId: string | null; header: string; error?: string };

/**
 * GanttChart — a headless, interactive Gantt chart.
 *
 * Composes `@lilydesignsystem/angular-headless`'s `GanttTable` family
 * (a real npm dependency, unmodified) for the grid's own markup, and
 * the sibling helper `@lilydesignsystem/angular-date-time-picker` —
 * used twice per edit session, for a task's start and end date — as
 * the keyboard-accessible editing surface (Syncfusion's own
 * accessibility documentation: no keyboard shortcut exists for
 * dragging a bar; a typed-field edit surface is the accessible path).
 * Pointer drag-to-resize/reschedule is supplementary. See
 * `spec/index.md` for the full contract.
 */
@Component({
    selector: "lily-gantt-chart",
    standalone: true,
    imports: [
        LilyValue,
        DateTimePicker,
        GanttTable,
        GanttTableTD,
        GanttTableTH,
        GanttTableTbody,
        GanttTableThead,
        GanttTableTr,
        Mark,
        SearchInput,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div
      #rootEl
      class="gantt-chart {{ className() }}"
      [attr.data-readonly]="readonly() ? '' : null"
    >
      @if (labels().search; as searchLabel) {
        <lily-search-input className="gantt-chart-search" [label]="searchLabel" [value]="search()" (valueChange)="search.set($event)" (keydown)="onSearchKeydown($event)" />
      }
      @if (parentIds().length > 0 && (labels().expandAll || labels().collapseAll)) {
        <div class="gantt-chart-collapse-all" role="group" [attr.aria-label]="label()">
          @if (labels().expandAll; as expandAll) {
            <button type="button" class="gantt-chart-expand-all-button" [disabled]="collapsedTaskIds().length === 0" (click)="setAllCollapsed(false)">{{ expandAll }}</button>
          }
          @if (labels().collapseAll; as collapseAll) {
            <button type="button" class="gantt-chart-collapse-all-button" [disabled]="allParentsCollapsed()" (click)="setAllCollapsed(true)">{{ collapseAll }}</button>
          }
        </div>
      }
      @if (hasExportButtons()) {
        <div class="gantt-chart-export" role="group" [attr.aria-label]="labels().export ?? null">
          @if (labels().copy; as copy) {
            <button type="button" class="gantt-chart-export-button" data-gantt-export-format="copy" [disabled]="exportRows().length === 0" (click)="runExport('copy')">{{ copy }}</button>
          }
          @if (labels().exportCsv; as csv) {
            <button type="button" class="gantt-chart-export-button" data-gantt-export-format="csv" [disabled]="exportRows().length === 0" (click)="runExport('csv')">{{ csv }}</button>
          }
          @if (labels().exportTsv; as tsv) {
            <button type="button" class="gantt-chart-export-button" data-gantt-export-format="tsv" [disabled]="exportRows().length === 0" (click)="runExport('tsv')">{{ tsv }}</button>
          }
          @if (labels().exportExcel; as excel) {
            <button type="button" class="gantt-chart-export-button" data-gantt-export-format="xlsx" [disabled]="exportRows().length === 0" (click)="runExport('xlsx')">{{ excel }}</button>
          }
        </div>
      }
      @if (labels().zoomIn || labels().zoomOut) {
        <div class="gantt-chart-zoom" role="group" [attr.aria-label]="label()">
          @if (labels().zoomOut; as zoomOut) {
            <button
              type="button"
              class="gantt-chart-zoom-out-button"
              [attr.aria-label]="zoomOut"
              [disabled]="zoomIndex() <= 0"
              (click)="zoom(-1)"
            >−</button>
          }
          @if (labels().zoomIn; as zoomIn) {
            <button
              type="button"
              class="gantt-chart-zoom-in-button"
              [attr.aria-label]="zoomIn"
              [disabled]="zoomIndex() >= ZOOM_ORDER.length - 1"
              (click)="zoom(1)"
            >+</button>
          }
        </div>
      }
      <!-- The scroll area is structural: a virtualized chart renders only the rows in view inside it. -->
      <div
        #scrollEl
        [class]="virtualize() ? 'gantt-chart-scroll' : 'gantt-chart-body'"
        [style.height.px]="virtualize()?.height ?? null"
        [style.overflow]="virtualize() ? 'auto' : null"
        [style.position]="dependencyArrows() ? 'relative' : null"
        (scroll)="onScroll($event)"
      >
      <lily-gantt-table
        [label]="label()"
        data-consumer-keys="true"
        (keydown)="onGridKeydown($event)"
        (focusin)="onGridFocusin($event)"
        (click)="onGridClick($event)"
      >
        @if (caption()) {
          <!-- GanttTable has no "caption" input (Angular headless
               deviation from the Svelte contract); a <caption> element
               is valid projected content as the table's first child,
               so this needs no headless-component change. -->
          <caption class="gantt-chart-caption">{{ caption() }}</caption>
        }
        <thead lily-gantt-table-thead>
          <tr lily-gantt-table-tr>
            <th lily-gantt-table-th scope="col">{{ labels().taskColumnHeader ?? "" }}</th>
            @for (f of resolvedFields(); track f.id) {
              <th lily-gantt-table-th scope="col" [attr.data-field]="f.id">{{ f.header }}</th>
            }
            @for (column of columns(); track column.start; let headIndex = $index) {
              @let colToday = todayColumns()[headIndex];
              @let colMarkers = markersAt(headIndex);
              <th
                lily-gantt-table-th
                scope="col"
                [attr.data-today]="colToday ? '' : null"
                [attr.data-non-working]="nonWorkingColumns()[headIndex] ? '' : null"
                [attr.data-weekend]="weekendColumns()[headIndex] ? '' : null"
                [attr.data-unavailable]="unavailableKindsOf(headIndex)"
                [attr.data-partly-unavailable]="partlyUnavailableKindsOf(headIndex)"
                [attr.data-marker]="markerKinds(colMarkers)"
              >
                {{ labels().columnLabel?.(column.start, column.end, timeUnit()) ?? column.start }}
                @for (marker of colMarkers; track marker.date + (marker.kind ?? "")) {
                  @if (marker.label) {
                    <span class="gantt-chart-marker-label">{{ marker.label }}</span>
                  }
                }
                @for (item of unavailableByColumn()[headIndex].items; track item.start + (item.end ?? "") + (item.kind ?? "") + (item.label ?? "")) {
                  @if (item.label) {
                    <span class="gantt-chart-unavailable-label">{{ item.label }}</span>
                  }
                }
              </th>
            }
          </tr>
        </thead>
        <tbody lily-gantt-table-tbody>
          @for (item of renderItems(); track item.key) {
            @if (item.kind === "spacer") {
              <tr class="gantt-chart-spacer" aria-hidden="true" [style.height.px]="item.height"><td [attr.colspan]="columns().length + 1 + resolvedFields().length"></td></tr>
            } @else {
            @let row = item.row;
            @let rowIndex = item.index;
            @let rowRange = rangeFor(row.task, row.hasChildren);
            @let deps = predecessorLabels(row.task);
            @let hasDeps = deps.length > 0 && !!labels().dependencySummary;
            <tr
              lily-gantt-table-tr
              [attr.data-task-type]="row.task.type ?? null"
              [attr.data-critical]="row.task.critical ? '' : null"
              [attr.data-slack]="row.task.slack ?? null"
              [attr.data-task-id]="row.task.id"
              [attr.aria-busy]="savingDates(row.task.id) ? 'true' : null"
              [attr.aria-rowindex]="virtualize() ? rowIndex + 2 : null"
              [attr.data-unscheduled]="!row.hasChildren && (!row.task.start || !row.task.end) ? '' : null"
              [attr.aria-selected]="selectedTaskId() === row.task.id ? 'true' : null"
              [attr.data-selected]="selectedTaskId() === row.task.id ? '' : null"
            >
              <!-- Depth is data for the consumer's CSS (indentation), never an inline style. -->
              <th lily-gantt-table-th scope="row" [attr.data-depth]="row.depth">
                @if (row.hasChildren && labels().collapseButton) {
                  <button
                    type="button"
                    class="gantt-chart-collapse-button"
                    [attr.aria-expanded]="!collapsedIds().has(row.task.id)"
                    [attr.aria-label]="labels().collapseButton!(row.task, collapsedIds().has(row.task.id))"
                    (click)="toggleCollapse(row.task.id)"
                  >{{ collapsedIds().has(row.task.id) ? "▸" : "▾" }}</button>
                }
                @if (searching()) {
                  @for (part of titleSegments(row.task); track $index) {
                    @if (part.match) {<lily-mark className="gantt-chart-match">{{ part.text }}</lily-mark>} @else {{{ part.text }}}
                  }
                } @else {{{ taskLabel()(row.task) }}}
                @if (changeError(row.task.id) && editingTaskId() !== row.task.id) {
                  <span class="gantt-chart-field-error">{{ changeError(row.task.id) }}</span>
                }
                @if (row.task.critical && labels().criticalLabel) {
                  <span class="gantt-chart-critical-label">{{ labels().criticalLabel }}</span>
                }
                @if (hasDeps) {
                  <span [id]="dependencyId(row.task.id)" class="gantt-chart-dependency-summary" hidden>{{
                    labels().dependencySummary!(deps)
                  }}</span>
                }
                @if (row.task.baseline && labels().baselineSummary) {
                  <span [id]="baselineId(row.task.id)" class="gantt-chart-baseline-summary" hidden>{{
                    baselineText(row.task, rowRange.end)
                  }}</span>
                }
              </th>
              @for (f of resolvedFields(); track f.id) {
                @let text = fieldText(f, row.task);
                @let editable = isFieldEditable(f);
                <td lily-gantt-table-td [attr.data-field]="f.id" [attr.aria-busy]="isAt(saving(), row.task.id, f.id) ? 'true' : null" [attr.data-type]="f.type ?? 'text'" [attr.data-align]="f.align ?? null">
                  @if (editingField(); as ed) {
                    @if (ed.taskId === row.task.id && ed.fieldId === f.id) {
                      @if (kindOf(f) === "select" || kindOf(f) === "radio") {
                        <select
                          class="gantt-chart-field-editor"
                          [attr.aria-label]="f.editLabel ?? f.header"
                          [attr.aria-invalid]="ed.invalid ? 'true' : null"
                          [attr.aria-describedby]="ed.error ? fieldErrorId(row.task.id, f.id) : null"
                          [value]="editorValue(ed.draft)"
                          [attr.aria-disabled]="saving() ? 'true' : null"
                          (change)="onFieldEditorSelectChange($event)"
                          (keydown)="onFieldEditorKeydown($event)"
                          (blur)="press.left(leaveField)"
                        >
                          <option value=""></option>
                          @for (option of f.options ?? []; track option.id) {
                            <option [value]="option.id" [disabled]="option.disabled ?? false" [selected]="option.id === editorValue(ed.draft)">{{ option.label }}</option>
                          }
                        </select>
                      } @else {
                        <input
                          class="gantt-chart-field-editor"
                          [attr.aria-label]="f.editLabel ?? f.header"
                          [attr.aria-invalid]="ed.invalid ? 'true' : null"
                          [attr.aria-describedby]="ed.error ? fieldErrorId(row.task.id, f.id) : null"
                          [type]="kindOf(f) === 'number' ? 'number' : kindOf(f) === 'date' ? 'date' : kindOf(f) === 'time' ? 'time' : 'text'"
                          [attr.inputmode]="kindOf(f) === 'number' ? 'decimal' : null"
                          [lilyValue]="editorValue(ed.draft)"
                          [readOnly]="!!saving()"
                          (input)="onFieldEditorInput($event)"
                          (keydown)="onFieldEditorKeydown($event)"
                          (blur)="press.left(leaveField)"
                        />
                      }
                    } @else if (editable) {
                      <span [id]="fieldNameId(row.task.id, f.id)" hidden>{{ f.header }}</span>
                      <button type="button" class="gantt-chart-field-button" [id]="fieldValueId(row.task.id, f.id)" tabindex="-1" [attr.aria-labelledby]="fieldNameId(row.task.id, f.id) + ' ' + fieldValueId(row.task.id, f.id)" (click)="startFieldEdit(row.task, f)">{{ text }}</button>
                    } @else {
                      {{ text }}
                    }
                  } @else if (editable) {
                    <span [id]="fieldNameId(row.task.id, f.id)" hidden>{{ f.header }}</span>
                    <button type="button" class="gantt-chart-field-button" [id]="fieldValueId(row.task.id, f.id)" tabindex="-1" [attr.aria-labelledby]="fieldNameId(row.task.id, f.id) + ' ' + fieldValueId(row.task.id, f.id)" (click)="startFieldEdit(row.task, f)">{{ text }}</button>
                  } @else {
                    {{ text }}
                  }
                  @if (fieldError(row.task.id, f.id); as error) {
                    <span class="gantt-chart-field-error" [id]="fieldErrorId(row.task.id, f.id)">{{ error }}</span>
                  }
                </td>
              }
              @for (column of columns(); track column.start; let colIndex = $index) {
                @let inRange = !!rowRange.start && !!rowRange.end && rangesOverlap(column.start, column.end, rowRange.start, rowRange.end);
                @let isMilestone = inRange && rowRange.start === rowRange.end;
                @let colToday = todayColumns()[colIndex];
                @let isLeadingCell = inRange && rangesOverlap(column.start, column.end, rowRange.start, rowRange.start);
                <td
                  lily-gantt-table-td
                  [attr.data-row]="rowIndex"
                  [attr.data-col]="colIndex"
                  [attr.tabindex]="isFocused(rowIndex, colIndex) ? 0 : -1"
                  [attr.data-in-range]="inRange ? '' : null"
                  [attr.data-milestone]="isMilestone ? '' : null"
                  [attr.data-today]="colToday ? '' : null"
                  [attr.data-non-working]="nonWorkingColumns()[colIndex] ? '' : null"
                  [attr.data-weekend]="weekendColumns()[colIndex] ? '' : null"
                  [attr.data-unavailable]="unavailableKindsOf(colIndex)"
                  [attr.data-partly-unavailable]="partlyUnavailableKindsOf(colIndex)"
                  [attr.data-marker]="markersAt(colIndex).length ? '' : null"
                  [attr.aria-describedby]="describedBy(row.task, deps.length > 0)"
                  [attr.data-baseline]="hasBaseline(row.task, column) ? '' : null"
                  (dragover)="onCellDragOver($event)"
                  (drop)="onCellDrop(column, $event)"
                >
                  @if (isLeadingCell) {
                    <span
                      class="gantt-chart-bar"
                      [attr.data-percent-complete]="row.task.percentComplete ?? null"
                      [attr.draggable]="!row.hasChildren && !readonly() ? 'true' : null"
                      (dragstart)="onBarDragStart(row.task, $event)"
                    >@if (!row.hasChildren && !readonly()) {<span
                        class="gantt-chart-bar-handle gantt-chart-bar-handle-start"
                        draggable="true"
                        aria-hidden="true"
                        (dragstart)="onHandleDragStart(row.task, 'start', $event)"
                      ></span>}</span>
                  }
                  @if (!row.hasChildren && !readonly() && inRange && rangesOverlap(column.start, column.end, rowRange.end, rowRange.end)) {
                    <span
                      class="gantt-chart-bar-handle gantt-chart-bar-handle-end"
                      draggable="true"
                      aria-hidden="true"
                      (dragstart)="onHandleDragStart(row.task, 'end', $event)"
                    ></span>
                  }
                </td>
              }
            </tr>
            @if (editingTaskId() === row.task.id && canEdit()) {
              <tr class="gantt-chart-edit-row">
                <td [attr.colspan]="columns().length + 1 + resolvedFields().length" (keydown)="onEditKeydown($event)">
                  <lily-date-time-picker
                    [label]="labels().startLabel ?? ''"
                    [labels]="labels().dateTimePickerLabels!"
                    mode="date"
                    [(value)]="editStart"
                  />
                  <lily-date-time-picker
                    [label]="labels().endLabel ?? ''"
                    [labels]="labels().dateTimePickerLabels!"
                    mode="date"
                    [(value)]="editEnd"
                  />
                  @if (labels().percentLabel) {
                    <label class="gantt-chart-percent-label">
                      {{ labels().percentLabel }}
                      <input
                        class="gantt-chart-percent-input"
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        [lilyValue]="editPercent()"
                        (input)="editPercent.set($any($event.target).value)"
                      />
                    </label>
                  }
                  <button
                    type="button"
                    class="gantt-chart-save-button"
                    [disabled]="!editStart() || !editEnd()"
                    [attr.aria-disabled]="savingDates(row.task.id) ? 'true' : null"
                    [attr.aria-describedby]="changeError(row.task.id) ? changeErrorId : null"
                    (click)="saveEdit(row.task)"
                  >{{ labels().saveLabel ?? "" }}</button>
                  <button
                    type="button"
                    class="gantt-chart-cancel-button"
                    (click)="cancelEdit()"
                  >{{ labels().cancelLabel ?? "" }}</button>
                  @if (changeError(row.task.id)) {
                    <span class="gantt-chart-field-error" [id]="changeErrorId">{{ changeError(row.task.id) }}</span>
                  }
                </td>
              </tr>
            }
            }
          }
        </tbody>
      </lily-gantt-table>
      @if (dependencyArrows() && arrows().length) {
        <svg
          class="gantt-chart-dependency-arrows"
          aria-hidden="true"
          focusable="false"
          [attr.width]="overlaySize().width"
          [attr.height]="overlaySize().height"
          style="position:absolute;left:0;top:0;pointer-events:none"
        >
          <defs>
            <marker [attr.id]="arrowHeadId" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L6 3L0 6z" fill="currentColor" /></marker>
          </defs>
          @for (arrow of arrows(); track arrow.key) {
            <path
              class="gantt-chart-dependency-arrow"
              [attr.data-from]="arrow.from"
              [attr.data-to]="arrow.to"
              [attr.data-dependency-type]="arrow.kind"
              [attr.d]="arrow.d"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              [attr.marker-end]="'url(#' + arrowHeadId + ')'"
            />
          }
        </svg>
      }
      </div>

      <p class="gantt-chart-status" aria-live="polite">{{ statusMessage() }}</p>
    </div>
  `,
})
export class GanttChart implements AfterViewInit, AfterViewChecked {
    /** Accessible name for the chart, passed through to GanttTable. */
    readonly label = input.required<string>();
    /** Optional visible caption. See the `<caption>`-projection note in the template. */
    readonly caption = input<string>("");
    /** The chart's own overall time range. */
    readonly range = input.required<{ start: string; end: string }>();
    /** Task data. */
    readonly tasks = input.required<GanttTask[]>();
    /** Column granularity. A static rendering choice, not an interactive zoom control. */
    /** Column granularity. Two-way bindable: the zoom buttons (shown when `labels.zoomIn` / `labels.zoomOut` name them) step it month ↔ week ↔ day. */
    readonly timeUnit = model<GanttTimeUnit>("day");
    /** The selected task's id. Two-way bindable. A click on a task's row or the `s` key on it selects (again deselects); `aria-selected`, `data-selected`. */
    readonly selectedTaskId = model<string | undefined>(undefined);
    /** Extra attributes on each task's row (for example `data-team`); merged after Lily's own. */
    readonly taskAttrs = input<((task: GanttTask) => Record<string, string>) | undefined>(
        undefined,
    );
    /** ISO date marking "today"; never computed internally (stays SSR-safe). */
    readonly today = input<string>("");
    /** Dated markers; each marks the column that contains its date with `data-marker`. */
    readonly markers = input<GanttMarker[]>([]);
    /** Consumer's own working calendar; a column is `data-non-working` when every day in it is non-working. */
    readonly isNonWorking = input<((isoDate: string) => boolean) | undefined>(undefined);
    /** Weekdays to shade (0 = Sunday … 6 = Saturday), for example `[0, 6]` or `[5, 6]`. Never defaulted: the weekend is the consumer's locale. Marks day columns `data-weekend` on the header and every cell; week and month columns are not marked. Shading itself is CSS. */
    readonly weekends = input<number[] | undefined>(undefined);
    /** Days nobody works — holidays, time off, closures — as dated ranges `{ start, end?, kind?, label? }` (`end` defaults to `start`). A column every day of which is covered gets `data-unavailable="<kinds>"` (the entries' `kind`s, `unavailable` when none) on the header and every cell; a column only partly covered gets `data-partly-unavailable` instead. A `label` is rendered as text in the header (`.gantt-chart-unavailable-label`), so the day is never colour-only. Shading and stripes are CSS. */
    readonly unavailable = input<Unavailable[] | undefined>(undefined);
    /** Search: shows only the tasks whose text contains every word of it (any order, ignoring case and diacritics), plus their ancestors so the hierarchy stays readable; matches are wrapped in `<mark class="gantt-chart-match">`. While searching, collapsed parents show the matches under them. Escape in the field clears it. Two-way bindable: `[(search)]`. */
    readonly search = model<string>("");
    /** Hides tasks for which it returns false (a status, owner or date filter). Combines with `search`; like a search match, a passing task keeps its ancestors. */
    readonly filter = input<((task: GanttTask) => boolean) | undefined>(undefined);
    /** Orders tasks among their siblings (stable; the hierarchy itself is kept: a child stays under its parent). Without it tasks keep the order of `tasks`. */
    readonly compare = input<((a: GanttTask, b: GanttTask) => number) | undefined>(undefined);
    /** The text `search` looks in. Defaults to the task's label and every field's text. */
    readonly searchText = input<((task: GanttTask) => string) | undefined>(undefined);
    /** Draw an arrow from each predecessor's bar to its dependent task's, by the dependency's type. An `aria-hidden` SVG overlay measured from the rendered cells; the dependencies stay available as text through `labels.dependencySummary`. Drawn only between rendered rows. */
    readonly dependencyArrows = input<boolean>(false);
    /** Suppress editing, drag and the edit region; navigation and collapse still work. */
    readonly readonly = input<boolean>(false);
    /** Resolves a task to its display label. Defaults to `task.label`. */
    readonly taskLabel = input<(task: GanttTask) => string>((task: GanttTask) => task.label);
    /** User-facing strings. See GanttLabels — presence gates each control. */
    readonly labels = input<GanttLabels>({});
    /** Typed fields: a column per field between the task name and the timeline, read from `task.values`. Editable types edit in place (click the value, or F2 on the task's row for the first editable field; Tab moves to the next) when `editableFields` is on. */
    readonly fields = input<GanttField[] | undefined>(undefined);
    /** Locale for number and date fields. Never defaulted. */
    readonly locale = input<string | undefined>(undefined);
    /** Turns field editing on (and not `readonly`). It stands in for "a `fieldEdit` listener is attached", which an Angular output cannot report. */
    readonly editableFields = input<boolean>(false);
    /**
     * Called with each accepted field edit, after the `fieldEdit` output, for a save that can fail. Return a promise: the field is
     * `aria-busy` and its editor stays open until it settles, and one that rejects keeps the draft and says so. Reject with text to
     * give the person your own reason. Setting it turns field editing on, as `editableFields` does.
     */
    readonly fieldEditHandler = input<((edit: GanttFieldEdit) => unknown) | undefined>(undefined);
    /**
     * Called after the `taskChange` output with a task's new dates (and progress), by pointer, keyboard or the edit region. An
     * output cannot be waited for, so return a promise here when the save can fail: the task is `aria-busy` and the edit region
     * stays open until it settles, and one that rejects says so, with `labels.savingEdit` and `labels.saveFailed` naming the
     * change by your Start, End or progress labels. Reject with text to give the person your own reason.
     */
    readonly taskChangeHandler = input<((change: GanttTaskChangeEvent) => unknown) | undefined>(
        undefined,
    );
    /** The file name without its extension. Default `"gantt-chart"`. */
    readonly exportFilename = input<string>("gantt-chart");
    /** What an export holds: `"all"` (default) is every task; `"visible"` leaves out the tasks under a collapsed parent. */
    readonly exportScope = input<"all" | "visible">("all");
    /** Called before the download with the finished file. Return `false` to skip the built-in download. */
    readonly exportHandler = input<((file: GanttExport) => boolean | void) | undefined>(undefined);
    /** Called before a copy puts text on the clipboard. Return `false` to take over (nothing is copied). The `copy` output fires first. */
    readonly copyHandler = input<
        ((copy: { text: string; rowCount: number }) => boolean | void) | undefined
    >(undefined);
    /** Renders only the task rows in view (windowing). The chart gets a scroll area of `height` px; every row is assumed `rowHeight` px tall. */
    readonly virtualize = input<
        { rowHeight: number; height: number; overscan?: number } | undefined
    >(undefined);
    /** Extra CSS class on the root. */
    readonly className = input<string>("");

    /** Fires after a task's start/end changes, by pointer or by the edit region. */
    readonly taskChange = output<GanttTaskChangeEvent>();
    /** Fires when selection changes: the task id, or `undefined` when it clears. */
    readonly taskSelect = output<string | undefined>();
    /** Fires with each accepted field edit. The consumer updates `tasks`. */
    readonly fieldEdit = output<GanttFieldEdit>();
    /** Fires with an export file, before it is saved. */
    readonly exportFile = output<GanttExport>();
    readonly copy = output<{ text: string; rowCount: number }>();

    private readonly baseId = nextGanttChartId();
    protected dependencyId(taskId: string): string {
        return `${this.baseId}-deps-${taskId}`;
    }

    private readonly rootRef = viewChild.required<ElementRef<HTMLDivElement>>("rootEl");
    /** A press on another control of this component leaves the editor; the edit is saved once its click has arrived (P89-T1c). */
    protected readonly press = createEditPress();
    protected readonly leaveField = () => this.commitFieldEdit();
    private readonly pressWatch = effect((onCleanup) =>
        onCleanup(this.press.watch(this.rootRef().nativeElement)),
    );
    private readonly scrollRef = viewChild<ElementRef<HTMLDivElement>>("scrollEl");
    private readonly cdr = inject(ChangeDetectorRef);
    private readonly injector = inject(Injector);
    private readonly destroyRef = inject(DestroyRef);

    protected readonly statusMessage = signal("");
    /** Ids of collapsed parent tasks. Two-way bindable: `[(collapsedTaskIds)]`; the collapse buttons, `labels.expandAll` and `labels.collapseAll` change it. */
    readonly collapsedTaskIds = model<string[]>([]);
    protected readonly collapsedIds = computed(() => new Set(this.collapsedTaskIds()));
    protected readonly focusedRow = signal(0);
    protected readonly focusedCol = signal(0);

    protected readonly editingTaskId = signal<string | null>(null);
    protected readonly editStart = signal("");
    protected readonly editEnd = signal("");
    protected readonly editPercent = signal("");

    private draggingTaskId: string | null = null;

    protected readonly columns = computed(() => generateColumns(this.range(), this.timeUnit()));
    protected readonly searching = computed(() => this.search().trim() !== "");
    /** The tasks the search matches, found once per query / task change. */
    private readonly matchedIds = computed(() => {
        const text =
            this.searchText() ??
            ((task: GanttTask) =>
                [
                    this.taskLabel()(task),
                    ...this.resolvedFields().map((f) => fieldTextOf(f, task.values)),
                ].join(" "));
        return matchedTaskIds(this.tasks(), { filter: this.filter(), search: this.search(), text });
    });
    /** Matches plus their ancestors, so a match is never shown without its context. */
    private readonly shownIds = computed(() => {
        const matched = this.matchedIds();
        return matched ? withAncestors(matched, this.taskById()) : null;
    });
    // Searching ignores collapse (a match under a collapsed parent must be findable); clearing the search restores it.
    protected readonly orderedTasks = computed(() => orderTasks(this.tasks(), this.compare()));
    protected readonly rows = computed(() =>
        visibleRows(this.orderedTasks(), this.collapsedIds(), this.shownIds()),
    );
    private readonly ranges = computed(() => effectiveRanges(this.tasks()));
    private readonly taskById = computed(() => new Map(this.tasks().map((t) => [t.id, t])));
    // Markers, today and non-working per column, found once per change rather than once per cell per render.
    private readonly markersByColumn = computed(() =>
        columnMarkers(this.columns(), this.markers()),
    );
    protected markersAt(colIndex: number): GanttMarker[] {
        return this.markersByColumn()[colIndex] ?? [];
    }
    protected readonly todayColumns = computed(() =>
        columnsHoldingToday(this.columns(), this.today()),
    );
    protected readonly nonWorkingColumns = computed(() =>
        nonWorkingColumns(this.columns(), this.isNonWorking()),
    );
    protected readonly weekendColumns = computed(() =>
        columnsOnWeekends(this.columns(), this.weekends()),
    );

    // What `unavailable` holds per column, found once per `unavailable` / `columns` change.
    protected readonly unavailableByColumn = computed(() =>
        this.columns().map((column) => unavailableIn(this.unavailable(), column.start, column.end)),
    );
    protected unavailableKindsOf(index: number): string | null {
        const u = this.unavailableByColumn()[index];
        return u && u.all ? (unavailableKinds(u.items) ?? null) : null;
    }
    protected partlyUnavailableKindsOf(index: number): string | null {
        const u = this.unavailableByColumn()[index];
        return u && !u.all && u.items.length ? (unavailableKinds(u.items) ?? null) : null;
    }

    // Dependency arrows: an aria-hidden overlay measured from the rendered cells.
    protected readonly arrows = signal<
        { key: string; from: string; to: string; kind: string; d: string }[]
    >([]);
    protected readonly overlaySize = signal({ width: 0, height: 0 });
    protected readonly arrowHeadId = `${this.baseId}-arrowhead`;
    private arrowObserver: ResizeObserver | undefined;

    private measureArrows(): void {
        const el = this.scrollRef()?.nativeElement;
        if (!this.dependencyArrows() || !el) {
            if (this.arrows().length) this.arrows.set([]);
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
            boxes.set(tr.dataset["taskId"] ?? "", {
                left: first.left + dx,
                right: last.right + dx,
                top: first.top + dy,
                bottom: first.bottom + dy,
            });
        });
        const next: { key: string; from: string; to: string; kind: string; d: string }[] = [];
        for (const [id, to] of boxes) {
            for (const dep of this.taskById().get(id)?.dependsOn ?? []) {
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
        if (JSON.stringify(this.arrows()) !== JSON.stringify(next)) this.arrows.set(next);
        const size = this.overlaySize();
        if (size.width !== el.scrollWidth || size.height !== el.scrollHeight)
            this.overlaySize.set({ width: el.scrollWidth, height: el.scrollHeight });
    }

    // The roving cursor, clamped to the cells that exist now: collapsing a parent
    // can remove the row it named, and the grid must never leave the tab order.
    protected readonly activeRow = computed(() =>
        Math.min(this.focusedRow(), this.rows().length - 1),
    );
    protected readonly activeCol = computed(() =>
        Math.min(this.focusedCol(), this.columns().length - 1),
    );

    /** Editing needs every label its controls show; an unnamed Save is worse than none. */
    protected readonly canEdit = computed(() => {
        const l = this.labels();
        return (
            !this.readonly() &&
            !!l.dateTimePickerLabels &&
            !!l.startLabel &&
            !!l.endLabel &&
            !!l.saveLabel &&
            !!l.cancelLabel
        );
    });

    /**
     * Angular's headless `GanttTable` (unlike the Svelte reference this
     * package ports) does not set `role="grid"` on its rendered
     * `<table>` — confirmed by reading GanttTable.ts; no `role`
     * attribute appears anywhere in it. `GanttTable` is on the
     * "do not modify" list for this port, so the WAI-ARIA APG Grid role
     * is applied here instead, once, right after the view renders — the
     * same plain-DOM-write approach `kanban-board` already uses for the
     * identical gap in `KanbanTable`. See spec/index.md §3 and
     * CHANGELOG.md.
     */
    /** `taskAttrs` has no template spread in Angular: the attributes are written onto each task's row after every check. */
    ngAfterViewChecked(): void {
        const table = this.rootRef().nativeElement.querySelector("table.gantt-table");
        if (table) {
            if (this.virtualize())
                table.setAttribute("aria-rowcount", String(this.rows().length + 1));
            else table.removeAttribute("aria-rowcount");
        }
        this.measureArrows();
        const attrs = this.taskAttrs();
        if (!attrs) return;
        const byId = new Map(this.tasks().map((t) => [t.id, t]));
        for (const el of this.rootRef().nativeElement.querySelectorAll<HTMLElement>(
            "tr[data-task-id]",
        )) {
            const task = byId.get(el.dataset["taskId"] ?? "");
            if (!task) continue;
            for (const [name, value] of Object.entries(attrs(task))) el.setAttribute(name, value);
        }
    }

    ngAfterViewInit(): void {
        this.rootRef()
            .nativeElement.querySelector("table.gantt-table")
            ?.setAttribute("role", "grid");
        // Re-measure when the table's own size changes (zoom, fonts, resize); ngAfterViewChecked covers re-renders.
        const table = this.scrollRef()?.nativeElement.querySelector("table");
        if (table && typeof ResizeObserver !== "undefined") {
            this.arrowObserver = new ResizeObserver(() => this.measureArrows());
            this.arrowObserver.observe(table);
            this.destroyRef.onDestroy(() => this.arrowObserver?.disconnect());
        }
    }

    protected rangeFor(task: GanttTask, hasChildren: boolean): { start: string; end: string } {
        return spanOf(task, hasChildren, this.ranges());
    }

    /** Exposed as a bound method so the template (which can only call
     * members of the component instance, not free module functions) can
     * call it directly. */
    protected rangesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
        return overlaps(aStart, aEnd, bStart, bEnd);
    }

    protected markerKinds(markers: GanttMarker[]): string | null {
        return markers.length ? markers.map((m) => m.kind ?? "marker").join(" ") : null;
    }

    protected isFocused(rowIndex: number, colIndex: number): boolean {
        return this.activeRow() === rowIndex && this.activeCol() === colIndex;
    }

    private announce(message: string | undefined): void {
        if (message) this.statusMessage.set(message);
    }

    protected titleSegments(task: GanttTask) {
        return highlightSegments(this.taskLabel()(task), this.search());
    }

    /** Announce how many tasks match after the search changes (not on the first run). */
    private searchAnnounced = false;
    private readonly searchAnnouncement = effect(() => {
        const query = this.search();
        const matched = this.matchedIds();
        if (!this.searchAnnounced) {
            this.searchAnnounced = true;
            return;
        }
        if (matched)
            this.announce(this.labels().searchAnnouncement?.(matched.size, this.tasks().length));
        else if (query === "")
            this.announce(
                this.labels().searchAnnouncement?.(this.tasks().length, this.tasks().length),
            );
    });

    /** Escape in the search field clears it. */
    protected onSearchKeydown(event: Event): void {
        const e = event as KeyboardEvent;
        if (e.key === "Escape" && this.search() !== "") {
            e.preventDefault();
            this.search.set("");
        }
    }

    // ---------------------------------------------------------------
    // Typed fields, inline editing, export
    // ---------------------------------------------------------------

    // Type defaults (format, compare, export value) resolved once per `fields` / `locale` change, never per task or keystroke.
    protected readonly resolvedFields = computed(() => resolveFields(this.fields(), this.locale()));
    private editsFields(): boolean {
        return this.editableFields() || !!this.fieldEditHandler();
    }
    protected isFieldEditable(f: GanttField): boolean {
        return this.editsFields() && !this.readonly() && isEditableField(f);
    }
    protected fieldText(f: ResolvedField, task: GanttTask): string {
        return fieldTextOf(f, task.values);
    }
    protected kindOf(f: GanttField): ReturnType<typeof editorKind> {
        return editorKind(f);
    }
    protected editorValue(draft: Draft): string {
        return String(draft ?? "");
    }
    protected fieldNameId(taskId: string, fieldId: string): string {
        return `${this.baseId}-fn-${taskId}-${fieldId}`;
    }
    protected fieldErrorId(taskId: string, fieldId: string): string {
        return `${this.baseId}-fe-${taskId}-${fieldId}`;
    }
    protected fieldValueId(taskId: string, fieldId: string): string {
        return `${this.baseId}-fv-${taskId}-${fieldId}`;
    }

    /** The field being edited, if any: the draft is the editor's text. */
    protected readonly editingField = signal<{
        taskId: string;
        fieldId: string;
        draft: Draft;
        invalid?: boolean;
        error?: string;
    } | null>(null);
    /** Accepted field edits, for Ctrl/Cmd+Z. The consumer owns the data, so an undo is reported through `fieldEdit` like any edit. */
    private history: EditHistory = EMPTY_HISTORY;

    /** Set when the component is destroyed, so the answer to a save no longer reaches it. */
    private gone = false;
    private readonly goneCleanup = inject(DestroyRef).onDestroy(() => (this.gone = true));
    // One save at a time, so its answer always has a field to go back to (P89-T1b).
    protected readonly saving = signal<SaveAt | null>(null);
    protected readonly saveError = signal<SaveAt | null>(null);

    protected isAt(
        at: { taskId: string; fieldId: string | null } | null,
        taskId: string,
        fieldId: string,
    ): boolean {
        return at?.taskId === taskId && at.fieldId === fieldId;
    }

    protected savingDates(taskId: string): boolean {
        const at = this.saving();
        return at?.taskId === taskId && at.fieldId === null;
    }

    /** What a task says when its dates or progress were not saved. */
    protected changeError(taskId: string): string | undefined {
        const at = this.saveError();
        return at?.taskId === taskId && at.fieldId === null ? at.error : undefined;
    }

    protected readonly changeErrorId = `${this.baseId}-change-error`;

    /** What a field says beside it when its save failed. */
    protected fieldError(taskId: string, fieldId: string): string | undefined {
        return [this.editingField(), this.saveError()].find((at) => this.isAt(at, taskId, fieldId))
            ?.error;
    }

    /** Whether an edit has to wait for the save under way; says which one it waits for. */
    private waitsForSave(): boolean {
        const at = this.saving();
        if (!at) return false;
        const task = this.taskById().get(at.taskId);
        if (task) this.announce(this.labels().savingEdit?.(this.taskLabel()(task), at.header));
        return true;
    }

    /** Says that a save failed, and keeps the words where the person can read them. */
    private refuse(
        task: GanttTask,
        header: string,
        reason: unknown,
        keep: (text: string) => void,
    ): void {
        const label = this.taskLabel()(task);
        const text = saveErrorText(reason, this.labels().saveFailed?.(label, header));
        keep(text);
        this.announce(
            text === reason ? (this.labels().editRefused?.(label, header, text) ?? text) : text,
        );
        warnMissingProp(
            "GanttChart",
            "labels.saveFailed",
            text,
            "A save failed and nothing says so.",
        );
    }

    /**
     * Reports an edit: `fieldEdit`, then `fieldEditHandler`. `saved` runs once the edit is certain, and then `after`, unless the
     * person has moved on from the editor while the save ran.
     */
    private report(
        task: GanttTask,
        f: ResolvedField,
        value: unknown,
        previous: unknown,
        saved: () => void,
        after?: () => void,
    ): void {
        const at = { taskId: task.id, fieldId: f.id };
        const edit = { ...at, value, previous };
        this.saveError.set(null);
        const save = (): unknown => {
            this.fieldEdit.emit(edit);
            return this.fieldEditHandler()?.(edit);
        };
        const certain = handOverEdit(save, {
            busy: (on) => this.saving.set(on ? { ...at, header: f.header } : null),
            // Cleared first, so the same failure twice is announced twice.
            waiting: () =>
                this.statusMessage.set(
                    this.labels().savingEdit?.(this.taskLabel()(task), f.header) ?? "",
                ),
            settle: (finish) => this.settle(".gantt-chart-field-editor", finish, after),
            saved,
            refused: (reason) =>
                this.refuse(task, f.header, reason, (text) => {
                    const current = this.editingField();
                    if (current && this.isAt(current, at.taskId, at.fieldId))
                        this.editingField.set({ ...current, error: text, invalid: true });
                    else this.saveError.set({ ...at, header: f.header, error: text });
                }),
        });
        if (certain) after?.();
    }

    /** What a settled save does: nothing once the component is gone, and `after` only if the person is still in the editor. */
    private settle(editor: string, finish: () => void, after?: () => void): void {
        if (this.gone) return;
        const inEditor =
            this.rootRef().nativeElement.querySelector(editor) === document.activeElement;
        finish();
        if (inEditor && !this.editingField()) after?.();
    }

    protected startFieldEdit(task: GanttTask, f: ResolvedField): void {
        if (!this.isFieldEditable(f) || this.waitsForSave()) return;
        this.saveError.set(null);
        this.editingTaskId.set(null);
        this.editingField.set({ taskId: task.id, fieldId: f.id, draft: draftOf(f, task.values) });
        this.cdr.detectChanges();
        this.afterRender(() => {
            const editor = this.rootRef().nativeElement.querySelector<HTMLInputElement>(
                ".gantt-chart-field-editor",
            );
            editor?.focus({ preventScroll: true });
            if (
                editor &&
                "select" in editor &&
                editor.type !== "number" &&
                editor.type !== "date" &&
                editor.type !== "time"
            )
                editor.select();
        });
    }

    /** Accept the edit and go back to the cell. */
    private commitAndFocus(): void {
        this.commitFieldEdit(() => this.focusActiveCell());
    }

    /** Tab: open the next field once the consumer's data is back in the inputs, so it starts from what the save left. */
    private openNext(taskId: string, next: ResolvedField): void {
        this.afterRender(() => {
            const task = this.taskById().get(taskId);
            if (task) this.startFieldEdit(task, next);
        });
    }

    /** Accept the edit, or refuse it (keeping the editor open) when the value does not fit the field's type. `after` runs once it is accepted or unchanged. */
    protected commitFieldEdit(after?: () => void): void {
        if (this.waitsForSave()) return;
        const current = this.editingField();
        if (!current) return;
        const { taskId, fieldId, draft } = current;
        const task = this.taskById().get(taskId);
        const f = this.resolvedFields().find((x) => x.id === fieldId);
        if (!task || !f) {
            this.editingField.set(null);
            return after?.();
        }
        const outcome = evaluateEdit(f, task.values, draft);
        if (outcome.invalid) {
            this.editingField.set({ ...current, invalid: true });
            this.announce(
                (outcome.message
                    ? this.labels().editRefused?.(this.taskLabel()(task), f.header, outcome.message)
                    : undefined) ?? this.labels().editInvalid?.(this.taskLabel()(task), f.header),
            );
            return;
        }
        if (!outcome.changed) {
            this.editingField.set(null);
            return after?.();
        }
        const { value, previous, text } = outcome;
        this.report(
            task,
            f,
            value,
            previous,
            () => {
                this.editingField.set(null);
                this.history = recordEdit(this.history, {
                    ownerId: taskId,
                    fieldId,
                    value,
                    previous,
                });
                this.announce(
                    this.labels().editAnnouncement?.(this.taskLabel()(task), f.header, text),
                );
            },
            after,
        );
    }

    /** Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z (Ctrl+Y): put an earlier value back, or re-apply it, through `fieldEdit`. */
    private stepHistory(direction: "undo" | "redo"): void {
        // Never over a later change (P80-T2): the field must still hold what the step left, and still be editable
        // (P98-T5), or the step is dropped.
        if (this.waitsForSave()) return;
        const stack = direction === "undo" ? this.history.undo : this.history.redo;
        const top = stack[stack.length - 1];
        if (!top) return;
        const task = this.taskById().get(top.ownerId);
        const f = this.resolvedFields().find((x) => x.id === top.fieldId);
        const now =
            task && f
                ? {
                      current: fieldValue(f, task.values),
                      equals: this.isFieldEditable(f) ? sameValue : () => false,
                  }
                : undefined;
        const step =
            direction === "undo" ? undoEdit(this.history, now) : redoEdit(this.history, now);
        if (step.skipped) {
            this.history = step.history;
            if (task && f)
                this.announce(this.labels().undoSkipped?.(this.taskLabel()(task), f.header));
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
        this.report(task, f, restored, replaced, () => {
            // A step whose save failed is still there to try again.
            this.history = step.history;
            this.announce(
                (direction === "undo"
                    ? this.labels().undoAnnouncement
                    : this.labels().redoAnnouncement)?.(this.taskLabel()(task), f.header, text),
            );
        });
    }

    private cancelFieldEdit(): void {
        // A save under way cannot be called back, so its editor waits for the answer.
        if (this.waitsForSave()) return;
        this.editingField.set(null);
        this.focusActiveCell();
    }

    /** Typing in the editor answers its message. */
    protected onFieldEditorInput(event: Event): void {
        const current = this.editingField();
        if (current)
            this.editingField.set({
                taskId: current.taskId,
                fieldId: current.fieldId,
                draft: (event.target as HTMLInputElement).value,
            });
    }

    /** A choice commits at once. A select has no read-only state, so one made during a save is put back. */
    protected onFieldEditorSelectChange(event: Event): void {
        if (this.waitsForSave()) {
            (event.target as HTMLSelectElement).value = this.editorValue(
                this.editingField()?.draft ?? "",
            );
            return;
        }
        this.onFieldEditorInput(event);
        this.commitAndFocus();
    }

    protected onFieldEditorKeydown(event: KeyboardEvent): void {
        // The editor owns its keys. While an IME composes, Enter, Escape and Tab belong to the IME: some browsers
        // report the confirming Enter with `isComposing` already false but keyCode 229.
        event.stopPropagation();
        if (event.isComposing || event.keyCode === 229) return;
        if (event.key === "Enter") {
            event.preventDefault();
            this.commitAndFocus();
        } else if (event.key === "Escape") {
            event.preventDefault();
            this.cancelFieldEdit();
        } else if (event.key === "Tab" && this.editingField()) {
            // Tab commits and moves to the task's next (Shift+Tab: previous) editable field; past the last, it moves on.
            const current = this.editingField()!;
            const task = this.taskById().get(current.taskId);
            const next = neighbourField(
                this.resolvedFields().filter((x) => this.isFieldEditable(x)),
                current.fieldId,
                event.shiftKey,
            );
            if (task && next) {
                event.preventDefault();
                this.commitFieldEdit(() => this.openNext(current.taskId, next));
            } else {
                this.commitFieldEdit();
            }
        }
    }

    protected readonly exportRows = computed(() =>
        this.exportScope() === "visible"
            ? this.rows().map((r) => r.task)
            : flattenTasks(this.orderedTasks(), new Set<string>()).map((r) => r.task),
    );
    protected readonly hasExportButtons = computed(() => {
        const l = this.labels();
        return !!l.exportHeaders && !!(l.copy || l.exportCsv || l.exportTsv || l.exportExcel);
    });

    /** A civil date as a real date for the spreadsheet; an unscheduled task's empty date as null. */
    private exportDate(iso: string | undefined): Date | null {
        return iso ? civilDateToDate(iso) : null;
    }

    private async finishCopy(table: { headers: string[]; rows: unknown[][] }): Promise<void> {
        const text = toClipboardText(table);
        const copied = { text, rowCount: table.rows.length };
        this.copy.emit(copied);
        if (this.copyHandler()?.(copied) === false) return;
        const ok = await copyToClipboard(text);
        this.announce(
            ok ? this.labels().copyAnnouncement?.(table.rows.length) : this.labels().copyFailed,
        );
    }

    protected runExport(format: ExportFormat | "copy"): void {
        const h = this.labels().exportHeaders;
        if (!h) return;
        const tasks = this.tasks();
        const byId = this.taskById();
        const label = this.taskLabel();
        const exportFields = exportableFields(this.resolvedFields());
        const headers = [h.task, h.start, h.end];
        if (h.percentComplete) headers.push(h.percentComplete);
        if (h.parent) headers.push(h.parent);
        if (h.dependsOn) headers.push(h.dependsOn);
        if (h.baselineStart) headers.push(h.baselineStart);
        if (h.baselineEnd) headers.push(h.baselineEnd);
        for (const f of exportFields) headers.push(f.header);
        const hasChildren = new Set(
            tasks
                .filter((t) => t.parentId != null && byId.has(t.parentId))
                .map((t) => t.parentId as string),
        );
        const body = this.exportRows().map((task) => {
            const span = hasChildren.has(task.id)
                ? (this.ranges().get(task.id) ?? { start: "", end: "" })
                : { start: task.start ?? "", end: task.end ?? "" };
            const cells: unknown[] = [
                label(task),
                this.exportDate(span.start),
                this.exportDate(span.end),
            ];
            if (h.percentComplete) cells.push(task.percentComplete ?? null);
            if (h.parent)
                cells.push(
                    task.parentId != null && byId.has(task.parentId)
                        ? label(byId.get(task.parentId)!)
                        : null,
                );
            if (h.dependsOn) {
                cells.push(
                    (task.dependsOn ?? [])
                        .map((dep) => {
                            const id = typeof dep === "string" ? dep : dep.id;
                            const predecessor = byId.get(id);
                            return predecessor ? label(predecessor) : id;
                        })
                        .join("; "),
                );
            }
            if (h.baselineStart) cells.push(this.exportDate(task.baseline?.start));
            if (h.baselineEnd) cells.push(this.exportDate(task.baseline?.end));
            for (const f of exportFields) cells.push(exportFieldCell(f, task.values));
            return cells;
        });
        if (format === "copy") {
            void this.finishCopy({ headers, rows: body });
            return;
        }
        const filename = exportFilename(this.exportFilename(), format);
        const blob = exportBlob({ headers, rows: body }, format, {
            sheetName: this.exportFilename(),
        });
        const file: GanttExport = { format, filename, taskCount: body.length, blob };
        this.exportFile.emit(file);
        if (this.exportHandler()?.(file) === false) return;
        downloadBlob(blob, filename);
        this.announce(this.labels().exportAnnouncement?.(format, body.length, filename));
    }

    // ---------------------------------------------------------------
    // Windowing (virtualize)
    // ---------------------------------------------------------------

    protected readonly scrollTop = signal(0);
    /** What renders: the rows in view plus the roving tab stop's row (so the grid never leaves the tab order), with spacers for the gaps. */
    protected readonly renderItems = computed<RenderItem[]>(() => {
        const rows = this.rows();
        return windowRows(
            rows.length,
            this.virtualize(),
            () => this.scrollTop(),
            () => this.activeRow(),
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
    });

    protected onScroll(event: Event): void {
        if (this.virtualize()) this.scrollTop.set((event.currentTarget as HTMLElement).scrollTop);
    }

    /** Bring a row into the scroll area (a virtualized chart renders only what is in view). */
    private revealRow(rowIndex: number): void {
        const v = this.virtualize();
        if (!v) return;
        const current = this.scrollTop();
        const next = scrollToReveal(rowIndex, current, v);
        if (next !== current) {
            this.scrollTop.set(next);
            const el = this.scrollRef()?.nativeElement;
            if (el) el.scrollTop = next;
        }
    }

    // ---------------------------------------------------------------
    // Hierarchy
    // ---------------------------------------------------------------

    protected toggleCollapse(taskId: string): void {
        this.collapsedTaskIds.set(
            this.collapsedIds().has(taskId)
                ? this.collapsedTaskIds().filter((id) => id !== taskId)
                : [...this.collapsedTaskIds(), taskId],
        );
    }

    /** Every task that has children (the ones a collapse button applies to). */
    protected readonly parentIds = computed(() => parentTaskIds(this.tasks()));

    protected allParentsCollapsed(): boolean {
        return this.parentIds().every((id) => this.collapsedIds().has(id));
    }

    protected setAllCollapsed(value: boolean): void {
        this.collapsedTaskIds.set(value ? this.parentIds() : []);
    }

    // ---------------------------------------------------------------
    // Dependencies
    // ---------------------------------------------------------------

    protected predecessorLabels(task: GanttTask): string[] {
        if (!task.dependsOn?.length) return [];
        return task.dependsOn.map((dep) => {
            const id = typeof dep === "string" ? dep : dep.id;
            const predecessor = this.taskById().get(id);
            const text = predecessor ? this.taskLabel()(predecessor) : id;
            const detail = this.labels().dependencyDetail;
            if (typeof dep === "string" || !detail) return text;
            return detail(text, dep.type ?? "e2s", dep.lag ?? 0);
        });
    }

    // ---------------------------------------------------------------
    // Baseline
    // ---------------------------------------------------------------

    protected baselineId(taskId: string): string {
        return `${this.baseId}-baseline-${taskId}`;
    }

    protected baselineText(task: GanttTask, currentEnd: string): string {
        const b = task.baseline!;
        const a = parseIsoDate(b.end);
        const c = parseIsoDate(currentEnd);
        const variance = a && c ? toEpochDay(c) - toEpochDay(a) : 0;
        return this.labels().baselineSummary?.(this.taskLabel()(task), b, variance) ?? "";
    }

    protected hasBaseline(task: GanttTask, column: GanttColumn): boolean {
        return (
            !!task.baseline &&
            overlaps(column.start, column.end, task.baseline.start, task.baseline.end)
        );
    }

    /** The ids a cell is described by: the dependency summary, then the baseline summary. */
    protected describedBy(task: GanttTask, hasDeps: boolean): string | null {
        const ids: string[] = [];
        if (hasDeps && this.labels().dependencySummary) ids.push(this.dependencyId(task.id));
        if (task.baseline && this.labels().baselineSummary) ids.push(this.baselineId(task.id));
        return ids.length ? ids.join(" ") : null;
    }

    // ---------------------------------------------------------------
    // Edit — keyboard (composed DateTimePicker) and pointer (native DnD)
    // ---------------------------------------------------------------

    /** What a date or progress change is called while it is saved: the consumer's own labels, so no new words. */
    private changeName(task: GanttTask, start: string, end: string, percent?: number): string {
        if (
            percent !== undefined &&
            percent !== task.percentComplete &&
            start === task.start &&
            end === task.end
        )
            return this.labels().percentLabel ?? "";
        return [
            this.labels().startLabel ?? this.labels().exportHeaders?.start,
            this.labels().endLabel ?? this.labels().exportHeaders?.end,
        ]
            .filter(Boolean)
            .join(" – ");
    }

    /**
     * Reports new dates: `taskChange`, then `taskChangeHandler`. `done` runs once they are certain. Waits its turn behind a
     * save under way.
     */
    private applyChange(
        task: GanttTask,
        start: string,
        end: string,
        percentComplete?: number,
        done?: () => void,
    ): void {
        if (this.waitsForSave()) return;
        const header = this.changeName(task, start, end, percentComplete);
        const at = { taskId: task.id, fieldId: null, header };
        const change: GanttTaskChangeEvent =
            percentComplete === undefined
                ? { taskId: task.id, start, end }
                : { taskId: task.id, start, end, percentComplete };
        this.saveError.set(null);
        const save = (): unknown => {
            this.taskChange.emit(change);
            return this.taskChangeHandler()?.(change);
        };
        handOverEdit(save, {
            busy: (on) => this.saving.set(on ? at : null),
            waiting: () =>
                this.statusMessage.set(
                    this.labels().savingEdit?.(this.taskLabel()(task), header) ?? "",
                ),
            settle: (finish) => {
                if (!this.gone) finish();
            },
            saved: () => {
                this.announce(this.labels().dateAnnouncement?.(this.taskLabel()(task), start, end));
                done?.();
            },
            refused: (reason) =>
                this.refuse(task, header, reason, (text) =>
                    this.saveError.set({ ...at, error: text }),
                ),
        });
    }

    protected openEdit(task: GanttTask): void {
        if (!this.canEdit()) return;
        if (this.saving()?.fieldId === null && this.waitsForSave()) return;
        this.editingTaskId.set(task.id);
        this.editStart.set(task.start ?? "");
        this.editEnd.set(task.end ?? "");
        this.editPercent.set(task.percentComplete != null ? String(task.percentComplete) : "");
        // Focus moves into the region it opened, onto the start date's field.
        this.cdr.detectChanges();
        this.afterRender(() =>
            this.rootRef()
                .nativeElement.querySelector<HTMLElement>(
                    ".gantt-chart-edit-row .date-time-picker-input",
                )
                ?.focus({ preventScroll: true }),
        );
    }

    /** A range entered end-first is saved start-first; Save is disabled while either date is empty. */
    protected saveEdit(task: GanttTask): void {
        const a = this.editStart();
        const b = this.editEnd();
        if (!a || !b) return;
        const { start, end } = orderedRange(a, b);
        const raw = this.editPercent();
        const percent =
            this.labels().percentLabel && raw !== ""
                ? Math.min(100, Math.max(0, Math.round(Number(raw))))
                : undefined;
        const drafts = () => [this.editStart(), this.editEnd(), this.editPercent()].join("\n");
        const sent = drafts();
        this.applyChange(
            task,
            start,
            end,
            percent !== undefined && Number.isFinite(percent) ? percent : undefined,
            () => {
                // Left open if something else has been typed, or another task's region opened, while the save ran.
                if (this.editingTaskId() === task.id && drafts() === sent) this.closeEdit();
            },
        );
    }

    /** Closing either way returns focus to the grid's tab stop, unless the person has gone elsewhere while a save ran. */
    private closeEdit(): void {
        const region = this.rootRef().nativeElement.querySelector(".gantt-chart-edit-row");
        const focused = document.activeElement;
        const away = !!focused && focused !== document.body && !region?.contains(focused);
        this.editingTaskId.set(null);
        if (!away) this.focusActiveCell();
    }

    /** Cancel and Escape: a change on its way to the server cannot be taken back by closing. */
    protected cancelEdit(): void {
        const taskId = this.editingTaskId();
        if (taskId && this.savingDates(taskId) && this.waitsForSave()) return;
        if (this.saveError()?.fieldId === null) this.saveError.set(null);
        this.closeEdit();
    }

    protected onEditKeydown(event: KeyboardEvent): void {
        // Escape cancels, unless a date picker's own dialog used it to close itself.
        if (event.key === "Escape" && !event.defaultPrevented) {
            event.preventDefault();
            this.cancelEdit();
        }
    }

    /** Run after the next render, when the DOM matches the state just set. */
    private afterRender(fn: () => void): void {
        afterNextRender(fn, { injector: this.injector });
    }

    protected onBarDragStart(task: GanttTask, event: DragEvent): void {
        this.draggingTaskId = task.id;
        this.resizingEdge = null;
        event.dataTransfer?.setData("text/plain", task.id);
    }

    /** Which edge of the dragged task's bar is being resized, or null for a whole-bar move. */
    private resizingEdge: "start" | "end" | null = null;

    protected onHandleDragStart(task: GanttTask, edge: "start" | "end", event: DragEvent): void {
        event.stopPropagation();
        this.draggingTaskId = task.id;
        this.resizingEdge = edge;
        event.dataTransfer?.setData("text/plain", task.id);
    }

    // ---- Zoom ----
    protected readonly ZOOM_ORDER = ZOOM_ORDER;
    protected readonly zoomIndex = computed(() => this.ZOOM_ORDER.indexOf(this.timeUnit()));

    protected zoom(delta: 1 | -1): void {
        const next = zoomStep(this.timeUnit(), delta);
        if (!next) return;
        this.timeUnit.set(next);
        this.announce(this.labels().zoomAnnouncement?.(next));
    }

    // ---- Selection ----
    private selectTask(taskId: string): void {
        this.selectedTaskId.set(this.selectedTaskId() === taskId ? undefined : taskId);
        this.taskSelect.emit(this.selectedTaskId());
    }

    protected onGridClick(event: MouseEvent): void {
        const target = event.target as HTMLElement;
        if (
            target.closest(
                "button, input, select, .gantt-chart-edit-row, .gantt-chart-field-editor",
            )
        )
            return;
        const taskId = target.closest<HTMLElement>("[data-task-id]")?.dataset["taskId"];
        if (taskId) this.selectTask(taskId);
    }

    // ---- Keyboard shift / resize (Alt+Arrow) ----
    private shiftTask(task: GanttTask, delta: 1 | -1, endOnly: boolean): void {
        const next = shiftedRange(task, this.columns(), delta, endOnly);
        if (next) this.applyChange(task, next.start, next.end);
    }

    protected onCellDragOver(event: DragEvent): void {
        if (this.draggingTaskId) event.preventDefault();
    }

    protected onCellDrop(column: GanttColumn, event: DragEvent): void {
        if (this.readonly()) return;
        event.preventDefault();
        const taskId = this.draggingTaskId ?? event.dataTransfer?.getData("text/plain");
        this.draggingTaskId = null;
        const task = taskId ? this.taskById().get(taskId) : undefined;
        const edge = this.resizingEdge;
        this.resizingEdge = null;
        // Resizing moves one edge to the dropped column; the other stays, and the range cannot invert.
        const next = task ? droppedRange(task, column, edge) : null;
        if (next) this.applyChange(task!, next.start, next.end);
    }

    // ---------------------------------------------------------------
    // Roving-tabindex grid keyboard navigation (WAI-ARIA APG Grid pattern)
    // ---------------------------------------------------------------

    private focusActiveCell(): void {
        this.afterRender(() =>
            this.rootRef()
                .nativeElement.querySelector<HTMLElement>('.gantt-table-td[tabindex="0"]')
                ?.focus({ preventScroll: true }),
        );
    }

    /** The cursor follows focus however it arrives — a click, or a consumer's own focus(). */
    protected onGridFocusin(event: FocusEvent): void {
        const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        this.focusedRow.set(Number(cell.dataset["row"]));
        this.focusedCol.set(Number(cell.dataset["col"]));
    }

    private moveFocus(row: number, col: number): void {
        const nextRow = Math.min(Math.max(row, 0), this.rows().length - 1);
        this.revealRow(nextRow);
        this.focusedRow.set(nextRow);
        this.focusedCol.set(Math.min(Math.max(col, 0), this.columns().length - 1));
        this.cdr.detectChanges();
        this.focusActiveCell();
    }

    private typeahead: TypeaheadState = { prefix: "", at: 0 };

    protected onGridKeydown(event: KeyboardEvent): void {
        const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        // The horizontal arrows are visual: in a right-to-left layout the later date is on the left, so ArrowLeft goes forward.
        const key = logicalKey(event.key, isRtl(cell));
        const historyAction = this.editsFields() && !this.readonly() ? historyKey(event) : null;
        if (historyAction) {
            event.preventDefault();
            this.stepHistory(historyAction);
            return;
        }
        if (event.key === "F2" && this.editsFields()) {
            // F2: edit the task's first editable field (the keyboard twin of clicking its value).
            const row = this.rows()[this.activeRow()];
            const first = this.resolvedFields().find((f) => this.isFieldEditable(f));
            if (row && first) {
                event.preventDefault();
                this.startFieldEdit(row.task, first);
            }
            return;
        }
        if (event.altKey && (key === "ArrowLeft" || key === "ArrowRight")) {
            // Alt+Arrow shifts the task one column; Alt+Shift+Arrow moves only its end.
            const row = this.rows()[this.activeRow()];
            if (
                row &&
                !row.hasChildren &&
                !this.readonly() &&
                (event.target as HTMLElement).closest(".gantt-table-td")
            ) {
                event.preventDefault();
                this.shiftTask(row.task, key === "ArrowLeft" ? -1 : 1, event.shiftKey);
                return;
            }
        }
        // Type-ahead: letters typed in quick succession move to the next task whose label starts with them. A lone "s" stays the
        // select shortcut; it joins a prefix already in progress ("ds" for "Design Sprint").
        if (isTypeaheadKey(event) && (event.target as HTMLElement).closest(".gantt-table-td")) {
            const now = Date.now();
            const continuing = this.typeahead.prefix !== "" && now - this.typeahead.at <= 700;
            if (continuing || (event.key !== "s" && event.key !== "S")) {
                const state = nextTypeaheadState(this.typeahead, event.key, now, 700);
                const hit = findTypeaheadMatch(
                    this.rows().map((r) => this.taskLabel()(r.task)),
                    this.activeRow(),
                    state.prefix,
                );
                if (hit !== -1) {
                    this.typeahead = state;
                    event.preventDefault();
                    this.moveFocus(hit, this.activeCol());
                    return;
                }
            }
        }
        const move = gridMove(
            event,
            { row: this.activeRow(), col: this.activeCol() },
            {
                firstRow: 0,
                lastRow: this.rows().length - 1,
                lastCol: this.columns().length - 1,
                pageStep: pageStepFor(this.virtualize()),
                rtl: isRtl(cell),
            },
        );
        if (move) {
            event.preventDefault();
            this.moveFocus(move.row, move.col);
            return;
        }
        switch (key) {
            case "s":
            case "S": {
                if (event.ctrlKey || event.metaKey || event.altKey) break;
                const row = this.rows()[this.activeRow()];
                if (row && (event.target as HTMLElement).closest(".gantt-table-td")) {
                    event.preventDefault();
                    this.selectTask(row.task.id);
                }
                break;
            }
            case "Enter":
            case " ": {
                event.preventDefault();
                const row = this.rows()[this.activeRow()];
                if (row && !row.hasChildren) this.openEdit(row.task);
                break;
            }
        }
    }
}
