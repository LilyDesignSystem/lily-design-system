import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./nest-button.js";
import { h } from "../stories/render.js";

const SLOT = "Two";

const meta: Meta = {
    title: "Navigation/NestButton",
    render: (args) => h("lily-nest-button", args as Record<string, string | boolean>, SLOT),
    args: {},
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
