import { expect, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/html-vite";

import { startScrollspy } from "./contents-nav-spy.js";
import { useEffect } from "storybook/preview-api";
const meta = {
    title: "Headless/ContentsNav",
    render: () => {
        const host = document.createElement("div");
        host.innerHTML =
            '<nav class="contents-nav" aria-label="On this page"><ol><li><a href="#guide-intro">Introduction</a></li></ol></nav><h2 id="guide-intro">Introduction</h2><p>Choose a section to read.</p>';
        const nav = host.querySelector("nav")!;
        useEffect(() => startScrollspy(nav, { current: "location" }), [nav]);
        return host;
    },
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {
    play: async ({ canvas }) => {
        const nav = canvas.getByRole("navigation", { name: "On this page" });

        await waitFor(() =>
            expect(canvas.getByRole("link", { name: "Introduction" })).toHaveAttribute(
                "aria-current",
                "location",
            ),
        );
        await expect(nav).toHaveAttribute("aria-label", "On this page");
    },
};
