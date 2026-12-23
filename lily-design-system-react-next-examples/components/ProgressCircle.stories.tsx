import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import ProgressCircle from "./ProgressCircle";

const meta = {
    title: "Headless/ProgressCircle",
    component: ProgressCircle,
    tags: ["autodocs"],
    args: { label: "Download", value: 65, children: "65%" },
    render: (args) => <ProgressCircle {...args} />,
} satisfies Meta<typeof ProgressCircle>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        await expect(canvas.getByRole("progressbar", { name: "Download" })).toHaveAttribute(
            "aria-valuenow",
            "65",
        );
    },
};
