import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import AddressInput from "./AddressInput";

const meta = {
    title: "Headless/AddressInput",
    component: AddressInput,
    tags: ["autodocs"],
    args: {
        label: "Postal address",
        children: (
            <>
                <label>
                    Street
                    <input autoComplete="address-line1" />
                </label>
                <label>
                    City
                    <input autoComplete="address-level2" />
                </label>
            </>
        ),
    },
    render: (args) => <AddressInput {...args} />,
} satisfies Meta<typeof AddressInput>;

export default meta;
type Story = StoryObj<typeof AddressInput>;

export const Default: Story = {
    play: async ({ canvas }) => {
        const group = canvas.getByRole("group", { name: "Postal address" });
        await expect(group).toContainElement(canvas.getByLabelText("Street"));
        await expect(group).toContainElement(canvas.getByLabelText("City"));
    },
};
