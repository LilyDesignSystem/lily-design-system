import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./repeatable-fieldset.js";
import { h } from "../stories/render.js";

const SLOT = '<template><label>Name <input name="medicine[]"></label></template>';

const meta: Meta = {
    title: "Forms/RepeatableFieldset",
    render: (args) => h("lily-repeatable-fieldset", args as Record<string, string | boolean>, SLOT),
    args: {
        legend: "Medicines",
        "item-legend": "Medicine {n}",
        "add-label": "Add another medicine",
        "remove-label": "Remove medicine {n}",
        "added-label": "Medicine {n} added",
        "removed-label": "Medicine {n} removed",
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
