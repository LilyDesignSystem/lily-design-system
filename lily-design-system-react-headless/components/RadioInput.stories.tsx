import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import RadioInput from "./RadioInput";
import Label from "./Label";

const meta = {
    title: "Headless/RadioInput",
    component: RadioInput,
    tags: ["autodocs"],
    args: { name: "delivery", value: "pickup" },
    render: (args) => (
        <Label>
            <RadioInput {...args} /> Collect in person
        </Label>
    ),
} satisfies Meta<typeof RadioInput>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const choice = canvas.getByRole("radio", { name: "Collect in person" });
        await userEvent.click(choice);
        await expect(choice).toBeChecked();
    },
};
