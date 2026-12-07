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

/** Enters a cell and focuses its first widget. False, and nothing changes, when it has none. */
export function enterCell(cell: Element): boolean {
    const first = widgetsIn(cell)[0];
    if (!first) return false;
    markEntered(cell);
    first.focus();
    return true;
}

/** Takes an entered cell's widgets out of the tab order again. */
export function leaveCell(cell: Element): void {
    if (cell.getAttribute("data-grid-entered") !== "true") return;
    cell.removeAttribute("data-grid-entered");
    setWidgetTabindex(cell, "-1");
}
