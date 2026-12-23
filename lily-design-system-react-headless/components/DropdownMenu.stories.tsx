import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import DropdownMenu from "./DropdownMenu";
import MenuItem from "./MenuItem";

const meta = {
    title: "Headless/DropdownMenu",
    component: DropdownMenu,
    tags: ["autodocs"],
    args: {
        label: "Actions",
        children: (
            <>
                <MenuItem>Edit</MenuItem>
                <MenuItem>Delete</MenuItem>
            </>
        ),
    },
    render: (args) => <DropdownMenu {...args} />,
} satisfies Meta<typeof DropdownMenu>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "Actions" });
        trigger.focus();
        await userEvent.keyboard("{ArrowUp}");
        await waitFor(() => expect(canvas.getByRole("menuitem", { name: "Delete" })).toHaveFocus());
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
    },
};

export const CancelledChoice: Story = {
    args: { popupAttributes: { onClick: (event) => event.preventDefault() } },
    play: async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "Actions" });
        trigger.focus();
        await userEvent.keyboard("{ArrowDown}");
        await waitFor(() => expect(canvas.getByRole("menuitem", { name: "Edit" })).toHaveFocus());
        await userEvent.keyboard("{Enter}");
        await expect(trigger).toHaveAttribute("aria-expanded", "true");
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
    },
};
