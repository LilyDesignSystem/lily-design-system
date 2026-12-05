import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./drill-back-button.js";
import { h } from "../stories/render.js";

const SLOT = "Back";

const meta: Meta = {
    title: "Navigation/DrillBackButton",
    render: (args) => h("lily-drill-back-button", args as Record<string, string | boolean>, SLOT),
    args: {},
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
