import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./nest-list.js";
import "./nest-list-item.js";
import "./nest-button.js";
import "./nest-back-button.js";
import "./nest-nav.js";
import { h } from "../stories/render.js";

const SLOT =
    '<lily-nest-list><lily-nest-list-item><a href="#one">One</a></lily-nest-list-item>' +
    '<lily-nest-list-item value="two"><lily-nest-button>Two</lily-nest-button>' +
    '<lily-nest-list label="Two"><lily-nest-list-item><lily-nest-back-button label="Back to the menu">Back</lily-nest-back-button></lily-nest-list-item>' +
    '<lily-nest-list-item><a href="#two-a">Two A</a></lily-nest-list-item></lily-nest-list></lily-nest-list-item></lily-nest-list>';

const meta: Meta = {
    title: "Navigation/NestNav",
    render: (args) => h("lily-nest-nav", args as Record<string, string | boolean>, SLOT),
    args: { label: "Services" },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
