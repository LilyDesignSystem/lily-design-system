import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./badge.js";
import { h } from "../stories/render.js";

const SLOT = "Active";

const meta: Meta = {
    title: "Content/Badge",
    render: (args) => h("lily-badge", args as Record<string, string | boolean>, SLOT),
    args: {
        type: "success",
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
    args: { label: "Active account", live: false },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("img", { name: "Active account" })).toHaveTextContent(
            "Active",
        );
    },
};

export const Live: Story = {
    args: { label: " ", live: true },
    play: async ({ canvas }) => {
        const status = canvas.getByRole("status");
        await expect(status).not.toHaveAttribute("aria-label");
    },
};
