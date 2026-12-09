import type { Meta, StoryObj } from "@storybook/vue3-vite";
import SortableList from "./SortableList.vue";
import SortableListItem from "./SortableListItem.vue";

const meta = {
    title: "Headless/SortableList",
    component: SortableList,
    tags: ["autodocs"],
} satisfies Meta<typeof SortableList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: () => ({
        components: { SortableList, SortableListItem },
        template: `<SortableList label="Your priorities, most important first"><SortableListItem move-up-label="Move Milk up" move-down-label="Move Milk down" first>Milk</SortableListItem><SortableListItem move-up-label="Move Eggs up" move-down-label="Move Eggs down" last>Eggs</SortableListItem></SortableList>`,
    }),
};
