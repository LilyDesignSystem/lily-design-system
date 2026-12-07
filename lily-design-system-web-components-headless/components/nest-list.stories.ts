import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./nest-list.js";
import { h } from "../stories/render.js";

const SLOT = '<lily-nest-list-item><a href="#one">One</a></lily-nest-list-item>';

const meta: Meta = {
    title: "Navigation/NestList",
    render: (args) => h("lily-nest-list", args as Record<string, string | boolean>, SLOT),
    args: {},
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
