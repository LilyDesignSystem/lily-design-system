import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { useState } from "react";
import TransferList from "./TransferList";
const meta = {
    title: "Headless/TransferList",
    component: TransferList,
    tags: ["autodocs"],
    args: {
        label: "Assign roles",
        sourceLabel: "Available",
        targetLabel: "Selected",
        source: null,
        target: null,
    },
    render: function AssignRoles(args) {
        const [assigned, setAssigned] = useState(false);
        return (
            <TransferList
                {...args}
                source={
                    <select
                        aria-label="Available roles"
                        size={3}
                    >
                        {!assigned && <option>Editor</option>}
                    </select>
                }
                target={
                    <select
                        aria-label="Selected roles"
                        size={3}
                    >
                        {assigned && <option>Editor</option>}
                    </select>
                }
                actions={
                    <>
                        <button
                            type="button"
                            data-transfer-to="target"
                            disabled={assigned}
                            onClick={() => setAssigned(true)}
                        >
                            Add editor
                        </button>
                        <button
                            type="button"
                            data-transfer-to="source"
                            disabled={!assigned}
                            onClick={() => setAssigned(false)}
                        >
                            Remove editor
                        </button>
                    </>
                }
            />
        );
    },
} satisfies Meta<typeof TransferList>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const add = canvas.getByRole("button", { name: "Add editor" });
        const remove = canvas.getByRole("button", { name: "Remove editor" });
        const selected = canvas.getByRole("listbox", { name: "Selected roles" });
        const available = canvas.getByRole("listbox", { name: "Available roles" });
        add.focus();
        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(selected).toHaveFocus());
        await expect(selected).toHaveTextContent("Editor");
        await expect(add).toBeDisabled();
        remove.focus();
        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(available).toHaveFocus());
        await expect(available).toHaveTextContent("Editor");
        await expect(remove).toBeDisabled();
    },
};
