// Splitter unitSize (tasks.md P85-T9): the position in pixels, a pixel count per unit, for a panel of a fixed width.
import { expect, it } from "vitest";
import { mount, snippet, tick } from "../test/mount.js";

it("unitSize writes the position in pixels, after a key press too", async () => {
    await mount(
        "splitter",
        snippet("splitter").replace(
            "lilySplitter(50, 'vertical')",
            "lilySplitter(50, 'vertical', 0, 100, 1, 2)",
        ),
    );
    const separator = document.querySelector('[role="separator"]');
    expect(separator.style.getPropertyValue("--splitter-position")).toBe("100px");
    separator.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }),
    );
    await tick();
    expect(separator.style.getPropertyValue("--splitter-position")).toBe("102px");
});
