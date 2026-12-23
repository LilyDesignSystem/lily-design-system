import { useId, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import Popup from "./Popup";

const meta = {
    title: "Headless/Popup",
    component: Popup,
    tags: ["autodocs"],
    args: { label: "Saved changes", children: <p>Your preferences have been saved.</p> },
    render: function Example(args) {
        const id = useId();
        const trigger = useRef<HTMLButtonElement>(null);
        const [open, setOpen] = useState(false);
        return (
            <>
                <button
                    type="button"
                    ref={trigger}
                    aria-expanded={open}
                    aria-haspopup="dialog"
                    aria-controls={id}
                    onClick={() => setOpen(!open)}
                >
                    {args.label}
                </button>
                <Popup
                    {...args}
                    id={id}
                    open={open}
                    onChange={setOpen}
                >
                    {args.children}
                    <button
                        type="button"
                        onClick={() => {
                            setOpen(false);
                            trigger.current?.focus();
                        }}
                    >
                        Close
                    </button>
                </Popup>
            </>
        );
    },
} satisfies Meta<typeof Popup>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "Saved changes" });
        await userEvent.click(trigger);
        const panel = await canvas.findByRole("dialog", { name: "Saved changes" });
        await expect(trigger).toHaveAttribute("aria-controls", panel.id);
        if (typeof panel.hidePopover === "function") {
            await expect(panel).toHaveAttribute("popover", "auto");
            panel.hidePopover();
            await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
            await userEvent.click(trigger);
        }
        await userEvent.click(canvas.getByRole("button", { name: "Close" }));
        await expect(trigger).toHaveFocus();
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
    },
};
