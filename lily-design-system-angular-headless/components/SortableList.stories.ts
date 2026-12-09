import type { Meta, StoryObj } from "@storybook/angular";
import { moduleMetadata } from "@storybook/angular";
import { SortableList } from "./SortableList";
import { SortableListItem } from "./SortableListItem";

const meta: Meta<SortableList> = {
    title: "Headless/SortableList",
    component: SortableList,
    tags: ["autodocs"],
    decorators: [moduleMetadata({ imports: [SortableList, SortableListItem] })],
};

export default meta;
type Story = StoryObj<SortableList>;

export const Default: Story = {
    render: () => ({
        template: `<lily-sortable-list label="Your priorities, most important first"><li lily-sortable-list-item moveUpLabel="Move Milk up" moveDownLabel="Move Milk down" [first]="true">Milk</li><li lily-sortable-list-item moveUpLabel="Move Eggs up" moveDownLabel="Move Eggs down" [last]="true">Eggs</li></lily-sortable-list>`,
    }),
};
