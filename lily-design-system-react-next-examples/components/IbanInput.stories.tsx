import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import IbanInput from "./IbanInput";

const meta = {
    title: "Headless/IbanInput",
    component: IbanInput,
    tags: ["autodocs"],
    args: { label: "IBAN", required: true, onChange: fn() },
    render: (args) => <IbanInput {...args} />,
} satisfies Meta<typeof IbanInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ args, canvas, userEvent }) => {
        const input = canvas.getByRole("textbox", { name: "IBAN" });
        await expect(input).toHaveAttribute("type", "text");
        await expect(input).toBeInvalid();
        await userEvent.type(input, "GB00");
        await expect(input).toHaveValue("GB00");
        await expect(args.onChange).toHaveBeenLastCalledWith("GB00");
        await expect(input).toBeValid();
    },
};
