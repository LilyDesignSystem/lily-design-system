import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<ol class="nest-list">\n  <li class="nest-list-item" data-value="">\n    <!-- Consumer provides a link, or a nest-button and its nest-list -->\n  </li>\n</ol>';

const meta = {
    title: "Headless/Nest List Item",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
