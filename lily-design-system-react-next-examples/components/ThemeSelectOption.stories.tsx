import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import ThemeSelectOption from "./ThemeSelectOption";
import ThemeSelect from "./ThemeSelect";
const meta = {
    title: "Headless/ThemeSelectOption",
    component: ThemeSelectOption,
    tags: ["autodocs"],
    args: { value: "dark", children: "Dark" },
    render: (args) => (
        <ThemeSelect label="Colour scheme">
            <ThemeSelectOption value="light">Light</ThemeSelectOption>
            <ThemeSelectOption {...args} />
        </ThemeSelect>
    ),
} satisfies Meta<typeof ThemeSelectOption>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ args, canvas, userEvent }) => {
        const input = canvas.getByRole("combobox", { name: "Colour scheme" });
        await userEvent.selectOptions(input, args.value);
        await expect(canvas.getByRole("option", { name: "Dark", selected: true })).toHaveValue(
            "dark",
        );
    },
};
