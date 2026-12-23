import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, fireEvent } from "storybook/test";

import MonthInput from "./MonthInput";

const meta = {
    title: "Headless/MonthInput",
    component: MonthInput,
    tags: ["autodocs"],
    args: { label: "Start month", defaultValue: "2026-01" },
    render: (args) => <MonthInput {...args} />,
} satisfies Meta<typeof MonthInput>;

export default meta;
type Story = StoryObj<typeof MonthInput>;

export const Default: Story = {
    args: { onChange: fn() },
    play: async ({ args, canvas }) => {
        const field = canvas.getByLabelText("Start month");
        await expect(field).toHaveAttribute("type", "month");
        await expect(field).toHaveValue("2026-01");
        await fireEvent.change(field, { target: { value: "2026-04" } });
        await expect(field).toHaveValue("2026-04");
        await expect(args.onChange).toHaveBeenLastCalledWith("2026-04");
    },
};
