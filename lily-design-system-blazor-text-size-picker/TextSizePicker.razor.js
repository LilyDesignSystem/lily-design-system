// The text size picker's browser code: a static web asset of the package, imported by TextSizePicker.razor.cs. Nothing here is built from a
// string, so it runs under script-src 'self' (tasks.md P108-T1). Tests: tests/js/text-size-picker.test.mjs.

/** A value kept in localStorage, or null where it cannot be read. */
export function readStorage(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

/** Sets <html data-text-size>. The choice is kept when a storage key is given. */
export function applySize(size, storageKey) {
    document.documentElement.setAttribute("data-text-size", size);
    if (!storageKey) return;
    try {
        localStorage.setItem(storageKey, size);
    } catch {
        // Storage is off or full: the choice still applies.
    }
}
