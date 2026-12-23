import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/web-components-vite";

import { SplitView } from "./split-view.js";
import { h } from "../stories/render.js";

if (!customElements.get("lily-split-view")) customElements.define("lily-split-view", SplitView);

const SLOT = '<div slot="primary">File browser</div><div slot="secondary">Editor</div>';

const meta: Meta = {
    title: "Navigation/SplitView",
    render: (args) => h("lily-split-view", args as Record<string, string | boolean>, SLOT),
    args: {
        label: "Files and editor",
        orientation: "horizontal",
        "split-percent": "30",
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const handle = canvas.getByRole("separator", { name: "Files and editor" });
        const group = canvas.getByRole("group", { name: "Files and editor" });
        const primary = group.querySelector(".split-view-primary");
        await expect(handle).toHaveAttribute("aria-controls", primary?.id);
        handle.focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(handle).toHaveAttribute("aria-valuenow", "31");
        await userEvent.keyboard("{Enter}");
        await expect(handle).toHaveAttribute("aria-valuenow", "0");
        await userEvent.keyboard("{Enter}");
        await expect(handle).toHaveAttribute("aria-valuenow", "31");
        await expect(group).toHaveAttribute("data-split-percent", "31");
        await expect(handle).toHaveFocus();
    },
};
