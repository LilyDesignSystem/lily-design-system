import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import Meter from "./Meter";

const meta = {
    title: "Headless/Meter",
    component: Meter,
    tags: ["autodocs"],
    args: { label: "Storage used", value: 16, max: 32 },
    render: (args) => <Meter {...args} />,
} satisfies Meta<typeof Meter>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        await expect(canvas.getByRole("meter", { name: "Storage used" })).toHaveAttribute(
            "value",
            "16",
        );
    },
};
