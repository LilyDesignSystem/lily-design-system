import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import MultiSelect from "./MultiSelect";

const meta = {
    title: "Headless/MultiSelect",
    component: MultiSelect,
    tags: ["autodocs"],
} satisfies Meta<typeof MultiSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        label: "Fruit",
        "aria-label": "",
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
            <MultiSelect {...args} />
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
