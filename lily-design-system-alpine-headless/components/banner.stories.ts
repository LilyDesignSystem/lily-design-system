import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<div\n  class="banner"\n  data-type="info"\n  role="region"\n  aria-live="polite"\n  aria-label=""\n>\n  <!-- Consumer provides content -->\n</div>';

const meta = {
    title: "Headless/Banner",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
