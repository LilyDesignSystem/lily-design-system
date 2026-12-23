import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, fireEvent } from "storybook/test";

import TimePickerInput from "./TimePickerInput";

const meta = {
    title: "Headless/TimePickerInput",
    component: TimePickerInput,
    tags: ["autodocs"],
    args: { label: "Start time", defaultValue: "08:00", onChange: fn() },
    render: (args) => <TimePickerInput {...args} />,
} satisfies Meta<typeof TimePickerInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ args, canvas }) => {
        const input = canvas.getByLabelText("Start time");
        await expect(input).toHaveAttribute("type", "time");
        await expect(input).toHaveValue("08:00");
        await fireEvent.change(input, { target: { value: "09:15" } });
        await expect(input).toHaveValue("09:15");
        await expect(args.onChange).toHaveBeenLastCalledWith("09:15");
    },
};
