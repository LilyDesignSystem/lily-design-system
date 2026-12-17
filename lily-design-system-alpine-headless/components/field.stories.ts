import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<div\n  class="field"\n  data-required="true"\n  x-data="lilyField"\n>\n  <!-- Consumer provides content -->\n</div>';

const meta = {
    title: "Headless/Field",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
