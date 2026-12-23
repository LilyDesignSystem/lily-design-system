import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import TreeListItem from "./TreeListItem";
import TreeList from "./TreeList";

const meta = {
    title: "Headless/TreeListItem",
    component: TreeListItem,
    tags: ["autodocs"],
    args: {
        label: "Projects",
        expanded: true,
        children: (
            <>
                Projects
                <TreeList label="Project files">
                    <TreeListItem>Report</TreeListItem>
                </TreeList>
            </>
        ),
    },
    render: (args) => (
        <TreeList label="Files">
            <TreeListItem {...args} />
        </TreeList>
    ),
} satisfies Meta<typeof TreeListItem>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const folder = canvas.getByRole("treeitem", { name: "Projects" });
        folder.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByRole("treeitem", { name: "Report" })).toHaveFocus();
        await userEvent.keyboard("{ArrowLeft}");
        await expect(folder).toHaveFocus();
    },
};
