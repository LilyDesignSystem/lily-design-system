import type { Meta, StoryObj } from "@storybook/vue3-vite";
import DrillListItem from "./DrillListItem.vue";

const meta = {
    title: "Headless/DrillListItem",
    component: DrillListItem,
    tags: ["autodocs"],
} satisfies Meta<typeof DrillListItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
