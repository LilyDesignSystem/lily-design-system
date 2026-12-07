import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<ol\n  class="nest-list"\n  aria-label=""\n>\n  <!-- Consumer provides nest-list-item rows -->\n</ol>';

const meta = {
    title: "Headless/Nest List",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
