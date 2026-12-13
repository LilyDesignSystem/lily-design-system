import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./duration-view.js";
import { h } from "../stories/render.js";

const meta: Meta = {
    title: "Healthcare/DurationView",
    render: (args) => h("lily-duration-view", args as Record<string, string | boolean>),
    args: {
        value: "3 days 4 hours",
        duration: "P3DT4H",
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
