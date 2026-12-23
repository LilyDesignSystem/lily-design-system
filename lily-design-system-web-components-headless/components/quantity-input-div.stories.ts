import { expect, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/web-components-vite";

import { QuantityInputDiv } from "./quantity-input-div.js";
import { h } from "../stories/render.js";

if (!customElements.get("lily-quantity-input-div"))
    customElements.define("lily-quantity-input-div", QuantityInputDiv);

const meta: Meta = {
    title: "Forms/QuantityInputDiv",
    render: (args) => h("lily-quantity-input-div", args as Record<string, string | boolean>),
    args: {
        label: "Weight",
        "magnitude-label": "Amount",
        "unit-label": "Unit",
        units: '[{"value":"kg","label":"kilograms","min":0,"max":300,"step":0.1},{"value":"[lb_av]","label":"pounds","min":0,"max":660,"step":0.1}]',
        name: "weight",
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const ResetWeight: Story = {
    args: { unit: "[lb_av]", magnitude: "120" },
    render: (args) => {
        const form = h("form");
        form.append(
            h("lily-quantity-input-div", args as Record<string, string | boolean>),
            h("button", { type: "reset" }, "Reset"),
        );
        return form;
    },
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
