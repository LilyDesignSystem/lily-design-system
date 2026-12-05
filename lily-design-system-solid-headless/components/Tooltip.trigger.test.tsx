import { render, screen } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "./Tooltip";

describe("Tooltip with triggerId", () => {
    test("shows on the trigger's keyboard focus and hides on Escape", async () => {
        const user = userEvent.setup();
        render(() => (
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
            </>
        ));
        await Promise.resolve();
        expect(screen.queryByRole("tooltip")).toBeNull();
        await user.tab();
        expect((await screen.findByRole("tooltip")).textContent).toBe("Save the draft");
        await user.keyboard("{Escape}");
        await Promise.resolve();
        expect(screen.queryByRole("tooltip")).toBeNull();
    });
});
