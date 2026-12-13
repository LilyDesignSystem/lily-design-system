import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./quantity-input-div.js";
import { h } from "../stories/render.js";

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
