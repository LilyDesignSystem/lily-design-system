import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./drill-list.js";
import { h } from "../stories/render.js";

const SLOT = '<lily-drill-list-item><a href="#one">One</a></lily-drill-list-item>';

const meta: Meta = {
    title: "Navigation/DrillList",
    render: (args) => h("lily-drill-list", args as Record<string, string | boolean>, SLOT),
    args: {},
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
