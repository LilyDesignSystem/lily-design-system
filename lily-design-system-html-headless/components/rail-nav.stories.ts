import type { Meta, StoryObj } from "@storybook/html-vite";

const html = `<div
  class="rail-nav"
>
  <!-- Consumer provides content -->
</div>`;

const meta = {
    title: "Headless/RailNav",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
