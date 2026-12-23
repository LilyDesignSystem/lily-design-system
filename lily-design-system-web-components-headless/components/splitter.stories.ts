import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/web-components-vite";

import { Splitter } from "./splitter.js";
import { h } from "../stories/render.js";

if (!customElements.get("lily-splitter")) customElements.define("lily-splitter", Splitter);

const SLOT = "";

const meta: Meta = {
    title: "Content/Splitter",
    render: (args) => h("lily-splitter", args as Record<string, string | boolean>, SLOT),
    args: {
        label: "Resize file tree and editor",
        orientation: "vertical",
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const Bounded: Story = {
    args: { value: "40", min: "20", max: "80", step: "2" },
    play: async ({ canvas, userEvent }) => {
        const handle = canvas.getByRole("separator", { name: "Resize file tree and editor" });
        handle.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(handle).toHaveAttribute("aria-valuenow", "42");
        await userEvent.keyboard("{Enter}");
        await expect(handle).toHaveAttribute("aria-valuenow", "20");
        await userEvent.keyboard("{Enter}");
        await expect(handle).toHaveAttribute("aria-valuenow", "42");
        await expect(handle).toHaveFocus();
    },
};
