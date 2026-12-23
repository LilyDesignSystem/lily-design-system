import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/angular";
import { Badge } from "./Badge";

const meta: Meta<Badge> = {
    title: "Headless/Badge",
    component: Badge,
    render: (args) => ({
        props: args,
        template: '<lily-badge [label]="label" [live]="live">3</lily-badge>',
    }),
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<Badge>;

export const Default: Story = {
    args: { label: "3 unread messages", live: false },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("img", { name: "3 unread messages" })).toHaveTextContent("3");
    },
};

export const Live: Story = {
    args: { label: " ", live: true },
    play: async ({ canvas }) => {
        const status = canvas.getByRole("status");
        await expect(status).not.toHaveAttribute("aria-label");
    },
};
