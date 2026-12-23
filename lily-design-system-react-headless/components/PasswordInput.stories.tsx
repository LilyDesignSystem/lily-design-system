import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import PasswordInput from "./PasswordInput";

const meta = {
    title: "Headless/PasswordInput",
    component: PasswordInput,
    tags: ["autodocs"],
    args: { label: "Password", "aria-label": "" },
    render: (args) => <PasswordInput {...args} />,
} satisfies Meta<typeof PasswordInput>;

export default meta;
type Story = StoryObj<typeof PasswordInput>;

export const Default: Story = {
    args: { onChange: fn() },
    play: async ({ args, canvas, userEvent }) => {
        const field = canvas.getByLabelText("Password");
        await expect(field).toHaveAttribute("type", "password");
        await userEvent.type(field, "example");
        await expect(field).toHaveValue("example");
        await expect(args.onChange).toHaveBeenLastCalledWith("example");
    },
};
