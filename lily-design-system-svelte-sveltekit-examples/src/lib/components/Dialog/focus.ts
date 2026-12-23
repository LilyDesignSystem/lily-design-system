export const FOCUSABLE = `button, [href], input, select, textarea, summary, [contenteditable]:not([contenteditable="false"]), [tabindex]:not([tabindex="-1"])`;

/**
 * Whether an element inside a container can take focus: not disabled, and not in a hidden or inert part, nor in a
 * closed <details> other than as its summary (the Roadmaps audit, 2026-12-16).
 */
export function canFocus(el: HTMLElement): boolean {
    if (
        el.matches(":disabled, input[type=hidden]") ||
        el.closest('[hidden],[inert],[aria-hidden="true"]')
    )
        return false;
    for (let parent = el.parentElement; parent; parent = parent.parentElement) {
        if (
            parent.matches("details:not([open])") &&
            !parent.querySelector(":scope > summary")?.contains(el)
        )
            return false;
    }
    return rendered(el);
}

/**
 * Whether CSS shows it: not under `display: none`, not `visibility: hidden` (tasks.md P87-T14). `checkVisibility` where the
 * browser has it (Baseline 2024); otherwise its own and its ancestors' computed styles, as in jsdom.
 */
function rendered(el: HTMLElement): boolean {
    if (typeof el.checkVisibility === "function")
        return el.checkVisibility({
            visibilityProperty: true,
            checkVisibilityCSS: true,
        } as CheckVisibilityOptions);
    const view = el.ownerDocument.defaultView;
    if (!view || view.getComputedStyle(el).visibility === "hidden") return false;
    for (let node: Element | null = el; node; node = node.parentElement)
        if (view.getComputedStyle(node).display === "none") return false;
    return true;
}

/** The element marked autofocus, else the first that can take focus. */
export function firstFocusable(node: Element, preferAutofocus = true): HTMLElement | undefined {
    const auto = preferAutofocus && node.querySelector?.<HTMLElement>("[autofocus]");
    if (auto && canFocus(auto)) return auto;
    for (const el of node.querySelectorAll<HTMLElement>(FOCUSABLE)) {
        if (canFocus(el)) return el;
    }
    return undefined;
}
