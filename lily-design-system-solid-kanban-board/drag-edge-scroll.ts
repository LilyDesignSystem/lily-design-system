/**
 * Scrolling while dragging (tasks.md P81-T4). Chromium scrolls a container when a dragged item is held near its edge;
 * WebKit and Firefox do not, so a card could not be dragged to a column scrolled out of view. A board calls
 * `edgeScroll` from each `dragover` (browsers repeat it while the pointer rests), and the nearest container that can
 * scroll on each axis moves by a step that grows as the pointer nears its edge.
 *
 * The edge is a behaviour threshold, not a visual size: at most 48 CSS pixels, and never more than a quarter of the
 * container, so a narrow container keeps a middle where nothing scrolls. Deltas are physical (`scrollBy`), which is
 * right in a right-to-left layout too: the pointer at the right edge always shows what is to the right.
 */

/** The widest edge band, in CSS pixels. */
export const EDGE = 48;
/** The largest step for one `dragover`, in CSS pixels. */
export const MAX_STEP = 16;

/**
 * How far to scroll along one axis: negative near `start`, positive near `end`, 0 in the middle or outside.
 * The step grows linearly from 1 at the inner side of the band to `MAX_STEP` at the container's edge.
 */
export function edgeScrollDelta(pointer: number, start: number, end: number): number {
    const size = end - start;
    if (!(size > 0) || pointer < start || pointer > end) return 0;
    const edge = Math.min(EDGE, size / 4);
    const step = (depth: number) => Math.max(1, Math.round((depth / edge) * MAX_STEP));
    if (pointer < start + edge) return -step(start + edge - pointer);
    if (pointer > end - edge) return step(pointer - (end - edge));
    return 0;
}

type Axis = "x" | "y";

function canScroll(el: Element, axis: Axis): boolean {
    const overflow = getComputedStyle(el)[axis === "x" ? "overflowX" : "overflowY"];
    const scrollable =
        el === document.scrollingElement || overflow === "auto" || overflow === "scroll";
    return (
        scrollable &&
        (axis === "x" ? el.scrollWidth > el.clientWidth : el.scrollHeight > el.clientHeight)
    );
}

/** The nearest ancestor of `from` (itself included) that can scroll along `axis`, or the page. */
export function scrollContainer(from: Element, axis: Axis): Element | null {
    for (let el: Element | null = from; el; el = el.parentElement) {
        if (canScroll(el, axis)) return el;
    }
    return null;
}

/** Scroll the containers around `from` when the drag pointer is near one of their edges. Returns whether it scrolled. */
export function edgeScroll(event: DragEvent, from: Element | null | undefined): boolean {
    if (!from) return false;
    let scrolled = false;
    for (const axis of ["x", "y"] as const) {
        const box = scrollContainer(from, axis);
        if (!box) continue;
        const page = box === document.scrollingElement;
        const rect = page
            ? { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight }
            : box.getBoundingClientRect();
        const delta =
            axis === "x"
                ? edgeScrollDelta(event.clientX, rect.left, rect.right)
                : edgeScrollDelta(event.clientY, rect.top, rect.bottom);
        if (delta === 0) continue;
        if (page) window.scrollBy(axis === "x" ? delta : 0, axis === "y" ? delta : 0);
        else box.scrollBy(axis === "x" ? delta : 0, axis === "y" ? delta : 0);
        scrolled = true;
    }
    return scrolled;
}
