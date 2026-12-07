import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<dialog\n  class="timeout-dialog"\n  role="alertdialog"\n  aria-modal="true"\n  aria-label=""\n>\n  <!-- Consumer provides content -->\n</dialog>';

const meta = {
    title: "Headless/Timeout Dialog",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
