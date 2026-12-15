// Splitter step and settled value (tasks.md P85-T9, finding 33 of the Roadmaps integration): an arrow press moves it by
// step, and the settled value is reported once per moving key press. Dragging is tested in shared/splitter-drag.test.ts.
import { fireEvent, render, screen } from "@testing-library/vue";
import { expect, test } from "vitest";
import Splitter from "./Splitter.vue";

test("an arrow press moves by step and emits commit with the settled value", async () => {
    const { emitted } = render(Splitter, { props: { label: "Resize", step: 5 } });
    const separator = screen.getByRole("separator");
    await fireEvent.keyDown(separator, { key: "ArrowRight" });
    expect(separator.getAttribute("aria-valuenow")).toBe("55");
    expect(emitted().commit).toEqual([[55]]);
});
