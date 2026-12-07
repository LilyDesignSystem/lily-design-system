import type { Meta, StoryObj } from "@storybook/vue3-vite";
import NestList from "./NestList.vue";

const meta = {
    title: "Headless/NestList",
    component: NestList,
    tags: ["autodocs"],
} satisfies Meta<typeof NestList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
