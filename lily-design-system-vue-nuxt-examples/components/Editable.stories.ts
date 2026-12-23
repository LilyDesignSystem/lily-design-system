import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import Editable from "./Editable.vue";

const meta = {
    title: "Headless/Editable",
    component: Editable,
    tags: ["autodocs"],
    render: (args) => ({
        components: { Editable },
        setup: () => ({ args }),
        template: '<Editable v-bind="args" />',
    }),
} satisfies Meta<typeof Editable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: { label: "Document title" },
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole("button", { name: "Document title" }));
        await expect(canvas.getByRole("textbox")).toHaveFocus();
        await userEvent.keyboard("Budget{Enter}");
        await expect(canvas.getByRole("button")).toHaveTextContent("Budget");
        await expect(canvas.getByRole("button")).toHaveFocus();
        await userEvent.keyboard("{Enter} draft{Escape}");
        await expect(canvas.getByRole("button")).toHaveTextContent("Budget");
    },
};

export const Disabled: Story = {
    args: { label: "Document title", disabled: true },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("button")).toBeDisabled();
    },
};
