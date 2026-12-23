import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { ModalExample } from "../.storybook/ModalExample";
import FileDialog from "./FileDialog";

const meta = {
    title: "Headless/FileDialog",
    component: FileDialog,
    tags: ["autodocs"],
    args: { onKeyDown: fn(), label: "Open file", children: null, onChange: fn() },
    render: (args) => (
        <ModalExample
            trigger="Choose file"
            onChange={args.onChange}
        >
            {(open, change) => (
                <FileDialog
                    {...args}
                    open={open}
                    onChange={change}
                >
                    <p>Choose a file from this workspace.</p>
                    <button
                        type="button"
                        onClick={() => change(false)}
                    >
                        Cancel
                    </button>
                </FileDialog>
            )}
        </ModalExample>
    ),
} satisfies Meta<typeof FileDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvas, userEvent, args }) => {
        const opener = canvas.getByRole("button", { name: "Choose file" });
        await userEvent.click(opener);
        await expect(canvas.getByRole("dialog", { name: "Open file" })).toBeVisible();
        await expect(canvas.getByRole("button", { name: "Cancel" })).toHaveFocus();
        await userEvent.keyboard("{Escape}");
        await expect(args.onKeyDown).toHaveBeenCalled();
        await expect(args.onChange).toHaveBeenCalledWith(false);
        await expect(args.onChange).toHaveBeenCalledTimes(1);
        await expect(canvas.queryByRole("dialog")).toBeNull();
        await expect(opener).toHaveFocus();
    },
};
