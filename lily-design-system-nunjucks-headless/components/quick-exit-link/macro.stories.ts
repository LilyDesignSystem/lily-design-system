import type { Meta, StoryObj } from "@storybook/html-vite";

const html = `<div
  class="quick-exit-link"></div>`;

const meta = {
    title: "Headless/QuickExitLink",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
