// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { createGridColumnDrag } from "./grid-column-drag";

function setup() {
    const drag = createGridColumnDrag();
    const source = document.createElement("th");
    const target = document.createElement("th");
    source.draggable = target.draggable = true;
    document.body.append(source, target);
    const dataTransfer = { setData: vi.fn() };
    source.addEventListener("dragstart", (e) => drag.start("a", e, source));
    function begin(element: HTMLElement = source) {
        const event = Object.assign(new Event("dragstart", { bubbles: true, cancelable: true }), {
            dataTransfer,
        });
        element.dispatchEvent(event);
        return event;
    }
    const event = { currentTarget: target, preventDefault: vi.fn() };
    return { drag, source, target, begin, event, dataTransfer };
}
afterEach(() => document.body.replaceChildren());

test("a drag is local to the grid and a drop consumes it only once", () => {
    const { drag, begin, event, dataTransfer } = setup();
    const other = createGridColumnDrag();
    begin();
    expect(dataTransfer.setData).toHaveBeenCalledWith("text/plain", "a");
    expect(other.drop(event)).toBeUndefined();
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(drag.over(event)).toBe("a");
    expect(drag.drop(event)).toBe("a");
    expect(drag.drop(event)).toBeUndefined();
    expect(event.preventDefault).toHaveBeenCalledTimes(2);
});

test.each([
    "end",
    "stop",
    "cancel",
    "detach source",
    "detach target",
    "lock source",
    "lock target",
])("stale drags leave browser defaults alone after %s", (reason) => {
    const { drag, source, target, begin, event } = setup();
    const start = begin();
    if (reason === "end") source.dispatchEvent(new Event("dragend"));
    if (reason === "stop") drag.stop();
    if (reason === "cancel") start.preventDefault();
    if (reason === "detach source") source.remove();
    if (reason === "detach target") target.remove();
    if (reason === "lock source") source.draggable = false;
    if (reason === "lock target") target.draggable = false;
    expect(drag.over(event)).toBeUndefined();
    expect(drag.drop(event)).toBeUndefined();
    expect(event.preventDefault).not.toHaveBeenCalled();
});

test("leave nested, locked and already cancelled starts alone", () => {
    const { drag, source, begin, event, dataTransfer } = setup();
    begin(source.appendChild(document.createElement("a")));
    source.draggable = false;
    begin();
    source.draggable = true;
    source.addEventListener("dragstart", (e) => e.preventDefault(), true);
    begin();
    expect(dataTransfer.setData).not.toHaveBeenCalled();
    expect(drag.drop(event)).toBeUndefined();
});

test("a start without data transfer still ends cleanly", () => {
    const { drag, source, event } = setup();
    source.dispatchEvent(new Event("dragstart"));
    expect(drag.drop(event)).toBe("a");
});
