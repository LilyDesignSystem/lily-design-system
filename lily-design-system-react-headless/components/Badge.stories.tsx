import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import Badge from "./Badge";

const meta = {
    title: "Headless/Badge",
    component: Badge,
    tags: ["autodocs"],
    args: { label: "3 unread messages", children: "3" },
    render: (args) => <Badge {...args} />,
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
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
