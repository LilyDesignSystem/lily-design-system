import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import ButtonInput from "./ButtonInput";

const meta = {
    title: "Headless/ButtonInput",
    component: ButtonInput,
    tags: ["autodocs"],
    args: { value: "Add row" },
    render: (args) => <ButtonInput {...args} />,
} satisfies Meta<typeof ButtonInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: { onClick: fn() },
    play: async ({ canvas, userEvent, args }) => {
        await userEvent.click(canvas.getByRole("button", { name: "Add row" }));
        await expect(args.onClick).toHaveBeenCalledTimes(1);
    },
};
export const Unavailable: Story = {
    args: { "aria-disabled": true, onClick: fn() },
    play: async ({ canvas, userEvent, args }) => {
        const action = canvas.getByRole("button", { name: "Add row" });
        action.focus();
        await userEvent.keyboard("{Enter} ");
        await userEvent.click(action);
        await expect(action).toHaveFocus();
        await expect(args.onClick).not.toHaveBeenCalled();
    },
};
