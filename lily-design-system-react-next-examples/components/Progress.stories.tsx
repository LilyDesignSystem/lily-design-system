import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import Progress from "./Progress";

const meta = {
    title: "Headless/Progress",
    component: Progress,
    tags: ["autodocs"],
    args: { label: "Files uploaded", value: 3, max: 5 },
    render: (args) => <Progress {...args} />,
} satisfies Meta<typeof Progress>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        await expect(canvas.getByRole("progressbar", { name: "Files uploaded" })).toHaveAttribute(
            "value",
            "3",
        );
    },
};
