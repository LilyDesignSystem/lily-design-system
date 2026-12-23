import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import MultiSelectWithExtras from "./MultiSelectWithExtras";

const meta = {
    title: "Headless/MultiSelectWithExtras",
    component: MultiSelectWithExtras,
    tags: ["autodocs"],
} satisfies Meta<typeof MultiSelectWithExtras>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        label: "Fruit",
        name: "fruit",
        children: (
            <>
                <option value="a">Apple</option>
                <option value="b">Banana</option>
            </>
        ),
    },
    render: (args) => (
        <form>
            <MultiSelectWithExtras {...args} />
        </form>
    ),
    play: async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("listbox", { name: "Fruit" });
        if (!(field instanceof HTMLSelectElement) || !field.form)
            throw new Error("Missing fruit form");
        await userEvent.selectOptions(field, ["a", "b"]);
        await expect(new FormData(field.form).getAll("fruit")).toEqual(["a", "b"]);
    },
};

export const WithGuidance: Story = {
    args: {
        ...Default.args,
        label: undefined,
        "aria-label": "Fruit",
        "aria-describedby": "MultiSelectWithExtras-hint",
    },
    render: (args) => (
        <>
            <p id="MultiSelectWithExtras-hint">Choose all the fruit you like.</p>
            <MultiSelectWithExtras {...args} />
        </>
    ),
    play: async ({ canvas }) => {
        const field = canvas.getByLabelText("Fruit", {
            selector: "input, textarea, select, [role=combobox]",
        });
        await expect(field).toHaveAccessibleDescription("Choose all the fruit you like.");
    },
};
