import type { Meta, StoryObj } from "@storybook/html-vite";

import { expect } from "storybook/test";

const meta = {
    title: "Headless/Badge",
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {
    render: () => '<span class="badge" data-type="default">New</span>',
    play: async ({ canvas }) => {
        const badge = canvas.getByText("New");
        await expect(badge).not.toHaveAttribute("role");
        await expect(badge).not.toHaveAttribute("aria-label");
    },
};
export const Count: Story = {
    render: () =>
        '<span class="badge" data-type="default" role="img" aria-label="3 unread messages">3</span>',
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("img", { name: "3 unread messages" })).toHaveTextContent("3");
    },
};
export const Live: Story = {
    render: () => '<span class="badge" data-type="default" role="status">Saved</span>',
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("status")).toHaveTextContent("Saved");
    },
};
