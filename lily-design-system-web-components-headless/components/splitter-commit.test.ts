// Splitter step and settled value (tasks.md P85-T9, finding 33 of the Roadmaps integration): an arrow press moves it by
// step, and the settled value is reported once per moving key press. Dragging is tested in shared/splitter-drag.test.ts.
import { beforeAll, expect, test } from "vitest";
import { Splitter } from "./splitter";

beforeAll(() => {
    if (!customElements.get("lily-splitter")) customElements.define("lily-splitter", Splitter);
});

test("step moves an arrow press that far, and splitter-commit reports the settled value", () => {
    document.body.innerHTML = '<lily-splitter label="Resize" step="5"></lily-splitter>';
    const el = document.querySelector<HTMLElement>("lily-splitter")!;
    const commits: number[] = [];
    el.addEventListener("splitter-commit", (e) => commits.push((e as CustomEvent).detail.value));
    el.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }),
    );
    expect(el.getAttribute("aria-valuenow")).toBe("55");
    expect(commits).toEqual([55]);
});

test("a step that is not a positive number is an error", () => {
    const el = document.createElement("lily-splitter");
    el.setAttribute("label", "Resize");
    el.setAttribute("step", "0");
    expect(() => (el as Splitter).connectedCallback()).toThrow(RangeError);
});
