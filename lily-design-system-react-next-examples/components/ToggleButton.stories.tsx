import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import ToggleButton from "./ToggleButton";

const meta = {
    title: "Headless/ToggleButton",
    component: ToggleButton,
    tags: ["autodocs"],
    args: { label: "Bold", children: "Bold" },
    render: (args) => <ToggleButton {...args} />,
} satisfies Meta<typeof ToggleButton>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const button = canvas.getByRole("button", { name: "Bold" });
        button.focus();
        await userEvent.keyboard("[Space]");
        await expect(button).toHaveAttribute("aria-pressed", "true");
        await userEvent.keyboard("{Enter}");
        await expect(button).toHaveAttribute("aria-pressed", "false");
    },
};
