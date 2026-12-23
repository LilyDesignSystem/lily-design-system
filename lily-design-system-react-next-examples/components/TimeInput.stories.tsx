import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, fireEvent } from "storybook/test";

import TimeInput from "./TimeInput";

const meta = {
    title: "Headless/TimeInput",
    component: TimeInput,
    tags: ["autodocs"],
    args: { label: "Opening time", defaultValue: "09:30" },
    render: (args) => <TimeInput {...args} />,
} satisfies Meta<typeof TimeInput>;

export default meta;
type Story = StoryObj<typeof TimeInput>;

export const Default: Story = {
    args: { onChange: fn() },
    play: async ({ args, canvas }) => {
        const field = canvas.getByLabelText("Opening time");
        await expect(field).toHaveAttribute("type", "time");
        await expect(field).toHaveValue("09:30");
        await fireEvent.change(field, { target: { value: "10:30" } });
        await expect(field).toHaveValue("10:30");
        await expect(args.onChange).toHaveBeenLastCalledWith("10:30");
    },
};
