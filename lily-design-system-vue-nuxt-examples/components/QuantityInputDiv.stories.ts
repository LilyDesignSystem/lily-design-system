import { expect, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import QuantityInputDiv from "./QuantityInputDiv.vue";

const meta = {
    title: "Headless/QuantityInputDiv",
    component: QuantityInputDiv,
    tags: ["autodocs"],
} satisfies Meta<typeof QuantityInputDiv>;

export default meta;
type Story = StoryObj<typeof meta>;

const weight = {
    label: "Weight",
    magnitudeLabel: "Amount",
    unitLabel: "Unit",
    name: "weight",
    units: [
        { value: "kg", label: "kilograms", min: 0, max: 300, step: 0.1 },
        { value: "[lb_av]", label: "pounds", min: 0, max: 660, step: 0.1 },
    ],
};
export const Default: Story = { args: weight };

export const ResetWeight: Story = {
    args: { ...weight, unit: "[lb_av]", magnitude: "120" },
    render: (args) => ({
        components: { QuantityInputDiv },
        setup: () => ({ args }),
        template: `<form><QuantityInputDiv v-bind="args"/><button type="reset">Reset</button></form>`,
    }),
    play: async ({ canvas, userEvent }) => {
        const amount = canvas.getByRole("spinbutton", { name: "Amount" });
        const unit = canvas.getByRole("combobox", { name: "Unit" });
        await expect(unit).toHaveValue("[lb_av]");
        await userEvent.selectOptions(unit, "kg");
        await expect(amount).toHaveAttribute("max", "300");
        await expect(amount).toHaveValue(120);
        await userEvent.clear(amount);
        await userEvent.type(amount, "65.5");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(unit).toHaveValue("[lb_av]"));
        await waitFor(() => expect(amount).toHaveAttribute("max", "660"));
        await expect(amount).toHaveValue(120);
    },
};
