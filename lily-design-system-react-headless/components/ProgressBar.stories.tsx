import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import ProgressBar from "./ProgressBar";

const meta = {
    title: "Headless/ProgressBar",
    component: ProgressBar,
    tags: ["autodocs"],
    args: { label: "Documents reviewed", value: 3, max: 8 },
    render: (args) => <ProgressBar {...args} />,
} satisfies Meta<typeof ProgressBar>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        await expect(
            canvas.getByRole("progressbar", { name: "Documents reviewed" }),
        ).toHaveAttribute("aria-valuenow", "3");
    },
};
