import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<ol class="sortable-list" aria-label="Your priorities">\n  <li class="sortable-list-item">Milk\n    <button type="button" class="sortable-list-item-up" aria-label="Move Milk up" aria-disabled="true">Move Milk up</button>\n    <button type="button" class="sortable-list-item-down" aria-label="Move Milk down" aria-disabled="true">Move Milk down</button>\n  </li>\n</ol>';

const meta = {
    title: "Headless/Sortable List Item",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
