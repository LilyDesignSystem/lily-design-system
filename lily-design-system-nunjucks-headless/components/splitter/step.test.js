// @vitest-environment jsdom
// Splitter step and settled value (tasks.md P85-T9, finding 33 of the Roadmaps integration): an arrow press moves it by
// step, and the settled value is reported once per moving key press. Dragging is tested in shared/splitter-drag.test.ts.
import { expect, test } from "vitest";
import { autoInit } from "../widget-init.js";

test("data-step moves an arrow press that far, and splitter-commit reports the settled value", () => {
    document.body.innerHTML =
        '<div class="splitter" role="separator" tabindex="0" aria-label="Resize" aria-valuenow="50" data-step="5"></div>';
    const cleanups = autoInit();
    const separator = document.querySelector(".splitter");
    const commits = [];
    separator.addEventListener("splitter-commit", (e) => commits.push(e.detail.value));
    separator.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }),
    );
    expect(separator.getAttribute("aria-valuenow")).toBe("55");
    expect(commits).toEqual([55]);
    cleanups.forEach((c) => c());
});

test("a data-step that is not a positive number is an error", () => {
    document.body.innerHTML =
        '<div class="splitter" role="separator" aria-valuenow="50" data-step="no"></div>';
    expect(() => autoInit()).toThrow(RangeError);
});

test("data-unit-size writes the position in pixels, and a size that is not positive is an error", () => {
    document.body.innerHTML =
        '<div class="splitter" role="separator" tabindex="0" aria-label="Resize" aria-valuenow="50" data-unit-size="2"></div>';
    const cleanups = autoInit();
    const separator = document.querySelector(".splitter");
    separator.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }),
    );
    expect(separator.style.getPropertyValue("--splitter-position")).toBe("102px");
    cleanups.forEach((c) => c());
    document.body.innerHTML =
        '<div class="splitter" role="separator" aria-valuenow="50" data-unit-size="0"></div>';
    expect(() => autoInit()).toThrow(RangeError);
});

test("a held Enter collapses only once and a disabled separator stays put", () => {
    const host = document.createElement("div");
    host.innerHTML =
        '<div class="splitter" role="separator" aria-valuenow="50" tabindex="0"></div>';
    const cleanups = autoInit(host);
    const bar = host.querySelector(".splitter");
    const key = (key, repeat = false) =>
        bar.dispatchEvent(new KeyboardEvent("keydown", { key, repeat, cancelable: true }));
    try {
        key("Enter");
        key("Enter", true);
        expect(bar.getAttribute("aria-valuenow")).toBe("0");
        key("Enter");
        bar.setAttribute("aria-disabled", "true");
        key("ArrowRight");
        expect(bar.getAttribute("aria-valuenow")).toBe("50");
    } finally {
        cleanups.forEach((cleanup) => cleanup());
    }
});
