import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/html-vite";
import { initCommand } from "./command.js";

function render() {
    const host = document.createElement("div");
    host.innerHTML = `<div class="command" data-module="command" role="search" aria-label="Command palette">
        <input class="command-input" type="search" autocomplete="off" aria-controls="command-list" aria-label="Command palette">
        <div class="command-listbox" id="command-list" role="listbox" aria-label="Command palette"><div role="option" aria-selected="false">Open file</div><div role="option" aria-selected="false" aria-disabled="true">Save file</div><div role="option" aria-selected="false">Close window</div></div>
    </div>`;
    const root = host.firstElementChild as HTMLElement;
    initCommand(root);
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
