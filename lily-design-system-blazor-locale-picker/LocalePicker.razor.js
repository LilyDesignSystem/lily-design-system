// The locale picker's browser code: a static web asset of the package, imported by LocalePicker.razor.cs. Nothing here is built from a
// string, so it runs under script-src 'self' (tasks.md P108-T1). Tests: tests/js/locale-picker.test.mjs.

/** A value kept in localStorage, or null where it cannot be read. */
export function readStorage(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

/** The languages the browser asks for, most wanted first. */
export function languages() {
    if (navigator.languages?.length) return [...navigator.languages];
    return navigator.language ? [navigator.language] : [];
}

/** Sets <html lang>, and <html dir> when a direction is given. The choice is kept when a storage key is given. */
export function applyLocale(tag, dir, code, storageKey) {
    document.documentElement.setAttribute("lang", tag);
    if (dir) document.documentElement.setAttribute("dir", dir);
    if (!storageKey) return;
    try {
        localStorage.setItem(storageKey, code);
    } catch {
        // Storage is off or full: the choice still applies.
    }
}
