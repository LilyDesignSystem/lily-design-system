import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import ContextMenu from "./ContextMenu";
import MenuItem from "./MenuItem";

const meta = {
    title: "Headless/ContextMenu",
    component: ContextMenu,
    tags: ["autodocs"],
    args: {
        label: "File actions",
        open: true,
        children: (
            <>
                <MenuItem>Edit</MenuItem>
                <MenuItem aria-disabled="true">Paste</MenuItem>
                <MenuItem>Delete</MenuItem>
            </>
        ),
    },
    render: function Actions(args) {
        const [open, setOpen] = useState(args.open);
        return (
            <>
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                >
                    Open actions
                </button>
                <ContextMenu
                    {...args}
                    open={open}
                    onChange={setOpen}
                />
            </>
        );
    },
} satisfies Meta<typeof ContextMenu>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const edit = canvas.getByRole("menuitem", { name: "Edit" });
        await waitFor(() => expect(edit).toHaveFocus());
        await userEvent.keyboard("{ArrowDown}");
        await expect(canvas.getByRole("menuitem", { name: "Delete" })).toHaveFocus();
    },
};
