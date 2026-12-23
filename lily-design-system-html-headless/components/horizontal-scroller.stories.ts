/// <reference types="vite/client" />
import type { Meta, StoryObj } from "@storybook/html-vite";
import { expect } from "storybook/test";
import snippet from "./horizontal-scroller.html?raw";
function render() {
    const host = document.createElement("div");
    host.innerHTML = snippet;
    const region = host.querySelector<HTMLElement>(".horizontal-scroller")!;
    region.setAttribute("aria-label", "Weekly notes");
    region.style.cssText = "display: flex; overflow-x: auto; max-width: 24rem;";
    region.innerHTML =
        '<label>Monday<input type="text" /></label><p>Tuesday</p><p>Wednesday</p><p>Thursday</p><p>Friday</p>';
    const inert = host.querySelector("script")!;
    const script = document.createElement("script");
    script.textContent = inert.textContent;
    inert.replaceWith(script);
    return host;
}
const meta = { title: "Headless/HorizontalScroller", render, tags: ["autodocs"] } satisfies Meta;
export default meta;
type Story = StoryObj;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const input = canvas.getByRole("textbox", { name: "Monday" });
        await userEvent.type(input, "ab{ArrowLeft}c");
        await expect(input).toHaveValue("acb");
        await userEvent.keyboard("{Home}d{End}e");
        await expect(input).toHaveValue("dacbe");
    },
};
