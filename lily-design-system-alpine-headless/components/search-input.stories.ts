import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<input class="search-input" type="search" aria-label="" x-data x-lily-search-input />';

const meta = {
    title: "Headless/Search Input",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
