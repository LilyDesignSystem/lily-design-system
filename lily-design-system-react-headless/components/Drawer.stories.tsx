import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { ModalExample } from "../.storybook/ModalExample";
import Drawer from "./Drawer";

const meta = {
    title: "Headless/Drawer",
    component: Drawer,
    tags: ["autodocs"],
    args: {
        onKeyDown: fn(),
        label: "Filters",
        children: null,
        onChange: fn(),
        closeOnBackdrop: true,
    },
    render: (args) => (
        <ModalExample
            trigger="Filter results"
            onChange={args.onChange}
        >
            {(open, change) => (
                <Drawer
                    {...args}
                    open={open}
                    onChange={change}
                >
                    <p>Only show available rooms.</p>
                    <button
                        type="button"
                        onClick={() => change(false)}
                    >
                        Apply filters
                    </button>
                </Drawer>
            )}
        </ModalExample>
    ),
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvas, userEvent, args }) => {
        const opener = canvas.getByRole("button", { name: "Filter results" });
        await userEvent.click(opener);
        await expect(canvas.getByRole("dialog", { name: "Filters" })).toBeVisible();
        await expect(canvas.getByRole("button", { name: "Apply filters" })).toHaveFocus();
        await userEvent.keyboard("{Escape}");
        await expect(args.onKeyDown).toHaveBeenCalled();
        await expect(args.onChange).toHaveBeenCalledWith(false);
        await expect(args.onChange).toHaveBeenCalledTimes(1);
        await expect(canvas.queryByRole("dialog")).toBeNull();
        await expect(opener).toHaveFocus();
    },
};
