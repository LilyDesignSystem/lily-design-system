import { expect, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import CurrencyInput from "./CurrencyInput";

const meta = {
    title: "Headless/CurrencyInput",
    component: CurrencyInput,
    tags: ["autodocs"],
} satisfies Meta<typeof CurrencyInput>;

export default meta;
type Story = StoryObj<typeof CurrencyInput>;

export const Default: Story = {
    args: { label: "Amount", currencyCode: "EUR", locale: "de-DE", value: 7.25 },
    render: (args) => (
        <form>
            <CurrencyInput {...args} />
            <button type="reset">Reset</button>
        </form>
    ),
    play: async ({ canvas, userEvent }) => {
        const input = canvas.getByRole("textbox", { name: "Amount" });
        await userEvent.clear(input);
        await userEvent.type(input, "abc");
        await expect(input).toHaveAttribute("data-amount-invalid", "not-a-number");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(input).toHaveValue("7,25"));
        await expect(input).not.toHaveAttribute("data-amount-invalid");
    },
};
