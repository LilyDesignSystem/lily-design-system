/// <reference types="vite/client" />
import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/html-vite";
import snippet from "./command.html?raw";

// The script in a snippet is inert when inserted as HTML. Recreate it
// from the shipped file so the story runs the same keyboard behaviour.
function render() {
    const host = document.createElement("div");
    host.innerHTML = snippet;
    const root = host.querySelector<HTMLElement>(".command")!;
    for (const el of root.querySelectorAll("[aria-label]"))
        el.setAttribute("aria-label", "Command palette");
    const list = root.querySelector<HTMLElement>('[role="listbox"]')!;
    list.innerHTML = `<div role="option" aria-selected="false">Open file</div><div role="option" aria-selected="false" aria-disabled="true">Save file</div><div role="option" aria-selected="false">Close window</div>`;
    const script = document.createElement("script");
    script.textContent = host.querySelector("script")!.textContent;
    host.querySelector("script")!.replaceWith(script);
    const result = document.createElement("output");
    host.append(result);
    root.addEventListener("click", (event) => {
        const option = (event.target as Element).closest('[role="option"]');
        if (option && option.getAttribute("aria-disabled") !== "true")
            result.value = option.textContent ?? "";
    });
    return host;
}

const meta = { title: "Headless/Command", render, tags: ["autodocs"] } satisfies Meta;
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
        await expect(canvas.getByRole("status")).toHaveTextContent("Close window");
    },
};
