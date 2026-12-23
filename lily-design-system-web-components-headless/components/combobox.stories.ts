import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/web-components-vite";

import { Combobox } from "./combobox.js";
import { h } from "../stories/render.js";

if (!customElements.get("lily-combobox")) customElements.define("lily-combobox", Combobox);

const SLOT = `<div role="option" aria-selected="false">Apple</div><div role="option" aria-selected="false" aria-disabled="true">Apricot</div><div role="option" aria-selected="false">Banana</div>`;

const meta: Meta = {
    title: "Content/Combobox",
    render: (args) => h("lily-combobox", args as Record<string, string | boolean>, SLOT),
    args: {
        label: "Choose a fruit",
        open: true,
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("combobox", { name: "Choose a fruit" });
        await userEvent.click(field);
        await userEvent.keyboard("{ArrowDown}{ArrowDown}");
        const target = canvas.getByRole("option", { name: "Banana", selected: true });
        await expect(field).toHaveAttribute("aria-activedescendant", target.id);
        await expect(field).toHaveFocus();
        await userEvent.keyboard("{Enter}");
        await expect(field).toHaveValue("Banana");
        await expect(field).toHaveAttribute("aria-expanded", "false");
        await expect(field).not.toHaveAttribute("aria-activedescendant");
    },
};
