import type { Meta, StoryObj } from "@storybook/vue3-vite";
import NestButton from "./NestButton.vue";

const meta = {
    title: "Headless/NestButton",
    component: NestButton,
    tags: ["autodocs"],
} satisfies Meta<typeof NestButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
