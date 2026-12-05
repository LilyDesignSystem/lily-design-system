import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<ol\n  class="drill-list"\n  aria-label=""\n>\n  <!-- Consumer provides drill-list-item rows -->\n</ol>';

const meta = {
    title: "Headless/Drill List",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
