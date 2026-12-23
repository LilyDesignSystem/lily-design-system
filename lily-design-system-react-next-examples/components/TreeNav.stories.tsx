import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import TreeNav from "./TreeNav";
import TreeList from "./TreeList";
import TreeListItem from "./TreeListItem";

const meta = {
    title: "Headless/TreeNav",
    component: TreeNav,
    tags: ["autodocs"],
    args: {
        label: "Documents",
        children: (
            <TreeList label="Files">
                <TreeListItem>Notes</TreeListItem>
                <TreeListItem>Archive</TreeListItem>
            </TreeList>
        ),
    },
    render: (args) => <TreeNav {...args} />,
} satisfies Meta<typeof TreeNav>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const nav = canvas.getByRole("navigation", { name: "Documents" });
        await expect(nav).toContainElement(canvas.getByRole("tree", { name: "Files" }));
        await userEvent.tab();
        await expect(canvas.getByRole("treeitem", { name: "Notes" })).toHaveFocus();
    },
};
