import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/angular";
import { SplitView } from "./SplitView";

const meta: Meta<SplitView> = {
    title: "Headless/SplitView",
    component: SplitView,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<SplitView>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const handle = canvas.getByRole("separator", { name: "Editor and preview" });
        const group = canvas.getByRole("group", { name: "Editor and preview" });
        const primary = group.querySelector(".split-view-primary");
        await expect(handle).toHaveAttribute("aria-controls", primary?.id);
        handle.focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(handle).toHaveAttribute("aria-valuenow", "41");
        await userEvent.keyboard("{Enter}");
        await expect(handle).toHaveAttribute("aria-valuenow", "0");
        await userEvent.keyboard("{Enter}");
        await expect(handle).toHaveAttribute("aria-valuenow", "41");
        await expect(group).toHaveAttribute("data-split-percent", "41");
        await expect(handle).toHaveFocus();
    },
    render: () => ({
        moduleMetadata: { imports: [SplitView] },
        template: `<lily-split-view label="Editor and preview" [splitPercent]="40"><div primary>Editor</div><div secondary>Preview</div></lily-split-view>`,
    }),
};
