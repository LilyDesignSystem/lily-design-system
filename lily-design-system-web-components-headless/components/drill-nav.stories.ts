import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./drill-list.js";
import "./drill-list-item.js";
import "./drill-button.js";
import "./drill-back-button.js";
import "./drill-nav.js";
import { h } from "../stories/render.js";

const SLOT =
    '<lily-drill-list><lily-drill-list-item><a href="#one">One</a></lily-drill-list-item>' +
    '<lily-drill-list-item value="two"><lily-drill-button>Two</lily-drill-button>' +
    '<lily-drill-list label="Two"><lily-drill-list-item><lily-drill-back-button label="Back to the menu">Back</lily-drill-back-button></lily-drill-list-item>' +
    '<lily-drill-list-item><a href="#two-a">Two A</a></lily-drill-list-item></lily-drill-list></lily-drill-list-item></lily-drill-list>';

const meta: Meta = {
    title: "Navigation/DrillNav",
    render: (args) => h("lily-drill-nav", args as Record<string, string | boolean>, SLOT),
    args: { label: "Services" },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
