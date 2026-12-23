/// <reference types="vite/client" />
import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/html-vite";
import snippet from "./splitter.html?raw";

function render() {
    const host = document.createElement("div");
    host.innerHTML = snippet;
    const bar = host.querySelector<HTMLElement>(".splitter")!;
    bar.setAttribute("aria-label", "Resize panels");
    bar.dataset.step = "5";
    // A script inserted by innerHTML is inert. Run the snippet when Storybook mounts the host.
    const source = host.querySelector("script")!;
    const script = document.createElement("script");
    script.textContent = source.textContent;
    source.replaceWith(script);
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
