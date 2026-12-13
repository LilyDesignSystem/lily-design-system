// @vitest-environment jsdom
// Scrolling while dragging (tasks.md P81-T4).
import { afterEach, describe, expect, test, vi } from "vitest";
import { EDGE, MAX_STEP, edgeScroll, edgeScrollDelta, scrollContainer } from "./drag-edge-scroll";

describe("edgeScrollDelta", () => {
    test("nothing in the middle, or outside the container", () => {
        expect(edgeScrollDelta(200, 0, 400)).toBe(0);
        expect(edgeScrollDelta(-5, 0, 400)).toBe(0);
        expect(edgeScrollDelta(405, 0, 400)).toBe(0);
    });

    test("backwards near the start, forwards near the end, fastest at the edge", () => {
        expect(edgeScrollDelta(0, 0, 400)).toBe(-MAX_STEP);
        expect(edgeScrollDelta(400, 0, 400)).toBe(MAX_STEP);
        const near = edgeScrollDelta(400 - EDGE / 2, 0, 400);
        expect(near).toBeGreaterThan(0);
        expect(near).toBeLessThan(MAX_STEP);
    });

    test("the band is at most a quarter of a narrow container", () => {
        // 100 wide: the band is 25, so 30 from the start is the quiet middle.
        expect(edgeScrollDelta(30, 0, 100)).toBe(0);
        expect(edgeScrollDelta(20, 0, 100)).toBeLessThan(0);
    });

    test("the slowest step is one pixel, just inside the band", () => {
        expect(edgeScrollDelta(400 - EDGE + 0.1, 0, 400)).toBe(1);
        expect(edgeScrollDelta(EDGE - 0.1, 0, 400)).toBe(-1);
    });

    test("an empty container never scrolls", () => {
        expect(edgeScrollDelta(0, 0, 0)).toBe(0);
    });
});

/** A box that reports the given scroll and client sizes (jsdom lays nothing out). */
function box(
    overflow: string,
    scroll: [number, number],
    client: [number, number],
    rect = { left: 0, top: 0, right: 400, bottom: 300 },
): HTMLElement {
    const el = document.createElement("div");
    el.style.overflow = overflow;
    Object.defineProperty(el, "scrollWidth", { value: scroll[0] });
    Object.defineProperty(el, "scrollHeight", { value: scroll[1] });
    Object.defineProperty(el, "clientWidth", { value: client[0] });
    Object.defineProperty(el, "clientHeight", { value: client[1] });
    el.getBoundingClientRect = () =>
        ({
            ...rect,
            x: rect.left,
            y: rect.top,
            width: rect.right - rect.left,
            height: rect.bottom - rect.top,
            toJSON: () => ({}),
        }) as DOMRect;
    el.scrollBy = vi.fn() as unknown as typeof el.scrollBy;
    document.body.appendChild(el);
    return el;
}

const drag = (clientX: number, clientY: number) => ({ clientX, clientY }) as DragEvent;

afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
});

describe("scrollContainer", () => {
    test("the nearest ancestor that overflows and can scroll on that axis", () => {
        const outer = box("auto", [800, 300], [400, 300]);
        const inner = box("visible", [900, 300], [400, 300]);
        outer.appendChild(inner);
        const leaf = document.createElement("span");
        inner.appendChild(leaf);
        expect(scrollContainer(leaf, "x")).toBe(outer);
        expect(scrollContainer(leaf, "y")).toBe(null);
    });

    test("overflow: scroll counts, and a container with nothing to scroll does not", () => {
        const scrolls = box("scroll", [400, 900], [400, 300]);
        expect(scrollContainer(scrolls, "y")).toBe(scrolls);
        const fits = box("auto", [400, 300], [400, 300]);
        expect(scrollContainer(fits, "x")).toBe(null);
    });
});

describe("edgeScroll", () => {
    test("no element, no scroll", () => {
        expect(edgeScroll(drag(399, 150), null)).toBe(false);
    });

    test("scrolls the container forwards at its right edge and backwards at its top", () => {
        const el = box("auto", [800, 900], [400, 300]);
        expect(edgeScroll(drag(399, 150), el)).toBe(true);
        expect(el.scrollBy).toHaveBeenLastCalledWith(expect.any(Number), 0);
        expect(
            (el.scrollBy as unknown as ReturnType<typeof vi.fn>).mock.lastCall![0],
        ).toBeGreaterThan(0);
        expect(edgeScroll(drag(200, 1), el)).toBe(true);
        expect((el.scrollBy as unknown as ReturnType<typeof vi.fn>).mock.lastCall![1]).toBeLessThan(
            0,
        );
    });

    test("nothing to scroll, no scroll", () => {
        const lone = document.createElement("span");
        document.body.appendChild(lone);
        expect(edgeScroll(drag(0, 0), lone)).toBe(false);
    });

    test("nothing in the middle", () => {
        const el = box("auto", [800, 900], [400, 300]);
        expect(edgeScroll(drag(200, 150), el)).toBe(false);
        expect(el.scrollBy).not.toHaveBeenCalled();
    });

    test("the page scrolls through the window", () => {
        const page = document.documentElement;
        Object.defineProperty(document, "scrollingElement", { value: page, configurable: true });
        Object.defineProperty(page, "scrollHeight", { value: 5000, configurable: true });
        Object.defineProperty(page, "clientHeight", { value: 600, configurable: true });
        Object.defineProperty(page, "scrollWidth", { value: 3000, configurable: true });
        Object.defineProperty(page, "clientWidth", { value: 800, configurable: true });
        const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
        const leaf = document.createElement("span");
        document.body.appendChild(leaf);
        try {
            expect(edgeScroll(drag(window.innerWidth - 1, window.innerHeight - 1), leaf)).toBe(
                true,
            );
            expect(scrollBy).toHaveBeenCalledWith(0, expect.any(Number));
            expect(scrollBy).toHaveBeenCalledWith(expect.any(Number), 0);
        } finally {
            delete (document as unknown as Record<string, unknown>).scrollingElement;
            delete (page as unknown as Record<string, unknown>).scrollHeight;
            delete (page as unknown as Record<string, unknown>).clientHeight;
            delete (page as unknown as Record<string, unknown>).scrollWidth;
            delete (page as unknown as Record<string, unknown>).clientWidth;
        }
    });
});
