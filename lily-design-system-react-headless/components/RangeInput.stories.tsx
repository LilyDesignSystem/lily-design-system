import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, fireEvent } from "storybook/test";

import RangeInput from "./RangeInput";

const meta = {
    title: "Headless/RangeInput",
    component: RangeInput,
    tags: ["autodocs"],
    args: { label: "Volume", defaultValue: 30, onChange: fn() },
    render: (args) => <RangeInput {...args} />,
} satisfies Meta<typeof RangeInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ args, canvas }) => {
        const input = canvas.getByRole("slider", { name: "Volume" });
        await expect(input).toHaveAttribute("type", "range");
        await expect(input).toHaveValue("30");
        await fireEvent.change(input, { target: { value: "45" } });
        await expect(input).toHaveValue("45");
        await expect(args.onChange).toHaveBeenLastCalledWith(45);
    },
};
