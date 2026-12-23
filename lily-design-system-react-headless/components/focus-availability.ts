/** A hidden or disabled control cannot receive focus when a panel opens. */
export function available(element: HTMLElement): boolean {
    if (
        element.matches(':disabled, input[type="hidden"]') ||
        element.closest('[hidden], [inert], [aria-hidden="true"]')
    )
        return false;
    for (let parent = element.parentElement; parent; parent = parent.parentElement) {
        if (
            parent.matches("details:not([open])") &&
            !parent.querySelector(":scope > summary")?.contains(element)
        ) {
            return false;
        }
    }
    if (typeof element.checkVisibility === "function") {
        return element.checkVisibility({ visibilityProperty: true } as CheckVisibilityOptions);
    }
    const view = element.ownerDocument.defaultView;
    if (view?.getComputedStyle(element).visibility === "hidden") return false;
    for (let node: Element | null = element; node; node = node.parentElement) {
        if (view?.getComputedStyle(node).display === "none") return false;
    }
    return true;
}
