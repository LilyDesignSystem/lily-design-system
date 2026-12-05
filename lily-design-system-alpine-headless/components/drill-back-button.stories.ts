import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<button\n  class="drill-back-button"\n  type="button"\n>\n  <!-- Consumer provides label -->\n</button>';

const meta = {
    title: "Headless/Drill Back Button",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
