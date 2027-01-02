// What the data grid, and the kanban board, calendar and Gantt chart that depend on it, ask of the page (tasks.md P108-T1): focus,
// scrolling, a saved view and a file to save. A static web asset of this package, so it runs under script-src 'self'.
// Tests: tests/js/grid-dom.test.mjs.

const at = (id) => document.getElementById(id);
const quietly = { preventScroll: true };

/** Moves focus to an element without scrolling the page to it. */
export function focusOn(id) {
    at(id)?.focus(quietly);
}

/** The same, but only when focus is nowhere: never over somewhere the person went. */
export function focusIfLost(id) {
    if (!document.activeElement || document.activeElement === document.body) focusOn(id);
}

/** The same, but only when the window itself is not in use. */
export function focusIfAway(id) {
    if (!document.hasFocus()) focusOn(id);
}

/** Moves focus to a cell's chosen radio, or its first one that is enabled. */
export function focusRadio(cellId) {
    const cell = at(cellId);
    (
        cell?.querySelector("input[type=radio]:checked:enabled") ??
        cell?.querySelector("input[type=radio]:enabled")
    )?.focus(quietly);
}

/** Moves focus to an editor. The text of a text field is selected, or the caret put at its end. */
export function focusEditor(id, caretAtEnd) {
    const editor = at(id);
    if (!editor) return;
    editor.focus();
    if (editor.tagName !== "INPUT" || editor.type !== "text") return;
    if (caretAtEnd) editor.setSelectionRange(editor.value.length, editor.value.length);
    else editor.select();
}

/** Puts a focus that a render dropped back in the editor. Is the person in it now? */
export function keepEditor(id) {
    const editor = at(id);
    if (!document.activeElement || document.activeElement === document.body) editor?.focus(quietly);
    return !!editor && document.activeElement === editor;
}

/** Whether a number or date box is half filled ("12e"), which its value reports as blank. */
export function isHalfFilled(id) {
    return !!at(id)?.validity?.badInput;
}

/** Sets a control's value, which a select keeps when its rendered value has not changed. */
export function setValue(id, value) {
    const control = at(id);
    if (control) control.value = value;
}

/** Shows a checkbox as neither checked nor unchecked: markup cannot say it. */
export function setIndeterminate(id, mixed) {
    const checkbox = at(id);
    if (checkbox) checkbox.indeterminate = mixed;
}

export function readScroll(id) {
    return at(id)?.scrollTop ?? 0;
}

export function setScroll(id, top) {
    const region = at(id);
    if (region) region.scrollTop = top;
}

/** The view kept under a key, or null where storage cannot be read. */
export function readStorage(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

export function writeStorage(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch {
        // Storage is off or full: the view still works, and is not kept.
    }
}

/** Offers a file to save. */
export function saveFile(name, type, bytes) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([bytes], { type }));
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href));
}

/** Each task's bar in a Gantt chart, as {w, h, b: {task: [left, right, top, bottom]}} in the scroll region's own coordinates. */
export function measureBars(id) {
    const region = at(id);
    if (!region) return null;
    const origin = region.getBoundingClientRect();
    const dx = region.scrollLeft - origin.left;
    const dy = region.scrollTop - origin.top;
    const bars = {};
    for (const row of region.querySelectorAll("tr[data-task-id]")) {
        const cells = [...row.querySelectorAll("td[data-in-range]")];
        if (cells.length === 0) continue;
        const first = cells[0].getBoundingClientRect();
        const last = cells.at(-1).getBoundingClientRect();
        bars[row.dataset.taskId] = [
            first.left + dx,
            last.right + dx,
            first.top + dy,
            first.bottom + dy,
        ];
    }
    return JSON.stringify({ w: region.scrollWidth, h: region.scrollHeight, b: bars });
}
