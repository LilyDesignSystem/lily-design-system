// @vitest-environment jsdom
// Splitter dragging and the settled value (tasks.md P85-T9, finding 33 of the Roadmaps integration): a drag moves the
// separator to the pointer's place across its parent, onCommit fires once when it ends (pointerup, pointercancel or lost
// capture), a key press that moves it commits at once, and the drag listeners exist only while a drag is under way.
import { afterEach, describe, expect, test, vi } from "vitest";

import { attachSplitter, splitterPosition } from "./widget-keys";

afterEach(() => {
    document.body.innerHTML = "";
});

const PE = (globalThis.PointerEvent ?? MouseEvent) as typeof PointerEvent;
function pointer(el: Element, type: string, init: PointerEventInit = {}): PointerEvent {
    const event = new PE(type, { bubbles: true, cancelable: true, button: 0, ...init });
    // jsdom's MouseEvent stand-in has no pointerId.
    if (!("pointerId" in event) || (event as PointerEvent).pointerId === undefined)
        Object.defineProperty(event, "pointerId", { value: init.pointerId ?? 0 });
    el.dispatchEvent(event);
    return event as PointerEvent;
}

function setup(
    attrs = "",
    parentAttrs = "",
    box = { left: 100, top: 50, width: 200, height: 400 },
) {
    document.body.innerHTML = `<div id="p" ${parentAttrs}><div role="separator" tabindex="0" aria-valuenow="50" aria-valuemin="10" aria-valuemax="90" ${attrs}></div></div>`;
    const parent = document.getElementById("p")!;
    const separator = parent.firstElementChild as HTMLElement;
    // jsdom 31.3 throws, as a browser does, for a pointer that is not down; these ids are made up.
    separator.setPointerCapture = () => {};
    parent.getBoundingClientRect = () =>
        ({ ...box, right: box.left + box.width, bottom: box.top + box.height }) as DOMRect;
    const onChange = vi.fn();
    const onCommit = vi.fn();
    const commits: number[] = [];
    separator.addEventListener("splitter-commit", (e) =>
        commits.push((e as CustomEvent).detail.value),
    );
    const detach = attachSplitter(separator, { onChange, onCommit });
    return { parent, separator, onChange, onCommit, commits, detach };
}

test("a drag follows the pointer across the parent and commits once on pointerup", () => {
    const { separator, onChange, onCommit, commits } = setup();
    const add = vi.spyOn(separator, "addEventListener");
    pointer(separator, "pointerdown", { pointerId: 1, clientX: 150 });
    expect(document.activeElement).toBe(separator);
    expect(add.mock.calls.map((c) => c[0])).toEqual([
        "pointermove",
        "pointerup",
        "pointercancel",
        "lostpointercapture",
    ]);
    pointer(separator, "pointermove", { pointerId: 1, clientX: 160 }); // 30%
    pointer(separator, "pointermove", { pointerId: 2, clientX: 250 }); // another pointer: ignored
    pointer(separator, "pointermove", { pointerId: 1, clientX: 299 }); // 100%, held at the maximum 90
    expect(onChange.mock.calls.map((c) => c[0])).toEqual([30, 90]);
    expect(separator.getAttribute("aria-valuenow")).toBe("90");
    pointer(separator, "pointerup", { pointerId: 2 }); // another pointer: the drag goes on
    expect(onCommit).not.toHaveBeenCalled();
    pointer(separator, "pointerup", { pointerId: 1 });
    pointer(separator, "lostpointercapture", { pointerId: 1 }); // after the end: nothing
    expect(onCommit.mock.calls).toEqual([[90]]);
    expect(commits).toEqual([90]);
    pointer(separator, "pointermove", { pointerId: 1, clientX: 160 });
    expect(onChange).toHaveBeenCalledTimes(2);
});

test("pointercancel and lost capture end a drag too, and a drag that moved nothing commits nothing", () => {
    const { separator, onCommit } = setup();
    pointer(separator, "pointerdown", { pointerId: 1, clientX: 200 }); // already at 50
    pointer(separator, "pointermove", { pointerId: 1, clientX: 200 });
    pointer(separator, "pointercancel", { pointerId: 1 });
    expect(onCommit).not.toHaveBeenCalled();
    pointer(separator, "pointerdown", { pointerId: 3, clientX: 200 });
    pointer(separator, "pointermove", { pointerId: 3, clientX: 140 }); // 20%
    pointer(separator, "lostpointercapture", { pointerId: 3 });
    expect(onCommit.mock.calls).toEqual([[20]]);
});

test("pointer capture is taken and given back where the element has it", () => {
    const { separator } = setup();
    const captured = new Set<number>();
    separator.setPointerCapture = (id: number) => void captured.add(id);
    separator.hasPointerCapture = (id: number) => captured.has(id);
    separator.releasePointerCapture = (id: number) => void captured.delete(id);
    pointer(separator, "pointerdown", { pointerId: 4, clientX: 200 });
    expect(captured.has(4)).toBe(true);
    pointer(separator, "pointerup", { pointerId: 4 });
    expect(captured.size).toBe(0);
    // Capture already lost (pointercancel after the browser took it): nothing to release.
    pointer(separator, "pointerdown", { pointerId: 5, clientX: 200 });
    captured.clear();
    pointer(separator, "pointercancel", { pointerId: 5 });
    expect(captured.size).toBe(0);
});

test("only the main button starts a drag, and a second press during a drag is ignored", () => {
    const { separator, onChange } = setup();
    pointer(separator, "pointerdown", { pointerId: 1, button: 2, clientX: 150 });
    pointer(separator, "pointermove", { pointerId: 1, clientX: 150 });
    expect(onChange).not.toHaveBeenCalled();
    pointer(separator, "pointerdown", { pointerId: 1, clientX: 150 });
    pointer(separator, "pointerdown", { pointerId: 2, clientX: 150 });
    pointer(separator, "pointermove", { pointerId: 2, clientX: 160 });
    expect(onChange).not.toHaveBeenCalled();
});

test("a horizontal separator follows the pointer down the parent; right-to-left measures from the right", () => {
    const horizontal = setup('aria-orientation="horizontal"');
    pointer(horizontal.separator, "pointerdown", { pointerId: 1, clientY: 150 });
    pointer(horizontal.separator, "pointermove", { pointerId: 1, clientY: 150 }); // 100 of 400 = 25%
    expect(horizontal.onChange).toHaveBeenLastCalledWith(25);
    horizontal.detach();

    const rtl = setup("", 'dir="rtl"');
    pointer(rtl.separator, "pointerdown", { pointerId: 1, clientX: 250 });
    pointer(rtl.separator, "pointermove", { pointerId: 1, clientX: 250 }); // 50 from the right of 200 = 25%
    expect(rtl.onChange).toHaveBeenLastCalledWith(25);
});

test("a parent with no size, or no parent, moves nothing", () => {
    const flat = setup("", "", { left: 0, top: 0, width: 0, height: 0 });
    pointer(flat.separator, "pointerdown", { pointerId: 1, clientX: 10 });
    pointer(flat.separator, "pointermove", { pointerId: 1, clientX: 10 });
    expect(flat.onChange).not.toHaveBeenCalled();
    flat.detach();

    const lone = document.createElement("div");
    lone.setAttribute("aria-valuenow", "50");
    lone.setPointerCapture = () => {}; // it throws for an element outside the document
    const onChange = vi.fn();
    attachSplitter(lone, { onChange });
    pointer(lone, "pointerdown", { pointerId: 1, clientX: 10 });
    pointer(lone, "pointermove", { pointerId: 1, clientX: 10 });
    expect(onChange).not.toHaveBeenCalled();
});

test("a key press that moves the separator commits at once; one that moves nothing does not", () => {
    const { separator, onCommit, commits } = setup();
    separator.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", cancelable: true }));
    expect(onCommit.mock.calls).toEqual([[51]]);
    separator.dispatchEvent(new KeyboardEvent("keydown", { key: "End", cancelable: true }));
    separator.dispatchEvent(new KeyboardEvent("keydown", { key: "End", cancelable: true })); // already there
    expect(commits).toEqual([51, 90]);
});

test("detaching mid-drag removes every listener", () => {
    const { separator, onChange, onCommit, detach } = setup();
    pointer(separator, "pointerdown", { pointerId: 1, clientX: 150 });
    detach();
    pointer(separator, "pointermove", { pointerId: 1, clientX: 160 });
    pointer(separator, "pointerup", { pointerId: 1 });
    pointer(separator, "pointerdown", { pointerId: 1, clientX: 150 });
    pointer(separator, "pointermove", { pointerId: 1, clientX: 170 });
    expect(onChange).not.toHaveBeenCalled();
    expect(onCommit).not.toHaveBeenCalled();
});

test("without callbacks a drag still moves the separator", () => {
    document.body.innerHTML = '<div><div role="separator" aria-valuenow="50"></div></div>';
    const separator = document.querySelector<HTMLElement>("[role=separator]")!;
    separator.parentElement!.getBoundingClientRect = () =>
        ({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 }) as DOMRect;
    attachSplitter(separator);
    pointer(separator, "pointerdown", { pointerId: 1, clientX: 40 });
    pointer(separator, "pointermove", { pointerId: 1, clientX: 40 });
    pointer(separator, "pointerup", { pointerId: 1 });
    expect(separator.getAttribute("aria-valuenow")).toBe("40");
});

describe("unitSize: a relative drag in pixels (tasks.md P85-T9, the Roadmaps navigation edge)", () => {
    function edge(attrs = "", parentAttrs = "") {
        document.body.innerHTML = `<div ${parentAttrs}><div role="separator" tabindex="0" aria-valuenow="256" aria-valuemin="208" aria-valuemax="400" ${attrs}></div></div>`;
        const separator = document.querySelector<HTMLElement>("[role=separator]")!;
        const onCommit = vi.fn();
        const onChange = vi.fn();
        attachSplitter(separator, { unitSize: 1, onChange, onCommit });
        return { separator, onChange, onCommit };
    }

    test("pressed 4px inside the hit area at 256 and dragged 24px, it reaches 280 and commits once", () => {
        const { separator, onCommit } = edge();
        pointer(separator, "pointerdown", { pointerId: 1, clientX: 260 }); // 4px past the edge: no jump
        pointer(separator, "pointermove", { pointerId: 1, clientX: 260 });
        expect(separator.getAttribute("aria-valuenow")).toBe("256");
        pointer(separator, "pointermove", { pointerId: 1, clientX: 272 });
        pointer(separator, "pointermove", { pointerId: 1, clientX: 284 });
        expect(separator.getAttribute("aria-valuenow")).toBe("280");
        pointer(separator, "lostpointercapture", { pointerId: 1 });
        pointer(separator, "pointerup", { pointerId: 1 });
        expect(onCommit.mock.calls).toEqual([[280]]);
    });

    test("it stays inside the bounds, reverses in right-to-left, and runs down a horizontal separator", () => {
        const ltr = edge();
        pointer(ltr.separator, "pointerdown", { pointerId: 1, clientX: 0 });
        pointer(ltr.separator, "pointermove", { pointerId: 1, clientX: -500 });
        expect(ltr.separator.getAttribute("aria-valuenow")).toBe("208");

        const rtl = edge("", 'dir="rtl"');
        pointer(rtl.separator, "pointerdown", { pointerId: 1, clientX: 500 });
        pointer(rtl.separator, "pointermove", { pointerId: 1, clientX: 490 }); // leftward is wider in right-to-left
        expect(rtl.onChange).toHaveBeenLastCalledWith(266);

        const down = edge('aria-orientation="horizontal"');
        pointer(down.separator, "pointerdown", { pointerId: 1, clientY: 100 });
        pointer(down.separator, "pointermove", { pointerId: 1, clientY: 130 });
        expect(down.onChange).toHaveBeenLastCalledWith(286);
    });

    test("a unit of 2px moves one unit per 2px", () => {
        document.body.innerHTML = '<div><div role="separator" aria-valuenow="50"></div></div>';
        const separator = document.querySelector<HTMLElement>("[role=separator]")!;
        attachSplitter(separator, { unitSize: 2 });
        pointer(separator, "pointerdown", { pointerId: 1, clientX: 10 });
        pointer(separator, "pointermove", { pointerId: 1, clientX: 30 });
        expect(separator.getAttribute("aria-valuenow")).toBe("60");
    });
});

describe("--splitter-position (the Roadmaps audit, 2026-12-16)", () => {
    test("is pixels with unitSize and a percentage without, from the moment it attaches", () => {
        document.body.innerHTML =
            '<div><div role="separator" aria-valuenow="256" aria-valuemin="208" aria-valuemax="400"></div></div>';
        const separator = document.querySelector<HTMLElement>("[role=separator]")!;
        attachSplitter(separator, { unitSize: 1 });
        expect(separator.style.getPropertyValue("--splitter-position")).toBe("256px");
        separator.dispatchEvent(new KeyboardEvent("keydown", { key: "End", cancelable: true }));
        expect(separator.style.getPropertyValue("--splitter-position")).toBe("400px");

        document.body.innerHTML = '<div><div role="separator" aria-valuenow="30"></div></div>';
        const percent = document.querySelector<HTMLElement>("[role=separator]")!;
        attachSplitter(percent);
        expect(percent.style.getPropertyValue("--splitter-position")).toBe("30%");
    });

    test("splitterPosition multiplies by the unit", () => {
        expect(splitterPosition(40, 2)).toBe("80px");
        expect(splitterPosition(40, 0)).toBe("40%");
        expect(splitterPosition(40)).toBe("40%");
    });
});

test("when pointer capture throws, the drag is abandoned and the next drag still works", () => {
    const { separator, onChange, onCommit } = setup();
    const capture = vi.fn(() => {
        throw new DOMException("No active pointer", "NotFoundError");
    });
    separator.setPointerCapture = capture;
    const add = vi.spyOn(separator, "addEventListener");
    expect(() => pointer(separator, "pointerdown", { pointerId: 1, clientX: 150 })).not.toThrow();
    expect(capture).toHaveBeenCalledWith(1);
    expect(add).not.toHaveBeenCalled();
    pointer(separator, "pointermove", { pointerId: 1, clientX: 160 });
    expect(onChange).not.toHaveBeenCalled();
    separator.setPointerCapture = vi.fn();
    pointer(separator, "pointerdown", { pointerId: 2, clientX: 150 });
    pointer(separator, "pointermove", { pointerId: 2, clientX: 160 });
    pointer(separator, "pointerup", { pointerId: 2 });
    expect(onChange.mock.calls.map((c) => c[0])).toEqual([30]);
    expect(onCommit).toHaveBeenCalledTimes(1);
});

test("a disabled splitter does not capture a pointer or start a drag", () => {
    const { separator, onChange, onCommit } = setup('aria-disabled="true"');
    separator.setPointerCapture = vi.fn();
    pointer(separator, "pointerdown", { pointerId: 1, clientX: 125 });
    pointer(separator, "pointermove", { pointerId: 1, clientX: 180 });
    pointer(separator, "pointerup", { pointerId: 1 });
    expect(separator.setPointerCapture).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
    expect(onCommit).not.toHaveBeenCalled();
});
test("locking during a drag stops movement until a fresh press", () => {
    const { separator, onChange, onCommit } = setup();
    pointer(separator, "pointerdown", { pointerId: 1, clientX: 125 });
    separator.setAttribute("aria-disabled", "true");
    pointer(separator, "pointermove", { pointerId: 1, clientX: 180 });
    separator.removeAttribute("aria-disabled");
    pointer(separator, "pointermove", { pointerId: 1, clientX: 240 });
    pointer(separator, "pointerup", { pointerId: 1 });
    expect(onChange).not.toHaveBeenCalled();
    expect(onCommit).not.toHaveBeenCalled();
    pointer(separator, "pointerdown", { pointerId: 2, clientX: 120 });
    pointer(separator, "pointermove", { pointerId: 2, clientX: 160 });
    pointer(separator, "pointerup", { pointerId: 2 });
    expect(onCommit).toHaveBeenCalledExactlyOnceWith(30);
});
