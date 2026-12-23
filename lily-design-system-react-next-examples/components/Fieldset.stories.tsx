import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import Fieldset from "./Fieldset";
import Label from "./Label";
import CheckboxInput from "./CheckboxInput";

const meta = {
    title: "Headless/Fieldset",
    component: Fieldset,
    tags: ["autodocs"],
    args: {
        legend: "Reminders",
        children: (
            <Label>
                <CheckboxInput /> Email
            </Label>
        ),
    },
    render: (args) => <Fieldset {...args} />,
} satisfies Meta<typeof Fieldset>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const group = canvas.getByRole("group", { name: "Reminders" });
        const checkbox = canvas.getByRole("checkbox", { name: "Email" });
        await expect(group).toContainElement(checkbox);
        await userEvent.click(checkbox);
        await expect(checkbox).toBeChecked();
    },
};
