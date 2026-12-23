import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { ModalExample } from "../.storybook/ModalExample";
import Sheet from "./Sheet";

const meta = {
    title: "Headless/Sheet",
    component: Sheet,
    tags: ["autodocs"],
    args: { onKeyDown: fn(), label: "Document actions", children: null, onChange: fn() },
    render: (args) => (
        <ModalExample
            trigger="Show actions"
            onChange={args.onChange}
        >
            {(open, change) => (
                <Sheet
                    {...args}
                    open={open}
                    onChange={change}
                >
                    <p>Choose an action for this document.</p>
                    <button
                        type="button"
                        onClick={() => change(false)}
                    >
                        Cancel
                    </button>
                </Sheet>
            )}
        </ModalExample>
    ),
} satisfies Meta<typeof Sheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvas, userEvent, args }) => {
        const opener = canvas.getByRole("button", { name: "Show actions" });
        await userEvent.click(opener);
        await expect(canvas.getByRole("dialog", { name: "Document actions" })).toBeVisible();
        await expect(canvas.getByRole("button", { name: "Cancel" })).toHaveFocus();
        await userEvent.keyboard("{Escape}");
        await expect(args.onKeyDown).toHaveBeenCalled();
        await expect(args.onChange).toHaveBeenCalledWith(false);
        await expect(args.onChange).toHaveBeenCalledTimes(1);
        await expect(canvas.queryByRole("dialog")).toBeNull();
        await expect(opener).toHaveFocus();
    },
};
