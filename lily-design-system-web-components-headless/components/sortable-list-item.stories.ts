import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./sortable-list.js";
import "./sortable-list-item.js";

const meta: Meta = {
    title: "Headless/SortableListItem",
    render: () => {
        const wrapper = document.createElement("div");
        wrapper.innerHTML = `<lily-sortable-list label="Your priorities, most important first"><lily-sortable-list-item move-up-label="Move Milk up" move-down-label="Move Milk down">Milk</lily-sortable-list-item><lily-sortable-list-item move-up-label="Move Eggs up" move-down-label="Move Eggs down">Eggs</lily-sortable-list-item></lily-sortable-list>`;
        return wrapper;
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
