import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<ol class="sortable-list" aria-label="Your priorities" x-data="lilySortableList()">\n  <li class="sortable-list-item">Milk\n    <button type="button" class="sortable-list-item-up" aria-label="Move Milk up" aria-disabled="true">Move Milk up</button>\n    <button type="button" class="sortable-list-item-down" aria-label="Move Milk down">Move Milk down</button>\n  </li>\n  <li class="sortable-list-item">Eggs\n    <button type="button" class="sortable-list-item-up" aria-label="Move Eggs up">Move Eggs up</button>\n    <button type="button" class="sortable-list-item-down" aria-label="Move Eggs down" aria-disabled="true">Move Eggs down</button>\n  </li>\n</ol>';

const meta = {
    title: "Headless/Sortable List",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
