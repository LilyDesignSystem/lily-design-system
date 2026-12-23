import { expect, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./contents-nav.js";
import { h } from "../stories/render.js";

const meta: Meta = {
    title: "Navigation/ContentsNav",
    args: { label: "On this page", spy: true, current: "location" },
    render: (args) => {
        const host = h(
            "div",
            {},
            '<h2 id="guide-intro">Introduction</h2><p>Choose a section to read.</p>',
        );
        host.prepend(
            h(
                "lily-contents-nav",
                args as Record<string, string | boolean>,
                '<ol><li><a href="#guide-intro">Introduction</a></li></ol>',
            ),
        );
        return host;
    },
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("navigation", { name: "On this page" })).toBeTruthy();
        await waitFor(() =>
            expect(canvas.getByRole("link", { name: "Introduction" })).toHaveAttribute(
                "aria-current",
                "location",
            ),
        );
    },
};
