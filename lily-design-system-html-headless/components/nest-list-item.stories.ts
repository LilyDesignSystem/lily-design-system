import type { Meta, StoryObj } from "@storybook/html-vite";

const html = `<ol class="nest-list">
  <li class="nest-list-item" data-value="">
    <!-- Consumer provides a link, or a nest-button and its nest-list -->
  </li>
</ol>`;

const meta = {
    title: "Headless/NestListItem",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
