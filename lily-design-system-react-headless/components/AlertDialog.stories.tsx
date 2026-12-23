import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { ModalExample } from "../.storybook/ModalExample";
import AlertDialog from "./AlertDialog";

const meta = {
    title: "Headless/AlertDialog",
    component: AlertDialog,
    tags: ["autodocs"],
    args: {
        onKeyDown: fn(),
        title: "Delete this draft?",
        children: null,
        onChange: fn(),
        description: "This will remove the saved draft.",
    },
    render: (args) => (
        <ModalExample
            trigger="Delete draft"
            onChange={args.onChange}
        >
            {(open, change) => (
                <AlertDialog
                    {...args}
                    open={open}
                    onChange={change}
                >
                    <button
                        type="button"
                        onClick={() => change(false)}
                    >
                        Keep draft
                    </button>
                    <button
                        type="button"
                        onClick={() => change(false)}
                    >
                        Delete draft
                    </button>
                </AlertDialog>
            )}
        </ModalExample>
    ),
} satisfies Meta<typeof AlertDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvas, userEvent, args }) => {
        const opener = canvas.getByRole("button", { name: "Delete draft" });
        await userEvent.click(opener);
        await expect(canvas.getByRole("alertdialog", { name: "Delete this draft?" })).toBeVisible();
        await expect(canvas.getByRole("button", { name: "Keep draft" })).toHaveFocus();
        await userEvent.keyboard("{Escape}");
        await expect(args.onKeyDown).toHaveBeenCalled();
        await expect(args.onChange).toHaveBeenCalledWith(false);
        await expect(args.onChange).toHaveBeenCalledTimes(1);
        await expect(canvas.queryByRole("alertdialog")).toBeNull();
        await expect(opener).toHaveFocus();
    },
};
