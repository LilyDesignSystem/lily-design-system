import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./rail-nav.js";
import { h } from "../stories/render.js";

const meta: Meta = {
    title: "Headless/RailNav",
    render: (args) => h("lily-rail-nav", args as Record<string, string | boolean>, "RailNav"),
    args: {
        label: "Main",
        "expand-label": "Expand navigation",
        "collapse-label": "Collapse navigation",
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
