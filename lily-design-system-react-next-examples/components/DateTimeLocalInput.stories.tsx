import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, fireEvent } from "storybook/test";

import DateTimeLocalInput from "./DateTimeLocalInput";

const meta = {
    title: "Headless/DateTimeLocalInput",
    component: DateTimeLocalInput,
    tags: ["autodocs"],
    args: { label: "Departure", defaultValue: "2026-06-01T12:00" },
    render: (args) => <DateTimeLocalInput {...args} />,
} satisfies Meta<typeof DateTimeLocalInput>;

export default meta;
type Story = StoryObj<typeof DateTimeLocalInput>;

export const Default: Story = {
    args: { onChange: fn() },
    play: async ({ args, canvas }) => {
        const field = canvas.getByLabelText("Departure");
        await expect(field).toHaveAttribute("type", "datetime-local");
        await expect(field).toHaveValue("2026-06-01T12:00");
        await fireEvent.change(field, { target: { value: "2026-06-30T18:30" } });
        await expect(field).toHaveValue("2026-06-30T18:30");
        await expect(args.onChange).toHaveBeenLastCalledWith("2026-06-30T18:30");
    },
};
