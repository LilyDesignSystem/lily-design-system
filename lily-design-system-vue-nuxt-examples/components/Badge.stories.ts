import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import Badge from "./Badge.vue";

const meta = {
    title: "Headless/Badge",
    component: Badge,
    render: (args) => ({
        components: { Badge },
        setup: () => ({ args }),
        template: '<Badge v-bind="args">3</Badge>',
    }),
    tags: ["autodocs"],
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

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
