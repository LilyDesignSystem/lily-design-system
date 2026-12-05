import type { Meta, StoryObj } from "@storybook/vue3-vite";
import DrillButton from "./DrillButton.vue";

const meta = {
    title: "Headless/DrillButton",
    component: DrillButton,
    tags: ["autodocs"],
} satisfies Meta<typeof DrillButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
