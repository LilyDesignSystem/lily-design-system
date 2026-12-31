// The Markdown editor's browser code: a static web asset of the package, imported by MarkdownEditor.razor.cs. Nothing here is built from a string, so
// it runs under script-src 'self' (tasks.md P108-T1). Tests: tests/js/markdown-editor.test.mjs.

/** The selection of the text field, as [start, end], or null when it is not there. */
export function readSelection(id) {
    const field = document.getElementById(id);
    return field ? [field.selectionStart, field.selectionEnd] : null;
}

/**
 * Puts a tool's text in the field and selects start to end. It goes through the browser's editing pipeline where there is one, so
 * that undo and redo keep working; otherwise the value is set directly.
 */
export function applyEdit(id, text, start, end) {
    const field = document.getElementById(id);
    if (!field) return;
    field.focus();
    field.select();
    const inserted = document.execCommand?.("insertText", false, text);
    if (!inserted || field.value !== text) {
        field.value = text;
        field.dispatchEvent(new Event("input", { bubbles: true }));
    }
    field.setSelectionRange(start, end);
}

/** Does the toolbar before the field read right to left? The page may set the direction on an ancestor or in a stylesheet. */
export function toolbarIsRtl(id) {
    const toolbar = document.getElementById(id)?.previousElementSibling;
    return !!toolbar && getComputedStyle(toolbar).direction === "rtl";
}
