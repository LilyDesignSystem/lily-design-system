import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import Input from "./Input";

const meta = {
    title: "Headless/Input",
    component: Input,
    tags: ["autodocs"],
    args: { label: "Project name", required: true },
    render: (args) => <Input {...args} />,
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {
    args: { onChange: fn() },
    play: async ({ args, canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Project name" });
        await expect(field).toHaveAttribute("type", "text");
        await expect(field).toBeInvalid();
        await userEvent.type(field, "Archive");
        await expect(field).toHaveValue("Archive");
        await expect(args.onChange).toHaveBeenLastCalledWith("Archive");
        await expect(field).toBeValid();
    },
};
