import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import TreeList from "./TreeList";
import TreeListItem from "./TreeListItem";

const meta = {
    title: "Headless/TreeList",
    component: TreeList,
    tags: ["autodocs"],
    args: {
        label: "Reports",
        children: (
            <>
                <TreeListItem>January</TreeListItem>
                <TreeListItem aria-disabled="true">February</TreeListItem>
                <TreeListItem>March</TreeListItem>
            </>
        ),
    },
    render: (args) => <TreeList {...args} />,
} satisfies Meta<typeof TreeList>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const first = canvas.getByRole("treeitem", { name: "January" });
        await expect(first).toHaveAttribute("tabindex", "0");
        first.focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(canvas.getByRole("treeitem", { name: "March" })).toHaveFocus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(first).toHaveFocus();
    },
};
