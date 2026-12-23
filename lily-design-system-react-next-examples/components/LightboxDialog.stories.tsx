import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { ModalExample } from "../.storybook/ModalExample";
import LightboxDialog from "./LightboxDialog";

const meta = {
    title: "Headless/LightboxDialog",
    component: LightboxDialog,
    tags: ["autodocs"],
    args: {
        onKeyDown: fn(),
        label: "Harbour at dawn, photo 1 of 3",
        children: null,
        onChange: fn(),
        closeLabel: "Close",
        previousLabel: "Previous photo",
        nextLabel: "Next photo",
        caption: "Boats moored in the harbour at dawn.",
    },
    render: (args) => (
        <ModalExample
            trigger="Open picture"
            onChange={args.onChange}
        >
            {(open, change) => (
                <LightboxDialog
                    {...args}
                    open={open}
                    onChange={change}
                >
                    <p>The picture goes here.</p>
                </LightboxDialog>
            )}
        </ModalExample>
    ),
} satisfies Meta<typeof LightboxDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvas, userEvent, args }) => {
        const opener = canvas.getByRole("button", { name: "Open picture" });
        await userEvent.click(opener);
        await expect(
            canvas.getByRole("dialog", { name: "Harbour at dawn, photo 1 of 3" }),
        ).toBeVisible();
        await expect(canvas.getByRole("button", { name: "Close" })).toHaveFocus();
        await userEvent.keyboard("{Escape}");
        await expect(args.onKeyDown).toHaveBeenCalled();
        await expect(args.onChange).toHaveBeenCalledWith(false);
        await expect(args.onChange).toHaveBeenCalledTimes(1);
        await expect(canvas.queryByRole("dialog")).toBeNull();
        await expect(opener).toHaveFocus();
    },
};
