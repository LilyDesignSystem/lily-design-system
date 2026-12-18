// Where focus goes when a record editor's dialog opens, and how the keyboard scrolls its body (tasks.md P86-T6).
//
// shared/dialog-body.ts is the one source; bin/sync-shared-modules copies it into each record-editor package.

const FOCUSABLE =
    ":is(input:not([type='hidden']), textarea, select, button, summary, [tabindex]):not([disabled], [tabindex='-1'])";

// In a closed <details> only its summary can take focus.
const reachable = (element: HTMLElement): boolean => {
    const closed = element.closest("details:not([open])");
    return !closed || (element.matches("summary") && element.parentElement === closed);
};

/**
 * The element to focus on opening: one with autofocus, as natively, else the body's first control, not the close button,
 * since the person opened the editor to type. A radio group is entered at its checked radio, as Tab enters it.
 */
export function firstField(dialog: HTMLElement): HTMLElement | null {
    const chosen = dialog.querySelector<HTMLElement>("[autofocus]");
    if (chosen) return chosen;
    const controls = [
        ...dialog.querySelectorAll<HTMLElement>(`.record-editor-dialog-body ${FOCUSABLE}`),
    ].filter(reachable);
    const [first] = controls;
    if (!(first instanceof HTMLInputElement) || first.type !== "radio" || !first.name)
        return first ?? null;
    return (
        controls.find(
            (each) => each instanceof HTMLInputElement && each.name === first.name && each.checked,
        ) ?? first
    );
}

/**
 * Makes a body that overflows a tab stop, and a region named by the heading, so the keyboard can scroll it when nothing
 * inside can take focus (WCAG 2.1.1; axe scrollable-region-focusable), and takes that back when it fits. Call it when the
 * dialog opens, and the returned function when it closes: a closed dialog watches nothing.
 */
export function watchScrollingBody(body: HTMLElement, headingId: string): () => void {
    const check = () => {
        if (body.scrollHeight > body.clientHeight || body.scrollWidth > body.clientWidth) {
            body.tabIndex = 0;
            body.setAttribute("role", "region");
            body.setAttribute("aria-labelledby", headingId);
            body.setAttribute("data-scrollable", "");
        } else {
            for (const name of ["tabindex", "role", "aria-labelledby", "data-scrollable"])
                body.removeAttribute(name);
        }
    };
    check();
    // A test environment may have none.
    if (typeof ResizeObserver === "undefined") return () => {};
    const observer = new ResizeObserver(check);
    for (const each of [body, ...body.children]) observer.observe(each);
    return () => observer.disconnect();
}
