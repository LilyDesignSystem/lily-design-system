import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import FileTree from "./FileTree";
const meta = {
    title: "Headless/FileTree",
    component: FileTree,
    tags: ["autodocs"],
    args: { label: "Files" },
    render: (args) => (
        <FileTree {...args}>
            <li
                role="treeitem"
                aria-expanded="true"
            >
                src
                <ul role="group">
                    <li role="treeitem">app.ts</li>
                </ul>
            </li>
            <li role="treeitem">readme.md</li>
        </FileTree>
    ),
} satisfies Meta<typeof FileTree>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const [folder, file, readme] = canvas.getAllByRole("treeitem");
        folder.focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(file).toHaveFocus();
        await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
        await expect(folder).toHaveAttribute("aria-expanded", "false");
        await userEvent.keyboard("{ArrowDown}");
        await expect(readme).toHaveFocus();
        await expect(readme).toHaveAttribute("tabindex", "0");
        await expect(file).toHaveAttribute("tabindex", "-1");
        await userEvent.keyboard("s{ArrowRight}");
        await expect(folder).toHaveFocus();
        await expect(folder).toHaveAttribute("aria-expanded", "true");
    },
};
