import type { Meta, StoryObj } from "@storybook/web-components-vite";

import { FileTree } from "./file-tree.js";
import { expect } from "storybook/test";
import { h } from "../stories/render.js";

if (!customElements.get("lily-file-tree")) customElements.define("lily-file-tree", FileTree);

const SLOT =
    '<li role="treeitem" aria-expanded="true">src<ul role="group"><li role="treeitem">app.ts</li></ul></li><li role="treeitem">readme.md</li>';

const meta: Meta = {
    title: "Lists/FileTree",
    render: (args) => h("lily-file-tree", args as Record<string, string | boolean>, SLOT),
    args: { label: "Files" },
};

export default meta;
type Story = StoryObj;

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
