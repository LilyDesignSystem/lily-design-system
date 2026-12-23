import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import Autosuggest from "./Autosuggest.vue";

const meta = {
    title: "Headless/Autosuggest",
    component: Autosuggest,
    tags: ["autodocs"],
    render: (args) => ({
        components: { Autosuggest },
        setup: () => ({ args }),
        template: '<Autosuggest v-bind="args" />',
    }),
} satisfies Meta<typeof Autosuggest>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        label: "Fruit",
        suggestions: [
            { value: "apple", label: "Apple" },
            { value: "apricot", label: "Apricot" },
        ],
    },
    play: async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("combobox", { name: "Fruit" });
        await userEvent.type(field, "ap{ArrowUp}");
        await expect(field).toHaveAttribute(
            "aria-activedescendant",
            canvas.getByRole("option", { name: "Apricot", selected: true }).id,
        );
        await userEvent.keyboard("{Enter}");
        await expect(field).toHaveValue("apricot");
        await expect(field).toHaveFocus();
        await expect(field).toHaveAttribute("aria-expanded", "false");
    },
};

export const NoResults: Story = {
    args: { label: "Fruit", suggestions: [] },
    play: async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("combobox");
        await userEvent.type(field, "pear");
        await expect(field).toHaveAttribute("aria-expanded", "false");
        await expect(field).not.toHaveAttribute("aria-activedescendant");
    },
};
