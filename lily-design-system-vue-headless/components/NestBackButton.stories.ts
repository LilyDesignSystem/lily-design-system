import type { Meta, StoryObj } from "@storybook/vue3-vite";
import NestBackButton from "./NestBackButton.vue";

const meta = {
    title: "Headless/NestBackButton",
    component: NestBackButton,
    tags: ["autodocs"],
} satisfies Meta<typeof NestBackButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
