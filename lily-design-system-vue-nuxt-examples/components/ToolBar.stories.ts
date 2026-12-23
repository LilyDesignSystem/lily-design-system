import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { expect } from "storybook/test";
import ToolBar from "./ToolBar.vue";
import ToolBarButton from "./ToolBarButton.vue";

const meta = {
    title: "Headless/ToolBar",
    component: ToolBar,
    tags: ["autodocs"],
    args: { label: "Edit document" },
    render: (args) => ({
        components: { ToolBar, ToolBarButton },
        setup: () => ({ args }),
        template: `
            <ToolBar v-bind="args">
                <ToolBarButton>Undo</ToolBarButton>
                <ToolBarButton disabled>Redo</ToolBarButton>
                <ToolBarButton>Find</ToolBarButton>
            </ToolBar>
        `,
    }),
} satisfies Meta<typeof ToolBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        canvas.getByRole("button", { name: "Undo" }).focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByRole("button", { name: "Find" })).toHaveFocus();
    },
};
