import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import TextAreaInput from "./TextAreaInput";

const meta = {
    title: "Headless/TextAreaInput",
    component: TextAreaInput,
    tags: ["autodocs"],
    args: { label: "Details" },
    render: (args) => <TextAreaInput {...args} />,
} satisfies Meta<typeof TextAreaInput>;

export default meta;
type Story = StoryObj<typeof TextAreaInput>;

export const Default: Story = {
    args: { onChange: fn() },
    play: async ({ args, canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Details" });
        await userEvent.type(field, "More{Enter}notes");
        await expect(field).toHaveValue("More\nnotes");
        await expect(args.onChange).toHaveBeenLastCalledWith("More\nnotes");
    },
};

// Grows and shrinks with the text, from one row (tasks.md P96-T53).
export const AutoResize: Story = {
    args: { label: "Details", rows: 1, autoResize: true },
    play: async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Details" });
        await userEvent.type(field, "One{Enter}Two");
        await expect(field).toHaveAttribute("data-auto-resize");
        await expect(field).toHaveValue("One\nTwo");
        await userEvent.clear(field);
        await expect(field).toHaveValue("");
    },
};
