import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import MeasurementSystemInput from "./MeasurementSystemInput";

const meta = {
    title: "Headless/MeasurementSystemInput",
    component: MeasurementSystemInput,
    tags: ["autodocs"],
    args: { label: "Measurement system", required: true, onChange: fn() },
    render: (args) => <MeasurementSystemInput {...args} />,
} satisfies Meta<typeof MeasurementSystemInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ args, canvas, userEvent }) => {
        const input = canvas.getByRole("textbox", { name: "Measurement system" });
        await expect(input).toHaveAttribute("type", "text");
        await expect(input).toBeInvalid();
        await userEvent.type(input, "Metric");
        await expect(input).toHaveValue("Metric");
        await expect(args.onChange).toHaveBeenLastCalledWith("Metric");
        await expect(input).toBeValid();
    },
};
