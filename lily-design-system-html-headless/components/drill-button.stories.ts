import type { Meta, StoryObj } from "@storybook/html-vite";

const html = `<button
  class="drill-button"
  type="button"
  aria-expanded="false"
>
  <!-- Consumer provides label -->
</button>`;

const meta = {
    title: "Headless/DrillButton",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
