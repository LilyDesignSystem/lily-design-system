import type { Meta, StoryObj } from "@storybook/html-vite";

const html = `<ol class="sortable-list" aria-label="Your priorities, most important first">
  <li class="sortable-list-item">Milk
    <button type="button" class="sortable-list-item-up" aria-label="Move Milk up" aria-disabled="true">Move Milk up</button>
    <button type="button" class="sortable-list-item-down" aria-label="Move Milk down">Move Milk down</button>
  </li>
  <li class="sortable-list-item">Eggs
    <button type="button" class="sortable-list-item-up" aria-label="Move Eggs up">Move Eggs up</button>
    <button type="button" class="sortable-list-item-down" aria-label="Move Eggs down" aria-disabled="true">Move Eggs down</button>
  </li>
</ol>`;

const meta = {
    title: "Headless/SortableListItem",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
