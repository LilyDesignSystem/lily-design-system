/** Handle a key on the focusable region. Descendant controls own their keys.
 * Read the document direction and motion preference at the time of the press. */
export function scrollHorizontal(
    region: HTMLElement,
    event: KeyboardEvent,
    step: number,
    animated = true,
): void {
    if (
        event.target !== region ||
        event.defaultPrevented ||
        event.isComposing ||
        event.keyCode === 229 ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
    )
        return;
    const { key } = event;
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
    const doc = region.ownerDocument;
    const view = doc.defaultView;
    const relative = key === "ArrowLeft" || key === "ArrowRight";
    let left = 0;
    if (relative) left = key === "ArrowRight" ? step : -step;
    else if (key === "End")
        left =
            view?.getComputedStyle(region).direction === "rtl"
                ? -region.scrollWidth
                : region.scrollWidth;
    event.preventDefault();
    if (!animated) {
        region.scrollLeft = relative ? region.scrollLeft + left : left;
        return;
    }
    const reduced =
        doc.documentElement.getAttribute("data-motion") === "reduce" ||
        view?.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const behavior = reduced ? "instant" : "smooth";
    if (relative) region.scrollBy({ left, behavior });
    else region.scrollTo({ left, behavior });
}
