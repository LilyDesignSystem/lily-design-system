import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<ol class="drill-list">\n  <li class="drill-list-item" data-value="">\n    <!-- Consumer provides a link, or a drill-button and its drill-list -->\n  </li>\n</ol>';

const meta = {
    title: "Headless/Drill List Item",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
