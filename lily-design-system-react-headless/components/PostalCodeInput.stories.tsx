import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import PostalCodeInput from "./PostalCodeInput";

const meta = {
    title: "Headless/PostalCodeInput",
    component: PostalCodeInput,
    tags: ["autodocs"],
    args: { label: "Postal code", required: true, onChange: fn() },
    render: (args) => <PostalCodeInput {...args} />,
} satisfies Meta<typeof PostalCodeInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ args, canvas, userEvent }) => {
        const input = canvas.getByRole("textbox", { name: "Postal code" });
        await expect(input).toHaveAttribute("type", "text");
        await expect(input).toBeInvalid();
        await userEvent.type(input, "SW1A 1AA");
        await expect(input).toHaveValue("SW1A 1AA");
        await expect(args.onChange).toHaveBeenLastCalledWith("SW1A 1AA");
        await expect(input).toBeValid();
    },
};
