import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/html-vite";
import { autoInit } from "../widget-init.js";

function render() {
    const host = document.createElement("div");
    host.innerHTML =
        '<div class="splitter" role="separator" aria-label="Resize panels" aria-orientation="vertical" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100" tabindex="0" data-step="5"></div>';
    autoInit(host);
    return host;
}

const meta = { title: "Headless/Splitter", render, tags: ["autodocs"] } satisfies Meta;
export default meta;
type Story = StoryObj;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const separator = canvas.getByRole("separator", { name: "Resize panels" });
        separator.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(separator).toHaveAttribute("aria-valuenow", "55");
        await userEvent.keyboard("{Enter}");
        await expect(separator).toHaveAttribute("aria-valuenow", "0");
        await userEvent.keyboard("{Enter}");
        await expect(separator).toHaveAttribute("aria-valuenow", "55");
        await expect(separator).toHaveFocus();
    },
};
