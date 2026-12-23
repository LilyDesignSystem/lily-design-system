import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { ModalExample } from "../.storybook/ModalExample";
import TimeoutDialog from "./TimeoutDialog";

const meta = {
    title: "Headless/TimeoutDialog",
    component: TimeoutDialog,
    tags: ["autodocs"],
    args: { label: "Session expiring", children: null, onChange: fn() },
    render: (args) => (
        <ModalExample
            trigger="Show warning"
            onChange={args.onChange}
        >
            {(open, change) => (
                <TimeoutDialog
                    {...args}
                    open={open}
                    onChange={change}
                >
                    <p>Your session is about to expire.</p>
                    <button
                        type="button"
                        onClick={() => change(false)}
                    >
                        Continue session
                    </button>
                </TimeoutDialog>
            )}
        </ModalExample>
    ),
} satisfies Meta<typeof TimeoutDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvas, userEvent, args }) => {
        const opener = canvas.getByRole("button", { name: "Show warning" });
        await userEvent.click(opener);
        await expect(canvas.getByRole("alertdialog", { name: "Session expiring" })).toBeVisible();
        await expect(canvas.getByRole("button", { name: "Continue session" })).toHaveFocus();
        await userEvent.keyboard("{Enter}");
        await expect(args.onChange).toHaveBeenCalledWith(false);
        await expect(args.onChange).toHaveBeenCalledTimes(1);
        await expect(canvas.queryByRole("alertdialog")).toBeNull();
        await expect(opener).toHaveFocus();
    },
};
