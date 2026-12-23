import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import MeasurementUnitInput from "./MeasurementUnitInput";

const meta = {
    title: "Headless/MeasurementUnitInput",
    component: MeasurementUnitInput,
    tags: ["autodocs"],
    args: { label: "Unit", required: true, onChange: fn() },
    render: (args) => <MeasurementUnitInput {...args} />,
} satisfies Meta<typeof MeasurementUnitInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ args, canvas, userEvent }) => {
        const input = canvas.getByRole("textbox", { name: "Unit" });
        await expect(input).toHaveAttribute("type", "text");
        await expect(input).toBeInvalid();
        await userEvent.type(input, "cm");
        await expect(input).toHaveValue("cm");
        await expect(args.onChange).toHaveBeenLastCalledWith("cm");
        await expect(input).toBeValid();
    },
};
