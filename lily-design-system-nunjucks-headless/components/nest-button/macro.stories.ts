import type { Meta, StoryObj } from "@storybook/html-vite";

const html = `<button
  class="nest-button"
  type="button"
  aria-expanded="false"
>
  <!-- Consumer provides label -->
</button>`;

const meta = {
    title: "Headless/NestButton",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
