import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import NumberInput from "./NumberInput";

const meta = {
    title: "Headless/NumberInput",
    component: NumberInput,
    tags: ["autodocs"],
    args: { label: "Quantity", defaultValue: 2, min: 0 },
    render: (args) => <NumberInput {...args} />,
} satisfies Meta<typeof NumberInput>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("spinbutton", { name: "Quantity" });
        await userEvent.clear(field);
        await expect(field).toHaveValue(null);
        await userEvent.type(field, "0");
        await expect(field).toHaveValue(0);
    },
};
