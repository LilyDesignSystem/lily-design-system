import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import Button from "./Button";

const meta = {
    title: "Headless/Button",
    component: Button,
    tags: ["autodocs"],
    args: { disabled: true, disabledFocusable: true, children: <span>Publish</span> },
    render: (args) => <Button {...args} />,
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const button = canvas.getByRole("button", { name: "Publish" });
        await userEvent.click(canvas.getByText("Publish"));
        await expect(button).toHaveFocus();
        await expect(button).toHaveAttribute("aria-disabled", "true");
    },
};
