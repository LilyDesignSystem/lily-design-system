import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import Autosuggest from "./Autosuggest";
const meta = {
    title: "Headless/Autosuggest",
    component: Autosuggest,
    tags: ["autodocs"],
    args: {
        label: "Fruit",
        suggestions: [
            { value: "apple", label: "Apple" },
            { value: "apricot", label: "Apricot" },
        ],
    },
    render: (args) => <Autosuggest {...args} />,
} satisfies Meta<typeof Autosuggest>;

export default meta;
type Story = StoryObj<typeof Autosuggest>;

export const Default: Story = {
    args: { onInput: fn(), onSelect: fn() },
    play: async ({ args, canvas, userEvent }) => {
        const field = canvas.getByRole("combobox", { name: "Fruit" });
        await userEvent.type(field, "ap{ArrowUp}");
        await expect(args.onInput).toHaveBeenLastCalledWith("ap");
        await expect(field).toHaveAttribute(
            "aria-activedescendant",
            canvas.getByRole("option", { name: "Apricot", selected: true }).id,
        );
        await userEvent.keyboard("{Enter}");
        await expect(args.onSelect).toHaveBeenCalledWith("apricot");
        await expect(field).toHaveValue("apricot");
        await expect(field).toHaveFocus();
        await expect(field).toHaveAttribute("aria-expanded", "false");
    },
};

export const NoResults: Story = {
    args: { suggestions: [] },
    play: async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("combobox");
        await userEvent.type(field, "pear");
        await expect(field).toHaveAttribute("aria-expanded", "false");
        await expect(field).not.toHaveAttribute("aria-activedescendant");
    },
};

export const WithGuidance: Story = {
    args: { label: undefined, "aria-label": "Fruit", "aria-describedby": "Autosuggest-hint" },
    render: (args) => (
        <>
            <p id="Autosuggest-hint">Start typing the name of a fruit.</p>
            <Autosuggest {...args} />
        </>
    ),
    play: async ({ canvas }) => {
        const field = canvas.getByLabelText("Fruit", {
            selector: "input, textarea, select, [role=combobox]",
        });
        await expect(field).toHaveAccessibleDescription("Start typing the name of a fruit.");
    },
};
