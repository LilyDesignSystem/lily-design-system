import { useId, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import Popover from "./Popover";

const meta = {
    title: "Headless/Popover",
    component: Popover,
    tags: ["autodocs"],
    args: { label: "Delivery details", children: <p>Orders arrive in two working days.</p> },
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
                <Popover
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
                </Popover>
            </>
        );
    },
} satisfies Meta<typeof Popover>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "Delivery details" });
        await userEvent.click(trigger);
        const panel = await canvas.findByRole("dialog", { name: "Delivery details" });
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
