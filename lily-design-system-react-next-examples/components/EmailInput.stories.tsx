import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import EmailInput from "./EmailInput";

const meta = {
    title: "Headless/EmailInput",
    component: EmailInput,
    tags: ["autodocs"],
    args: { label: "Email" },
    render: (args) => <EmailInput {...args} />,
} satisfies Meta<typeof EmailInput>;

export default meta;
type Story = StoryObj<typeof EmailInput>;

export const Default: Story = {
    args: { onChange: fn() },
    play: async ({ args, canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Email" });
        await expect(field).toHaveAttribute("type", "email");
        await userEvent.type(field, "team@example.org");
        await expect(field).toHaveValue("team@example.org");
        await expect(args.onChange).toHaveBeenLastCalledWith("team@example.org");
        await expect(field).toBeValid();
    },
};
