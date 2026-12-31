// The share picker's browser code: a static web asset of the package, imported by SharePicker.razor.cs. Nothing here is built from a string, so
// it runs under script-src 'self' (tasks.md P108-T1). Tests: tests/js/share-picker.test.mjs.

/** Is there a native share sheet? */
export function canShare() {
    return typeof navigator.share === "function";
}

/** Can the page write to the clipboard? */
export function canCopy() {
    return typeof navigator.clipboard?.writeText === "function";
}

/**
 * Opens the native share sheet, and says what came of it rather than throwing: "shared", "dismissed" (a rejection is almost always
 * the person closing the sheet, which must not open the list as well) or "unsupported".
 */
export async function share(url, title, text) {
    if (!canShare()) return "unsupported";
    try {
        await navigator.share({ url, title, text });
        return "shared";
    } catch {
        return "dismissed";
    }
}

/** Copies the URL. False when the browser has no clipboard or refuses. */
export async function copy(url) {
    if (!canCopy()) return false;
    try {
        await navigator.clipboard.writeText(url);
        return true;
    } catch {
        return false;
    }
}
