import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./nest-back-button.js";
import { h } from "../stories/render.js";

const SLOT = "Back";

const meta: Meta = {
    title: "Navigation/NestBackButton",
    render: (args) => h("lily-nest-back-button", args as Record<string, string | boolean>, SLOT),
    args: {},
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
