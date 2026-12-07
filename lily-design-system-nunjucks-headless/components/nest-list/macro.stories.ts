import type { Meta, StoryObj } from "@storybook/html-vite";

const html = `<ol
  class="nest-list"
  aria-label=""
>
  <!-- Consumer provides nest-list-item rows -->
</ol>`;

const meta = {
    title: "Headless/NestList",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
