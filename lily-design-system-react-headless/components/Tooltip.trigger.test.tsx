import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test } from "vitest";

import Subject from "./Tooltip";

afterEach(cleanup);

describe("Tooltip with triggerId", () => {
    test("shows on the trigger's keyboard focus and hides on Escape and blur", async () => {
        const user = userEvent.setup();
        render(
            <>
                <button
                    type="button"
                    id="save"
                >
                    Save
                </button>
                <Subject
                    label="Save the draft"
                    triggerId="save"
                />
            </>,
        );
        expect(screen.queryByRole("tooltip")).toBeNull();
        await user.tab();
        expect((await screen.findByRole("tooltip")).textContent).toBe("Save the draft");
        await user.keyboard("{Escape}");
        expect(screen.queryByRole("tooltip")).toBeNull();
        await user.tab();
        await user.tab({ shift: true });
        expect(await screen.findByRole("tooltip")).toBeTruthy();
        await user.tab();
        expect(screen.queryByRole("tooltip")).toBeNull();
    });
});
