import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./horizontal-scroller.js";
import { h } from "../stories/render.js";

const SLOT =
    '<label>Monday<input type="text" /></label><p>Tuesday</p><p>Wednesday</p><p>Thursday</p><p>Friday</p>';
const meta: Meta = {
    title: "Content/HorizontalScroller",
    render: (args) => h("lily-horizontal-scroller", args as Record<string, string | boolean>, SLOT),
    args: {
        label: "Weekly notes",
        style: "display: flex; overflow-x: auto; max-width: 24rem;",
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const input = canvas.getByRole("textbox", { name: "Monday" });
        await userEvent.type(input, "ab{ArrowLeft}c");
        await expect(input).toHaveValue("acb");
        await userEvent.keyboard("{Home}d{End}e");
        await expect(input).toHaveValue("dacbe");
    },
};
