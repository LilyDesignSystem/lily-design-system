import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import Splitter from "./Splitter";
import SplitView from "./SplitView";

const meta = {
    title: "Headless/SplitView",
    component: SplitView,
    tags: ["autodocs"],
    args: {
        label: "Editor and preview",
        primary: "Editor",
        secondary: "Preview",
        splitPercent: 60,
    },
    render: (args) => <SplitView {...args} />,
} satisfies Meta<typeof SplitView>;

export default meta;
type Story = StoryObj<typeof SplitView>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const divider = canvas.getByRole("separator", { name: "Editor and preview" });
        divider.focus();
        await userEvent.keyboard("{Enter}");
        await expect(divider).toHaveAttribute("aria-valuenow", "0");
        await userEvent.keyboard("{Enter}");
        await expect(divider).toHaveAttribute("aria-valuenow", "60");
    },
};

export const NestedPanels: Story = {
    args: {
        primary: (
            <SplitView
                label="Files and editor"
                orientation="vertical"
                primary="Files"
                secondary="Editor"
                splitPercent={25}
            />
        ),
    },
    play: async ({ canvas, userEvent }) => {
        const files = canvas.getByRole("separator", { name: "Files and editor" });
        const editor = canvas.getByRole("separator", { name: "Editor and preview" });
        files.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(files).toHaveAttribute("aria-valuenow", "26");
        await expect(canvas.getByRole("group", { name: "Editor and preview" })).toHaveAttribute(
            "data-split-percent",
            "60",
        );
        editor.focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(editor).toHaveAttribute("aria-valuenow", "61");
    },
};

export const CustomDivider: Story = {
    args: {
        divider: (
            <Splitter
                label="Resize editor"
                orientation="horizontal"
                value={60}
                step={5}
            />
        ),
    },
    play: async ({ canvas, userEvent }) => {
        const divider = canvas.getByRole("separator", { name: "Resize editor" });
        divider.focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(divider).toHaveAttribute("aria-valuenow", "65");
        await expect(canvas.getByRole("group", { name: "Editor and preview" })).toHaveAttribute(
            "data-split-percent",
            "65",
        );
    },
};
