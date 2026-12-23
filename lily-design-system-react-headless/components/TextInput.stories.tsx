import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import TextInput from "./TextInput";

const meta = {
    title: "Headless/TextInput",
    component: TextInput,
    tags: ["autodocs"],
    args: { label: "Display name", defaultValue: "West" },
    render: (args) => <TextInput {...args} />,
} satisfies Meta<typeof TextInput>;

export default meta;
type Story = StoryObj<typeof TextInput>;

export const Default: Story = {
    args: { onChange: fn() },
    play: async ({ args, canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Display name" });
        await expect(field).toHaveAttribute("type", "text");
        await expect(field).toHaveValue("West");
        await userEvent.clear(field);
        await userEvent.type(field, "North");
        await expect(field).toHaveValue("North");
        await expect(args.onChange).toHaveBeenLastCalledWith("North");
    },
};
