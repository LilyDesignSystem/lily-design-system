import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { ModalExample } from "../.storybook/ModalExample";
import Dialog from "./Dialog";

const meta = {
    title: "Headless/Dialog",
    component: Dialog,
    tags: ["autodocs"],
    args: { onKeyDown: fn(), label: "Profile", children: null, onChange: fn() },
    render: (args) => (
        <ModalExample
            trigger="Edit profile"
            onChange={args.onChange}
        >
            {(open, change) => (
                <Dialog
                    {...args}
                    open={open}
                    onChange={change}
                >
                    <button
                        type="button"
                        disabled
                    >
                        Unavailable
                    </button>
                    <button
                        type="button"
                        onClick={() => change(false)}
                    >
                        Save changes
                    </button>
                </Dialog>
            )}
        </ModalExample>
    ),
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvas, userEvent, args }) => {
        const opener = canvas.getByRole("button", { name: "Edit profile" });
        await userEvent.click(opener);
        await expect(canvas.getByRole("dialog", { name: "Profile" })).toBeVisible();
        await expect(canvas.getByRole("button", { name: "Save changes" })).toHaveFocus();
        await userEvent.keyboard("{Escape}");
        await expect(args.onKeyDown).toHaveBeenCalled();
        await expect(args.onChange).toHaveBeenCalledWith(false);
        await expect(args.onChange).toHaveBeenCalledTimes(1);
        await expect(canvas.queryByRole("dialog")).toBeNull();
        await expect(opener).toHaveFocus();
    },
};
