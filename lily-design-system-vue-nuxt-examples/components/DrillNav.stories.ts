import type { Meta, StoryObj } from "@storybook/vue3-vite";
import DrillNav from "./DrillNav.vue";

const meta = {
    title: "Headless/DrillNav",
    component: DrillNav,
    tags: ["autodocs"],
} satisfies Meta<typeof DrillNav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
