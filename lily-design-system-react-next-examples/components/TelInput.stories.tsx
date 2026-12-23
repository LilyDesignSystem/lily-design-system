import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import TelInput from "./TelInput";

const meta = {
    title: "Headless/TelInput",
    component: TelInput,
    tags: ["autodocs"],
    args: { label: "Telephone" },
    render: (args) => <TelInput {...args} />,
} satisfies Meta<typeof TelInput>;

export default meta;
type Story = StoryObj<typeof TelInput>;

export const Default: Story = {
    args: { onChange: fn() },
    play: async ({ args, canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Telephone" });
        await expect(field).toHaveAttribute("type", "tel");
        await userEvent.type(field, "020 7946 0124");
        await expect(field).toHaveValue("020 7946 0124");
        await expect(args.onChange).toHaveBeenLastCalledWith("020 7946 0124");
    },
};
