import type { Meta, StoryObj } from "@storybook/react-vite";
import CheckListItem from "./CheckListItem";

const meta = {
    title: "Headless/CheckListItem",
    component: CheckListItem,
    tags: ["autodocs"],
} satisfies Meta<typeof CheckListItem>;

export default meta;
type Story = StoryObj<typeof CheckListItem>;

export const Default: Story = {};

export const CheckedWithDescription: Story = {
    args: {
        checked: true,
        name: "roadmap",
        value: "rm-102",
        description: "Owned by the heart team",
        children: "Cardiac care",
    },
    tags: ["autodocs", "!dev"],
};
