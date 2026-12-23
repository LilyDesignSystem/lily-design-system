import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import Thinking from "./Thinking";

const meta = {
    title: "Headless/Thinking",
    component: Thinking,
    tags: ["autodocs"],
    render: (args) => <Thinking {...args} />,
} satisfies Meta<typeof Thinking>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const summary = canvas.getByText("Thinking");
        await userEvent.click(summary);
        await expect(summary.closest("details")).toHaveAttribute("open");
    },
    args: { label: "Thinking", children: "Reasoning steps." },
};

export const Unavailable: Story = {
    args: { ...Default.args, "aria-disabled": true },
    play: async ({ canvas, userEvent }) => {
        const summary = canvas.getByText("Thinking");
        await userEvent.click(summary);
        await expect(summary.closest("details")).not.toHaveAttribute("open");
    },
};
