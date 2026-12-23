import { render } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import Combobox from "./Combobox";
import Dialog from "./Dialog";
import TimerButton from "./TimerButton";
import { resetDevWarnings } from "./dev-warning";

const cases = [
    ["Combobox", Combobox],
    ["Dialog", Dialog],
] as const;

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
    resetDevWarnings();
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => warn.mockRestore());

test.each(cases)("%s warns with no name, and not with one", (name, Subject) => {
    const Any = Subject as never as (props: Record<string, unknown>) => React.JSX.Element;
    render(<Any label="Named">{null}</Any>);
    expect(warn).not.toHaveBeenCalled();
    render(<Any aria-labelledby="elsewhere">{null}</Any>);
    expect(warn).not.toHaveBeenCalled();
    render(<Any>{null}</Any>);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(`${name} has no accessible name`));
});

test("a timer checks for a visible label after mount before warning", () => {
    render(
        <>
            <label htmlFor="resume">Resume</label>
            <TimerButton
                id="resume"
                duration={60}
                label=""
            >
                {null}
            </TimerButton>
        </>,
    );
    expect(warn).not.toHaveBeenCalled();
    render(
        <TimerButton
            duration={60}
            label=""
        >
            {null}
        </TimerButton>,
    );
    expect(warn).toHaveBeenCalledWith(
        expect.stringContaining("TimerButton has no accessible name"),
    );
});
