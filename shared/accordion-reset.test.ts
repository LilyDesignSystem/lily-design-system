// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { watchAccordionReset } from "./accordion-reset";

beforeEach(() => {
    vi.useFakeTimers();
});
afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    document.body.replaceChildren();
});

test("only edited accordions follow reset and a clean field releases its listener", () => {
    document.body.innerHTML = '<form><input type="checkbox"></form>';
    const box = document.querySelector("input")!;
    const add = vi.spyOn(document, "addEventListener");
    const remove = vi.spyOn(document, "removeEventListener");
    const restore = vi.fn();
    const stop = watchAccordionReset(box, restore);
    expect(add).not.toHaveBeenCalled();
    box.click();
    stop.sync();
    expect(add.mock.calls.filter(([type]) => type === "reset")).toHaveLength(1);
    box.form!.reset();
    vi.runAllTimers();
    expect(restore).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledWith("reset", expect.any(Function), true);
    box.click();
    box.click();
    box.form!.reset();
    expect(vi.getTimerCount()).toBe(0);
    stop();
});

test("a shadow checkbox follows a new owner, a newer edit and disposal", () => {
    const root = document.body
        .appendChild(document.createElement("div"))
        .attachShadow({ mode: "open" });
    root.innerHTML =
        '<form id="a"></form><form id="b"></form><input type="checkbox" checked form="a">';
    const box = root.querySelector("input")!;
    const [first, second] = root.querySelectorAll("form");
    const restore = vi.fn();
    const stop = watchAccordionReset(box, restore);
    box.click();
    box.setAttribute("form", "b");
    first.reset();
    vi.runAllTimers();
    expect(restore).not.toHaveBeenCalled();
    second.reset();
    box.click();
    vi.runAllTimers();
    expect(restore).not.toHaveBeenCalled();
    expect(box.checked).toBe(false);
    second.reset();
    second.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    second.reset();
    vi.runAllTimers();
    expect(restore).toHaveBeenCalledOnce();
    box.checked = false;
    stop.sync();
    second.reset();
    stop();
    box.click();
    second.reset();
    vi.runAllTimers();
    expect(restore).toHaveBeenCalledOnce();
});
