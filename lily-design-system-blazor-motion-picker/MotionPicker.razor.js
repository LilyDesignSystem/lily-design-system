// The motion picker's browser code: a static web asset of the package, imported by MotionPicker.razor.cs. Nothing here is built from a
// string, so it runs under script-src 'self' (tasks.md P108-T1). Tests: tests/js/motion-picker.test.mjs.

/** A value kept in localStorage, or null where it cannot be read. */
export function readStorage(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

/** Does the device ask for reduced motion? */
export function prefersReducedMotion() {
    return (
        typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches
    );
}

/** Sets <html data-motion>. The choice is kept when a storage key is given. */
export function applyMotion(motion, storageKey) {
    document.documentElement.setAttribute("data-motion", motion);
    if (!storageKey) return;
    try {
        localStorage.setItem(storageKey, motion);
    } catch {
        // Storage is off or full: the choice still applies.
    }
}
