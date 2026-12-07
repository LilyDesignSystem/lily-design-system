import type { Meta, StoryObj } from "@storybook/vue3-vite";
import NestNav from "./NestNav.vue";

const meta = {
    title: "Headless/NestNav",
    component: NestNav,
    tags: ["autodocs"],
} satisfies Meta<typeof NestNav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
