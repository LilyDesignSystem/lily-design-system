// The filter builder's browser code: a static web asset of the package, imported by FilterBuilder.razor.cs. Nothing here is built from a string, so
// it runs under script-src 'self' (tasks.md P108-T1). Tests: tests/js/filter.test.mjs.

/** Moves focus to the first element that matches, if there is one. */
export function focusOn(selector) {
    document.querySelector(selector)?.focus();
}
