/**
 * Widgets inside a data grid's cells (APG grid, interactive cell contents), as plain DOM functions: they are not tab stops
 * until a cell is entered, so Tab leaves the grid in one step. Framework-neutral, so every catalog behaves the same
 * (tasks.md P12-T11). The grid's own controls carry `data-grid-own` and are never touched.
 */

export const WIDGET_SELECTOR =
    'a[href], button, input, select, textarea, summary, [contenteditable="true"]';

/** The widgets a consumer put in a cell, never the grid's own controls. */
export function widgetsIn(cell: Element): HTMLElement[] {
    return Array.from(cell.querySelectorAll<HTMLElement>(WIDGET_SELECTOR)).filter(
        (el) => !el.closest("[data-grid-own]"),
    );
}

function setWidgetTabindex(cell: Element, value: "0" | "-1"): void {
    for (const widget of widgetsIn(cell)) widget.setAttribute("tabindex", value);
}

/** Takes every widget in the body cells out of the tab order, except in a cell that has been entered. */
export function normaliseWidgets(root: Element): void {
    for (const cell of root.querySelectorAll(".data-table-body [data-row][data-col]")) {
        if (cell.getAttribute("data-grid-entered") === "true") continue;
        setWidgetTabindex(cell, "-1");
    }
}

/** Marks a cell entered: its widgets are tab stops while focus stays inside it. */
export function markEntered(cell: Element): void {
    cell.setAttribute("data-grid-entered", "true");
    setWidgetTabindex(cell, "0");
}

/**
 * Enters a cell and focuses its first widget that takes focus: the browser refuses a disabled, hidden or inert one, so it
 * is passed over. False, and the cell is not entered, when none does.
 */
export function enterCell(cell: Element): boolean {
    const widgets = widgetsIn(cell);
    if (widgets.length === 0) return false;
    markEntered(cell);
    // Enter a native radio group at its current choice, falling back to the first enabled option.
    const checked = widgets.find((widget) =>
        widget.matches(".data-grid-radio-group input:checked:enabled"),
    );
    if (checked) {
        checked.focus();
        if (checked.matches(":focus")) return true;
    }
    for (const widget of widgets) {
        widget.focus();
        if (widget.matches(":focus")) return true;
    }
    leaveCell(cell);
    return false;
}

/** Takes an entered cell's widgets out of the tab order again. */
export function leaveCell(cell: Element): void {
    if (cell.getAttribute("data-grid-entered") !== "true") return;
    cell.removeAttribute("data-grid-entered");
    setWidgetTabindex(cell, "-1");
}

/** Escape separators in the row id so (a-b, c) and (a, b-c) cannot share a native group. */
export function radioGroupName(gridId: string, rowId: string, columnId: string): string {
    return `${gridId}-${rowId.replace(/%/g, "%25").replace(/-/g, "%2D")}-${columnId}`;
}

/** A browser has already toggled the group by the time change fires. Undo that
 * native change on rejection without firing a second change or stealing focus. */
export function chooseRadio(
    input: HTMLInputElement,
    previous: unknown,
    commit: () => boolean,
): void {
    if (!input.isConnected || !input.checked || input.disabled) return;
    if (commit()) return;
    const group = input.closest("fieldset")!;
    for (const radio of group.querySelectorAll<HTMLInputElement>('input[type="radio"]')) {
        radio.checked = radio.value === previous;
    }
}
