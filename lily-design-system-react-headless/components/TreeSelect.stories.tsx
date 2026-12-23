import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import TreeSelect from "./TreeSelect";

const meta = {
    title: "Headless/TreeSelect",
    component: TreeSelect,
    tags: ["autodocs"],
    args: {
        label: "Topics",
        placeholder: "Choose topics",
        children: (
            <ul
                role="tree"
                aria-label="Topics"
            >
                <li
                    role="treeitem"
                    aria-disabled="true"
                >
                    Archived
                </li>
                <li
                    role="treeitem"
                    data-value="books"
                >
                    Books
                </li>
                <li
                    role="treeitem"
                    data-value="music"
                >
                    Music
                </li>
            </ul>
        ),
    },
    render: (args) => <TreeSelect {...args} />,
} satisfies Meta<typeof TreeSelect>;

export default meta;
type Story = StoryObj<typeof TreeSelect>;

export const Default: Story = {
    args: { onSelect: fn() },
    play: async ({ args, canvas, userEvent }) => {
        const trigger = canvas.getByRole("combobox", { name: "Topics" });
        await userEvent.click(trigger);
        await expect(canvas.getByRole("treeitem", { name: "Books" })).toHaveFocus();
        await userEvent.keyboard("{ArrowUp}{Enter}");
        await expect(args.onSelect).toHaveBeenCalledWith({
            value: "music",
            path: ["music"],
            selected: ["music"],
        });
        await expect(trigger).toHaveFocus();
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
    },
};

export const Multiple: Story = {
    args: { multiple: true, onSelect: fn() },
    play: async ({ args, canvas, userEvent }) => {
        const trigger = canvas.getByRole("combobox");
        await userEvent.click(trigger);
        await expect(canvas.getByRole("tree")).toHaveAttribute("aria-multiselectable", "true");
        await userEvent.keyboard("{Enter}{ArrowDown} ");
        await expect(args.onSelect).toHaveBeenLastCalledWith({
            value: "music",
            path: ["music"],
            selected: ["books", "music"],
        });
        await expect(trigger).toHaveAttribute("aria-expanded", "true");
        await userEvent.keyboard("{Escape}");
        await expect(trigger).toHaveFocus();
    },
};

export const Disabled: Story = {
    args: { disabled: true, expanded: true },
    play: async ({ canvas }) => {
        const field = canvas.getByRole("combobox");
        await expect(field).toBeDisabled();
        await expect(field).toHaveAttribute("aria-expanded", "false");
    },
};

export const WithGuidance: Story = {
    args: { label: undefined, "aria-label": "Topics", "aria-describedby": "TreeSelect-hint" },
    render: (args) => (
        <>
            <p id="TreeSelect-hint">Choose a topic from the tree.</p>
            <TreeSelect {...args} />
        </>
    ),
    play: async ({ canvas }) => {
        const field = canvas.getByLabelText("Topics", {
            selector: "input, textarea, select, [role=combobox]",
        });
        await expect(field).toHaveAccessibleDescription("Choose a topic from the tree.");
    },
};
