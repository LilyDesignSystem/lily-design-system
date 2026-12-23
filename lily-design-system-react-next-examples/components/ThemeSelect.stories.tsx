import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import ThemeSelect from "./ThemeSelect";
import ThemeSelectOption from "./ThemeSelectOption";
const meta = {
    title: "Headless/ThemeSelect",
    component: ThemeSelect,
    tags: ["autodocs"],
    args: {
        label: "Colour scheme",
        "aria-label": "",
        defaultValue: "light",
        onChange: fn(),
        children: (
            <>
                <ThemeSelectOption value="light">Light</ThemeSelectOption>
                <ThemeSelectOption value="dark">Dark</ThemeSelectOption>
            </>
        ),
    },
    render: (args) => <ThemeSelect {...args} />,
} satisfies Meta<typeof ThemeSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ args, canvas, userEvent }) => {
        const input = canvas.getByRole("combobox", { name: "Colour scheme" });
        await expect(input).toHaveProperty("multiple", false);
        await expect(input).toHaveValue("light");
        await userEvent.selectOptions(input, "dark");
        await expect(input).toHaveValue("dark");
        await expect(args.onChange).toHaveBeenCalledWith("dark");
    },
};
