import type { Meta, StoryObj } from "@storybook/react-vite";
import React from "react";
import SortableList from "./SortableList";
import SortableListItem from "./SortableListItem";

const meta = {
    title: "Headless/SortableList",
    component: SortableList,
    tags: ["autodocs"],
} satisfies Meta<typeof SortableList>;

export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
    const [items, setItems] = React.useState(["Milk", "Eggs", "Bread"]);
    const move = (from: number, to: number) => {
        const next = [...items];
        const [item] = next.splice(from, 1);
        next.splice(to, 0, item);
        setItems(next);
    };
    return (
        <SortableList label="Your priorities, most important first">
            {items.map((item, index) => (
                <SortableListItem
                    key={item}
                    moveUpLabel={`Move ${item} up`}
                    moveDownLabel={`Move ${item} down`}
                    first={index === 0}
                    last={index === items.length - 1}
                    onMoveUp={() => move(index, index - 1)}
                    onMoveDown={() => move(index, index + 1)}
                >
                    {item}
                </SortableListItem>
            ))}
        </SortableList>
    );
}

export const Default: Story = {
    args: { label: "Your priorities, most important first" },
    render: () => <Example />,
};
