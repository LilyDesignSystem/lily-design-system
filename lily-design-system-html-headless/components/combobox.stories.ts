/// <reference types="vite/client" />
import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/html-vite";
import snippet from "./combobox.html?raw";

// The script in a snippet is inert when inserted as HTML. Recreate it
// from the shipped file so the story runs the same keyboard behaviour.
function render() {
    const host = document.createElement("div");
    host.innerHTML = snippet;
    const root = host.querySelector<HTMLElement>(".combobox")!;
    for (const el of root.querySelectorAll("[aria-label]"))
        el.setAttribute("aria-label", "Choose a fruit");
    const list = root.querySelector<HTMLElement>('[role="listbox"]')!;
    list.innerHTML = `<div role="option" aria-selected="false">Apple</div><div role="option" aria-selected="false" aria-disabled="true">Apricot</div><div role="option" aria-selected="false">Banana</div>`;
    const script = document.createElement("script");
    script.textContent = host.querySelector("script")!.textContent;
    host.querySelector("script")!.replaceWith(script);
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
