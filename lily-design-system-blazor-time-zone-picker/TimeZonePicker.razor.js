// The time zone picker's browser code: a static web asset of the package, imported by TimeZonePicker.razor.cs. Nothing here is built from a
// string, so it runs under script-src 'self' (tasks.md P108-T1). Tests: tests/js/time-zone-picker.test.mjs.

/** A value kept in localStorage, or null where it cannot be read. */
export function readStorage(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

/** The reader's own time zone, or null where the browser does not say. */
export function systemZone() {
    return new Intl.DateTimeFormat().resolvedOptions().timeZone || null;
}

/** Sets <html data-time-zone>. The choice is kept when a storage key is given. */
export function applyZone(zone, storageKey) {
    document.documentElement.setAttribute("data-time-zone", zone);
    if (!storageKey) return;
    try {
        localStorage.setItem(storageKey, zone);
    } catch {
        // Storage is off or full: the choice still applies.
    }
}
