import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./quick-exit-link.js";
import { h } from "../stories/render.js";

// The shortcut is off here, so pressing Shift in Storybook does not leave it.
const meta: Meta = {
    title: "Headless/QuickExitLink",
    render: (args) =>
        h("lily-quick-exit-link", args as Record<string, string | boolean>, "Exit this page"),
    args: {
        href: "https://www.example.org/",
        "no-shortcut": true,
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
