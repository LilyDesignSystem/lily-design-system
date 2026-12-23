import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import IconButton from "./IconButton";

const meta = {
    title: "Headless/IconButton",
    component: IconButton,
    tags: ["autodocs"],
    args: { label: "Add row", "aria-disabled": true, children: <span aria-hidden="true">+</span> },
    render: (args) => <IconButton {...args} />,
} satisfies Meta<typeof IconButton>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const button = canvas.getByRole("button", { name: "Add row" });
        await userEvent.click(canvas.getByText("+"));
        await expect(button).toHaveFocus();
        await expect(button).toHaveAttribute("aria-disabled", "true");
    },
};
