import type { Meta, StoryObj } from "@storybook/vue3-vite";
import DrillList from "./DrillList.vue";

const meta = {
    title: "Headless/DrillList",
    component: DrillList,
    tags: ["autodocs"],
} satisfies Meta<typeof DrillList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
