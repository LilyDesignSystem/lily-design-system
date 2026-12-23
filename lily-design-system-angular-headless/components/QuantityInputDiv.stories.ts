import { expect, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/angular";
import { QuantityInputDiv } from "./QuantityInputDiv";

const meta: Meta<QuantityInputDiv> = {
    title: "Headless/QuantityInputDiv",
    component: QuantityInputDiv,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<QuantityInputDiv>;

export const Default: Story = {
    args: {
        label: "Weight",
        magnitudeLabel: "Amount",
        unitLabel: "Unit",
        name: "weight",
        units: [
            { value: "kg", label: "kilograms", min: 0, max: 300, step: 0.1 },
            { value: "[lb_av]", label: "pounds", min: 0, max: 660, step: 0.1 },
        ],
    },
};

export const ResetWeight: Story = {
    args: { ...Default.args, unit: "[lb_av]", magnitude: "120" },
    render: (args) => ({
        moduleMetadata: { imports: [QuantityInputDiv] },
        props: args,
        template: `<form><lily-quantity-input-div [label]="label" [magnitudeLabel]="magnitudeLabel" [unitLabel]="unitLabel" [units]="units" [magnitude]="magnitude" [unit]="unit" [name]="name" /><button type="reset">Reset</button></form>`,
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
