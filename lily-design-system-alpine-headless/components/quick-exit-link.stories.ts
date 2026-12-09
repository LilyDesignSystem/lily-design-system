import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<a class="quick-exit-link" href="https://www.example.org/" rel="nofollow noreferrer" x-data="lilyQuickExit()">Exit this page</a>';

const meta = {
    title: "Headless/Quick Exit Link",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
