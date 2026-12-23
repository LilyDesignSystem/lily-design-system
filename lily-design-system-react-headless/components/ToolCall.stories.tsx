import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import ToolCall from "./ToolCall";

const meta = {
    title: "Headless/ToolCall",
    component: ToolCall,
    tags: ["autodocs"],
    args: {
        summary: "Find train times",
        status: "running",
        children: "Looking up departures.",
        "aria-disabled": true,
    },
    render: (args) => <ToolCall {...args} />,
} satisfies Meta<typeof ToolCall>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const summary = canvas.getByText("Find train times");
        await expect(summary).toHaveAttribute("aria-disabled", "true");
        await userEvent.click(summary);
        await expect(summary.closest("details")).not.toHaveAttribute("open");
    },
};
