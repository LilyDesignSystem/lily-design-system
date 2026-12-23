import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, fireEvent } from "storybook/test";

import WeekInput from "./WeekInput";

const meta = {
    title: "Headless/WeekInput",
    component: WeekInput,
    tags: ["autodocs"],
    args: { label: "Reporting week", defaultValue: "2026-W10" },
    render: (args) => <WeekInput {...args} />,
} satisfies Meta<typeof WeekInput>;

export default meta;
type Story = StoryObj<typeof WeekInput>;

export const Default: Story = {
    args: { onChange: fn() },
    play: async ({ args, canvas }) => {
        const field = canvas.getByLabelText("Reporting week");
        await expect(field).toHaveAttribute("type", "week");
        await expect(field).toHaveValue("2026-W10");
        await fireEvent.change(field, { target: { value: "2026-W11" } });
        await expect(field).toHaveValue("2026-W11");
        await expect(args.onChange).toHaveBeenLastCalledWith("2026-W11");
    },
};
