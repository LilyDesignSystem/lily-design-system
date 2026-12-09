import type { Meta, StoryObj } from "@storybook/react-vite";
import SortableListItem from "./SortableListItem";

const meta = {
    title: "Headless/SortableListItem",
    component: SortableListItem,
    tags: ["autodocs"],
} satisfies Meta<typeof SortableListItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        moveUpLabel: "Move Milk up",
        moveDownLabel: "Move Milk down",
        first: true,
        children: "Milk",
    },
    render: (args) => (
        <ol>
            <SortableListItem {...args} />
        </ol>
    ),
};
