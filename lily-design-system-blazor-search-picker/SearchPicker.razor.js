// The search picker's browser code: a static web asset of the package, imported by SearchPicker.razor.cs. Nothing here is built from a string, so
// it runs under script-src 'self' (tasks.md P108-T1). Tests: tests/js/search-picker.test.mjs.

/**
 * Has focus left the picker? Asked once the move that raised focusout is over. Focus on an element decides at once. Focus on nothing
 * (Safari does not focus a clicked button) waits for the click that caused it: only a click outside the picker is a departure.
 */
export function focusLeft(panelId, clickWait) {
    return new Promise((resolve) => {
        setTimeout(() => {
            const root = document.getElementById(panelId)?.parentElement;
            if (!root) return resolve(false);
            const active = document.activeElement;
            if (active && active !== document.body && active !== document.documentElement)
                return resolve(!root.contains(active));
            const finish = (left) => {
                document.removeEventListener("click", clicked, true);
                clearTimeout(timer);
                resolve(left);
            };
            const clicked = (event) => finish(!root.contains(event.target));
            const timer = setTimeout(() => finish(false), clickWait);
            document.addEventListener("click", clicked, true);
        });
    });
}
