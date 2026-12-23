import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/web-components-vite";

import { Command } from "./command.js";
import { h } from "../stories/render.js";

if (!customElements.get("lily-command")) customElements.define("lily-command", Command);

const SLOT = `<div role="option" aria-selected="false">Open file</div><div role="option" aria-selected="false" aria-disabled="true">Save file</div><div role="option" aria-selected="false">Close window</div>`;

const meta: Meta = {
    title: "Content/Command",
    render: (args) => h("lily-command", args as Record<string, string | boolean>, SLOT),
    args: {
        label: "Command palette",
        placeholder: "Search commands...",
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("searchbox", { name: "Command palette" });
        await userEvent.click(field);
        await userEvent.keyboard("{ArrowDown}{ArrowDown}");
        const target = canvas.getByRole("option", { name: "Close window", selected: true });
        await expect(field).toHaveAttribute("aria-activedescendant", target.id);
        await expect(field).toHaveFocus();
        await userEvent.keyboard("{Enter}");
        await expect(field).toHaveValue("Close window");
    },
};
