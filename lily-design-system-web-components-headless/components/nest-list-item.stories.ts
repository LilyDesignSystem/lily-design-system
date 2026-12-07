import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./nest-list-item.js";
import { h } from "../stories/render.js";

const SLOT = '<a href="#one">One</a>';

const meta: Meta = {
    title: "Navigation/NestListItem",
    render: (args) => h("lily-nest-list-item", args as Record<string, string | boolean>, SLOT),
    args: {},
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
