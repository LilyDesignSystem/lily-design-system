import type { Meta, StoryObj } from "@storybook/vue3-vite";
import SortableListItem from "./SortableListItem.vue";

const meta = {
    title: "Headless/SortableListItem",
    component: SortableListItem,
    tags: ["autodocs"],
} satisfies Meta<typeof SortableListItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: () => ({
        components: { SortableListItem },
        template: `<ol><SortableListItem move-up-label="Move Milk up" move-down-label="Move Milk down" first last>Milk</SortableListItem></ol>`,
    }),
};
