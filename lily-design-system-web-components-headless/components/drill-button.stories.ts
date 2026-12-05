import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./drill-button.js";
import { h } from "../stories/render.js";

const SLOT = "Two";

const meta: Meta = {
    title: "Navigation/DrillButton",
    render: (args) => h("lily-drill-button", args as Record<string, string | boolean>, SLOT),
    args: {},
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
