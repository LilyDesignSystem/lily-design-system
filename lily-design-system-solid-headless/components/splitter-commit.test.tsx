// Splitter step and settled value (tasks.md P85-T9, finding 33 of the Roadmaps integration): an arrow press moves it by
// step, and the settled value is reported once per moving key press. Dragging is tested in shared/splitter-drag.test.ts.
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { expect, test, vi } from "vitest";
import Splitter from "./Splitter";

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

test("an arrow press moves by step and commits the settled value", async () => {
    const onCommit = vi.fn();
    const onChange = vi.fn();
    render(() => (
        <Splitter
            label="Resize"
            step={5}
            onChange={onChange}
            onCommit={onCommit}
        />
    ));
    await tick();
    const separator = screen.getByRole("separator");
    fireEvent.keyDown(separator, { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledWith(55);
    expect(onCommit).toHaveBeenCalledWith(55);
});
