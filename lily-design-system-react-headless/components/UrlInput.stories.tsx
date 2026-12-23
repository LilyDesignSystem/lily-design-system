import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import UrlInput from "./UrlInput";

const meta = {
    title: "Headless/UrlInput",
    component: UrlInput,
    tags: ["autodocs"],
    args: { label: "Website" },
    render: (args) => <UrlInput {...args} />,
} satisfies Meta<typeof UrlInput>;

export default meta;
type Story = StoryObj<typeof UrlInput>;

export const Default: Story = {
    args: { onChange: fn() },
    play: async ({ args, canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Website" });
        await expect(field).toHaveAttribute("type", "url");
        await userEvent.type(field, "https://example.com/");
        await expect(field).toHaveValue("https://example.com/");
        await expect(args.onChange).toHaveBeenLastCalledWith("https://example.com/");
        await expect(field).toBeValid();
    },
};
