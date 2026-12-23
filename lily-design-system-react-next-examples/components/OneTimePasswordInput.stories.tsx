import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import OneTimePasswordInput from "./OneTimePasswordInput";

const meta = {
    title: "Headless/OneTimePasswordInput",
    component: OneTimePasswordInput,
    tags: ["autodocs"],
    args: { label: "Verification code", length: 6 },
    render: (args) => <OneTimePasswordInput {...args} />,
} satisfies Meta<typeof OneTimePasswordInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const input = canvas.getByRole("textbox", { name: "Verification code" });
        await expect(input).toHaveAttribute("type", "text");
        await userEvent.click(input);
        await userEvent.paste("0123456");
        await expect(input).toHaveValue("012345");
    },
};

export const Alphanumeric: Story = {
    args: { length: 4, inputMode: "text", pattern: "[a-zA-Z0-9]*" },
    play: async ({ canvas, userEvent }) => {
        const input = canvas.getByRole("textbox", { name: "Verification code" });
        await userEvent.type(input, "A4b9");
        await expect(input).toHaveValue("A4b9");
        await expect(input).toBeValid();
    },
};

export const Disabled: Story = {
    args: { disabled: true },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("textbox")).toBeDisabled();
    },
};
