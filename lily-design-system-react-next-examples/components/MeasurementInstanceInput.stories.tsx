import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import MeasurementInstanceInput from "./MeasurementInstanceInput";

const meta = {
    title: "Headless/MeasurementInstanceInput",
    component: MeasurementInstanceInput,
    tags: ["autodocs"],
    args: { label: "Length", required: true, onChange: fn() },
    render: (args) => <MeasurementInstanceInput {...args} />,
} satisfies Meta<typeof MeasurementInstanceInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ args, canvas, userEvent }) => {
        const input = canvas.getByRole("textbox", { name: "Length" });
        await expect(input).toHaveAttribute("type", "text");
        await expect(input).toBeInvalid();
        await userEvent.type(input, "80 cm");
        await expect(input).toHaveValue("80 cm");
        await expect(args.onChange).toHaveBeenLastCalledWith("80 cm");
        await expect(input).toBeValid();
    },
};
