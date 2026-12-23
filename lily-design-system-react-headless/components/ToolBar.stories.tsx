import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import ToolBar from "./ToolBar";
import ToolBarButton from "./ToolBarButton";

const meta = {
    title: "Headless/ToolBar",
    component: ToolBar,
    tags: ["autodocs"],
    args: {
        label: "Edit document",
        children: (
            <>
                <ToolBarButton>Undo</ToolBarButton>
                <ToolBarButton disabled>Redo</ToolBarButton>
                <ToolBarButton>Find</ToolBarButton>
            </>
        ),
    },
    render: (args) => <ToolBar {...args} />,
} satisfies Meta<typeof ToolBar>;

export default meta;
type Story = StoryObj<typeof ToolBar>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        canvas.getByRole("button", { name: "Undo" }).focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByRole("button", { name: "Find" })).toHaveFocus();
        await userEvent.keyboard("{Home}");
        await expect(canvas.getByRole("button", { name: "Undo" })).toHaveFocus();
    },
};
export const Vertical: Story = {
    args: { "aria-orientation": "vertical" },
    play: async ({ canvas, userEvent }) => {
        canvas.getByRole("button", { name: "Find" }).focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(canvas.getByRole("button", { name: "Undo" })).toHaveFocus();
    },
};
