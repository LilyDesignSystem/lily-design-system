import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import HorizontalScroller from "./HorizontalScroller";

const meta = {
    title: "Headless/HorizontalScroller",
    component: HorizontalScroller,
    tags: ["autodocs"],
} satisfies Meta<typeof HorizontalScroller>;

export default meta;
type Story = StoryObj<typeof HorizontalScroller>;

export const Default: Story = {
    args: {
        label: "Weekly notes",
        style: { display: "flex", overflowX: "auto", maxWidth: "24rem" },
        children: (
            <>
                <label>
                    Monday
                    <input type="text" />
                </label>
                <p>Tuesday</p>
                <p>Wednesday</p>
                <p>Thursday</p>
                <p>Friday</p>
            </>
        ),
    },
    play: async ({ canvas, userEvent }) => {
        const input = canvas.getByRole("textbox", { name: "Monday" });
        await userEvent.type(input, "ab{ArrowLeft}c");
        await expect(input).toHaveValue("acb");
        await userEvent.keyboard("{Home}d{End}e");
        await expect(input).toHaveValue("dacbe");
    },
};
