/**
 * `<lily-kanban-board>` — Lily Design System Web Components helper.
 *
 * See `./spec/index.md` for the canonical contract. This file implements
 * the custom-element class but does NOT register it. The `index.ts`
 * barrel registers it on import.
 *
 * A headless kanban board: cards move between columns by pointer
 * drag-and-drop or, independently, by a keyboard-accessible per-card
 * "Move to…" menu — never drag-only (WCAG 2.5.7). WAI-ARIA APG Grid
 * roving-tabindex keyboard navigation.
 *
 * Direct port of `@lilydesignsystem/svelte-kanban-board`. Composes
 * `@lilydesignsystem/web-components-headless`'s `<lily-kanban-table>`
 * (unmodified — the consumer supplies `<thead>`/`<tbody>`/`<tr>`/`<th>`/
 * `<td>` as plain light-DOM children, this catalog has no
 * `KanbanTableTD`-style sub-element family) and `<lily-icon-button>` for
 * the per-card move-menu trigger. The move menu itself is hand-rolled
 * markup (a `<ul role="listbox">`), NOT a composed `<lily-listbox>| —
 * see spec/index.md §3 for why: `<lily-listbox>` is an autonomous
 * custom element with a fixed `<ul>` shape of its own; nesting one
 * inside a grid cell would add an extra wrapper element with no
 * matching native-tag benefit the way Svelte's `<svelte:element>`
 * composition gets, and `theme-picker`'s own dropdown already
 * establishes "hand-roll the popup `<ul>`" as this catalog's answer to
 * the same tradeoff.
 *
 * Imported here (not only from `index.ts`) so `lily-icon-button` and
 * `lily-kanban-table` are registered regardless of which module a
 * consumer (or this package's own tests) imports first.
 */

import "@lilydesignsystem/web-components-headless";
import {
    copyToClipboard,
    downloadBlob,
    exportBlob,
    exportFilename,
    toClipboardText,
    type ExportFormat,
} from "./export-data.js";
import { highlightSegments } from "./search-text.js";
import {
    applyOptimistic,
    cellKey,
    groupByColumn,
    groupCells,
    isMoveRefused,
    layoutSlots,
    moveTargets as moveTargetsFor,
    movingGroup as movingGroupFor,
    pushUndo,
    reorderColumns,
    revealOffset,
    viewByColumn,
    windowSlots,
} from "./kanban-board-layout.js";
import { isRtl, logicalKey } from "./direction.js";
import { edgeScroll } from "./drag-edge-scroll.js";
import { gridMove, pageStepFor } from "./grid-navigation.js";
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
 * A typed field a card carries (an owner, a due date, an estimate): a bundle of display, sort and export defaults from
 * the data grid's cell types, read from `card.values[id]`. Plain data; the board shows it as text.
 */
export type KanbanField = FieldDef;

/** What `onExport` and the `exportfile` event receive. Return `false` from `onExport` to take over the download. */
export type KanbanExport = {
    format: ExportFormat;
    filename: string;
    cardCount: number;
    blob: Blob;
};

/** What `onFieldEdit` and the `fieldedit` event carry. */
/** What `onTitleEdit` and the `titleedit` event carry: the card, its new title, and the title it had. */
export type KanbanTitleEdit = { cardId: string; title: string; previous: string };

export type KanbanFieldEdit = {
    cardId: string;
    fieldId: string;
    value: unknown;
    previous: unknown;
};

export type KanbanColumn = {
    /** Stable column identifier. */
    id: string;
    /** Visible column title. */
    title: string;
    /** Work-in-progress limit; the column warns when its card count exceeds this. */
    wipLimit?: number;
    /** A hard limit: a move into this column is refused once it holds `wipLimit` cards. */
    strictLimit?: boolean;
    /** A non-colour status for the column (for example "Over capacity"): visible text in its header and `data-flag`. */
    flag?: string;
    /** A hook for per-column colour: becomes `data-accent` on the header and every cell. Lily sets no colour. */
    accent?: string;
};

/** A swimlane: a horizontal band of rows (an owner, an account) that cards are grouped into. */
export type KanbanLane = {
    /** Stable lane identifier. */
    id: string;
    /** Visible lane title. */
    title: string;
};

export type KanbanCard = {
    /** Stable card identifier. */
    id: string;
    /** The column this card currently belongs to. */
    columnId: string;
    /** Visible card title. */
    title: string;
    /** A locked card cannot be moved, dragged or reordered (`data-locked` on its cell); it still counts toward WIP limits. */
    locked?: boolean;
    /** A second line under the title (a priority, "source · score", an amount). */
    subtitle?: string;
    /** Short labels shown under the subtitle (each a `.kanban-board-card-badge`). */
    badges?: string[];
    /** A non-colour status (for example "SLA breached"): visible text, `data-flag`, and linked to the cell with `aria-describedby`. */
    flag?: string;
    /** Makes the title a link to the record (`<a href>`). */
    href?: string;
    /** `false` stops pointer dragging this card while keeping the move menu and keyboard moves. */
    draggable?: boolean;
    /** The swimlane this card sits in (an id from `lanes`); the first lane when absent. */
    laneId?: string;
    /** Values of the board's `fields`, by field id. */
    values?: Record<string, unknown>;
};

/** What `renderCard` receives. */
export type KanbanCardContext = {
    card: KanbanCard;
    label: string;
    column: KanbanColumn;
    pending: boolean;
};

/** What `renderColumnHeader` / `renderColumnFooter` receive: the column and every card in it (unfiltered). */
export type KanbanColumnContext = { column: KanbanColumn; cards: KanbanCard[]; count: number };

/**
 * Every field is optional, but its presence gates the control it
 * names — no baked-in English fallback, matching every other helper's
 * label-gating convention. See spec/index.md §5.
 */
export type KanbanLabels = {
    /** Accessible name of the export button group. Gates the group (with at least one of the three buttons). */
    export?: string;
    /** Visible text of the CSV, TSV and Excel export buttons. Each gates its button. */
    exportCsv?: string;
    exportTsv?: string;
    exportExcel?: string;
    /** Announced after an export: (format, how many cards, file name). */
    exportAnnouncement?: (format: ExportFormat, cardCount: number, filename: string) => string;
    /** Visible text of the copy button, which puts the export (header row first, tab-separated) on the clipboard for pasting into a spreadsheet. Gates the button (with `exportHeaders`). */
    copy?: string;
    /** Announced after a copy: (how many rows). */
    copyAnnouncement?: (rowCount: number) => string;
    /** Announced when the clipboard could not be written. */
    copyFailed?: string;
    /** Announced after the search changes: (matching cards, all cards). */
    searchAnnouncement?: (matchCount: number, totalCount: number) => string;
    /** Headers of the export's own columns (card title, column, lane, subtitle, badges, flag). An export needs `exportHeaders`; there is no English default. */
    exportHeaders?: {
        title: string;
        column: string;
        lane?: string;
        subtitle?: string;
        badges?: string;
        flag?: string;
    };
    /** Announced after a field edit: (card title, field header, the new text). */
    editAnnouncement?: (cardTitle: string, fieldHeader: string, text: string) => string;
    /** Announced when an edit is refused as invalid for the field's type: (card title, field header). */
    editInvalid?: (cardTitle: string, fieldHeader: string) => string;
    /** Announced when a field's `validate` refuses a value: (card title, field header, the reason). Falls back to `editInvalid`. */
    editRefused?: (cardTitle: string, fieldHeader: string, message: string) => string;
    /** Announced when `onFieldEdit` returns a promise, and again when something is tried that has to wait for it: (card title, field header). */
    savingEdit?: (cardTitle: string, fieldHeader: string) => string;
    /** Shown by the field and announced when that promise rejects with no text of its own: (card title, field header). */
    saveFailed?: (cardTitle: string, fieldHeader: string) => string;
    /** Accessible name of a card's title editor: (the card's current title). Defaults to the title. */
    titleEditor?: (cardTitle: string) => string;
    /** Announced after a title edit: (previous title, new title). */
    titleEditAnnouncement?: (previous: string, title: string) => string;
    /** Announced when `onTitleEdit` returns a promise, and again when something is tried that has to wait for it: (the title it had). */
    savingTitle?: (cardTitle: string) => string;
    /** Shown by the title and announced when that promise rejects with no text of its own: (the title it had). */
    saveTitleFailed?: (cardTitle: string) => string;
    /** Announced after Ctrl/Cmd+Z puts an earlier field value back: (card title, field header, the restored text). */
    fieldUndoAnnouncement?: (cardTitle: string, fieldHeader: string, text: string) => string;
    /** Announced after Ctrl/Cmd+Shift+Z (or Ctrl+Y) re-applies a field edit: (card title, field header, the text). */
    fieldRedoAnnouncement?: (cardTitle: string, fieldHeader: string, text: string) => string;
    /** Announced when an undo or redo is dropped, because the field changed since or can no longer be edited: (card title, field header). */
    fieldUndoSkipped?: (cardTitle: string, fieldHeader: string) => string;
    cardCount?: (count: number) => string;
    overLimit?: (count: number, limit: number) => string;
    moveButton?: (card: KanbanCard) => string;
    moveMenuLabel?: string;
    /**
     * Announced after a card moves to another column. `position` and `total` (1-based, the cards shown where it landed) are
     * given when the drop named a place, a drop on a card; otherwise they are undefined. P81-T2.
     */
    moveAnnouncement?: (
        cardTitle: string,
        columnTitle: string,
        position?: number,
        total?: number,
    ) => string;
    /** Announced when `canMove` refuses a move. */
    moveBlocked?: (cardTitle: string, columnTitle: string) => string;
    /** Announced after Alt+ArrowUp/Down reorders a card; `position` is 1-based. */
    reorderAnnouncement?: (cardTitle: string, position: number, total: number) => string;
    /** Accessible name for a column's collapse toggle. Gates the toggle. */
    collapseColumn?: (column: KanbanColumn, collapsed: boolean) => string;
    /** Accessible name for a column's add-card button. Gates the button. */
    addCard?: (column: KanbanColumn) => string;
    /** Message shown in an empty column (a column with no cards to show). Gates the message. */
    emptyColumn?: (column: KanbanColumn) => string;
    /** Announced while an async `moveHandler` is pending: (card title, column title). */
    movePending?: (cardTitle: string, columnTitle: string) => string;
    /** Announced when an async `moveHandler` rejects and the card goes back: (card title, column title, the rejection). */
    moveFailed?: (cardTitle: string, columnTitle: string, error: unknown) => string;
    /** Accessible name for a lane's collapse toggle: (lane, collapsed). Gates the toggle. */
    collapseLane?: (lane: KanbanLane, collapsed: boolean) => string;
    /** Visible card count in a lane header: (lane, how many cards). Gates the count. */
    laneCount?: (lane: KanbanLane, count: number) => string;
    /** Accessible name of the board's search field. Gates the field. */
    search?: string;
    /** Announced after several selected cards move together: (how many moved, destination column title). */
    moveManyAnnouncement?: (count: number, columnTitle: string) => string;
    /** Visible text of the undo button. Gates the button (with `undoable`). */
    undo?: string;
    /** Announced after an undo: (card title, column it went back to). */
    undoAnnouncement?: (cardTitle: string, columnTitle: string) => string;
    /** Announced after undoing a group of moves: (how many). */
    undoManyAnnouncement?: (count: number) => string;
    /** Announced after a column moves: (column title, 1-based position, how many columns). */
    columnMoveAnnouncement?: (columnTitle: string, position: number, count: number) => string;
};

type UndoStep = { cardId: string; fromColumnId: string; toColumnId: string };

type Slot =
    | { kind: "lane"; lane: KanbanLane }
    | { kind: "row"; rowIndex: number; laneId: string; laneRow: number };

type Layout = {
    /** Row index → slot index, so a row does not scan `slots` to find itself. */
    slotIndexByRow: Map<number, number>;
    cardsByColumn: Map<string, KanbanCard[]>;
    cell: Map<string, KanbanCard[]>;
    slots: Slot[];
    rows: Extract<Slot, { kind: "row" }>[];
    maxRows: number;
};

/** Mirrors the observed attributes / properties for typing convenience. */
export type KanbanBoardProps = {
    /** Accessible name for the board, passed through to `<lily-kanban-table>`. */
    label: string;
    /** Optional visible caption. */
    caption?: string;
    /** Property-only — column definitions. */
    columns: KanbanColumn[];
    /** Property-only — card data. */
    cards: KanbanCard[];
    /** Property-only. Resolves a card to its display label. Defaults to `card.title`. */
    cardLabel?: (card: KanbanCard) => string;
    /** Property-only. Called after a card moves, by pointer or the move menu. */
    onMove?: (cardId: string, toColumnId: string, toIndex?: number, toLaneId?: string) => void;
    /** Property-only. Async move: awaited; the card shows in its new column at once with `data-pending` and goes back if it rejects. */
    moveHandler?: (
        cardId: string,
        toColumnId: string,
        toIndex?: number,
        toLaneId?: string,
    ) => void | Promise<unknown>;
    /** Property-only. Swimlanes: horizontal bands of rows; a drop into another lane's cell passes the lane id as `onMove`'s fourth argument. */
    lanes?: KanbanLane[];
    /** Property-only. Several cards can be selected and moved together (Ctrl/Cmd+click or `x`). */
    selectable?: boolean;
    /** Property-only. The selected card ids; the `selectionchange` event and `onSelectionChange` report changes. */
    selected?: string[];
    onSelectionChange?: (selected: string[]) => void;
    /** Property-only. Text for the drag preview (one card, or the whole selection). */
    dragPreviewText?: (cards: KanbanCard[]) => string;
    /** Property-only. Remember successful moves so Ctrl/Cmd+Z can take them back. */
    undoable?: boolean;
    /** Property-only. Columns can be reordered (drag a header, or Alt+Shift+ArrowLeft/Right). */
    movableColumns?: boolean;
    /** Property-only. Column ids in display order; `columnorderchange` / `onColumnOrderChange` report changes. */
    columnOrder?: string[];
    onColumnOrderChange?: (order: string[]) => void;
    /** Property-only. Renders only the rows in view, in a scroll area of `height` px; every row is assumed `rowHeight` px tall. */
    virtualize?: { rowHeight: number; height: number; overscan?: number };
    /** Property-only. Called when an async `moveHandler` rejects, after the card has gone back. */
    onMoveError?: (cardId: string, toColumnId: string, error: unknown) => void;
    /** Property-only. The columns a card may move to (its own is always shown). */
    allowedColumns?: (card: KanbanCard) => string[];
    /** Property-only. Hides cards for which it returns false; counts and limits still use every card. */
    filter?: (card: KanbanCard) => boolean;
    /** Property-only. Orders the cards shown within each column. */
    compare?: (a: KanbanCard, b: KanbanCard) => number;
    /** Property-only. Extra attributes on each card's cell. */
    cardAttrs?: (card: KanbanCard) => Record<string, string>;
    /** Property-only. The text `search` looks in. */
    searchText?: (card: KanbanCard) => string;
    /** Property-only. Called when Alt+ArrowUp/Down moves a card within its column; `toIndex` is 0-based. */
    onReorder?: (cardId: string, toIndex: number) => void;
    /** Property-only. Veto a move; refused columns show `aria-disabled` in the move menu. `toLane` is the swimlane the card would land in. */
    canMove?: (card: KanbanCard, toColumn: KanbanColumn, toLane?: KanbanLane) => boolean;
    /** Property-only. With swimlanes: may a card be dropped into another lane? Default true. False refuses every cross-lane drop. */
    allowLaneChange?: boolean;
    /** Attribute `readonly`. Disables the move menu, drag and reorder; navigation still works. */
    readonly?: boolean;
    /** Property-only. Show `labels.search` as visible text beside the search field. */
    showSearchLabel?: boolean;
    /** Property-only. `compact` sets `data-field-layout="compact"` on the board. Default stacked. */
    fieldLayout?: "stacked" | "compact";
    /** Property-only. Ids of collapsed columns; a collapsed column keeps its header and count but shows no cards. */
    collapsedColumns?: string[];
    /** Property-only. Called with the new collapsed ids when a column's toggle is pressed. */
    onCollapsedChange?: (collapsedColumns: string[]) => void;
    collapsedLanes?: string[];
    onCollapsedLanesChange?: (collapsedLanes: string[]) => void;
    /** Property-only. Called with the column id when its add-card button is pressed. */
    onAddCard?: (columnId: string) => void;
    /** Property-only. See KanbanLabels — presence gates each control. */
    labels?: KanbanLabels;
    fields?: KanbanField[];
    locale?: string;
    onFieldEdit?: (edit: KanbanFieldEdit) => unknown;
    editableFields?: boolean;
    exportFilename?: string;
    exportScope?: "view" | "selected";
    onExport?: (file: KanbanExport) => boolean | void;
    class?: string;
};

let uid = 0;
/** Stable per-instance id prefix; SSR-safe (no Math.random / Date.now). */
export function nextKanbanBoardId(): string {
    uid += 1;
    return `kanban-board-${uid}`;
}

const HANDLED_ATTRS = new Set(["label", "caption", "class", "readonly", "search"]);

/**
 * Copy every attribute the consumer set on the HOST element (this
 * custom element) onto `target`, except the ones this component
 * handles itself. Mirrors the headless catalog's own
 * `passThroughAttributes` (see `dom-utils.ts`), reimplemented locally
 * so this package does not reach into headless's unexported internals
 * — the same self-contained-helpers convention `theme-picker.ts`
 * follows for its own module-local `parseCsv`/`parseJsonObject`.
 */
function passThroughAttributes(host: Element, target: Element): void {
    for (const attr of Array.from(host.attributes)) {
        if (attr.name === "class" || HANDLED_ATTRS.has(attr.name)) continue;
        target.setAttribute(attr.name, attr.value);
    }
}

/**
 * Defensive nested-custom-element upgrade sweep.
 *
 * This component builds a THREE-level-deep nested custom-element tree
 * fully detached (`<lily-kanban-board>` root div → `<lily-kanban-table>`
 * → `<td>` → `<lily-icon-button>`) before attaching it to the document in
 * one `appendChild`. Per the HTML spec, inserting a connected subtree
 * upgrades every custom element within it, in tree order — but
 * `picker-bar.ts`'s own comment documents observing this NOT happen
 * reliably in jsdom for even one level of nesting, which is why that
 * component connects `root` first and appends each picker into it
 * one at a time instead of building the whole subtree upfront.
 *
 * Doing that node-by-node dance for a whole grid (potentially dozens
 * of cells) is impractical, so instead this sweep runs once, right
 * after the whole tree is attached: it calls `connectedCallback()`
 * directly (a plain public method) on every nested `<lily-kanban-table>`
 * / `<lily-icon-button>` that has not yet built its expected inner
 * element. Both of those components' own `connectedCallback`s guard
 * themselves against re-entry (`if (this.querySelector(...)) return;`),
 * so calling one that already ran is a safe no-op — this sweep is
 * correct whether or not the engine already upgraded some or all of
 * these elements on its own.
 */
function upgradeNestedCustomElements(root: ParentNode): void {
    root.querySelectorAll("lily-kanban-table, lily-icon-button").forEach((el) => {
        (el as HTMLElement & { connectedCallback?: () => void }).connectedCallback?.();
    });
}

function clamp(n: number, min: number, max: number): number {
    return Math.min(Math.max(n, min), max);
}

// ---------------------------------------------------------------------
// Custom element
// ---------------------------------------------------------------------

/** A field, and what it says when its save failed with no editor open (an undo). */
type SaveAt = { cardId: string; fieldId: string; error?: string };
/** What `#saving` holds in place of a field's id while a title is saved. */
const TITLE = "";
const EDITOR = ".kanban-board-field-editor, .kanban-board-title-editor";
type Editor = HTMLInputElement | HTMLSelectElement;

/** Custom-element class implementing `<lily-kanban-board>`. */
export class KanbanBoard extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["label", "caption", "class", "readonly", "search"];
    }

    // ---- Backing storage for property-only members ----
    #columns: KanbanColumn[] = [];
    /** Columns in display order: those named in `columnOrder` first, the rest after in their own order. */
    #ordered(): KanbanColumn[] {
        const order = this.#columnOrder;
        if (order.length === 0) return this.#columns;
        const rank = (id: string) => (order.indexOf(id) === -1 ? order.length : order.indexOf(id));
        return this.#columns
            .map((c, i) => ({ c, i }))
            .sort((a, b) => rank(a.c.id) - rank(b.c.id) || a.i - b.i)
            .map((x) => x.c);
    }
    #cards: KanbanCard[] = [];
    #cardLabel: (card: KanbanCard) => string = (card) => card.title;
    #onMove?: (cardId: string, toColumnId: string, toIndex?: number, toLaneId?: string) => void;
    #moveHandler?: (
        cardId: string,
        toColumnId: string,
        toIndex?: number,
        toLaneId?: string,
    ) => void | Promise<unknown>;
    #lanes?: KanbanLane[];
    #selectable = false;
    #selected: string[] = [];
    #onSelectionChange?: (selected: string[]) => void;
    #dragPreviewText?: (cards: KanbanCard[]) => string;
    #undoable = false;
    #onCopy?: (copy: { text: string; rowCount: number }) => boolean | void;
    #history: EditHistory = EMPTY_HISTORY;
    #typeahead: TypeaheadState = { prefix: "", at: 0 };
    #dropBlocked = false;
    #undoStack: UndoStep[][] = [];
    #undoBtn: HTMLButtonElement | null = null;
    #movableColumns = false;
    #columnOrder: string[] = [];
    #onColumnOrderChange?: (order: string[]) => void;
    #virtualize?: { rowHeight: number; height: number; overscan?: number };
    #scrollTop = 0;
    #scrollEl: HTMLDivElement | null = null;
    #windowSig = "";
    #draggingColumnId: string | null = null;
    #onMoveError?: (cardId: string, toColumnId: string, error: unknown) => void;
    #allowedColumns?: (card: KanbanCard) => string[];
    #filter?: (card: KanbanCard) => boolean;
    #compare?: (a: KanbanCard, b: KanbanCard) => number;
    #cardAttrs?: (card: KanbanCard) => Record<string, string>;
    #searchText?: (card: KanbanCard) => string;
    /** Cards moved optimistically by an async `moveHandler` that has not settled: id → destination column. */
    #optimistic: Record<string, string> = {};
    #onReorder?: (cardId: string, toIndex: number) => void;
    #canMove?: (card: KanbanCard, toColumn: KanbanColumn, toLane?: KanbanLane) => boolean;
    #allowLaneChange = true;
    #showSearchLabel = false;
    #fieldLayout: "stacked" | "compact" = "stacked";
    #labels: KanbanLabels = {};
    #collapsed: string[] = [];
    #onCollapsedChange?: (collapsedColumns: string[]) => void;
    #collapsedLanes: string[] = [];
    #onCollapsedLanesChange?: (collapsedLanes: string[]) => void;
    #onAddCard?: (columnId: string) => void;
    #fields: KanbanField[] | undefined;
    #resolvedFields: ResolvedField[] = [];
    #locale: string | undefined;
    #onFieldEdit: ((edit: KanbanFieldEdit) => unknown) | undefined;
    #editableFields = false;
    #onTitleEdit: ((edit: KanbanTitleEdit) => unknown) | undefined;
    #editableTitles = false;
    #editingTitle: { cardId: string; draft: string; invalid?: boolean; error?: string } | null =
        null;
    #exportFilename = "kanban-board";
    #exportScope: "view" | "selected" = "view";
    #onExport: ((file: KanbanExport) => boolean | void) | undefined;
    /** One save at a time, so its answer always has a field to go back to (P89-T1b). */
    #saving: SaveAt | null = null;
    #saveError: SaveAt | null = null;
    /** Set while a redraw replaces the content: Chromium sends a blur when the open editor goes, and it must not commit. */
    #replacing = false;
    /** A press on another control leaves the editor; the edit is saved once its click has arrived (P89-T1c). */
    #press = createEditPress();
    #stopPress: (() => void) | null = null;
    /** The field being edited, if any: the draft is the editor's text, kept current by the editor's own events (no re-render per keystroke). */
    #editing: {
        cardId: string;
        fieldId: string;
        draft: Draft;
        invalid?: boolean;
        error?: string;
    } | null = null;
    /** The cards a render shows, kept for export. */
    #exportCards: KanbanCard[] = [];

    // ---- Internal state ----
    #statusMessage = "";
    #focusedRow = 0;
    #focusedCol = 0;
    #openCardId: string | null = null;
    #moveActiveIndex = -1;
    #draggingCardId: string | null = null;

    readonly #baseId = nextKanbanBoardId();

    // ---- Rendered-DOM references. Null/empty until #render() has run. ----
    #rootEl: HTMLDivElement | null = null;
    #tableEl: HTMLElement | null = null;
    #statusEl: HTMLParagraphElement | null = null;
    #cellEls = new Map<string, HTMLTableCellElement>(); // "row-col" -> td
    #moveButtonHosts = new Map<string, HTMLElement>(); // cardId -> <lily-icon-button>
    #moveListEls = new Map<string, HTMLUListElement>(); // cardId -> <ul>
    #moveOptionEls = new Map<string, HTMLLIElement[]>(); // cardId -> li[]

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

    get columns(): KanbanColumn[] {
        return [...this.#columns];
    }
    set columns(v: KanbanColumn[]) {
        this.#columns = Array.isArray(v) ? v.slice() : [];
        this.#render();
    }

    get cards(): KanbanCard[] {
        return [...this.#cards];
    }
    set cards(v: KanbanCard[]) {
        this.#cards = Array.isArray(v) ? v.slice() : [];
        this.#render();
    }

    get cardLabel(): (card: KanbanCard) => string {
        return this.#cardLabel;
    }
    set cardLabel(fn: ((card: KanbanCard) => string) | undefined) {
        this.#cardLabel = fn ?? ((card) => card.title);
        this.#render();
    }

    get onMove():
        | ((cardId: string, toColumnId: string, toIndex?: number, toLaneId?: string) => void)
        | undefined {
        return this.#onMove;
    }
    set onMove(
        fn:
            | ((cardId: string, toColumnId: string, toIndex?: number, toLaneId?: string) => void)
            | undefined,
    ) {
        this.#onMove = fn;
    }

    /** Swimlanes: horizontal bands of rows. Each card sits in the lane named by `card.laneId` (the first lane when absent). */
    get lanes(): KanbanLane[] | undefined {
        return this.#lanes ? [...this.#lanes] : undefined;
    }
    set lanes(v: KanbanLane[] | undefined) {
        this.#lanes = Array.isArray(v) ? v.slice() : undefined;
        this.#render();
    }

    /** Several cards can be selected and moved together: Ctrl/Cmd+click or the `x` key toggles the card under the cursor. */
    get selectable(): boolean {
        return this.#selectable;
    }
    set selectable(v: boolean) {
        this.#selectable = !!v;
        this.#render();
    }

    /** The selected card ids; the `selectionchange` event and `onSelectionChange` report changes. */
    get selected(): string[] {
        return [...this.#selected];
    }
    set selected(v: string[]) {
        this.#selected = Array.isArray(v) ? v.slice() : [];
        this.#render();
    }

    get onSelectionChange(): ((selected: string[]) => void) | undefined {
        return this.#onSelectionChange;
    }
    set onSelectionChange(fn: ((selected: string[]) => void) | undefined) {
        this.#onSelectionChange = fn;
    }

    /** Text for the drag preview (one card, or the whole selection): `setDragImage` gets an element with this text (class `kanban-board-drag-preview`). */
    get dragPreviewText(): ((cards: KanbanCard[]) => string) | undefined {
        return this.#dragPreviewText;
    }
    set dragPreviewText(fn: ((cards: KanbanCard[]) => string) | undefined) {
        this.#dragPreviewText = fn;
    }

    /** Remember successful moves so Ctrl/Cmd+Z (and `labels.undo`'s button) can take them back. A selection move is one undo step. */
    get undoable(): boolean {
        return this.#undoable;
    }
    set undoable(v: boolean) {
        this.#undoable = !!v;
        this.#render();
    }

    /** Columns can be reordered: drag a header onto another, or Alt+Shift+ArrowLeft/Right on any cell of the column. */
    get movableColumns(): boolean {
        return this.#movableColumns;
    }
    set movableColumns(v: boolean) {
        this.#movableColumns = !!v;
        this.#render();
    }

    /** Column ids in display order; columns it does not name follow in their own order. */
    get columnOrder(): string[] {
        return [...this.#columnOrder];
    }
    set columnOrder(v: string[]) {
        this.#columnOrder = Array.isArray(v) ? v.slice() : [];
        this.#render();
    }

    get onColumnOrderChange(): ((order: string[]) => void) | undefined {
        return this.#onColumnOrderChange;
    }
    set onColumnOrderChange(fn: ((order: string[]) => void) | undefined) {
        this.#onColumnOrderChange = fn;
    }

    /** Renders only the rows in view. The board gets a scroll area of `height` px; every row is assumed `rowHeight` px tall (lane headers count as a row). */
    get virtualize(): { rowHeight: number; height: number; overscan?: number } | undefined {
        return this.#virtualize;
    }
    set virtualize(v: { rowHeight: number; height: number; overscan?: number } | undefined) {
        this.#virtualize = v;
        this.#render();
    }

    get onReorder(): ((cardId: string, toIndex: number) => void) | undefined {
        return this.#onReorder;
    }
    set onReorder(fn: ((cardId: string, toIndex: number) => void) | undefined) {
        this.#onReorder = fn;
    }

    get collapsedColumns(): string[] {
        return [...this.#collapsed];
    }
    set collapsedColumns(v: string[]) {
        this.#collapsed = Array.isArray(v) ? v.slice() : [];
        this.#render();
    }

    /** Ids of collapsed swimlanes: a collapsed lane keeps its header row (and count) but renders no card rows. */
    get collapsedLanes(): string[] {
        return [...this.#collapsedLanes];
    }
    set collapsedLanes(v: string[]) {
        this.#collapsedLanes = Array.isArray(v) ? v.slice() : [];
        this.#render();
    }

    get onCollapsedLanesChange(): ((collapsedLanes: string[]) => void) | undefined {
        return this.#onCollapsedLanesChange;
    }
    set onCollapsedLanesChange(fn: ((collapsedLanes: string[]) => void) | undefined) {
        this.#onCollapsedLanesChange = fn;
    }

    get onCollapsedChange(): ((collapsedColumns: string[]) => void) | undefined {
        return this.#onCollapsedChange;
    }
    set onCollapsedChange(fn: ((collapsedColumns: string[]) => void) | undefined) {
        this.#onCollapsedChange = fn;
    }

    /** Typed fields shown under each card's title, read from `card.values`. Editable types edit in place (click the value, or F2 on the card for the first editable field; Tab moves to the next) when `onFieldEdit` is set or `editableFields` is on. */
    get fields(): KanbanField[] | undefined {
        return this.#fields ? [...this.#fields] : undefined;
    }
    set fields(v: KanbanField[] | undefined) {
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

    /** Called with each accepted field edit; the consumer updates `cards`. Setting it turns field editing on. The `fieldedit` event reports the same edit. */
    get onFieldEdit(): ((edit: KanbanFieldEdit) => unknown) | undefined {
        return this.#onFieldEdit;
    }
    set onFieldEdit(fn: ((edit: KanbanFieldEdit) => unknown) | undefined) {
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

    /** Called with each in-place title rename; the consumer renames the card. Setting it turns title editing on (double-click a title, or F2 on the card; Enter or leaving the field commits, Escape cancels, an empty title is refused). Not for cards with a link (`href`) or a `renderCard`. The `titleedit` event reports the same edit. */
    get onTitleEdit(): ((edit: KanbanTitleEdit) => unknown) | undefined {
        return this.#onTitleEdit;
    }
    set onTitleEdit(fn: ((edit: KanbanTitleEdit) => unknown) | undefined) {
        this.#onTitleEdit = fn;
        this.#render();
    }

    /** Turns title editing on without `onTitleEdit` (for a consumer that only listens to the `titleedit` event). */
    get editableTitles(): boolean {
        return this.#editableTitles;
    }
    set editableTitles(v: boolean) {
        this.#editableTitles = !!v;
        this.#render();
    }

    /** The file name without its extension. Default `"kanban-board"`. */
    get exportFilename(): string {
        return this.#exportFilename;
    }
    set exportFilename(v: string) {
        this.#exportFilename = v || "kanban-board";
    }

    /** What an export holds: `"view"` (default) is every card the search and filter leave, column by column; `"selected"` is only the selected cards. */
    get exportScope(): "view" | "selected" {
        return this.#exportScope;
    }
    set exportScope(v: "view" | "selected") {
        this.#exportScope = v === "selected" ? "selected" : "view";
        this.#render();
    }

    /** Called before the download with the finished file. Return `false` to skip the built-in download. The `exportfile` event reports the same file. */
    get onExport(): ((file: KanbanExport) => boolean | void) | undefined {
        return this.#onExport;
    }
    set onExport(fn: ((file: KanbanExport) => boolean | void) | undefined) {
        this.#onExport = fn;
    }

    get onAddCard(): ((columnId: string) => void) | undefined {
        return this.#onAddCard;
    }
    set onAddCard(fn: ((columnId: string) => void) | undefined) {
        this.#onAddCard = fn;
    }

    get moveHandler():
        | ((
              cardId: string,
              toColumnId: string,
              toIndex?: number,
              toLaneId?: string,
          ) => void | Promise<unknown>)
        | undefined {
        return this.#moveHandler;
    }
    /**
     * An async move: awaited when a card moves. The card shows in its new column at once with `data-pending` and `aria-busy`
     * and goes back if the promise rejects (`labels.moveFailed`, `onMoveError`, the `moveerror` event). `onMove` fires either way.
     */
    set moveHandler(
        fn:
            | ((
                  cardId: string,
                  toColumnId: string,
                  toIndex?: number,
                  toLaneId?: string,
              ) => void | Promise<unknown>)
            | undefined,
    ) {
        this.#moveHandler = fn;
    }

    get onMoveError(): ((cardId: string, toColumnId: string, error: unknown) => void) | undefined {
        return this.#onMoveError;
    }
    set onMoveError(
        fn: ((cardId: string, toColumnId: string, error: unknown) => void) | undefined,
    ) {
        this.#onMoveError = fn;
    }

    get allowedColumns(): ((card: KanbanCard) => string[]) | undefined {
        return this.#allowedColumns;
    }
    set allowedColumns(fn: ((card: KanbanCard) => string[]) | undefined) {
        this.#allowedColumns = fn;
        this.#render();
    }

    get filter(): ((card: KanbanCard) => boolean) | undefined {
        return this.#filter;
    }
    set filter(fn: ((card: KanbanCard) => boolean) | undefined) {
        this.#filter = fn;
        this.#render();
    }

    get compare(): ((a: KanbanCard, b: KanbanCard) => number) | undefined {
        return this.#compare;
    }
    set compare(fn: ((a: KanbanCard, b: KanbanCard) => number) | undefined) {
        this.#compare = fn;
        this.#render();
    }

    get cardAttrs(): ((card: KanbanCard) => Record<string, string>) | undefined {
        return this.#cardAttrs;
    }
    set cardAttrs(fn: ((card: KanbanCard) => Record<string, string>) | undefined) {
        this.#cardAttrs = fn;
        this.#render();
    }

    /** Called before a copy puts text on the clipboard. Return `false` to take over (nothing is copied). The `copy` event fires first. */
    get onCopy(): ((copy: { text: string; rowCount: number }) => boolean | void) | undefined {
        return this.#onCopy;
    }
    set onCopy(fn: ((copy: { text: string; rowCount: number }) => boolean | void) | undefined) {
        this.#onCopy = fn;
    }

    /** Board-level search (attribute `search`): shows only cards whose text contains every word of it (any order, ignoring case and diacritics) and wraps matches in the card's title in `<mark class="kanban-board-match">`. Escape in the field clears it. */
    get search(): string {
        return this.getAttribute("search") ?? "";
    }
    set search(v: string) {
        this.setAttribute("search", v);
    }

    /** The text `search` looks in. Defaults to the label, subtitle, badges and every field's text. */
    get searchText(): ((card: KanbanCard) => string) | undefined {
        return this.#searchText;
    }
    set searchText(fn: ((card: KanbanCard) => string) | undefined) {
        this.#searchText = fn;
    }

    /** Replaces a card's title content. Return the node to put inside the title element. */
    renderCard?: (ctx: KanbanCardContext) => Node;
    /** Rendered in each column's header after its title and flag. */
    renderColumnHeader?: (ctx: KanbanColumnContext) => Node;
    /** Rendered in a `<tfoot>` cell per column: sums per stage. */
    renderColumnFooter?: (ctx: KanbanColumnContext) => Node;

    get canMove():
        ((card: KanbanCard, toColumn: KanbanColumn, toLane?: KanbanLane) => boolean) | undefined {
        return this.#canMove;
    }
    /** Veto a move. `toLane` is the swimlane the card would land in (its own lane unless it is dropped into another), so a rule can depend on the owner as well as the column. */
    set canMove(
        fn:
            | ((card: KanbanCard, toColumn: KanbanColumn, toLane?: KanbanLane) => boolean)
            | undefined,
    ) {
        this.#canMove = fn;
        this.#render();
    }

    get allowLaneChange(): boolean {
        return this.#allowLaneChange;
    }
    /** With swimlanes: may a card be dropped into another lane? Default true. False refuses every cross-lane drop (the cue shows "not allowed"), whatever `canMove` says. */
    set allowLaneChange(v: boolean) {
        this.#allowLaneChange = v;
        this.#render();
    }

    get showSearchLabel(): boolean {
        return this.#showSearchLabel;
    }
    /** Show `labels.search` as visible text beside the search field (`.kanban-board-search-label`), not only as its accessible name. The text is the same string, so the visible label is part of the name (WCAG 2.5.3). */
    set showSearchLabel(v: boolean) {
        this.#showSearchLabel = v;
        this.#render();
    }

    get fieldLayout(): "stacked" | "compact" {
        return this.#fieldLayout;
    }
    /** How typed fields sit under a card's title. `compact` sets `data-field-layout="compact"` on the board so CSS can put each field's name and value on one line; the markup is the same either way. Default stacked. */
    set fieldLayout(v: "stacked" | "compact") {
        this.#fieldLayout = v;
        this.#render();
    }

    get readonly(): boolean {
        return this.hasAttribute("readonly");
    }
    set readonly(v: boolean) {
        if (v) this.setAttribute("readonly", "");
        else this.removeAttribute("readonly");
    }

    get labels(): KanbanLabels {
        return { ...this.#labels };
    }
    set labels(v: KanbanLabels | undefined) {
        this.#labels = v ?? {};
        this.#render();
    }

    // ---- Lifecycle ----

    /** Default move-button icon: a swap-arrows SVG, `aria-hidden`, so the accessible name is `labels.moveButton` alone. Override to replace it. */
    renderMoveButtonIcon(): Node {
        const NS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("class", "kanban-board-move-icon");
        svg.setAttribute("viewBox", "0 0 16 16");
        svg.setAttribute("width", "1rem");
        svg.setAttribute("height", "1rem");
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "1.6");
        svg.setAttribute("stroke-linecap", "round");
        svg.setAttribute("stroke-linejoin", "round");
        const path = document.createElementNS(NS, "path");
        path.setAttribute("d", "M2 5h9m0 0-3-3m3 3-3 3M14 11H5m0 0 3-3m-3 3 3 3");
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
            name === "class" ||
            name === "readonly" ||
            name === "search"
        ) {
            this.#render();
        }
        // Announce how many cards match after the search changes (not when it is first set).
        if (name === "search" && (oldValue ?? "") !== (newValue ?? "")) {
            let matched = 0;
            for (const list of this.#cardsByColumn().values()) matched += list.length;
            this.#announce(this.#labels.searchAnnouncement?.(matched, this.#cards.length));
        }
    }

    // ---- Derived data ----

    /** Every card per column, optimistic moves applied (counts and WIP limits use this). */
    #allByColumn(): Map<string, KanbanCard[]> {
        return groupByColumn(this.#ordered(), applyOptimistic(this.#cards, this.#optimistic));
    }

    /** What the grid shows: the filtered, searched, sorted view. */
    #cardsByColumn(): Map<string, KanbanCard[]> {
        const map = new Map<string, KanbanCard[]>();
        const query = this.search;
        const searching = query.trim() !== "";
        const text =
            this.#searchText ??
            ((c: KanbanCard) =>
                [
                    this.#cardLabel(c),
                    c.subtitle ?? "",
                    ...(c.badges ?? []),
                    ...this.#resolvedFields.map((f) => fieldText(f, c.values)),
                ].join(" "));
        return viewByColumn(this.#allByColumn(), {
            filter: this.#filter,
            search: query,
            text,
            compare: this.#compare,
        });
    }

    #isEmptyColumn(column: KanbanColumn, cardsByColumn: Map<string, KanbanCard[]>): boolean {
        return (
            !this.#collapsed.includes(column.id) &&
            (cardsByColumn.get(column.id)?.length ?? 0) === 0
        );
    }

    #laneOf(card: KanbanCard): string {
        return this.#lanes && this.#lanes.length > 0 ? (card.laneId ?? this.#lanes[0].id) : "";
    }

    /** Rows: one band per lane (a single anonymous band without `lanes`). */
    #layout(): Layout {
        const cardsByColumn = this.#cardsByColumn();
        const hasLanes = !!this.#lanes && this.#lanes.length > 0;
        const cell = groupCells(cardsByColumn, (card: KanbanCard) => this.#laneOf(card));
        // A collapsed lane keeps its header and shows no card rows; a lane keeps at least one row so a card can be
        // dropped into it; without lanes a row exists for an empty column's message even when no column has a card.
        const slots: Slot[] = layoutSlots({
            lanes: hasLanes ? this.#lanes! : [],
            columnIds: this.#ordered().map((c) => c.id),
            collapsedLanes: this.#collapsedLanes,
            collapsedColumns: this.#collapsed,
            cells: cell,
            keepEmptyRow:
                !!this.#labels.emptyColumn &&
                this.#ordered().some((c) => this.#isEmptyColumn(c, cardsByColumn)),
        });
        const rows = slots.filter((x): x is Extract<Slot, { kind: "row" }> => x.kind === "row");
        const slotIndexByRow = new Map<number, number>();
        slots.forEach((x, i) => {
            if (x.kind === "row") slotIndexByRow.set(x.rowIndex, i);
        });
        return { slotIndexByRow, cardsByColumn, cell, slots, rows, maxRows: rows.length };
    }

    #cardAt(colIndex: number, rowIndex: number, layout: Layout): KanbanCard | undefined {
        const column = this.#ordered()[colIndex];
        const slot = layout.rows[rowIndex];
        if (!column || !slot || this.#collapsed.includes(column.id)) return undefined;
        return layout.cell.get(cellKey(column.id, slot.laneId))?.[slot.laneRow];
    }

    /** The slot indices to render: the window in view, plus the roving tab stop's row (everything without `virtualize`). */
    #windowIndices(layout: Layout): number[] {
        const v = this.#virtualize;
        return windowSlots(
            layout.slots.length,
            () => layout.slotIndexByRow.get(Math.min(this.#focusedRow, layout.maxRows - 1)) ?? -1,
            () => this.#scrollTop,
            v,
        ).flatMap((item) => (item.kind === "slot" ? [item.index] : []));
    }

    /** Bring a row into the scroll area (virtualized boards render only what is in view). */
    #revealRow(rowIndex: number, layout: Layout): void {
        const v = this.#virtualize;
        if (!v) return;
        const slotIndex = layout.slotIndexByRow.get(rowIndex) ?? -1;
        if (slotIndex < 0) return;
        const next = revealOffset(slotIndex, this.#scrollTop, v);
        if (next === this.#scrollTop) return;
        this.#scrollTop = next;
        if (this.#scrollEl) this.#scrollEl.scrollTop = next;
        if (this.#windowIndices(layout).join(",") !== this.#windowSig) this.#render();
    }

    #onScroll(): void {
        const v = this.#virtualize;
        if (!v || !this.#scrollEl) return;
        this.#scrollTop = this.#scrollEl.scrollTop;
        const layout = this.#layout();
        if (this.#windowIndices(layout).join(",") === this.#windowSig) return;
        // The rebuild replaces the cells: keep focus on the cursor's cell if it was there.
        const hadFocus =
            !!document.activeElement &&
            this.contains(document.activeElement) &&
            !!(document.activeElement as HTMLElement).closest("[data-row][data-col]");
        this.#render();
        if (hadFocus)
            this.#cellEls
                .get(`${this.#focusedRow}-${this.#focusedCol}`)
                ?.focus({ preventScroll: true });
    }

    #moveListId(cardId: string): string {
        return `${this.#baseId}-move-list-${cardId}`;
    }

    #moveOptionId(cardId: string, i: number): string {
        return `${this.#baseId}-move-option-${cardId}-${i}`;
    }

    #announce(message: string | undefined): void {
        if (!message) return;
        this.#statusMessage = message;
        if (this.#statusEl) this.#statusEl.textContent = message;
    }

    // ---- Typed fields, inline editing, export ----

    #isFieldEditable(f: KanbanField, card: KanbanCard): boolean {
        return (
            (!!this.#onFieldEdit || this.#editableFields) &&
            !this.readonly &&
            !card.locked &&
            isEditableField(f)
        );
    }

    #findCard(cardId: string): KanbanCard | undefined {
        return (
            this.#cards.find((c) => c.id === cardId) ??
            [...this.#allByColumn().values()].flat().find((c) => c.id === cardId)
        );
    }

    #isTitleEditable(card: KanbanCard): boolean {
        return (
            (!!this.#onTitleEdit || this.#editableTitles) &&
            !this.readonly &&
            !card.locked &&
            !card.href &&
            !this.renderCard
        );
    }

    #startTitleEdit(card: KanbanCard): void {
        if (!this.#isTitleEditable(card) || this.#waitsForSave()) return;
        this.#editingTitle = { cardId: card.id, draft: this.#cardLabel(card) };
        this.#render();
        const editor = this.querySelector<HTMLInputElement>(".kanban-board-title-editor");
        editor?.focus({ preventScroll: true });
        editor?.select();
    }

    #commitTitleEdit(refocus = true): void {
        const current = this.#editingTitle;
        if (!current || this.#waitsForSave()) return;
        const { cardId } = current;
        const card = this.#findCard(cardId);
        const title = current.draft.trim();
        const previous = card ? this.#cardLabel(card) : title;
        const after = refocus ? () => this.#focusCard(cardId) : undefined;
        if (title === "" || title === previous) {
            this.#editingTitle = null;
            this.#render();
            return after?.();
        }
        this.#saveError = null;
        const save = (): unknown => {
            const edit: KanbanTitleEdit = { cardId, title, previous };
            const result = this.#onTitleEdit?.(edit);
            this.dispatchEvent(
                new CustomEvent<KanbanTitleEdit>("titleedit", {
                    detail: edit,
                    bubbles: true,
                    composed: true,
                }),
            );
            return result;
        };
        const certain = handOverEdit(save, {
            busy: (on) => (this.#saving = on ? { cardId, fieldId: TITLE } : null),
            waiting: () => this.#showSaving(this.#labels.savingTitle?.(previous)),
            settle: (finish) => this.#settle(finish, after),
            saved: () => {
                this.#editingTitle = null;
                this.#render();
                this.#announce(this.#labels.titleEditAnnouncement?.(previous, title));
            },
            refused: (reason) => {
                const text = saveErrorText(reason, this.#labels.saveTitleFailed?.(previous));
                this.#editingTitle = { cardId, draft: current.draft, error: text, invalid: true };
                this.#render();
                this.#announce(text);
                if (this.isConnected)
                    warnMissingProp(
                        "KanbanBoard",
                        "labels.saveTitleFailed",
                        text,
                        "A save failed and nothing says so.",
                    );
            },
        });
        if (certain) after?.();
    }

    #isAt(at: SaveAt | null, cardId: string, fieldId: string): boolean {
        return at?.cardId === cardId && at.fieldId === fieldId;
    }

    /** Whether an edit has to wait for the save under way; says which one it waits for. */
    #waitsForSave(): boolean {
        const at = this.#saving;
        if (!at) return false;
        const card = this.#findCard(at.cardId);
        const f = this.#resolvedFields.find((x) => x.id === at.fieldId);
        if (card && f) this.#announce(this.#labels.savingEdit?.(this.#cardLabel(card), f.header));
        else if (card) this.#announce(this.#labels.savingTitle?.(this.#cardLabel(card)));
        return true;
    }

    /** Says that a save is under way, on the open editor itself: drawing it again would make a screen reader read it out anew. */
    #showSaving(message: string | undefined): void {
        // Cleared first, so the same failure twice is announced twice.
        this.#statusMessage = message ?? "";
        const status = this.querySelector(".kanban-board-status");
        if (status) status.textContent = this.#statusMessage;
        const at = this.#saving!;
        const editor = this.querySelector<Editor>(EDITOR);
        if (!editor || !(this.#editingTitle || this.#isAt(this.#editing, at.cardId, at.fieldId)))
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
        card: KanbanCard,
        f: ResolvedField,
        value: unknown,
        previous: unknown,
        saved: () => string | undefined,
        after?: () => void,
    ): void {
        const at = { cardId: card.id, fieldId: f.id };
        const edit: KanbanFieldEdit = { ...at, value, previous };
        this.#saveError = null;
        const save = (): unknown => {
            const result = this.#onFieldEdit?.(edit);
            this.dispatchEvent(
                new CustomEvent<KanbanFieldEdit>("fieldedit", {
                    detail: edit,
                    bubbles: true,
                    composed: true,
                }),
            );
            return result;
        };
        const certain = handOverEdit(save, {
            busy: (on) => (this.#saving = on ? at : null),
            waiting: () =>
                this.#showSaving(this.#labels.savingEdit?.(this.#cardLabel(card), f.header)),
            settle: (finish) => this.#settle(finish, after),
            saved: () => {
                const message = saved();
                this.#render();
                // After the redraw: a new live region that arrives with its words is not read out.
                this.#announce(message);
            },
            refused: (reason) => {
                const text = saveErrorText(
                    reason,
                    this.#labels.saveFailed?.(this.#cardLabel(card), f.header),
                );
                if (this.#editing && this.#isAt(this.#editing, at.cardId, at.fieldId))
                    this.#editing = { ...this.#editing, error: text, invalid: true };
                else this.#saveError = { ...at, error: text };
                this.#render();
                this.#announce(
                    text === reason
                        ? (this.#labels.editRefused?.(this.#cardLabel(card), f.header, text) ??
                              text)
                        : text,
                );
                if (this.isConnected)
                    warnMissingProp(
                        "KanbanBoard",
                        "labels.saveFailed",
                        text,
                        "A save failed and nothing says so.",
                    );
            },
        });
        if (certain) after?.();
    }

    /** What a settled save does: `after` only if the person is still in the editor. */
    #settle(finish: () => void, after?: () => void): void {
        const active = (this.getRootNode() as Document | ShadowRoot).activeElement;
        const inEditor = this.contains(active) && !!active?.matches(EDITOR);
        finish();
        if (inEditor && !this.#editing && !this.#editingTitle) after?.();
    }

    /** Leaving an editor commits it. */
    #onEditorBlur(): void {
        if (!this.#replacing) this.#press.left(() => this.#commitFieldEdit());
    }

    #startFieldEdit(card: KanbanCard, f: ResolvedField): void {
        if (!this.#isFieldEditable(f, card) || this.#waitsForSave()) return;
        this.#saveError = null;
        this.#editing = { cardId: card.id, fieldId: f.id, draft: draftOf(f, card.values) };
        this.#render();
        const editor = this.querySelector<HTMLInputElement>(".kanban-board-field-editor");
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

    /** Accept the edit and go back to the card. */
    #commitAndFocus(): void {
        if (!this.#editing) return;
        const { cardId } = this.#editing;
        this.#commitFieldEdit(() => this.#focusCard(cardId));
    }

    /** Accept the edit, or refuse it (keeping the editor open) when the value does not fit the field's type. `after` runs once it is accepted or unchanged. */
    #commitFieldEdit(after?: () => void): void {
        const current = this.#editing;
        if (!current || this.#waitsForSave()) return;
        const { cardId, fieldId, draft } = current;
        const card = this.#findCard(cardId);
        const f = this.#resolvedFields.find((x) => x.id === fieldId);
        if (!card || !f) {
            this.#editing = null;
            this.#render();
            return after?.();
        }
        const outcome = evaluateEdit(f, card.values, draft);
        if (outcome.invalid) {
            this.#editing = { ...current, invalid: true };
            this.#announce(
                (outcome.message
                    ? this.#labels.editRefused?.(this.#cardLabel(card), f.header, outcome.message)
                    : undefined) ?? this.#labels.editInvalid?.(this.#cardLabel(card), f.header),
            );
            this.#render();
            this.querySelector<HTMLElement>(".kanban-board-field-editor")?.focus({
                preventScroll: true,
            });
            return;
        }
        if (!outcome.changed) {
            this.#editing = null;
            this.#render();
            return after?.();
        }
        const { value, previous, text } = outcome;
        this.#report(
            card,
            f,
            value,
            previous,
            () => {
                this.#editing = null;
                this.#history = recordEdit(this.#history, {
                    ownerId: cardId,
                    fieldId,
                    value,
                    previous,
                });
                return this.#labels.editAnnouncement?.(this.#cardLabel(card), f.header, text);
            },
            after,
        );
    }

    /** Put an earlier field value back, or re-apply it, through `onFieldEdit` and the `fieldedit` event. */
    #stepHistory(direction: "undo" | "redo"): void {
        if (this.#waitsForSave()) return;
        // Never over a later change (P80-T2): the field must still hold what the step left, and still be editable
        // (P98-T5), or the step is dropped.
        const stack = direction === "undo" ? this.#history.undo : this.#history.redo;
        const top = stack[stack.length - 1];
        if (!top) return;
        const card = this.#findCard(top.ownerId);
        const f = this.#resolvedFields.find((x) => x.id === top.fieldId);
        const now =
            card && f
                ? {
                      current: fieldValue(f, card.values),
                      equals: this.#isFieldEditable(f, card) ? sameValue : () => false,
                  }
                : undefined;
        const step =
            direction === "undo" ? undoEdit(this.#history, now) : redoEdit(this.#history, now);
        if (step.skipped) {
            this.#history = step.history;
            if (card && f)
                this.#announce(this.#labels.fieldUndoSkipped?.(this.#cardLabel(card), f.header));
            return;
        }
        if (!step.record || !card || !f) return;
        const { fieldId, value, previous } = step.record;
        const restored = direction === "undo" ? previous : value;
        const replaced = direction === "undo" ? value : previous;
        const text =
            restored === null || restored === undefined
                ? ""
                : f.format
                  ? f.format(restored, { ...(card.values ?? {}), [fieldId]: restored })
                  : String(restored);
        this.#report(card, f, restored, replaced, () => {
            // A step whose save failed is still there to try again.
            this.#history = step.history;
            return (
                direction === "undo"
                    ? this.#labels.fieldUndoAnnouncement
                    : this.#labels.fieldRedoAnnouncement
            )?.(this.#cardLabel(card), f.header, text);
        });
    }

    #cancelFieldEdit(): void {
        const current = this.#editing;
        // A save under way cannot be called back, so its editor waits for the answer.
        if (!current || this.#waitsForSave()) return;
        this.#editing = null;
        this.#render();
        this.#focusCard(current.cardId);
    }

    #onEditorKeydown(event: KeyboardEvent): void {
        // The editor owns its keys. While an IME composes, Enter and Escape belong to the IME: some browsers
        // report the confirming Enter with `isComposing` already false but keyCode 229.
        event.stopPropagation();
        if (event.isComposing || event.keyCode === 229) return;
        if (event.key === "Enter") {
            event.preventDefault();
            this.#commitAndFocus();
        } else if (event.key === "Escape") {
            event.preventDefault();
            this.#cancelFieldEdit();
        } else if (event.key === "Tab" && this.#editing) {
            // Tab commits and moves to the card's next (Shift+Tab: previous) editable field; past the last, it moves on.
            const current = this.#editing;
            const card = this.#findCard(current.cardId);
            const next = card
                ? neighbourField(
                      this.#resolvedFields.filter((x) => this.#isFieldEditable(x, card)),
                      current.fieldId,
                      event.shiftKey,
                  )
                : undefined;
            if (card && next) {
                event.preventDefault();
                this.#commitFieldEdit(() => {
                    // Looked up again, so the next field starts from what the save left.
                    const now = this.#findCard(current.cardId);
                    if (now) this.#startFieldEdit(now, next);
                });
            } else {
                this.#commitFieldEdit();
            }
        }
    }

    /** The one field's node: its name and either the value, a button that opens the editor, or the editor itself. */
    /** A card's title, with the words the search matched wrapped in `<mark class="mark kanban-board-match">`. */
    #fillTitle(node: HTMLElement, card: KanbanCard): void {
        const label = this.#cardLabel(card);
        if (this.search.trim() === "") {
            node.textContent = label;
            return;
        }
        for (const part of highlightSegments(label, this.search)) {
            if (!part.match) {
                node.append(document.createTextNode(part.text));
                continue;
            }
            const mark = document.createElement("mark");
            mark.className = "mark kanban-board-match";
            mark.textContent = part.text;
            node.append(mark);
        }
    }

    #fieldNode(card: KanbanCard, f: ResolvedField): HTMLElement | null {
        const text = fieldText(f, card.values);
        const editable = this.#isFieldEditable(f, card);
        const errorId = `${this.#baseId}-fe-${card.id}-${f.id}`;
        const nameId = `${this.#baseId}-fn-${card.id}-${f.id}`;
        const valueId = `${this.#baseId}-fv-${card.id}-${f.id}`;
        const isEditing =
            !!this.#editing && this.#editing.cardId === card.id && this.#editing.fieldId === f.id;
        if (!isEditing && text === "" && !editable) return null;
        const span = document.createElement("span");
        span.className = "kanban-board-card-field";
        span.setAttribute("data-field", f.id);
        if (this.#isAt(this.#saving, card.id, f.id)) span.setAttribute("aria-busy", "true");
        const name = document.createElement("span");
        name.className = "kanban-board-card-field-name";
        name.id = nameId;
        name.textContent = f.header;
        span.appendChild(name);
        span.appendChild(document.createTextNode(" "));
        if (isEditing) {
            span.setAttribute("data-editing", "");
            const kind = editorKind(f);
            const editing = this.#editing!;
            if (kind === "select" || kind === "radio") {
                const select = document.createElement("select");
                select.className = "kanban-board-field-editor";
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
                span.appendChild(select);
                const answered = this.#dressEditor(
                    select,
                    editing,
                    errorId,
                    "kanban-board-field-error",
                );
            } else {
                const input = document.createElement("input");
                input.className = "kanban-board-field-editor";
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
                span.appendChild(input);
                const answered = this.#dressEditor(
                    input,
                    editing,
                    errorId,
                    "kanban-board-field-error",
                );
            }
            return span;
        }
        span.setAttribute("data-type", f.type ?? "text");
        if (editable) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "kanban-board-field-button";
            button.id = valueId;
            button.setAttribute("tabindex", "-1");
            button.setAttribute("aria-labelledby", `${nameId} ${valueId}`);
            button.textContent = text;
            // The click can save another field first, so the card is read when it comes.
            button.addEventListener("click", () =>
                this.#startFieldEdit(this.#cards.find((c) => c.id === card.id) ?? card, f),
            );
            span.appendChild(button);
        } else {
            const value = document.createElement("span");
            value.className = "kanban-board-card-field-value";
            value.textContent = text;
            span.appendChild(value);
        }
        const failed = this.#isAt(this.#saveError, card.id, f.id) && this.#saveError?.error;
        if (failed) span.append(this.#errorNode(failed, errorId, "kanban-board-field-error"));
        return span;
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
        const hasLanes = !!this.#lanes && this.#lanes.length > 0;
        const exportFields = exportableFields(this.#resolvedFields);
        const headers = [h.title, h.column];
        if (hasLanes && h.lane) headers.push(h.lane);
        if (h.subtitle) headers.push(h.subtitle);
        if (h.badges) headers.push(h.badges);
        if (h.flag) headers.push(h.flag);
        for (const f of exportFields) headers.push(f.header);
        const columnTitle = new Map(this.#columns.map((c) => [c.id, c.title]));
        const laneTitle = new Map((this.#lanes ?? []).map((l) => [l.id, l.title]));
        const rows = this.#exportCards.map((card) => {
            const cells: unknown[] = [
                this.#cardLabel(card),
                columnTitle.get(card.columnId) ?? card.columnId,
            ];
            if (hasLanes && h.lane) cells.push(laneTitle.get(this.#laneOf(card)) ?? "");
            if (h.subtitle) cells.push(card.subtitle ?? null);
            if (h.badges) cells.push((card.badges ?? []).join("; "));
            if (h.flag) cells.push(card.flag ?? null);
            for (const f of exportFields) cells.push(exportFieldCell(f, card.values));
            return cells;
        });
        if (format === "copy") {
            void this.#finishCopy({ headers, rows });
            return;
        }
        const filename = exportFilename(this.#exportFilename, format);
        const blob = exportBlob({ headers, rows }, format, { sheetName: this.#exportFilename });
        const file: KanbanExport = { format, filename, cardCount: rows.length, blob };
        this.dispatchEvent(
            new CustomEvent<KanbanExport>("exportfile", {
                detail: file,
                bubbles: true,
                composed: true,
            }),
        );
        if (this.#onExport?.(file) === false) return;
        downloadBlob(blob, filename);
        this.#announce(this.#labels.exportAnnouncement?.(format, rows.length, filename));
    }

    // ---------------------------------------------------------------
    // Move menu (keyboard + pointer share this)
    // ---------------------------------------------------------------

    /**
     * Choosing the card's own column is not a move: the menu just closes.
     * A real move closes the menu first, then tells the consumer — whose
     * `cards` update rebuilds the board — and then focuses the card wherever
     * it now is, so focus is never left on a node the rebuild removed.
     */
    #isRefused(card: KanbanCard, toColumn: KanbanColumn, extra = 0, toLaneId?: string): boolean {
        return isMoveRefused(card, toColumn, {
            lanes: this.#lanes ?? [],
            laneOf: (c) => this.#laneOf(c),
            countIn: (id) => this.#allByColumn().get(id)?.length ?? 0,
            extra,
            toLaneId,
            allowLaneChange: this.#allowLaneChange,
            allowedColumns: this.#allowedColumns,
            canMove: this.#canMove,
        });
    }

    /** The columns the move menu offers for `card`: its own, and the ones it may move to. */
    #moveTargets(card: KanbanCard): KanbanColumn[] {
        return moveTargetsFor(card, this.#ordered(), this.#allowedColumns);
    }

    #recordUndo(group: UndoStep[]): void {
        if (!this.#undoable || group.length === 0) return;
        this.#undoStack = pushUndo(this.#undoStack, group);
        this.#syncUndo();
    }

    #syncUndo(): void {
        if (this.#undoBtn) this.#undoBtn.disabled = this.#undoStack.length === 0;
    }

    /** Resolves true when the move went through (no handler, a synchronous one, or a promise that resolved). */
    async #runMove(
        card: KanbanCard,
        toColumn: KanbanColumn,
        toIndex?: number,
        toLaneId?: string,
        silent = false,
    ): Promise<boolean> {
        // Where it lands, in words (P81-T2): only when the drop named a place; an append has no position to report here.
        let position: number | undefined;
        let total: number | undefined;
        if (toIndex !== undefined) {
            const landing =
                (!!this.#lanes && this.#lanes.length > 0 && toLaneId !== undefined
                    ? this.#layout().cell.get(cellKey(toColumn.id, toLaneId))
                    : this.#layout().cardsByColumn.get(toColumn.id)) ?? [];
            total = landing.length + (landing.some((c) => c.id === card.id) ? 0 : 1);
            position = Math.min(toIndex + 1, total);
        }
        if (toLaneId !== undefined) this.#onMove?.(card.id, toColumn.id, toIndex, toLaneId);
        else if (toIndex === undefined) this.#onMove?.(card.id, toColumn.id);
        else this.#onMove?.(card.id, toColumn.id, toIndex);
        const detail: { cardId: string; toColumnId: string; toIndex?: number; toLaneId?: string } =
            { cardId: card.id, toColumnId: toColumn.id };
        if (toIndex !== undefined) detail.toIndex = toIndex;
        if (toLaneId !== undefined) detail.toLaneId = toLaneId;
        this.dispatchEvent(new CustomEvent("movecard", { detail, bubbles: true, composed: true }));
        const result = this.#moveHandler
            ? toLaneId !== undefined
                ? this.#moveHandler(card.id, toColumn.id, toIndex, toLaneId)
                : toIndex === undefined
                  ? this.#moveHandler(card.id, toColumn.id)
                  : this.#moveHandler(card.id, toColumn.id, toIndex)
            : undefined;
        if (!result || typeof (result as Promise<unknown>).then !== "function") {
            if (!silent)
                this.#announce(
                    this.#labels.moveAnnouncement?.(
                        this.#cardLabel(card),
                        toColumn.title,
                        position,
                        total,
                    ),
                );
            this.#focusCard(card.id);
            return true;
        }
        this.#optimistic = { ...this.#optimistic, [card.id]: toColumn.id };
        if (!silent)
            this.#statusMessage =
                this.#labels.movePending?.(this.#cardLabel(card), toColumn.title) ??
                this.#statusMessage;
        this.#render();
        let ok = true;
        try {
            await result;
            if (!silent)
                this.#statusMessage =
                    this.#labels.moveAnnouncement?.(
                        this.#cardLabel(card),
                        toColumn.title,
                        position,
                        total,
                    ) ?? this.#statusMessage;
        } catch (error) {
            ok = false;
            this.#statusMessage =
                this.#labels.moveFailed?.(this.#cardLabel(card), toColumn.title, error) ??
                this.#statusMessage;
            this.#onMoveError?.(card.id, toColumn.id, error);
            this.dispatchEvent(
                new CustomEvent("moveerror", {
                    detail: { cardId: card.id, toColumnId: toColumn.id, error },
                    bubbles: true,
                    composed: true,
                }),
            );
        } finally {
            const { [card.id]: _settled, ...rest } = this.#optimistic;
            this.#optimistic = rest;
            this.#render();
        }
        return ok;
    }

    // ---- Selection: several cards move together ----

    #setSelection(next: string[]): void {
        this.#selected = next;
        this.#onSelectionChange?.([...next]);
        this.dispatchEvent(
            new CustomEvent<string[]>("selectionchange", {
                detail: [...next],
                bubbles: true,
                composed: true,
            }),
        );
        this.#render();
    }

    #toggleSelected(cardId: string): void {
        this.#setSelection(
            this.#selected.includes(cardId)
                ? this.#selected.filter((id) => id !== cardId)
                : [...this.#selected, cardId],
        );
        // The rebuild replaced the cells: put focus back on the cursor's cell.
        this.#cellEls
            .get(`${this.#focusedRow}-${this.#focusedCol}`)
            ?.focus({ preventScroll: true });
    }

    /** The cards that move when `card` moves: the whole selection when `card` is in it, else just `card`. */
    #movingGroup(card: KanbanCard): KanbanCard[] {
        // Column order, then card order within a column.
        const all = [...this.#allByColumn().values()].flat();
        return movingGroupFor(card, all, new Set(this.#selected), !!this.#selectable);
    }

    async #moveGroup(group: KanbanCard[], toColumn: KanbanColumn): Promise<void> {
        const moved: UndoStep[] = [];
        // Decide who fits before any optimistic move changes the destination count.
        const admitted: KanbanCard[] = [];
        for (const member of group) {
            if (member.locked || member.id in this.#optimistic || member.columnId === toColumn.id)
                continue;
            if (this.#isRefused(member, toColumn, admitted.length)) {
                this.#announce(this.#labels.moveBlocked?.(this.#cardLabel(member), toColumn.title));
                continue;
            }
            admitted.push(member);
        }
        const runs: Promise<boolean>[] = [];
        for (const member of admitted) {
            const from = member.columnId;
            runs.push(
                this.#runMove(member, toColumn, undefined, undefined, true).then((ok) => {
                    if (ok)
                        moved.push({
                            cardId: member.id,
                            fromColumnId: from,
                            toColumnId: toColumn.id,
                        });
                    return ok;
                }),
            );
        }
        if (runs.length === 0) return;
        this.#announce(this.#labels.moveManyAnnouncement?.(runs.length, toColumn.title));
        this.#setSelection([]);
        await Promise.all(runs);
        this.#recordUndo(moved);
    }

    // ---- Undo ----

    async #undo(): Promise<void> {
        if (!this.#undoable || this.readonly) return;
        while (this.#undoStack.length > 0) {
            const group = this.#undoStack[this.#undoStack.length - 1];
            this.#undoStack = this.#undoStack.slice(0, -1);
            this.#syncUndo();
            const all = [...this.#allByColumn().values()].flat();
            const live = group
                .map((m) => ({ m, card: all.find((c) => c.id === m.cardId) }))
                .filter(
                    (x): x is { m: UndoStep; card: KanbanCard } =>
                        !!x.card && x.card.columnId === x.m.toColumnId && !x.card.locked,
                );
            if (live.length === 0) continue; // nothing of this step is where it was left: try the one before
            for (const { m, card } of live) {
                const back = this.#ordered().find((c) => c.id === m.fromColumnId);
                if (back) await this.#runMove(card, back, undefined, undefined, true);
            }
            if (live.length === 1) {
                const back = this.#ordered().find((c) => c.id === live[0].m.fromColumnId);
                this.#announce(
                    this.#labels.undoAnnouncement?.(
                        this.#cardLabel(live[0].card),
                        back?.title ?? "",
                    ),
                );
            } else {
                this.#announce(this.#labels.undoManyAnnouncement?.(live.length));
            }
            return;
        }
    }

    #toggleLane(lane: KanbanLane): void {
        this.#collapsedLanes = this.#collapsedLanes.includes(lane.id)
            ? this.#collapsedLanes.filter((id) => id !== lane.id)
            : [...this.#collapsedLanes, lane.id];
        // The body is rebuilt, so a focused toggle would be lost: focus goes back to this lane's new toggle (P81-T6).
        const active = document.activeElement;
        const hadFocus =
            active instanceof HTMLElement &&
            this.contains(active) &&
            active.classList.contains("kanban-board-lane-toggle");
        this.#onCollapsedLanesChange?.([...this.#collapsedLanes]);
        this.dispatchEvent(
            new CustomEvent<string[]>("lanecollapsechange", {
                detail: [...this.#collapsedLanes],
                bubbles: true,
                composed: true,
            }),
        );
        this.#render();
        if (hadFocus)
            Array.from(this.querySelectorAll<HTMLElement>(".kanban-board-lane"))
                .find((th) => th.getAttribute("data-lane-id") === lane.id)
                ?.querySelector<HTMLElement>(".kanban-board-lane-toggle")
                ?.focus();
    }

    #toggleCollapsed(column: KanbanColumn): void {
        this.#collapsed = this.#collapsed.includes(column.id)
            ? this.#collapsed.filter((id) => id !== column.id)
            : [...this.#collapsed, column.id];
        // The header is rebuilt, so a focused toggle would be lost: focus goes back to this column's new toggle (P81-T3).
        const active = document.activeElement;
        const hadFocus =
            active instanceof HTMLElement &&
            this.contains(active) &&
            active.classList.contains("kanban-board-collapse-button");
        this.#onCollapsedChange?.([...this.#collapsed]);
        this.dispatchEvent(
            new CustomEvent<string[]>("collapsechange", {
                detail: [...this.#collapsed],
                bubbles: true,
                composed: true,
            }),
        );
        this.#render();
        if (hadFocus) {
            const index = this.#ordered().findIndex((c) => c.id === column.id);
            this.querySelectorAll<HTMLElement>("thead .kanban-board-collapse-button")[
                index
            ]?.focus();
        }
    }

    #moveCard(card: KanbanCard, toColumn: KanbanColumn, toIndex?: number, toLaneId?: string): void {
        if (this.readonly || card.locked || card.id in this.#optimistic) return;
        const group = this.#movingGroup(card);
        if (group.length > 1) {
            this.#closeMoveMenu(false);
            void this.#moveGroup(group, toColumn);
            return;
        }
        if (this.#isRefused(card, toColumn, 0, toLaneId)) {
            this.#closeMoveMenu();
            this.#announce(this.#labels.moveBlocked?.(this.#cardLabel(card), toColumn.title));
            return;
        }
        const laneChange = toLaneId !== undefined && toLaneId !== this.#laneOf(card);
        if (toColumn.id === card.columnId && !laneChange) {
            this.#closeMoveMenu();
            return;
        }
        this.#closeMoveMenu(false);
        const from = card.columnId;
        void this.#runMove(card, toColumn, toIndex, toLaneId).then((ok) => {
            if (ok && toColumn.id !== from)
                this.#recordUndo([
                    { cardId: card.id, fromColumnId: from, toColumnId: toColumn.id },
                ]);
        });
    }

    /** The cell holding a card, found by its id wherever the card now is. */
    #cellForCard(cardId: string): HTMLTableCellElement | undefined {
        for (const cell of this.#cellEls.values()) {
            if (cell.dataset.cardId === cardId) return cell;
        }
        return undefined;
    }

    /** A card's own move button, or its cell when there is no button. */
    #cardFocusTarget(cardId: string): HTMLElement | undefined {
        return (
            this.#moveButtonHosts.get(cardId)?.querySelector<HTMLButtonElement>("button") ??
            this.#cellForCard(cardId)
        );
    }

    /** Move the roving cursor to a card and focus it. */
    #focusCard(cardId: string): void {
        const cell = this.#cellForCard(cardId);
        if (!cell) return;
        const previousRow = this.#focusedRow;
        const previousCol = this.#focusedCol;
        this.#focusedRow = Number(cell.dataset.row);
        this.#focusedCol = Number(cell.dataset.col);
        this.#syncFocusState(previousRow, previousCol, false);
        this.#cardFocusTarget(cardId)?.focus({ preventScroll: true });
    }

    #openMoveMenu(card: KanbanCard): void {
        if (this.readonly || card.locked) return;
        this.#openCardId = card.id;
        const currentIndex = this.#moveTargets(card).findIndex((c) => c.id === card.columnId);
        this.#moveActiveIndex = currentIndex >= 0 ? currentIndex : 0;
        this.#syncMoveMenu(card.id);
        this.#moveListEls.get(card.id)?.focus({ preventScroll: true });
    }

    /** Close the open move menu, if any. Returns focus to ITS OWN card's move button — never a shared/last-mounted one (see spec/index.md §10). */
    #closeMoveMenu(refocus = true): void {
        const cardId = this.#openCardId;
        if (cardId === null) return;
        this.#openCardId = null;
        this.#moveActiveIndex = -1;
        this.#syncMoveMenu(cardId);
        if (refocus) this.#focusCard(cardId);
    }

    #moveActiveIndexBy(cardId: string, delta: number): void {
        const card = this.#cards.find((c) => c.id === cardId);
        const count = card ? this.#moveTargets(card).length : this.#ordered().length;
        if (count === 0) return;
        this.#moveActiveIndex = clamp(this.#moveActiveIndex + delta, 0, count - 1);
        this.#syncMoveMenu(cardId);
    }

    #setMoveActiveIndex(cardId: string, index: number): void {
        this.#moveActiveIndex = index;
        this.#syncMoveMenu(cardId);
    }

    /** Update one card's move-button/listbox state attributes in place — no structural rebuild, so open/close/navigate never disturbs the rest of the grid or steals focus. */
    #syncMoveMenu(cardId: string): void {
        const isOpen = this.#openCardId === cardId;
        // <lily-icon-button> passes attributes through to its real inner
        // <button> only once, in its own connectedCallback — it has no
        // attributeChangedCallback, so setting aria-expanded on the HOST
        // after connect is a silent no-op. The real button (already
        // resolved at connect time) must be updated directly.
        const button = this.#moveButtonHosts
            .get(cardId)
            ?.querySelector<HTMLButtonElement>("button");
        button?.setAttribute("aria-expanded", String(isOpen));

        const list = this.#moveListEls.get(cardId);
        if (!list) return;
        if (isOpen) list.removeAttribute("hidden");
        else list.setAttribute("hidden", "");

        if (isOpen && this.#moveActiveIndex >= 0) {
            list.setAttribute(
                "aria-activedescendant",
                this.#moveOptionId(cardId, this.#moveActiveIndex),
            );
        } else {
            list.removeAttribute("aria-activedescendant");
        }

        const card = this.#cards.find((c) => c.id === cardId);
        const options = this.#moveOptionEls.get(cardId) ?? [];
        options.forEach((option, i) => {
            const destination = card ? this.#moveTargets(card)[i] : this.#ordered()[i];
            option.setAttribute(
                "aria-selected",
                String(!!card && destination?.id === card.columnId),
            );
            if (isOpen && i === this.#moveActiveIndex) option.setAttribute("data-active", "");
            else option.removeAttribute("data-active");
        });
    }

    #onMoveListKeydown = (event: KeyboardEvent, card: KanbanCard): void => {
        // The listbox lives inside the currently-focused grid cell, so a
        // keydown here also bubbles up to the grid's own onGridKeydown
        // (attached higher, on <lily-kanban-table>) unless stopped —
        // otherwise ArrowDown/Up would BOTH move the listbox's active
        // option AND move the roving-tabindex grid cursor at once.
        switch (event.key) {
            case "ArrowDown":
                event.preventDefault();
                event.stopPropagation();
                this.#moveActiveIndexBy(card.id, 1);
                break;
            case "ArrowUp":
                event.preventDefault();
                event.stopPropagation();
                this.#moveActiveIndexBy(card.id, -1);
                break;
            case "Home":
                event.preventDefault();
                event.stopPropagation();
                this.#setMoveActiveIndex(card.id, 0);
                break;
            case "End":
                event.preventDefault();
                event.stopPropagation();
                this.#setMoveActiveIndex(card.id, this.#moveTargets(card).length - 1);
                break;
            case "Enter":
            case " ":
                event.preventDefault();
                event.stopPropagation();
                if (this.#moveActiveIndex >= 0)
                    this.#moveCard(card, this.#moveTargets(card)[this.#moveActiveIndex]);
                break;
            case "Escape":
                event.preventDefault();
                event.stopPropagation();
                this.#closeMoveMenu();
                break;
            case "Tab":
                event.stopPropagation();
                // Mirrors theme-picker's own Tab handling: focus moves to the
                // button FIRST (without cancelling the key), so the browser's
                // default Tab proceeds from the picker's position rather than
                // from wherever hiding the focused list would drop focus to.
                this.#cardFocusTarget(card.id)?.focus({ preventScroll: true });
                this.#closeMoveMenu(false);
                break;
            default:
                break;
        }
    };

    // ---------------------------------------------------------------
    // Pointer drag-and-drop (supplementary, never the only path)
    // ---------------------------------------------------------------

    #onCardDragStart = (card: KanbanCard, event: DragEvent): void => {
        if (card.locked) {
            event.preventDefault();
            return;
        }
        this.#draggingCardId = card.id;
        event.dataTransfer?.setData("text/plain", card.id);
        const group = this.#movingGroup(card);
        for (const member of group) this.#cellForCard(member.id)?.setAttribute("data-dragging", "");
        if (this.#dragPreviewText && event.dataTransfer?.setDragImage && this.#rootEl) {
            const preview = document.createElement("div");
            preview.className = "kanban-board-drag-preview";
            preview.textContent = this.#dragPreviewText(group);
            preview.style.position = "absolute";
            preview.style.top = "-1000px";
            this.#rootEl.appendChild(preview);
            event.dataTransfer.setDragImage(preview, 0, 0);
            setTimeout(() => preview.remove(), 0);
        }
    };

    #onCardDragEnd = (): void => {
        this.#draggingCardId = null;
        this.#dropBlocked = false;
        this.querySelectorAll("[data-drop-blocked]").forEach((el) =>
            el.removeAttribute("data-drop-blocked"),
        );
        this.querySelectorAll("[data-dragging]").forEach((el) =>
            el.removeAttribute("data-dragging"),
        );
        this.querySelectorAll("[data-drop-target]").forEach((el) =>
            el.removeAttribute("data-drop-target"),
        );
    };

    // ---- Column reordering ----

    #moveColumnTo(columnId: string, toIndex: number): boolean {
        const moved = reorderColumns(
            this.#ordered().map((c) => c.id),
            columnId,
            toIndex,
        );
        if (!moved) return false;
        const { ids, to } = moved;
        this.#columnOrder = ids;
        this.#onColumnOrderChange?.([...ids]);
        this.dispatchEvent(
            new CustomEvent<string[]>("columnorderchange", {
                detail: [...ids],
                bubbles: true,
                composed: true,
            }),
        );
        const column = this.#columns.find((c) => c.id === columnId);
        if (column)
            this.#announce(this.#labels.columnMoveAnnouncement?.(column.title, to + 1, ids.length));
        this.#render();
        return true;
    }

    #onColumnDragOver = (event: DragEvent, td: HTMLElement, column: KanbanColumn): void => {
        if (!this.#draggingCardId || this.readonly) return;
        // Scroll a container the card is held near the edge of: WebKit and Firefox do not (P81-T4).
        edgeScroll(event, td);
        const card = this.#findCard(this.#draggingCardId);
        const dragging = this.querySelectorAll("[data-dragging]").length;
        const overSlot = this.#layout().rows[Number(td.getAttribute("data-row"))];
        const blocked =
            !!card &&
            this.#isRefused(
                card,
                column,
                Math.max(0, dragging - 1),
                this.#lanes && this.#lanes.length > 0 && overSlot ? overSlot.laneId : undefined,
            );
        this.#dropBlocked = blocked;
        this.querySelectorAll("[data-drop-target], [data-drop-blocked]").forEach((el) => {
            el.removeAttribute("data-drop-target");
            el.removeAttribute("data-drop-blocked");
        });
        td.setAttribute(blocked ? "data-drop-blocked" : "data-drop-target", "");
        // A refused drop is not a drop target: leaving dragover un-prevented makes the browser show its "not allowed" cursor.
        if (blocked) {
            if (event.dataTransfer) event.dataTransfer.dropEffect = "none";
            return;
        }
        event.preventDefault();
        if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
    };

    #onColumnDrop = (column: KanbanColumn, rowIndex: number, event: DragEvent): void => {
        event.preventDefault();
        const cardId = this.#draggingCardId ?? event.dataTransfer?.getData("text/plain");
        this.#draggingCardId = null;
        this.#dropBlocked = false;
        this.querySelectorAll("[data-drop-target], [data-drop-blocked]").forEach((el) => {
            el.removeAttribute("data-drop-target");
            el.removeAttribute("data-drop-blocked");
        });
        this.querySelectorAll("[data-dragging]").forEach((el) =>
            el.removeAttribute("data-dragging"),
        );
        if (this.readonly) return;
        const card = this.#cards.find((c) => c.id === cardId);
        if (!card) return;
        const layout = this.#layout();
        const slot = layout.rows[rowIndex];
        const hasLanes = !!this.#lanes && this.#lanes.length > 0;
        const dropLane = hasLanes && slot ? slot.laneId : undefined;
        const shown =
            (slot
                ? layout.cell.get(cellKey(column.id, slot.laneId))
                : layout.cardsByColumn.get(column.id)) ?? [];
        // A collapsed column shows no cards, so a drop there names no place: it joins the end (P81-T3).
        const overCard = this.#collapsed.includes(column.id)
            ? undefined
            : slot
              ? shown[slot.laneRow]
              : shown[rowIndex];
        const dropIndex = slot ? slot.laneRow : rowIndex;
        if (
            card.columnId === column.id &&
            hasLanes &&
            dropLane !== undefined &&
            dropLane !== this.#laneOf(card)
        ) {
            // Dropped into another lane of its own column: only the lane changes.
            this.#moveCard(card, column, undefined, dropLane);
            return;
        }
        if (card.columnId === column.id) {
            // Dropped on another card of its own column: reorder to that position.
            const from = shown.findIndex((c) => c.id === card.id);
            if (overCard && from >= 0 && from !== dropIndex) {
                this.#onReorder?.(card.id, dropIndex);
                this.#announce(
                    this.#labels.reorderAnnouncement?.(
                        this.#cardLabel(card),
                        dropIndex + 1,
                        shown.length,
                    ),
                );
            }
            return;
        }
        this.#moveCard(card, column, overCard ? dropIndex : undefined, dropLane);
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

    #moveFocus(row: number, col: number, layout: Layout): void {
        const previousRow = this.#focusedRow;
        const previousCol = this.#focusedCol;
        this.#focusedCol = clamp(col, 0, this.#ordered().length - 1);
        this.#focusedRow = clamp(row, 0, layout.maxRows - 1);
        if (this.#focusedRow === previousRow && this.#focusedCol === previousCol) return;
        if (this.#virtualize) {
            this.#revealRow(this.#focusedRow, layout);
            // The target row may have been outside the rendered window: render it, then focus.
            if (!this.#cellEls.get(`${this.#focusedRow}-${this.#focusedCol}`)?.isConnected)
                this.#render();
        }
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

    #reorderCard(delta: 1 | -1, layout: Layout): void {
        if (this.readonly) return;
        const card = this.#cardAt(this.#focusedCol, this.#focusedRow, layout);
        if (!card || card.locked) return;
        const slot = layout.rows[this.#focusedRow];
        const total =
            (slot
                ? layout.cell.get(cellKey(card.columnId, slot.laneId))
                : layout.cardsByColumn.get(card.columnId)
            )?.length ?? 0;
        const laneRow = slot ? slot.laneRow : this.#focusedRow;
        const toIndex = laneRow + delta;
        if (toIndex < 0 || toIndex >= total) return;
        this.#onReorder?.(card.id, toIndex);
        this.#announce(
            this.#labels.reorderAnnouncement?.(this.#cardLabel(card), toIndex + 1, total),
        );
        this.#focusCard(card.id);
    }

    #onGridKeydown = (event: KeyboardEvent): void => {
        if ((event.target as HTMLElement).closest(".kanban-board-field-editor")) return;
        const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-row][data-col]");
        if (!cell) return;
        const layout = this.#layout();
        const maxRows = layout.maxRows;
        const ctrlOrMeta = event.ctrlKey || event.metaKey;
        // The horizontal arrows are visual: in a right-to-left layout the next column is on the left, so ArrowLeft goes forward.
        const key = logicalKey(event.key, isRtl(cell));
        // Ctrl/Cmd+Z undoes the last move while there is one (`undoable`), then the last field edit; Ctrl/Cmd+Shift+Z and Ctrl+Y redo field edits.
        const historyAction =
            (this.#onFieldEdit || this.#editableFields) && !this.readonly
                ? historyKey(event)
                : null;
        if (
            this.#undoable &&
            ctrlOrMeta &&
            !event.altKey &&
            !event.shiftKey &&
            (event.key === "z" || event.key === "Z") &&
            this.#undoStack.length > 0
        ) {
            event.preventDefault();
            void this.#undo();
            return;
        }
        if (historyAction) {
            event.preventDefault();
            this.#stepHistory(historyAction);
            return;
        }
        if (
            this.#undoable &&
            ctrlOrMeta &&
            !event.altKey &&
            !event.shiftKey &&
            (event.key === "z" || event.key === "Z")
        ) {
            event.preventDefault();
            void this.#undo();
            return;
        }
        if (
            this.#movableColumns &&
            event.altKey &&
            event.shiftKey &&
            (key === "ArrowLeft" || key === "ArrowRight")
        ) {
            // Alt+Shift+ArrowLeft/Right: move this cell's column (the keyboard twin of dragging its header).
            event.preventDefault();
            const column = this.#ordered()[this.#focusedCol];
            const to = this.#focusedCol + (key === "ArrowLeft" ? -1 : 1);
            if (column && this.#moveColumnTo(column.id, to)) {
                this.#focusedCol = to;
                this.#render();
                this.#cellEls
                    .get(`${this.#focusedRow}-${this.#focusedCol}`)
                    ?.focus({ preventScroll: true });
            }
            return;
        }
        if (event.key === "F2" && (this.#onTitleEdit || this.#editableTitles)) {
            // F2 with title editing on: rename the card (its fields are edited by clicking them or Tab from the title).
            const card = this.#cardAt(this.#focusedCol, this.#focusedRow, layout);
            if (card && this.#isTitleEditable(card)) {
                event.preventDefault();
                this.#startTitleEdit(card);
                return;
            }
        }
        if (event.key === "F2" && (this.#onFieldEdit || this.#editableFields)) {
            // F2: edit the card's first editable field (the keyboard twin of clicking its value).
            const card = this.#cardAt(this.#focusedCol, this.#focusedRow, layout);
            const first = card
                ? this.#resolvedFields.find((f) => this.#isFieldEditable(f, card))
                : undefined;
            if (card && first) {
                event.preventDefault();
                this.#startFieldEdit(card, first);
            }
            return;
        }
        // Type-ahead in the focused column: letters typed in quick succession move to the next card whose label starts with them.
        // A lone "x" stays the select shortcut when cards are selectable; it joins a prefix already in progress.
        if (isTypeaheadKey(event) && !event.altKey) {
            const now = Date.now();
            const continuing = this.#typeahead.prefix !== "" && now - this.#typeahead.at <= 700;
            const isSelectKey = this.#selectable && (event.key === "x" || event.key === "X");
            if (continuing || !isSelectKey) {
                const state = nextTypeaheadState(this.#typeahead, event.key, now, 700);
                const labelsInColumn = Array.from({ length: maxRows }, (_, row) => {
                    const c = this.#cardAt(this.#focusedCol, row, layout);
                    return c ? this.#cardLabel(c) : "";
                });
                const hit = findTypeaheadMatch(labelsInColumn, this.#focusedRow, state.prefix);
                if (hit !== -1) {
                    this.#typeahead = state;
                    event.preventDefault();
                    this.#moveFocus(hit, this.#focusedCol, layout);
                    return;
                }
            }
        }
        if (
            this.#selectable &&
            !ctrlOrMeta &&
            !event.altKey &&
            (event.key === "x" || event.key === "X")
        ) {
            const target = this.#cardAt(this.#focusedCol, this.#focusedRow, layout);
            if (target && !this.readonly) {
                event.preventDefault();
                this.#toggleSelected(target.id);
            }
            return;
        }
        if (event.altKey && (key === "ArrowLeft" || key === "ArrowRight")) {
            // Alt+ArrowLeft/Right: move the card to the neighbouring column (the keyboard twin of dragging it there).
            event.preventDefault();
            const card = this.#cardAt(this.#focusedCol, this.#focusedRow, layout);
            const destination = this.#ordered()[this.#focusedCol + (key === "ArrowLeft" ? -1 : 1)];
            if (card && destination) this.#moveCard(card, destination);
            return;
        }
        if (event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
            event.preventDefault();
            this.#reorderCard(event.key === "ArrowUp" ? -1 : 1, layout);
            return;
        }
        const move = gridMove(
            event,
            { row: this.#focusedRow, col: this.#focusedCol },
            {
                firstRow: 0,
                lastRow: maxRows - 1,
                lastCol: this.#ordered().length - 1,
                pageStep: pageStepFor(this.#virtualize),
                homeEnd: "column",
                rtl: isRtl(cell),
            },
        );
        if (move) {
            event.preventDefault();
            this.#moveFocus(move.row, move.col, layout);
            return;
        }
        switch (key) {
            case "Enter":
            case " ": {
                event.preventDefault();
                const card = this.#cardAt(this.#focusedCol, this.#focusedRow, layout);
                if (card) this.#openMoveMenu(card);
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
            // An open editor goes with its record, wherever new data has put it.
            const same = active.matches(EDITOR)
                ? this.querySelector(EDITOR)
                : active === cell
                  ? cursor
                  : alike(cell ? cursor : this)[index];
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

        // A structural rebuild cannot preserve focus inside an open move
        // menu; it closes first (mirrors theme-picker's own `#render()`).
        this.#openCardId = null;
        this.#moveActiveIndex = -1;

        const layout = this.#layout();
        const cardsByColumn = layout.cardsByColumn;
        const allByColumn = this.#allByColumn();
        const selectedSet = new Set(this.#selected);
        this.#exportCards = [];
        for (const column of this.#ordered()) {
            for (const card of cardsByColumn.get(column.id) ?? [])
                if (this.#exportScope !== "selected" || selectedSet.has(card.id))
                    this.#exportCards.push(card);
        }
        const maxRows = layout.maxRows;
        const hasLanes = !!this.#lanes && this.#lanes.length > 0;
        this.#focusedCol = clamp(this.#focusedCol, 0, this.#ordered().length - 1);
        this.#focusedRow = clamp(this.#focusedRow, 0, Math.max(maxRows - 1, 0));

        this.#cellEls = new Map();
        this.#moveButtonHosts = new Map();
        this.#moveListEls = new Map();
        this.#moveOptionEls = new Map();

        const extraClass = this.getAttribute("class") ?? "";
        const root = document.createElement("div");
        root.className = `kanban-board ${extraClass}`.trim();
        passThroughAttributes(this, root);
        if (this.readonly) root.setAttribute("data-readonly", "");
        if (this.#fieldLayout === "compact") root.setAttribute("data-field-layout", "compact");

        const table = document.createElement("lily-kanban-table");
        // This board runs its own grid keys, so the table must not run them too.
        table.setAttribute("data-consumer-keys", "true");
        table.setAttribute("label", this.label);
        // See architecture note: <lily-kanban-table> defaults its inner
        // <table> to role="region" (a documented, deliberate quirk kept
        // as-is); setting role="grid" here overrides it via that
        // component's own passThroughAttributes mechanism.
        table.setAttribute("role", "grid");
        if (this.#selectable) table.setAttribute("aria-multiselectable", "true");
        if (this.#virtualize) table.setAttribute("aria-rowcount", String(layout.slots.length + 1));
        if (this.caption) {
            const captionEl = document.createElement("caption");
            captionEl.textContent = this.caption;
            table.appendChild(captionEl);
        }
        table.addEventListener("keydown", this.#onGridKeydown);
        table.addEventListener("focusin", this.#onGridFocusin);

        if (this.#labels.search) {
            if (this.#showSearchLabel) {
                const visible = document.createElement("label");
                visible.className = "kanban-board-search-label";
                visible.htmlFor = `${this.#baseId}-search`;
                visible.textContent = this.#labels.search;
                root.appendChild(visible);
            }
            const input = document.createElement("input");
            input.type = "search";
            input.id = `${this.#baseId}-search`;
            input.className = "search-input kanban-board-search";
            input.setAttribute("aria-label", this.#labels.search);
            input.value = this.search;
            input.addEventListener("keydown", (e) => {
                if (e.key === "Escape" && this.search !== "") {
                    e.preventDefault();
                    this.setAttribute("search", "");
                    this.querySelector<HTMLInputElement>(".kanban-board-search")?.focus();
                }
            });
            input.addEventListener("input", () => {
                this.setAttribute("search", input.value);
                const again = this.querySelector<HTMLInputElement>(".kanban-board-search");
                again?.focus();
                again?.setSelectionRange(input.value.length, input.value.length);
            });
            root.appendChild(input);
        }

        const thead = document.createElement("thead");
        const headRow = document.createElement("tr");
        this.#ordered().forEach((column) => {
            const count = allByColumn.get(column.id)?.length ?? 0;
            const hidden = count - (cardsByColumn.get(column.id)?.length ?? 0);
            const overLimit = column.wipLimit != null && count > column.wipLimit;
            const th = document.createElement("th");
            th.className = "kanban-board-th";
            th.setAttribute("scope", "col");
            if (this.#movableColumns) {
                th.setAttribute("draggable", "true");
                th.addEventListener("dragstart", (event) => {
                    this.#draggingColumnId = column.id;
                    (event as DragEvent).dataTransfer?.setData("text/plain", column.id);
                });
                th.addEventListener("dragover", (event) => {
                    if (this.#draggingColumnId) event.preventDefault();
                });
                th.addEventListener("drop", (event) => {
                    event.preventDefault();
                    const id = this.#draggingColumnId;
                    this.#draggingColumnId = null;
                    if (!id || id === column.id) return;
                    const to = this.#ordered().findIndex((c) => c.id === column.id);
                    if (to >= 0) this.#moveColumnTo(id, to);
                });
            }
            if (hidden > 0) th.setAttribute("data-hidden-count", String(hidden));
            if (column.flag) th.setAttribute("data-flag", column.flag);
            if (column.accent) th.setAttribute("data-accent", column.accent);
            if (overLimit) th.setAttribute("data-over-limit", "");
            const isCollapsed = this.#collapsed.includes(column.id);
            if (isCollapsed) th.setAttribute("data-collapsed", "");
            if (this.#labels.collapseColumn) {
                const toggle = document.createElement("button");
                toggle.type = "button";
                toggle.className = "kanban-board-collapse-button";
                toggle.setAttribute("aria-expanded", String(!isCollapsed));
                toggle.setAttribute("aria-label", this.#labels.collapseColumn(column, isCollapsed));
                toggle.textContent = isCollapsed ? "▸" : "▾";
                toggle.addEventListener("click", () => this.#toggleCollapsed(column));
                th.appendChild(toggle);
            }
            th.appendChild(document.createTextNode(column.title));
            if (column.flag) {
                const flag = document.createElement("span");
                flag.className = "kanban-board-column-flag";
                flag.textContent = column.flag;
                th.appendChild(flag);
            }
            if (this.renderColumnHeader) {
                th.appendChild(
                    this.renderColumnHeader({
                        column,
                        cards: allByColumn.get(column.id) ?? [],
                        count,
                    }),
                );
            }
            if (this.#labels.cardCount) {
                const span = document.createElement("span");
                span.className = "kanban-board-count";
                span.textContent = this.#labels.cardCount(count);
                th.appendChild(span);
            }
            if (overLimit && this.#labels.overLimit) {
                const warn = document.createElement("span");
                warn.className = "kanban-board-wip-warning";
                warn.textContent = this.#labels.overLimit(count, column.wipLimit ?? 0);
                th.appendChild(warn);
            }
            if (this.#labels.addCard && !this.readonly) {
                const add = document.createElement("button");
                add.type = "button";
                add.className = "kanban-board-add-button";
                add.setAttribute("aria-label", this.#labels.addCard(column));
                add.textContent = "+";
                add.addEventListener("click", () => {
                    this.#onAddCard?.(column.id);
                    this.dispatchEvent(
                        new CustomEvent<string>("addcard", {
                            detail: column.id,
                            bubbles: true,
                            composed: true,
                        }),
                    );
                });
                th.appendChild(add);
            }
            headRow.appendChild(th);
        });
        thead.appendChild(headRow);
        table.appendChild(thead);

        const tbody = document.createElement("tbody");
        const windowIdx = this.#windowIndices(layout);
        this.#windowSig = windowIdx.join(",");
        const rowHeight = this.#virtualize?.rowHeight ?? 0;
        let previousIdx = -1;
        const spacer = (rows: number): void => {
            const tr = document.createElement("tr");
            tr.className = "kanban-board-spacer";
            tr.setAttribute("aria-hidden", "true");
            tr.style.height = `${rows * rowHeight}px`;
            const td = document.createElement("td");
            td.colSpan = this.#ordered().length;
            tr.appendChild(td);
            tbody.appendChild(tr);
        };
        for (const slotIndex of windowIdx) {
            if (this.#virtualize && slotIndex - previousIdx > 1)
                spacer(slotIndex - previousIdx - 1);
            previousIdx = slotIndex;
            const item = layout.slots[slotIndex];
            if (item.kind === "lane") {
                const laneRow = document.createElement("tr");
                laneRow.setAttribute("data-lane-row", "");
                const laneTh = document.createElement("th");
                laneTh.className = "kanban-board-lane";
                laneTh.setAttribute("scope", "rowgroup");
                laneTh.colSpan = this.#ordered().length;
                laneTh.setAttribute("data-lane-id", item.lane.id);
                const laneCollapsed = this.#collapsedLanes.includes(item.lane.id);
                if (laneCollapsed) laneTh.setAttribute("data-collapsed", "");
                if (this.#labels.collapseLane) {
                    const toggle = document.createElement("button");
                    toggle.type = "button";
                    toggle.className = "kanban-board-lane-toggle";
                    toggle.setAttribute("aria-expanded", String(!laneCollapsed));
                    toggle.setAttribute(
                        "aria-label",
                        this.#labels.collapseLane(item.lane, laneCollapsed),
                    );
                    toggle.textContent = laneCollapsed ? "▸" : "▾";
                    toggle.addEventListener("click", () => this.#toggleLane(item.lane));
                    laneTh.appendChild(toggle);
                }
                const laneTitle = document.createElement("span");
                laneTitle.className = "kanban-board-lane-title";
                laneTitle.textContent = item.lane.title;
                laneTh.appendChild(laneTitle);
                if (this.#labels.laneCount) {
                    let laneCards = 0;
                    for (const column of this.#ordered())
                        laneCards += layout.cell.get(cellKey(column.id, item.lane.id))?.length ?? 0;
                    const laneCountEl = document.createElement("span");
                    laneCountEl.className = "kanban-board-lane-count";
                    laneCountEl.textContent = this.#labels.laneCount(item.lane, laneCards);
                    laneTh.appendChild(laneCountEl);
                }
                laneRow.appendChild(laneTh);
                tbody.appendChild(laneRow);
                continue;
            }
            const rowIndex = item.rowIndex;
            const tr = document.createElement("tr");
            if (this.#virtualize) tr.setAttribute("aria-rowindex", String(slotIndex + 2));
            if (hasLanes) tr.setAttribute("data-lane-id", item.laneId);
            this.#ordered().forEach((column, colIndex) => {
                const card = this.#cardAt(colIndex, rowIndex, layout);
                const td = document.createElement("td");
                td.className = "kanban-board-td";
                td.setAttribute("role", "gridcell");
                td.setAttribute("data-row", String(rowIndex));
                td.setAttribute("data-col", String(colIndex));
                if (this.#collapsed.includes(column.id)) td.setAttribute("data-collapsed", "");
                const isActive = this.#focusedRow === rowIndex && this.#focusedCol === colIndex;
                td.setAttribute("tabindex", isActive ? "0" : "-1");
                if (column.accent) td.setAttribute("data-accent", column.accent);
                if (card?.locked) td.setAttribute("data-locked", "");
                if (card && this.#selectable && selectedSet.has(card.id)) {
                    td.setAttribute("data-selected", "");
                    td.setAttribute("aria-selected", "true");
                }
                if (this.#selectable) {
                    td.addEventListener("click", (event) => {
                        if ((event.ctrlKey || event.metaKey) && card && !this.readonly) {
                            event.preventDefault();
                            this.#toggleSelected(card.id);
                        }
                    });
                }
                if (card && card.id in this.#optimistic) {
                    td.setAttribute("data-pending", "");
                    td.setAttribute("aria-busy", "true");
                }
                if (card?.flag) {
                    td.setAttribute("data-flag", card.flag);
                    td.setAttribute("aria-describedby", `${this.#baseId}-flag-${card.id}`);
                }
                if (
                    !card &&
                    !hasLanes &&
                    rowIndex === 0 &&
                    this.#labels.emptyColumn &&
                    this.#isEmptyColumn(column, cardsByColumn)
                ) {
                    td.setAttribute("data-empty", "");
                }
                td.addEventListener("dragover", (e) =>
                    this.#onColumnDragOver(e as DragEvent, td, column),
                );
                td.addEventListener("dragleave", () => {
                    td.removeAttribute("data-drop-target");
                    td.removeAttribute("data-drop-blocked");
                });
                td.addEventListener("drop", (e) =>
                    this.#onColumnDrop(column, rowIndex, e as DragEvent),
                );
                if (card && this.#cardAttrs) {
                    for (const [name, value] of Object.entries(this.#cardAttrs(card)))
                        td.setAttribute(name, value);
                }

                if (card) {
                    td.dataset.cardId = card.id;
                    const cardSpan = document.createElement("span");
                    cardSpan.className = "kanban-board-card-title";
                    const editingThisTitle = this.#editingTitle?.cardId === card.id;
                    if (
                        !this.readonly &&
                        !card.locked &&
                        card.draggable !== false &&
                        !editingThisTitle
                    )
                        cardSpan.setAttribute("draggable", "true");
                    cardSpan.addEventListener("dblclick", () => this.#startTitleEdit(card));
                    if (editingThisTitle) {
                        const titleInput = document.createElement("input");
                        titleInput.className = "kanban-board-title-editor";
                        titleInput.type = "text";
                        titleInput.setAttribute(
                            "aria-label",
                            this.#labels.titleEditor
                                ? this.#labels.titleEditor(this.#cardLabel(card))
                                : this.#cardLabel(card),
                        );
                        const editing = this.#editingTitle!;
                        titleInput.value = editing.draft;
                        if (this.#isAt(this.#saving, card.id, TITLE))
                            titleInput.setAttribute("aria-busy", "true");
                        titleInput.addEventListener("input", () => {
                            answered();
                            editing.draft = titleInput.value;
                        });
                        titleInput.addEventListener("keydown", (event) => {
                            event.stopPropagation();
                            if (event.isComposing || event.keyCode === 229) return;
                            if (event.key === "Enter") {
                                event.preventDefault();
                                this.#commitTitleEdit();
                            } else if (event.key === "Escape") {
                                event.preventDefault();
                                if (this.#waitsForSave()) return;
                                const cardId = this.#editingTitle?.cardId;
                                this.#editingTitle = null;
                                this.#render();
                                if (cardId) this.#focusCard(cardId);
                            }
                        });
                        titleInput.addEventListener("blur", () => {
                            if (!this.#replacing)
                                this.#press.left(() => this.#commitTitleEdit(false));
                        });
                        cardSpan.appendChild(titleInput);
                        const answered = this.#dressEditor(
                            titleInput,
                            editing,
                            `${this.#baseId}-title-error`,
                            "kanban-board-title-error",
                        );
                    } else if (this.renderCard) {
                        cardSpan.appendChild(
                            this.renderCard({
                                card,
                                label: this.#cardLabel(card),
                                column,
                                pending: card.id in this.#optimistic,
                            }),
                        );
                    } else if (card.href) {
                        const link = document.createElement("a");
                        link.className = "kanban-board-card-link";
                        link.href = card.href;
                        this.#fillTitle(link, card);
                        cardSpan.appendChild(link);
                    } else {
                        this.#fillTitle(cardSpan, card);
                    }
                    cardSpan.addEventListener("dragstart", (e) =>
                        this.#onCardDragStart(card, e as DragEvent),
                    );
                    cardSpan.addEventListener("dragend", () => this.#onCardDragEnd());
                    td.appendChild(cardSpan);
                    if (!this.renderCard) {
                        if (card.subtitle) {
                            const sub = document.createElement("span");
                            sub.className = "kanban-board-card-subtitle";
                            sub.textContent = card.subtitle;
                            td.appendChild(sub);
                        }
                        if (card.badges?.length) {
                            const badges = document.createElement("span");
                            badges.className = "kanban-board-card-badges";
                            for (const badge of card.badges) {
                                const b = document.createElement("span");
                                b.className = "kanban-board-card-badge";
                                b.textContent = badge;
                                badges.appendChild(b);
                            }
                            td.appendChild(badges);
                        }
                    }
                    if (!this.renderCard && this.#resolvedFields.length > 0) {
                        const fieldsEl = document.createElement("span");
                        fieldsEl.className = "kanban-board-card-fields";
                        for (const f of this.#resolvedFields) {
                            const node = this.#fieldNode(card, f);
                            if (node) fieldsEl.appendChild(node);
                        }
                        td.appendChild(fieldsEl);
                    }
                    if (card.flag) {
                        const flag = document.createElement("span");
                        flag.className = "kanban-board-card-flag";
                        flag.id = `${this.#baseId}-flag-${card.id}`;
                        flag.textContent = card.flag;
                        td.appendChild(flag);
                    }

                    // Gated on labels.moveButton: an unnamed button is worse than
                    // none, and Enter/Space on the cell opens the menu either way.
                    if (this.#labels.moveButton && !this.readonly && !card.locked) {
                        const buttonHost = document.createElement("lily-icon-button");
                        buttonHost.setAttribute("base-class", "kanban-board-move-button");
                        buttonHost.setAttribute("label", this.#labels.moveButton(card));
                        buttonHost.setAttribute("tabindex", "-1");
                        buttonHost.setAttribute("aria-haspopup", "listbox");
                        buttonHost.setAttribute("aria-expanded", "false");
                        buttonHost.setAttribute("aria-controls", this.#moveListId(card.id));
                        buttonHost.appendChild(this.renderMoveButtonIcon());
                        buttonHost.addEventListener("click", () => {
                            if (this.#openCardId === card.id) this.#closeMoveMenu();
                            else this.#openMoveMenu(card);
                        });
                        td.appendChild(buttonHost);
                        this.#moveButtonHosts.set(card.id, buttonHost);
                    }

                    const list = document.createElement("ul");
                    list.className = "kanban-board-move-list";
                    list.id = this.#moveListId(card.id);
                    list.setAttribute("role", "listbox");
                    // Named by the card itself when no menu label is given.
                    list.setAttribute(
                        "aria-label",
                        this.#labels.moveMenuLabel ?? this.#cardLabel(card),
                    );
                    list.setAttribute("tabindex", "-1");
                    list.setAttribute("hidden", "");
                    list.addEventListener("keydown", (e) =>
                        this.#onMoveListKeydown(e as KeyboardEvent, card),
                    );

                    const optionEls: HTMLLIElement[] = [];
                    this.#moveTargets(card).forEach((destination, i) => {
                        const option = document.createElement("li");
                        option.className = "kanban-board-move-option";
                        option.id = this.#moveOptionId(card.id, i);
                        option.setAttribute("role", "option");
                        option.setAttribute(
                            "aria-selected",
                            String(destination.id === card.columnId),
                        );
                        if (this.#isRefused(card, destination))
                            option.setAttribute("aria-disabled", "true");
                        option.textContent = destination.title;
                        option.addEventListener("click", () => this.#moveCard(card, destination));
                        list.appendChild(option);
                        optionEls.push(option);
                    });
                    td.appendChild(list);
                    this.#moveListEls.set(card.id, list);
                    this.#moveOptionEls.set(card.id, optionEls);
                }

                if (
                    !card &&
                    !hasLanes &&
                    rowIndex === 0 &&
                    this.#labels.emptyColumn &&
                    this.#isEmptyColumn(column, cardsByColumn)
                ) {
                    const empty = document.createElement("span");
                    empty.className = "kanban-board-empty";
                    empty.textContent = this.#labels.emptyColumn(column);
                    td.appendChild(empty);
                }
                tr.appendChild(td);
                this.#cellEls.set(`${rowIndex}-${colIndex}`, td);
            });
            tbody.appendChild(tr);
        }
        if (this.#virtualize && layout.slots.length - 1 - previousIdx > 0)
            spacer(layout.slots.length - 1 - previousIdx);
        table.appendChild(tbody);
        if (this.renderColumnFooter) {
            const tfoot = document.createElement("tfoot");
            const frow = document.createElement("tr");
            for (const column of this.#ordered()) {
                const fcell = document.createElement("td");
                fcell.className = "kanban-board-td kanban-board-column-footer";
                if (column.accent) fcell.setAttribute("data-accent", column.accent);
                const cardsAll = allByColumn.get(column.id) ?? [];
                fcell.appendChild(
                    this.renderColumnFooter({ column, cards: cardsAll, count: cardsAll.length }),
                );
                frow.appendChild(fcell);
            }
            tfoot.appendChild(frow);
            table.appendChild(tfoot);
        }
        if (
            this.#labels.exportHeaders &&
            (this.#labels.copy ||
                this.#labels.exportCsv ||
                this.#labels.exportTsv ||
                this.#labels.exportExcel)
        ) {
            const group = document.createElement("div");
            group.className = "kanban-board-export";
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
                button.className = "kanban-board-export-button";
                button.setAttribute("data-kanban-export-format", format);
                button.disabled = this.#exportCards.length === 0;
                button.textContent = text;
                button.addEventListener("click", () => this.#runExport(format));
                group.appendChild(button);
            }
            root.appendChild(group);
        }
        this.#undoBtn = null;
        if (this.#undoable && this.#labels.undo && !this.readonly) {
            const undoBtn = document.createElement("button");
            undoBtn.type = "button";
            undoBtn.className = "kanban-board-undo-button";
            undoBtn.textContent = this.#labels.undo;
            undoBtn.disabled = this.#undoStack.length === 0;
            undoBtn.addEventListener("click", () => void this.#undo());
            root.appendChild(undoBtn);
            this.#undoBtn = undoBtn;
        }
        // The scroll area is structural: a virtualized board renders only the rows in view inside it.
        const scroll = document.createElement("div");
        scroll.className = this.#virtualize ? "kanban-board-scroll" : "kanban-board-body";
        if (this.#virtualize) {
            scroll.style.height = `${this.#virtualize.height}px`;
            scroll.style.overflow = "auto";
            scroll.addEventListener("scroll", () => this.#onScroll());
        }
        scroll.appendChild(table);
        root.appendChild(scroll);
        this.#scrollEl = scroll;

        const status = document.createElement("p");
        status.className = "kanban-board-status";
        status.setAttribute("aria-live", "polite");
        status.textContent = this.#statusMessage;
        root.appendChild(status);

        const restoreFocus = this.#keepFocus();
        this.#replacing = true;
        this.replaceChildren(root);
        this.#replacing = false;
        upgradeNestedCustomElements(root);
        if (this.#virtualize) scroll.scrollTop = this.#scrollTop;
        restoreFocus();

        this.#rootEl = root;
        this.#tableEl = table;
        this.#statusEl = status;
    }
}
