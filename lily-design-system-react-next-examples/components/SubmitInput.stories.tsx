import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import SubmitInput from "./SubmitInput";

const meta = {
    title: "Headless/SubmitInput",
    component: SubmitInput,
    tags: ["autodocs"],
    args: { value: "Save draft" },
    render: (args) => <SubmitInput {...args} />,
} satisfies Meta<typeof SubmitInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: { onClick: fn() },
    play: async ({ canvas, userEvent, args }) => {
        await userEvent.click(canvas.getByRole("button", { name: "Save draft" }));
        await expect(args.onClick).toHaveBeenCalledTimes(1);
    },
};
export const Unavailable: Story = {
    args: { "aria-disabled": true, onClick: fn() },
    play: async ({ canvas, userEvent, args }) => {
        const action = canvas.getByRole("button", { name: "Save draft" });
        action.focus();
        await userEvent.keyboard("{Enter} ");
        await userEvent.click(action);
        await expect(action).toHaveFocus();
        await expect(args.onClick).not.toHaveBeenCalled();
    },
};
