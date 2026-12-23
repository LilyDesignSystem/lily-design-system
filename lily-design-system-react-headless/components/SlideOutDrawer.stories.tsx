import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { ModalExample } from "../.storybook/ModalExample";
import SlideOutDrawer from "./SlideOutDrawer";

const meta = {
    title: "Headless/SlideOutDrawer",
    component: SlideOutDrawer,
    tags: ["autodocs"],
    args: { onKeyDown: fn(), label: "Main menu", children: null, onOpenChange: fn() },
    render: (args) => (
        <ModalExample
            trigger="Show menu"
            onChange={args.onOpenChange}
        >
            {(open, change) => (
                <SlideOutDrawer
                    {...args}
                    open={open}
                    onOpenChange={change}
                >
                    <p>Account navigation</p>
                    <button
                        type="button"
                        onClick={() => change(false)}
                    >
                        Close menu
                    </button>
                </SlideOutDrawer>
            )}
        </ModalExample>
    ),
} satisfies Meta<typeof SlideOutDrawer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvas, userEvent, args }) => {
        const opener = canvas.getByRole("button", { name: "Show menu" });
        await userEvent.click(opener);
        await expect(canvas.getByRole("dialog", { name: "Main menu" })).toBeVisible();
        await expect(canvas.getByRole("button", { name: "Close menu" })).toHaveFocus();
        await userEvent.keyboard("{Escape}");
        await expect(args.onKeyDown).toHaveBeenCalled();
        await expect(args.onOpenChange).toHaveBeenCalledWith(false);
        await expect(args.onOpenChange).toHaveBeenCalledTimes(1);
        await expect(canvas.queryByRole("dialog")).toBeNull();
        await expect(opener).toHaveFocus();
    },
};
