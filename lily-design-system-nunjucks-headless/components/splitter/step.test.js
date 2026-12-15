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
