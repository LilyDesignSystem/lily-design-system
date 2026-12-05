import type { Meta, StoryObj } from "@storybook/vue3-vite";
import DrillBackButton from "./DrillBackButton.vue";

const meta = {
    title: "Headless/DrillBackButton",
    component: DrillBackButton,
    tags: ["autodocs"],
} satisfies Meta<typeof DrillBackButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
