// The colour picker's browser code: a static web asset of the package, imported by ColorPicker.razor.cs. Nothing here is built from a string, so
// it runs under script-src 'self' (tasks.md P108-T1). Tests: tests/js/color-picker.test.mjs.

/**
 * Stops the browser's own ArrowUp and ArrowDown on a palette radio (the picker moves a whole row instead) and Enter in the hex and
 * name fields (which would submit the form): Blazor cannot prevent a default for some keys only.
 */
export function watchKeys(id) {
    const root = document.getElementById(id);
    if (!root || root.dataset.lilyKeys !== undefined) return;
    root.dataset.lilyKeys = "";
    root.addEventListener("keydown", (event) => {
        const { key, target } = event;
        const row =
            (key === "ArrowUp" || key === "ArrowDown") &&
            target.type === "radio" &&
            target.closest(".color-picker-palette");
        if (row || (key === "Enter" && target.matches(".color-picker-hex, .color-picker-name")))
            event.preventDefault();
    });
}
