import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import Expander from "./Expander";

const meta = {
    title: "Headless/Expander",
    component: Expander,
    tags: ["autodocs"],
} satisfies Meta<typeof Expander>;

export default meta;
type Story = StoryObj<typeof Expander>;

export const Default: Story = {
    args: {
        label: "Contact details",
        focusOnOpen: true,
        children: (
            <>
                <input
                    type="hidden"
                    name="record"
                />
                <input aria-label="Email" />
            </>
        ),
    },
    play: async ({ canvas, userEvent }) => {
        const button = canvas.getByRole("button", { name: "Contact details" });
        await userEvent.click(button);
        await expect(canvas.getByRole("textbox", { name: "Email" })).toHaveFocus();
        await userEvent.click(button);
        await expect(button).not.toHaveAttribute("aria-controls");
    },
};

// A rich trigger and an action beside it, and content that names itself, so no second region (tasks.md P96-T53).
export const TriggerActionsAndNoRegion: Story = {
    args: {
        label: "Opening date",
        region: false,
        trigger: (
            <span>
                Opening date <span aria-hidden="true">▾</span>
            </span>
        ),
        actions: <button type="button">Clear</button>,
        children: (
            <fieldset>
                <legend>Opening date</legend>
                <input aria-label="Day" />
            </fieldset>
        ),
    },
};
