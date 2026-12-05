import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./rail-link.js";
import { h } from "../stories/render.js";

const meta: Meta = {
    title: "Headless/RailLink",
    render: (args) => h("lily-rail-link", args as Record<string, string | boolean>, ""),
    args: {
        href: "#roadmaps",
        label: "Roadmaps",
        initials: "Ro",
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
