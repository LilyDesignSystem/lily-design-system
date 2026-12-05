import type { Meta, StoryObj } from "@storybook/html-vite";

const html = `<ol class="drill-list">
  <li class="drill-list-item" data-value="">
    <!-- Consumer provides a link, or a drill-button and its drill-list -->
  </li>
</ol>`;

const meta = {
    title: "Headless/DrillListItem",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
