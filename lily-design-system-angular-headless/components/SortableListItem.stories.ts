import type { Meta, StoryObj } from "@storybook/angular";
import { moduleMetadata } from "@storybook/angular";
import { SortableListItem } from "./SortableListItem";

const meta: Meta<SortableListItem> = {
    title: "Headless/SortableListItem",
    component: SortableListItem,
    tags: ["autodocs"],
    decorators: [moduleMetadata({ imports: [SortableListItem] })],
};

export default meta;
type Story = StoryObj<SortableListItem>;

export const Default: Story = {
    render: () => ({
        template: `<ol><li lily-sortable-list-item moveUpLabel="Move Milk up" moveDownLabel="Move Milk down" [first]="true" [last]="true">Milk</li></ol>`,
    }),
};
