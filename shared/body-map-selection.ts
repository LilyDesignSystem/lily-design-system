/** Only a shape inside this drawing can activate a region. Leave embedded
 * controls and cancelled clicks to the consumer. */
export function clickedRegion(
    event: Pick<Event, "currentTarget" | "target" | "defaultPrevented">,
    regions: readonly { id: string }[],
) {
    const figure = event.currentTarget as Element | null;
    const target = event.target as Element | null;
    if (
        event.defaultPrevented ||
        !target?.closest ||
        !figure ||
        figure.closest("fieldset")?.matches(":disabled")
    )
        return;
    const control = target.closest(
        "button, input, select, textarea, label, a[href], [contenteditable], [role=button]",
    );
    if (control && figure.contains(control)) return;
    const shape = target.closest("[data-region]");
    if (!shape || !figure.contains(shape)) return;
    const id = shape.getAttribute("data-region");
    return id && regions.some((region) => region.id === id) ? id : undefined;
}

export function toggleRegion(selected: readonly string[], id: string) {
    return selected.includes(id) ? selected.filter((value) => value !== id) : [...selected, id];
}

/** Native reset can change a checkbox whose framework binding stayed
 * unchanged. Reconcile only this map's list, never the caller's drawing. */
export function restoreRegions(
    group: HTMLFieldSetElement | null | undefined,
    selected: readonly string[],
) {
    for (const box of group?.querySelectorAll<HTMLInputElement>(
        ':scope > .body-map-regions input[type="checkbox"]',
    ) ?? []) {
        box.checked = selected.includes(box.value);
    }
}

/** A consumer may replace the drawing or rename shapes independently of
 * selection updates. Ignore our own data-selected writes. */
export function markRegions(figure: Element, selected: readonly string[]) {
    const chosen = new Set(selected);
    const mark = () => {
        for (const shape of figure.querySelectorAll("[data-region]")) {
            if (chosen.has(shape.getAttribute("data-region")!))
                shape.setAttribute("data-selected", "true");
            else shape.removeAttribute("data-selected");
        }
    };
    mark();
    // Server renderers may expose a window stub without browser APIs.
    const Observer =
        typeof MutationObserver === "undefined"
            ? undefined
            : figure.ownerDocument.defaultView?.MutationObserver;
    if (!Observer) return () => {};
    const observer = new Observer(mark);
    observer.observe(figure, { subtree: true, childList: true, attributeFilter: ["data-region"] });
    return () => observer.disconnect();
}
