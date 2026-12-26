// @vitest-environment jsdom
import { expect, test, vi } from "vitest";
import { createGridResize, resizeByKey } from "./grid-resize";

function down(button = 0) {
    return new PointerEvent("pointerdown", {
        pointerId: 11,
        clientX: 90,
        button,
        cancelable: true,
    });
}
function send(type: string, pointerId = 11) {
    window.dispatchEvent(new PointerEvent(type, { pointerId, clientX: 115 }));
}

test("resize keys stay on the handle and only horizontal arrows prevent the browser default", () => {
    const handle = document.createElement("span");
    const parent = document.createElement("div");
    parent.append(handle);
    parent.dir = "rtl";
    handle.dir = "ltr";
    const move = vi.fn();
    const bubble = vi.fn();
    parent.addEventListener("keydown", bubble);
    handle.addEventListener("keydown", (event) => resizeByKey(event, undefined, move));
    const press = (key: string) =>
        handle.dispatchEvent(
            new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
        );
    expect(press("Tab")).toBe(true);
    expect(press("ArrowDown")).toBe(true);
    expect(press("ArrowLeft")).toBe(false);
    handle.removeAttribute("dir");
    expect(press("ArrowLeft")).toBe(false);
    expect(press("ArrowRight")).toBe(false);
    expect(move.mock.calls).toEqual([[104], [136], [104]]);
    expect(bubble).not.toHaveBeenCalled();
});

test("RTL resize uses the handle direction even when another element holds capture", () => {
    const resize = createGridResize();
    const host = Object.assign(document.createElement("div"), {
        setPointerCapture: vi.fn(),
        dir: "ltr",
    });
    const table = document.createElement("table");
    table.dir = "rtl";
    const handle = document.createElement("span");
    host.append(table);
    table.append(handle);
    const width = vi.fn();
    resize.start(down(), handle, 140, width, host);
    handle.remove();
    send("pointermove");
    send("pointerup");
    expect(width.mock.calls).toEqual([[115]]);
});

test("the initiating pointer owns the drag until a matching release", () => {
    const resize = createGridResize();
    // jsdom only recognises mouse pointer 1. Model a successful capture of pointer 11.
    const handle = Object.assign(document.createElement("span"), { setPointerCapture: vi.fn() });
    const width = vi.fn();
    const start = down();
    resize.start(start, handle, 140, width);
    expect(start.defaultPrevented).toBe(true);
    const second = down();
    resize.start(second, handle, 80, width);
    expect(second.defaultPrevented).toBe(false);
    send("pointermove", 12);
    send("pointerup", 12);
    send("pointercancel", 12);
    send("lostpointercapture", 12);
    expect(width).not.toHaveBeenCalled();
    send("pointermove");
    send("pointerup");
    send("pointermove");
    expect(width.mock.calls).toEqual([[165]]);
});

test.each(["pointercancel", "lostpointercapture", "blur"])(
    "%s releases capture on the stable host exactly once",
    (type) => {
        const resize = createGridResize();
        const handle = document.createElement("span");
        const host = Object.assign(document.createElement("div"), {
            setPointerCapture: vi.fn(),
            hasPointerCapture: vi.fn(() => true),
            releasePointerCapture: vi.fn(),
        });
        const width = vi.fn();
        resize.start(down(), handle, undefined, width, host);
        expect(host.setPointerCapture).toHaveBeenCalledWith(11);
        send("pointermove");
        send(type);
        resize.stop();
        send("pointermove");
        expect(width.mock.calls).toEqual([[145]]);
        expect(host.releasePointerCapture.mock.calls).toEqual([[11]]);
    },
);

test("without an explicit width, start at the measured header width even after a failed capture", () => {
    const resize = createGridResize();
    const th = document.createElement("th");
    th.getBoundingClientRect = () => new DOMRect(0, 0, 212, 20);
    const handle = Object.assign(document.createElement("span"), {
        setPointerCapture: vi.fn().mockImplementationOnce(() => {
            throw new DOMException("inactive pointer", "NotFoundError");
        }),
        hasPointerCapture: () => false,
    });
    th.append(handle);
    const width = vi.fn();
    resize.start(down(), handle, undefined, width);
    send("pointermove");
    expect(width).not.toHaveBeenCalled();
    resize.start(down(), handle, undefined, width);
    send("pointermove");
    resize.stop();
    expect(width.mock.calls).toEqual([[237]]);
});

test("secondary buttons and documents without a window do not start a drag", () => {
    const resize = createGridResize();
    const width = vi.fn();
    const secondary = down(2);
    resize.start(secondary, document.createElement("span"), 150, width);
    const inert = down();
    resize.start(
        inert,
        document.implementation.createHTMLDocument().createElement("span"),
        120,
        width,
    );
    expect(secondary.defaultPrevented).toBe(false);
    expect(inert.defaultPrevented).toBe(false);
    send("pointermove");
    expect(width).not.toHaveBeenCalled();
});
