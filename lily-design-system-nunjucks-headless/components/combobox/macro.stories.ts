import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/html-vite";
import { initCombobox } from "./combobox.js";

function render() {
    const host = document.createElement("div");
    host.innerHTML = `<div class="combobox" data-module="combobox">
        <input class="combobox-input" type="text" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="combobox-list" aria-label="Choose a fruit">
        <div class="combobox-listbox" id="combobox-list" role="listbox" aria-label="Choose a fruit" hidden><div role="option" aria-selected="false">Apple</div><div role="option" aria-selected="false" aria-disabled="true">Apricot</div><div role="option" aria-selected="false">Banana</div></div>
    </div>`;
    const root = host.firstElementChild as HTMLElement;
    initCombobox(root);
    return host;
}

const meta = { title: "Headless/Combobox", render, tags: ["autodocs"] } satisfies Meta;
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
