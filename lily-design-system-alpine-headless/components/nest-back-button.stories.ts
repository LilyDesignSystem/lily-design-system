import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<button\n  class="nest-back-button"\n  type="button"\n>\n  <!-- Consumer provides label -->\n</button>';

const meta = {
    title: "Headless/Nest Back Button",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
