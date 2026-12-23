import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import ResetInput from "./ResetInput";

const meta = {
    title: "Headless/ResetInput",
    component: ResetInput,
    tags: ["autodocs"],
    args: { value: "Restore title" },
    render: (args) => <ResetInput {...args} />,
} satisfies Meta<typeof ResetInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: { onClick: fn() },
    play: async ({ canvas, userEvent, args }) => {
        await userEvent.click(canvas.getByRole("button", { name: "Restore title" }));
        await expect(args.onClick).toHaveBeenCalledTimes(1);
    },
};
export const Unavailable: Story = {
    args: { "aria-disabled": true, onClick: fn() },
    play: async ({ canvas, userEvent, args }) => {
        const action = canvas.getByRole("button", { name: "Restore title" });
        action.focus();
        await userEvent.keyboard("{Enter} ");
        await userEvent.click(action);
        await expect(action).toHaveFocus();
        await expect(args.onClick).not.toHaveBeenCalled();
    },
};
