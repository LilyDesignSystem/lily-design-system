import type { Meta, StoryObj } from "@storybook/html-vite";

const html = `<button
  class="nest-back-button"
  type="button"
>
  <!-- Consumer provides label -->
</button>`;

const meta = {
    title: "Headless/NestBackButton",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
