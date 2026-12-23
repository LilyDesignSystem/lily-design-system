import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, fireEvent } from "storybook/test";

import DateInput from "./DateInput";

const meta = {
    title: "Headless/DateInput",
    component: DateInput,
    tags: ["autodocs"],
    args: { label: "Arrival date", defaultValue: "2026-06-01" },
    render: (args) => <DateInput {...args} />,
} satisfies Meta<typeof DateInput>;

export default meta;
type Story = StoryObj<typeof DateInput>;

export const Default: Story = {
    args: { onChange: fn() },
    play: async ({ args, canvas }) => {
        const field = canvas.getByLabelText("Arrival date");
        await expect(field).toHaveAttribute("type", "date");
        await expect(field).toHaveValue("2026-06-01");
        await fireEvent.change(field, { target: { value: "2026-06-30" } });
        await expect(field).toHaveValue("2026-06-30");
        await expect(args.onChange).toHaveBeenLastCalledWith("2026-06-30");
    },
};
