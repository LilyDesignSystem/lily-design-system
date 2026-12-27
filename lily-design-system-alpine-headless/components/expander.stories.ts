import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<div class="expander" x-data="lilyCollapsible(false)" x-bind="root" role="group" aria-label="">\n  <button class="expander-trigger" data-trigger x-bind="trigger" aria-controls="expander-content-1"><!-- Consumer provides trigger label --></button>\n  <div class="expander-content" data-content id="expander-content-1" x-bind="content"><!-- Consumer provides content --></div>\n</div>';

const meta = {
    title: "Headless/Expander",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
