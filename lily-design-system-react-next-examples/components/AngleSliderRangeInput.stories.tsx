import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, fireEvent } from "storybook/test";

import AngleSliderRangeInput from "./AngleSliderRangeInput";

const meta = {
    title: "Headless/AngleSliderRangeInput",
    component: AngleSliderRangeInput,
    tags: ["autodocs"],
    args: { label: "Rotation", defaultValue: 45, onChange: fn() },
    render: (args) => <AngleSliderRangeInput {...args} />,
} satisfies Meta<typeof AngleSliderRangeInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ args, canvas }) => {
        const input = canvas.getByRole("slider", { name: "Rotation" });
        await expect(input).toHaveAttribute("type", "range");
        await expect(input).toHaveValue("45");
        await fireEvent.change(input, { target: { value: "90" } });
        await expect(input).toHaveValue("90");
        await expect(args.onChange).toHaveBeenLastCalledWith(90);
        await expect(input).toHaveAttribute("aria-valuenow", "90");
        await expect(input).toHaveAttribute("aria-valuetext", "90°");
    },
};
