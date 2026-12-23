import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import Details from "./Details";

const meta = {
    title: "Headless/Details",
    component: Details,
    tags: ["autodocs"],
    args: { summary: "Delivery", children: "Allow two days." },
    render: (args) => <Details {...args} />,
} satisfies Meta<typeof Details>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const summary = canvas.getByText("Delivery");
        await userEvent.click(summary);
        await expect(summary.closest("details")).toHaveAttribute("open");
        await userEvent.click(summary);
        await expect(summary.closest("details")).not.toHaveAttribute("open");
    },
};
