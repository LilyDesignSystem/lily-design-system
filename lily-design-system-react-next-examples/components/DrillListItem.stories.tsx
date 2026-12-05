import type { Meta, StoryObj } from "@storybook/react-vite";
import DrillListItem from "./DrillListItem";

const meta = {
    title: "Headless/DrillListItem",
    component: DrillListItem,
    tags: ["autodocs"],
} satisfies Meta<typeof DrillListItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { children: "Appointments" } };
