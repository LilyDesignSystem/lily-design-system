import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<button\n  class="nest-button"\n  type="button"\n  aria-expanded="false"\n>\n  <!-- Consumer provides label -->\n</button>';

const meta = {
    title: "Headless/Nest Button",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
