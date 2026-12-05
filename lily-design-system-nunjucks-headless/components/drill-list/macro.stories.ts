import type { Meta, StoryObj } from "@storybook/html-vite";

const html = `<ol
  class="drill-list"
  aria-label=""
>
  <!-- Consumer provides drill-list-item rows -->
</ol>`;

const meta = {
    title: "Headless/DrillList",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
